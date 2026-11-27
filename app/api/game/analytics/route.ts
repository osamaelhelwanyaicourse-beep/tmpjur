import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { cookies } from "next/headers";
import { CAMPS, RANKS, BADGES } from "@/lib/game-config";

// تحليلات المتسلق: تقدم النقاط عبر الجلسات، توزيع الشارات، تحليل الأداء
export async function GET() {
  try {
    const cookieStore = await cookies();
    const id = cookieStore.get("user_id")?.value;
    if (!id)
      return NextResponse.json({ error: "غير مسجّل" }, { status: 401 });

    const user = await db.user.findUnique({
      where: { id },
      include: {
        sessionScores: { orderBy: { sessionId: "asc" } },
        gateScores: { orderBy: { attemptedAt: "asc" } },
        badges: { include: { badge: true } },
        sideTasks: true,
        journalEntries: true,
        campProgress: true,
        receivedPeerReviews: true,
      },
    });

    if (!user)
      return NextResponse.json({ error: "غير موجود" }, { status: 404 });

    // 1) بيانات سلسلة النقاط عبر الجلسات
    const xpBySession = [];
    let cumulative = 0;
    for (let sid = 1; sid <= 14; sid++) {
      const score = user.sessionScores.find((s) => s.sessionId === sid);
      const sessionXP = score?.totalXP ?? 0;
      cumulative += sessionXP;
      xpBySession.push({
        sessionId: sid,
        xp: sessionXP,
        cumulative,
      });
    }

    // 2) توزيع مصادر النقاط
    const sourceBreakdown = {
      attendance: 0,
      sessionTask: 0,
      projectOutput: 0,
      homework: 0,
      journal: 0,
      shadowFeedback: 0,
    };
    user.sessionScores.forEach((s) => {
      sourceBreakdown.attendance += s.attendance;
      sourceBreakdown.sessionTask += s.sessionTask;
      sourceBreakdown.projectOutput += s.projectOutput;
      sourceBreakdown.homework += s.homework;
      sourceBreakdown.journal += s.journal;
      sourceBreakdown.shadowFeedback += s.shadowFeedback;
    });

    // 3) أداء البوابات
    const gatePerformance = CAMPS.map((c) => {
      const attempts = user.gateScores.filter((g) => g.campId === c.id);
      const passed = attempts.find((a) => a.passed);
      return {
        campId: c.id,
        campName: c.name,
        campIcon: c.icon,
        attemptsCount: attempts.length,
        passed: !!passed,
        bestScore: attempts.length > 0 ? Math.max(...attempts.map((a) => a.score)) : 0,
        firstTry: attempts[0]?.passed ?? false,
      };
    });

    // 4) توزيع الشارات حسب النوع
    const badgeBreakdown = {
      progress: 0,
      skill: 0,
      behavior: 0,
      secret: 0,
    };
    user.badges.forEach((ub) => {
      const badgeType = ub.badge.type as keyof typeof badgeBreakdown;
      if (badgeBreakdown[badgeType] !== undefined) {
        badgeBreakdown[badgeType]++;
      }
    });

    // 5) نقاط القوة والضعف
    const avgSourcePerSession = {
      attendance: avg(sourceBreakdown.attendance, countSessions(user.sessionScores.length)),
      sessionTask: avg(sourceBreakdown.sessionTask, countSessions(user.sessionScores.length)),
      projectOutput: avg(sourceBreakdown.projectOutput, countSessions(user.sessionScores.length)),
      homework: avg(sourceBreakdown.homework, countSessions(user.sessionScores.length)),
    };

    // تحديد نقاط الضعف
    const weaknesses = Object.entries(avgSourcePerSession)
      .filter(([k, v]) => v < 70)
      .sort((a, b) => a[1] - b[1])
      .slice(0, 2)
      .map(([k]) => k);

    // توصيات ذكية
    const recommendations = generateRecommendations(weaknesses, gatePerformance, user);

    // 6) مقارنة مع المعدل
    const allTrainees = await db.user.findMany({
      where: { role: "trainee" },
      select: { totalXP: true },
    });
    const avgXP = allTrainees.length > 0
      ? Math.round(allTrainees.reduce((s, t) => s + t.totalXP, 0) / allTrainees.length)
      : 0;
    const myPercentile = allTrainees.filter((t) => t.totalXP < user.totalXP).length;
    const percentile = allTrainees.length > 0
      ? Math.round((myPercentile / allTrainees.length) * 100)
      : 0;

    return NextResponse.json({
      xpBySession,
      sourceBreakdown,
      gatePerformance,
      badgeBreakdown,
      weaknesses,
      recommendations,
      avgXP,
      percentile,
      totalTrainees: allTrainees.length,
      progressToNextRank: computeProgressToNextRank(user.totalXP),
    });
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message || "خطأ" },
      { status: 500 }
    );
  }
}

function avg(sum: number, count: number): number {
  if (count === 0) return 0;
  return Math.round((sum / count / 1.5) * 10) / 10; // normalize to 0-100
}

function countSessions(n: number): number {
  return Math.max(1, n);
}

function computeProgressToNextRank(xp: number): { currentRank: string; nextRank: string | null; progress: number } {
  let current = RANKS[0];
  let next: any = null;
  for (const r of RANKS) {
    if (xp >= r.minXP) current = r;
    else {
      next = r;
      break;
    }
  }
  if (!next) return { currentRank: current.name, nextRank: null, progress: 100 };
  const progress = Math.round(
    ((xp - current.minXP) / (next.minXP - current.minXP)) * 100
  );
  return {
    currentRank: current.name,
    nextRank: next.name,
    progress: Math.min(100, progress),
  };
}

function generateRecommendations(weaknesses: string[], gatePerformance: any[], user: any): string[] {
  const recs: string[] = [];

  if (weaknesses.includes("attendance")) {
    recs.push("📅 ركّز على الحضور في الموعد لتحسين نقاطك في «الحضور والالتزام».");
  }
  if (weaknesses.includes("projectOutput")) {
    recs.push("📚 راجع قوالب مخرج المشروع في معسكر «المصنع» لرفع جودة مخرجاتك.");
  }
  if (weaknesses.includes("homework")) {
    recs.push("✍️ حاول تسليم التكاليف في موعدها للحصول على كامل النقاط.");
  }
  if (weaknesses.includes("sessionTask")) {
    recs.push("🎯 تفرّغ أكثر في تحديات القاعة لرفع نقاط مهام الجلسة.");
  }

  const failedGates = gatePerformance.filter((g) => g.attemptsCount > 0 && !g.passed);
  if (failedGates.length > 0) {
    recs.push(`🚪 ركّز على اجتياز بوابة ${failedGates[0].campName}. راجع التحديات والمخرجات المطلوبة.`);
  }

  if (user.streak === 0) {
    recs.push("⚡ ابدأ سلسلة التزام جديدة بحضور الجلسة القادمة في الموعد.");
  }

  if (recs.length === 0) {
    recs.push("🌟 أداؤك ممتاز! استمر في التقدم وحاول الحصول على شارات المهارة.");
  }

  return recs;
}
