"use client";

import { useGame } from "@/lib/store";
import { motion } from "framer-motion";
import {
  Mountain,
  Trophy,
  Award,
  Users,
  ShoppingBag,
  ChevronLeft,
  Flame,
  Coins,
  Sparkles,
  TrendingUp,
  Bell,
  Notebook,
  IdCard,
} from "lucide-react";
import { useEffect } from "react";

export function DashboardView() {
  const {
    user,
    rank,
    nextRank,
    certificate,
    campProgressMap,
    staticData,
    setView,
    fetchState,
    notifications,
    team,
  } = useGame();

  useEffect(() => {
    fetchState();
  }, [user?.id]);

  if (!user) return null;

  const currentCamp = staticData.camps.find((c) => c.id === user.currentCampId);
  const currentProgress = campProgressMap[user.currentCampId];
  const completedCamps = Object.values(campProgressMap).filter(
    (c: any) => c.status === "completed"
  ).length;

  // نسبة التقدم للرتبة التالية
  const rankProgress =
    rank && nextRank
      ? Math.min(
          100,
          Math.round(
            ((user.totalXP - rank.minXP) / (nextRank.minXP - rank.minXP)) * 100
          )
        )
      : 100;

  const unreadCount = notifications.filter((n) => !n.read).length;

  const quickActions = [
    {
      label: "خريطة الجبل",
      desc: "تابع تقدمك في المعسكرات",
      icon: Mountain,
      view: "camp-map" as const,
      color: "from-amber-500 to-orange-600",
    },
    {
      label: "اللوحات",
      desc: "تنافس مع زملائك",
      icon: Trophy,
      view: "leaderboard" as const,
      color: "from-yellow-500 to-amber-600",
    },
    {
      label: "الشارات",
      desc: "اطّلع على شاراتك",
      icon: Award,
      view: "badges" as const,
      color: "from-emerald-500 to-teal-600",
    },
    {
      label: "الفريق",
      desc: "قبيلتك ومهامك",
      icon: Users,
      view: "team" as const,
      color: "from-rose-500 to-pink-600",
    },
    {
      label: "المتجر",
      desc: "اصرف عملاتك",
      icon: ShoppingBag,
      view: "shop" as const,
      color: "from-cyan-500 to-blue-600",
    },
    {
      label: "دفتر المدرب",
      desc: "سجّل تأملاتك",
      icon: Notebook,
      view: "journal" as const,
      color: "from-violet-500 to-purple-600",
    },
  ];

  return (
    <div className="space-y-6">
      {/* ترحيب */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-l from-amber-500/15 via-orange-500/10 to-transparent border border-amber-500/30 rounded-2xl p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs text-amber-300/80 mb-1">مرحبًا بعودتك</div>
            <h1 className="text-2xl md:text-3xl font-black text-amber-100">
              {user.playName}
            </h1>
            <div className="text-sm text-muted-foreground mt-1">
              أنت في {currentCamp?.name} — رتبتك الحالية: {rank?.name} {rank?.icon}
            </div>
          </div>
          <button
            onClick={() => setView("profile")}
            className="px-4 py-2 bg-card/60 border border-amber-500/30 rounded-lg text-amber-100 text-sm font-semibold hover:bg-amber-500/10 transition-colors flex items-center gap-2"
          >
            <IdCard className="w-4 h-4" />
            بطاقة المتسلق
          </button>
        </div>
      </motion.div>

      {/* بطاقات إحصائية */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          icon={<Flame className="w-5 h-5" />}
          label="نقاط الخبرة"
          value={user.totalXP}
          subValue={`/ 3,300`}
          color="text-amber-300"
          bg="bg-amber-500/10"
        />
        <StatCard
          icon={<Coins className="w-5 h-5" />}
          label="عملات الخبرة"
          value={user.coins}
          subValue="🪙"
          color="text-yellow-300"
          bg="bg-yellow-500/10"
        />
        <StatCard
          icon={<Mountain className="w-5 h-5" />}
          label="معسكرات مكتملة"
          value={`${completedCamps}/6`}
          subValue={`المعسكر ${user.currentCampId}`}
          color="text-emerald-300"
          bg="bg-emerald-500/10"
        />
        <StatCard
          icon={<Sparkles className="w-5 h-5" />}
          label="سلسلة الالتزام"
          value={user.streak}
          subValue="جلسة"
          color="text-orange-300"
          bg="bg-orange-500/10"
        />
      </div>

      {/* تقدم الرتبة + المعسكر الحالي */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* تقدم الرتبة */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-card/60 backdrop-blur border border-amber-500/20 rounded-2xl p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-amber-100">رحلة الرتب</h3>
            <span className="text-xs text-muted-foreground">
              شهادتك: {certificate?.icon} {certificate?.name}
            </span>
          </div>
          <div className="flex items-center gap-3 mb-3">
            <div className="text-4xl">{rank?.icon}</div>
            <div className="flex-1">
              <div className="font-bold text-amber-100">{rank?.name}</div>
              <div className="text-xs text-muted-foreground">
                {rank?.reward}
              </div>
            </div>
            {nextRank && (
              <div className="text-left">
                <div className="text-xs text-muted-foreground">التالية</div>
                <div className="text-sm font-bold text-amber-300">
                  {nextRank.icon} {nextRank.name}
                </div>
              </div>
            )}
          </div>
          <div className="h-3 bg-background/50 rounded-full overflow-hidden border border-amber-500/10">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${rankProgress}%` }}
              transition={{ duration: 0.8 }}
              className="h-full bg-gradient-to-r from-amber-500 to-orange-500"
            />
          </div>
          <div className="flex justify-between text-xs mt-2 text-muted-foreground">
            <span>{user.totalXP} XP</span>
            <span>{nextRank ? `${nextRank.minXP} XP` : "القمة 🏔️"}</span>
          </div>
        </motion.div>

        {/* المعسكر الحالي */}
        {currentCamp && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-card/60 backdrop-blur border border-amber-500/20 rounded-2xl p-6"
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-amber-100">معسرك الحالي</h3>
              <span className="text-2xl">{currentCamp.icon}</span>
            </div>
            <div className="mb-2">
              <div className="text-lg font-bold text-amber-100">
                {currentCamp.name}
              </div>
              <div className="text-xs text-muted-foreground">
                {currentCamp.subtitle}
              </div>
            </div>
            <div className="text-sm text-muted-foreground mb-4">
              <div>🎯 {currentCamp.gateName}</div>
              <div className="text-xs mt-1">
                {currentCamp.gateChallenge}
              </div>
            </div>
            <button
              onClick={() => setView("camp-map")}
              className="w-full py-2.5 bg-gradient-to-r from-amber-500 to-orange-600 text-white font-bold rounded-lg hover:scale-[1.02] transition-transform flex items-center justify-center gap-2"
            >
              متابعة المعسكر
              <ChevronLeft className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </div>

      {/* إجراءات سريعة */}
      <div>
        <h3 className="font-bold text-amber-100 mb-3">إجراءات سريعة</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {quickActions.map((a) => {
            const Icon = a.icon;
            return (
              <button
                key={a.view}
                onClick={() => setView(a.view)}
                className="group bg-card/60 backdrop-blur border border-amber-500/20 rounded-xl p-4 text-right hover:border-amber-500/50 transition-all hover:scale-[1.02]"
              >
                <div
                  className={`inline-flex items-center justify-center w-10 h-10 rounded-lg bg-gradient-to-br ${a.color} mb-3`}
                >
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <div className="font-bold text-amber-100 text-sm">{a.label}</div>
                <div className="text-xs text-muted-foreground mt-0.5">
                  {a.desc}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* الفريق */}
      {team && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-card/60 backdrop-blur border border-amber-500/20 rounded-2xl p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-amber-100">قبيلتك</h3>
            <button
              onClick={() => setView("team")}
              className="text-xs text-amber-300 hover:text-amber-200"
            >
              التفاصيل ←
            </button>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-5xl">{team.icon}</div>
            <div className="flex-1">
              <div className="text-lg font-bold text-amber-100">{team.name}</div>
              <div className="text-sm text-muted-foreground">
                {team.membersCount} أعضاء — متوسط XP: {team.avgXP}
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* آخر الإشعارات */}
      {notifications.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-card/60 backdrop-blur border border-amber-500/20 rounded-2xl p-6"
        >
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-amber-100 flex items-center gap-2">
              <Bell className="w-4 h-4" />
              آخر الرسائل
              {unreadCount > 0 && (
                <span className="bg-rose-500 text-white text-[10px] px-2 py-0.5 rounded-full">
                  {unreadCount} جديد
                </span>
              )}
            </h3>
            <button
              onClick={() => setView("notifications")}
              className="text-xs text-amber-300 hover:text-amber-200"
            >
              الكل ←
            </button>
          </div>
          <div className="space-y-2 max-h-64 overflow-y-auto custom-scroll">
            {notifications.slice(0, 5).map((n: any) => (
              <div
                key={n.id}
                className={`p-3 rounded-lg text-sm ${
                  n.read
                    ? "bg-background/30 text-muted-foreground"
                    : "bg-amber-500/10 border border-amber-500/20 text-amber-100"
                }`}
              >
                <div className="font-bold text-xs mb-0.5">{n.title}</div>
                <div className="text-xs">{n.message}</div>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  subValue,
  color,
  bg,
}: {
  icon: React.ReactNode;
  label: string;
  value: number | string;
  subValue?: string;
  color: string;
  bg: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-card/60 backdrop-blur border border-amber-500/20 rounded-xl p-4"
    >
      <div className={`inline-flex p-2 rounded-lg ${bg} ${color} mb-2`}>
        {icon}
      </div>
      <div className="text-2xl font-black text-amber-100">{value}</div>
      <div className="text-xs text-muted-foreground">
        {label} {subValue && <span className="opacity-60">— {subValue}</span>}
      </div>
    </motion.div>
  );
}
