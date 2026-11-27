import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { cookies } from "next/headers";

// المدرب يرسل رسالة تشجيع شخصية لمتدرب
export async function POST(req: NextRequest) {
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

    const body = await req.json();
    const { userId, title, message } = body;

    if (!userId || !title || !message) {
      return NextResponse.json(
        { error: "المتدرب والعنوان والرسالة مطلوبون" },
        { status: 400 }
      );
    }

    const trainee = await db.user.findUnique({ where: { id: userId } });
    if (!trainee || trainee.role !== "trainee") {
      return NextResponse.json({ error: "متدرب غير صحيح" }, { status: 400 });
    }

    const notification = await db.notification.create({
      data: {
        userId,
        type: "excellence",
        title: `💌 ${title}`,
        message: `${message}\n\n— ${me.playName}`,
      },
    });

    return NextResponse.json({ notification });
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message || "خطأ" },
      { status: 500 }
    );
  }
}
