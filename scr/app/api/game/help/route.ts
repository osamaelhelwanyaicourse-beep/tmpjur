import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { cookies } from "next/headers";

// جلب طلبات المساعدة
export async function GET(req: NextRequest) {
  try {
    const cookieStore = await cookies();
    const id = cookieStore.get("user_id")?.value;
    if (!id)
      return NextResponse.json({ error: "غير مسجّل" }, { status: 401 });

    const url = new URL(req.url);
    const status = url.searchParams.get("status");

    const where: any = {};
    if (status) where.status = status;

    const requests = await db.helpRequest.findMany({
      where,
      include: {
        seeker: { select: { id: true, playName: true, realName: true } },
        helper: { select: { id: true, playName: true, realName: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ requests });
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message || "خطأ" },
      { status: 500 }
    );
  }
}

// إنشاء طلب مساعدة
export async function POST(req: NextRequest) {
  try {
    const cookieStore = await cookies();
    const id = cookieStore.get("user_id")?.value;
    if (!id)
      return NextResponse.json({ error: "غير مسجّل" }, { status: 401 });

    const body = await req.json();
    const { topic, description } = body;

    if (!topic || !description) {
      return NextResponse.json(
        { error: "الموضوع والوصف مطلوبان" },
        { status: 400 }
      );
    }

    const request = await db.helpRequest.create({
      data: {
        seekerId: id,
        topic,
        description,
        status: "open",
      },
      include: {
        seeker: { select: { id: true, playName: true, realName: true } },
      },
    });

    return NextResponse.json({ request });
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message || "خطأ" },
      { status: 500 }
    );
  }
}

// المساعدة في طلب (claim + fulfill)
export async function PATCH(req: NextRequest) {
  try {
    const cookieStore = await cookies();
    const id = cookieStore.get("user_id")?.value;
    if (!id)
      return NextResponse.json({ error: "غير مسجّل" }, { status: 401 });

    const body = await req.json();
    const { requestId, action } = body; // action = "claim" | "fulfill"

    const request = await db.helpRequest.findUnique({ where: { id: requestId } });
    if (!request) {
      return NextResponse.json({ error: "الطلب غير موجود" }, { status: 404 });
    }

    if (action === "claim") {
      if (request.helperId) {
        return NextResponse.json(
          { error: "تم الإمساك بالطلب بالفعل" },
          { status: 400 }
        );
      }
      if (request.seekerId === id) {
        return NextResponse.json(
          { error: "لا يمكنك الإمساك بطلبك" },
          { status: 400 }
        );
      }
      await db.helpRequest.update({
        where: { id: requestId },
        data: { helperId: id, status: "claimed" },
      });
      await db.notification.create({
        data: {
          userId: request.seekerId,
          type: "excellence",
          title: "مساعدة في الطريق",
          message: "تطوّع زميل لمساعدتك! تواصلوا لإنجاز المهمة.",
        },
      });
    } else if (action === "fulfill") {
      if (request.helperId !== id) {
        return NextResponse.json(
          { error: "أنت لست المساعد في هذا الطلب" },
          { status: 400 }
        );
      }
      // منح نقاط للطالب والمساعد
      const points = 15;
      await db.helpRequest.update({
        where: { id: requestId },
        data: { status: "fulfilled", fulfilledAt: new Date(), pointsAwarded: points },
      });
      // تسجيل كمهمة help_peer للمساعد
      const existingSideTask = await db.sideTaskCompletion.findUnique({
        where: {
          userId_taskCode: { userId: id, taskCode: "help_peer" },
        },
      });
      if (!existingSideTask) {
        await db.sideTaskCompletion.create({
          data: {
            userId: id,
            taskCode: "help_peer",
            points,
            description: `مساعدة في: ${request.topic}`,
          },
        });
        await db.user.update({
          where: { id },
          data: {
            totalXP: { increment: points },
            coins: { increment: Math.floor(points / 10) },
          },
        });
      }
      await db.notification.create({
        data: {
          userId: request.seekerId,
          type: "excellence",
          title: "تم إنجاز طلب المساعدة",
          message: `أنجز زميلك مساعدتك في "${request.topic}". شكرًا للتواصل!`,
        },
      });
    }

    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message || "خطأ" },
      { status: 500 }
    );
  }
}
