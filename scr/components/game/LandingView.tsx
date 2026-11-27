"use client";

import { useGame } from "@/lib/store";
import { motion } from "framer-motion";
import { Mountain, Compass, Trophy, Users, ArrowLeft } from "lucide-react";

export function LandingView() {
  const { setView, trainee } = useGame();

  return (
    <div className="min-h-screen mountain-bg flex flex-col items-center justify-center px-6 py-12 relative overflow-hidden">
      {/* خلفية الجبل */}
      <div className="absolute inset-0 pointer-events-none opacity-30">
        <MountainSVG />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="relative z-10 max-w-4xl mx-auto text-center"
      >
        {/* الشعار */}
        <div className="mb-8 inline-flex items-center justify-center w-24 h-24 rounded-full bg-gradient-to-br from-amber-500 to-orange-700 glow-gold">
          <Mountain className="w-12 h-12 text-white" />
        </div>

        <h1 className="text-5xl md:text-7xl font-black mb-4 shine-text">
          قمة المدرب
        </h1>
        <p className="text-xl md:text-2xl text-amber-200/80 mb-3 font-bold">
          رحلة المُتدرب من السفح إلى القمة
        </p>
        <p className="text-base md:text-lg text-muted-foreground mb-10 max-w-2xl mx-auto">
          لعبة استراتيجية لبرنامج «رحلة المدرب» TOT. ستة معسكرات، ست بوابات،
          وقمة واحدة هي معرض الحقائب. هل تصل إلى رتبة «مدرب أسطورة»؟
        </p>

        {/* بطاقات الميزات */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-12">
          <FeatureCard
            icon={<Mountain className="w-6 h-6" />}
            title="ستة معسكرات"
            desc="كل مستوى له بوابته وتحدياته"
          />
          <FeatureCard
            icon={<Compass className="w-6 h-6" />}
            title="نقاط الخبرة"
            desc="حتى 3,300 نقطة خبرة"
          />
          <FeatureCard
            icon={<Trophy className="w-6 h-6" />}
            title="سبع رتب"
            desc="من متسلق جديد إلى مدرب أسطورة"
          />
          <FeatureCard
            icon={<Users className="w-6 h-6" />}
            title="القبائل"
            desc="تنافس وتعاون مع فريقك"
          />
        </div>

        {/* أزرار */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={() => setView("register")}
            className="px-10 py-4 bg-gradient-to-r from-amber-500 to-orange-600 text-white font-bold rounded-xl shadow-lg hover:scale-105 transition-transform text-lg glow-gold"
          >
            ابدأ التسلق الآن
          </button>
          <button
            onClick={() => setView("login")}
            className="px-10 py-4 bg-card border-2 border-amber-500/40 text-amber-100 font-bold rounded-xl hover:bg-amber-500/10 transition-colors text-lg"
          >
            لديّ حساب بالفعل
          </button>
        </div>

        {trainee && (
          <button
            onClick={() => setView("dashboard")}
            className="mt-6 inline-flex items-center gap-2 text-amber-300 hover:text-amber-200 transition-colors"
          >
            متابعة كـ {trainee.playName} <ArrowLeft className="w-4 h-4" />
          </button>
        )}

        {/* إحصائيات سريعة */}
        <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
          <Stat label="معسكر" value="6" />
          <Stat label="جلسة" value="14" />
          <Stat label="شارة" value="24" />
          <Stat label="نقطة قصوى" value="3,300" />
        </div>
      </motion.div>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  desc,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
}) {
  return (
    <div className="bg-card/60 backdrop-blur border border-amber-500/20 rounded-2xl p-5 text-center">
      <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-amber-500/15 text-amber-400 mb-3">
        {icon}
      </div>
      <div className="font-bold text-amber-100 mb-1">{title}</div>
      <div className="text-xs text-muted-foreground">{desc}</div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-card/40 backdrop-blur border border-amber-500/10 rounded-lg p-3">
      <div className="text-2xl font-black text-amber-400">{value}</div>
      <div className="text-xs text-muted-foreground mt-1">{label}</div>
    </div>
  );
}

function MountainSVG() {
  return (
    <svg
      viewBox="0 0 1200 800"
      className="w-full h-full"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id="mtn1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="oklch(0.35 0.04 80)" />
          <stop offset="100%" stopColor="oklch(0.18 0.022 75)" />
        </linearGradient>
        <linearGradient id="mtn2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="oklch(0.42 0.05 85)" />
          <stop offset="100%" stopColor="oklch(0.22 0.025 75)" />
        </linearGradient>
        <linearGradient id="mtn3" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="oklch(0.85 0.10 90)" />
          <stop offset="50%" stopColor="oklch(0.55 0.10 80)" />
          <stop offset="100%" stopColor="oklch(0.30 0.04 80)" />
        </linearGradient>
      </defs>
      {/* جبل بعيد */}
      <path d="M 0 500 L 200 250 L 400 450 L 600 200 L 800 400 L 1000 280 L 1200 500 L 1200 800 L 0 800 Z" fill="url(#mtn1)" opacity="0.5" />
      {/* جبل وسط */}
      <path d="M 100 600 L 350 350 L 600 550 L 850 400 L 1100 600 L 1100 800 L 100 800 Z" fill="url(#mtn2)" opacity="0.7" />
      {/* جبل أمامي - القمة */}
      <path d="M 200 700 L 500 200 L 600 280 L 700 200 L 1000 700 Z" fill="url(#mtn3)" opacity="0.9" />
      {/* ثلج القمة */}
      <path d="M 480 240 L 500 200 L 530 250 L 600 280 L 590 300 L 530 260 L 510 290 L 480 240 Z" fill="oklch(0.95 0.02 90)" opacity="0.8" />
      <path d="M 670 240 L 700 200 L 720 250 L 690 270 L 670 240 Z" fill="oklch(0.95 0.02 90)" opacity="0.8" />
    </svg>
  );
}
