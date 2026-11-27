import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { cookies } from "next/headers";

// جلب رسائل المحادثة (للفريق أو عامة)
export async function GET(req: NextRequest) {
  try {
    const cookieStore = await cookies();
    const id = cookieStore.get("user_id")?.value;
    if (!id)
      return NextResponse.json({ error: "غير مسجّل" }, { status: 401 });

    const user = await db.user.findUnique({ where: { id } });
    if (!user)
      return NextResponse.json({ error: "غير موجود" }, { status: 404 });

    const url = new URL(req.url);
    const teamOnly = url.searchParams.get("team") === "true";

    // الرسائل العامة + رسائل فريق المستخدم
    const messages = await db.chatMessage.findMany({
      where: teamOnly
        ? { teamId: user.teamId }
        : {
            OR: [
              { teamId: null, type: { in: ["text", "announcement", "system"] } },
              { teamId: user.teamId },
            ],
          },
      include: {
        user: {
          select: {
            id: true,
            playName: true,
            realName: true,
            role: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    });

    return NextResponse.json({
      messages: messages.reverse(),
    });
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message || "خطأ" },
      { status: 500 }
    );
  }
}

// إرسال رسالة
export async function POST(req: NextRequest) {
  try {
    const cookieStore = await cookies();
    const id = cookieStore.get("user_id")?.value;
    if (!id)
      return NextResponse.json({ error: "غير مسجّل" }, { status: 401 });

    const body = await req.json();
    const { content, teamOnly = false } = body;

    if (!content || content.trim().length === 0) {
      return NextResponse.json({ error: "الرسالة فارغة" }, { status: 400 });
    }

    if (content.length > 500) {
      return NextResponse.json(
        { error: "الرسالة طويلة جدًا (حد 500 حرف)" },
        { status: 400 }
      );
    }

    const user = await db.user.findUnique({ where: { id } });
    if (!user)
      return NextResponse.json({ error: "غير موجود" }, { status: 404 });

    // المتدرب يمكنه الإرسال لفريقه فقط أو عام
    // المدرب والمنسّق يمكنهم إرسال إعلانات (type = announcement)
    const teamId = teamOnly && user.teamId ? user.teamId : null;
    const type = user.role === "trainee" ? "text" : body.type || "text";

    const message = await db.chatMessage.create({
      data: {
        userId: id,
        teamId,
        content: content.trim(),
        type,
      },
      include: {
        user: {
          select: {
            id: true,
            playName: true,
            realName: true,
            role: true,
          },
        },
      },
    });

    return NextResponse.json({ message });
  } catch (e: any) {
    console.error("Chat error:", e);
    return NextResponse.json(
      { error: e?.message || "خطأ" },
      { status: 500 }
    );
  }
}
