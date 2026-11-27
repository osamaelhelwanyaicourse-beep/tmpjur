"use client";

import { useEffect, useState } from "react";
import { useGame } from "@/lib/store";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Loader2, Send, Star } from "lucide-react";
import { CAMPS, PEER_REVIEW_TYPES } from "@/lib/game-config";

export function PeerReviewView() {
  const { user } = useGame();
  const [trainees, setTrainees] = useState<any[]>([]);
  const [reviewsReceived, setReviewsReceived] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // النموذج
  const [revieweeId, setRevieweeId] = useState("");
  const [campId, setCampId] = useState(1);
  const [reviewType, setReviewType] = useState("sbi");
  const [situation, setSituation] = useState("");
  const [behavior, setBehavior] = useState("");
  const [impact, setImpact] = useState("");
  const [score, setScore] = useState(75);
  const [comments, setComments] = useState("");

  useEffect(() => {
    // جلب قائمة المتدربين الآخرين من leaderboard
    fetch("/api/game/leaderboard")
      .then((r) => r.json())
      .then((d) => {
        const all = d.weekly?.all || [];
        setTrainees(all.filter((t: any) => t.id !== user?.id));
      })
      .finally(() => setLoading(false));

    // جلب مراجعاتي المستلمة
    fetch("/api/game/peer-review")
      .then((r) => r.json())
      .then((d) => setReviewsReceived(d.reviews || []));
  }, [user?.id]);

  if (!user) return null;

  async function submit() {
    if (!revieweeId) {
      toast.error("اختر متدربًا لمراجعته");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/game/peer-review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          revieweeId,
          campId,
          reviewType,
          situation,
          behavior,
          impact,
          score,
          comments,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "خطأ");
        return;
      }
      toast.success("✓ تم إرسال المراجعة");
      setSituation("");
      setBehavior("");
      setImpact("");
      setComments("");
      setScore(75);
      // تحديث المراجعات المستلمة
      const r = await fetch("/api/game/peer-review");
      const d = await r.json();
      setReviewsReceived(d.reviews || []);
    } catch {
      toast.error("خطأ");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-black text-amber-100 mb-1">
          💬 مراجعة الأقران
        </h1>
        <p className="text-sm text-muted-foreground">
          قدّم تغذية راجعة بمنهج SBI وزملائك سيقدّمون لك
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* نموذج المراجعة */}
        <div className="bg-card/60 backdrop-blur border border-amber-500/20 rounded-2xl p-6">
          <h2 className="font-bold text-amber-100 mb-4">تقديم مراجعة جديدة</h2>
          <div className="space-y-4">
            {/* اختيار المتدرب */}
            <div>
              <label className="block text-xs text-amber-200/80 mb-1.5">المتدرب المُراجَع</label>
              <select
                value={revieweeId}
                onChange={(e) => setRevieweeId(e.target.value)}
                className="w-full bg-background/50 border border-amber-500/20 rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-amber-500/50"
              >
                <option value="">اختر متدربًا...</option>
                {trainees.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.playName} ({t.realName})
                  </option>
                ))}
              </select>
            </div>

            {/* نوع المراجعة */}
            <div>
              <label className="block text-xs text-amber-200/80 mb-1.5">نوع المراجعة</label>
              <div className="grid grid-cols-2 gap-2">
                {PEER_REVIEW_TYPES.map((t) => (
                  <button
                    key={t.code}
                    onClick={() => setReviewType(t.code)}
                    className={`p-2 rounded-lg border-2 text-xs transition-all ${
                      reviewType === t.code
                        ? "bg-amber-500/15 border-amber-500/40 text-amber-200"
                        : "bg-background/40 border-amber-500/10 text-muted-foreground"
                    }`}
                  >
                    <div className="text-lg mb-1">{t.icon}</div>
                    <div className="font-bold">{t.name}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* المعسكر */}
            <div>
              <label className="block text-xs text-amber-200/80 mb-1.5">المعسكر</label>
              <select
                value={campId}
                onChange={(e) => setCampId(Number(e.target.value))}
                className="w-full bg-background/50 border border-amber-500/20 rounded-lg px-3 py-2 text-sm text-foreground"
              >
                {CAMPS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.icon} {c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* SBI */}
            {reviewType === "sbi" && (
              <>
                <div>
                  <label className="block text-xs text-amber-200/80 mb-1.5">الموقف (Situation)</label>
                  <textarea
                    value={situation}
                    onChange={(e) => setSituation(e.target.value)}
                    rows={2}
                    placeholder="صف الموقف الذي رأيته..."
                    className="w-full bg-background/50 border border-amber-500/20 rounded-lg px-3 py-2 text-sm text-foreground resize-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-amber-200/80 mb-1.5">السلوك (Behavior)</label>
                  <textarea
                    value={behavior}
                    onChange={(e) => setBehavior(e.target.value)}
                    rows={2}
                    placeholder="صف السلوك الذي لاحظته..."
                    className="w-full bg-background/50 border border-amber-500/20 rounded-lg px-3 py-2 text-sm text-foreground resize-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-amber-200/80 mb-1.5">الأثر (Impact)</label>
                  <textarea
                    value={impact}
                    onChange={(e) => setImpact(e.target.value)}
                    rows={2}
                    placeholder="ما أثر هذا السلوك؟"
                    className="w-full bg-background/50 border border-amber-500/20 rounded-lg px-3 py-2 text-sm text-foreground resize-none"
                  />
                </div>
              </>
            )}

            {/* درجة */}
            <div>
              <label className="block text-xs text-amber-200/80 mb-1.5">التقييم العام: {score}%</label>
              <input
                type="range"
                min={0}
                max={100}
                value={score}
                onChange={(e) => setScore(Number(e.target.value))}
                className="w-full accent-amber-500"
              />
            </div>

            {/* ملاحظات */}
            <div>
              <label className="block text-xs text-amber-200/80 mb-1.5">ملاحظات إضافية</label>
              <textarea
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                rows={2}
                placeholder="أي ملاحظات إضافية..."
                className="w-full bg-background/50 border border-amber-500/20 rounded-lg px-3 py-2 text-sm text-foreground resize-none"
              />
            </div>

            <button
              onClick={submit}
              disabled={submitting || !revieweeId}
              className="w-full py-2.5 bg-gradient-to-r from-amber-500 to-orange-600 text-white font-bold rounded-lg hover:scale-[1.02] transition-transform disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  إرسال المراجعة
                </>
              )}
            </button>
          </div>
        </div>

        {/* المراجعات المستلمة */}
        <div className="bg-card/60 backdrop-blur border border-amber-500/20 rounded-2xl p-6">
          <h2 className="font-bold text-amber-100 mb-4">
            المراجعات التي تلقيتها ({reviewsReceived.length})
          </h2>
          {reviewsReceived.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground text-sm">
              <Star className="w-10 h-10 mx-auto mb-3 opacity-40" />
              لم تتلقَّ مراجعات بعد
            </div>
          ) : (
            <div className="space-y-3 max-h-[500px] overflow-y-auto custom-scroll">
              {reviewsReceived.map((r: any) => (
                <motion.div
                  key={r.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-background/40 rounded-lg p-3"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="font-bold text-amber-100 text-sm">
                      من {r.reviewer?.playName}
                    </div>
                    <div className="text-xs px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300">
                      {r.score}%
                    </div>
                  </div>
                  <div className="text-xs text-muted-foreground mb-2">
                    {PEER_REVIEW_TYPES.find((t) => t.code === r.reviewType)?.name}
                  </div>
                  {r.situation && (
                    <div className="text-xs text-amber-100 mb-1">
                      <span className="font-bold">الموقف:</span> {r.situation}
                    </div>
                  )}
                  {r.behavior && (
                    <div className="text-xs text-amber-100 mb-1">
                      <span className="font-bold">السلوك:</span> {r.behavior}
                    </div>
                  )}
                  {r.impact && (
                    <div className="text-xs text-amber-100 mb-1">
                      <span className="font-bold">الأثر:</span> {r.impact}
                    </div>
                  )}
                  {r.comments && (
                    <div className="text-xs text-muted-foreground mt-2 italic">
                      {r.comments}
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
