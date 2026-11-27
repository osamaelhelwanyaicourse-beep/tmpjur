"use client";

import { useEffect, useState, useCallback } from "react";
import { useGame } from "@/lib/store";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  Users,
  UsersRound,
  TrendingUp,
  CalendarCheck,
  ArrowLeft,
  Trophy,
  UserPlus,
  AlertTriangle,
  Megaphone,
  Activity,
  Crown,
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
import { getRank } from "@/lib/game-config";
import type { CoordinatorView, UserRole } from "@/lib/store";

interface CoordinatorUser {
  id: string;
  realName: string;
  playName: string;
  email: string;
  role: UserRole;
  teamId: string | null;
  team?: { id: string; name: string; icon: string; color: string } | null;
  isActive: boolean;
  totalXP: number;
  coins: number;
  streak: number;
  currentCampId: number;
  jokersRemaining: number;
  createdAt: string;
  lastSessionDate?: string | null;
}

interface TeamRow {
  id: string;
  name: string;
  icon: string;
  color: string;
  membersCount: number;
  avgXP: number;
  totalBadges: number;
}

interface ScheduledSessionRow {
  id: string;
  sessionId: number;
  title: string;
  scheduledAt: string;
  attendanceCount: number;
  lateCount: number;
  absentCount: number;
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

export function CoordinatorDashboard() {
  const { setView } = useGame();
  const [users, setUsers] = useState<CoordinatorUser[]>([]);
  const [teams, setTeams] = useState<TeamRow[]>([]);
  const [sessions, setSessions] = useState<ScheduledSessionRow[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementRow[]>([]);
  const [loading, setLoading] = useState(true);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [usersRes, teamsRes, sessionsRes, annRes] = await Promise.all([
        fetch("/api/coordinator/users"),
        fetch("/api/coordinator/teams"),
        fetch("/api/coordinator/schedule"),
        fetch("/api/game/announcements"),
      ]);
      const usersData = await usersRes.json();
      const teamsData = await teamsRes.json();
      const sessionsData = await sessionsRes.json();
      const annData = await annRes.json();
      setUsers(usersData.users || []);
      setTeams(teamsData.teams || []);
      setSessions(sessionsData.sessions || []);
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

  const trainees = users.filter((u) => u.role === "trainee");
  const traineesCount = trainees.length;
  const teamsCount = teams.length;
  const avgXP =
    traineesCount > 0
      ? Math.round(
          trainees.reduce((s, u) => s + (u.totalXP || 0), 0) / traineesCount
        )
      : 0;

  // نسبة الحضور: عدد الحاضرين / (حاضر + متأخر + غائب)
  const totalPresent = sessions.reduce((s, x) => s + (x.attendanceCount || 0), 0);
  const totalLate = sessions.reduce((s, x) => s + (x.lateCount || 0), 0);
  const totalAbsent = sessions.reduce((s, x) => s + (x.absentCount || 0), 0);
  const attendanceRate =
    totalPresent + totalLate + totalAbsent > 0
      ? Math.round(
          ((totalPresent + totalLate) /
            (totalPresent + totalLate + totalAbsent)) *
            100
        )
      : 0;

  // أحدث المنضمين
  const newest = [...trainees]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  // الأعلى نقاطًا
  const topXP = [...trainees]
    .sort((a, b) => (b.totalXP || 0) - (a.totalXP || 0))
    .slice(0, 5);

  // المتعثرون: لم يكملوا المعسكر الأول بعد أسبوعين من الانضمام، أو سلسلتهم = 0 ونقاطهم أقل من 200
  const twoWeeksAgo = Date.now() - 14 * 24 * 60 * 60 * 1000;
  const struggling = trainees.filter((u) => {
    const joinedAt = new Date(u.createdAt).getTime();
    const lowXP = (u.totalXP || 0) < 200;
    const stillCamp1 = u.currentCampId === 1;
    const noStreak = (u.streak || 0) === 0;
    return (stillCamp1 && joinedAt < twoWeeksAgo) || (noStreak && lowXP);
  }).slice(0, 5);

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
      label: "عدد الفرق",
      value: teamsCount,
      icon: UsersRound,
      color: "from-emerald-500/20 to-emerald-600/10",
      iconColor: "text-emerald-300",
      border: "border-emerald-500/30",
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
      label: "نسبة الحضور",
      value: `${attendanceRate}%`,
      icon: CalendarCheck,
      color: "from-orange-500/20 to-rose-600/10",
      iconColor: "text-orange-300",
      border: "border-orange-500/30",
    },
  ];

