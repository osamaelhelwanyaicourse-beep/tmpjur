import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { cookies } from "next/headers";
import { CAMPS, RANKS, BADGES, SIDE_TASKS } from "@/lib/game-config";

// تصدير تقرير شامل CSV (للمنسّق)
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

    const trainees = await db.user.findMany({
      where: { role: "trainee" },
      include: {
        team: true,
        sessionScores: true,
        gateScores: true,
        badges: { include: { badge: true } },
        sideTasks: true,
        campProgress: true,
        journalEntries: true,
      },
      orderBy: { totalXP: "desc" },
    });

    // بناء CSV
    const headers = [
      "الاسم الحقيقي",
      "اسم اللعب",
      "البريد",
      "الفريق",
      "المعسكر الحالي",
      "نقاط الخبرة",
      "الرتبة",
      "العملات",
      "سلسلة الالتزام",
      "الجوكرات المتبقية",
      "عدد الشارات",
      "المعسكرات المكتملة",
      "نقاط الجلسة 1",
      "نقاط الجلسة 2",
      "نقاط الجلسة 3",
      "نقاط الجلسة 4",
      "نقاط الجلسة 5",
      "نقاط الجلسة 6",
      "نقاط الجلسة 7",
      "نقاط الجلسة 8",
      "نقاط الجلسة 9",
      "نقاط الجلسة 10",
      "نقاط الجلسة 11",
      "نقاط الجلسة 12",
      "نقاط الجلسة 13",
      "نقاط الجلسة 14",
      "نقاط البوابات",
      "المهام الجانبية",
      "تأملات الدفتر",
    ];

    const rows = trainees.map((t) => {
      const rank = RANKS.slice().reverse().find((r) => t.totalXP >= r.minXP) || RANKS[0];
      const completedCamps = t.campProgress.filter((c) => c.gatePassed).length;
      const sessionScores: number[] = [];
      for (let i = 1; i <= 14; i++) {
        const s = t.sessionScores.find((sc) => sc.sessionId === i);
        sessionScores.push(s?.totalXP ?? 0);
      }
      const gateXP = t.gateScores.filter((g) => g.passed).reduce((sum, g) => sum + (g.campId === 6 ? 300 : 100), 0);
      const sideXP = t.sideTasks.reduce((sum, st) => sum + st.points, 0);

      return [
        t.realName,
        t.playName,
        t.email,
        t.team?.name || "",
        t.currentCampId,
        t.totalXP,
        rank.name,
        t.coins,
        t.streak,
        t.jokersRemaining,
        t.badges.length,
        completedCamps,
        ...sessionScores,
        gateXP,
        sideXP,
        t.journalEntries.length,
      ];
    });

    // إنشاء CSV
    const csv = [
      headers.join(","),
      ...rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")),
    ].join("\n");

    // إضافة BOM لدعم العربية في Excel
    const csvWithBom = "\uFEFF" + csv;

    return new NextResponse(csvWithBom, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="qimat-al-mudarib-${new Date().toISOString().split("T")[0]}.csv"`,
      },
    });
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message || "خطأ" },
      { status: 500 }
    );
  }
}
