import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { cookies } from "next/headers";

export async function GET() {
  const cookieStore = await cookies();
  const id = cookieStore.get("user_id")?.value;
  if (!id) return NextResponse.json({ user: null });

  const user = await db.user.findUnique({ where: { id } });
  if (!user) return NextResponse.json({ user: null });

  return NextResponse.json({ user: { ...user, password: undefined } });
}
