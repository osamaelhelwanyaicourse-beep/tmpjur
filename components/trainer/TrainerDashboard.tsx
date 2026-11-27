"use client";

import { useEffect, useState, useCallback } from "react";
import { useGame } from "@/lib/store";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  Users,
  TrendingUp,
  ShieldCheck,
  AlertTriangle,
  Trophy,
  Megaphone,
  Activity,
  Crown,
  FolderCheck,
  ArrowLeft,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getRank, CAMPS, getCamp } from "@/lib/game-config";
import type { TrainerView } from "@/lib/store";

// ====== الأنواع ======
interface TraineeTeam {
  id: string;
  name: string;
  icon: string;
  color: string;
}
interface TraineeCampProgress {
  id: string;
  campId: number;
  status: string; // locked | active | gate_pending | completed
  gatePassed: boolean;
  gateAttempts: number;
  gateScore: number;
  projectAccepted: boolean;
  projectFeedback?: string | null;
  xpEarned: number;
}
interface TraineeBadgeRow {
  badgeId: string;
  awardedAt: string;
  badge: {
    code: string;
    name: string;
    icon: string;
    type: string;
    points: number;
  };
}
interface TraineeGateAttempt {
  id: string;
  campId: number;
  attemptNumber: number;
  score: number;
  passed: boolean;
}
interface TraineeRow {
  id: string;
  realName: string;
  playName: string;
  email: string;
  role: string;
  teamId: string | null;
  team?: TraineeTeam | null;
  currentCampId: number;
  totalXP: number;
  coins: number;
  streak: number;
  jokersRemaining: number;
  campProgress: TraineeCampProgress[];
  gateScores: TraineeGateAttempt[];
  badges: TraineeBadgeRow[];
}

interface AnnouncementRow {
  id: string;
  title: string;
  content: string;
  type: string;
  isPinned: boolean;
  createdAt: string;
  user?: { playName?: string; realName?: string } | null;
}

