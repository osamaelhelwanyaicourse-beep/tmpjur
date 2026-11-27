import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { cookies } from "next/headers";

// المدرب يعلن تحدي الأسبوع (يُنشئ إعلانًا من نوع weekly_challenge)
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
    const { title, content } = body;

    if (!title || !content) {
      return NextResponse.json(
        { error: "العنوان والمحتوى مطلوبان" },
        { status: 400 }
      );
    }

    const announcement = await db.announcement.create({
      data: {
        userId: id,
        title,
        content,
        type: "weekly_challenge",
        isPinned: true,
      },
      include: {
        user: {
          select: { id: true, playName: true, realName: true, role: true },
        },
      },
    });

    // إشعار لكل المتدربين
    const trainees = await db.user.findMany({ where: { role: "trainee" } });
    for (const t of trainees) {
      await db.notification.create({
        data: {
          userId: t.id,
          type: "excellence",
          title: `🏅 تحدّي الأسبوع: ${title}`,
          message: content.substring(0, 200),
        },
      });
    }

    // إعلان في المحادثة العامة
    await db.chatMessage.create({
      data: {
        userId: id,
        teamId: null,
        content: `🏅 تحدّي الأسبوع: ${title}\n\n${content}`,
        type: "announcement",
      },
    });

    return NextResponse.json({ announcement });
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message || "خطأ" },
      { status: 500 }
    );
  }
}
