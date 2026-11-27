import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { cookies } from "next/headers";

// جلب تحديات بوابة معينة
export async function GET(req: NextRequest) {
  try {
    const cookieStore = await cookies();
    const id = cookieStore.get("user_id")?.value;
    if (!id)
      return NextResponse.json({ error: "غير مسجّل" }, { status: 401 });

    const url = new URL(req.url);
    const campId = Number(url.searchParams.get("campId"));

    if (!campId) {
      return NextResponse.json({ error: "campId مطلوب" }, { status: 400 });
    }

    const challenges = await db.gateChallenge.findMany({
      where: { campId, isActive: true },
      orderBy: { order: "asc" },
    });

    // إضافة حالة إجابات المستخدم
    const userSubmissions = await db.gateChallengeSubmission.findMany({
      where: { userId: id, challenge: { campId } },
      include: { challenge: true },
    });
    const submissionsMap = Object.fromEntries(
      userSubmissions.map((s) => [s.challengeId, s])
    );

    return NextResponse.json({
      challenges,
      submissionsMap,
    });
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message || "خطأ" },
      { status: 500 }
    );
  }
}

// إجابة على تحدّي بوابة
export async function POST(req: NextRequest) {
  try {
    const cookieStore = await cookies();
    const id = cookieStore.get("user_id")?.value;
    if (!id)
      return NextResponse.json({ error: "غير مسجّل" }, { status: 401 });

    const body = await req.json();
    const { challengeId, answer } = body;

    const challenge = await db.gateChallenge.findUnique({
      where: { id: challengeId },
    });
    if (!challenge) {
      return NextResponse.json({ error: "تحدّي غير موجود" }, { status: 404 });
    }

    // التحقق من الإجابة
    let score = 0;
    let feedback = "";
    if (challenge.correctAnswer) {
      if (answer.trim() === challenge.correctAnswer.trim()) {
        score = challenge.points;
        feedback = "✅ إجابة صحيحة!";
      } else {
        score = 0;
        feedback = `❌ إجابة غير صحيحة. الإجابة الصحيحة: ${challenge.correctAnswer}. ${challenge.explanation || ""}`;
      }
    } else {
      // للأسئلة المفتوحة، النقاط كاملة + تقييم لاحق
      score = challenge.points;
      feedback = "تم استلام إجابتك وستُقيَّم لاحقًا.";
    }

    // upsert submission
    const submission = await db.gateChallengeSubmission.upsert({
      where: {
        userId_challengeId: { userId: id, challengeId },
      },
      create: {
        userId: id,
        challengeId,
        answer,
        score,
        feedback,
      },
      update: {
        answer,
        score,
        feedback,
      },
    });

    return NextResponse.json({
      submission,
      correct: score === challenge.points,
      explanation: challenge.explanation,
    });
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message || "خطأ" },
      { status: 500 }
    );
  }
}
