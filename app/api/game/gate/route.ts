import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { cookies } from "next/headers";
import {
  CAMPS,
  getRank,
  NOTIFICATION_TEMPLATES,
  getRandomSurpriseCard,
} from "@/lib/game-config";

export async function POST(req: NextRequest) {
  try {
    const cookieStore = await cookies();
    const id = cookieStore.get("user_id")?.value;
    if (!id) return NextResponse.json({ error: "غير مسجّل" }, { status: 401 });

    const body = await req.json();
    const { campId, score } = body;

    const camp = CAMPS.find((c) => c.id === campId);
    if (!camp) return NextResponse.json({ error: "معسكر غير صحيح" }, { status: 400 });

    const progress = await db.campProgress.findUnique({
      where: { userId_campId: { userId: id, campId } },
    });
    if (!progress)
      return NextResponse.json({ error: "المعسكر غير مفتوح" }, { status: 400 });

    if (progress.gatePassed) {
      return NextResponse.json({ error: "البوابة مجتازة بالفعل" }, { status: 400 });
    }

    const attemptNumber = progress.gateAttempts + 1;
    if (attemptNumber > 3) {
      return NextResponse.json({ error: "انتهت المحاولات" }, { status: 400 });
    }

    let finalScore = score;
    if (attemptNumber === 2) {
      finalScore = Math.min(85, score);
    }
    if (attemptNumber === 3) {
      finalScore = score >= camp.gatePassScore ? camp.gatePassScore : score;
    }

    const passed = finalScore >= camp.gatePassScore;

    const attempt = await db.gateAttempt.create({
      data: {
        userId: id,
        campId,
        attemptNumber,
        score: finalScore,
        passed,
      },
    });

    const user = await db.user.findUnique({
      where: { id },
      include: { team: true },
    });
    if (!user) return NextResponse.json({ error: "غير موجود" }, { status: 404 });

    const oldRank = getRank(user.totalXP);
    let xpReward = 0;
    let coinsReward = 0;
    let badgeAwarded: any = null;
    let surpriseCard: any = null;

    if (passed) {
      xpReward = campId === 6 ? 300 : 100;
      if (attemptNumber === 2) xpReward = Math.round(xpReward * 0.85);

      const badgeCode = `camp_${campId}`;
      const badge = await db.badge.findUnique({ where: { code: badgeCode } });
      if (badge) {
        const hasBadge = await db.userBadge.findUnique({
          where: { userId_badgeId: { userId: id, badgeId: badge.id } },
        });
        if (!hasBadge) {
          await db.userBadge.create({
            data: { userId: id, badgeId: badge.id },
          });
          xpReward += badge.points;
          badgeAwarded = badge;
        }
      }

      if (campId === 5 && attemptNumber === 1) {
        const digitalBadge = await db.badge.findUnique({
          where: { code: "skill_digital" },
        });
        if (digitalBadge) {
          const hasDigital = await db.userBadge.findUnique({
            where: { userId_badgeId: { userId: id, badgeId: digitalBadge.id } },
          });
          if (!hasDigital) {
            await db.userBadge.create({
              data: { userId: id, badgeId: digitalBadge.id },
            });
            xpReward += digitalBadge.points;
            badgeAwarded = digitalBadge;
          }
        }
      }

      coinsReward = Math.floor(xpReward / 10);

      await db.campProgress.update({
        where: { userId_campId: { userId: id, campId } },
        data: {
          status: "completed",
          gatePassed: true,
          gateScore: finalScore,
          gateAttempts: attemptNumber,
          gatePassedAt: new Date(),
          xpEarned: { increment: xpReward },
        },
      });

      if (campId < CAMPS.length) {
        const nextCampId = campId + 1;
        await db.campProgress.update({
          where: { userId_campId: { userId: id, campId: nextCampId } },
          data: { status: "active", unlockedAt: new Date() },
        });
        await db.user.update({
          where: { id },
          data: { currentCampId: nextCampId },
        });
      }

      const newXP = user.totalXP + xpReward;
      const newRank = getRank(newXP);
      await db.user.update({
        where: { id },
        data: {
          totalXP: newXP,
          coins: user.coins + coinsReward,
        },
      });

      await db.notification.create({
        data: {
          userId: id,
          type: "gate_passed",
          title: NOTIFICATION_TEMPLATES.gate_passed.title,
          message: NOTIFICATION_TEMPLATES.gate_passed.template(
            user.playName,
            camp.name,
            newRank.name,
            camp.projectOutput
          ),
        },
      });

      if (newRank.id > oldRank.id) {
        await db.notification.create({
          data: {
            userId: id,
            type: "rank_up",
            title: NOTIFICATION_TEMPLATES.rank_up.title,
            message: NOTIFICATION_TEMPLATES.rank_up.template(
              user.playName,
              newRank.name,
              newRank.reward
            ),
          },
        });
      }

      if (badgeAwarded) {
        await db.notification.create({
          data: {
            userId: id,
            type: "badge_earned",
            title: NOTIFICATION_TEMPLATES.badge_earned.title,
            message: NOTIFICATION_TEMPLATES.badge_earned.template(
              user.playName,
              `${badgeAwarded.icon} ${badgeAwarded.name}`
            ),
          },
        });
      }

      // منح بطاقة مفاجأة عشوائية بعد كل بوابة
      const cardDef = getRandomSurpriseCard();
      const cardRecord = await db.surpriseCard.findUnique({
        where: { code: cardDef.code },
      });
      if (cardRecord) {
        await db.userSurpriseCard.create({
          data: {
            userId: id,
            cardId: cardRecord.id,
            campId,
          },
        });
        surpriseCard = cardRecord;

        // تطبيق المكافأة فورًا للنقاط والعملات والجوكر
        let bonusXP = 0;
        let bonusCoins = 0;
        let bonusJoker = 0;
        if (cardDef.type === "points") {
          bonusXP = cardDef.value;
        } else if (cardDef.type === "coin") {
          bonusCoins = cardDef.value;
        } else if (cardDef.type === "joker") {
          bonusJoker = cardDef.value;
        }
        if (bonusXP || bonusCoins || bonusJoker) {
          await db.user.update({
            where: { id },
            data: {
              totalXP: { increment: bonusXP },
              coins: { increment: bonusCoins },
              jokersRemaining: { increment: bonusJoker },
            },
          });
        }

        await db.notification.create({
          data: {
            userId: id,
            type: "surprise_card",
            title: NOTIFICATION_TEMPLATES.surprise_card.title,
            message: NOTIFICATION_TEMPLATES.surprise_card.template(
              user.playName,
              `${cardDef.icon} ${cardDef.name}`,
              cardDef.description
            ),
          },
        });
      }

      if (user.team && attemptNumber === 1) {
        const teammates = await db.user.findMany({
          where: { teamId: user.team.id, id: { not: id } },
          include: { campProgress: true },
        });
        const allFirstTry = teammates.every((t) => {
          const cp = t.campProgress.find((c) => c.campId === campId);
          return cp?.gatePassed && cp.gateAttempts === 1;
        });
        if (allFirstTry && teammates.length > 0) {
          await db.user.update({
            where: { id },
            data: { totalXP: { increment: 30 }, coins: { increment: 3 } },
          });
          await db.notification.create({
            data: {
              userId: id,
              type: "gate_passed",
              title: "مكافأة التعاضد!",
              message: `اجتاز جميع أعضاء فريق "${user.team.name}" البوابة من أول محاولة! +30 نقطة لكل عضو.`,
            },
          });
        }
      }
    } else {
      await db.campProgress.update({
        where: { userId_campId: { userId: id, campId } },
        data: {
          gateAttempts: attemptNumber,
          gateScore: finalScore,
        },
      });

      await db.notification.create({
        data: {
          userId: id,
          type: "stumble",
          title: NOTIFICATION_TEMPLATES.stumble.title,
          message: NOTIFICATION_TEMPLATES.stumble.template(user.playName),
        },
      });

      if (attemptNumber >= 2) {
        await db.notification.create({
          data: {
            userId: id,
            type: "stumble",
            title: "مسار التعزيز",
            message: `ستحصل على جلسة توجيه فردية (20 دقيقة) ومهمة إصلاح محددة، ثم محاولة ثالثة أخيرة بلا نقاط.`,
          },
        });
      }
    }

    return NextResponse.json({
      attempt,
      passed,
      xpReward,
      coinsReward,
      badge: badgeAwarded,
      surpriseCard,
      nextCampUnlocked: passed && campId < CAMPS.length,
    });
  } catch (e: any) {
    console.error("Gate error:", e);
    return NextResponse.json(
      { error: e?.message || "خطأ" },
      { status: 500 }
    );
  }
}
