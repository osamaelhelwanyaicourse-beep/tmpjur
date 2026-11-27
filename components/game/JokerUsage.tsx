"use client";

import { useState } from "react";
import { useGame } from "@/lib/store";
import { toast } from "sonner";
import { Loader2, Sparkles, Clock, MessageSquare, RotateCcw } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export function JokerUsage() {
  const { user, refreshAfterAction } = useGame();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [type, setType] = useState<"extension" | "consultation" | "retry">(
    "extension"
  );
  const [context, setContext] = useState("");

  if (!user) return null;

  async function useJoker() {
    if (user!.jokersRemaining <= 0) {
      toast.error("لا توجد جوكرات متبقية");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/game/joker", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, context }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "خطأ");
        return;
      }
      toast.success(data.message || "تم استخدام الجوكر");
      await refreshAfterAction();
      setOpen(false);
      setContext("");
    } catch {
      toast.error("خطأ");
    } finally {
      setLoading(false);
    }
  }

  const types = [
    {
      id: "extension" as const,
      name: "تمديد موعد",
      desc: "تمديد 24 ساعة لمهمة",
      icon: Clock,
    },
    {
      id: "consultation" as const,
      name: "استشارة 10 دقائق",
      desc: "حجز استشارة مع المدرب",
      icon: MessageSquare,
    },
    {
      id: "retry" as const,
      name: "إعادة محاولة",
      desc: "إعادة محاولة مهمة جلسة",
      icon: RotateCcw,
    },
  ];

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          disabled={user.jokersRemaining <= 0}
          className="w-full p-4 bg-gradient-to-r from-violet-500/15 to-purple-700/10 border border-violet-500/30 rounded-xl text-right hover:border-violet-500/50 transition-colors disabled:opacity-50 flex items-center gap-3"
        >
          <div className="text-3xl">🃏</div>
          <div className="flex-1">
            <div className="font-bold text-violet-200 text-sm">استخدام جوكر</div>
            <div className="text-xs text-muted-foreground">
              لديك {user.jokersRemaining} جوكر متبقّي
            </div>
          </div>
          {user.jokersRemaining > 0 && (
            <Sparkles className="w-4 h-4 text-violet-300" />
          )}
        </button>
      </DialogTrigger>
      <DialogContent className="bg-card border-amber-500/30 max-w-md">
        <DialogHeader>
          <DialogTitle className="text-amber-100">استخدام جوكر</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-3 text-xs text-amber-200">
            ⚠️ الجوكر لا يُستخدم في البوابات. لديك {user.jokersRemaining} جوكر متبقّي.
          </div>

          <div>
            <label className="block text-xs text-amber-200/80 mb-2">نوع الاستخدام</label>
            <div className="grid grid-cols-3 gap-2">
              {types.map((t) => {
                const Icon = t.icon;
                const active = type === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => setType(t.id)}
                    className={`p-3 rounded-lg border-2 text-center transition-all ${
                      active
                        ? "bg-violet-500/20 border-violet-500/50 text-violet-200"
                        : "bg-background/40 border-amber-500/10 text-muted-foreground"
                    }`}
                  >
                    <Icon className="w-4 h-4 mx-auto mb-1" />
                    <div className="text-xs font-bold">{t.name}</div>
                  </button>
                );
              })}
            </div>
            <div className="text-[10px] text-muted-foreground mt-2 text-center">
              {types.find((t) => t.id === type)?.desc}
            </div>
          </div>

          <div>
            <label className="block text-xs text-amber-200/80 mb-1.5">
              السياق (مهمة/جلسة)
            </label>
            <input
              value={context}
              onChange={(e) => setContext(e.target.value)}
              placeholder="مثال: الجلسة 3 - مهمة الافتتاحية"
              className="w-full bg-background/50 border border-amber-500/20 rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-amber-500/50"
            />
          </div>

          <button
            onClick={useJoker}
            disabled={loading || user.jokersRemaining <= 0}
            className="w-full py-2.5 bg-gradient-to-r from-violet-500 to-purple-700 text-white font-bold rounded-lg hover:scale-[1.02] transition-transform disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                استخدام الجوكر ({user.jokersRemaining} متبقّي)
              </>
            )}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
