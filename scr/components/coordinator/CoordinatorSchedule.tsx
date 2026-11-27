"use client";

import { useEffect, useState, useCallback } from "react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import {
  CalendarClock,
  Plus,
  Trash2,
  RefreshCw,
  Loader2,
  MapPin,
  Link2,
  Video,
  NotebookPen,
  Clock,
  Check,
  X,
  CalendarDays,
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
import { Badge } from "@/components/ui/badge";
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { SESSIONS, CAMPS, campBySession } from "@/lib/game-config";

interface ScheduledSession {
  id: string;
  sessionId: number;
  title: string;
  scheduledAt: string;
  location?: string | null;
  meetingLink?: string | null;
  notes?: string | null;
  attendanceCount: number;
  lateCount: number;
  absentCount: number;
}

export function CoordinatorSchedule() {
  const [scheduled, setScheduled] = useState<ScheduledSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ScheduledSession | null>(null);
  const [saving, setSaving] = useState(false);

  // نموذج الإنشاء
  const [formSessionId, setFormSessionId] = useState<string>("");
  const [formDate, setFormDate] = useState<string>("");
  const [formTime, setFormTime] = useState<string>("16:00");
  const [formLocation, setFormLocation] = useState("");
  const [formLink, setFormLink] = useState("");
  const [formNotes, setFormNotes] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/coordinator/schedule");
      const data = await res.json();
      setScheduled(data.sessions || []);
    } catch (e) {
      console.error(e);
      toast.error("تعذّر تحميل الجدولة");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async () => {
    const sid = parseInt(formSessionId, 10);
    if (!sid || !formDate || !formTime) {
      toast.error("الجلسة والتاريخ والوقت مطلوبة");
      return;
    }
    const sessionInfo = SESSIONS.find((s) => s.id === sid);
    if (!sessionInfo) {
      toast.error("جلسة غير صحيحة");
      return;
    }
    setSaving(true);
    try {
      const scheduledAt = new Date(`${formDate}T${formTime}`);
      if (isNaN(scheduledAt.getTime())) {
        toast.error("تاريخ أو وقت غير صالح");
        setSaving(false);
        return;
      }
      const res = await fetch("/api/coordinator/schedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: sid,
          scheduledAt: scheduledAt.toISOString(),
          location: formLocation.trim() || null,
          meetingLink: formLink.trim() || null,
          notes: formNotes.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "تعذّر إنشاء الجلسة");
      toast.success(`تم جدولة ${sessionInfo.title}`);
      setCreateOpen(false);
      setFormSessionId("");
      setFormDate("");
      setFormTime("16:00");
      setFormLocation("");
      setFormLink("");
      setFormNotes("");
      await load();
    } catch (e: any) {
      toast.error(e.message || "تعذّر إنشاء الجلسة");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      const res = await fetch(
        `/api/coordinator/schedule?sessionId=${deleteTarget.id}`,
        { method: "DELETE" }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "تعذّر الحذف");
      toast.success("تم حذف الجلسة المجدولة");
      setDeleteTarget(null);
      await load();
    } catch (e: any) {
      toast.error(e.message || "تعذّر الحذف");
    } finally {
      setSaving(false);
    }
  };

  // إحصاء: كم جلسة من الـ14 مجدولة
  const scheduledSessionIds = new Set(scheduled.map((s) => s.sessionId));
  const scheduledCount = scheduledSessionIds.size;
  const upcoming = scheduled
    .filter((s) => new Date(s.scheduledAt).getTime() >= Date.now() - 24 * 60 * 60 * 1000)
    .sort(
      (a, b) =>
        new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime()
    );

  return (
    <div className="space-y-4" dir="rtl">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h1 className="text-2xl font-black text-amber-100 flex items-center gap-2">
            <CalendarClock className="w-6 h-6 text-yellow-400" />
            جدولة الجلسات
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            14 جلسة · {scheduledCount} مجدولة · {scheduled.length} موعد إجمالي
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={load}
            disabled={loading}
            className="border-amber-500/30 text-amber-200 hover:bg-amber-500/10"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            تحديث
          </Button>
          <Button
            size="sm"
            onClick={() => setCreateOpen(true)}
            className="bg-yellow-600 hover:bg-yellow-700 text-white"
          >
            <Plus className="w-4 h-4" />
            جدولة جلسة
          </Button>
        </div>
      </div>

      {/* الجلسات الـ14 */}
      <Card className="bg-card/70 border-amber-500/20">
        <CardHeader className="pb-3">
          <CardTitle className="text-amber-100 text-base flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-amber-400" />
            خريطة الجلسات (14 جلسة)
          </CardTitle>
          <CardDescription>
            اضغط على «جدولة» لإنشاء موعد لأي جلسة
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">
              <Loader2 className="w-6 h-6 animate-spin mx-auto text-amber-400" />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
              {SESSIONS.map((sess, i) => {
                const camp = campBySession(sess.id);
                const isScheduled = scheduledSessionIds.has(sess.id);
                const scheduledForThis = scheduled.filter(
                  (s) => s.sessionId === sess.id
                );
                return (
                  <motion.div
                    key={sess.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(i * 0.03, 0.4) }}
                    className={`p-3 rounded-xl border transition-all ${
                      isScheduled
                        ? "border-emerald-500/40 bg-emerald-500/5"
                        : "border-amber-500/15 bg-background/40"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge
                            variant="outline"
                            className={`text-[10px] ${
                              camp
                                ? `border-${camp.color}-500/40 text-${camp.color}-300`
                                : "border-amber-500/30 text-amber-300"
                            }`}
                          >
                            {camp?.icon} {camp?.name || "غير محدد"}
                          </Badge>
                          {isScheduled && (
                            <Badge className="bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-[10px]">
                              مجدولة
                            </Badge>
                          )}
                        </div>
                        <div className="text-sm font-bold text-amber-100 line-clamp-1">
                          {sess.title}
                        </div>
                        <div className="text-[11px] text-muted-foreground line-clamp-2 mt-0.5">
                          {sess.topic}
                        </div>
                      </div>
                    </div>

                    {scheduledForThis.length > 0 ? (
                      <div className="space-y-1 mt-2">
                        {scheduledForThis.map((s) => (
                          <div
                            key={s.id}
                            className="text-[11px] p-2 rounded bg-background/60 border border-amber-500/10 flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <div className="text-amber-200 font-semibold flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {new Date(s.scheduledAt).toLocaleDateString(
                                  "ar-EG",
                                  {
                                    weekday: "short",
                                    day: "numeric",
                                    month: "short",
                                  }
                                )}
                                {" "}
                                {new Date(s.scheduledAt).toLocaleTimeString(
                                  "ar-EG",
                                  { hour: "2-digit", minute: "2-digit" }
                                )}
                              </div>
                              {s.location && (
                                <div className="text-muted-foreground flex items-center gap-1">
                                  <MapPin className="w-3 h-3" />
                                  {s.location}
                                </div>
                              )}
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              {s.attendanceCount + s.lateCount + s.absentCount >
                                0 && (
                                <Badge
                                  variant="outline"
                                  className="text-[9px] border-emerald-500/30 text-emerald-300"
                                >
                                  {s.attendanceCount} حضور
                                </Badge>
                              )}
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-6 w-6 p-0 text-rose-300 hover:bg-rose-500/10"
                                onClick={() => setDeleteTarget(s)}
                                title="حذف"
                              >
                                <Trash2 className="w-3 h-3" />
                              </Button>
                            </div>
                          </div>
                        ))}
                        <Button
                          size="sm"
                          variant="outline"
                          className="w-full h-7 mt-1 text-[11px] border-amber-500/30 text-amber-200 hover:bg-amber-500/10"
                          onClick={() => {
                            setFormSessionId(String(sess.id));
                            setCreateOpen(true);
                          }}
                        >
                          <Plus className="w-3 h-3" />
                          إضافة موعد آخر
                        </Button>
                      </div>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        className="w-full h-7 mt-2 text-[11px] border-amber-500/30 text-amber-200 hover:bg-amber-500/10"
                        onClick={() => {
                          setFormSessionId(String(sess.id));
                          // ضبط التاريخ الافتراضي للغداء
                          const tomorrow = new Date();
                          tomorrow.setDate(tomorrow.getDate() + 1);
                          setFormDate(tomorrow.toISOString().split("T")[0]);
                          setCreateOpen(true);
                        }}
                      >
                        <Plus className="w-3 h-3" />
                        جدولة
                      </Button>
                    )}
                  </motion.div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* الجدول الزمني القادم */}
      <Card className="bg-card/70 border-amber-500/20">
        <CardHeader className="pb-3">
          <CardTitle className="text-amber-100 text-base flex items-center gap-2">
            <Clock className="w-4 h-4 text-emerald-400" />
            الجلسات القادمة
          </CardTitle>
          <CardDescription>{upcoming.length} جلسة قادمة</CardDescription>
        </CardHeader>
        <CardContent className="max-h-96 overflow-y-auto custom-scroll">
          {upcoming.length === 0 ? (
            <div className="text-center text-sm text-muted-foreground py-8">
              لا توجد جلسات قادمة
            </div>
          ) : (
            <div className="relative pr-4">
              {/* الخط الزمني */}
              <div className="absolute right-1 top-2 bottom-2 w-0.5 bg-amber-500/20"></div>
              {upcoming.map((s, i) => {
                const sess = SESSIONS.find((x) => x.id === s.sessionId);
                const camp = sess ? campBySession(sess.id) : null;
                const d = new Date(s.scheduledAt);
                return (
                  <motion.div
                    key={s.id}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: Math.min(i * 0.05, 0.3) }}
                    className="relative mb-4 pr-6"
                  >
                    {/* النقطة */}
                    <div className="absolute right-[-3px] top-2 w-3 h-3 rounded-full bg-amber-400 border-2 border-background"></div>

                    <div className="p-3 rounded-lg bg-background/40 border border-amber-500/20">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-amber-100">
                            {s.title}
                          </div>
                          {camp && (
                            <Badge
                              variant="outline"
                              className={`text-[10px] mt-1 border-${camp.color}-500/40 text-${camp.color}-300`}
                            >
                              {camp.icon} {camp.name}
                            </Badge>
                          )}
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 w-7 p-0 text-rose-300 hover:bg-rose-500/10"
                          onClick={() => setDeleteTarget(s)}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                        <div className="flex items-center gap-1 text-amber-200">
                          <CalendarDays className="w-3 h-3" />
                          {d.toLocaleDateString("ar-EG", {
                            weekday: "long",
                            day: "numeric",
                            month: "short",
                          })}
                        </div>
                        <div className="flex items-center gap-1 text-amber-200">
                          <Clock className="w-3 h-3" />
                          {d.toLocaleTimeString("ar-EG", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </div>
                        {s.location && (
                          <div className="flex items-center gap-1 text-emerald-300 col-span-2 sm:col-span-1">
                            <MapPin className="w-3 h-3" />
                            <span className="truncate">{s.location}</span>
                          </div>
                        )}
                        {s.meetingLink && (
                          <a
                            href={s.meetingLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 text-cyan-300 hover:underline col-span-2 sm:col-span-1"
                          >
                            <Video className="w-3 h-3" />
                            <span className="truncate">رابط الاجتماع</span>
                          </a>
                        )}
                      </div>

                      {s.notes && (
                        <div className="text-[11px] text-muted-foreground mt-2 p-2 rounded bg-background/40 flex items-start gap-1">
                          <NotebookPen className="w-3 h-3 mt-0.5 shrink-0" />
                          <span>{s.notes}</span>
                        </div>
                      )}

                      {(s.attendanceCount > 0 ||
                        s.lateCount > 0 ||
                        s.absentCount > 0) && (
                        <div className="flex gap-2 mt-2 text-[10px]">
                          <span className="flex items-center gap-1 text-emerald-300">
                            <Check className="w-3 h-3" /> {s.attendanceCount}
                          </span>
                          <span className="flex items-center gap-1 text-amber-300">
                            <Clock className="w-3 h-3" /> {s.lateCount}
                          </span>
                          <span className="flex items-center gap-1 text-rose-300">
                            <X className="w-3 h-3" /> {s.absentCount}
                          </span>
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* حوار إنشاء جدولة */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="bg-card border-amber-500/30 max-w-md max-h-[90vh] overflow-y-auto custom-scroll">
          <DialogHeader>
            <DialogTitle className="text-amber-100 flex items-center gap-2">
              <CalendarClock className="w-4 h-4 text-yellow-400" />
              جدولة جلسة جديدة
            </DialogTitle>
            <DialogDescription>
              حدّد موعدًا لجلسة من الجلسات الـ14
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-amber-100">الجلسة *</Label>
              <Select
                value={formSessionId}
                onValueChange={setFormSessionId}
              >
                <SelectTrigger className="bg-background/40 border-amber-500/20">
                  <SelectValue placeholder="اختر الجلسة..." />
                </SelectTrigger>
                <SelectContent>
                  {CAMPS.map((camp) => (
                    <div key={camp.id}>
                      <div className="px-2 py-1 text-[10px] font-bold text-muted-foreground">
                        {camp.icon} {camp.name}
                      </div>
                      {SESSIONS.filter((s) => s.campId === camp.id).map((s) => (
                        <SelectItem key={s.id} value={String(s.id)}>
                          {s.title}
                        </SelectItem>
                      ))}
                    </div>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label className="text-amber-100">التاريخ *</Label>
                <Input
                  type="date"
                  value={formDate}
                  onChange={(e) => setFormDate(e.target.value)}
                  className="bg-background/40 border-amber-500/20"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-amber-100">الوقت *</Label>
                <Input
                  type="time"
                  value={formTime}
                  onChange={(e) => setFormTime(e.target.value)}
                  className="bg-background/40 border-amber-500/20"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-amber-100 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                المكان (اختياري)
              </Label>
              <Input
                placeholder="مثال: قاعة التدريب الرئيسية"
                value={formLocation}
                onChange={(e) => setFormLocation(e.target.value)}
                className="bg-background/40 border-amber-500/20"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-amber-100 flex items-center gap-1">
                <Link2 className="w-3.5 h-3.5" />
                رابط الاجتماع (اختياري)
              </Label>
              <Input
                placeholder="https://meet.example.com/..."
                value={formLink}
                onChange={(e) => setFormLink(e.target.value)}
                dir="ltr"
                className="bg-background/40 border-amber-500/20"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-amber-100 flex items-center gap-1">
                <NotebookPen className="w-3.5 h-3.5" />
                ملاحظات (اختياري)
              </Label>
              <Textarea
                placeholder="ملاحظات للجلسة..."
                value={formNotes}
                onChange={(e) => setFormNotes(e.target.value)}
                className="bg-background/40 border-amber-500/20 min-h-16"
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setCreateOpen(false)}
              className="border-amber-500/20"
            >
              إلغاء
            </Button>
            <Button
              onClick={handleCreate}
              disabled={saving}
              className="bg-yellow-600 hover:bg-yellow-700 text-white"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Plus className="w-4 h-4" />
              )}
              جدولة
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* تأكيد الحذف */}
      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
      >
        <AlertDialogContent className="bg-card border-rose-500/30">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-amber-100 flex items-center gap-2">
              <Trash2 className="w-4 h-4 text-rose-400" />
              تأكيد الحذف
            </AlertDialogTitle>
            <AlertDialogDescription>
              هل أنت متأكد من حذف الجدولة «{deleteTarget?.title}» بتاريخ{" "}
              {deleteTarget
                ? new Date(deleteTarget.scheduledAt).toLocaleDateString("ar-EG")
                : ""}
              ؟ سيتم حذف كل سجلات الحضور المرتبطة بها.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-amber-500/20">
              إلغاء
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={saving}
              className="bg-rose-600 hover:bg-rose-700 text-white"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Trash2 className="w-4 h-4" />
              )}
              حذف
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
