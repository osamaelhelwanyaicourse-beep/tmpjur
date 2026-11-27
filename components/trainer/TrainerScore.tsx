"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { useGame } from "@/lib/store";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  ClipboardList,
  Search,
  Loader2,
  Save,
  RotateCcw,
  Info,
  Activity,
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
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SESSIONS, SESSION_XP_SOURCES, getCamp, campBySession } from "@/lib/game-config";

interface TraineeMini {
  id: string;
  realName: string;
  playName: string;
  email: string;
  team?: { name: string; icon: string } | null;
  currentCampId: number;
  totalXP: number;
  sessionScores: {
    sessionId: number;
    attendance: number;
    sessionTask: number;
    projectOutput: number;
    homework: number;
    journal: number;
    shadowFeedback: number;
    totalXP: number;
    feedback?: string | null;
  }[];
}

type ScoreState = {
  attendance: number;
  sessionTask: number;
  projectOutput: number;
  homework: number;
  journal: number;
  shadowFeedback: number;
};

const ZERO: ScoreState = {
  attendance: 0,
  sessionTask: 0,
  projectOutput: 0,
  homework: 0,
  journal: 0,
  shadowFeedback: 0,
};

export function TrainerScore() {
  const { selectedTraineeId, selectTrainee } = useGame();
  const [trainees, setTrainees] = useState<TraineeMini[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sessionId, setSessionId] = useState<string>("");
  const [scores, setScores] = useState<ScoreState>(ZERO);
  const [feedback, setFeedback] = useState("");
  const [saving, setSaving] = useState(false);
  const [currentTotal, setCurrentTotal] = useState<number | null>(null);

  const loadTrainees = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/trainer/trainees");
      const data = await res.json();
      setTrainees(
        (data.trainees || []).map((t: any) => ({
          id: t.id,
          realName: t.realName,
          playName: t.playName,
          email: t.email,
          team: t.team,
          currentCampId: t.currentCampId,
          totalXP: t.totalXP,
          sessionScores: t.sessionScores || [],
        }))
      );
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

  const filteredTrainees = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return trainees;
    return trainees.filter(
      (t) =>
        t.realName.toLowerCase().includes(q) ||
        t.playName.toLowerCase().includes(q) ||
        t.email.toLowerCase().includes(q)
    );
  }, [trainees, search]);

  const selectedTrainee = useMemo(
    () => trainees.find((t) => t.id === selectedTraineeId) || null,
    [trainees, selectedTraineeId]
  );

  // عند اختيار جلسة، حمّل النقاط الحالية
  useEffect(() => {
    if (!selectedTrainee || !sessionId) {
      setScores(ZERO);
      setFeedback("");
      setCurrentTotal(null);
      return;
    }
    const existing = selectedTrainee.sessionScores.find(
      (s) => s.sessionId === Number(sessionId)
    );
    if (existing) {
      setScores({
        attendance: existing.attendance,
        sessionTask: existing.sessionTask,
        projectOutput: existing.projectOutput,
        homework: existing.homework,
        journal: existing.journal,
        shadowFeedback: existing.shadowFeedback,
      });
      setFeedback(existing.feedback || "");
      setCurrentTotal(existing.totalXP);
    } else {
      setScores(ZERO);
      setFeedback("");
      setCurrentTotal(null);
    }
  }, [selectedTrainee, sessionId]);

  const totalXP = useMemo(
    () =>
      scores.attendance +
      scores.sessionTask +
      scores.projectOutput +
      scores.homework +
      scores.journal +
      scores.shadowFeedback,
    [scores]
  );

  const sessionInfo = useMemo(
    () => SESSIONS.find((s) => s.id === Number(sessionId)),
    [sessionId]
  );

  const handleSave = async () => {
    if (!selectedTrainee || !sessionId) {
      toast.error("اختر المتدرب والجلسة أولًا");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/trainer/score", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: selectedTrainee.id,
          sessionId: Number(sessionId),
          ...scores,
          feedback: feedback || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "خطأ");
      toast.success(
        `تم حفظ ${data.score.totalXP} XP للجلسة ${sessionId}${
          data.rankUp ? ` · ترقية رتبة: ${data.rankUp.name}` : ""
        }`
      );
      setCurrentTotal(data.score.totalXP);
      // إعادة تحميل المتدربين لتحديث XP
      loadTrainees();
    } catch (e: any) {
      toast.error(e?.message || "تعذّر حفظ النقاط");
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setScores(ZERO);
    setFeedback("");
  };

  return (
    <div className="space-y-6" dir="rtl">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-2xl sm:text-3xl font-black text-amber-100">
          تسجيل نقاط الجلسة
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          اختر المتدرب والجلسة، ثم اسحب المؤشرات لتسجيل النقاط
        </p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* اختيار المتدرب والجلسة */}
        <Card className="bg-card/70 border-amber-500/20 lg:col-span-1">
          <CardHeader className="pb-3">
            <CardTitle className="text-amber-100 text-base flex items-center gap-2">
              <Search className="w-4 h-4 text-amber-400" />
              اختيار المتدرب
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="relative">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="ابحث عن متدرب..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pr-9 bg-background/40 border-amber-500/20 text-amber-100"
              />
            </div>
            <div className="max-h-64 overflow-y-auto custom-scroll space-y-1">
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-12 rounded-lg bg-background/40 animate-pulse"
                  />
                ))
              ) : filteredTrainees.length === 0 ? (
                <div className="text-center text-sm text-muted-foreground py-4">
                  لا يوجد متدربون
                </div>
              ) : (
                filteredTrainees.map((t) => {
                  const active = t.id === selectedTraineeId;
                  return (
                    <button
                      key={t.id}
                      onClick={() => selectTrainee(t.id)}
                      className={`w-full flex items-center justify-between p-2.5 rounded-lg border text-right transition-all ${
                        active
                          ? "bg-amber-500/15 border-amber-500/50"
                          : "bg-background/40 border-amber-500/10 hover:border-amber-500/30"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-amber-100 truncate">
                          {t.realName}
                        </div>
                        <div className="text-[11px] text-muted-foreground truncate">
                          {t.playName}
                          {t.team ? ` · ${t.team.icon} ${t.team.name}` : ""}
                        </div>
                      </div>
                      <Badge
                        variant="outline"
                        className="border-amber-500/40 text-amber-300 shrink-0"
                      >
                        {t.totalXP || 0}
                      </Badge>
                    </button>
                  );
                })
              )}
            </div>
          </CardContent>
        </Card>

        {/* اختيار الجلسة */}
        <Card className="bg-card/70 border-amber-500/20 lg:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-amber-100 text-base flex items-center gap-2">
              <ClipboardList className="w-4 h-4 text-amber-400" />
              الجلسة
            </CardTitle>
            <CardDescription>
              {selectedTrainee
                ? `المتدرب: ${selectedTrainee.realName}`
                : "اختر متدربًا أولًا"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Select
              value={sessionId}
              onValueChange={setSessionId}
              disabled={!selectedTrainee}
            >
              <SelectTrigger className="w-full bg-background/40 border-amber-500/20 text-amber-100">
                <SelectValue placeholder="اختر الجلسة (1-14)" />
              </SelectTrigger>
              <SelectContent>
                {SESSIONS.map((s) => {
                  const c = getCamp(s.campId);
                  return (
                    <SelectItem key={s.id} value={String(s.id)}>
                      {c?.icon} {s.title}
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>

            {sessionInfo && (
              <div className="p-3 rounded-lg bg-background/40 border border-amber-500/10 space-y-1.5">
                <div className="text-sm font-semibold text-amber-100">
                  {sessionInfo.title}
                </div>
                <div className="text-xs text-muted-foreground">
                  {sessionInfo.topic}
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {sessionInfo.objectives?.slice(0, 3).map((o, i) => (
                    <Badge
                      key={i}
                      variant="outline"
                      className="border-amber-500/20 text-amber-200/80 text-[10px]"
                    >
                      {o}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {currentTotal !== null && (
              <div className="flex items-center gap-2 p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30">
                <Info className="w-4 h-4 text-emerald-300 shrink-0" />
                <span className="text-xs text-emerald-200">
                  النقاط المسجّلة حاليًا لهذه الجلسة:{" "}
                  <span className="font-bold">{currentTotal} XP</span>
                </span>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* المؤشرات */}
      <Card className="bg-card/70 border-amber-500/20">
        <CardHeader className="pb-3">
          <CardTitle className="text-amber-100 text-base flex items-center gap-2">
            <Activity className="w-4 h-4 text-amber-400" />
            مصادر النقاط
          </CardTitle>
          <CardDescription>
            اسحب كل مؤشر لتسجيل النقطة. الإجمالي:{" "}
            <span className="font-bold text-amber-200">{totalXP}</span> من 150
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          {SESSION_XP_SOURCES.map((src) => (
            <ScoreSlider
              key={src.key}
              label={src.label}
              note={src.note}
              max={src.max}
              value={scores[src.key as keyof ScoreState]}
              onChange={(v) =>
                setScores((prev) => ({ ...prev, [src.key]: v }))
              }
              disabled={!selectedTrainee || !sessionId}
            />
          ))}

          <div className="pt-2">
            <Label className="text-amber-200 text-xs mb-1.5 block">
              ملاحظات المدرب (اختياري)
            </Label>
            <Textarea
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder="ملاحظات على أداء المتدرب في هذه الجلسة..."
              className="bg-background/40 border-amber-500/20 text-amber-100 min-h-20"
              disabled={!selectedTrainee || !sessionId}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-amber-500/10">
            <div className="text-sm text-muted-foreground">
              الإجمالي:{" "}
              <span className="font-black text-amber-200 text-lg">{totalXP}</span>{" "}
              / 150 XP
              {sessionInfo &&
                (() => {
                  const c = campBySession(Number(sessionId));
                  return c ? (
                    <span className="text-xs text-muted-foreground">
                      {" "}
                      · {c.name}
                    </span>
                  ) : null;
                })()}
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                className="border-amber-500/30 text-amber-200 hover:bg-amber-500/10"
                onClick={handleReset}
                disabled={!selectedTrainee || !sessionId || saving}
              >
                <RotateCcw className="w-4 h-4" />
                تصفير
              </Button>
              <Button
                className="bg-amber-600 hover:bg-amber-700 text-white"
                onClick={handleSave}
                disabled={!selectedTrainee || !sessionId || saving}
              >
                {saving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                حفظ النقاط
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function ScoreSlider({
  label,
  note,
  max,
  value,
  onChange,
  disabled,
}: {
  label: string;
  note: string;
  max: number;
  value: number;
  onChange: (v: number) => void;
  disabled?: boolean;
}) {
  const pct = Math.round((value / max) * 100);
  return (
    <div className={disabled ? "opacity-60" : ""}>
      <div className="flex items-center justify-between mb-1.5">
        <div>
          <div className="text-sm font-semibold text-amber-100">{label}</div>
          <div className="text-[11px] text-muted-foreground">{note}</div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-amber-200">{value}</span>
          <span className="text-xs text-muted-foreground">/ {max}</span>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <Slider
          value={[value]}
          min={0}
          max={max}
          step={1}
          onValueChange={(v) => onChange(v[0] ?? 0)}
          disabled={disabled}
          className="flex-1"
        />
        <div className="w-12 text-left text-xs text-muted-foreground">
          {pct}%
        </div>
      </div>
    </div>
  );
}
