import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { cookies } from "next/headers";

// جلب كل مراجعات الأقران (للمدرب/المنسّق) — معلومات المُراجِع والمُراجَع
export async function GET() {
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

    const reviews = await db.peerReview.findMany({
      include: {
        reviewer: {
          select: { id: true, playName: true, realName: true, teamId: true },
        },
        reviewee: {
          select: { id: true, playName: true, realName: true, teamId: true },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 200,
    });

    return NextResponse.json({ reviews });
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message || "خطأ" },
      { status: 500 }
    );
  }
}
