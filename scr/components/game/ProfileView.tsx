"use client";

import { useGame } from "@/lib/store";
import { motion } from "framer-motion";
import { RANKS, CERTIFICATE_TIERS, MOTIVATION_TOOLS } from "@/lib/game-config";
import { Trophy, Award, Mountain, Coins, Flame, IdCard } from "lucide-react";
import { JokerUsage } from "./JokerUsage";

export function ProfileView() {
  const {
    user,
    rank,
    nextRank,
    certificate,
    campProgressMap,
    badges,
    staticData,
    shopPurchases,
    sideTasksCompleted,
    team,
    surpriseCards,
  } = useGame();

  if (!user) return null;

  const completedCamps = Object.values(campProgressMap).filter(
    (c: any) => c.status === "completed"
  ).length;
  const earnedBadgeXP = badges.reduce((s: number, b: any) => s + b.points, 0);
  const sideTaskCount = Object.keys(sideTasksCompleted).length;

  return (
    <div className="space-y-6">
      {/* بطاقة المتسلق */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-br from-amber-500/20 via-card to-card border-2 border-amber-500/30 rounded-3xl p-6 glow-gold"
      >
        <div className="flex items-start justify-between gap-4 mb-6">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-amber-400 to-orange-700 flex items-center justify-center text-4xl font-black text-white">
              {user.playName.charAt(0)}
            </div>
            <div>
              <div className="text-xs text-amber-300/70 mb-1">بطاقة المتسلق</div>
              <h1 className="text-2xl font-black text-amber-100">
                {user.playName}
              </h1>
              <div className="text-sm text-muted-foreground">
                {user.realName}
              </div>
              <div className="flex items-center gap-2 mt-2">
                <span className="text-2xl">{rank?.icon}</span>
                <span className="font-bold text-amber-300">{rank?.name}</span>
              </div>
            </div>
          </div>
          {team && (
            <div className="text-center">
              <div className="text-3xl">{team.icon}</div>
              <div className="text-xs text-muted-foreground">{team.name}</div>
            </div>
          )}
        </div>

        {/* الإحصائيات */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <ProfileStat
            icon={<Mountain className="w-4 h-4" />}
            label="المعسكر"
            value={`${user.currentCampId} / 6`}
          />
          <ProfileStat
            icon={<Flame className="w-4 h-4" />}
            label="نقاط الخبرة"
            value={user.totalXP}
          />
          <ProfileStat
            icon={<Coins className="w-4 h-4" />}
            label="عملات"
            value={user.coins}
          />
          <ProfileStat
            icon={<Award className="w-4 h-4" />}
            label="شارات"
            value={`${badges.length}`}
          />
        </div>

        {/* الجوكر والسلسلة */}
        <div className="flex items-center gap-3 mt-4">
          <div className="flex-1 bg-background/40 rounded-lg p-3">
            <div className="text-xs text-muted-foreground">🃏 جوكر متبقي</div>
            <div className="text-lg font-bold text-amber-300">
              {user.jokersRemaining}
            </div>
          </div>
          <div className="flex-1 bg-background/40 rounded-lg p-3">
            <div className="text-xs text-muted-foreground">⚡ سلسلة الالتزام</div>
            <div className="text-lg font-bold text-orange-300">
              {user.streak} جلسة
            </div>
          </div>
          <div className="flex-1 bg-background/40 rounded-lg p-3">
            <div className="text-xs text-muted-foreground">🏔️ معسكرات</div>
            <div className="text-lg font-bold text-emerald-300">
              {completedCamps} / 6
            </div>
          </div>
        </div>

        {/* بطاقات المفاجآت المملوكة */}
        {surpriseCards && surpriseCards.length > 0 && (
          <div className="mt-4">
            <div className="text-xs text-muted-foreground mb-2">
              🎁 بطاقات المفاجآت ({surpriseCards.length})
            </div>
            <div className="flex flex-wrap gap-2">
              {surpriseCards.slice(0, 6).map((sc: any) => (
                <div
                  key={sc.id}
                  className="flex items-center gap-1 px-2 py-1 bg-amber-500/10 border border-amber-500/20 rounded-lg text-xs"
                  title={sc.card?.description}
                >
                  <span>{sc.card?.icon}</span>
                  <span className="text-amber-100">{sc.card?.name}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* استخدام الجوكر */}
        <div className="mt-4">
          <JokerUsage />
        </div>

        {/* الشهادة */}
        <div className="mt-4 bg-gradient-to-l from-yellow-500/10 to-transparent border border-yellow-500/30 rounded-xl p-4 flex items-center justify-between">
          <div>
            <div className="text-xs text-muted-foreground">مستوى الشهادة المتوقعة</div>
            <div className="font-bold text-yellow-300">
              {certificate?.icon} شهادة {certificate?.name}
            </div>
          </div>
          <Trophy className="w-8 h-8 text-yellow-400" />
        </div>
      </motion.div>

      {/* رحلة الرتب */}
      <div className="bg-card/60 backdrop-blur border border-amber-500/20 rounded-2xl p-6">
        <h2 className="font-bold text-amber-100 mb-4">رحلة الرتب</h2>
        <div className="space-y-3">
          {RANKS.map((r) => {
            const reached = user.totalXP >= r.minXP;
            const isCurrent = rank?.id === r.id;
            return (
              <div
                key={r.id}
                className={`flex items-center gap-3 p-3 rounded-xl ${
                  isCurrent
                    ? "bg-amber-500/15 border border-amber-500/40 glow-gold"
                    : reached
                    ? "bg-emerald-500/5 border border-emerald-500/20"
                    : "bg-background/30 opacity-60"
                }`}
              >
                <div className="text-3xl">{r.icon}</div>
                <div className="flex-1">
                  <div className="font-bold text-amber-100">{r.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {r.reward}
                  </div>
                </div>
                <div className="text-left">
                  <div className="text-sm font-bold text-amber-300">
                    {r.minXP} XP
                  </div>
                  {reached && (
                    <div className="text-[10px] text-emerald-300">✓ مكتملة</div>
                  )}
                  {isCurrent && (
                    <div className="text-[10px] text-amber-300">← أنت هنا</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* مستويات الشهادات */}
      <div className="bg-card/60 backdrop-blur border border-amber-500/20 rounded-2xl p-6">
        <h2 className="font-bold text-amber-100 mb-4">مستويات الشهادات</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {CERTIFICATE_TIERS.map((tier) => {
            const reached = user.totalXP >= tier.minXP;
            const isCurrent = certificate?.name === tier.name;
            return (
              <div
                key={tier.name}
                className={`text-center p-4 rounded-xl ${
                  isCurrent
                    ? "bg-gradient-to-br from-yellow-500/15 to-amber-600/5 border-2 border-yellow-500/40"
                    : "bg-background/40 border border-amber-500/10"
                }`}
              >
                <div className="text-4xl mb-2">{tier.icon}</div>
                <div className="font-bold text-amber-100 text-sm">
                  {tier.name}
                </div>
                <div className="text-xs text-muted-foreground">
                  {tier.minXP} XP
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* شروط التخرج */}
      <div className="bg-card/60 backdrop-blur border border-amber-500/20 rounded-2xl p-6">
        <h2 className="font-bold text-amber-100 mb-4">شروط التخرج</h2>
        <div className="space-y-2 text-sm">
          <Requirement
            done={completedCamps === 6}
            label="اجتياز بوابات المستويات الستة"
            value={`${completedCamps} / 6`}
          />
          <Requirement
            done={false}
            label="حضور 85% فأكثر"
            value="سيُحتسب في النهاية"
          />
          <Requirement
            done={false}
            label="70% فأكثر في بطاقة تقييم المشروع"
            value="سيُحتسب في النهاية"
          />
        </div>
        <div className="mt-4 text-xs text-muted-foreground bg-background/40 rounded-lg p-3">
          📌 نقاط الخبرة لا تحل محل منظومة التقييم الحالية، بل تعمل بالتوازي معها:
          مشروع 40%، عرض نهائي 25%، مخرجات وتكاليف 20%، مشاركة 10%، دفتر 5%.
        </div>
      </div>

      {/* إحصائيات إضافية */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <div className="bg-card/60 backdrop-blur border border-amber-500/20 rounded-xl p-4 text-center">
          <IdCard className="w-6 h-6 mx-auto text-amber-300 mb-2" />
          <div className="text-2xl font-black text-amber-100">
            {shopPurchases.length}
          </div>
          <div className="text-xs text-muted-foreground">مشتريات المتجر</div>
        </div>
        <div className="bg-card/60 backdrop-blur border border-amber-500/20 rounded-xl p-4 text-center">
          <Award className="w-6 h-6 mx-auto text-amber-300 mb-2" />
          <div className="text-2xl font-black text-amber-100">
            {earnedBadgeXP}
          </div>
          <div className="text-xs text-muted-foreground">XP من الشارات</div>
        </div>
        <div className="bg-card/60 backdrop-blur border border-amber-500/20 rounded-xl p-4 text-center">
          <Trophy className="w-6 h-6 mx-auto text-amber-300 mb-2" />
          <div className="text-2xl font-black text-amber-100">{sideTaskCount}</div>
          <div className="text-xs text-muted-foreground">مهام جانبية</div>
        </div>
      </div>
    </div>
  );
}

function ProfileStat({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
}) {
  return (
    <div className="bg-background/40 rounded-lg p-3">
      <div className="flex items-center gap-1 text-xs text-muted-foreground mb-1">
        {icon}
        {label}
      </div>
      <div className="text-lg font-black text-amber-100">{value}</div>
    </div>
  );
}

function Requirement({
  done,
  label,
  value,
}: {
  done: boolean;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3 p-3 bg-background/40 rounded-lg">
      <div
        className={`w-6 h-6 rounded-full flex items-center justify-center ${
          done
            ? "bg-emerald-500/20 text-emerald-300"
            : "bg-amber-500/10 text-amber-400"
        }`}
      >
        {done ? "✓" : "○"}
      </div>
      <div className="flex-1 text-amber-100">{label}</div>
      <div className="text-xs text-muted-foreground">{value}</div>
    </div>
  );
}
