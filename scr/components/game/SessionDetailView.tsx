"use client";

import { useGame } from "@/lib/store";
import { motion } from "framer-motion";
import {
  ChevronRight,
  CheckCircle2,
  Loader2,
  Save,
  BookOpen,
} from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { SESSION_XP_SOURCES } from "@/lib/game-config";

export function SessionDetailView() {
  const {
    user,
    selectedSessionId,
    sessionsMap,
    staticData,
    setView,
    refreshAfterAction,
    selectCamp,
    journalMap,
  } = useGame();

  const sessionInfo = selectedSessionId
    ? staticData.sessions.find((s) => s.id === selectedSessionId)
    : undefined;

  const existing = selectedSessionId ? sessionsMap[selectedSessionId] : undefined;

  const [scores, setScores] = useState({
    attendance: existing?.attendance ?? 0,
    sessionTask: existing?.sessionTask ?? 0,
    projectOutput: existing?.projectOutput ?? 0,
    homework: existing?.homework ?? 0,
    journal: existing?.journal ?? 0,
    shadowFeedback: existing?.shadowFeedback ?? 0,
  });
  const [loading, setLoading] = useState(false);
  const [journalText, setJournalText] = useState(
    selectedSessionId ? journalMap[selectedSessionId]?.content || "" : ""
  );
  const [journalSaved, setJournalSaved] = useState(
    selectedSessionId ? !!journalMap[selectedSessionId] : false
  );

  if (!user || !selectedSessionId || !sessionInfo) return null;

  const camp = staticData.camps.find((c) => c.id === sessionInfo.campId)!;

  const total = Object.values(scores).reduce((a, b) => a + b, 0);

  async function submitScores() {
    setLoading(true);
    try {
      const res = await fetch("/api/game/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId: selectedSessionId, ...scores }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "خطأ");
        return;
      }
      toast.success(`✓ تم حفظ نقاط الجلسة (+${data.score.totalXP} XP)`);
      if (data.streakBonus > 0) {
        toast.success(`⚡ +${data.streakBonus} نقطة سلسلة الالتزام!`);
      }
      if (data.rankUp) {
        toast.success(`🎉 ترقية! وصلت إلى رتبة ${data.rankUp.name} ${data.rankUp.icon}`);
      }
      await refreshAfterAction();
    } catch (e) {
      toast.error("خطأ في الاتصال");
    } finally {
      setLoading(false);
    }
  }

  async function saveJournal() {
    if (journalText.trim().length < 3) {
      toast.error("أدخل 3 أحرف على الأقل");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/game/journal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId: selectedSessionId, content: journalText }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "خطأ");
        return;
      }
      toast.success("✓ تم حفظ تأمل دفتر المدرب");
      if (data.badgeAwarded) {
        toast.success(`🏅 حصلت على شارة ${data.badgeAwarded.name}!`);
      }
      setJournalSaved(true);
      await refreshAfterAction();
    } catch (e) {
      toast.error("خطأ");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* التنقل */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => selectCamp(sessionInfo.campId)}
          className="p-2 rounded-lg bg-card/60 border border-amber-500/20 hover:border-amber-500/50 text-amber-200"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
        <div className="text-xs text-muted-foreground">
          {camp.name} ← {sessionInfo.title}
        </div>
      </div>

      {/* رأس الجلسة */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-l from-amber-500/15 to-transparent border border-amber-500/30 rounded-2xl p-6"
      >
        <div className="flex items-start gap-4">
          <div className="text-4xl">{camp.icon}</div>
          <div className="flex-1">
            <h1 className="text-xl font-black text-amber-100">
              {sessionInfo.title}
            </h1>
            <div className="text-sm text-muted-foreground mt-1">
              {sessionInfo.topic}
            </div>
            <div className="text-xs text-muted-foreground mt-2">
              {camp.name} · الجلسة {selectedSessionId} من 14
            </div>
          </div>
          <div className="text-left">
            <div className="text-xs text-muted-foreground">نقاطك</div>
            <div className="text-2xl font-black text-amber-300">
              {existing?.totalXP ?? 0}
              <span className="text-sm text-muted-foreground">/150</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* مصادر النقاط */}
      <div className="bg-card/60 backdrop-blur border border-amber-500/20 rounded-2xl p-6">
        <h2 className="font-bold text-amber-100 mb-4">مصادر نقاط الجلسة</h2>
        <div className="space-y-4">
          {SESSION_XP_SOURCES.map((src) => (
            <div key={src.key}>
              <div className="flex items-center justify-between mb-2">
                <div>
                  <div className="text-sm font-bold text-amber-100">
                    {src.label}
                  </div>
                  <div className="text-xs text-muted-foreground">{src.note}</div>
                </div>
                <div className="text-sm font-bold text-amber-300">
                  {(scores as any)[src.key]} / {src.max}
                </div>
              </div>
              <input
                type="range"
                min={0}
                max={src.max}
                value={(scores as any)[src.key]}
                onChange={(e) =>
                  setScores({
                    ...scores,
                    [src.key]: Number(e.target.value),
                  })
                }
                className="w-full accent-amber-500"
              />
            </div>
          ))}
        </div>

        {/* الإجمالي */}
        <div className="mt-6 flex items-center justify-between bg-background/40 rounded-xl p-4">
          <div className="text-sm text-muted-foreground">إجمالي نقاط الجلسة</div>
          <div className="text-3xl font-black text-amber-300">
            {total}
            <span className="text-base text-muted-foreground">/150</span>
          </div>
        </div>

        <button
          onClick={submitScores}
          disabled={loading}
          className="w-full mt-4 py-3 bg-gradient-to-r from-amber-500 to-orange-600 text-white font-bold rounded-xl hover:scale-[1.01] transition-transform disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {loading ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <>
              <Save className="w-5 h-5" />
              حفظ نقاط الجلسة
            </>
          )}
        </button>
      </div>

      {/* دفتر المدرب (التأمل) */}
      <div className="bg-card/60 backdrop-blur border border-amber-500/20 rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-3">
          <BookOpen className="w-5 h-5 text-amber-300" />
          <h2 className="font-bold text-amber-100">دفتر المدرب</h2>
          {journalSaved && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" /> محفوظ
            </span>
          )}
        </div>
        <div className="text-xs text-muted-foreground mb-3">
          اكتب تأملًا من 3 أسطر على الأقل. كل 14 تأمل تمنحك شارة «المتأمل» 📓 (+25 XP).
        </div>
        <textarea
          value={journalText}
          onChange={(e) => setJournalText(e.target.value)}
          rows={4}
          placeholder="ماذا تعلمت؟ ما الذي ستحاول تطبيقه؟ ما الذي أربكك؟"
          className="w-full bg-background/50 border border-amber-500/20 rounded-lg px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-amber-500/50 resize-none"
        />
        <button
          onClick={saveJournal}
          disabled={loading}
          className="mt-3 px-4 py-2 bg-amber-500/20 border border-amber-500/40 text-amber-200 rounded-lg text-sm hover:bg-amber-500/30 disabled:opacity-50 flex items-center gap-2"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          حفظ التأمل
        </button>
      </div>
    </div>
  );
}
