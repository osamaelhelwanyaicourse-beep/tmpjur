import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { cookies } from "next/headers";

export async function POST(req: NextRequest) {
  try {
    const cookieStore = await cookies();
    const id = cookieStore.get("user_id")?.value;
    if (!id) return NextResponse.json({ error: "غير مسجّل" }, { status: 401 });

    const body = await req.json();
    const { sessionId, content } = body;

    if (!sessionId || !content || content.trim().length < 3) {
      return NextResponse.json(
        { error: "المحتوى يجب أن يكون 3 أحرف على الأقل" },
        { status: 400 }
      );
    }

    const entry = await db.journalEntry.upsert({
      where: { userId_sessionId: { userId: id, sessionId } },
      create: {
        userId: id,
        sessionId,
        content,
      },
      update: { content },
    });

    const journalCount = await db.journalEntry.count({
      where: { userId: id },
    });
    let badgeAwarded = null;
    if (journalCount >= 14) {
      const badge = await db.badge.findUnique({
        where: { code: "behavior_reflective" },
      });
      if (badge) {
        const hasBadge = await db.userBadge.findUnique({
          where: { userId_badgeId: { userId: id, badgeId: badge.id } },
        });
        if (!hasBadge) {
          await db.userBadge.create({
            data: { userId: id, badgeId: badge.id },
          });
          await db.user.update({
            where: { id },
            data: {
              totalXP: { increment: badge.points },
              coins: { increment: Math.floor(badge.points / 10) },
            },
          });
          badgeAwarded = badge;
        }
      }
    }

    return NextResponse.json({ entry, journalCount, badgeAwarded });
  } catch (e: any) {
    console.error("Journal error:", e);
    return NextResponse.json(
      { error: e?.message || "خطأ" },
      { status: 500 }
    );
  }
}
