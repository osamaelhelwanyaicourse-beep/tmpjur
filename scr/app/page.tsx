"use client";

import { useEffect } from "react";
import { useGame } from "@/lib/store";
import { GameShell } from "@/components/game/GameShell";
import { LandingView } from "@/components/game/LandingView";
import { AuthView } from "@/components/game/AuthView";
import { DashboardView } from "@/components/game/DashboardView";
import { CampMapView } from "@/components/game/CampMapView";
import { CampDetailView } from "@/components/game/CampDetailView";
import { SessionDetailView } from "@/components/game/SessionDetailView";
import { LeaderboardView } from "@/components/game/LeaderboardView";
import { BadgesView } from "@/components/game/BadgesView";
import { TeamView } from "@/components/game/TeamView";
import { ShopView } from "@/components/game/ShopView";
import { ProfileView } from "@/components/game/ProfileView";
import { NotificationsView } from "@/components/game/NotificationsView";
import { JournalView } from "@/components/game/JournalView";
import { ChatView } from "@/components/game/ChatView";
import { AnnouncementsView } from "@/components/game/AnnouncementsView";
import { HelpView } from "@/components/game/HelpView";
import { VotesView } from "@/components/game/VotesView";
import { AnalyticsView } from "@/components/game/AnalyticsView";
import { ContentView } from "@/components/game/ContentView";
import { ScheduleView } from "@/components/game/ScheduleView";
import { CertificateView } from "@/components/game/CertificateView";
import { PeerReviewView } from "@/components/game/PeerReviewView";
import { CoordinatorShell } from "@/components/coordinator/CoordinatorShell";
import { CoordinatorDashboard } from "@/components/coordinator/CoordinatorDashboard";
import { CoordinatorUsers } from "@/components/coordinator/CoordinatorUsers";
import { CoordinatorTeams } from "@/components/coordinator/CoordinatorTeams";
import { CoordinatorAttendance } from "@/components/coordinator/CoordinatorAttendance";
import { CoordinatorSchedule } from "@/components/coordinator/CoordinatorSchedule";
import { CoordinatorReports } from "@/components/coordinator/CoordinatorReports";
import { TrainerShell } from "@/components/trainer/TrainerShell";
import { TrainerDashboard } from "@/components/trainer/TrainerDashboard";
import { TrainerTrainees } from "@/components/trainer/TrainerTrainees";
import { TrainerScore } from "@/components/trainer/TrainerScore";
import { TrainerBadges } from "@/components/trainer/TrainerBadges";
import { TrainerMessages } from "@/components/trainer/TrainerMessages";
import { TrainerChallenges } from "@/components/trainer/TrainerChallenges";
import { TrainerProjects } from "@/components/trainer/TrainerProjects";
import { TrainerPeerReviews } from "@/components/trainer/TrainerPeerReviews";
import { TrainerSchedule } from "@/components/trainer/TrainerSchedule";

export default function Home() {
  const { user, view, authLoading, fetchMe, fetchLeaderboard } = useGame();

  useEffect(() => {
    fetchMe();
  }, []);

  useEffect(() => {
    if (user && view === "leaderboard") {
      fetchLeaderboard();
    }
  }, [user, view]);

  if (authLoading) {
    return (
      <div className="min-h-screen mountain-bg flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <div className="text-amber-200">جاري تحميل قمة المدرب...</div>
        </div>
      </div>
    );
  }

  // غير مسجّل
  if (!user) {
    if (view === "register") return <AuthView mode="register" />;
    if (view === "login") return <AuthView mode="login" />;
    return <LandingView />;
  }

  // المنسّق
  if (user.role === "coordinator") {
    return (
      <CoordinatorShell>
        {view === "coordinator-dashboard" && <CoordinatorDashboard />}
        {view === "coordinator-users" && <CoordinatorUsers />}
        {view === "coordinator-teams" && <CoordinatorTeams />}
        {view === "coordinator-attendance" && <CoordinatorAttendance />}
        {view === "coordinator-schedule" && <CoordinatorSchedule />}
        {view === "coordinator-reports" && <CoordinatorReports />}
      </CoordinatorShell>
    );
  }

  // المدرب
  if (user.role === "trainer") {
    return (
      <TrainerShell>
        {view === "trainer-dashboard" && <TrainerDashboard />}
        {view === "trainer-trainees" && <TrainerTrainees />}
        {view === "trainer-score" && <TrainerScore />}
        {view === "trainer-badges" && <TrainerBadges />}
        {view === "trainer-messages" && <TrainerMessages />}
        {view === "trainer-challenges" && <TrainerChallenges />}
        {view === "trainer-projects" && <TrainerProjects />}
        {view === "trainer-peer-reviews" && <TrainerPeerReviews />}
        {view === "trainer-schedule" && <TrainerSchedule />}
      </TrainerShell>
    );
  }

  // المتدربون والمدربون داخل الـ GameShell
  return (
    <GameShell>
      {view === "dashboard" && <DashboardView />}
      {view === "camp-map" && <CampMapView />}
      {view === "camp-detail" && <CampDetailView />}
      {view === "session-detail" && <SessionDetailView />}
      {view === "leaderboard" && <LeaderboardView />}
      {view === "badges" && <BadgesView />}
      {view === "team" && <TeamView />}
      {view === "shop" && <ShopView />}
      {view === "profile" && <ProfileView />}
      {view === "notifications" && <NotificationsView />}
      {view === "journal" && <JournalView />}
      {view === "chat" && <ChatView />}
      {view === "announcements" && <AnnouncementsView />}
      {view === "help" && <HelpView />}
      {view === "votes" && <VotesView />}
      {view === "analytics" && <AnalyticsView />}
      {view === "content" && <ContentView />}
      {view === "schedule" && <ScheduleView />}
      {view === "certificate" && <CertificateView />}
      {view === "peer-review" && <PeerReviewView />}
    </GameShell>
  );
}
