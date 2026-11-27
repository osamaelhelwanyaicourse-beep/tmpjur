import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { cookies } from "next/headers";
import { VOTE_CATEGORIES } from "@/lib/game-config";

// جلب نتائج التصويت (لل大军)
export async function GET(req: NextRequest) {
  try {
    const cookieStore = await cookies();
    const id = cookieStore.get("user_id")?.value;
    if (!id)
      return NextResponse.json({ error: "غير مسجّل" }, { status: 401 });

    const url = new URL(req.url);
    const category = url.searchParams.get("category");
    const week = Number(url.searchParams.get("week") || getCurrentWeek());

    const where: any = { weekNumber: week };
    if (category) where.category = category;

    const votes = await db.vote.findMany({
      where,
      include: {
        voter: { select: { playName: true, realName: true } },
      },
    });

    // تجميع الأصوات
    const tallies: Record<string, Record<string, number>> = {};
    for (const vote of votes) {
      if (!tallies[vote.category]) tallies[vote.category] = {};
      tallies[vote.category][vote.targetId] =
        (tallies[vote.category][vote.targetId] || 0) + 1;
    }

    // إضافة أسماء المتدربين
    const allTrainees = await db.user.findMany({
      where: { role: "trainee" },
      select: { id: true, playName: true, realName: true, team: true },
    });
    const traineesMap = Object.fromEntries(allTrainees.map((t) => [t.id, t]));

    const results: any = {};
    for (const cat of Object.keys(tallies)) {
      results[cat] = Object.entries(tallies[cat])
        .map(([tid, count]) => ({
          user: traineesMap[tid],
          votes: count,
        }))
        .sort((a, b) => b.votes - a.votes);
    }

    // هل صوّت المستخدم؟
    const myVotes = await db.vote.findMany({
      where: { voterId: id, weekNumber: week },
    });
    const myVotesSet = new Set(myVotes.map((v) => v.category));

    return NextResponse.json({
      results,
      myVotes: Object.fromEntries(myVotes.map((v) => [v.category, v.targetId])),
      hasVotedIn: myVotesSet,
      weekNumber: week,
      categories: VOTE_CATEGORIES,
    });
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message || "خطأ" },
      { status: 500 }
    );
  }
}

// التصويت (متدرب واحد لكل فئة في الأسبوع)
export async function POST(req: NextRequest) {
  try {
    const cookieStore = await cookies();
    const id = cookieStore.get("user_id")?.value;
    if (!id)
      return NextResponse.json({ error: "غير مسجّل" }, { status: 401 });

    const user = await db.user.findUnique({ where: { id } });
    if (!user)
      return NextResponse.json({ error: "غير موجود" }, { status: 404 });
    if (user.role !== "trainee") {
      return NextResponse.json(
        { error: "التصويت للمتدربين فقط" },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { category, targetId } = body;
    const week = getCurrentWeek();

    if (!VOTE_CATEGORIES.find((c) => c.code === category)) {
      return NextResponse.json({ error: "فئة تصويت غير صحيحة" }, { status: 400 });
    }
    if (!targetId) {
      return NextResponse.json({ error: "هدف التصويت مطلوب" }, { status: 400 });
    }
    if (targetId === id) {
      return NextResponse.json(
        { error: "لا يمكنك التصويت لنفسك" },
        { status: 400 }
      );
    }

    // التحقق من عدم التصويت المسبق
    const existing = await db.vote.findUnique({
      where: {
        voterId_category_weekNumber: {
          voterId: id,
          category,
          weekNumber: week,
        },
      },
    });
    if (existing) {
      return NextResponse.json(
        { error: "لقد صوّتت بالفعل في هذه الفئة هذا الأسبوع" },
        { status: 400 }
      );
    }

    const vote = await db.vote.create({
      data: {
        voterId: id,
        category,
        targetId,
        weekNumber: week,
      },
    });

    return NextResponse.json({ vote });
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message || "خطأ" },
      { status: 500 }
    );
  }
}

function getCurrentWeek(): number {
  // أسبوع منذ بداية السنة
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 1);
  const diff = now.getTime() - start.getTime();
  return Math.ceil(diff / (7 * 24 * 60 * 60 * 1000));
}
