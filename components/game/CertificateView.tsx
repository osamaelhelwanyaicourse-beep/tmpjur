"use client";

import { useGame } from "@/lib/store";
import { motion } from "framer-motion";
import { RANKS, CERTIFICATE_TIERS } from "@/lib/game-config";
import { Award, Download } from "lucide-react";

export function CertificateView() {
  const { user, rank, certificate } = useGame();

  if (!user) return null;

  const tier = certificate || CERTIFICATE_TIERS[0];
  const completedCamps = user.currentCampId > 1 ? user.currentCampId - 1 : 0;
  const graduated = user.currentCampId === 6;

  // حساب نسبة الإكمال
  const totalXP = 3300;
  const completionPercent = Math.min(100, Math.round((user.totalXP / totalXP) * 100));

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-black text-amber-100 mb-1">
          🎓 شهادتي المتوقعة
        </h1>
        <p className="text-sm text-muted-foreground">
          مسارك نحو التخرج ومستوى الشهادة
        </p>
      </div>

      {/* بطاقة الشهادة */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-gradient-to-br from-amber-500/15 via-card to-card border-2 border-amber-500/30 rounded-3xl p-8 glow-gold relative overflow-hidden"
      >
        {/* زخرفة */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-amber-500/20 to-transparent rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-gradient-to-tr from-emerald-500/20 to-transparent rounded-full blur-3xl" />

        <div className="relative z-10">
          <div className="text-center mb-6">
            <div className="text-xs text-amber-300/80 mb-1">قمة المدرب — رحلة المدرب TOT</div>
            <div className="text-6xl mb-3">{tier.icon}</div>
            <div className="text-xs text-muted-foreground mb-1">شهادة</div>
            <div className="text-3xl font-black text-amber-100">
              {tier.name}
            </div>
            {graduated ? (
              <div className="mt-3 inline-block px-4 py-1 bg-emerald-500/20 text-emerald-300 rounded-full text-sm font-bold">
                ✅ مُستحقة
              </div>
            ) : (
              <div className="mt-3 inline-block px-4 py-1 bg-amber-500/20 text-amber-300 rounded-full text-sm font-bold">
                متوقعة عند التخرج
              </div>
            )}
          </div>

          <div className="text-center mb-6">
            <div className="text-sm text-muted-foreground mb-1">تُمنح إلى</div>
            <div className="text-2xl font-black text-amber-100">{user.realName}</div>
            <div className="text-sm text-amber-300">({user.playName})</div>
          </div>

          <div className="grid grid-cols-3 gap-4 text-center mb-6">
            <div className="bg-background/40 rounded-lg p-3">
              <div className="text-2xl font-black text-amber-300">{user.totalXP}</div>
              <div className="text-[10px] text-muted-foreground">نقطة خبرة</div>
            </div>
            <div className="bg-background/40 rounded-lg p-3">
              <div className="text-2xl font-black text-amber-300">{completedCamps}/6</div>
              <div className="text-[10px] text-muted-foreground">معسكرات</div>
            </div>
            <div className="bg-background/40 rounded-lg p-3">
              <div className="text-2xl font-black text-amber-300">{completionPercent}%</div>
              <div className="text-[10px] text-muted-foreground">إكمال</div>
            </div>
          </div>

          <div className="text-center text-sm text-muted-foreground">
            بتاريخ: {new Date().toLocaleDateString("ar-EG", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </div>
        </div>
      </motion.div>

      {/* أزرار */}
      <div className="flex flex-wrap gap-3 justify-center">
        <button
          disabled={!graduated}
          onClick={() => {
            // تنزيل نص الشهادة كـ HTML بسيط
            const html = generateCertificateHTML(user, tier, rank);
            const blob = new Blob([html], { type: "text/html;charset=utf-8" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `شهادة-قمة-المدرب-${user.playName}.html`;
            a.click();
          }}
          className="px-6 py-3 bg-gradient-to-r from-amber-500 to-orange-600 text-white font-bold rounded-xl hover:scale-[1.02] transition-transform disabled:opacity-50 flex items-center gap-2"
        >
          <Download className="w-5 h-5" />
          تحميل الشهادة
        </button>
      </div>

      {/* متطلبات التخرج */}
      <div className="bg-card/60 backdrop-blur border border-amber-500/20 rounded-2xl p-6">
        <h3 className="font-bold text-amber-100 mb-4 flex items-center gap-2">
          <Award className="w-5 h-5" />
          متطلبات التخرج
        </h3>
        <div className="space-y-2">
          <Requirement
            done={completedCamps === 6}
            label="اجتياز بوابات المستويات الستة"
            value={`${completedCamps} / 6`}
          />
          <Requirement
            done={user.totalXP >= 1900}
            label="حصول على رتبة مدرب واعد (1900 XP) على الأقل"
            value={`${user.totalXP} / 1900 XP`}
          />
          <Requirement
            done={graduated}
            label="اجتياز بوابة القمة (معرض الحقائب)"
            value={graduated ? "مجتاز" : "بانتظار"}
          />
        </div>
      </div>

      {/* مستويات الشهادات */}
      <div className="bg-card/60 backdrop-blur border border-amber-500/20 rounded-2xl p-6">
        <h3 className="font-bold text-amber-100 mb-4">مستويات الشهادات</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {CERTIFICATE_TIERS.map((t) => {
            const reached = user.totalXP >= t.minXP;
            const isCurrent = tier.name === t.name;
            return (
              <div
                key={t.name}
                className={`text-center p-4 rounded-xl ${
                  isCurrent
                    ? "bg-gradient-to-br from-yellow-500/15 to-amber-600/5 border-2 border-yellow-500/40"
                    : "bg-background/40 border border-amber-500/10"
                }`}
              >
                <div className="text-4xl mb-2">{t.icon}</div>
                <div className="font-bold text-amber-100 text-sm">{t.name}</div>
                <div className="text-xs text-muted-foreground">{t.minXP} XP</div>
                {reached && (
                  <div className="text-[10px] text-emerald-300 mt-1">✓ محقق</div>
                )}
                {isCurrent && (
                  <div className="text-[10px] text-amber-300 mt-1">← شهادتك</div>
                )}
              </div>
            );
          })}
        </div>
      </div>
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
        className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
          done
            ? "bg-emerald-500/20 text-emerald-300"
            : "bg-amber-500/10 text-amber-400"
        }`}
      >
        {done ? "✓" : "○"}
      </div>
      <div className="flex-1 text-amber-100 text-sm">{label}</div>
      <div className="text-xs text-muted-foreground">{value}</div>
    </div>
  );
}

function generateCertificateHTML(user: any, tier: any, rank: any) {
  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8">
<title>شهادة قمة المدرب — ${user.realName}</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;700;900&display=swap');
  body {
    font-family: 'Cairo', sans-serif;
    background: linear-gradient(135deg, #1a1a1a, #2a2a2a);
    color: #f5e9d3;
    padding: 60px;
    text-align: center;
  }
  .certificate {
    background: linear-gradient(135deg, #2a2a2a, #1a1a1a);
    border: 8px solid #d4a04a;
    padding: 60px;
    max-width: 800px;
    margin: 0 auto;
    border-radius: 12px;
    box-shadow: 0 0 40px rgba(212, 160, 74, 0.3);
  }
  h1 { color: #d4a04a; font-size: 48px; margin: 10px 0; }
  h2 { color: #f5e9d3; font-size: 32px; margin: 20px 0; }
  .tier { font-size: 60px; }
  .name { color: #f5e9d3; font-size: 36px; margin: 30px 0; font-weight: 900; }
  .footer { color: #888; font-size: 14px; margin-top: 30px; }
</style>
</head>
<body>
  <div class="certificate">
    <div class="tier">${tier.icon}</div>
    <div>قمة المدرب — رحلة المدرب TOT</div>
    <h1>شهادة ${tier.name}</h1>
    <p>تُمنح هذه الشهادة إلى</p>
    <div class="name">${user.realName}</div>
    <p>(${user.playName})</p>
    <p>لإكماله برنامج رحلة المدرب (TOT) بجدارة</p>
    <p>بمجموع ${user.totalXP} نقطة خبرة — رتبة ${rank?.name}</p>
    <div class="footer">
      التاريخ: ${new Date().toLocaleDateString("ar-EG")}
    </div>
  </div>
</body>
</html>`;
}
