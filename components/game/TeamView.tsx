"use client";

import { useGame } from "@/lib/store";
import { motion } from "framer-motion";
import { Users, Flame, Award, TrendingUp } from "lucide-react";

export function TeamView() {
  const { user, team, staticData, refreshAfterAction } = useGame();
  if (!user || !team) return null;

  const teamDef = staticData.teams.find((t) => t.name === team.name);

  return (
    <div className="space-y-6">
      {/* رأس الفريق */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className={`bg-gradient-to-l ${
          team.name === "النسور"
            ? "from-amber-500/20 to-orange-600/10"
            : team.name === "الصقور"
            ? "from-rose-500/20 to-pink-600/10"
            : team.name === "المنارة"
            ? "from-cyan-500/20 to-teal-600/10"
            : "from-orange-500/20 to-red-600/10"
        } border border-amber-500/30 rounded-3xl p-8 text-center`}
      >
        <div className="text-7xl mb-3">{team.icon}</div>
        <h1 className="text-3xl font-black text-amber-100 mb-1">{team.name}</h1>
        <p className="text-sm text-muted-foreground">
          {teamDef?.description}
        </p>
      </motion.div>

      {/* إحصائيات الفريق */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <TeamStat
          icon={<Users className="w-5 h-5" />}
          label="الأعضاء"
          value={team.membersCount}
          color="text-amber-300"
          bg="bg-amber-500/10"
        />
        <TeamStat
          icon={<TrendingUp className="w-5 h-5" />}
          label="متوسط XP"
          value={team.avgXP}
          color="text-emerald-300"
          bg="bg-emerald-500/10"
        />
        <TeamStat
          icon={<Award className="w-5 h-5" />}
          label="الشارات"
          value={"—"}
          color="text-yellow-300"
          bg="bg-yellow-500/10"
        />
        <TeamStat
          icon={<Flame className="w-5 h-5" />}
          label="مكافأة التعاضد"
          value={team.allFirstTry ? "✅" : "—"}
          color="text-orange-300"
          bg="bg-orange-500/10"
        />
      </div>

      {/* قواعد الفريق */}
      <div className="bg-card/60 backdrop-blur border border-amber-500/20 rounded-2xl p-6">
        <h2 className="font-bold text-amber-100 mb-4">قواعد القبائل</h2>
        <div className="space-y-3 text-sm">
          <div className="flex gap-3 items-start">
            <div className="w-6 h-6 rounded-full bg-amber-500/20 text-amber-300 flex items-center justify-center font-bold text-xs flex-shrink-0">
              1
            </div>
            <div className="text-muted-foreground">
              نقاط الفريق = <span className="text-amber-200 font-bold">متوسط نقاط أفراده</span> (لا مجموعها، حتى لا يتفوق فريق بكثرة عدده).
            </div>
          </div>
          <div className="flex gap-3 items-start">
            <div className="w-6 h-6 rounded-full bg-amber-500/20 text-amber-300 flex items-center justify-center font-bold text-xs flex-shrink-0">
              2
            </div>
            <div className="text-muted-foreground">
              <span className="text-amber-200 font-bold">تحدي أسبوعي مشترك</span> (مثل تصميم نشاط في 15 دقيقة) يمنح الفريق الفائز 50 نقطة لكل عضو.
            </div>
          </div>
          <div className="flex gap-3 items-start">
            <div className="w-6 h-6 rounded-full bg-amber-500/20 text-amber-300 flex items-center justify-center font-bold text-xs flex-shrink-0">
              3
            </div>
            <div className="text-muted-foreground">
              <span className="text-amber-200 font-bold">مكافأة التعاضد:</span> إذا اجتاز جميع الأعضاء البوابة من أول محاولة، يحصل كل منهم على +30 نقطة. مساعدة الضعيف في مصلحة القوي.
            </div>
          </div>
          <div className="flex gap-3 items-start">
            <div className="w-6 h-6 rounded-full bg-amber-500/20 text-amber-300 flex items-center justify-center font-bold text-xs flex-shrink-0">
              4
            </div>
            <div className="text-muted-foreground">
              <span className="text-amber-200 font-bold">ثنائي المدرب الظل</span> يبقى كما هو، ويحصل الثنائي على «نقاط الثنائي» (10) إذا اجتاز الاثنان البوابة نفسها.
            </div>
          </div>
        </div>
      </div>

      {/* مكافأة التعاضد */}
      <div
        className={`rounded-2xl p-6 border-2 ${
          team.allFirstTry
            ? "border-emerald-500/40 bg-emerald-500/5"
            : "border-amber-500/20 bg-card/60"
        }`}
      >
        <div className="flex items-center gap-3 mb-2">
          <Flame
            className={`w-6 h-6 ${
              team.allFirstTry ? "text-emerald-300" : "text-muted-foreground"
            }`}
          />
          <h3 className="font-bold text-amber-100">حالة مكافأة التعاضد</h3>
        </div>
        <div className="text-sm text-muted-foreground">
          {team.allFirstTry
            ? "🎉 جميع أعضاء فريقك اجتازوا البوابة الحالية من أول محاولة! +30 XP لكل عضو."
            : "لا يزال بعض أعضاء فريقك لم يكملوا البوابة الحالية. ساعد بعضهم البعض للوصول إلى مكافأة التعاضد."}
        </div>
      </div>
    </div>
  );
}

function TeamStat({
  icon,
  label,
  value,
  color,
  bg,
}: {
  icon: React.ReactNode;
  label: string;
  value: number | string;
  color: string;
  bg: string;
}) {
  return (
    <div className="bg-card/60 backdrop-blur border border-amber-500/20 rounded-xl p-4">
      <div className={`inline-flex p-2 rounded-lg ${bg} ${color} mb-2`}>
        {icon}
      </div>
      <div className="text-2xl font-black text-amber-100">{value}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </div>
  );
}
