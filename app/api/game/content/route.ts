import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { cookies } from "next/headers";
import { CAMPS } from "@/lib/game-config";

// جلب المحتوى التعليمي لجلسة أو معسكر
export async function GET(req: NextRequest) {
  try {
    const cookieStore = await cookies();
    const id = cookieStore.get("user_id")?.value;
    if (!id)
      return NextResponse.json({ error: "غير مسجّل" }, { status: 401 });

    const url = new URL(req.url);
    const sessionId = url.searchParams.get("sessionId");
    const campId = url.searchParams.get("campId");

    const where: any = {};
    if (sessionId) where.sessionId = Number(sessionId);
    if (campId) where.campId = Number(campId);

    let contents = await db.sessionContent.findMany({ where });

    // فلترة المحتوى الحصري بحسب المعسكر المفتوح
    const user = await db.user.findUnique({ where: { id } });
    if (user) {
      contents = contents.filter((c) => {
        if (!c.isExclusive || !c.unlockCampId) return true;
        return user.currentCampId >= c.unlockCampId;
      });
    }

    return NextResponse.json({ contents });
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message || "خطأ" },
      { status: 500 }
    );
  }
}
