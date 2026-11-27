"use client";

import { useGame } from "@/lib/store";
import { motion } from "framer-motion";
import { CheckCircle2, Lock, AlertCircle, PlayCircle } from "lucide-react";

export function CampMapView() {
  const { user, campProgressMap, sessionsMap, staticData, selectCamp } =
    useGame();
  if (!user) return null;

  const camps = [...staticData.camps].reverse(); // من القمة للسفح (للعرض من الأعلى للأسفل)

  function getCampXP(campId: number): { earned: number; max: number } {
    const camp = staticData.camps.find((c) => c.id === campId);
    if (!camp) return { earned: 0, max: 0 };
    const earned = camp.sessions.reduce((sum, sid) => {
      const s = sessionsMap[sid];
      return sum + (s?.totalXP ?? 0);
    }, 0);
    return { earned, max: camp.maxXP };
  }

  return (
    <div className="space-y-6">
      {/* العنوان */}
      <div className="text-center">
        <h1 className="text-3xl font-black text-amber-100 mb-1">
          🏔️ خريطة الجبل
        </h1>
        <p className="text-sm text-muted-foreground">
          ستة معسكرات تفصلك عن القمة. كل معسكر له بوابته ومخرجاته.
        </p>
      </div>

      {/* الجبل المرئي */}
      <div className="relative bg-gradient-to-b from-background/40 to-card/80 backdrop-blur rounded-3xl border border-amber-500/20 p-6 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none opacity-20">
          <MountainSilhouette />
        </div>

        {/* مسار المعسكرات */}
        <div className="relative z-10 flex flex-col-reverse gap-4">
          {staticData.camps.map((camp, idx) => {
            const progress = campProgressMap[camp.id];
            const status = progress?.status || "locked";
            const gatePassed = progress?.gatePassed;
            const { earned, max } = getCampXP(camp.id);
            const percent = max > 0 ? Math.round((earned / max) * 100) : 0;
            const isCurrent = camp.id === user.currentCampId;

            // إزاحة أفقية لتمثيل المنعطفات على الجبل
            const offsets = [0, 60, -60, 60, -60, 0];
            const offset = offsets[idx] || 0;

            return (
              <div
                key={camp.id}
                className="relative"
                style={{ marginRight: `${offset}px` }}
              >
                <CampNode
                  camp={camp}
                  status={status}
                  gatePassed={gatePassed}
                  gateAttempts={progress?.gateAttempts}
                  earnedXP={earned}
                  maxXP={max}
                  percent={percent}
                  isCurrent={isCurrent}
                  onClick={() => selectCamp(camp.id)}
                />
                {idx < staticData.camps.length - 1 && (
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-full h-4 w-0.5 bg-amber-500/30" />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* قاعدة فتح المستوى التالي */}
      <div className="bg-card/60 backdrop-blur border border-amber-500/20 rounded-2xl p-6">
        <h3 className="font-bold text-amber-100 mb-3">قواعد فتح المستوى التالي</h3>
        <div className="grid md:grid-cols-3 gap-4 text-sm">
          <div className="bg-background/40 rounded-lg p-4">
            <div className="text-amber-300 font-bold mb-1">① النقاط</div>
            <div className="text-muted-foreground">
              جمع 70% على الأقل من نقاط جلسات المعسكر
            </div>
          </div>
          <div className="bg-background/40 rounded-lg p-4">
            <div className="text-amber-300 font-bold mb-1">② البوابة</div>
            <div className="text-muted-foreground">
              اجتياز البوابة بنسبة 70% فأكثر
            </div>
          </div>
          <div className="bg-background/40 rounded-lg p-4">
            <div className="text-amber-300 font-bold mb-1">③ المشروع</div>
            <div className="text-muted-foreground">قبول مخرج المشروع</div>
          </div>
        </div>
        <div className="mt-4 text-xs text-muted-foreground bg-background/40 rounded-lg p-3">
          📌 لكل بوابة محاولتان (المحاولة الثانية بحد أقصى 85%). مسار التعزيز بعد
          محاولتين: جلسة توجيه 20 دقيقة + محاولة ثالثة بلا نقاط. لا يُقصى أحد.
        </div>
      </div>

      {/* أنواع الإشعارات المختلفة */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <InfoCard
          color="emerald"
          title="الحالة الحالية"
          desc={`المعسكر ${user.currentCampId} من 6`}
        />
        <InfoCard
          color="amber"
          title="محاولات الجوكر المتبقية"
          desc={`${user.jokersRemaining} جوكر`}
        />
        <InfoCard
          color="rose"
          title="تنبيه"
          desc="الجوكر لا يُستخدم في البوابات"
        />
      </div>
    </div>
  );
}

function CampNode({
  camp,
  status,
  gatePassed,
  gateAttempts,
  earnedXP,
  maxXP,
  percent,
  isCurrent,
  onClick,
}: any) {
  const isLocked = status === "locked";
  const isCompleted = status === "completed" || gatePassed;

  return (
    <motion.button
      whileHover={!isLocked ? { scale: 1.01 } : {}}
      whileTap={!isLocked ? { scale: 0.99 } : {}}
      onClick={onClick}
      disabled={isLocked}
      className={`w-full text-right rounded-2xl border-2 p-4 transition-all ${
        isLocked
          ? "border-amber-500/10 bg-background/30 opacity-60 cursor-not-allowed"
          : isCurrent
          ? "border-amber-500 glow-gold bg-gradient-to-l from-amber-500/15 to-transparent"
          : isCompleted
          ? "border-emerald-500/40 bg-emerald-500/5"
          : "border-amber-500/30 bg-card/60 hover:border-amber-500/60"
      }`}
    >
      <div className="flex items-center gap-4">
        {/* أيقونة الحالة */}
        <div
          className={`flex-shrink-0 w-14 h-14 rounded-full flex items-center justify-center text-2xl ${
            isLocked
              ? "bg-background/50 text-muted-foreground"
              : isCompleted
              ? "bg-emerald-500/20 text-emerald-300"
              : "bg-amber-500/20 text-amber-300"
          }`}
        >
          {isLocked ? (
            <Lock className="w-5 h-5" />
          ) : isCompleted ? (
            <CheckCircle2 className="w-6 h-6" />
          ) : isCurrent ? (
            <PlayCircle className="w-6 h-6" />
          ) : (
            camp.icon
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <span className="text-xl">{camp.icon}</span>
            <div className="font-bold text-amber-100 text-sm truncate">
              {camp.name}
            </div>
            {isCurrent && (
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500 text-white font-bold">
                الحالي
              </span>
            )}
            {isCompleted && (
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold">
                مجتاز
              </span>
            )}
          </div>
          <div className="text-xs text-muted-foreground mb-2">
            {camp.subtitle} · الجلسات: {camp.sessions.join("، ")}
          </div>
          {/* شريط التقدم */}
          {!isLocked && (
            <div className="flex items-center gap-2">
              <div className="flex-1 h-1.5 bg-background/50 rounded-full overflow-hidden">
                <div
                  className={`h-full ${
                    isCompleted
                      ? "bg-emerald-500"
                      : "bg-gradient-to-r from-amber-500 to-orange-500"
                  }`}
                  style={{ width: `${Math.max(percent, gatePassed ? 100 : 5)}%` }}
                />
              </div>
              <span className="text-[10px] text-muted-foreground whitespace-nowrap">
                {earnedXP} / {maxXP} XP
              </span>
            </div>
          )}
        </div>

        {/* البوابة */}
        <div className="flex-shrink-0 text-left">
          <div className="text-[10px] text-muted-foreground">البوابة</div>
          <div className="font-bold text-xs text-amber-300">{camp.gateName}</div>
          {gateAttempts > 0 && !gatePassed && (
            <div className="text-[10px] text-rose-400 mt-1">
              محاولات: {gateAttempts}/3
            </div>
          )}
          {gatePassed && (
            <div className="text-[10px] text-emerald-400 mt-1">
              ✅ {gateAttempts === 1 ? "من أول محاولة" : `بعد ${gateAttempts} محاولات`}
            </div>
          )}
        </div>
      </div>
    </motion.button>
  );
}

function InfoCard({
  color,
  title,
  desc,
}: {
  color: string;
  title: string;
  desc: string;
}) {
  const colors: any = {
    emerald: "border-emerald-500/30 bg-emerald-500/5 text-emerald-200",
    amber: "border-amber-500/30 bg-amber-500/5 text-amber-200",
    rose: "border-rose-500/30 bg-rose-500/5 text-rose-200",
  };
  return (
    <div className={`rounded-xl border p-4 ${colors[color]}`}>
      <div className="font-bold text-sm mb-1">{title}</div>
      <div className="text-xs opacity-80">{desc}</div>
    </div>
  );
}

function MountainSilhouette() {
  return (
    <svg
      viewBox="0 0 800 600"
      className="w-full h-full"
      preserveAspectRatio="xMidYMid slice"
    >
      <path
        d="M 100 600 L 350 100 L 450 200 L 550 80 L 700 600 Z"
        fill="oklch(0.30 0.04 80)"
        opacity="0.5"
      />
      <path
        d="M 50 600 L 250 250 L 400 350 L 600 200 L 750 600 Z"
        fill="oklch(0.25 0.03 80)"
        opacity="0.4"
      />
    </svg>
  );
}
