import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { cookies } from "next/headers";

// إدارة الفرق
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

    const teams = await db.team.findMany({
      include: {
        members: {
          select: {
            id: true,
            playName: true,
            realName: true,
            totalXP: true,
            currentCampId: true,
            streak: true,
            badges: { select: { id: true } },
          },
        },
      },
      orderBy: { name: "asc" },
    });

    const enriched = teams.map((t) => ({
      ...t,
      membersCount: t.members.length,
      avgXP: t.members.length > 0
        ? Math.round(t.members.reduce((s, m) => s + m.totalXP, 0) / t.members.length)
        : 0,
      totalBadges: t.members.reduce((s, m) => s + m.badges.length, 0),
      completedCamps: t.members.filter((m) => m.currentCampId > 1).length,
    }));

    return NextResponse.json({ teams: enriched });
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message || "خطأ" },
      { status: 500 }
    );
  }
}

// إنشاء فريق جديد
export async function POST(req: Request) {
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

    const body = await req.json();
    const { name, icon, color, description } = body;

    if (!name || !icon || !color) {
      return NextResponse.json(
        { error: "الاسم والأيقونة واللون مطلوبة" },
        { status: 400 }
      );
    }

    const team = await db.team.create({
      data: { name, icon, color, description },
    });

    return NextResponse.json({ team });
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message || "خطأ" },
      { status: 500 }
    );
  }
}
