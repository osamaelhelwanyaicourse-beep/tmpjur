"use client";

import { useEffect, useState, useCallback } from "react";
import { useGame } from "@/lib/store";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  HandHeart,
  Plus,
  Loader2,
  RefreshCw,
  LifeBuoy,
  Hand,
  CheckCircle2,
  Clock,
  User as UserIcon,
  MessageSquare,
  Calendar,
  CircleDashed,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge as UiBadge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface HelpRequest {
  id: string;
  topic: string;
  description: string;
  status: string; // open | claimed | fulfilled
  pointsAwarded: number;
  createdAt: string;
  fulfilledAt: string | null;
  seeker: { id: string; playName: string; realName: string };
  helper: { id: string; playName: string; realName: string } | null;
}

export function HelpView() {
  const { user, refreshAfterAction } = useGame();
  const [openReqs, setOpenReqs] = useState<HelpRequest[]>([]);
  const [myClaimed, setMyClaimed] = useState<HelpRequest[]>([]);
  const [fulfilled, setFulfilled] = useState<HelpRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [creating, setCreating] = useState(false);
  const [topic, setTopic] = useState("");
  const [description, setDescription] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [actioningId, setActioningId] = useState<string | null>(null);

  const fetchAll = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    try {
      const [openRes, claimedRes, doneRes] = await Promise.all([
        fetch("/api/game/help?status=open"),
        fetch("/api/game/help?status=claimed"),
        fetch("/api/game/help?status=fulfilled"),
      ]);
      const [openData, claimedData, doneData] = await Promise.all([
        openRes.json(),
        claimedRes.json(),
        doneRes.json(),
      ]);
      if (!openRes.ok) throw new Error(openData.error || "خطأ");
      setOpenReqs(openData.requests || []);
      setMyClaimed(claimedData.requests || []);
      setFulfilled(doneData.requests || []);
    } catch (e: any) {
      if (!silent) toast.error(e?.message || "تعذّر تحميل الطلبات");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  async function handleCreate() {
    if (!topic.trim() || !description.trim()) {
      toast.error("الموضوع والوصف مطلوبان");
      return;
    }
    setCreating(true);
    try {
      const res = await fetch("/api/game/help", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: topic.trim(), description: description.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "تعذّر إنشاء الطلب");
      toast.success("تم نشر طلب المساعدة");
      setTopic("");
      setDescription("");
      setDialogOpen(false);
      await fetchAll(true);
      await refreshAfterAction();
    } catch (e: any) {
      toast.error(e?.message || "تعذّر إنشاء الطلب");
    } finally {
      setCreating(false);
    }
  }

  async function handleAction(reqId: string, action: "claim" | "fulfill") {
    setActioningId(reqId);
    try {
      const res = await fetch("/api/game/help", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requestId: reqId, action }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "تعذّر تنفيذ الإجراء");
      toast.success(action === "claim" ? "تم الإمساك بالطلب" : "تم إنجاز الطلب (+15 XP)");
      await fetchAll(true);
      await refreshAfterAction();
    } catch (e: any) {
      toast.error(e?.message || "تعذّر تنفيذ الإجراء");
    } finally {
      setActioningId(null);
    }
  }

  // طلباتي المفتوحة (التي أنشأتها ولم تُنجز بعد)
  const myOpenRequests = openReqs.filter((r) => r.seeker.id === user?.id);
  const othersOpenRequests = openReqs.filter((r) => r.seeker.id !== user?.id);
  const myInProgress = myClaimed.filter((r) => r.helper?.id === user?.id);
  const myFulfilled = fulfilled.filter((r) => r.helper?.id === user?.id);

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
            <LifeBuoy className="w-6 h-6 text-amber-400" />
            نظام المساعدة
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            اطلب المساعدة أو ساعد زميلًا — كل مساعدة منجزة تمنحك +15 XP
          </p>
        </div>
        <div className="flex items-center gap-2">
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
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-to-l from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white font-bold">
                <Plus className="w-4 h-4" />
                طلب مساعدة
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-amber-500/30">
              <DialogHeader>
                <DialogTitle className="text-amber-100 flex items-center gap-2">
                  <HandHeart className="w-5 h-5 text-amber-400" />
                  طلب مساعدة جديد
                </DialogTitle>
                <DialogDescription>
                  صف موضوعك ومشكلتك — سيراها كل المتدربين ويستطيع أي منهم الإمساك بها
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-3">
                <div>
                  <Label className="text-amber-200 text-xs mb-1.5 block">
                    الموضوع
                  </Label>
                  <Input
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="مثال: صعوبة في بناء مصفوفة المواءمة"
                    className="bg-background/40 border-amber-500/20 text-amber-100"
                    maxLength={120}
                  />
                </div>
                <div>
                  <Label className="text-amber-200 text-xs mb-1.5 block">
                    الوصف
                  </Label>
                  <Textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="اشرح مشكلتك بالتفصيل — كلما أوضحت أكثر، كلما حصلت على مساعدة أدق"
                    className="bg-background/40 border-amber-500/20 text-amber-100 min-h-28"
                    maxLength={600}
                  />
                  <div className="text-[10px] text-muted-foreground/70 mt-1 text-left">
                    {description.length} / 600
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setDialogOpen(false)}
                  className="border-amber-500/30 text-amber-200 hover:bg-amber-500/10"
                >
                  إلغاء
                </Button>
                <Button
                  onClick={handleCreate}
                  disabled={creating || !topic.trim() || !description.trim()}
                  className="bg-gradient-to-l from-amber-500 to-orange-600 text-white font-bold"
                >
                  {creating ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <HandHeart className="w-4 h-4" />
                  )}
                  نشر الطلب
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </motion.div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-28 rounded-xl bg-card/60 border border-amber-500/15 animate-pulse"
            />
          ))}
        </div>
      ) : (
        <>
          {/* طلباتي المفتوحة */}
          {myOpenRequests.length > 0 && (
            <Section
              title="طلباتي المعلّقة"
              icon={<Clock className="w-4 h-4" />}
              count={myOpenRequests.length}
              color="amber"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {myOpenRequests.map((r) => (
                  <RequestCard
                    key={r.id}
                    r={r}
                    variant="mine-open"
                    actioningId={actioningId}
                  />
                ))}
              </div>
            </Section>
          )}

          {/* طلباتي قيد المعالجة */}
          {myInProgress.length > 0 && (
            <Section
              title="طلبات أساعد فيها الآن"
              icon={<Hand className="w-4 h-4" />}
              count={myInProgress.length}
              color="emerald"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {myInProgress.map((r) => (
                  <RequestCard
                    key={r.id}
                    r={r}
                    variant="claiming"
                    onFulfill={() => handleAction(r.id, "fulfill")}
                    actioningId={actioningId}
                  />
                ))}
              </div>
            </Section>
          )}

          {/* الطلبات المفتوحة من الآخرين */}
          <Section
            title="طلبات المساعدة المفتوحة"
            icon={<HandHeart className="w-4 h-4" />}
            count={othersOpenRequests.length}
            color="amber"
          >
            {othersOpenRequests.length === 0 ? (
              <div className="bg-card/60 border border-amber-500/15 rounded-xl p-6 text-center text-sm text-muted-foreground">
                <CircleDashed className="w-8 h-8 mx-auto mb-2 opacity-50" />
                لا توجد طلبات مفتوحة من الزملاء حاليًا
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {othersOpenRequests.map((r) => (
                  <RequestCard
                    key={r.id}
                    r={r}
                    variant="open"
                    onClaim={() => handleAction(r.id, "claim")}
                    actioningId={actioningId}
                  />
                ))}
              </div>
            )}
          </Section>

          {/* الطلبات المكتملة */}
          <Section
            title="طلبات المساعدة المكتملة"
            icon={<CheckCircle2 className="w-4 h-4" />}
            count={fulfilled.length}
            color="emerald"
            collapsible
          >
            {fulfilled.length === 0 ? (
              <div className="bg-card/60 border border-amber-500/15 rounded-xl p-6 text-center text-sm text-muted-foreground">
                لا توجد طلبات مكتملة بعد
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-96 overflow-y-auto custom-scroll">
                {fulfilled.map((r) => (
                  <RequestCard
                    key={r.id}
                    r={r}
                    variant="fulfilled"
                    isMine={r.helper?.id === user?.id || r.seeker.id === user?.id}
                    actioningId={actioningId}
                  />
                ))}
              </div>
            )}
          </Section>
        </>
      )}
    </div>
  );
}

