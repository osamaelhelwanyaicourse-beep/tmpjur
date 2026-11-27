import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { cookies } from "next/headers";

export async function GET() {
  const cookieStore = await cookies();
  const id = cookieStore.get("user_id")?.value;
  if (!id) return NextResponse.json({ error: "غير مسجّل" }, { status: 401 });

  const me = await db.user.findUnique({
    where: { id },
    include: { team: true },
  });
  if (!me) return NextResponse.json({ error: "غير موجود" }, { status: 404 });

  const allUsers = await db.user.findMany({
    where: { role: "trainee" },
    include: {
      team: true,
      sessionScores: true,
      gateScores: true,
      badges: true,
      campProgress: true,
    },
  });

  // 1) لوحة الأسبوع
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const weekly = allUsers
    .map((t) => {
      const recentXP = t.sessionScores
        .filter((s) => s.completedAt >= weekAgo)
        .reduce((sum, s) => sum + s.totalXP, 0);
      return {
        id: t.id,
        playName: t.playName,
        realName: t.realName,
        weeklyXP: recentXP,
        totalXP: t.totalXP,
        team: t.team,
        isMe: t.id === id,
      };
    })
    .sort((a, b) => b.weeklyXP - a.weeklyXP);

  // 2) لوحة النمو
  const growth = allUsers
    .map((t) => {
      const sessions = [...t.sessionScores].sort((a, b) => a.sessionId - b.sessionId);
      const last = sessions[sessions.length - 1];
      const prev = sessions[sessions.length - 2];
      const lastP = last?.projectOutput ?? 0;
      const prevP = prev?.projectOutput ?? 0;
      const delta = lastP - prevP;
      return {
        id: t.id,
        playName: t.playName,
        realName: t.realName,
        lastProjectScore: lastP,
        growthDelta: delta,
        totalXP: t.totalXP,
        team: t.team,
        isMe: t.id === id,
      };
    })
    .filter((t) => t.lastProjectScore > 0)
    .sort((a, b) => b.growthDelta - a.growthDelta);

  // 3) لوحة الفرق
  const teams = await db.team.findMany({
    include: {
      members: { include: { badges: true } },
    },
  });
  const teamsBoard = teams
    .map((team) => {
      const members = team.members;
      const avg = members.length > 0
        ? Math.round(members.reduce((s, m) => s + m.totalXP, 0) / members.length)
        : 0;
      const totalBadges = members.reduce((s, m) => s + (m.badges?.length || 0), 0);
      return {
        id: team.id,
        name: team.name,
        icon: team.icon,
        color: team.color,
        membersCount: members.length,
        avgXP: avg,
        totalBadges,
        isMyTeam: team.id === me.teamId,
      };
    })
    .sort((a, b) => b.avgXP - a.avgXP);

  // 4) قاعة المشاهير
  const hallOfFame = {
    topXP: [...allUsers]
      .sort((a, b) => b.totalXP - a.totalXP)
      .slice(0, 5)
      .map((t) => ({
        id: t.id,
        playName: t.playName,
        totalXP: t.totalXP,
        isMe: t.id === id,
        team: t.team,
      })),
    topBadges: [...allUsers]
      .map((t) => ({
        id: t.id,
        playName: t.playName,
        badgesCount: t.badges?.length || 0,
        totalXP: t.totalXP,
        isMe: t.id === id,
        team: t.team,
      }))
      .sort((a, b) => b.badgesCount - a.badgesCount)
      .slice(0, 5),
    topBags: [...allUsers]
      .filter((t) => {
        const lastCamp = t.campProgress.find((c) => c.campId === 6);
        return lastCamp?.gatePassed;
      })
      .sort((a, b) => b.totalXP - a.totalXP)
      .slice(0, 5)
      .map((t) => ({
        id: t.id,
        playName: t.playName,
        gateScore: t.gateScores?.find((g) => g.campId === 6)?.score ?? 0,
        totalXP: t.totalXP,
        isMe: t.id === id,
        team: t.team,
      })),
  };

  const myRankWeekly = weekly.findIndex((t) => t.id === id) + 1;
  const myRankGrowth = growth.findIndex((t) => t.id === id) + 1;
  const myRankTeam = teamsBoard.findIndex((t) => t.isMyTeam) + 1;
  const myRankHall = hallOfFame.topXP.findIndex((t) => t.id === id) + 1;

  return NextResponse.json({
    weekly: { top: weekly.slice(0, 5), all: weekly, myRank: myRankWeekly },
    growth: { top: growth.slice(0, 5), all: growth, myRank: myRankGrowth },
    teams: { all: teamsBoard, myRank: myRankTeam },
    hallOfFame,
    myRankHall,
    totalTrainees: allUsers.length,
  });
}