  const quickLinks: { label: string; desc: string; view: CoordinatorView; icon: typeof Users; color: string }[] = [
    {
      label: "إدارة المستخدمين",
      desc: "تفعيل، تعديل، نقل بين الفرق",
      view: "coordinator-users",
      icon: Users,
      color: "from-amber-500/15 to-orange-600/10 border-amber-500/30",
    },
    {
      label: "إدارة الفرق",
      desc: "إنشاء فريق، عرض الأعضاء",
      view: "coordinator-teams",
      icon: UsersRound,
      color: "from-emerald-500/15 to-teal-600/10 border-emerald-500/30",
    },
    {
      label: "تسجيل الحضور",
      desc: "حضور، تأخّر، غياب",
      view: "coordinator-attendance",
      icon: CalendarCheck,
      color: "from-orange-500/15 to-rose-600/10 border-orange-500/30",
    },
    {
      label: "جدولة الجلسات",
      desc: "مواعيد الجلسات الـ14",
      view: "coordinator-schedule",
      icon: Activity,
      color: "from-yellow-500/15 to-amber-600/10 border-yellow-500/30",
    },
    {
      label: "التقارير والإحصاءات",
      desc: "رسوم بيانية وتصدير CSV",
      view: "coordinator-reports",
      icon: Trophy,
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
            لوحة المنسّق
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            نظرة شاملة على الدفعة والفرق والتقدّم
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
            روابط سريعة
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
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

      {/* الصف الأوسط: الأحدث والأعلى */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* أحدث المنضمين */}
        <Card className="bg-card/70 border-amber-500/20">
          <CardHeader className="pb-3">
            <CardTitle className="text-amber-100 text-base flex items-center gap-2">
              <UserPlus className="w-4 h-4 text-emerald-400" />
              أحدث المتدربين المنضمين
            </CardTitle>
            <CardDescription>آخر 5 انضمامات للبرنامج</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 max-h-80 overflow-y-auto custom-scroll">
            {loading ? (
              <SkeletonRows />
            ) : newest.length === 0 ? (
              <EmptyRow text="لا يوجد متدربون بعد" />
            ) : (
              newest.map((u, i) => (
                <UserRowMini
                  key={u.id}
                  index={i + 1}
                  name={u.realName}
                  playName={u.playName}
                  xp={u.totalXP}
                  teamName={u.team?.name}
                  teamIcon={u.team?.icon}
                  joinedAt={u.createdAt}
                />
              ))
            )}
          </CardContent>
        </Card>

        {/* الأعلى نقاطًا */}
        <Card className="bg-card/70 border-amber-500/20">
          <CardHeader className="pb-3">
            <CardTitle className="text-amber-100 text-base flex items-center gap-2">
              <Crown className="w-4 h-4 text-yellow-400" />
              أعلى المتدربين نقاطًا
            </CardTitle>
            <CardDescription>المتصدرون لوحة الشرف</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 max-h-80 overflow-y-auto custom-scroll">
            {loading ? (
              <SkeletonRows />
            ) : topXP.length === 0 ? (
              <EmptyRow text="لا يوجد متدربون بعد" />
            ) : (
              topXP.map((u, i) => (
                <UserRowMini
                  key={u.id}
                  index={i + 1}
                  name={u.realName}
                  playName={u.playName}
                  xp={u.totalXP}
                  teamName={u.team?.name}
                  teamIcon={u.team?.icon}
                  rankIcon={getRank(u.totalXP || 0).icon}
                  rankName={getRank(u.totalXP || 0).name}
                />
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* المتعثرون + الإعلانات */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="bg-card/70 border-rose-500/20">
          <CardHeader className="pb-3">
            <CardTitle className="text-amber-100 text-base flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-400" />
              المتدربون المتعثرون
            </CardTitle>
            <CardDescription>
              انضموا منذ أسبوعين ولم يكملوا المعسكر الأول، أو سلسلتهم مكسورة ونقاطهم منخفضة
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 max-h-80 overflow-y-auto custom-scroll">
            {!loading && struggling.length === 0 ? (
              <EmptyRow text="لا يوجد متعثرون حاليًا — أحسنتم!" />
            ) : (
              struggling.map((u, i) => (
                <div
                  key={u.id}
                  className="flex items-center justify-between p-2.5 rounded-lg bg-rose-500/5 border border-rose-500/20"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-rose-400 font-bold text-sm w-5">
                      {i + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-amber-100 truncate">
                        {u.realName}
                      </div>
                      <div className="text-[11px] text-muted-foreground truncate">
                        {u.playName} · {u.email}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <Badge
                      variant="outline"
                      className="border-rose-500/40 text-rose-300"
                    >
                      {u.totalXP || 0} XP
                    </Badge>
                    <span className="text-[10px] text-muted-foreground">
                      المعسكر {u.currentCampId} · سلسلة {u.streak || 0}
                    </span>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* أحدث الإعلانات */}
        <Card className="bg-card/70 border-amber-500/20">
          <CardHeader className="pb-3">
            <CardTitle className="text-amber-100 text-base flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-amber-400" />
              أحدث الإعلانات
            </CardTitle>
            <CardDescription>آخر ما تم نشره للدفعة</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 max-h-80 overflow-y-auto custom-scroll">
            {loading ? (
              <SkeletonRows />
            ) : announcements.length === 0 ? (
              <EmptyRow text="لا توجد إعلانات بعد" />
            ) : (
              announcements.slice(0, 6).map((a) => (
                <div
                  key={a.id}
                  className="p-3 rounded-lg bg-background/40 border border-amber-500/10"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      {a.isPinned && (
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
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function UserRowMini({
  index,
  name,
  playName,
  xp,
  teamName,
  teamIcon,
  rankIcon,
  rankName,
  joinedAt,
}: {
  index: number;
  name: string;
  playName: string;
  xp: number;
  teamName?: string;
  teamIcon?: string;
  rankIcon?: string;
  rankName?: string;
  joinedAt?: string;
}) {
  return (
    <div className="flex items-center justify-between p-2.5 rounded-lg bg-background/40 border border-amber-500/10 hover:border-amber-500/30 transition-colors">
      <div className="flex items-center gap-2 min-w-0">
        <span className="text-amber-400 font-bold text-sm w-5">{index}</span>
        <div className="min-w-0">
          <div className="text-sm font-bold text-amber-100 truncate">{name}</div>
          <div className="text-[11px] text-muted-foreground truncate">
            {playName}
            {teamName ? ` · ${teamIcon || ""} ${teamName}` : ""}
            {joinedAt
              ? ` · ${new Date(joinedAt).toLocaleDateString("ar-EG")}`
              : ""}
          </div>
        </div>
      </div>
      <div className="flex flex-col items-end gap-1 shrink-0">
        <Badge
          variant="outline"
          className="border-amber-500/40 text-amber-300"
        >
          {xp || 0} XP
        </Badge>
        {rankIcon && rankName && (
          <span className="text-[10px] text-muted-foreground">
            {rankIcon} {rankName}
          </span>
        )}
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
