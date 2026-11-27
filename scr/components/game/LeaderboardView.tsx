"use client";

import { useGame } from "@/lib/store";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Trophy, TrendingUp, Users, Crown, Medal } from "lucide-react";

export function LeaderboardView() {
  const { user, fetchLeaderboard, leaderboard } = useGame();
  const [tab, setTab] = useState<"weekly" | "growth" | "teams" | "hall">(
    "weekly"
  );

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  if (!user) return null;

  const tabs = [
    { id: "weekly" as const, label: "لوحة الأسبوع", icon: Trophy },
    { id: "growth" as const, label: "لوحة النمو", icon: TrendingUp },
    { id: "teams" as const, label: "لوحة الفرق", icon: Users },
    { id: "hall" as const, label: "قاعة المشاهير", icon: Crown },
  ];

  return (
    <div className="space-y-6">
      {/* العنوان */}
      <div className="text-center">
        <h1 className="text-3xl font-black text-amber-100 mb-1">
          🏆 لوحات المتصدرين
        </h1>
        <p className="text-sm text-muted-foreground">
          أربع لوحات ليجد كل متدرب مجالًا ليتألق — الترتيب للتحفيز فقط.
        </p>
      </div>

      {/* تبويبات */}
      <div className="flex flex-wrap gap-2 justify-center">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                active
                  ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                  : "bg-card/40 text-muted-foreground hover:text-amber-200 border border-transparent"
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* محتوى اللوحة */}
      {!leaderboard ? (
        <div className="text-center py-12 text-muted-foreground">
          <div className="animate-spin w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full mx-auto mb-3" />
          جاري التحميل...
        </div>
      ) : tab === "weekly" ? (
        <WeeklyBoard data={leaderboard.weekly} myId={user.id} />
      ) : tab === "growth" ? (
        <GrowthBoard data={leaderboard.growth} myId={user.id} />
      ) : tab === "teams" ? (
        <TeamsBoard data={leaderboard.teams} />
      ) : (
        <HallOfFame data={leaderboard.hallOfFame} myId={user.id} />
      )}

      {/* تنبيه عدالة */}
      <div className="bg-card/60 backdrop-blur border border-amber-500/20 rounded-2xl p-4 text-xs text-muted-foreground">
        📌 ضوابط عدالة اللوحات: النقاط تُمنح على الجودة لا السرعة وحدها. لكل متدرب
        «اسم لعب» بدل اسمه الحقيقي في اللوحة العلنية. لا تُعرض المراتب المتأخرة.
        المحك الحقيقي هو البوابات وبطاقة التقييم.
      </div>
    </div>
  );
}

function WeeklyBoard({ data, myId }: { data: any; myId: string }) {
  if (!data) return null;
  return (
    <div className="bg-card/60 backdrop-blur border border-amber-500/20 rounded-2xl p-6">
      <div className="text-sm text-muted-foreground mb-4 flex items-center justify-between">
        <div>📊 نقاط آخر 7 أيام — تبدأ المنافسة من جديد كل أسبوع</div>
        <div>مرتبتك: #{data.myRank}</div>
      </div>
      <div className="space-y-2">
        {data.top.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground text-sm">
            لا توجد نقاط هذا الأسبوع بعد. كن أول من يسجّل!
          </div>
        ) : (
          data.top.map((t: any, i: number) => (
            <BoardRow key={t.id} rank={i + 1} {...t} highlight={t.isMe} />
          ))
        )}
        {/* مرتبتي إن لم أكن في الخمسة الأوائل */}
        {data.myRank > 5 && (
          <div className="pt-2 mt-2 border-t border-amber-500/20">
            <BoardRow
              rank={data.myRank}
              {...data.all.find((t: any) => t.id === myId)}
              highlight
            />
          </div>
        )}
      </div>
    </div>
  );
}

