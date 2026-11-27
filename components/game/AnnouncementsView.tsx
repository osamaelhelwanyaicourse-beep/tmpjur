"use client";

import { useEffect, useState, useCallback } from "react";
import { useGame } from "@/lib/store";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  Megaphone,
  RefreshCw,
  Loader2,
  Pin,
  Calendar,
  User as UserIcon,
  Sparkles,
  Trophy,
  PartyPopper,
  Inbox,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge as UiBadge } from "@/components/ui/badge";
import { ROLE_LABELS } from "@/lib/game-config";
import { getCamp } from "@/lib/game-config";

interface Announcement {
  id: string;
  title: string;
  content: string;
  type: string; // general | weekly_challenge | trainer_week | celebration
  campId: number | null;
  isPinned: boolean;
  expiresAt: string | null;
  createdAt: string;
  user: {
    id: string;
    playName: string;
    realName: string;
    role: "trainee" | "trainer" | "coordinator";
  };
}

const TYPE_META: Record<
  string,
  { icon: React.ReactNode; label: string; color: string }
> = {
  general: {
    icon: <Megaphone className="w-4 h-4" />,
    label: "عام",
    color: "text-amber-300 bg-amber-500/15 border-amber-500/30",
  },
  weekly_challenge: {
    icon: <Sparkles className="w-4 h-4" />,
    label: "تحدّي الأسبوع",
    color: "text-emerald-300 bg-emerald-500/15 border-emerald-500/30",
  },
  trainer_week: {
    icon: <Trophy className="w-4 h-4" />,
    label: "مدرب الأسبوع",
    color: "text-yellow-300 bg-yellow-500/15 border-yellow-500/30",
  },
  celebration: {
    icon: <PartyPopper className="w-4 h-4" />,
    label: "احتفال",
    color: "text-rose-300 bg-rose-500/15 border-rose-500/30",
  },
};

