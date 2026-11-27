"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import {
  BarChart3,
  Download,
  RefreshCw,
  Loader2,
  Trophy,
  Award,
  Users,
  Target,
  TrendingUp,
  CheckCircle2,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getRank, RANKS, CAMPS } from "@/lib/game-config";
import type { UserRole } from "@/lib/store";

interface CoordinatorUser {
  id: string;
  realName: string;
  playName: string;
  role: UserRole;
  teamId: string | null;
  team?: { id: string; name: string; icon: string; color: string } | null;
  isActive: boolean;
  totalXP: number;
  currentCampId: number;
}

interface TeamRow {
  id: string;
  name: string;
  icon: string;
  color: string;
  membersCount: number;
  avgXP: number;
  totalBadges: number;
  completedCamps: number;
}

interface SessionRow {
  id: string;
  sessionId: number;
  title: string;
  scheduledAt: string;
  attendanceCount: number;
  lateCount: number;
  absentCount: number;
}

const TEAM_COLORS = ["#f59e0b", "#10b981", "#f43f5e", "#fb923c", "#06b6d4", "#a855f7", "#eab308"];

const RANK_COLORS = [
  "#94a3b8", // متسلق جديد
  "#f59e0b", // مستكشف
  "#fb923c", // صانع
  "#10b981", // مصمم
  "#06b6d4", // مدرب واعد
  "#eab308", // مدرب محترف
  "#fbbf24", // مدرب أسطورة
];

const CAMP_COLORS = [
  "#f59e0b", // amber
  "#fb923c", // orange
  "#f43f5e", // rose
  "#a855f7", // violet
  "#06b6d4", // cyan
  "#10b981", // emerald
];

