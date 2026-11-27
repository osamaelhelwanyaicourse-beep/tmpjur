"use client";

import { useEffect, useState } from "react";
import { useGame } from "@/lib/store";
import { motion } from "framer-motion";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, Legend } from "recharts";
import { TrendingUp, Lightbulb, Award, Target, Percent } from "lucide-react";

export function AnalyticsView() {
  const { user } = useGame();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/game/analytics")
      .then((r) => r.json())
      .then((d) => {
        if (!d.error) setData(d);
      })
      .finally(() => setLoading(false));
  }, []);

  if (!user) return null;

  if (loading || !data) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-10 h-10 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // ألوان الرسوم
  const PIE_COLORS = ["oklch(0.78 0.16 75)", "oklch(0.65 0.14 160)", "oklch(0.62 0.20 35)", "oklch(0.55 0.18 290)", "oklch(0.62 0.18 200)"];

  // بيانات الرسم الدائري لمصادر النقاط
  const sourceData = Object.entries(data.sourceBreakdown).map(([k, v]: any) => ({
    name: k === "attendance" ? "حضور" :
          k === "sessionTask" ? "مهمة" :
          k === "projectOutput" ? "مشروع" :
          k === "homework" ? "تكليف" :
          k === "journal" ? "دفتر" : "تغذية راجعة",
    value: v,
  }));

  // بيانات أداء البوابات
  const gateData = data.gatePerformance.map((g: any) => ({
    name: g.campIcon,
    attempts: g.attemptsCount,
    passed: g.passed ? 100 : 0,
    best: g.bestScore,
  }));

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-black text-amber-100 mb-1">
          📊 تحليلات أدائي
        </h1>
        <p className="text-sm text-muted-foreground">
          تتبّع تقدمك واكتشف نقاط قوتك وضعفك
        </p>
      </div>

      {/* الإحصائيات السريعة */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          icon={<TrendingUp className="w-5 h-5" />}
          label="نقاط الخبرة"
          value={user.totalXP}
          color="text-amber-300"
        />
        <StatCard
          icon={<Award className="w-5 h-5" />}
          label="الشارات"
          value={data.badgeBreakdown ? Object.values(data.badgeBreakdown).reduce((a: number, b: any) => a + b, 0) : 0}
          color="text-yellow-300"
        />
        <StatCard
          icon={<Percent className="w-5 h-5" />}
          label="نسبتك المئوية"
          value={`${data.percentile}%`}
          color="text-emerald-300"
          subValue={`من ${data.totalTrainees} متدرب`}
        />
        <StatCard
          icon={<Target className="w-5 h-5" />}
          label="متوسط الدفعة"
          value={data.avgXP}
          color="text-cyan-300"
          subValue="XP"
        />
      </div>

      {/* تقدم الرتبة */}
      {data.progressToNextRank && (
        <div className="bg-card/60 backdrop-blur border border-amber-500/20 rounded-2xl p-6">
          <h3 className="font-bold text-amber-100 mb-3">التقدم نحو الرتبة التالية</h3>
          <div className="flex items-center justify-between mb-2 text-sm">
            <span className="text-amber-200">{data.progressToNextRank.currentRank}</span>
            <span className="text-muted-foreground">{data.progressToNextRank.progress}%</span>
            {data.progressToNextRank.nextRank && (
              <span className="text-amber-300">{data.progressToNextRank.nextRank}</span>
            )}
          </div>
          <div className="h-3 bg-background/50 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${data.progressToNextRank.progress}%` }}
              transition={{ duration: 0.8 }}
              className="h-full bg-gradient-to-r from-amber-500 to-orange-500"
            />
          </div>
        </div>
      )}

      {/* التوصيات الذكية */}
      <div className="bg-gradient-to-l from-emerald-500/15 to-transparent border border-emerald-500/30 rounded-2xl p-6">
        <h3 className="font-bold text-emerald-100 mb-3 flex items-center gap-2">
          <Lightbulb className="w-5 h-5" />
          توصيات ذكية لك
        </h3>
        <div className="space-y-2">
          {data.recommendations?.map((rec: string, i: number) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              className="flex items-start gap-3 p-3 bg-background/40 rounded-lg"
            >
              <span className="text-emerald-300">•</span>
              <span className="text-sm text-emerald-100">{rec}</span>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* تطور النقاط عبر الجلسات */}
        <div className="bg-card/60 backdrop-blur border border-amber-500/20 rounded-2xl p-6">
          <h3 className="font-bold text-amber-100 mb-4">تطور النقاط عبر الجلسات</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={data.xpBySession}>
              <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.32 0.025 70)" />
              <XAxis dataKey="sessionId" stroke="oklch(0.72 0.018 75)" />
              <YAxis stroke="oklch(0.72 0.018 75)" />
              <Tooltip
                contentStyle={{
                  background: "oklch(0.20 0.022 75)",
                  border: "1px solid oklch(0.78 0.16 75 / 0.3)",
                  color: "oklch(0.96 0.012 80)",
                }}
              />
              <Line
                type="monotone"
                dataKey="cumulative"
                stroke="oklch(0.78 0.16 75)"
                strokeWidth={2}
                name="تراكمي"
              />
              <Line
                type="monotone"
                dataKey="xp"
                stroke="oklch(0.65 0.14 160)"
                strokeWidth={2}
                name="للجلسة"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* توزيع مصادر النقاط */}
        <div className="bg-card/60 backdrop-blur border border-amber-500/20 rounded-2xl p-6">
          <h3 className="font-bold text-amber-100 mb-4">توزيع مصادر النقاط</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={sourceData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={80}
                label={(entry: any) => entry.name}
              >
                {sourceData.map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  background: "oklch(0.20 0.022 75)",
                  border: "1px solid oklch(0.78 0.16 75 / 0.3)",
                  color: "oklch(0.96 0.012 80)",
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* أداء البوابات */}
      <div className="bg-card/60 backdrop-blur border border-amber-500/20 rounded-2xl p-6">
        <h3 className="font-bold text-amber-100 mb-4">أداء البوابات</h3>
        <div className="space-y-3">
          {data.gatePerformance?.map((g: any, i: number) => (
            <div key={i} className="flex items-center gap-3 p-3 bg-background/40 rounded-lg">
              <div className="text-2xl">{g.campIcon}</div>
              <div className="flex-1">
                <div className="font-bold text-amber-100 text-sm">{g.campName}</div>
                <div className="text-xs text-muted-foreground">
                  محاولات: {g.attemptsCount}/3 · أفضل نتيجة: {g.bestScore}%
                </div>
              </div>
              <div className="text-left">
                {g.passed ? (
                  <span className="text-emerald-300 text-sm font-bold">✅ مجتاز</span>
                ) : g.attemptsCount > 0 ? (
                  <span className="text-rose-300 text-sm font-bold">⚠️ لم يجتز</span>
                ) : (
                  <span className="text-muted-foreground text-sm">— لم يحاول</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* نقاط الضعف */}
      {data.weaknesses && data.weaknesses.length > 0 && (
        <div className="bg-rose-500/10 border border-rose-500/30 rounded-2xl p-6">
          <h3 className="font-bold text-rose-100 mb-3">⚠️ نقاط تحتاج تحسين</h3>
          <div className="flex flex-wrap gap-2">
            {data.weaknesses.map((w: string) => (
              <span key={w} className="px-3 py-1 bg-rose-500/15 text-rose-200 rounded-full text-xs font-bold">
                {w === "attendance" ? "📅 الحضور" :
                 w === "sessionTask" ? "🎯 مهمة الجلسة" :
                 w === "projectOutput" ? "📚 مخرج المشروع" :
                 w === "homework" ? "✍️ التكليف المنزلي" : w}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  color,
  subValue,
}: {
  icon: React.ReactNode;
  label: string;
  value: number | string;
  color: string;
  subValue?: string;
}) {
  return (
    <div className="bg-card/60 backdrop-blur border border-amber-500/20 rounded-xl p-4">
      <div className={`inline-flex p-2 rounded-lg bg-amber-500/10 ${color} mb-2`}>
        {icon}
      </div>
      <div className="text-2xl font-black text-amber-100">{value}</div>
      <div className="text-xs text-muted-foreground">
        {label} {subValue && <span className="opacity-60">({subValue})</span>}
      </div>
    </div>
  );
}
