"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { Brain, Check, X, Loader2, ChevronLeft, ChevronRight } from "lucide-react";

export function GateChallenges({ campId }: { campId: number }) {
  const [challenges, setChallenges] = useState<any[]>([]);
  const [submissions, setSubmissions] = useState<Record<string, any>>({});
  const [current, setCurrent] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<string>("");

  useEffect(() => {
    fetch(`/api/game/gate-challenges?campId=${campId}`)
      .then((r) => r.json())
      .then((d) => {
        setChallenges(d.challenges || []);
        setSubmissions(d.submissionsMap || {});
      })
      .finally(() => setLoading(false));
  }, [campId]);

  if (loading) {
    return (
      <div className="bg-card/60 backdrop-blur border border-amber-500/20 rounded-2xl p-6">
        <div className="text-center py-8 text-muted-foreground">
          <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          جاري تحميل التحديات...
        </div>
      </div>
    );
  }

  if (challenges.length === 0) {
    return null;
  }

  const challenge = challenges[current];
  const options: string[] = challenge.options ? JSON.parse(challenge.options) : [];
  const mySubmission = submissions[challenge.id];
  const isAnswered = !!mySubmission;

  async function submitAnswer() {
    if (!selectedAnswer && !options.length) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/game/gate-challenges", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          challengeId: challenge.id,
          answer: selectedAnswer,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "خطأ");
        return;
      }
      setSubmissions({ ...submissions, [challenge.id]: data.submission });
      if (data.correct) {
        toast.success("✅ إجابة صحيحة! +" + challenge.points + " XP");
      } else {
        toast.error("❌ إجابة غير صحيحة");
      }
    } finally {
      setSubmitting(false);
    }
  }

  const correctCount = Object.values(submissions).filter(
    (s: any) => s.score > 0
  ).length;

  return (
    <div className="bg-card/60 backdrop-blur border border-amber-500/20 rounded-2xl p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-amber-100 flex items-center gap-2">
          <Brain className="w-5 h-5" />
          اختبر معرفتك
        </h3>
        <div className="text-xs text-muted-foreground">
          {correctCount} / {challenges.length} صحيحة
        </div>
      </div>

      <div className="text-xs text-muted-foreground bg-background/40 rounded-lg p-3 mb-4">
        📚 أسئلة استكشافية قبل البوابة — تساعدك على الاستعداد. الإجابات الصحيحة
        تمنحك نقاطًا إضافية وتظهر في تحليلاتك.
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={challenge.id}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
        >
          <div className="mb-4">
            <div className="text-xs text-amber-300 mb-2">
              تحدّي {current + 1} من {challenges.length}
            </div>
            <div className="text-lg font-bold text-amber-100 mb-3">
              {challenge.question}
            </div>
          </div>

          {/* الخيارات */}
          {options.length > 0 ? (
            <div className="space-y-2 mb-4">
              {options.map((opt, i) => {
                const isSelected = selectedAnswer === opt;
                const isCorrect = isAnswered && opt === challenge.correctAnswer;
                const isWrong = isAnswered && isSelected && opt !== challenge.correctAnswer;
                return (
                  <button
                    key={i}
                    onClick={() => !isAnswered && setSelectedAnswer(opt)}
                    disabled={isAnswered}
                    className={`w-full text-right p-3 rounded-lg border-2 transition-all flex items-center gap-3 ${
                      isCorrect
                        ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-200"
                        : isWrong
                        ? "border-rose-500/50 bg-rose-500/10 text-rose-200"
                        : isSelected
                        ? "border-amber-500/50 bg-amber-500/10 text-amber-200"
                        : "border-amber-500/20 bg-background/40 text-amber-100 hover:border-amber-500/40"
                    }`}
                  >
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                      isCorrect
                        ? "bg-emerald-500/30 text-emerald-300"
                        : isWrong
                        ? "bg-rose-500/30 text-rose-300"
                        : "bg-amber-500/20 text-amber-300"
                    }`}>
                      {isCorrect ? <Check className="w-3 h-3" /> : isWrong ? <X className="w-3 h-3" /> : String.fromCharCode(1571 + i)}
                    </div>
                    <span className="text-sm flex-1">{opt}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <textarea
              value={selectedAnswer}
              onChange={(e) => setSelectedAnswer(e.target.value)}
              disabled={isAnswered}
              rows={3}
              placeholder="اكتب إجابتك..."
              className="w-full bg-background/50 border border-amber-500/20 rounded-lg px-3 py-2 text-sm text-foreground resize-none mb-4"
            />
          )}

          {/* التغذية الراجعة */}
          {isAnswered && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`p-3 rounded-lg mb-4 ${
                mySubmission.score > 0
                  ? "bg-emerald-500/10 border border-emerald-500/30 text-emerald-200"
                  : "bg-rose-500/10 border border-rose-500/30 text-rose-200"
              }`}
            >
              <div className="font-bold text-sm mb-1">
                {mySubmission.score > 0 ? "✅ صحيح!" : "❌ غير صحيح"}
              </div>
              <div className="text-xs">{mySubmission.feedback}</div>
            </motion.div>
          )}

          {/* أزرار */}
          <div className="flex gap-2">
            <button
              onClick={() => setCurrent(Math.max(0, current - 1))}
              disabled={current === 0}
              className="p-2 rounded-lg bg-background/50 border border-amber-500/20 text-amber-200 disabled:opacity-30"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            {!isAnswered ? (
              <button
                onClick={submitAnswer}
                disabled={submitting || !selectedAnswer}
                className="flex-1 py-2 bg-gradient-to-r from-amber-500 to-orange-600 text-white font-bold rounded-lg hover:scale-[1.02] transition-transform disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  "تأكيد الإجابة"
                )}
              </button>
            ) : (
              <button
                onClick={() => setSelectedAnswer("")}
                className="flex-1 py-2 bg-background/50 border border-amber-500/20 text-amber-200 rounded-lg"
              >
                تم الإجابة (+{mySubmission.score} XP)
              </button>
            )}

            <button
              onClick={() => setCurrent(Math.min(challenges.length - 1, current + 1))}
              disabled={current === challenges.length - 1}
              className="p-2 rounded-lg bg-background/50 border border-amber-500/20 text-amber-200 disabled:opacity-30"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>

          {/* شريط التقدم */}
          <div className="mt-4 flex gap-1">
            {challenges.map((c, i) => {
              const answered = submissions[c.id];
              const correct = answered?.score > 0;
              const isCurrent = i === current;
              return (
                <button
                  key={c.id}
                  onClick={() => setCurrent(i)}
                  className={`flex-1 h-2 rounded-full transition-all ${
                    isCurrent
                      ? "bg-amber-500"
                      : answered
                      ? correct
                        ? "bg-emerald-500/60"
                        : "bg-rose-500/60"
                      : "bg-background/50"
                  }`}
                />
              );
            })}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