function Section({
  title,
  icon,
  count,
  color,
  children,
  collapsible,
}: {
  title: string;
  icon: React.ReactNode;
  count: number;
  color: "amber" | "emerald";
  children: React.ReactNode;
  collapsible?: boolean;
}) {
  const [open, setOpen] = useState(!collapsible);
  return (
    <div className="space-y-3">
      <button
        onClick={() => collapsible && setOpen(!open)}
        className="flex items-center gap-2 text-sm font-bold text-amber-200/90 w-full text-right"
      >
        <span
          className={`flex items-center justify-center w-7 h-7 rounded-lg ${
            color === "amber"
              ? "bg-amber-500/15 text-amber-300"
              : "bg-emerald-500/15 text-emerald-300"
          }`}
        >
          {icon}
        </span>
        <span>{title}</span>
        <UiBadge className="bg-muted/40 text-muted-foreground border-amber-500/15 text-[10px]">
          {count}
        </UiBadge>
        {collapsible && (
          <span className="text-xs text-muted-foreground/70 mr-auto">
            {open ? "إخفاء" : "عرض"}
          </span>
        )}
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

type Variant = "mine-open" | "open" | "claiming" | "fulfilled";

function RequestCard({
  r,
  variant,
  onClaim,
  onFulfill,
  isMine,
  actioningId,
}: {
  r: HelpRequest;
  variant: Variant;
  onClaim?: () => void;
  onFulfill?: () => void;
  isMine?: boolean;
  actioningId?: string | null;
}) {
  const isBusy = actioningId === r.id;

  const cardClass = {
    "mine-open": "border-amber-500/30 bg-amber-500/5",
    open: "border-amber-500/20 bg-card/60",
    claiming: "border-emerald-500/30 bg-emerald-500/5",
    fulfilled: "border-emerald-500/20 bg-card/40",
  }[variant];

  const statusBadge = {
    "mine-open": (
      <UiBadge className="bg-amber-500/15 text-amber-300 border-amber-500/30 text-[10px]">
        <Clock className="w-3 h-3" /> بانتظار مساعد
      </UiBadge>
    ),
    open: (
      <UiBadge className="bg-amber-500/15 text-amber-300 border-amber-500/30 text-[10px]">
        مفتوح
      </UiBadge>
    ),
    claiming: (
      <UiBadge className="bg-emerald-500/15 text-emerald-300 border-emerald-500/30 text-[10px]">
        <Hand className="w-3 h-3" /> قيد المساعدة
      </UiBadge>
    ),
    fulfilled: (
      <UiBadge className="bg-emerald-500/15 text-emerald-300 border-emerald-500/30 text-[10px]">
        <CheckCircle2 className="w-3 h-3" /> مكتمل
      </UiBadge>
    ),
  }[variant];

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      className={`rounded-xl p-4 border ${cardClass}`}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <h4 className="font-bold text-amber-100 text-sm leading-snug">{r.topic}</h4>
        {statusBadge}
      </div>
      <p className="text-xs text-muted-foreground whitespace-pre-wrap mb-3 line-clamp-4">
        {r.description}
      </p>

      <div className="flex items-center gap-3 flex-wrap text-[11px] text-muted-foreground mb-3">
        <span className="flex items-center gap-1">
          <UserIcon className="w-3 h-3" />
          {r.seeker.playName || r.seeker.realName}
        </span>
        {r.helper && (
          <span className="flex items-center gap-1 text-emerald-300/80">
            <Hand className="w-3 h-3" />
            {r.helper.playName || r.helper.realName}
          </span>
        )}
        <span className="flex items-center gap-1">
          <Calendar className="w-3 h-3" />
          {new Date(r.createdAt).toLocaleDateString("ar-EG")}
        </span>
      </div>

      {/* أزرار الإجراءات */}
      {variant === "open" && onClaim && (
        <Button
          size="sm"
          onClick={onClaim}
          disabled={isBusy}
          className="w-full bg-gradient-to-l from-emerald-500 to-teal-600 text-white font-bold hover:from-emerald-600 hover:to-teal-700 h-8 text-xs"
        >
          {isBusy ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Hand className="w-3.5 h-3.5" />
          )}
          أنا أساعد
        </Button>
      )}
      {variant === "claiming" && onFulfill && (
        <Button
          size="sm"
          onClick={onFulfill}
          disabled={isBusy}
          className="w-full bg-gradient-to-l from-amber-500 to-emerald-600 text-white font-bold hover:opacity-90 h-8 text-xs"
        >
          {isBusy ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <CheckCircle2 className="w-3.5 h-3.5" />
          )}
          تحديد كمنجز (+15 XP)
        </Button>
      )}
      {variant === "mine-open" && (
        <div className="flex items-center justify-center text-[11px] text-amber-300/70 gap-1 py-1">
          <MessageSquare className="w-3 h-3" />
          بانتظار تطوّع زميل للمساعدة
        </div>
      )}
      {variant === "fulfilled" && isMine && r.pointsAwarded > 0 && (
        <div className="flex items-center justify-center text-[11px] text-emerald-300/80 gap-1 py-1">
          <CheckCircle2 className="w-3 h-3" />
          حصلت على +{r.pointsAwarded} XP
        </div>
      )}
    </motion.div>
  );
}
