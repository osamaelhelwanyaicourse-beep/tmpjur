import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { cookies } from "next/headers";
import { BADGES, NOTIFICATION_TEMPLATES, getRank } from "@/lib/game-config";

// المدرب يمنح شارة لمتدرب (خاصة السرية والسلوكية)
export async function POST(req: NextRequest) {
  try {
    const cookieStore = await cookies();
    const id = cookieStore.get("user_id")?.value;
    if (!id)
      return NextResponse.json({ error: "غير مسجّل" }, { status: 401 });

    const me = await db.user.findUnique({ where: { id } });
    if (!me)
      return NextResponse.json({ error: "غير موجود" }, { status: 404 });
    if (me.role !== "trainer" && me.role !== "coordinator") {
      return NextResponse.json(
        { error: "صلاحية المدراء والمنسّقين فقط" },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { userId, badgeCode } = body;

    const trainee = await db.user.findUnique({ where: { id: userId } });
    if (!trainee || trainee.role !== "trainee") {
      return NextResponse.json({ error: "متدرب غير صحيح" }, { status: 400 });
    }

    const badgeDef = BADGES.find((b) => b.code === badgeCode);
    if (!badgeDef) {
      return NextResponse.json({ error: "شارة غير صحيحة" }, { status: 400 });
    }

    const badge = await db.badge.findUnique({ where: { code: badgeCode } });
    if (!badge) {
      return NextResponse.json({ error: "الشارة غير موجودة في القاعدة" }, { status: 400 });
    }

    const has = await db.userBadge.findUnique({
      where: { userId_badgeId: { userId, badgeId: badge.id } },
    });
    if (has) {
      return NextResponse.json({ error: "المتدرب لديه هذه الشارة" }, { status: 400 });
    }

    await db.userBadge.create({
      data: { userId, badgeId: badge.id, awardedBy: id },
    });

    // منح النقاط
    const oldRank = getRank(trainee.totalXP);
    const newXP = trainee.totalXP + badge.points;
    const newRank = getRank(newXP);
    await db.user.update({
      where: { id: userId },
      data: {
        totalXP: { increment: badge.points },
        coins: { increment: Math.floor(badge.points / 10) },
      },
    });

    // إشعار للمتدرب
    await db.notification.create({
      data: {
        userId,
        type: "badge_earned",
        title: NOTIFICATION_TEMPLATES.badge_earned.title,
        message: NOTIFICATION_TEMPLATES.badge_earned.template(
          trainee.playName,
          `${badge.icon} ${badge.name}`
        ),
      },
    });

    if (newRank.id > oldRank.id) {
      await db.notification.create({
        data: {
          userId,
          type: "rank_up",
          title: NOTIFICATION_TEMPLATES.rank_up.title,
          message: NOTIFICATION_TEMPLATES.rank_up.template(
            trainee.playName,
            newRank.name,
            newRank.reward
          ),
        },
      });
    }

    return NextResponse.json({ badge, rankUp: newRank.id > oldRank.id ? newRank : null });
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message || "خطأ" },
      { status: 500 }
    );
  }
}

// قائمة الشارات المتاحة للمنح
export async function GET() {
  return NextResponse.json({
    badges: BADGES.filter((b) => b.type === "secret" || b.type === "behavior" || b.type === "skill"),
  });
}
