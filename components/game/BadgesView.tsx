"use client";

import { useGame } from "@/lib/store";
import { motion } from "framer-motion";
import { useState } from "react";
import { Award, Lock } from "lucide-react";

export function BadgesView() {
  const { user, badges, staticData } = useGame();
  if (!user) return null;

  const earnedCodes = new Set(badges.map((b: any) => b.code));

  const groups = [
    {
      type: "progress" as const,
      title: "شارات التقدم",
      desc: "شارة لكل معسكر عند اجتياز بوابته",
      color: "amber",
    },
    {
      type: "skill" as const,
      title: "شارات المهارة",
      desc: "شارات برنامج رحلة المدرب",
      color: "emerald",
    },
    {
      type: "behavior" as const,
      title: "شارات السلوك",
      desc: "تحفّز العادات الجيدة",
      color: "cyan",
    },
    {
      type: "secret" as const,
      title: "شارات سرية",
      desc: "لا يُعلن عنها مسبقًا — عنصر المفاجأة",
      color: "rose",
    },
  ];

  const earnedCount = badges.length;
  const totalCount = staticData.badges.length;
  const earnedXP = badges.reduce(
    (s: number, b: any) => s + (b.points || 0),
    0
  );

  return (
    <div className="space-y-6">
      {/* العنوان */}
      <div className="text-center">
        <h1 className="text-3xl font-black text-amber-100 mb-1">
          🏅 مجموعة الشارات
        </h1>
        <p className="text-sm text-muted-foreground">
          {earnedCount} من {totalCount} شارة — {earnedXP} XP مكتسبة من الشارات
        </p>
      </div>

      {/* شريط التقدم */}
      <div className="bg-card/60 backdrop-blur border border-amber-500/20 rounded-2xl p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-amber-200 font-bold">
            تقدم الشارات
          </span>
          <span className="text-sm text-muted-foreground">
            {Math.round((earnedCount / totalCount) * 100)}%
          </span>
        </div>
        <div className="h-3 bg-background/50 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{
              width: `${(earnedCount / totalCount) * 100}%`,
            }}
            transition={{ duration: 0.8 }}
            className="h-full bg-gradient-to-r from-amber-500 via-yellow-500 to-emerald-500"
          />
        </div>
      </div>

      {/* مجموعات الشارات */}
      {groups.map((group) => {
        const groupBadges = staticData.badges.filter(
          (b) => b.type === group.type
        );
        const earnedInGroup = groupBadges.filter((b) =>
          earnedCodes.has(b.code)
        ).length;

        return (
          <div
            key={group.type}
            className="bg-card/60 backdrop-blur border border-amber-500/20 rounded-2xl p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-bold text-amber-100">{group.title}</h2>
                <div className="text-xs text-muted-foreground">{group.desc}</div>
              </div>
              <div className="text-sm font-bold text-amber-300">
                {earnedInGroup} / {groupBadges.length}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {groupBadges.map((badge) => {
                const earned = earnedCodes.has(badge.code);
                return (
                  <BadgeCard key={badge.code} badge={badge} earned={earned} />
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function BadgeCard({ badge, earned }: { badge: any; earned: boolean }) {
  const [showDesc, setShowDesc] = useState(false);
  return (
    <motion.div
      whileHover={{ scale: 1.04 }}
      onHoverStart={() => setShowDesc(true)}
      onHoverEnd={() => setShowDesc(false)}
      className={`relative rounded-xl p-4 text-center cursor-help transition-all ${
        earned
          ? "bg-gradient-to-br from-amber-500/15 to-yellow-600/5 border-2 border-amber-500/40"
          : "bg-background/40 border-2 border-amber-500/10 opacity-60"
      }`}
    >
      <div
        className={`text-4xl mb-2 ${earned ? "" : "grayscale opacity-40"}`}
      >
        {earned ? badge.icon : "🔒"}
      </div>
      <div className="text-xs font-bold text-amber-100 mb-1">{badge.name}</div>
      <div className="text-[10px] text-amber-400">+{badge.points} XP</div>

      {showDesc && (
        <motion.div
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute z-10 top-full mt-2 left-0 right-0 bg-popover border border-amber-500/30 rounded-lg p-3 text-xs text-amber-100 shadow-xl"
        >
          {badge.description}
        </motion.div>
      )}

      {earned && (
        <div className="absolute -top-2 -right-2 w-6 h-6 bg-emerald-500 rounded-full flex items-center justify-center">
          <Award className="w-3 h-3 text-white" />
        </div>
      )}
    </motion.div>
  );
}
