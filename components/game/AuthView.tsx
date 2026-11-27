"use client";

import { useState } from "react";
import { useGame, type UserRole } from "@/lib/store";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Mountain, ArrowRight, Loader2, User, GraduationCap, ClipboardList } from "lucide-react";
import { ROLE_LABELS, ROLE_ICONS, TEAMS } from "@/lib/game-config";

export function AuthView({ mode }: { mode: "register" | "login" }) {
  const { setView, fetchMe } = useGame();
  const isRegister = mode === "register";

  const [role, setRole] = useState<UserRole>("trainee");
  const [form, setForm] = useState({
    realName: "",
    playName: "",
    email: "",
    password: "",
    teamName: "",
  });
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const endpoint = isRegister ? "/api/auth/register" : "/api/auth/login";
      const payload = isRegister
        ? { ...form, role }
        : { email: form.email, password: form.password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "خطأ");
        return;
      }
      toast.success(isRegister ? "تم التسجيل بنجاح!" : "أهلاً بعودتك!");
      await fetchMe();
    } catch (e: any) {
      toast.error("خطأ في الاتصال");
    } finally {
      setLoading(false);
    }
  }

  const roles: { id: UserRole; label: string; desc: string; icon: any }[] = [
    {
      id: "trainee",
      label: ROLE_LABELS.trainee,
      desc: "متسلق يبدأ من سفح الجبل",
      icon: User,
    },
    {
      id: "trainer",
      label: ROLE_LABELS.trainer,
      desc: "تحكم كامل في المتدربين والبوابات",
      icon: GraduationCap,
    },
    {
      id: "coordinator",
      label: ROLE_LABELS.coordinator,
      desc: "إدارة الفرق والجداول والتقارير",
      icon: ClipboardList,
    },
  ];

  return (
    <div className="min-h-screen mountain-bg flex items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md bg-card/80 backdrop-blur-xl border border-amber-500/20 rounded-3xl p-8 shadow-2xl"
      >
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-amber-500 to-orange-700 mb-4 glow-gold">
            <Mountain className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-2xl font-black text-amber-100">
            {isRegister ? "إنشاء حساب جديد" : "الدخول إلى النظام"}
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            {isRegister
              ? "اختر دورك وابدأ رحلتك"
              : "أكمل من حيث توقفت"}
          </p>
        </div>

        <form onSubmit={submit} className="space-y-4">
          {/* اختيار الدور */}
          {isRegister && (
            <div>
              <label className="block text-xs font-semibold text-amber-200/80 mb-2">
                اختر دورك في النظام
              </label>
              <div className="grid grid-cols-3 gap-2">
                {roles.map((r) => {
                  const Icon = r.icon;
                  const active = role === r.id;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setRole(r.id)}
                      className={`p-3 rounded-lg border-2 text-center transition-all ${
                        active
                          ? "bg-gradient-to-br from-amber-500 to-orange-600 border-transparent text-white scale-105"
                          : "bg-background/50 border-amber-500/20 text-amber-100 hover:border-amber-500/50"
                      }`}
                    >
                      <Icon className="w-5 h-5 mx-auto mb-1" />
                      <div className="text-xs font-bold">{r.label}</div>
                    </button>
                  );
                })}
              </div>
              <div className="text-[10px] text-muted-foreground mt-2 text-center">
                {roles.find((r) => r.id === role)?.desc}
              </div>
            </div>
          )}

          {isRegister && (
            <>
              <div>
                <label className="block text-xs font-semibold text-amber-200/80 mb-1.5">
                  الاسم الحقيقي
                </label>
                <input
                  required
                  value={form.realName}
                  onChange={(e) => setForm({ ...form, realName: e.target.value })}
                  className="w-full bg-background/50 border border-amber-500/20 rounded-lg px-4 py-2.5 text-foreground focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                  placeholder="مثال: أحمد محمد"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-amber-200/80 mb-1.5">
                  اسم الظهور (يظهر في اللوحات)
                </label>
                <input
                  required
                  value={form.playName}
                  onChange={(e) => setForm({ ...form, playName: e.target.value })}
                  className="w-full bg-background/50 border border-amber-500/20 rounded-lg px-4 py-2.5 text-foreground focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                  placeholder="مثال: المتسلق الذهبي"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-semibold text-amber-200/80 mb-1.5">
              البريد الإلكتروني
            </label>
            <input
              required
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full bg-background/50 border border-amber-500/20 rounded-lg px-4 py-2.5 text-foreground focus:outline-none focus:ring-2 focus:ring-amber-500/50"
              placeholder="example@mail.com"
              dir="ltr"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-amber-200/80 mb-1.5">
              كلمة المرور
            </label>
            <input
              required
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full bg-background/50 border border-amber-500/20 rounded-lg px-4 py-2.5 text-foreground focus:outline-none focus:ring-2 focus:ring-amber-500/50"
              dir="ltr"
            />
          </div>

          {/* الفرق — للمتدرب فقط */}
          {isRegister && role === "trainee" && (
            <div>
              <label className="block text-xs font-semibold text-amber-200/80 mb-2">
                اختر قبيلتك
              </label>
              <div className="grid grid-cols-2 gap-2">
                {TEAMS.map((t) => (
                  <button
                    key={t.name}
                    type="button"
                    onClick={() => setForm({ ...form, teamName: t.name })}
                    className={`flex items-center gap-2 p-3 rounded-lg border-2 transition-all ${
                      form.teamName === t.name
                        ? "bg-gradient-to-r from-amber-500 to-orange-600 border-transparent text-white scale-105"
                        : "bg-background/50 border-amber-500/20 text-amber-100 hover:border-amber-500/50"
                    }`}
                  >
                    <span className="text-2xl">{t.icon}</span>
                    <span className="font-bold text-sm">{t.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={
              loading ||
              (isRegister && role === "trainee" && !form.teamName)
            }
            className="w-full py-3 bg-gradient-to-r from-amber-500 to-orange-600 text-white font-bold rounded-lg hover:scale-[1.02] transition-transform disabled:opacity-50 disabled:hover:scale-100 flex items-center justify-center gap-2"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                {isRegister ? "ابدأ الرحلة" : "ادخل"}
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="text-center mt-6 text-sm">
          {isRegister ? (
            <button
              onClick={() => setView("login")}
              className="text-amber-300 hover:text-amber-200"
            >
              لديّ حساب بالفعل
            </button>
          ) : (
            <button
              onClick={() => setView("register")}
              className="text-amber-300 hover:text-amber-200"
            >
              ليس لديّ حساب، سجّلني
            </button>
          )}
        </div>

        <button
          onClick={() => setView("landing")}
          className="block mx-auto mt-4 text-xs text-muted-foreground hover:text-foreground"
        >
          ← العودة للرئيسية
        </button>
      </motion.div>
    </div>
  );
}
