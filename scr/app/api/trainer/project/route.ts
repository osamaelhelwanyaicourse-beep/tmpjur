import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { cookies } from "next/headers";
import { NOTIFICATION_TEMPLATES } from "@/lib/game-config";

// المدرب يعتمد/يرفض مخرج مشروع لمعسكر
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
    const { userId, campId, accepted, feedback } = body;

    if (!userId || !campId || typeof accepted !== "boolean") {
      return NextResponse.json(
        { error: "المتدرب والمعسكر والقرار مطلوبون" },
        { status: 400 }
      );
    }

    const trainee = await db.user.findUnique({ where: { id: userId } });
    if (!trainee || trainee.role !== "trainee") {
      return NextResponse.json({ error: "متدرب غير صحيح" }, { status: 400 });
    }

    const progress = await db.campProgress.findUnique({
      where: { userId_campId: { userId, campId } },
    });
    if (!progress) {
      return NextResponse.json({ error: "لا يوجد تقدم في هذا المعسكر" }, { status: 400 });
    }

    await db.campProgress.update({
      where: { userId_campId: { userId, campId } },
      data: {
        projectAccepted: accepted,
        projectFeedback: feedback || null,
        projectAcceptedBy: id,
      },
    });

    // إشعار للمتدرب
    await db.notification.create({
      data: {
        userId,
        type: accepted ? "gate_passed" : "stumble",
        title: accepted
          ? "تم اعتماد مخرج المشروع"
          : "مخرج المشروع يحتاج تحسين",
        message: accepted
          ? `أحسنت يا ${trainee.playName}! تم اعتماد مخرج مشروعك في المعسكر ${campId}.${feedback ? ` ملاحظات: ${feedback}` : ""}`
          : `مخرج مشروعك في المعسكر ${campId} يحتاج إلى تحسين. ${feedback ? `ملاحظات: ${feedback}` : ""} أعد المحاولة.`,
      },
    });

    return NextResponse.json({ ok: true, accepted });
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message || "خطأ" },
      { status: 500 }
    );
  }
}
