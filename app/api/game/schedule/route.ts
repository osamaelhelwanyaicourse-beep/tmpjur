import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { cookies } from "next/headers";
import { SESSIONS } from "@/lib/game-config";

// جلب جدول الجلسات
export async function GET() {
  try {
    const cookieStore = await cookies();
    const id = cookieStore.get("user_id")?.value;
    if (!id)
      return NextResponse.json({ error: "غير مسجّل" }, { status: 401 });

    const sessions = await db.scheduledSession.findMany({
      include: {
        attendance: true,
        createdBy: { select: { playName: true, realName: true } },
      },
      orderBy: { scheduledAt: "asc" },
    });

    // إضافة معلومات الجلسة من config
    const enriched = sessions.map((s) => {
      const info = SESSIONS.find((si) => si.id === s.sessionId);
      return {
        ...s,
        title: info?.title || s.title,
        topic: info?.topic,
      };
    });

    return NextResponse.json({ sessions: enriched });
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message || "خطأ" },
      { status: 500 }
    );
  }
}

// إنشاء/تعديل جلسة مجدولة (منسّق)
export async function POST(req: NextRequest) {
  try {
    const cookieStore = await cookies();
    const id = cookieStore.get("user_id")?.value;
    if (!id)
      return NextResponse.json({ error: "غير مسجّل" }, { status: 401 });

    const user = await db.user.findUnique({ where: { id } });
    if (!user) return NextResponse.json({ error: "غير موجود" }, { status: 404 });
    if (user.role !== "coordinator" && user.role !== "trainer") {
      return NextResponse.json(
        { error: "صلاحية الجدولة للمنسّق والمدراء" },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { sessionId, scheduledAt, location, meetingLink, notes } = body;

    const info = SESSIONS.find((s) => s.id === sessionId);
    if (!info) {
      return NextResponse.json({ error: "جلسة غير صحيحة" }, { status: 400 });
    }

    const session = await db.scheduledSession.create({
      data: {
        sessionId,
        title: info.title,
        scheduledAt: new Date(scheduledAt),
        location,
        meetingLink,
        notes,
        createdById: id,
      },
    });

    // إشعار لكل المتدربين
    const trainees = await db.user.findMany({ where: { role: "trainee" } });
    for (const t of trainees) {
      await db.notification.create({
        data: {
          userId: t.id,
          type: "excellence",
          title: `📅 جدول جديد: ${info.title}`,
          message: `الجلسة في ${new Date(scheduledAt).toLocaleString("ar-EG")}${location ? ` - ${location}` : ""}`,
        },
      });
    }

    return NextResponse.json({ session });
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message || "خطأ" },
      { status: 500 }
    );
  }
}
