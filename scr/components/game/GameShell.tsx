"use client";

import { useGame } from "@/lib/store";
import {
  Map,
  Trophy,
  Award,
  Users,
  ShoppingBag,
  IdCard,
  Bell,
  LogOut,
  Menu,
  X,
  Notebook,
  Home,
  MessageSquare,
  Megaphone,
  LifeBuoy,
  Vote,
  BarChart3,
  BookOpen,
  Calendar,
  GraduationCap,
  MessageCircle,
} from "lucide-react";
import { useState } from "react";
import { motion } from "framer-motion";

export function GameShell({ children }: { children: React.ReactNode }) {
  const { user, view, setView, logout, notifications } = useGame();
  const [menuOpen, setMenuOpen] = useState(false);

  if (!user) return <>{children}</>;

  const unreadCount = notifications.filter((n) => !n.read).length;

  const navItems = [
    { id: "dashboard", label: "الرئيسية", icon: Home },
    { id: "camp-map", label: "خريطة الجبل", icon: Map },
    { id: "leaderboard", label: "اللوحات", icon: Trophy },
    { id: "badges", label: "الشارات", icon: Award },
    { id: "analytics", label: "تحليلاتي", icon: BarChart3 },
    { id: "peer-review", label: "مراجعة الأقران", icon: MessageCircle },
    { id: "team", label: "الفريق", icon: Users },
    { id: "chat", label: "محادثة", icon: MessageSquare },
    { id: "announcements", label: "إعلانات", icon: Megaphone },
    { id: "votes", label: "تصويت", icon: Vote },
    { id: "help", label: "مساعدة", icon: LifeBuoy },
    { id: "schedule", label: "الجدول", icon: Calendar },
    { id: "shop", label: "المتجر", icon: ShoppingBag },
    { id: "journal", label: "دفتر المدرب", icon: Notebook },
    { id: "content", label: "المحتوى", icon: BookOpen },
    { id: "certificate", label: "شهادتي", icon: GraduationCap },
    { id: "profile", label: "بطاقة المتسلق", icon: IdCard },
  ] as const;

  return (
    <div className="min-h-screen mountain-bg flex flex-col">
      {/* الهيدر */}
      <header className="sticky top-0 z-50 bg-card/85 backdrop-blur-xl border-b border-amber-500/20">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            {/* الشعار */}
            <button
              onClick={() => setView("dashboard")}
              className="flex items-center gap-2"
            >
              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-amber-500 to-orange-700 flex items-center justify-center">
                <span className="text-white font-black text-lg">ق</span>
              </div>
              <div className="hidden sm:block">
                <div className="font-black text-amber-100 leading-none text-sm">
                  قمة المدرب
                </div>
                <div className="text-[10px] text-muted-foreground leading-none">
                  رحلة المدرب TOT
                </div>
              </div>
            </button>

            {/* شريط الحالة */}
            <div className="flex items-center gap-2">
              <XPBadge />
              <CoinBadge />
              <StreakBadge />
              <button
                onClick={() => setView("notifications")}
                className="relative p-2 rounded-lg hover:bg-amber-500/10 transition-colors"
              >
                <Bell className="w-5 h-5 text-amber-200" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 text-white text-[10px] rounded-full flex items-center justify-center font-bold">
                    {unreadCount}
                  </span>
                )}
              </button>
              <button
                onClick={logout}
                className="p-2 rounded-lg hover:bg-rose-500/10 text-rose-300 transition-colors"
                title="خروج"
              >
                <LogOut className="w-5 h-5" />
              </button>
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="lg:hidden p-2 rounded-lg hover:bg-amber-500/10 text-amber-200"
              >
                {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* التنقل */}
          <nav className="hidden lg:flex gap-1 pb-2 overflow-x-auto custom-scroll">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setView(item.id as any)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all whitespace-nowrap ${
                    active
                      ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                      : "text-muted-foreground hover:text-amber-200 hover:bg-amber-500/5"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* قائمة الموبايل */}
        {menuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            className="lg:hidden border-t border-amber-500/20 overflow-hidden"
          >
            <div className="container mx-auto px-4 py-3 grid grid-cols-2 gap-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = view === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setView(item.id as any);
                      setMenuOpen(false);
                    }}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold transition-all ${
                      active
                        ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                        : "text-muted-foreground hover:text-amber-200 bg-background/40"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </header>

      {/* المحتوى */}
      <main className="flex-1 container mx-auto px-4 py-6">{children}</main>

      {/* الفوتر */}
      <footer className="border-t border-amber-500/20 bg-card/40 backdrop-blur mt-8">
        <div className="container mx-auto px-4 py-4 text-center text-xs text-muted-foreground">
          قمة المدرب — لعبة استراتيجية لبرنامج «رحلة المدرب» TOT — جميع الحقوق محفوظة 2026
        </div>
      </footer>
    </div>
  );
}

function XPBadge() {
  const { user, rank } = useGame();
  if (!user) return null;
  return (
    <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gradient-to-r from-amber-500/15 to-orange-600/15 border border-amber-500/30">
      <span className="text-base">{rank?.icon}</span>
      <div className="text-xs leading-none">
        <div className="font-bold text-amber-200">{user.totalXP} XP</div>
        <div className="text-[10px] text-amber-400/70">{rank?.name}</div>
      </div>
    </div>
  );
}

function CoinBadge() {
  const { user } = useGame();
  if (!user) return null;
  return (
    <div className="hidden sm:flex items-center gap-1 px-3 py-1.5 rounded-lg bg-yellow-500/10 border border-yellow-500/30">
      <span className="text-base">🪙</span>
      <span className="font-bold text-yellow-300 text-sm">{user.coins}</span>
    </div>
  );
}

function StreakBadge() {
  const { user } = useGame();
  if (!user) return null;
  if (user.streak === 0) return null;
  return (
    <div className="hidden md:flex items-center gap-1 px-3 py-1.5 rounded-lg bg-orange-500/10 border border-orange-500/30">
      <span className="text-base">⚡</span>
      <span className="font-bold text-orange-300 text-sm">{user.streak}</span>
    </div>
  );
}
