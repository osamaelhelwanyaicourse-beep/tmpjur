import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { cookies } from "next/headers";

// جلب كل المتدربين (للمدرب/المنسّق)
export async function GET(req: NextRequest) {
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

    const url = new URL(req.url);
    const teamId = url.searchParams.get("teamId");
    const campId = url.searchParams.get("campId");

    const where: any = { role: "trainee" };
    if (teamId) where.teamId = teamId;
    if (campId) where.currentCampId = Number(campId);

    const trainees = await db.user.findMany({
      where,
      include: {
        team: true,
        campProgress: true,
        sessionScores: true,
        gateScores: true,
        badges: { include: { badge: true } },
        sideTasks: true,
        journalEntries: true,
      },
      orderBy: { totalXP: "desc" },
    });

    return NextResponse.json({ trainees });
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message || "خطأ" },
      { status: 500 }
    );
  }
}
