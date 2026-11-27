import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { cookies } from "next/headers";

// جلب الإعلانات
export async function GET() {
  try {
    const cookieStore = await cookies();
    const id = cookieStore.get("user_id")?.value;
    if (!id)
      return NextResponse.json({ error: "غير مسجّل" }, { status: 401 });

    const announcements = await db.announcement.findMany({
      where: {
        OR: [
          { expiresAt: null },
          { expiresAt: { gt: new Date() } },
        ],
      },
      include: {
        user: {
          select: { id: true, playName: true, realName: true, role: true },
        },
      },
      orderBy: [{ isPinned: "desc" }, { createdAt: "desc" }],
      take: 30,
    });

    return NextResponse.json({ announcements });
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message || "خطأ" },
      { status: 500 }
    );
  }
}

// إنشاء إعلان (مدرب/منسّق فقط)
export async function POST(req: NextRequest) {
  try {
    const cookieStore = await cookies();
    const id = cookieStore.get("user_id")?.value;
    if (!id)
      return NextResponse.json({ error: "غير مسجّل" }, { status: 401 });

    const user = await db.user.findUnique({ where: { id } });
    if (!user)
      return NextResponse.json({ error: "غير موجود" }, { status: 404 });

    if (user.role !== "trainer" && user.role !== "coordinator") {
      return NextResponse.json(
        { error: "صرماحية إنشاء الإعلانات للمدراء والمنسّقين فقط" },
        { status: 403 }
      );
    }

    const body = await req.json();
    const {
      title,
      content,
      type = "general",
      campId = null,
      isPinned = false,
      expiresAt = null,
    } = body;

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
        type,
        campId,
        isPinned,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
      },
      include: {
        user: {
          select: { id: true, playName: true, realName: true, role: true },
        },
      },
    });

    // إشعار لكل المتدربين (أو متدربي المعسكر المحدد)
    const trainees = await db.user.findMany({
      where: {
        role: "trainee",
        ...(campId ? { currentCampId: campId } : {}),
      },
    });

    for (const trainee of trainees) {
      await db.notification.create({
        data: {
          userId: trainee.id,
          type: "excellence",
          title: `📢 ${title}`,
          message: content.substring(0, 200),
        },
      });
    }

    // إذا كان إعلان تحدي الأسبوع، ننشئ مهمة جانبية منتظرة
    if (type === "weekly_challenge") {
      // إنشاء إعلان في المحادثة العامة
      await db.chatMessage.create({
        data: {
          userId: id,
          teamId: null,
          content: `🏅 تحدي الأسبوع: ${title}\n\n${content}`,
          type: "announcement",
        },
      });
    }

    return NextResponse.json({ announcement });
  } catch (e: any) {
    console.error("Announcement error:", e);
    return NextResponse.json(
      { error: e?.message || "خطأ" },
      { status: 500 }
    );
  }
}
