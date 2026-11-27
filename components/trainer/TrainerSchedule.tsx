"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  CalendarClock,
  Plus,
  RefreshCw,
  Loader2,
  MapPin,
  Link2,
  Video,
  NotebookPen,
  Clock,
  CalendarDays,
  X,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge as UiBadge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { SESSIONS, CAMPS, campBySession, getCamp } from "@/lib/game-config";

interface ScheduledSession {
  id: string;
  sessionId: number;
  title: string;
  scheduledAt: string;
  location?: string | null;
  meetingLink?: string | null;
  notes?: string | null;
  attendanceCount?: number;
  lateCount?: number;
  absentCount?: number;
  createdBy?: { playName?: string; realName?: string } | null;
}

export function TrainerSchedule() {
  const [sessions, setSessions] = useState<ScheduledSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // حقول النموذج
  const [sessionId, setSessionId] = useState<string>("");
  const [scheduledAt, setScheduledAt] = useState<string>("");
  const [location, setLocation] = useState("");
  const [meetingLink, setMeetingLink] = useState("");
  const [notes, setNotes] = useState("");

  const loadSessions = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/game/schedule");
      const data = await res.json();
      setSessions(data.sessions || []);
    } catch (e) {
      console.error(e);
      toast.error("تعذّر تحميل الجدول");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  const resetForm = () => {
    setSessionId("");
    setScheduledAt("");
    setLocation("");
    setMeetingLink("");
    setNotes("");
  };

  const openCreate = () => {
    resetForm();
    setDialogOpen(true);
  };

  const handleCreate = async () => {
    if (!sessionId || !scheduledAt) {
      toast.error("الجلسة والموعد مطلوبان");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/game/schedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: Number(sessionId),
          scheduledAt: new Date(scheduledAt).toISOString(),
          location: location || undefined,
          meetingLink: meetingLink || undefined,
          notes: notes || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "خطأ");
      toast.success("تم إنشاء الجلسة وإشعار المتدربين");
      setDialogOpen(false);
      resetForm();
      loadSessions();
    } catch (e: any) {
      toast.error(e?.message || "تعذّر إنشاء الجلسة");
    } finally {
      setSubmitting(false);
    }
  };

  // الجلسات القادمة والسابقة
  const now = Date.now();
  const upcoming = useMemo(
    () =>
      sessions
        .filter((s) => new Date(s.scheduledAt).getTime() >= now)
        .sort(
          (a, b) =>
            new Date(a.scheduledAt).getTime() -
            new Date(b.scheduledAt).getTime()
        ),
    [sessions, now]
  );
  const past = useMemo(
    () =>
      sessions
        .filter((s) => new Date(s.scheduledAt).getTime() < now)
        .sort(
          (a, b) =>
            new Date(b.scheduledAt).getTime() -
            new Date(a.scheduledAt).getTime()
        ),
    [sessions, now]
  );

  const statCards = [
    {
      label: "إجمالي الجلسات",
      value: sessions.length,
      color: "from-amber-500/20 to-amber-600/10 border-amber-500/30",
      iconColor: "text-amber-300",
    },
    {
      label: "جلسات قادمة",
      value: upcoming.length,
      color: "from-emerald-500/20 to-emerald-600/10 border-emerald-500/30",
      iconColor: "text-emerald-300",
    },
    {
      label: "جلسات منعقدة",
      value: past.length,
      color: "from-yellow-500/20 to-amber-600/10 border-yellow-500/30",
      iconColor: "text-yellow-300",
    },
    {
      label: "من 14 جلسة",
      value: `${sessions.length}/14`,
      color: "from-cyan-500/20 to-emerald-600/10 border-cyan-500/30",
      iconColor: "text-cyan-300",
    },
  ];

  return (
    <div className="space-y-6" dir="rtl">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between flex-wrap gap-2"
      >
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-amber-100">
            جدول الجلسات
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            الجلسات الـ14 المجدولة للبرنامج
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={loadSessions}
            disabled={loading}
            className="border-amber-500/30 text-amber-200 hover:bg-amber-500/10"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            تحديث
          </Button>
          <Button
            size="sm"
            onClick={openCreate}
            className="bg-amber-600 hover:bg-amber-700 text-white"
          >
            <Plus className="w-4 h-4" />
            جلسة جديدة
          </Button>
        </div>
      </motion.div>

      {/* إحصائيات */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {statCards.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <Card className={`bg-gradient-to-br ${s.color} backdrop-blur border`}>
              <CardContent className="py-4">
                <div className={`text-2xl font-black ${s.iconColor}`}>
                  {s.value}
                </div>
                <div className="text-xs sm:text-sm text-muted-foreground mt-1">
                  {s.label}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* الجلسات القادمة */}
      <Card className="bg-card/70 border-amber-500/20">
        <CardHeader className="pb-3">
          <CardTitle className="text-amber-100 text-base flex items-center gap-2">
            <CalendarClock className="w-4 h-4 text-emerald-400" />
            الجلسات القادمة
          </CardTitle>
          <CardDescription>الجلسات المجدولة في المستقبل</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2 max-h-96 overflow-y-auto custom-scroll">
          {loading ? (
            <SkeletonRows />
          ) : upcoming.length === 0 ? (
            <EmptyRow text="لا توجد جلسات قادمة — أنشئ جلسة جديدة" />
          ) : (
            upcoming.map((s) => <SessionCard key={s.id} s={s} upcoming />)
          )}
        </CardContent>
      </Card>

      {/* الجلسات السابقة */}
      {past.length > 0 && (
        <Card className="bg-card/70 border-amber-500/20">
          <CardHeader className="pb-3">
            <CardTitle className="text-amber-100 text-base flex items-center gap-2">
              <CalendarDays className="w-4 h-4 text-yellow-400" />
              الجلسات السابقة
            </CardTitle>
            <CardDescription>
              {past.length} جلسة منعقدة
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 max-h-96 overflow-y-auto custom-scroll">
            {past.map((s) => (
              <SessionCard key={s.id} s={s} />
            ))}
          </CardContent>
        </Card>
      )}

      {/* حوار إنشاء جلسة */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md bg-card border-amber-500/30">
          <DialogHeader>
            <DialogTitle className="text-amber-100 flex items-center gap-2">
              <Plus className="w-5 h-5 text-amber-400" />
              إنشاء جلسة مجدولة
            </DialogTitle>
            <DialogDescription>
              ستُنشأ الجلسة ويُشعَر بها كل المتدربين
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label className="text-amber-200 text-xs mb-1.5 block">
                الجلسة
              </Label>
              <Select value={sessionId} onValueChange={setSessionId}>
                <SelectTrigger className="w-full bg-background/40 border-amber-500/20 text-amber-100">
                  <SelectValue placeholder="اختر الجلسة (1-14)" />
                </SelectTrigger>
                <SelectContent>
                  {SESSIONS.map((s) => {
                    const c = getCamp(s.campId);
                    return (
                      <SelectItem key={s.id} value={String(s.id)}>
                        {c?.icon} {s.title}
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-amber-200 text-xs mb-1.5 block">
                الموعد
              </Label>
              <Input
                type="datetime-local"
                value={scheduledAt}
                onChange={(e) => setScheduledAt(e.target.value)}
                className="bg-background/40 border-amber-500/20 text-amber-100"
              />
            </div>
            <div>
              <Label className="text-amber-200 text-xs mb-1.5 block">
                المكان (حضوري)
              </Label>
              <Input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="مثال: قاعة التدريب - الطابق الثاني"
                className="bg-background/40 border-amber-500/20 text-amber-100"
              />
            </div>
            <div>
              <Label className="text-amber-200 text-xs mb-1.5 block">
                رابط الاجتماع (أونلاين)
              </Label>
              <Input
                value={meetingLink}
                onChange={(e) => setMeetingLink(e.target.value)}
                placeholder="https://meet.google.com/..."
                className="bg-background/40 border-amber-500/20 text-amber-100"
                dir="ltr"
              />
            </div>
            <div>
              <Label className="text-amber-200 text-xs mb-1.5 block">
                ملاحظات
              </Label>
              <Textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="ملاحظات للجلسة..."
                className="bg-background/40 border-amber-500/20 text-amber-100 min-h-20"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              className="border-amber-500/30 text-amber-200 hover:bg-amber-500/10"
              onClick={() => setDialogOpen(false)}
              disabled={submitting}
            >
              <X className="w-4 h-4" />
              إلغاء
            </Button>
            <Button
              className="bg-amber-600 hover:bg-amber-700 text-white"
              onClick={handleCreate}
              disabled={submitting || !sessionId || !scheduledAt}
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Plus className="w-4 h-4" />
              )}
              إنشاء
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function SessionCard({
  s,
  upcoming = false,
}: {
  s: ScheduledSession;
  upcoming?: boolean;
}) {
  const date = new Date(s.scheduledAt);
  const camp = campBySession(s.sessionId);
  return (
    <div className="p-3 rounded-lg bg-background/40 border border-amber-500/10 hover:border-amber-500/30 transition-colors">
      <div className="flex items-start justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-amber-500/20 to-amber-600/10 border border-amber-500/30 flex items-center justify-center text-base shrink-0">
            {camp?.icon || "📅"}
          </div>
          <div className="min-w-0">
            <div className="text-sm font-bold text-amber-100 truncate">
              {s.title}
            </div>
            <div className="text-[11px] text-muted-foreground flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {date.toLocaleString("ar-EG", {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </div>
          </div>
        </div>
        {upcoming && (
          <UiBadge className="bg-emerald-500/20 text-emerald-300 border-emerald-500/40 shrink-0">
            قادمة
          </UiBadge>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-3 mt-2 text-[11px] text-muted-foreground">
        {s.location && (
          <span className="flex items-center gap-1">
            <MapPin className="w-3 h-3 text-amber-400" />
            {s.location}
          </span>
        )}
        {s.meetingLink && (
          <a
            href={s.meetingLink}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-cyan-300 hover:underline"
            dir="ltr"
          >
            <Video className="w-3 h-3" />
            رابط الاجتماع
          </a>
        )}
        {s.notes && (
          <span className="flex items-center gap-1">
            <NotebookPen className="w-3 h-3 text-amber-400" />
            <span className="line-clamp-1 max-w-[12rem]">{s.notes}</span>
          </span>
        )}
        {s.createdBy?.playName && (
          <span className="flex items-center gap-1">
            <Link2 className="w-3 h-3 text-amber-400" />
            بواسطة {s.createdBy.playName}
          </span>
        )}
      </div>
    </div>
  );
}

function SkeletonRows() {
  return (
    <>
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="h-20 rounded-lg bg-background/40 animate-pulse border border-amber-500/10"
        />
      ))}
    </>
  );
}

function EmptyRow({ text }: { text: string }) {
  return (
    <div className="text-center text-sm text-muted-foreground py-6">{text}</div>
  );
}

export { CAMPS };
