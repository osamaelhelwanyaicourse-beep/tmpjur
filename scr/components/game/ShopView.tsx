"use client";

import { useGame } from "@/lib/store";
import { motion } from "framer-motion";
import { useState } from "react";
import { toast } from "sonner";
import { Coins, Loader2, CheckCircle2, Sparkles } from "lucide-react";
import {
  SIDE_TASKS,
  SHOP_ITEMS,
  MOTIVATION_TOOLS,
} from "@/lib/game-config";

export function ShopView() {
  const { user, shopPurchases, sideTasksCompleted, refreshAfterAction } =
    useGame();
  const [tab, setTab] = useState<"shop" | "tasks" | "tools">("shop");

  if (!user) return null;

  return (
    <div className="space-y-6">
      {/* رأس المتجر */}
      <div className="bg-gradient-to-l from-yellow-500/15 to-transparent border border-yellow-500/30 rounded-2xl p-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-black text-amber-100">🛒 متجر العملات</h1>
            <p className="text-sm text-muted-foreground mt-1">
              عملة لكل 10 نقاط خبرة. اصرفها بحكمة!
            </p>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 bg-yellow-500/10 border border-yellow-500/30 rounded-xl">
            <Coins className="w-5 h-5 text-yellow-300" />
            <span className="text-2xl font-black text-yellow-300">
              {user.coins}
            </span>
            <span className="text-sm text-muted-foreground">عملة</span>
          </div>
        </div>
      </div>

      {/* تبويبات */}
      <div className="flex flex-wrap gap-2 justify-center">
        {[
          { id: "shop" as const, label: "🛍️ المتجر" },
          { id: "tasks" as const, label: "📋 المهام الجانبية" },
          { id: "tools" as const, label: "⚡ أدوات التحفيز" },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
              tab === t.id
                ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                : "bg-card/40 text-muted-foreground hover:text-amber-200"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "shop" && (
        <ShopTab
          user={user}
          shopPurchases={shopPurchases}
          onPurchase={refreshAfterAction}
        />
      )}

      {tab === "tasks" && (
        <TasksTab
          completed={sideTasksCompleted}
          onComplete={refreshAfterAction}
        />
      )}

      {tab === "tools" && <ToolsTab />}
    </div>
  );
}

function ShopTab({
  user,
  shopPurchases,
  onPurchase,
}: {
  user: any;
  shopPurchases: any[];
  onPurchase: () => Promise<void>;
}) {
  const [loadingItem, setLoadingItem] = useState<string | null>(null);

  async function buy(item: any) {
    if (user.coins < item.price) {
      toast.error("عملات غير كافية");
      return;
    }
    setLoadingItem(item.code);
    try {
      const res = await fetch("/api/game/shop", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemCode: item.code }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "خطأ");
        return;
      }
      toast.success(`✓ تم شراء ${item.name}!`);
      if (item.code === "extra_joker") {
        toast.success(`🃏 حصلت على جوكر إضافي!`);
      }
      await onPurchase();
    } catch (e) {
      toast.error("خطأ");
    } finally {
      setLoadingItem(null);
    }
  }

  const purchasedCodes = new Set(shopPurchases.map((p: any) => p.itemCode));

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {SHOP_ITEMS.map((item) => {
        const purchased = purchasedCodes.has(item.code);
        const affordable = user.coins >= item.price;
        return (
          <motion.div
            key={item.code}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-card/60 backdrop-blur border border-amber-500/20 rounded-2xl p-5 flex items-center gap-4"
          >
            <div className="text-4xl">{item.icon}</div>
            <div className="flex-1">
              <div className="font-bold text-amber-100">{item.name}</div>
              <div className="text-xs text-muted-foreground">
                {item.description}
              </div>
              <div className="flex items-center gap-1 mt-2">
                <Coins className="w-4 h-4 text-yellow-300" />
                <span className="font-bold text-yellow-300">{item.price}</span>
              </div>
            </div>
            {purchased ? (
              <div className="text-emerald-300 text-sm flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" />
                مشترى
              </div>
            ) : (
              <button
                onClick={() => buy(item)}
                disabled={!affordable || loadingItem === item.code}
                className={`px-4 py-2 rounded-lg font-bold text-sm transition-all ${
                  affordable
                    ? "bg-gradient-to-r from-amber-500 to-orange-600 text-white hover:scale-105"
                    : "bg-background/50 text-muted-foreground cursor-not-allowed"
                }`}
              >
                {loadingItem === item.code ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  "شراء"
                )}
              </button>
            )}
          </motion.div>
        );
      })}
    </div>
  );
}

function TasksTab({
  completed,
  onComplete,
}: {
  completed: Record<string, any>;
  onComplete: () => Promise<void>;
}) {
  const [loadingTask, setLoadingTask] = useState<string | null>(null);

  async function completeTask(task: any) {
    setLoadingTask(task.code);
    try {
      const res = await fetch("/api/game/side-task", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ taskCode: task.code }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "خطأ");
        return;
      }
      toast.success(`✓ +${task.points} XP من "${task.name}"`);
      if (data.rankUp) {
        toast.success(`🎉 ترقية! ${data.rankUp.name}`);
      }
      await onComplete();
    } catch (e) {
      toast.error("خطأ");
    } finally {
      setLoadingTask(null);
    }
  }

  return (
    <div className="space-y-4">
      <div className="bg-card/60 backdrop-blur border border-amber-500/20 rounded-2xl p-4 text-sm text-muted-foreground">
        📌 المهام الجانبية اختيارية (سقف 400 نقطة مع الشارات). تساعدك على كسب نقاط
        إضافية وتسريع صعودك نحو الرتبة التالية.
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {SIDE_TASKS.map((task) => {
          const done = !!completed[task.code];
          return (
            <div
              key={task.code}
              className={`bg-card/60 backdrop-blur border rounded-2xl p-5 ${
                done
                  ? "border-emerald-500/30 bg-emerald-500/5"
                  : "border-amber-500/20"
              }`}
            >
              <div className="flex items-start justify-between mb-2">
                <div>
                  <div className="font-bold text-amber-100">{task.name}</div>
                  <div className="text-xs text-muted-foreground mt-1">
                    {task.description}
                  </div>
                </div>
                <div className="text-left">
                  <div className="font-bold text-amber-300">+{task.points}</div>
                  <div className="text-[10px] text-muted-foreground">XP</div>
                </div>
              </div>
              {done ? (
                <div className="text-emerald-300 text-sm flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" /> مكتملة
                </div>
              ) : (
                <button
                  onClick={() => completeTask(task)}
                  disabled={loadingTask === task.code}
                  className="w-full py-2 mt-2 bg-amber-500/20 border border-amber-500/40 text-amber-200 rounded-lg text-sm font-bold hover:bg-amber-500/30 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {loadingTask === task.code ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      إتمام المهمة
                    </>
                  )}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ToolsTab() {
  return (
    <div className="space-y-4">
      <div className="bg-card/60 backdrop-blur border border-amber-500/20 rounded-2xl p-4 text-sm text-muted-foreground">
        ⚡ أدوات التحفيز المصاحبة — تفعّل تلقائيًا حسب تقدمك في اللعبة
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {MOTIVATION_TOOLS.map((tool) => (
          <div
            key={tool.code}
            className="bg-card/60 backdrop-blur border border-amber-500/20 rounded-2xl p-5 flex items-center gap-4"
          >
            <div className="text-3xl">{tool.icon}</div>
            <div className="flex-1">
              <div className="font-bold text-amber-100">{tool.name}</div>
              <div className="text-xs text-muted-foreground">
                {tool.description}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
