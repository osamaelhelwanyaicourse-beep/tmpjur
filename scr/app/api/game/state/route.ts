import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { cookies } from "next/headers";
import {
  CAMPS,
  SESSIONS,
  BADGES,
  SIDE_TASKS,
  SHOP_ITEMS,
  getRank,
  getNextRank,
  getCertificateTier,
  TEAMS,
} from "@/lib/game-config";

export async function GET() {
  const cookieStore = await cookies();
  const id = cookieStore.get("user_id")?.value;
  if (!id) return NextResponse.json({ error: "غير مسجّل" }, { status: 401 });

  const user = await db.user.findUnique({
    where: { id },
    include: {
      team: true,
      campProgress: true,
      sessionScores: true,
      gateScores: true,
      badges: { include: { badge: true } },
      sideTasks: true,
      journalEntries: true,
      shopPurchases: true,
      notifications: { orderBy: { createdAt: "desc" }, take: 30 },
      surpriseCards: { include: { card: true } },
      jokerUsages: true,
      givenPeerReviews: true,
      receivedPeerReviews: { include: { reviewer: true } },
    },
  });

  if (!user) return NextResponse.json({ error: "غير موجود" }, { status: 404 });

  // إحصاءات الفريق
  const teamMembers = user.team
    ? await db.user.findMany({
        where: { teamId: user.team.id },
        include: { campProgress: true, badges: { include: { badge: true } } },
      })
    : [];

  const teamXP =
    teamMembers.length > 0
      ? Math.round(
          teamMembers.reduce((s, m) => s + m.totalXP, 0) / teamMembers.length
        )
      : 0;

  const teamGatesFirstTry = teamMembers.every((m) => {
    const cp = m.campProgress.find((c) => c.campId === user.currentCampId);
    return cp?.gatePassed && (cp.gateAttempts ?? 0) === 1;
  });

  const state = {
    user: { ...user, password: undefined },
    rank: getRank(user.totalXP),
    nextRank: getNextRank(user.totalXP),
    certificate: getCertificateTier(user.totalXP),
    campProgressMap: Object.fromEntries(user.campProgress.map((c) => [c.campId, c])),
    sessionsMap: Object.fromEntries(user.sessionScores.map((s) => [s.sessionId, s])),
    gatesByCamp: Object.fromEntries(
      CAMPS.map((c) => [
        c.id,
        user.gateScores.filter((g) => g.campId === c.id),
      ])
    ),
    badges: user.badges.map((b) => b.badge),
    sideTasksCompleted: Object.fromEntries(user.sideTasks.map((s) => [s.taskCode, s])),
    journalMap: Object.fromEntries(user.journalEntries.map((j) => [j.sessionId, j])),
    shopPurchases: user.shopPurchases,
    notifications: user.notifications,
    surpriseCards: user.surpriseCards,
    jokerUsages: user.jokerUsages,
    peerReviewsGiven: user.givenPeerReviews.length,
    peerReviewsReceived: user.receivedPeerReviews,
    team: user.team
      ? {
          ...user.team,
          membersCount: teamMembers.length,
          avgXP: teamXP,
          allFirstTry: teamGatesFirstTry,
        }
      : null,
    staticData: {
      camps: CAMPS,
      sessions: SESSIONS,
      badges: BADGES,
      sideTasks: SIDE_TASKS,
      shopItems: SHOP_ITEMS,
      teams: TEAMS,
    },
  };

  return NextResponse.json(state);
}
