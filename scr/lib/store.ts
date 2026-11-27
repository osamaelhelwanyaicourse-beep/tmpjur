"use client";

import { create } from "zustand";
import type {
  Camp,
  SessionInfo,
  BadgeDef,
  SideTaskDef,
  ShopItemDef,
  TeamDef,
  Rank,
} from "@/lib/game-config";

export type UserRole = "trainee" | "trainer" | "coordinator";

export type TraineeView =
  | "landing"
  | "register"
  | "login"
  | "dashboard"
  | "camp-map"
  | "camp-detail"
  | "session-detail"
  | "leaderboard"
  | "badges"
  | "team"
  | "shop"
  | "profile"
  | "journal"
  | "notifications"
  | "analytics"
  | "chat"
  | "announcements"
  | "help"
  | "votes"
  | "schedule"
  | "content"
  | "certificate";

export type TrainerView =
  | "trainer-dashboard"
  | "trainer-trainees"
  | "trainer-score"
  | "trainer-badges"
  | "trainer-messages"
  | "trainer-challenges"
  | "trainer-projects"
  | "trainer-peer-reviews"
  | "trainer-schedule";

export type CoordinatorView =
  | "coordinator-dashboard"
  | "coordinator-users"
  | "coordinator-teams"
  | "coordinator-attendance"
  | "coordinator-schedule"
  | "coordinator-reports";

export type GameView = TraineeView | TrainerView | CoordinatorView;

export interface UserState {
  id: string;
  realName: string;
  playName: string;
  email: string;
  role: UserRole;
  teamId: string | null;
  currentCampId: number;
  totalXP: number;
  coins: number;
  jokersRemaining: number;
  streak: number;
  lastSessionDate: string | null;
  avatar?: string | null;
  bio?: string | null;
}

export interface TeamInfo {
  id: string;
  name: string;
  icon: string;
  color: string;
  description?: string;
  membersCount: number;
  avgXP: number;
  allFirstTry: boolean;
}

export interface GameState {
  // Auth
  user: UserState | null;
  authLoading: boolean;

  // View
  view: GameView;
  selectedCampId: number | null;
  selectedSessionId: number | null;
  selectedTraineeId: string | null;

  // Data
  rank: Rank | null;
  nextRank: Rank | null;
  certificate: { name: string; color: string; icon: string } | null;
  campProgressMap: Record<number, any>;
  sessionsMap: Record<number, any>;
  gatesByCamp: Record<number, any[]>;
  badges: any[];
  sideTasksCompleted: Record<string, any>;
  journalMap: Record<number, any>;
  shopPurchases: any[];
  notifications: any[];
  surpriseCards: any[];
  jokerUsages: any[];
  peerReviewsReceived: any[];
  peerReviewsGiven: number;
  team: TeamInfo | null;
  staticData: {
    camps: Camp[];
    sessions: SessionInfo[];
    badges: BadgeDef[];
    sideTasks: SideTaskDef[];
    shopItems: ShopItemDef[];
    teams: TeamDef[];
  };

  // Leaderboard
  leaderboard: any;

  // UI
  loading: boolean;

  // Actions
  setView: (v: GameView) => void;
  selectCamp: (id: number) => void;
  selectSession: (id: number) => void;
  selectTrainee: (id: string) => void;
  fetchMe: () => Promise<void>;
  fetchState: () => Promise<void>;
  fetchLeaderboard: () => Promise<void>;
  refreshAfterAction: () => Promise<void>;
  logout: () => Promise<void>;
}

export const useGame = create<GameState>((set, get) => ({
  user: null,
  authLoading: true,
  view: "landing",
  selectedCampId: null,
  selectedSessionId: null,
  selectedTraineeId: null,
  rank: null,
  nextRank: null,
  certificate: null,
  campProgressMap: {},
  sessionsMap: {},
  gatesByCamp: {},
  badges: [],
  sideTasksCompleted: {},
  journalMap: {},
  shopPurchases: [],
  notifications: [],
  surpriseCards: [],
  jokerUsages: [],
  peerReviewsReceived: [],
  peerReviewsGiven: 0,
  team: null,
  staticData: {
    camps: [],
    sessions: [],
    badges: [],
    sideTasks: [],
    shopItems: [],
    teams: [],
  },
  leaderboard: null,
  loading: false,

  setView: (v) => set({ view: v }),
  selectCamp: (id) => set({ selectedCampId: id, view: "camp-detail" }),
  selectSession: (id) => set({ selectedSessionId: id, view: "session-detail" }),
  selectTrainee: (id) => set({ selectedTraineeId: id }),

  fetchMe: async () => {
    try {
      const res = await fetch("/api/auth/me");
      const data = await res.json();
      if (data.user) {
        let initialView: GameView = "dashboard";
        if (data.user.role === "trainer") initialView = "trainer-dashboard";
        if (data.user.role === "coordinator")
          initialView = "coordinator-dashboard";
        set({ user: data.user, view: initialView, authLoading: false });
        if (data.user.role === "trainee") {
          await get().fetchState();
        }
      } else {
        set({ user: null, view: "landing", authLoading: false });
      }
    } catch {
      set({ user: null, view: "landing", authLoading: false });
    }
  },

  fetchState: async () => {
    set({ loading: true });
    try {
      const res = await fetch("/api/game/state");
      if (!res.ok) {
        set({ loading: false });
        return;
      }
      const data = await res.json();
      set({
        user: data.user,
        rank: data.rank,
        nextRank: data.nextRank,
        certificate: data.certificate,
        campProgressMap: data.campProgressMap,
        sessionsMap: data.sessionsMap,
        gatesByCamp: data.gatesByCamp,
        badges: data.badges,
        sideTasksCompleted: data.sideTasksCompleted,
        journalMap: data.journalMap,
        shopPurchases: data.shopPurchases,
        notifications: data.notifications,
        surpriseCards: data.surpriseCards,
        jokerUsages: data.jokerUsages,
        peerReviewsReceived: data.peerReviewsReceived,
        peerReviewsGiven: data.peerReviewsGiven,
        team: data.team,
        staticData: data.staticData,
        loading: false,
      });
    } catch (e) {
      console.error("fetchState error:", e);
      set({ loading: false });
    }
  },

  fetchLeaderboard: async () => {
    try {
      const res = await fetch("/api/game/leaderboard");
      const data = await res.json();
      set({ leaderboard: data });
    } catch (e) {
      console.error("fetchLeaderboard error:", e);
    }
  },

  refreshAfterAction: async () => {
    await get().fetchState();
    await get().fetchLeaderboard();
  },

  logout: async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    set({
      user: null,
      view: "landing",
      rank: null,
      nextRank: null,
      certificate: null,
      campProgressMap: {},
      sessionsMap: {},
      gatesByCamp: {},
      badges: [],
      sideTasksCompleted: {},
      journalMap: {},
      shopPurchases: [],
      notifications: [],
      surpriseCards: [],
      jokerUsages: [],
      team: null,
      leaderboard: null,
    });
  },
}));
