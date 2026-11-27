import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { cookies } from "next/headers";
import { SESSIONS } from "@/lib/game-config";

// المنسّق ينشئ/يعدّل جدول الجلسات
export async function GET() {
  try {
    const cookieStore = await cookies();
    const id = cookieStore.get("user_id")?.value;
    if (!id)
      return NextResponse.json({ error: "غير مسجّل" }, { status: 401 });

    const me = await db.user.findUnique({ where: { id } });
    if (!me)
      return NextResponse.json({ error: "غير موجود" }, { status: 404 });
    if (me.role !== "coordinator" && me.role !== "trainer") {
      return NextResponse.json(
        { error: "صلاحية المنسّق والمدراء" },
        { status: 403 }
      );
    }

    const sessions = await db.scheduledSession.findMany({
      include: {
        attendance: true,
        createdBy: { select: { playName: true, realName: true } },
      },
      orderBy: { scheduledAt: "asc" },
    });

    const enriched = sessions.map((s) => {
      const info = SESSIONS.find((si) => si.id === s.sessionId);
      return {
        ...s,
        title: info?.title || s.title,
        topic: info?.topic,
        attendanceCount: s.attendance.filter((a) => a.status === "present").length,
        lateCount: s.attendance.filter((a) => a.status === "late").length,
        absentCount: s.attendance.filter((a) => a.status === "absent").length,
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

// إنشاء/تعديل جلسة مجدولة
export async function POST(req: NextRequest) {
  try {
    const cookieStore = await cookies();
    const id = cookieStore.get("user_id")?.value;
    if (!id)
      return NextResponse.json({ error: "غير مسجّل" }, { status: 401 });

    const me = await db.user.findUnique({ where: { id } });
    if (!me)
      return NextResponse.json({ error: "غير موجود" }, { status: 404 });
    if (me.role !== "coordinator" && me.role !== "trainer") {
      return NextResponse.json(
        { error: "صلاحية المنسّق والمدراء" },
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

// حذف جلسة مجدولة
export async function DELETE(req: NextRequest) {
  try {
    const cookieStore = await cookies();
    const id = cookieStore.get("user_id")?.value;
    if (!id)
      return NextResponse.json({ error: "غير مسجّل" }, { status: 401 });

    const me = await db.user.findUnique({ where: { id } });
    if (!me)
      return NextResponse.json({ error: "غير موجود" }, { status: 404 });
    if (me.role !== "coordinator") {
      return NextResponse.json(
        { error: "صلاحية المنسّق فقط" },
        { status: 403 }
      );
    }

    const url = new URL(req.url);
    const sessionId = url.searchParams.get("sessionId");

    if (!sessionId) {
      return NextResponse.json({ error: "sessionId مطلوب" }, { status: 400 });
    }

    await db.scheduledSession.delete({ where: { id: sessionId } });

    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message || "خطأ" },
      { status: 500 }
    );
  }
}
