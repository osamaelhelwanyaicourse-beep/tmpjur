import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { cookies } from "next/headers";

// تسجيل الحضور لجلسة مجدولة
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
    const { sessionId, records } = body;
    // records: [{ userId, status: "present"|"late"|"absent"|"excused", notes? }]

    if (!sessionId || !Array.isArray(records)) {
      return NextResponse.json(
        { error: "الجلسة والسجلات مطلوبة" },
        { status: 400 }
      );
    }

    const results = [];
    for (const r of records) {
      const existing = await db.attendanceRecord.findUnique({
        where: { userId_sessionId: { userId: r.userId, sessionId } },
      });
      const rec = await db.attendanceRecord.upsert({
        where: { userId_sessionId: { userId: r.userId, sessionId } },
        create: {
          userId: r.userId,
          sessionId,
          status: r.status,
          notes: r.notes,
          arrivalTime: r.arrivalTime ? new Date(r.arrivalTime) : null,
        },
        update: {
          status: r.status,
          notes: r.notes,
          arrivalTime: r.arrivalTime ? new Date(r.arrivalTime) : null,
        },
      });
      results.push(rec);

      // تحديث نقاط الحضور تلقائيًا في الجلسة المناسبة
      // (نحصل على الجلسة المجدولة لمعرفة sessionId الأصلي)
      const scheduled = await db.scheduledSession.findUnique({ where: { id: sessionId } });
      if (scheduled) {
        const attendancePoints =
          r.status === "present" ? 20 :
          r.status === "late" ? 10 :
          r.status === "excused" ? 5 : 0;

        // upsert session score
        const existingScore = await db.sessionScore.findUnique({
          where: { userId_sessionId: { userId: r.userId, sessionId: scheduled.sessionId } },
        });
        await db.sessionScore.upsert({
          where: { userId_sessionId: { userId: r.userId, sessionId: scheduled.sessionId } },
          create: {
            userId: r.userId,
            sessionId: scheduled.sessionId,
            campId: scheduled.sessionId <= 2 ? 1 : scheduled.sessionId <= 5 ? 2 : scheduled.sessionId <= 7 ? 3 : scheduled.sessionId <= 9 ? 4 : scheduled.sessionId <= 13 ? 5 : 6,
            attendance: attendancePoints,
            totalXP: attendancePoints,
          },
          update: {
            attendance: attendancePoints,
            totalXP: (existingScore?.sessionTask ?? 0) + (existingScore?.projectOutput ?? 0) + (existingScore?.homework ?? 0) + (existingScore?.journal ?? 0) + (existingScore?.shadowFeedback ?? 0) + attendancePoints,
          },
        });
      }
    }

    return NextResponse.json({ ok: true, count: results.length });
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message || "خطأ" },
      { status: 500 }
    );
  }
}

// جلب سجل الحضور لجلسة
export async function GET(req: NextRequest) {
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

    const url = new URL(req.url);
    const sessionId = url.searchParams.get("sessionId");

    if (!sessionId) {
      return NextResponse.json({ error: "sessionId مطلوب" }, { status: 400 });
    }

    const records = await db.attendanceRecord.findMany({
      where: { sessionId },
      include: {
        user: { select: { id: true, playName: true, realName: true, team: true } },
      },
    });

    return NextResponse.json({ records });
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message || "خطأ" },
      { status: 500 }
    );
  }
}