export function AnnouncementsView() {
  const { user, refreshAfterAction } = useGame();
  const [items, setItems] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [readIds, setReadIds] = useState<Set<string>>(new Set());

  const fetchAll = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    try {
      const res = await fetch("/api/game/announcements");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "تعذّر تحميل الإعلانات");
      setItems(data.announcements || []);
    } catch (e: any) {
      if (!silent) toast.error(e?.message || "تعذّر تحميل الإعلانات");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  async function markRead(id: string) {
    // تعليم محلي فقط (الإشعارات المرتبطة تُدار في صفحة الإشعارات)
    setReadIds((prev) => new Set(prev).add(id));
    toast.success("تم التحديد كمقروء");
    await refreshAfterAction();
  }

  const pinned = items.filter((a) => a.isPinned);
  const regular = items.filter((a) => !a.isPinned);

  return (
    <div className="space-y-6" dir="rtl">
      {/* الرأس */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between flex-wrap gap-3"
      >
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-amber-100 flex items-center gap-2">
            <Megaphone className="w-6 h-6 text-amber-400" />
            الإعلانات
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            آخر إعلانات المدرّبين والمنسّقين — المثبّت أولًا
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => fetchAll(true)}
          disabled={refreshing}
          className="border-amber-500/30 text-amber-200 hover:bg-amber-500/10"
        >
          {refreshing ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <RefreshCw className="w-4 h-4" />
          )}
          تحديث
        </Button>
      </motion.div>

      {/* قائمة الإعلانات */}
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-28 rounded-xl bg-card/60 border border-amber-500/15 animate-pulse"
            />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="bg-card/60 border border-amber-500/20 rounded-2xl p-10 text-center">
          <Inbox className="w-12 h-12 mx-auto mb-3 text-amber-400/40" />
          <div className="text-amber-100 font-bold mb-1">لا توجد إعلانات حاليًا</div>
          <div className="text-sm text-muted-foreground">
            ستظهر هنا إعلانات المدرّبين وتحديات الأسبوع فور نشرها
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* المثبّت */}
          {pinned.length > 0 && (
            <div className="space-y-3">
              <SectionLabel
                icon={<Pin className="w-3.5 h-3.5" />}
                text={`إعلانات مثبّتة (${pinned.length})`}
              />
              <AnimatePresence initial={false}>
                {pinned.map((a) => (
                  <AnnouncementCard
                    key={a.id}
                    a={a}
                    isRead={readIds.has(a.id)}
                    onMarkRead={markRead}
                    highlight
                  />
                ))}
              </AnimatePresence>
            </div>
          )}

          {/* العادية */}
          {regular.length > 0 && (
            <div className="space-y-3">
              {pinned.length > 0 && (
                <SectionLabel
                  icon={<Megaphone className="w-3.5 h-3.5" />}
                  text={`الإعلانات الأخيرة (${regular.length})`}
                />
              )}
              <AnimatePresence initial={false}>
                {regular.map((a) => (
                  <AnnouncementCard
                    key={a.id}
                    a={a}
                    isRead={readIds.has(a.id)}
                    onMarkRead={markRead}
                  />
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function SectionLabel({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div className="flex items-center gap-2 text-xs text-amber-200/80 font-bold">
      {icon}
      {text}
      <div className="flex-1 h-px bg-amber-500/15" />
    </div>
  );
}

function AnnouncementCard({
  a,
  isRead,
  onMarkRead,
  highlight,
}: {
  a: Announcement;
  isRead: boolean;
  onMarkRead: (id: string) => void;
  highlight?: boolean;
}) {
  const meta = TYPE_META[a.type] || TYPE_META.general;
  const camp = a.campId ? getCamp(a.campId) : null;
  const isExpired = a.expiresAt ? new Date(a.expiresAt).getTime() < Date.now() : false;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: isExpired ? 0.5 : 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98 }}
      className={`rounded-2xl p-4 sm:p-5 border bg-card/60 backdrop-blur transition-all ${
        highlight
          ? "border-amber-400/60 bg-gradient-to-l from-amber-500/10 to-yellow-600/5 glow-gold"
          : isRead
          ? "border-amber-500/15"
          : "border-amber-500/30 hover:border-amber-500/50"
      }`}
    >
      <div className="flex items-start gap-3">
        {/* أيقونة النوع */}
        <div
          className={`flex items-center justify-center w-11 h-11 rounded-xl border shrink-0 ${meta.color}`}
        >
          {meta.icon}
        </div>

        {/* المحتوى */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 flex-wrap mb-1">
            <div className="flex items-center gap-2 flex-wrap">
              <UiBadge
                className={`${meta.color} text-[10px] px-2 py-0.5`}
              >
                {meta.label}
              </UiBadge>
              {a.isPinned && (
                <UiBadge className="bg-amber-500/20 text-amber-200 border-amber-500/40 text-[10px] px-2 py-0.5">
                  <Pin className="w-3 h-3" />
                  مثبّت
                </UiBadge>
              )}
              {camp && (
                <UiBadge className="bg-emerald-500/15 text-emerald-200 border-emerald-500/30 text-[10px] px-2 py-0.5">
                  {camp.icon} {camp.name}
                </UiBadge>
              )}
              {isExpired && (
                <UiBadge className="bg-muted/40 text-muted-foreground border-amber-500/10 text-[10px] px-2 py-0.5">
                  منتهي
                </UiBadge>
              )}
            </div>
            <button
              onClick={() => onMarkRead(a.id)}
              disabled={isRead}
              className={`text-[11px] transition-colors ${
                isRead
                  ? "text-muted-foreground/50 cursor-default"
                  : "text-amber-300 hover:text-amber-200"
              }`}
            >
              {isRead ? "✓ مقروء" : "تحديد كمقروء"}
            </button>
          </div>

          <h3 className="text-base sm:text-lg font-black text-amber-100 mb-1">
            {a.title}
          </h3>
          <p className="text-sm text-foreground/80 whitespace-pre-wrap leading-relaxed">
            {a.content}
          </p>

          {/* ميتا */}
          <div className="flex items-center gap-4 mt-3 flex-wrap text-[11px] text-muted-foreground">
            <span className="flex items-center gap-1">
              <UserIcon className="w-3 h-3" />
              {a.user?.playName || a.user?.realName || "غير معروف"}
              {a.user && (
                <span className="text-muted-foreground/60">
                  ({ROLE_LABELS[a.user.role]})
                </span>
              )}
            </span>
            <span className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              {new Date(a.createdAt).toLocaleString("ar-EG", {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
