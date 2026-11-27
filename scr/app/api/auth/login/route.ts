import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { seedGame } from "@/lib/seed";

export async function POST(req: NextRequest) {
  try {
    await seedGame();
    const body = await req.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: "البريد وكلمة المرور مطلوبان" },
        { status: 400 }
      );
    }

    const user = await db.user.findUnique({ where: { email } });
    if (!user || user.password !== password) {
      return NextResponse.json(
        { error: "بيانات الدخول غير صحيحة" },
        { status: 401 }
      );
    }

    if (!user.isActive) {
      return NextResponse.json(
        { error: "هذا الحساب معطّل، تواصل مع المنسّق" },
        { status: 403 }
      );
    }

    const res = NextResponse.json({ user: { ...user, password: undefined } });
    res.cookies.set("user_id", user.id, {
      httpOnly: true,
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
    });
    return res;
  } catch (e: any) {
    console.error("Login error:", e);
    return NextResponse.json(
      { error: e?.message || "خطأ في الدخول" },
      { status: 500 }
    );
  }
}
