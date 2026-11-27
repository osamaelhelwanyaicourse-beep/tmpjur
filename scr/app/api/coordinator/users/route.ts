import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { cookies } from "next/headers";

// إدارة كل المستخدمين (للمنسّق)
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
    const role = url.searchParams.get("role");
    const teamId = url.searchParams.get("teamId");

    const where: any = {};
    if (role) where.role = role;
    if (teamId) where.teamId = teamId;

    const users = await db.user.findMany({
      where,
      include: {
        team: true,
      },
      orderBy: { createdAt: "desc" },
    });

    // إخفاء كلمات المرور
    const sanitized = users.map((u) => ({ ...u, password: undefined }));

    return NextResponse.json({ users: sanitized });
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message || "خطأ" },
      { status: 500 }
    );
  }
}

// تعديل حالة مستخدم (تفعيل/تعطيل/تغيير فريق)
export async function PATCH(req: NextRequest) {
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
    const { userId, isActive, teamId, role, jokersRemaining } = body;

    if (!userId) {
      return NextResponse.json({ error: "userId مطلوب" }, { status: 400 });
    }

    const updates: any = {};
    if (typeof isActive === "boolean") updates.isActive = isActive;
    if (teamId !== undefined) updates.teamId = teamId || null;
    if (role) updates.role = role;
    if (typeof jokersRemaining === "number") updates.jokersRemaining = jokersRemaining;

    const user = await db.user.update({
      where: { id: userId },
      data: updates,
    });

    return NextResponse.json({ user: { ...user, password: undefined } });
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message || "خطأ" },
      { status: 500 }
    );
  }
}
