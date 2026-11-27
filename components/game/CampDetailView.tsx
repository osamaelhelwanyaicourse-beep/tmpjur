"use client";

import { useGame } from "@/lib/store";
import { motion } from "framer-motion";
import {
  ChevronRight,
  Lock,
  CheckCircle2,
  DoorOpen,
  AlertTriangle,
  Trophy,
  Loader2,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { GateChallenges } from "./GateChallenges";
import { SurpriseCardModal } from "./SurpriseCardModal";

export function CampDetailView() {
  const {
    user,
    selectedCampId,
    campProgressMap,
    sessionsMap,
    gatesByCamp,
    staticData,
    setView,
    selectSession,
    refreshAfterAction,
  } = useGame();

  const [gateDialog, setGateDialog] = useState(false);

  if (!user || !selectedCampId) return null;

  const camp = staticData.camps.find((c) => c.id === selectedCampId);
  if (!camp) return null;

  const progress = campProgressMap[selectedCampId];
  const status = progress?.status || "locked";
  const isLocked = status === "locked";
  const isCurrent = selectedCampId === user.currentCampId;

  const campSessions = camp.sessions.map((sid) => ({
    sid,
    info: staticData.sessions.find((s) => s.id === sid)!,
    score: sessionsMap[sid],
  }));

  const earnedXP = campSessions.reduce((s, x) => s + (x.score?.totalXP ?? 0), 0);
  const percent = camp.maxXP > 0 ? Math.round((earnedXP / camp.maxXP) * 100) : 0;

  const canAttemptGate =
    isCurrent &&
    !progress?.gatePassed &&
    earnedXP >= camp.minXP * 0.7; // 70% من الحد الأدنى

  const gateAttempts = gatesByCamp[selectedCampId] || [];

  return (
    <div className="space-y-6">
      {/* رأس المعسكر */}
      <div className="flex items-center gap-3 mb-2">
        <button
          onClick={() => setView("camp-map")}
          className="p-2 rounded-lg bg-card/60 border border-amber-500/20 hover:border-amber-500/50 text-amber-200"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
        <div className="text-xs text-muted-foreground">خريطة الجبل</div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`rounded-3xl border-2 p-6 ${
          isLocked
            ? "border-amber-500/10 bg-background/30"
            : "border-amber-500/30 bg-gradient-to-l from-amber-500/10 to-transparent"
        }`}
      >
        <div className="flex items-start gap-4">
          <div className="text-5xl">{camp.icon}</div>
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-1 flex-wrap">
              <h1 className="text-2xl font-black text-amber-100">{camp.name}</h1>
              {isCurrent && (
                <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500 text-white font-bold">
                  معسكرك الحالي
                </span>
              )}
              {progress?.gatePassed && (
                <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold">
                  ✅ مجتاز
                </span>
              )}
              {isLocked && (
                <span className="text-xs px-2 py-0.5 rounded-full bg-background/50 text-muted-foreground font-bold flex items-center gap-1">
                  <Lock className="w-3 h-3" /> مقفل
                </span>
              )}
            </div>
            <div className="text-sm text-muted-foreground">{camp.subtitle}</div>
            <div className="text-xs text-muted-foreground mt-1">
              الجلسات: {camp.sessions.join("، ")} · أقصى نقاط: {camp.maxXP} XP
            </div>
          </div>
        </div>

        {/* شريط تقدم المعسكر */}
        {!isLocked && (
          <div className="mt-6">
            <div className="flex justify-between text-xs text-muted-foreground mb-1">
              <span>تقدم المعسكر</span>
              <span>
                {earnedXP} / {camp.maxXP} XP ({percent}%)
              </span>
            </div>
            <div className="h-2 bg-background/50 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${percent}%` }}
                transition={{ duration: 0.6 }}
                className="h-full bg-gradient-to-r from-amber-500 to-orange-500"
              />
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              الحد الأدنى لفتح البوابة: {camp.minXP} XP (70%)
            </div>
          </div>
        )}
      </motion.div>

      {/* الجلسات */}
      <div className="bg-card/60 backdrop-blur border border-amber-500/20 rounded-2xl p-6">
        <h2 className="font-bold text-amber-100 mb-4">جلسات المعسكر</h2>
        {isLocked ? (
          <div className="text-center py-8 text-muted-foreground">
            <Lock className="w-10 h-10 mx-auto mb-3 opacity-40" />
            يجب اجتياز البوابة السابقة لفتح هذا المعسكر
          </div>
        ) : (
          <div className="space-y-3">
            {campSessions.map(({ sid, info, score }) => (
              <button
                key={sid}
                onClick={() => selectSession(sid)}
                disabled={isLocked}
                className="w-full text-right bg-background/40 rounded-xl p-4 hover:bg-amber-500/5 transition-colors border border-transparent hover:border-amber-500/30"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <div className="font-bold text-amber-100 text-sm">
                        {info.title}
                      </div>
                      {score && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300">
                          ✓ مكتملة
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5 truncate">
                      {info.topic}
                    </div>
                  </div>
                  <div className="text-left">
                    <div className="text-xs text-muted-foreground">نقاطك</div>
                    <div className="font-bold text-amber-300">
                      {score?.totalXP ?? 0} / 150
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-muted-foreground" />
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* اختبر معرفتك — تحديات البوابة */}
      {!isLocked && !progress?.gatePassed && (
        <GateChallenges campId={camp.id} />
      )}

      {/* البوابة */}
      <div className="bg-card/60 backdrop-blur border border-amber-500/20 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-amber-100 flex items-center gap-2">
            <DoorOpen className="w-5 h-5" />
            {camp.gateName}
          </h2>
          {progress?.gatePassed && (
            <span className="text-emerald-300 text-sm font-bold flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" />
              اجتزت ({progress.gateAttempts === 1 ? "أول محاولة" : `${progress.gateAttempts} محاولات`})
            </span>
          )}
        </div>

        <div className="bg-background/40 rounded-xl p-4 mb-4">
          <div className="text-xs text-muted-foreground mb-1">🎯 التحدي</div>
          <div className="text-sm text-amber-100">{camp.gateChallenge}</div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
          <GateStat label="مخرج المشروع" value={camp.projectOutput} />
          <GateStat label="درجة الاجتياز" value={`${camp.gatePassScore}%`} />
          <GateStat label="محاولاتك" value={`${progress?.gateAttempts || 0} / 3`} />
          <GateStat
            label="نقاطك الحالية"
            value={`${earnedXP} / ${camp.maxXP}`}
          />
        </div>

        {/* المحاولات السابقة */}
        {gateAttempts.length > 0 && (
          <div className="bg-background/40 rounded-xl p-4 mb-4">
            <div className="text-xs text-muted-foreground mb-2">سجل المحاولات</div>
            <div className="space-y-2">
              {gateAttempts.map((a: any) => (
                <div
                  key={a.id}
                  className={`flex items-center justify-between p-2 rounded-lg text-sm ${
                    a.passed
                      ? "bg-emerald-500/10 text-emerald-200"
                      : "bg-rose-500/10 text-rose-200"
                  }`}
                >
                  <div className="font-bold">المحاولة {a.attemptNumber}</div>
                  <div className="flex items-center gap-3">
                    <span>الدرجة: {a.score}%</span>
                    <span className="font-bold">
                      {a.passed ? "✅ اجتياز" : "❌ تعثر"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* زر المحاولة */}
        {progress?.gatePassed ? (
          <div className="text-center py-4 bg-emerald-500/10 rounded-xl text-emerald-200">
            <Trophy className="w-8 h-8 mx-auto mb-2" />
            <div className="font-bold">اجتزت بوابة {camp.name}</div>
            {selectedCampId < 6 && (
              <button
                onClick={() => setView("camp-map")}
                className="mt-3 px-4 py-2 bg-emerald-500/20 border border-emerald-500/40 rounded-lg text-sm hover:bg-emerald-500/30"
              >
                انتقل إلى المعسكر التالي ←
              </button>
            )}
          </div>
        ) : isLocked ? (
          <div className="text-center py-4 bg-background/40 rounded-xl text-muted-foreground text-sm">
            <AlertTriangle className="w-6 h-6 mx-auto mb-2 opacity-50" />
            أكمل المعسكر السابق أولاً
          </div>
        ) : !isCurrent ? (
          <div className="text-center py-4 bg-background/40 rounded-xl text-muted-foreground text-sm">
            هذا ليس معسرك الحالي
          </div>
        ) : canAttemptGate ? (
          <button
            onClick={() => setGateDialog(true)}
            className="w-full py-3 bg-gradient-to-r from-amber-500 to-orange-600 text-white font-bold rounded-xl hover:scale-[1.01] transition-transform glow-gold flex items-center justify-center gap-2"
          >
            <DoorOpen className="w-5 h-5" />
            محاولة اجتياز البوابة
          </button>
        ) : (
          <div className="text-center py-4 bg-background/40 rounded-xl text-muted-foreground text-sm">
            <AlertTriangle className="w-6 h-6 mx-auto mb-2 opacity-50" />
            تحتاج إلى {camp.minXP} XP على الأقل (لديك {earnedXP}) لفتح البوابة
          </div>
        )}

        {/* تنبيه قواعد المحاولات */}
        {!progress?.gatePassed && !isLocked && (
          <div className="mt-3 text-xs text-muted-foreground bg-background/40 rounded-lg p-3">
            📌 المحاولة الأولى: نقاط كاملة. الثانية: حد أقصى 85%. الثالثة
            (التعزيز): بلا نقاط. الجوكر لا يُستخدم في البوابات.
          </div>
        )}
      </div>

      {/* حوار محاولة البوابة */}
      {gateDialog && (
        <GateChallengeDialog
          camp={camp}
          attemptNumber={(progress?.gateAttempts || 0) + 1}
          onClose={() => setGateDialog(false)}
          onSuccess={async () => {
            setGateDialog(false);
            await refreshAfterAction();
            toast.success("تم تسجيل المحاولة");
          }}
        />
      )}
    </div>
  );
}

function GateStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-background/40 rounded-lg p-3">
      <div className="text-[10px] text-muted-foreground">{label}</div>
      <div className="text-xs font-bold text-amber-100 mt-1">{value}</div>
    </div>
  );
}

function GateChallengeDialog({
  camp,
  attemptNumber,
  onClose,
  onSuccess,
}: {
  camp: any;
  attemptNumber: number;
  onClose: () => void;
  onSuccess: () => Promise<void>;
}) {
  const [score, setScore] = useState(75);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [surpriseCard, setSurpriseCard] = useState<any>(null);

  async function submit() {
    setLoading(true);
    try {
      const res = await fetch("/api/game/gate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ campId: camp.id, score }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "خطأ");
        return;
      }
      setResult(data);
      if (data.passed) {
        toast.success(`🎉 اجتزت ${camp.gateName}! +${data.xpReward} XP`);
        if (data.badge) {
          toast.success(`🏅 حصلت على ${data.badge.name}`);
        }
        if (data.nextCampUnlocked) {
          toast.success("🚀 تم فتح المعسكر التالي");
        }
        if (data.surpriseCard) {
          setSurpriseCard(data.surpriseCard);
        }
      } else {
        toast.error(`لم تجتز هذه المرة. حاول مجددًا بعد المراجعة.`);
      }
      await onSuccess();
    } catch (e) {
      toast.error("خطأ في الاتصال");
    } finally {
      setLoading(false);
    }
  }

  // عرض بطاقة المفاجأة أولًا
  if (surpriseCard) {
    return (
      <SurpriseCardModal
        card={surpriseCard}
        onClose={() => {
          setSurpriseCard(null);
          onClose();
        }}
      />
    );
  }

  return (
    <div
      className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-card border-2 border-amber-500/40 rounded-3xl p-6 max-w-md w-full glow-gold"
      >
        {result && result.passed ? (
          // عرض نجاح
          <div className="text-center">
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 200 }}
              className="text-7xl mb-3"
            >
              🏆
            </motion.div>
            <h3 className="text-2xl font-black text-emerald-300 mb-2">
              اجتياز ناجح!
            </h3>
            <p className="text-sm text-amber-100 mb-4">
              عبرت {camp.name} بحصولك على {result.attempt.score}%
            </p>
            {result.badge && (
              <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-3 mb-4">
                <div className="text-3xl mb-1">{result.badge.icon}</div>
                <div className="font-bold text-amber-200">{result.badge.name}</div>
                <div className="text-xs text-muted-foreground">
                  +{result.badge.points} XP
                </div>
              </div>
            )}
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="bg-background/40 rounded-lg p-3">
                <div className="text-xs text-muted-foreground">نقاط البوابة</div>
                <div className="text-lg font-bold text-amber-300">
                  +{result.xpReward}
                </div>
              </div>
              <div className="bg-background/40 rounded-lg p-3">
                <div className="text-xs text-muted-foreground">إجمالي XP</div>
                <div className="text-lg font-bold text-emerald-300">
                  +{result.xpReward + (result.badge?.points || 0)}
                </div>
              </div>
            </div>
            {result.nextCampUnlocked && (
              <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-lg p-3 mb-4 text-emerald-200 text-sm">
                🚀 تم فتح المعسكر التالي!
              </div>
            )}
            <button
              onClick={onClose}
              className="w-full py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold rounded-lg hover:scale-[1.02] transition-transform"
            >
              متابعة الرحلة ←
            </button>
          </div>
        ) : result ? (
          // عرض تعثر
          <div className="text-center">
            <div className="text-7xl mb-3">💪</div>
            <h3 className="text-2xl font-black text-rose-300 mb-2">لا بأس!</h3>
            <p className="text-sm text-amber-100 mb-4">
              البوابات صُممت لتُتقن لا لتُسقط. لديك محاولات أخرى.
            </p>
            <div className="bg-background/40 rounded-lg p-3 mb-4">
              <div className="text-xs text-muted-foreground">درجتك</div>
              <div className="text-2xl font-bold text-rose-300">
                {result.attempt.score}%
              </div>
              <div className="text-xs text-muted-foreground mt-1">
                تحتاج {camp.gatePassScore}% للاجتياز
              </div>
            </div>
            <div className="text-xs text-muted-foreground bg-background/40 rounded-lg p-3 mb-4">
              💡 راجع تحديات المعسكر، المحاضرة، ودفتر المدرب. استخدم الجوكر لإعادة المحاولة (لا في البوابات).
            </div>
            <button
              onClick={onClose}
              className="w-full py-2.5 bg-gradient-to-r from-rose-500 to-orange-600 text-white font-bold rounded-lg hover:scale-[1.02] transition-transform"
            >
              سأحاول مجددًا
            </button>
          </div>
        ) : (
          // النموذج الافتراضي
          <>
            <div className="text-center mb-4">
              <div className="text-5xl mb-3">{camp.icon}</div>
              <h3 className="text-xl font-black text-amber-100">{camp.gateName}</h3>
              <p className="text-xs text-muted-foreground mt-1">
                المحاولة {attemptNumber} من 3
              </p>
            </div>

            <div className="bg-background/40 rounded-xl p-4 mb-4 text-sm text-amber-100">
              {camp.gateChallenge}
            </div>

            <div className="mb-4">
              <label className="text-xs text-muted-foreground block mb-2">
                درجة الأقران/اللجنة (0-100)
              </label>
              <input
                type="range"
                min={0}
                max={100}
                value={score}
                onChange={(e) => setScore(Number(e.target.value))}
                className="w-full accent-amber-500"
              />
              <div className="text-center text-2xl font-black text-amber-300 mt-2">
                {score}%
              </div>
              <div className="text-center text-xs text-muted-foreground mt-1">
                {score >= camp.gatePassScore
                  ? "✅ اجتياز" : "❌ لم يجتز (تحتاج 70%)"}
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={onClose}
                className="flex-1 py-2.5 bg-background/60 border border-amber-500/20 rounded-lg text-amber-100 text-sm hover:bg-background"
              >
                إلغاء
              </button>
              <button
                onClick={submit}
                disabled={loading}
                className="flex-1 py-2.5 bg-gradient-to-r from-amber-500 to-orange-600 text-white font-bold rounded-lg hover:scale-[1.02] transition-transform disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  "تسليم المحاولة"
                )}
              </button>
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
}