export function TrainerDashboard() {
  const { setView, selectTrainee } = useGame();
  const [trainees, setTrainees] = useState<TraineeRow[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementRow[]>([]);
  const [loading, setLoading] = useState(true);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [trRes, annRes] = await Promise.all([
        fetch("/api/trainer/trainees"),
        fetch("/api/game/announcements"),
      ]);
      const trData = await trRes.json();
      const annData = await annRes.json();
      setTrainees(trData.trainees || []);
      setAnnouncements(annData.announcements || []);
    } catch (e) {
      console.error(e);
      toast.error("تعذّر تحميل بيانات اللوحة");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  // ====== الإحصائيات ======
  const traineesCount = trainees.length;
  const avgXP =
    traineesCount > 0
      ? Math.round(
          trainees.reduce((s, t) => s + (t.totalXP || 0), 0) / traineesCount
        )
      : 0;

  // نسبة اجتياز البوابات: عدد البوابات المجتازة / إجمالي محاولات البوابات
  const totalGateAttempts = trainees.reduce(
    (s, t) => s + (t.gateScores?.length || 0),
    0
  );
  const passedGates = trainees.reduce(
    (s, t) => s + (t.gateScores?.filter((g) => g.passed).length || 0),
    0
  );
  const gatePassRate =
    totalGateAttempts > 0
      ? Math.round((passedGates / totalGateAttempts) * 100)
      : 0;

  // المتعثرون: gate attempts > 1 أو لم يجتز بوابة معسكره الحالي
  const struggling = trainees
    .filter((t) => {
      const currentCamp = t.campProgress?.find(
        (c) => c.campId === t.currentCampId
      );
      const attempts = currentCamp?.gateAttempts || 0;
      const passed = currentCamp?.gatePassed || false;
      return attempts > 1 || (!passed && attempts >= 1);
    })
    .slice(0, 6);

  // بانتظار اعتماد المشروع: campProgress with projectAccepted = false و status = gate_pending
  const pendingProject = trainees
    .map((t) => {
      const pending = t.campProgress?.find(
        (c) => !c.projectAccepted && c.status === "gate_pending"
      );
      return pending ? { trainee: t, camp: pending } : null;
    })
    .filter((x): x is { trainee: TraineeRow; camp: TraineeCampProgress } => !!x)
    .slice(0, 6);

  // أعلى 5
  const top5 = [...trainees]
    .sort((a, b) => (b.totalXP || 0) - (a.totalXP || 0))
    .slice(0, 5);

  // تحديات الأسبوع + الإعلانات الأخيرة
  const weeklyChallenges = announcements
    .filter((a) => a.type === "weekly_challenge")
    .slice(0, 3);
  const recentAnnouncements = announcements.slice(0, 5);

  const stats = [
    {
      label: "إجمالي المتدربين",
      value: traineesCount,
      icon: Users,
      color: "from-amber-500/20 to-amber-600/10",
      iconColor: "text-amber-300",
      border: "border-amber-500/30",
    },
    {
      label: "متوسط XP",
      value: avgXP,
      icon: TrendingUp,
      color: "from-yellow-500/20 to-amber-600/10",
      iconColor: "text-yellow-300",
      border: "border-yellow-500/30",
    },
    {
      label: "نسبة اجتياز البوابات",
      value: `${gatePassRate}%`,
      icon: ShieldCheck,
      color: "from-emerald-500/20 to-emerald-600/10",
      iconColor: "text-emerald-300",
      border: "border-emerald-500/30",
    },
    {
      label: "المتعثرون",
      value: struggling.length,
      icon: AlertTriangle,
      color: "from-rose-500/20 to-rose-600/10",
      iconColor: "text-rose-300",
      border: "border-rose-500/30",
    },
  ];

  const quickLinks: {
    label: string;
    desc: string;
    view: TrainerView;
    icon: typeof Users;
    color: string;
  }[] = [
    {
      label: "تسجيل نقاط الجلسات",
      desc: "تقييم الحضور والمهام والمخرجات",
      view: "trainer-score",
      icon: Activity,
      color: "from-amber-500/15 to-orange-600/10 border-amber-500/30",
    },
    {
      label: "منح الشارات",
      desc: "السلوكية والسرية ومهارية",
      view: "trainer-badges",
      icon: Trophy,
      color: "from-yellow-500/15 to-amber-600/10 border-yellow-500/30",
    },
    {
      label: "اعتماد المشاريع",
      desc: "مخرجات المعسكرات بانتظار الاعتماد",
      view: "trainer-projects",
      icon: FolderCheck,
      color: "from-emerald-500/15 to-teal-600/10 border-emerald-500/30",
    },
    {
      label: "إعلان تحدّي الأسبوع",
      desc: "نشر تحدٍّ أسبوعي للدفعة",
      view: "trainer-challenges",
      icon: Megaphone,
      color: "from-cyan-500/15 to-emerald-600/10 border-cyan-500/30",
    },
  ];

  return (
    <div className="space-y-6" dir="rtl">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between flex-wrap gap-2"
      >
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-amber-100">
            لوحة المدرب
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            متابعة تقدّم الدفعة، تسجيل النقاط، ومنح الشارات والتشجيع
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={loadAll}
          disabled={loading}
          className="border-amber-500/30 text-amber-200 hover:bg-amber-500/10"
        >
          <Activity className="w-4 h-4" />
          تحديث
        </Button>
      </motion.div>

      {/* بطاقات الإحصائيات */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {stats.map((s, i) => {
          const Icon = s.icon;
          return (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Card className={`bg-gradient-to-br ${s.color} ${s.border} backdrop-blur`}>
                <CardContent className="flex items-center justify-between py-4">
                  <div>
                    <div className="text-2xl sm:text-3xl font-black text-amber-100">
                      {s.value}
                    </div>
                    <div className="text-xs sm:text-sm text-muted-foreground mt-1">
                      {s.label}
                    </div>
                  </div>
                  <div className="w-11 h-11 rounded-xl bg-background/40 flex items-center justify-center">
                    <Icon className={`w-6 h-6 ${s.iconColor}`} />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* روابط سريعة */}
      <Card className="bg-card/70 border-amber-500/20">
        <CardHeader className="pb-3">
          <CardTitle className="text-amber-100 text-base flex items-center gap-2">
            <ArrowLeft className="w-4 h-4 text-amber-400" />
            إجراءات سريعة
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {quickLinks.map((q) => {
            const Icon = q.icon;
            return (
              <button
                key={q.view}
                onClick={() => setView(q.view)}
                className={`flex items-center gap-3 p-3 rounded-xl bg-gradient-to-br ${q.color} border text-right hover:scale-[1.02] transition-transform`}
              >
                <div className="w-10 h-10 rounded-lg bg-background/30 flex items-center justify-center">
                  <Icon className="w-5 h-5 text-amber-200" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-bold text-amber-100">{q.label}</div>
                  <div className="text-[11px] text-muted-foreground truncate">
                    {q.desc}
                  </div>
                </div>
                <ArrowLeft className="w-4 h-4 text-amber-400/70" />
              </button>
            );
          })}
        </CardContent>
      </Card>

      {/* الصف: المتعثرون + بانتظار المشروع */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* المتعثرون */}
        <Card className="bg-card/70 border-rose-500/20">
          <CardHeader className="pb-3">
            <CardTitle className="text-amber-100 text-base flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-400" />
              المتدربون المتعثرون
            </CardTitle>
            <CardDescription>
              حاولوا البوابة أكثر من مرة أو لم يجتازوها بعد
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 max-h-80 overflow-y-auto custom-scroll">
            {loading ? (
              <SkeletonRows />
            ) : struggling.length === 0 ? (
              <EmptyRow text="لا يوجد متعثرون حاليًا — أحسنتم!" />
            ) : (
              struggling.map((t, i) => {
                const cp = t.campProgress?.find(
                  (c) => c.campId === t.currentCampId
                );
                const camp = getCamp(t.currentCampId);
                return (
                  <div
                    key={t.id}
                    className="flex items-center justify-between p-2.5 rounded-lg bg-rose-500/5 border border-rose-500/20"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-rose-400 font-bold text-sm w-5">
                        {i + 1}
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-amber-100 truncate">
                          {t.realName}
                        </div>
                        <div className="text-[11px] text-muted-foreground truncate">
                          {t.playName} · {camp?.name || `معسكر ${t.currentCampId}`}
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <Badge
                        variant="outline"
                        className="border-rose-500/40 text-rose-300"
                      >
                        {cp?.gateAttempts || 0} محاولة
                      </Badge>
                      <button
                        onClick={() => {
                          selectTrainee(t.id);
                          setView("trainer-score");
                        }}
                        className="text-[10px] text-amber-300 hover:underline"
                      >
                        تسجيل نقاط
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>

        {/* بانتظار اعتماد المشروع */}
        <Card className="bg-card/70 border-emerald-500/20">
          <CardHeader className="pb-3">
            <CardTitle className="text-amber-100 text-base flex items-center gap-2">
              <FolderCheck className="w-4 h-4 text-emerald-400" />
              بانتظار اعتماد المشروع
            </CardTitle>
            <CardDescription>
              متدربون أوصلوا مخرجاتهم ويحتاجون قرار المدرب
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 max-h-80 overflow-y-auto custom-scroll">
            {loading ? (
              <SkeletonRows />
            ) : pendingProject.length === 0 ? (
              <EmptyRow text="لا توجد مخرجات بانتظار الاعتماد" />
            ) : (
              pendingProject.map(({ trainee: t, camp }, i) => {
                const campInfo = getCamp(camp.campId);
                return (
                  <div
                    key={t.id}
                    className="flex items-center justify-between p-2.5 rounded-lg bg-emerald-500/5 border border-emerald-500/20"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-emerald-400 font-bold text-sm w-5">
                        {i + 1}
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-amber-100 truncate">
                          {t.realName}
                        </div>
                        <div className="text-[11px] text-muted-foreground truncate">
                          {campInfo?.name} · {campInfo?.projectOutput}
                        </div>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/10 h-7 text-xs"
                      onClick={() => setView("trainer-projects")}
                    >
                      مراجعة
                    </Button>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>

      {/* الصف: أعلى 5 + الإعلانات */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* أعلى 5 */}
        <Card className="bg-card/70 border-amber-500/20">
          <CardHeader className="pb-3">
            <CardTitle className="text-amber-100 text-base flex items-center gap-2">
              <Crown className="w-4 h-4 text-yellow-400" />
              أعلى 5 متدربين
            </CardTitle>
            <CardDescription>المتصدرون لوحة الشرف</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 max-h-80 overflow-y-auto custom-scroll">
            {loading ? (
              <SkeletonRows />
            ) : top5.length === 0 ? (
              <EmptyRow text="لا يوجد متدربون بعد" />
            ) : (
              top5.map((t, i) => {
                const rank = getRank(t.totalXP || 0);
                return (
                  <div
                    key={t.id}
                    className="flex items-center justify-between p-2.5 rounded-lg bg-background/40 border border-amber-500/10 hover:border-amber-500/30 transition-colors"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-amber-400 font-bold text-sm w-5">
                        {i + 1}
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-amber-100 truncate">
                          {t.realName}
                        </div>
                        <div className="text-[11px] text-muted-foreground truncate">
                          {t.playName}
                          {t.team?.name
                            ? ` · ${t.team.icon} ${t.team.name}`
                            : ""}
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <Badge
                        variant="outline"
                        className="border-amber-500/40 text-amber-300"
                      >
                        {t.totalXP || 0} XP
                      </Badge>
                      <span className="text-[10px] text-muted-foreground">
                        {rank.icon} {rank.name}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>

        {/* آخر الإعلانات وتحديات الأسبوع */}
        <Card className="bg-card/70 border-amber-500/20">
          <CardHeader className="pb-3">
            <CardTitle className="text-amber-100 text-base flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-amber-400" />
              آخر الإعلانات وتحديات الأسبوع
            </CardTitle>
            <CardDescription>
              ما تم نشره للدفعة من إعلانات وتحديات
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 max-h-80 overflow-y-auto custom-scroll">
            {loading ? (
              <SkeletonRows />
            ) : recentAnnouncements.length === 0 &&
              weeklyChallenges.length === 0 ? (
              <EmptyRow text="لا توجد إعلانات بعد" />
            ) : (
              <>
                {weeklyChallenges.map((a) => (
                  <AnnouncementRowItem key={a.id} a={a} highlight />
                ))}
                {recentAnnouncements
                  .filter((a) => a.type !== "weekly_challenge")
                  .map((a) => (
                    <AnnouncementRowItem key={a.id} a={a} />
                  ))}
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function AnnouncementRowItem({
  a,
  highlight = false,
}: {
  a: AnnouncementRow;
  highlight?: boolean;
}) {
  return (
    <div
      className={`p-3 rounded-lg border ${
        highlight
          ? "bg-amber-500/10 border-amber-500/30"
          : "bg-background/40 border-amber-500/10"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          {a.type === "weekly_challenge" && (
            <Badge className="bg-yellow-500/20 text-yellow-300 border-yellow-500/40">
              تحدّي الأسبوع
            </Badge>
          )}
          {a.isPinned && a.type !== "weekly_challenge" && (
            <Badge className="bg-amber-500/20 text-amber-300 border-amber-500/40">
              مثبّت
            </Badge>
          )}
          <div className="text-sm font-bold text-amber-100 truncate">
            {a.title}
          </div>
        </div>
        <span className="text-[10px] text-muted-foreground shrink-0">
          {new Date(a.createdAt).toLocaleDateString("ar-EG")}
        </span>
      </div>
      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
        {a.content}
      </p>
      <div className="text-[10px] text-amber-300/70 mt-1">
        بواسطة {a.user?.playName || a.user?.realName || "غير معروف"}
      </div>
    </div>
  );
}

function SkeletonRows() {
  return (
    <>
      {[1, 2, 3, 4].map((i) => (
        <div
          key={i}
          className="h-14 rounded-lg bg-background/40 animate-pulse border border-amber-500/10"
        />
      ))}
    </>
  );
}

function EmptyRow({ text }: { text: string }) {
  return (
    <div className="text-center text-sm text-muted-foreground py-8">{text}</div>
  );
}

export { CAMPS };
