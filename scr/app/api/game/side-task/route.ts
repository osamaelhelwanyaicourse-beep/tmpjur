import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { cookies } from "next/headers";
import { SIDE_TASKS, NOTIFICATION_TEMPLATES, getRank } from "@/lib/game-config";

export async function POST(req: NextRequest) {
  try {
    const cookieStore = await cookies();
    const id = cookieStore.get("user_id")?.value;
    if (!id) return NextResponse.json({ error: "غير مسجّل" }, { status: 401 });

    const body = await req.json();
    const { taskCode, description } = body;

    const task = SIDE_TASKS.find((t) => t.code === taskCode);
    if (!task) return NextResponse.json({ error: "مهمة غير صحيحة" }, { status: 400 });

    const existing = await db.sideTaskCompletion.findUnique({
      where: { userId_taskCode: { userId: id, taskCode } },
    });
    if (existing) {
      return NextResponse.json({ error: "أكملت هذه المهمة بالفعل" }, { status: 400 });
    }

    const completion = await db.sideTaskCompletion.create({
      data: {
        userId: id,
        taskCode,
        points: task.points,
        description,
      },
    });

    const user = await db.user.findUnique({ where: { id } });
    if (!user) return NextResponse.json({ error: "غير موجود" }, { status: 404 });

    const oldRank = getRank(user.totalXP);
    const newXP = user.totalXP + task.points;
    const newRank = getRank(newXP);

    await db.user.update({
      where: { id },
      data: {
        totalXP: newXP,
        coins: { increment: Math.floor(task.points / 10) },
      },
    });

    if (taskCode === "help_peer") {
      const helpCount = await db.sideTaskCompletion.count({
        where: { userId: id, taskCode: "help_peer" },
      });
      if (helpCount >= 3) {
        const badge = await db.badge.findUnique({
          where: { code: "behavior_team_maker" },
        });
        if (badge) {
          const hasBadge = await db.userBadge.findUnique({
            where: { userId_badgeId: { userId: id, badgeId: badge.id } },
          });
          if (!hasBadge) {
            await db.userBadge.create({
              data: { userId: id, badgeId: badge.id },
            });
            await db.user.update({
              where: { id },
              data: { totalXP: { increment: badge.points } },
            });
            await db.notification.create({
              data: {
                userId: id,
                type: "badge_earned",
                title: NOTIFICATION_TEMPLATES.badge_earned.title,
                message: NOTIFICATION_TEMPLATES.badge_earned.template(
                  user.playName,
                  `${badge.icon} ${badge.name}`
                ),
              },
            });
          }
        }
      }
    }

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

    return NextResponse.json({
      completion,
      points: task.points,
      rankUp: newRank.id > oldRank.id ? newRank : null,
    });
  } catch (e: any) {
    console.error("Side task error:", e);
    return NextResponse.json(
      { error: e?.message || "خطأ" },
      { status: 500 }
    );
  }
}
