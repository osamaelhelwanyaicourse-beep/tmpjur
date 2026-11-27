"use client";

import { useGame } from "@/lib/store";
import { motion } from "framer-motion";
import { Bell, Check, BellOff, Trash2 } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";

export function NotificationsView() {
  const { notifications, refreshAfterAction } = useGame();
  const [loading, setLoading] = useState(false);

  async function markAllRead() {
    setLoading(true);
    try {
      await fetch("/api/game/notifications", { method: "POST" });
      toast.success("تم تعليم الكل كمقروء");
      await refreshAfterAction();
    } catch (e) {
      toast.error("خطأ");
    } finally {
      setLoading(false);
    }
  }

  async function markRead(id: string) {
    try {
      await fetch("/api/game/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notificationId: id }),
      });
      await refreshAfterAction();
    } catch (e) {}
  }

  const unread = notifications.filter((n: any) => !n.read).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-black text-amber-100 flex items-center gap-2">
            <Bell className="w-6 h-6" />
            الإشعارات
          </h1>
          <p className="text-sm text-muted-foreground">
            {unread} غير مقروء من {notifications.length} رسالة
          </p>
        </div>
        {unread > 0 && (
          <button
            onClick={markAllRead}
            disabled={loading}
            className="px-4 py-2 bg-amber-500/20 border border-amber-500/40 text-amber-200 rounded-lg text-sm font-semibold hover:bg-amber-500/30"
          >
            تعليم الكل كمقروء
          </button>
        )}
      </div>

      <div className="space-y-3 max-w-2xl mx-auto">
        {notifications.length === 0 ? (
          <div className="bg-card/60 border border-amber-500/20 rounded-2xl p-8 text-center text-muted-foreground">
            <BellOff className="w-10 h-10 mx-auto mb-3 opacity-50" />
            لا توجد إشعارات بعد
          </div>
        ) : (
          notifications.map((n: any) => (
            <motion.div
              key={n.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`p-4 rounded-xl border ${
                n.read
                  ? "bg-card/40 border-amber-500/10 opacity-70"
                  : "bg-amber-500/10 border-amber-500/30"
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="text-2xl flex-shrink-0">
                  {n.type === "gate_passed"
                    ? "🎉"
                    : n.type === "stumble"
                    ? "💪"
                    : n.type === "excellence"
                    ? "⭐"
                    : n.type === "absence"
                    ? "👋"
                    : n.type === "rank_up"
                    ? "📈"
                    : n.type === "badge_earned"
                    ? "🏅"
                    : "🔔"}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <div className="font-bold text-amber-100 text-sm">
                      {n.title}
                    </div>
                    {!n.read && (
                      <button
                        onClick={() => markRead(n.id)}
                        className="text-xs text-amber-300 hover:text-amber-200"
                      >
                        تحديد كمقروء
                      </button>
                    )}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {n.message}
                  </div>
                  <div className="text-[10px] text-muted-foreground/60 mt-2">
                    {new Date(n.createdAt).toLocaleString("ar-EG")}
                  </div>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