export function CoordinatorReports() {
  const [users, setUsers] = useState<CoordinatorUser[]>([]);
  const [teams, setTeams] = useState<TeamRow[]>([]);
  const [sessions, setSessions] = useState<SessionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [usersRes, teamsRes, sessRes] = await Promise.all([
        fetch("/api/coordinator/users"),
        fetch("/api/coordinator/teams"),
        fetch("/api/coordinator/schedule"),
      ]);
      const ud = await usersRes.json();
      const td = await teamsRes.json();
      const sd = await sessRes.json();
      setUsers(ud.users || []);
      setTeams(td.teams || []);
      setSessions(sd.sessions || []);
    } catch (e) {
      console.error(e);
      toast.error("تعذّر تحميل بيانات التقارير");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const trainees = useMemo(
    () => users.filter((u) => u.role === "trainee"),
    [users]
  );

  // 1) توزيع الرتب
  const rankDistribution = useMemo(() => {
    const counts = RANKS.map((r) => ({
      name: r.name,
      icon: r.icon,
      count: 0,
      minXP: r.minXP,
    }));
    for (const t of trainees) {
      const r = getRank(t.totalXP || 0);
      const idx = counts.findIndex((c) => c.name === r.name);
      if (idx >= 0) counts[idx].count++;
    }
    return counts;
  }, [trainees]);

  // 2) متوسط XP لكل فريق
  const teamAvgXP = useMemo(
    () =>
      teams.map((t) => ({
        name: t.name,
        avgXP: t.avgXP,
        members: t.membersCount,
        icon: t.icon,
      })),
    [teams]
  );

  // 3) نسبة إكمال المعسكرات
  const campCompletion = useMemo(() => {
    const result = CAMPS.map((c) => ({
      id: c.id,
      name: c.name,
      icon: c.icon,
      color: c.color,
      reached: 0,
      passed: 0,
      total: trainees.length,
    }));
    for (const t of trainees) {
      // الوصول للمعسكر = currentCampId >= camp.id
      for (const c of result) {
        if (t.currentCampId >= c.id) c.reached++;
      }
      // مرّ بالبوابة = تجاوز المعسكر = currentCampId > camp.id
      for (const c of result) {
        if (t.currentCampId > c.id) c.passed++;
      }
    }
    return result;
  }, [trainees]);

  // 4) توزيع الشارات بين الفرق
  const teamBadges = useMemo(
    () =>
      teams.map((t) => ({
        name: t.name,
        badges: t.totalBadges,
        members: t.membersCount,
        perMember:
          t.membersCount > 0
            ? Math.round((t.totalBadges / t.membersCount) * 10) / 10
            : 0,
        icon: t.icon,
      })),
    [teams]
  );

  // 5) الحضور في آخر 6 جلسات
  const attendanceSessions = useMemo(() => {
    return [...sessions]
      .sort(
        (a, b) =>
          new Date(b.scheduledAt).getTime() -
          new Date(a.scheduledAt).getTime()
      )
      .slice(0, 6)
      .map((s) => ({
        name: `ج${s.sessionId}`,
        title: s.title,
        present: s.attendanceCount,
        late: s.lateCount,
        absent: s.absentCount,
      }));
  }, [sessions]);

  // إحصائيات شاملة
  const totalTrainees = trainees.length;
  const activeTrainees = trainees.filter((u) => u.isActive).length;
  const avgXP =
    totalTrainees > 0
      ? Math.round(
          trainees.reduce((s, t) => s + (t.totalXP || 0), 0) / totalTrainees
        )
      : 0;
  const completionRate =
    totalTrainees > 0
      ? Math.round(
          (trainees.filter((t) => t.currentCampId > 1).length / totalTrainees) *
            100
        )
      : 0;
  const totalBadges = teams.reduce((s, t) => s + (t.totalBadges || 0), 0);

  const handleExport = () => {
    setExporting(true);
    try {
      // نستخدم رابطًا مباشرًا لتشغيل التحميل
      const link = document.createElement("a");
      link.href = "/api/coordinator/export";
      link.download = `qimat-al-mudarib-${new Date()
        .toISOString()
        .split("T")[0]}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success("تم بدء تصدير ملف CSV");
    } catch (e: any) {
      toast.error("تعذّر التصدير");
    } finally {
      setTimeout(() => setExporting(false), 1500);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20" dir="rtl">
        <div className="text-center">
          <Loader2 className="w-10 h-10 animate-spin mx-auto text-amber-400 mb-3" />
          <div className="text-sm text-muted-foreground">
            جاري تحميل التقارير...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4" dir="rtl">
      {/* الهيدر */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h1 className="text-2xl font-black text-amber-100 flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-cyan-400" />
            التقارير والإحصاءات
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            نظرة تحليلية على أداء الدفعة
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={load}
            className="border-amber-500/30 text-amber-200 hover:bg-amber-500/10"
          >
            <RefreshCw className="w-4 h-4" />
            تحديث
          </Button>
          <Button
            size="sm"
            onClick={handleExport}
            disabled={exporting}
            className="bg-emerald-600 hover:bg-emerald-700 text-white"
          >
            {exporting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            تصدير CSV
          </Button>
        </div>
      </div>

      {/* إحصائيات شاملة */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          icon={<Users className="w-5 h-5" />}
          label="المتدربون"
          value={totalTrainees}
          sub={`${activeTrainees} نشط`}
          color="text-amber-300"
          border="border-amber-500/30"
          bg="from-amber-500/15 to-orange-600/5"
        />
        <StatCard
          icon={<TrendingUp className="w-5 h-5" />}
          label="متوسط XP"
          value={avgXP}
          sub="للدفعة كاملة"
          color="text-yellow-300"
          border="border-yellow-500/30"
          bg="from-yellow-500/15 to-amber-600/5"
        />
        <StatCard
          icon={<Target className="w-5 h-5" />}
          label="نسبة الإكمال"
          value={`${completionRate}%`}
          sub="تجاوزوا المعسكر الأول"
          color="text-emerald-300"
          border="border-emerald-500/30"
          bg="from-emerald-500/15 to-teal-600/5"
        />
        <StatCard
          icon={<Award className="w-5 h-5" />}
          label="إجمالي الشارات"
          value={totalBadges}
          sub="في كل الفرق"
          color="text-cyan-300"
          border="border-cyan-500/30"
          bg="from-cyan-500/15 to-sky-600/5"
        />
      </div>

      {/* الرسوم البيانية */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* توزيع الرتب */}
        <ChartCard
          title="توزيع الرتب"
          desc="عدد المتدربين في كل رتبة"
          icon={<Trophy className="w-4 h-4 text-amber-400" />}
        >
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={rankDistribution} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.32 0.025 70 / 0.4)" />
              <XAxis
                dataKey="name"
                tick={{ fill: "oklch(0.72 0.018 75)", fontSize: 11 }}
                stroke="oklch(0.32 0.025 70)"
              />
              <YAxis
                allowDecimals={false}
                tick={{ fill: "oklch(0.72 0.018 75)", fontSize: 11 }}
                stroke="oklch(0.32 0.025 70)"
              />
              <Tooltip
                contentStyle={{
                  background: "oklch(0.22 0.024 75)",
                  border: "1px solid oklch(0.78 0.16 75 / 0.4)",
                  borderRadius: 8,
                  color: "oklch(0.96 0.012 80)",
                  direction: "rtl",
                }}
                cursor={{ fill: "oklch(0.78 0.16 75 / 0.08)" }}
                formatter={(v: any, n: any, p: any) => [
                  `${v} متدرب`,
                  `${p.payload.icon} ${p.payload.name}`,
                ]}
                labelFormatter={() => ""}
              />
              <Bar dataKey="count" radius={[6, 6, 0, 0]} name="العدد">
                {rankDistribution.map((_, idx) => (
                  <Cell key={idx} fill={RANK_COLORS[idx % RANK_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div className="flex flex-wrap gap-1 mt-2">
            {rankDistribution.map((r, i) => (
              <Badge
                key={r.name}
                variant="outline"
                className="text-[10px] border-amber-500/20 text-muted-foreground"
                style={{ borderColor: `${RANK_COLORS[i]}40`, color: RANK_COLORS[i] }}
              >
                {r.icon} {r.name}: {r.count}
              </Badge>
            ))}
          </div>
        </ChartCard>

        {/* متوسط XP لكل فريق */}
        <ChartCard
          title="متوسط XP لكل فريق"
          desc="متوسط نقاط الخبرة في كل فريق"
          icon={<Users className="w-4 h-4 text-emerald-400" />}
        >
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={teamAvgXP} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.32 0.025 70 / 0.4)" />
              <XAxis
                dataKey="name"
                tick={{ fill: "oklch(0.72 0.018 75)", fontSize: 11 }}
                stroke="oklch(0.32 0.025 70)"
              />
              <YAxis
                tick={{ fill: "oklch(0.72 0.018 75)", fontSize: 11 }}
                stroke="oklch(0.32 0.025 70)"
              />
              <Tooltip
                contentStyle={{
                  background: "oklch(0.22 0.024 75)",
                  border: "1px solid oklch(0.78 0.16 75 / 0.4)",
                  borderRadius: 8,
                  color: "oklch(0.96 0.012 80)",
                  direction: "rtl",
                }}
                cursor={{ fill: "oklch(0.78 0.16 75 / 0.08)" }}
                formatter={(v: any, _n: any, p: any) => [
                  `${v} XP (${p.payload.members} عضو)`,
                  `${p.payload.icon} ${p.payload.name}`,
                ]}
                labelFormatter={() => ""}
              />
              <Bar dataKey="avgXP" radius={[6, 6, 0, 0]} name="متوسط XP">
                {teamAvgXP.map((_, idx) => (
                  <Cell key={idx} fill={TEAM_COLORS[idx % TEAM_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* توزيع الشارات بين الفرق */}
        <ChartCard
          title="توزيع الشارات بين الفرق"
          desc="إجمالي الشارات الممنوحة لكل فريق"
          icon={<Award className="w-4 h-4 text-cyan-400" />}
        >
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={teamBadges} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.32 0.025 70 / 0.4)" />
              <XAxis
                dataKey="name"
                tick={{ fill: "oklch(0.72 0.018 75)", fontSize: 11 }}
                stroke="oklch(0.32 0.025 70)"
              />
              <YAxis
                allowDecimals={false}
                tick={{ fill: "oklch(0.72 0.018 75)", fontSize: 11 }}
                stroke="oklch(0.32 0.025 70)"
              />
              <Tooltip
                contentStyle={{
                  background: "oklch(0.22 0.024 75)",
                  border: "1px solid oklch(0.78 0.16 75 / 0.4)",
                  borderRadius: 8,
                  color: "oklch(0.96 0.012 80)",
                  direction: "rtl",
                }}
                cursor={{ fill: "oklch(0.78 0.16 75 / 0.08)" }}
                formatter={(v: any, _n: any, p: any) => [
                  `${v} شارة (${p.payload.perMember} لكل عضو)`,
                  `${p.payload.icon} ${p.payload.name}`,
                ]}
                labelFormatter={() => ""}
              />
              <Bar dataKey="badges" radius={[6, 6, 0, 0]} name="الشارات">
                {teamBadges.map((_, idx) => (
                  <Cell key={idx} fill={TEAM_COLORS[idx % TEAM_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* نسبة إكمال المعسكرات */}
        <ChartCard
          title="نسبة إكمال المعسكرات"
          desc="عدد المتدربين الذين وصلوا واجتازوا كل معسكر"
          icon={<Target className="w-4 h-4 text-yellow-400" />}
        >
          <div className="space-y-3 py-2">
            {campCompletion.map((c, i) => {
              const reachedPct =
                c.total > 0 ? Math.round((c.reached / c.total) * 100) : 0;
              const passedPct =
                c.total > 0 ? Math.round((c.passed / c.total) * 100) : 0;
              return (
                <motion.div
                  key={c.id}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: Math.min(i * 0.05, 0.3) }}
                >
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <span className="text-base">{c.icon}</span>
                      <span className="text-sm font-semibold text-amber-100">
                        {c.name}
                      </span>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      <span className="text-amber-300">{c.reached}</span> وصل ·{" "}
                      <span className="text-emerald-300">{c.passed}</span> اجتاز
                    </div>
                  </div>
                  <div className="relative h-2 rounded-full bg-background/60 overflow-hidden">
                    <div
                      className="absolute inset-y-0 right-0 rounded-full transition-all"
                      style={{
                        width: `${reachedPct}%`,
                        background: CAMP_COLORS[i % CAMP_COLORS.length],
                        opacity: 0.4,
                      }}
                    />
                    <div
                      className="absolute inset-y-0 right-0 rounded-full transition-all"
                      style={{
                        width: `${passedPct}%`,
                        background: CAMP_COLORS[i % CAMP_COLORS.length],
                      }}
                    />
                  </div>
                </motion.div>
              );
            })}
          </div>
          <div className="flex items-center gap-3 mt-3 pt-3 border-t border-amber-500/15 text-[11px] text-muted-foreground">
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded bg-amber-500"></span> وصل
            </span>
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded bg-amber-500/40"></span> وصل (خفيف)
            </span>
          </div>
        </ChartCard>
      </div>

      {/* الحضور في آخر الجلسات */}
      {attendanceSessions.length > 0 && (
        <ChartCard
          title="نسبة الحضور في آخر 6 جلسات"
          desc="مقارنة الحاضرين والمتأخرين والغائبين"
          icon={<CheckCircle2 className="w-4 h-4 text-emerald-400" />}
        >
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={attendanceSessions} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.32 0.025 70 / 0.4)" />
              <XAxis
                dataKey="name"
                tick={{ fill: "oklch(0.72 0.018 75)", fontSize: 11 }}
                stroke="oklch(0.32 0.025 70)"
              />
              <YAxis
                allowDecimals={false}
                tick={{ fill: "oklch(0.72 0.018 75)", fontSize: 11 }}
                stroke="oklch(0.32 0.025 70)"
              />
              <Tooltip
                contentStyle={{
                  background: "oklch(0.22 0.024 75)",
                  border: "1px solid oklch(0.78 0.16 75 / 0.4)",
                  borderRadius: 8,
                  color: "oklch(0.96 0.012 80)",
                  direction: "rtl",
                }}
                cursor={{ fill: "oklch(0.78 0.16 75 / 0.08)" }}
                formatter={(v: any, n: any) => [`${v}`, n]}
              />
              <Legend
                wrapperStyle={{
                  direction: "rtl",
                  fontSize: 12,
                  color: "oklch(0.72 0.018 75)",
                }}
              />
              <Bar dataKey="present" stackId="a" fill="#10b981" name="حاضر" radius={[0, 0, 0, 0]} />
              <Bar dataKey="late" stackId="a" fill="#f59e0b" name="متأخر" radius={[0, 0, 0, 0]} />
              <Bar dataKey="absent" stackId="a" fill="#f43f5e" name="غائب" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      )}
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  sub,
  color,
  border,
  bg,
}: {
  icon: React.ReactNode;
  label: string;
  value: number | string;
  sub: string;
  color: string;
  border: string;
  bg: string;
}) {
  return (
    <Card className={`bg-gradient-to-br ${bg} ${border} backdrop-blur`}>
      <CardContent className="flex items-center justify-between py-4">
        <div>
          <div className={`text-2xl sm:text-3xl font-black ${color}`}>
            {value}
          </div>
          <div className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            {label}
          </div>
          <div className="text-[10px] text-muted-foreground/70 mt-0.5">
            {sub}
          </div>
        </div>
        <div className={`w-10 h-10 rounded-xl bg-background/40 flex items-center justify-center ${color}`}>
          {icon}
        </div>
      </CardContent>
    </Card>
  );
}

function ChartCard({
  title,
  desc,
  icon,
  children,
}: {
  title: string;
  desc: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <Card className="bg-card/70 border-amber-500/20">
      <CardHeader className="pb-2">
        <CardTitle className="text-amber-100 text-base flex items-center gap-2">
          {icon}
          {title}
        </CardTitle>
        <CardDescription>{desc}</CardDescription>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}
