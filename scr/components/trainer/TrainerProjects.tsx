"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { useGame } from "@/lib/store";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  FolderCheck,
  Loader2,
  Check,
  X,
  RefreshCw,
  Filter,
  Search,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge as UiBadge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CAMPS, getCamp } from "@/lib/game-config";

interface TraineeCampProgress {
  id: string;
  campId: number;
  status: string;
  gatePassed: boolean;
  gateAttempts: number;
  gateScore: number;
  projectAccepted: boolean;
  projectFeedback?: string | null;
  xpEarned: number;
}
interface TraineeRow {
  id: string;
  realName: string;
  playName: string;
  email: string;
  team?: { id: string; name: string; icon: string; color: string } | null;
  currentCampId: number;
  totalXP: number;
  campProgress: TraineeCampProgress[];
}

interface PendingRow {
  trainee: TraineeRow;
  camp: TraineeCampProgress;
}

export function TrainerProjects() {
  const [trainees, setTrainees] = useState<TraineeRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [campFilter, setCampFilter] = useState<string>("all");
  const [feedbackMap, setFeedbackMap] = useState<Record<string, string>>({});
  const [submittingKey, setSubmittingKey] = useState<string | null>(null);

  const loadTrainees = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/trainer/trainees");
      const data = await res.json();
      setTrainees(data.trainees || []);
    } catch (e) {
      console.error(e);
      toast.error("تعذّر تحميل المتدربين");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTrainees();
  }, [loadTrainees]);

  // المتدربون بانتظار اعتماد المشروع: أي معسكر به projectAccepted=false
  const pendingRows = useMemo<PendingRow[]>(() => {
    const rows: PendingRow[] = [];
    for (const t of trainees) {
      for (const c of t.campProgress || []) {
        if (!c.projectAccepted) {
          rows.push({ trainee: t, camp: c });
        }
      }
    }
    return rows;
  }, [trainees]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return pendingRows.filter(({ trainee, camp }) => {
      const matchesSearch =
        !q ||
        trainee.realName.toLowerCase().includes(q) ||
        trainee.playName.toLowerCase().includes(q);
      const matchesCamp =
        campFilter === "all" || String(camp.campId) === campFilter;
      return matchesSearch && matchesCamp;
    });
  }, [pendingRows, search, campFilter]);

  const rowKey = (traineeId: string, campId: number) =>
    `${traineeId}-${campId}`;

  const setFeedback = (key: string, value: string) => {
    setFeedbackMap((prev) => ({ ...prev, [key]: value }));
  };

  const submit = async (
    trainee: TraineeRow,
    camp: TraineeCampProgress,
    accepted: boolean
  ) => {
    const key = rowKey(trainee.id, camp.campId);
    setSubmittingKey(key);
    try {
      const res = await fetch("/api/trainer/project", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: trainee.id,
          campId: camp.campId,
          accepted,
          feedback: feedbackMap[key] || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "خطأ");
      toast.success(accepted ? "تم اعتماد المشروع" : "تم رفض المشروع");
      setFeedbackMap((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
      loadTrainees();
    } catch (e: any) {
      toast.error(e?.message || "تعذّر اعتماد المشروع");
    } finally {
      setSubmittingKey(null);
    }
  };

  return (
    <div className="space-y-6" dir="rtl">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between flex-wrap gap-2"
      >
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-amber-100">
            اعتماد المشاريع
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            مخرجات المعسكرات بانتظار قرارك
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={loadTrainees}
          disabled={loading}
          className="border-amber-500/30 text-amber-200 hover:bg-amber-500/10"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          تحديث
        </Button>
      </motion.div>

      {/* إحصائية */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard
          label="بانتظار الاعتماد"
          value={pendingRows.length}
          color="from-amber-500/20 to-amber-600/10 border-amber-500/30"
          iconColor="text-amber-300"
        />
        <StatCard
          label="في معسكر القاعدة"
          value={pendingRows.filter((r) => r.camp.campId === 1).length}
          color="from-amber-500/15 to-orange-600/10 border-amber-500/30"
          iconColor="text-amber-300"
        />
        <StatCard
          label="في المعسكر الرقمي"
          value={pendingRows.filter((r) => r.camp.campId === 5).length}
          color="from-cyan-500/15 to-emerald-600/10 border-cyan-500/30"
          iconColor="text-cyan-300"
        />
        <StatCard
          label="في القمة"
          value={pendingRows.filter((r) => r.camp.campId === 6).length}
          color="from-emerald-500/15 to-teal-600/10 border-emerald-500/30"
          iconColor="text-emerald-300"
        />
      </div>

      {/* الفلاتر */}
      <Card className="bg-card/70 border-amber-500/20">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="ابحث عن متدرب..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pr-9 bg-background/40 border-amber-500/20 text-amber-100"
              />
            </div>
            <Select value={campFilter} onValueChange={setCampFilter}>
              <SelectTrigger className="w-full sm:w-56 bg-background/40 border-amber-500/20 text-amber-100">
                <Filter className="w-4 h-4 text-amber-400" />
                <SelectValue placeholder="كل المعسكرات" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">كل المعسكرات</SelectItem>
                {CAMPS.map((c) => (
                  <SelectItem key={c.id} value={String(c.id)}>
                    {c.icon} {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* قائمة المشاريع */}
      <div className="space-y-3">
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-32 rounded-xl bg-background/40 animate-pulse border border-amber-500/10"
            />
          ))
        ) : filtered.length === 0 ? (
          <Card className="bg-card/70 border-emerald-500/20">
            <CardContent className="py-10 text-center">
              <Check className="w-10 h-10 text-emerald-400 mx-auto mb-2" />
              <div className="text-amber-100 font-semibold">
                لا توجد مخرجات بانتظار الاعتماد
              </div>
              <div className="text-sm text-muted-foreground mt-1">
                جميع المتدربين إما لم يصلوا لمرحلة المخرج أو تم اعتماد مخرجاتهم
              </div>
            </CardContent>
          </Card>
        ) : (
          filtered.map(({ trainee, camp }) => {
            const campInfo = getCamp(camp.campId);
            const key = rowKey(trainee.id, camp.campId);
            const isSubmitting = submittingKey === key;
            return (
              <motion.div
                key={key}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Card className="bg-card/70 border-amber-500/20">
                  <CardContent className="p-4 space-y-3">
                    {/* رأس البطاقة */}
                    <div className="flex items-start justify-between gap-3 flex-wrap">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-amber-500/20 to-amber-600/10 border border-amber-500/30 flex items-center justify-center text-lg shrink-0">
                          {campInfo?.icon || "📦"}
                        </div>
                        <div className="min-w-0">
                          <div className="font-bold text-amber-100 truncate">
                            {trainee.realName}
                          </div>
                          <div className="text-xs text-muted-foreground truncate">
                            {trainee.playName}
                            {trainee.team
                              ? ` · ${trainee.team.icon} ${trainee.team.name}`
                              : ""}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <UiBadge variant="outline" className="border-amber-500/40 text-amber-300">
                          {campInfo?.name || `معسكر ${camp.campId}`}
                        </UiBadge>
                        {camp.status === "gate_pending" && (
                          <UiBadge className="bg-amber-500/20 text-amber-300 border-amber-500/40">
                            بانتظار البوابة
                          </UiBadge>
                        )}
                        {camp.gatePassed && (
                          <UiBadge className="bg-emerald-500/20 text-emerald-300 border-emerald-500/40">
                            اجتاز البوابة
                          </UiBadge>
                        )}
                        <UiBadge variant="outline" className="border-rose-500/40 text-rose-300">
                          {trainee.totalXP || 0} XP
                        </UiBadge>
                      </div>
                    </div>

                    {/* المخرج المطلوب */}
                    <div className="p-2.5 rounded-lg bg-background/40 border border-amber-500/10">
                      <div className="text-[11px] text-muted-foreground mb-0.5">
                        المخرج المطلوب
                      </div>
                      <div className="text-sm text-amber-100">
                        {campInfo?.projectOutput || "غير محدد"}
                      </div>
                    </div>

                    {/* تفاصيل البوابة */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                      <div className="p-2 rounded bg-background/40 border border-amber-500/10">
                        <div className="text-muted-foreground">حالة المعسكر</div>
                        <div className="text-amber-100 font-semibold">
                          {camp.status}
                        </div>
                      </div>
                      <div className="p-2 rounded bg-background/40 border border-amber-500/10">
                        <div className="text-muted-foreground">محاولات البوابة</div>
                        <div className="text-amber-100 font-semibold">
                          {camp.gateAttempts || 0}
                        </div>
                      </div>
                      <div className="p-2 rounded bg-background/40 border border-amber-500/10">
                        <div className="text-muted-foreground">نقاط البوابة</div>
                        <div className="text-amber-100 font-semibold">
                          {camp.gateScore || 0}%
                        </div>
                      </div>
                    </div>

                    {/* ملاحظات سابقة */}
                    {camp.projectFeedback && (
                      <div className="p-2.5 rounded-lg bg-amber-500/5 border border-amber-500/20">
                        <div className="text-[11px] text-amber-300 mb-0.5">
                          ملاحظات سابقة
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {camp.projectFeedback}
                        </div>
                      </div>
                    )}

                    {/* ملاحظات جديدة */}
                    <div>
                      <Textarea
                        value={feedbackMap[key] || ""}
                        onChange={(e) => setFeedback(key, e.target.value)}
                        placeholder="اكتب ملاحظاتك للمتدرب (اختياري)..."
                        className="bg-background/40 border-amber-500/20 text-amber-100 min-h-20"
                        disabled={isSubmitting}
                      />
                    </div>

                    {/* أزرار القرار */}
                    <div className="flex items-center justify-end gap-2 pt-1 border-t border-amber-500/10">
                      <Button
                        variant="outline"
                        className="border-rose-500/40 text-rose-300 hover:bg-rose-500/10"
                        disabled={isSubmitting}
                        onClick={() => submit(trainee, camp, false)}
                      >
                        {isSubmitting ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <X className="w-4 h-4" />
                        )}
                        رفض
                      </Button>
                      <Button
                        className="bg-emerald-600 hover:bg-emerald-700 text-white"
                        disabled={isSubmitting}
                        onClick={() => submit(trainee, camp, true)}
                      >
                        {isSubmitting ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Check className="w-4 h-4" />
                        )}
                        اعتماد
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  color,
  iconColor,
}: {
  label: string;
  value: number;
  color: string;
  iconColor: string;
}) {
  return (
    <Card className={`bg-gradient-to-br ${color} backdrop-blur border`}>
      <CardContent className="py-4">
        <div className={`text-2xl font-black ${iconColor}`}>{value}</div>
        <div className="text-xs text-muted-foreground mt-1">{label}</div>
      </CardContent>
    </Card>
  );
}
