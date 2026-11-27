import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { cookies } from "next/headers";
import { SHOP_ITEMS } from "@/lib/game-config";

export async function POST(req: NextRequest) {
  try {
    const cookieStore = await cookies();
    const id = cookieStore.get("user_id")?.value;
    if (!id) return NextResponse.json({ error: "غير مسجّل" }, { status: 401 });

    const body = await req.json();
    const { itemCode } = body;

    const item = SHOP_ITEMS.find((i) => i.code === itemCode);
    if (!item) return NextResponse.json({ error: "عنصر غير موجود" }, { status: 400 });

    const user = await db.user.findUnique({ where: { id } });
    if (!user) return NextResponse.json({ error: "غير موجود" }, { status: 404 });

    if (user.coins < item.price) {
      return NextResponse.json(
        { error: "عملات غير كافية" },
        { status: 400 }
      );
    }

    const purchase = await db.shopPurchase.create({
      data: {
        userId: id,
        itemCode,
        price: item.price,
      },
    });

    const updates: any = {
      coins: { decrement: item.price },
    };

    if (itemCode === "extra_joker") {
      updates.jokersRemaining = { increment: 1 };
    }

    await db.user.update({ where: { id }, data: updates });

    return NextResponse.json({ purchase, item });
  } catch (e: any) {
    console.error("Shop error:", e);
    return NextResponse.json(
      { error: e?.message || "خطأ" },
      { status: 500 }
    );
  }
}
