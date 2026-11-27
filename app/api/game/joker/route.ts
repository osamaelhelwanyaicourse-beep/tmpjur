import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { cookies } from "next/headers";

// استخدام جوكر
export async function POST(req: NextRequest) {
  try {
    const cookieStore = await cookies();
    const id = cookieStore.get("user_id")?.value;
    if (!id)
      return NextResponse.json({ error: "غير مسجّل" }, { status: 401 });

    const body = await req.json();
    const { type, context, relatedId } = body;
    // type: extension | consultation | retry

    if (!["extension", "consultation", "retry"].includes(type)) {
      return NextResponse.json(
        { error: "نوع جوكر غير صحيح" },
        { status: 400 }
      );
    }

    const user = await db.user.findUnique({ where: { id } });
    if (!user)
      return NextResponse.json({ error: "غير موجود" }, { status: 404 });

    if (user.jokersRemaining <= 0) {
      return NextResponse.json(
        { error: "لا توجد جوكرات متبقية" },
        { status: 400 }
      );
    }

    // لا يُستخدم في البوابات
    if (context && context.includes("بوابة")) {
      return NextResponse.json(
        { error: "الجوكر لا يُستخدم في البوابات" },
        { status: 400 }
      );
    }

    await db.jokerUsage.create({
      data: {
        userId: id,
        type,
        context: context || "",
        relatedId,
      },
    });

    await db.user.update({
      where: { id },
      data: { jokersRemaining: { decrement: 1 } },
    });

    const messages: Record<string, string> = {
      extension: "🃏 تم استخدام جوكر لتمديد موعد التسليم 24 ساعة",
      consultation: "🃏 تم استخدام جوكر لحجز استشارة 10 دقائق مع المدرب",
      retry: "🃏 تم استخدام جوكر لإعادة محاولة مهمة الجلسة",
    };

    await db.notification.create({
      data: {
        userId: id,
        type: "excellence",
        title: "تم استخدام جوكر",
        message: messages[type] || "تم استخدام جوكر",
      },
    });

    return NextResponse.json({
      ok: true,
      message: messages[type],
      jokersRemaining: user.jokersRemaining - 1,
    });
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message || "خطأ" },
      { status: 500 }
    );
  }
}
