import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { cookies } from "next/headers";
import { CAMPS, getRank } from "@/lib/game-config";

// المدرب يحدّث نقاط جلسة لمتدرب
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
    const {
      userId,
      sessionId,
      attendance,
      sessionTask,
      projectOutput,
      homework,
      journal,
      shadowFeedback,
      feedback,
    } = body;

    if (!userId || !sessionId) {
      return NextResponse.json(
        { error: "المتدرب والجلسة مطلوبان" },
        { status: 400 }
      );
    }

    const trainee = await db.user.findUnique({ where: { id: userId } });
    if (!trainee || trainee.role !== "trainee") {
      return NextResponse.json({ error: "متدرب غير صحيح" }, { status: 400 });
    }

    const camp = CAMPS.find((c) => c.sessions.includes(sessionId));
    if (!camp) {
      return NextResponse.json({ error: "جلسة غير صحيحة" }, { status: 400 });
    }

    const clamped = {
      attendance: clamp(attendance ?? 0, 0, 20),
      sessionTask: clamp(sessionTask ?? 0, 0, 30),
      projectOutput: clamp(projectOutput ?? 0, 0, 50),
      homework: clamp(homework ?? 0, 0, 30),
      journal: clamp(journal ?? 0, 0, 10),
      shadowFeedback: clamp(shadowFeedback ?? 0, 0, 10),
    };
    const totalXP = Object.values(clamped).reduce((a, b) => a + b, 0);

    const existing = await db.sessionScore.findUnique({
      where: { userId_sessionId: { userId, sessionId } },
    });
    const prevXP = existing?.totalXP ?? 0;
    const delta = totalXP - prevXP;

    const score = await db.sessionScore.upsert({
      where: { userId_sessionId: { userId, sessionId } },
      create: {
        userId,
        sessionId,
        campId: camp.id,
        ...clamped,
        totalXP,
        feedback,
        gradedBy: id,
      },
      update: {
        ...clamped,
        totalXP,
        feedback,
        gradedBy: id,
      },
    });

    // تحديث نقاط المتدرب
    const oldRank = getRank(trainee.totalXP);
    const newXP = trainee.totalXP + delta;
    const newRank = getRank(newXP);
    await db.user.update({
      where: { id: userId },
      data: {
        totalXP: newXP,
        coins: Math.floor(newXP / 10),
      },
    });

    if (newRank.id > oldRank.id) {
      await db.notification.create({
        data: {
          userId,
          type: "rank_up",
          title: "ترقية الرتبة",
          message: `تهانينا يا ${trainee.playName}! وصلت إلى رتبة "${newRank.name}". مكافأتك: ${newRank.reward}.`,
        },
      });
    }

    return NextResponse.json({ score, newXP, rankUp: newRank.id > oldRank.id ? newRank : null });
  } catch (e: any) {
    console.error("Trainer score error:", e);
    return NextResponse.json(
      { error: e?.message || "خطأ" },
      { status: 500 }
    );
  }
}

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}
