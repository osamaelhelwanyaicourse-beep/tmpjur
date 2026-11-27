import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { cookies } from "next/headers";

export async function PATCH(req: NextRequest) {
  try {
    const cookieStore = await cookies();
    const id = cookieStore.get("user_id")?.value;
    if (!id) return NextResponse.json({ error: "غير مسجّل" }, { status: 401 });

    const body = await req.json();
    const { notificationId } = body;

    await db.notification.update({
      where: { id: notificationId, userId: id },
      data: { read: true },
    });

    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message || "خطأ" },
      { status: 500 }
    );
  }
}

export async function POST() {
  try {
    const cookieStore = await cookies();
    const id = cookieStore.get("user_id")?.value;
    if (!id) return NextResponse.json({ error: "غير مسجّل" }, { status: 401 });

    await db.notification.updateMany({
      where: { userId: id, read: false },
      data: { read: true },
    });

    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message || "خطأ" },
      { status: 500 }
    );
  }
}
