"use client";

import { useGame } from "@/lib/store";
import { motion } from "framer-motion";
import { Notebook, Save, Loader2, CheckCircle2 } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { SESSIONS } from "@/lib/game-config";

export function JournalView() {
  const { user, journalMap, staticData, refreshAfterAction } = useGame();
  const [selectedSession, setSelectedSession] = useState<number | null>(null);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (selectedSession !== null) {
      setContent(journalMap[selectedSession]?.content || "");
    }
  }, [selectedSession, journalMap]);

  if (!user) return null;

  async function save() {
    if (!selectedSession) return;
    if (content.trim().length < 3) {
      toast.error("أدخل 3 أحرف على الأقل");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/game/journal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: selectedSession,
          content,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "خطأ");
        return;
      }
      toast.success("✓ تم حفظ التأمل");
      if (data.badgeAwarded) {
        toast.success(`🏅 حصلت على شارة ${data.badgeAwarded.name}!`);
      }
      await refreshAfterAction();
    } catch (e) {
      toast.error("خطأ");
    } finally {
      setLoading(false);
    }
  }

  const completedCount = Object.keys(journalMap).length;
  const totalCount = 14;
  const percent = Math.round((completedCount / totalCount) * 100);

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-black text-amber-100 flex items-center justify-center gap-2">
          <Notebook className="w-7 h-7" />
          دفتر المدرب
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          سجّل تأملاتك في كل جلسة. شارة «المتأمل» تُمنح لمن يكمل الـ14 تأملًا (+25 XP).
        </p>
      </div>

      {/* تقدم دفتر المدرب */}
      <div className="bg-card/60 backdrop-blur border border-amber-500/20 rounded-2xl p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-amber-200 font-bold">
            تقدم الدفتر
          </span>
          <span className="text-sm text-muted-foreground">
            {completedCount} / {totalCount} تأمل ({percent}%)
          </span>
        </div>
        <div className="h-3 bg-background/50 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${percent}%` }}
            transition={{ duration: 0.8 }}
            className="h-full bg-gradient-to-r from-violet-500 to-purple-500"
          />
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* قائمة الجلسات */}
        <div className="md:col-span-1">
          <div className="bg-card/60 backdrop-blur border border-amber-500/20 rounded-2xl p-4">
            <div className="text-sm font-bold text-amber-100 mb-3">
              اختر الجلسة
            </div>
            <div className="space-y-1 max-h-96 overflow-y-auto custom-scroll">
              {SESSIONS.map((s) => {
                const done = !!journalMap[s.id];
                return (
                  <button
                    key={s.id}
                    onClick={() => setSelectedSession(s.id)}
                    className={`w-full text-right p-2 rounded-lg text-sm transition-colors flex items-center gap-2 ${
                      selectedSession === s.id
                        ? "bg-amber-500/15 border border-amber-500/40"
                        : "hover:bg-amber-500/5"
                    }`}
                  >
                    <span
                      className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${
                        done
                          ? "bg-emerald-500/20 text-emerald-300"
                          : "bg-background/50 text-muted-foreground"
                      }`}
                    >
                      {done ? "✓" : s.id}
                    </span>
                    <span className="text-xs text-amber-100 truncate">
                      الجلسة {s.id}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* منطقة الكتابة */}
        <div className="md:col-span-2">
          <div className="bg-card/60 backdrop-blur border border-amber-500/20 rounded-2xl p-6">
            {selectedSession ? (
              <>
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <div className="font-bold text-amber-100">
                      تأمل الجلسة {selectedSession}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {SESSIONS.find((s) => s.id === selectedSession)?.title}
                    </div>
                  </div>
                  {journalMap[selectedSession] && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> محفوظ
                    </span>
                  )}
                </div>

                <div className="text-xs text-muted-foreground bg-background/40 rounded-lg p-3 mb-3">
                  💡 اكتب 3 أسطر على الأقل. ماذا تعلمت؟ ما الذي ستحاول تطبيقه؟
                  ما الذي أربكك؟
                </div>

                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  rows={10}
                  placeholder="اكتب تأملك هنا..."
                  className="w-full bg-background/50 border border-amber-500/20 rounded-lg px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-amber-500/50 resize-none"
                />

                <div className="flex items-center justify-between mt-3">
                  <div className="text-xs text-muted-foreground">
                    {content.trim().split(/\s+/).filter(Boolean).length} كلمة
                  </div>
                  <button
                    onClick={save}
                    disabled={loading}
                    className="px-5 py-2 bg-gradient-to-r from-amber-500 to-orange-600 text-white font-bold rounded-lg hover:scale-[1.02] transition-transform disabled:opacity-50 flex items-center gap-2"
                  >
                    {loading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Save className="w-4 h-4" />
                    )}
                    حفظ التأمل
                  </button>
                </div>
              </>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                <Notebook className="w-10 h-10 mx-auto mb-3 opacity-40" />
                اختر جلسة من اليمين لبدء الكتابة
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
