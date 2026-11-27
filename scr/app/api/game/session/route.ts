import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { cookies } from "next/headers";
import {
  CAMPS,
  getRank,
  NOTIFICATION_TEMPLATES,
} from "@/lib/game-config";

export async function POST(req: NextRequest) {
  try {
    const cookieStore = await cookies();
    const id = cookieStore.get("user_id")?.value;
    if (!id) return NextResponse.json({ error: "غير مسجّل" }, { status: 401 });

    const body = await req.json();
    const {
      sessionId,
      attendance = 0,
      sessionTask = 0,
      projectOutput = 0,
      homework = 0,
      journal = 0,
      shadowFeedback = 0,
    } = body;

    const camp = CAMPS.find((c) => c.sessions.includes(sessionId));
    if (!camp) {
      return NextResponse.json({ error: "جلسة غير صحيحة" }, { status: 400 });
    }

    const clamped = {
      attendance: Math.min(20, Math.max(0, attendance)),
      sessionTask: Math.min(30, Math.max(0, sessionTask)),
      projectOutput: Math.min(50, Math.max(0, projectOutput)),
      homework: Math.min(30, Math.max(0, homework)),
      journal: Math.min(10, Math.max(0, journal)),
      shadowFeedback: Math.min(10, Math.max(0, shadowFeedback)),
    };
    const totalXP =
      clamped.attendance +
      clamped.sessionTask +
      clamped.projectOutput +
      clamped.homework +
      clamped.journal +
      clamped.shadowFeedback;

    const existing = await db.sessionScore.findUnique({
      where: { userId_sessionId: { userId: id, sessionId } },
    });

    const prevXP = existing?.totalXP ?? 0;
    const delta = totalXP - prevXP;

    const score = await db.sessionScore.upsert({
      where: { userId_sessionId: { userId: id, sessionId } },
      create: {
        userId: id,
        sessionId,
        campId: camp.id,
        ...clamped,
        totalXP,
      },
      update: {
        ...clamped,
        totalXP,
      },
    });

    const user = await db.user.findUnique({ where: { id } });
    if (!user) return NextResponse.json({ error: "غير موجود" }, { status: 404 });

    const newXP = user.totalXP + delta;
    const oldRank = getRank(user.totalXP);
    const newRank = getRank(newXP);
    const newCoins = Math.floor(newXP / 10);

    let newStreak = user.streak;
    if (clamped.attendance >= 20) {
      newStreak = user.streak + 1;
    } else if (clamped.attendance < 10) {
      newStreak = 0;
    }

    const streakBonus = newStreak > user.streak ? 5 : 0;

    await db.user.update({
      where: { id },
      data: {
        totalXP: newXP + streakBonus,
        coins: newCoins,
        streak: newStreak,
        lastSessionDate: new Date(),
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

    if (newStreak >= 5) {
      const behaviorBadge = await db.badge.findUnique({
        where: { code: "behavior_regular" },
      });
      if (behaviorBadge) {
        const has = await db.userBadge.findUnique({
          where: {
            userId_badgeId: { userId: id, badgeId: behaviorBadge.id },
          },
        });
        if (!has) {
          await db.userBadge.create({
            data: { userId: id, badgeId: behaviorBadge.id },
          });
          await db.notification.create({
            data: {
              userId: id,
              type: "badge_earned",
              title: NOTIFICATION_TEMPLATES.badge_earned.title,
              message: NOTIFICATION_TEMPLATES.badge_earned.template(
                user.playName,
                `${behaviorBadge.icon} ${behaviorBadge.name}`
              ),
            },
          });
        }
      }
    }

    return NextResponse.json({
      score,
      totalXP: newXP + streakBonus,
      streakBonus,
      newStreak,
      rankUp: newRank.id > oldRank.id ? newRank : null,
    });
  } catch (e: any) {
    console.error("Session score error:", e);
    return NextResponse.json(
      { error: e?.message || "خطأ" },
      { status: 500 }
    );
  }
}
