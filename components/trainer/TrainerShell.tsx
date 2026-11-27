"use client";

import { useState } from "react";
import { useGame, type TrainerView } from "@/lib/store";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Users,
  ClipboardList,
  Award,
  Mail,
  Trophy,
  FolderCheck,
  MessageSquare,
  CalendarClock,
  LogOut,
  Menu,
  X,
  Mountain,
} from "lucide-react";

interface NavItem {
  id: TrainerView;
  label: string;
  icon: typeof LayoutDashboard;
}

const NAV_ITEMS: NavItem[] = [
  { id: "trainer-dashboard", label: "الرئيسية", icon: LayoutDashboard },
  { id: "trainer-trainees", label: "المتدربون", icon: Users },
  { id: "trainer-score", label: "تسجيل النقاط", icon: ClipboardList },
  { id: "trainer-badges", label: "الشارات", icon: Award },
  { id: "trainer-messages", label: "الرسائل", icon: Mail },
  { id: "trainer-challenges", label: "تحدّي الأسبوع", icon: Trophy },
  { id: "trainer-projects", label: "اعتماد المشاريع", icon: FolderCheck },
  { id: "trainer-peer-reviews", label: "مراجعات الأقران", icon: MessageSquare },
  { id: "trainer-schedule", label: "الجدولة", icon: CalendarClock },
];

export function TrainerShell({ children }: { children: React.ReactNode }) {
  const { user, view, setView, logout } = useGame();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleNav = (id: TrainerView) => {
    setView(id);
    setMenuOpen(false);
  };

  return (
    <div className="min-h-screen mountain-bg flex flex-col" dir="rtl">
      {/* الهيدر الثابت */}
      <header className="sticky top-0 z-50 bg-card/85 backdrop-blur-xl border-b border-amber-500/20">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16 gap-3">
            {/* الشعار + اسم المدرب */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => handleNav("trainer-dashboard")}
                className="flex items-center gap-2"
              >
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-700 flex items-center justify-center glow-gold">
                  <Mountain className="w-5 h-5 text-white" />
                </div>
                <div className="hidden sm:block text-right">
                  <div className="font-black text-amber-100 leading-none text-sm">
                    قمة المدرب
                  </div>
                  <div className="text-[10px] text-amber-300/70 leading-none mt-0.5">
                    لوحة المدرب
                  </div>
                </div>
              </button>

              <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/30">
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-amber-950 font-bold text-xs">
                  {user?.playName?.charAt(0) || "؟"}
                </div>
                <div className="text-right leading-tight">
                  <div className="text-xs font-bold text-amber-100">
                    {user?.realName || "مدرب"}
                  </div>
                  <div className="text-[10px] text-amber-300/70">مدرب الدفعة</div>
                </div>
              </div>
            </div>

            {/* أزرار التحكم */}
            <div className="flex items-center gap-1">
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="lg:hidden p-2 rounded-lg hover:bg-amber-500/10 text-amber-200 transition-colors"
                aria-label="القائمة"
              >
                {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
              <button
                onClick={logout}
                className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-rose-500/10 text-rose-300 transition-colors text-sm font-semibold"
                title="تسجيل الخروج"
              >
                <LogOut className="w-5 h-5" />
                <span className="hidden sm:inline">خروج</span>
              </button>
            </div>
          </div>

          {/* شريط التنقل العلوي - ديسكتوب */}
          <nav className="hidden lg:flex gap-1 pb-2 overflow-x-auto custom-scroll">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNav(item.id)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-semibold transition-all whitespace-nowrap ${
                    active
                      ? "bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm shadow-amber-500/10"
                      : "text-muted-foreground hover:text-amber-200 hover:bg-amber-500/5 border border-transparent"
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
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="lg:hidden border-t border-amber-500/20 overflow-hidden"
            >
              <div className="container mx-auto px-4 py-3 grid grid-cols-2 gap-2">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = view === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleNav(item.id)}
                      className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                        active
                          ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                          : "text-muted-foreground hover:text-amber-200 bg-background/40 border border-transparent"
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
        </AnimatePresence>
      </header>

      {/* المحتوى */}
      <main className="flex-1 container mx-auto px-4 py-6 w-full">{children}</main>

      {/* الفوتر */}
      <footer className="border-t border-amber-500/20 bg-card/40 backdrop-blur mt-8">
        <div className="container mx-auto px-4 py-4 text-center text-xs text-muted-foreground">
          لوحة المدرب — قمة المدرب | رحلة المدرب TOT — جميع الحقوق محفوظة 2026
        </div>
      </footer>
    </div>
  );
}