function GrowthBoard({ data, myId }: { data: any; myId: string }) {
  if (!data) return null;
  return (
    <div className="bg-card/60 backdrop-blur border border-amber-500/20 rounded-2xl p-6">
      <div className="text-sm text-muted-foreground mb-4">
        🌱 أكبر تحسن في جودة مخرجات المشروع بين آخر جلستين — تتيح للمبتدئ أن يتصدر
      </div>
      <div className="space-y-2">
        {data.top.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground text-sm">
            أكمل جلستين على الأقل لتظهر هنا
          </div>
        ) : (
          data.top.map((t: any, i: number) => (
            <div
              key={t.id}
              className={`flex items-center gap-3 p-3 rounded-xl ${
                t.isMe
                  ? "bg-amber-500/15 border border-amber-500/40"
                  : "bg-background/40"
              }`}
            >
              <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-300 flex items-center justify-center font-bold text-sm">
                {i + 1}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-bold text-amber-100 text-sm truncate">
                  {t.playName} {t.isMe && "(أنت)"}
                </div>
                <div className="text-xs text-muted-foreground">
                  آخر مخرج: {t.lastProjectScore}/50
                </div>
              </div>
              <div className="text-left">
                <div
                  className={`font-bold text-sm ${
                    t.growthDelta > 0
                      ? "text-emerald-300"
                      : t.growthDelta < 0
                      ? "text-rose-300"
                      : "text-muted-foreground"
                  }`}
                >
                  {t.growthDelta > 0 ? "+" : ""}
                  {t.growthDelta}
                </div>
                <div className="text-[10px] text-muted-foreground">نمو</div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function TeamsBoard({ data }: { data: any }) {
  if (!data) return null;
  return (
    <div className="bg-card/60 backdrop-blur border border-amber-500/20 rounded-2xl p-6">
      <div className="text-sm text-muted-foreground mb-4">
        👥 نقاط الفريق = متوسط نقاط أفراده (لا مجموعها، لعدم تفوق فريق بكثرة عدده)
      </div>
      <div className="space-y-3">
        {data.all.map((team: any, i: number) => (
          <motion.div
            key={team.id}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
            className={`flex items-center gap-4 p-4 rounded-xl ${
              team.isMyTeam
                ? "bg-gradient-to-l from-amber-500/15 to-transparent border-2 border-amber-500/40"
                : "bg-background/40 border border-amber-500/10"
            }`}
          >
            <div className="text-4xl">{team.icon}</div>
            <div className="flex-1">
              <div className="font-bold text-amber-100 flex items-center gap-2">
                {team.name}
                {team.isMyTeam && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500 text-white">
                    فريقك
                  </span>
                )}
              </div>
              <div className="text-xs text-muted-foreground">
                {team.membersCount} أعضاء · {team.totalBadges} شارة
              </div>
            </div>
            <div className="text-left">
              <div className="text-2xl font-black text-amber-300">
                {team.avgXP}
              </div>
              <div className="text-[10px] text-muted-foreground">متوسط XP</div>
            </div>
            <Medal
              className={`w-6 h-6 ${
                i === 0
                  ? "text-yellow-400"
                  : i === 1
                  ? "text-slate-300"
                  : i === 2
                  ? "text-orange-400"
                  : "text-muted-foreground/30"
              }`}
            />
          </motion.div>
        ))}
      </div>
      <div className="mt-4 text-xs text-muted-foreground bg-background/40 rounded-lg p-3">
        🎁 مكافأة التعاضد: إذا اجتاز جميع أعضاء الفريق البوابة من أول محاولة،
        يحصل كل منهم على +30 نقطة.
      </div>
    </div>
  );
}

function HallOfFame({ data, myId }: { data: any; myId: string }) {
  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-l from-yellow-500/15 to-transparent border border-yellow-500/30 rounded-2xl p-6 text-center">
        <Crown className="w-10 h-10 mx-auto mb-3 text-yellow-400" />
        <h2 className="text-xl font-black text-yellow-100">قاعة المشاهير</h2>
        <p className="text-xs text-muted-foreground mt-1">
          تُعرض في الجلسة 14 لأعلى المتدربين نقاطًا، وأكثرهم شارات، وأفضل حقيبة
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <FameColumn
          title="🏅 الأعلى نقاط"
          rows={data.topXP.map((t: any) => ({
            id: t.id,
            name: t.playName,
            value: `${t.totalXP} XP`,
            highlight: t.id === myId,
          }))}
        />
        <FameColumn
          title="🎖️ الأكثر شارات"
          rows={data.topBadges.map((t: any) => ({
            id: t.id,
            name: t.playName,
            value: `${t.badgesCount} شارة`,
            highlight: t.id === myId,
          }))}
        />
        <FameColumn
          title="🎒 أفضل حقيبة"
          rows={
            data.topBags.length === 0
              ? []
              : data.topBags.map((t: any) => ({
                  id: t.id,
                  name: t.playName,
                  value: `${t.gateScore}%`,
                  highlight: t.id === myId,
                }))
          }
          empty="لم يتخرج أحد بعد"
        />
      </div>
    </div>
  );
}

function FameColumn({
  title,
  rows,
  empty,
}: {
  title: string;
  rows: { id: string; name: string; value: string; highlight: boolean }[];
  empty?: string;
}) {
  return (
    <div className="bg-card/60 backdrop-blur border border-amber-500/20 rounded-2xl p-4">
      <div className="text-sm font-bold text-amber-100 mb-3 text-center">
        {title}
      </div>
      {rows.length === 0 ? (
        <div className="text-center py-6 text-xs text-muted-foreground">
          {empty || "..."}
        </div>
      ) : (
        <div className="space-y-2">
          {rows.map((r, i) => (
            <div
              key={r.id}
              className={`flex items-center justify-between p-2 rounded-lg text-sm ${
                r.highlight
                  ? "bg-amber-500/15 border border-amber-500/30"
                  : "bg-background/40"
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-amber-400">
                  {i + 1}.
                </span>
                <span className="text-amber-100">{r.name}</span>
              </div>
              <span className="font-bold text-amber-300 text-xs">
                {r.value}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function BoardRow({
  rank,
  playName,
  weeklyXP,
  totalXP,
  team,
  isMe,
}: any) {
  return (
    <div
      className={`flex items-center gap-3 p-3 rounded-xl ${
        isMe
          ? "bg-amber-500/15 border border-amber-500/40"
          : "bg-background/40"
      }`}
    >
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
          rank === 1
            ? "bg-yellow-500/20 text-yellow-300"
            : rank === 2
            ? "bg-slate-400/20 text-slate-200"
            : rank === 3
            ? "bg-orange-500/20 text-orange-300"
            : "bg-amber-500/10 text-amber-200"
        }`}
      >
        {rank}
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-bold text-amber-100 text-sm">
          {playName} {isMe && "(أنت)"}
        </div>
        <div className="text-xs text-muted-foreground flex items-center gap-1">
          {team && (
            <>
              <span>{team.icon}</span>
              <span>{team.name}</span>
              <span>·</span>
            </>
          )}
          <span>الإجمالي: {totalXP} XP</span>
        </div>
      </div>
      <div className="text-left">
        <div className="font-bold text-amber-300">{weeklyXP}</div>
        <div className="text-[10px] text-muted-foreground">XP أسبوعي</div>
      </div>
    </div>
  );
}
