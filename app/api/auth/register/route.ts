import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { seedGame } from "@/lib/seed";
import { CAMPS, getRank } from "@/lib/game-config";
import { cookies } from "next/headers";

export async function POST(req: NextRequest) {
  try {
    await seedGame();
    const body = await req.json();
    const {
      realName,
      playName,
      email,
      password,
      teamName,
      role = "trainee",
    } = body;

    if (!realName || !playName || !email || !password) {
      return NextResponse.json(
        { error: "جميع الحقول مطلوبة" },
        { status: 400 }
      );
    }

    // التحقق من الدور
    const validRoles = ["trainee", "trainer", "coordinator"];
    if (!validRoles.includes(role)) {
      return NextResponse.json({ error: "دور غير صحيح" }, { status: 400 });
    }

    // المتدرب يحتاج فريقًا، المدرب والمنسّق لا
    if (role === "trainee" && !teamName) {
      return NextResponse.json(
        { error: "المتدرب يجب أن يختار فريقًا" },
        { status: 400 }
      );
    }

    const exists = await db.user.findUnique({ where: { email } });
    if (exists) {
      return NextResponse.json(
        { error: "هذا البريد مسجّل بالفعل" },
        { status: 400 }
      );
    }

    let teamId: string | undefined;
    if (role === "trainee" && teamName) {
      const team = await db.team.findFirst({ where: { name: teamName } });
      if (!team) {
        return NextResponse.json(
          { error: "الفريق غير موجود" },
          { status: 400 }
        );
      }
      teamId = team.id;
    }

    const user = await db.user.create({
      data: {
        realName,
        playName,
        email,
        password,
        role,
        teamId,
        currentCampId: 1,
        totalXP: 0,
        coins: 0,
        jokersRemaining: 2,
        streak: 0,
      },
    });

    // للمتدرب: إنشاء تقدم المعسكرات
    if (role === "trainee") {
      // المعسكر الأول مفتوح
      await db.campProgress.create({
        data: {
          userId: user.id,
          campId: 1,
          status: "active",
          unlockedAt: new Date(),
        },
      });
      // قفل بقية المعسكرات
      for (let i = 2; i <= CAMPS.length; i++) {
        await db.campProgress.create({
          data: {
            userId: user.id,
            campId: i,
            status: "locked",
          },
        });
      }

      // رسالة ترحيب
      await db.notification.create({
        data: {
          userId: user.id,
          type: "rank_up",
          title: "مرحبًا بك في سفح الجبل",
          message: `أهلاً يا ${playName}! أنت الآن ${getRank(0).name}. ابدأ بتسليم بطاقة الحقيبة في الجلسة 1.`,
        },
      });
    }

    const res = NextResponse.json({
      user: { ...user, password: undefined },
    });
    res.cookies.set("user_id", user.id, {
      httpOnly: true,
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
    });
    return res;
  } catch (e: any) {
    console.error("Register error:", e);
    return NextResponse.json(
      { error: e?.message || "خطأ في التسجيل" },
      { status: 500 }
    );
  }
}
