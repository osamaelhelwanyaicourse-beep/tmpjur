import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { cookies } from "next/headers";

// إنشاء مراجعة أقران (SBI أو مراجعة حقيبة أو تقييم افتتاحية)
export async function POST(req: NextRequest) {
  try {
    const cookieStore = await cookies();
    const reviewerId = cookieStore.get("user_id")?.value;
    if (!reviewerId)
      return NextResponse.json({ error: "غير مسجّل" }, { status: 401 });

    const body = await req.json();
    const {
      revieweeId,
      campId,
      sessionId,
      reviewType = "sbi",
      situation = "",
      behavior = "",
      impact = "",
      score = 0,
      comments = "",
    } = body;

    if (!revieweeId || !campId) {
      return NextResponse.json(
        { error: "المُراجَع والمعسكر مطلوبان" },
        { status: 400 }
      );
    }

    if (reviewerId === revieweeId) {
      return NextResponse.json(
        { error: "لا يمكنك مراجعة نفسك" },
        { status: 400 }
      );
    }

    // التحقق من عدم وجود مراجعة سابقة لنفس النوع
    const existing = await db.peerReview.findFirst({
      where: {
        reviewerId,
        revieweeId,
        reviewType,
        campId,
        sessionId,
      },
    });
    if (existing) {
      return NextResponse.json(
        { error: "لقد قمت بمراجعة هذا المتدرب بالفعل في نفس النوع" },
        { status: 400 }
      );
    }

    const review = await db.peerReview.create({
      data: {
        reviewerId,
        revieweeId,
        campId,
        sessionId,
        reviewType,
        situation,
        behavior,
        impact,
        score,
        comments,
      },
    });

    // إشعار للمُراجَع
    const reviewer = await db.user.findUnique({ where: { id: reviewerId } });
    await db.notification.create({
      data: {
        userId: revieweeId,
        type: "excellence",
        title: "مراجعة أقران جديدة",
        message: `حصلت على مراجعة من ${reviewer?.playName} (${reviewType}). الدرجة: ${score}%`,
      },
    });

    return NextResponse.json({ review });
  } catch (e: any) {
    console.error("Peer review error:", e);
    return NextResponse.json(
      { error: e?.message || "خطأ" },
      { status: 500 }
    );
  }
}

// جلب المراجعات المستلمة (للمستخدم الحالي)
export async function GET(req: NextRequest) {
  try {
    const cookieStore = await cookies();
    const id = cookieStore.get("user_id")?.value;
    if (!id)
      return NextResponse.json({ error: "غير مسجّل" }, { status: 401 });

    const url = new URL(req.url);
    const type = url.searchParams.get("type");

    const where: any = { revieweeId: id };
    if (type) where.reviewType = type;

    const reviews = await db.peerReview.findMany({
      where,
      include: {
        reviewer: {
          select: { id: true, playName: true, realName: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ reviews });
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message || "خطأ" },
      { status: 500 }
    );
  }
}
