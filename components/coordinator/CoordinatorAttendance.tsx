"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import {
  ClipboardCheck,
  Save,
  Loader2,
  CalendarClock,
  Check,
  Clock,
  X,
  FileText,
  Users,
  RefreshCw,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type AttendanceStatus = "present" | "late" | "absent" | "excused";

interface ScheduledSession {
  id: string;
  sessionId: number;
  title: string;
  scheduledAt: string;
  location?: string | null;
  meetingLink?: string | null;
  attendanceCount: number;
  lateCount: number;
  absentCount: number;
}

interface AttendanceRecord {
  id: string;
  userId: string;
  status: AttendanceStatus;
  notes?: string | null;
  arrivalTime?: string | null;
  user: {
    id: string;
    playName: string;
    realName: string;
    team?: { id: string; name: string; icon: string; color: string } | null;
  };
}

interface TraineeUser {
  id: string;
  realName: string;
  playName: string;
  email: string;
  team?: { id: string; name: string; icon: string; color: string } | null;
  teamId: string | null;
  isActive: boolean;
  totalXP: number;
}

const STATUS_CONFIG: Record<
  AttendanceStatus,
  { label: string; icon: React.ReactNode; cls: string; activeCls: string }
> = {
  present: {
    label: "حاضر",
    icon: <Check className="w-3.5 h-3.5" />,
    cls: "border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/10",
    activeCls:
      "bg-emerald-500/25 text-emerald-200 border-emerald-500/60 shadow-sm shadow-emerald-500/20",
  },
  late: {
    label: "متأخر",
    icon: <Clock className="w-3.5 h-3.5" />,
    cls: "border-amber-500/30 text-amber-300 hover:bg-amber-500/10",
    activeCls:
      "bg-amber-500/25 text-amber-200 border-amber-500/60 shadow-sm shadow-amber-500/20",
  },
  absent: {
    label: "غائب",
    icon: <X className="w-3.5 h-3.5" />,
    cls: "border-rose-500/30 text-rose-300 hover:bg-rose-500/10",
    activeCls:
      "bg-rose-500/25 text-rose-200 border-rose-500/60 shadow-sm shadow-rose-500/20",
  },
  excused: {
    label: "بعذر",
    icon: <FileText className="w-3.5 h-3.5" />,
    cls: "border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/10",
    activeCls:
      "bg-cyan-500/25 text-cyan-200 border-cyan-500/60 shadow-sm shadow-cyan-500/20",
  },
};

export function CoordinatorAttendance() {
  const [sessions, setSessions] = useState<ScheduledSession[]>([]);
  const [trainees, setTrainees] = useState<TraineeUser[]>([]);
  const [selectedSessionId, setSelectedSessionId] = useState<string>("");
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingRecords, setLoadingRecords] = useState(false);
  const [saving, setSaving] = useState(false);

  // حالة محلية لكل متدرب: status + notes
  const [localStatus, setLocalStatus] = useState<
    Record<string, { status: AttendanceStatus; notes: string }>
  >({});

  const loadSessions = useCallback(async () => {
    setLoading(true);
    try {
      const [sessRes, usersRes] = await Promise.all([
        fetch("/api/coordinator/schedule"),
        fetch("/api/coordinator/users?role=trainee"),
      ]);
      const sessData = await sessRes.json();
      const usersData = await usersRes.json();
      setSessions(sessData.sessions || []);
      setTrainees(usersData.users || []);
      if (sessData.sessions?.length > 0 && !selectedSessionId) {
        setSelectedSessionId(sessData.sessions[0].id);
      }
    } catch (e) {
      console.error(e);
      toast.error("تعذّر تحميل الجلسات");
    } finally {
      setLoading(false);
    }
  }, [selectedSessionId]);

  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  const loadRecords = useCallback(async () => {
    if (!selectedSessionId) return;
    setLoadingRecords(true);
    try {
      const res = await fetch(
        `/api/coordinator/attendance?sessionId=${selectedSessionId}`
      );
      const data = await res.json();
      const recs: AttendanceRecord[] = data.records || [];
      setRecords(recs);
      // ابدأ كل المتدربين كـ "absent" ثم طبّق السجلات الموجودة
      const next: Record<string, { status: AttendanceStatus; notes: string }> = {};
      for (const t of trainees) {
        const existing = recs.find((r) => r.userId === t.id);
        next[t.id] = {
          status: existing?.status || "absent",
          notes: existing?.notes || "",
        };
      }
      setLocalStatus(next);
    } catch (e) {
      console.error(e);
      toast.error("تعذّر تحميل سجلات الحضور");
    } finally {
      setLoadingRecords(false);
    }
  }, [selectedSessionId, trainees]);

  useEffect(() => {
    if (selectedSessionId && trainees.length > 0) {
      loadRecords();
    }
  }, [selectedSessionId, trainees, loadRecords]);

  const selectedSession = useMemo(
    () => sessions.find((s) => s.id === selectedSessionId),
    [sessions, selectedSessionId]
  );

  const stats = useMemo(() => {
    let present = 0,
      late = 0,
      absent = 0,
      excused = 0;
    for (const t of trainees) {
      const s = localStatus[t.id]?.status;
      if (s === "present") present++;
      else if (s === "late") late++;
      else if (s === "excused") excused++;
      else absent++;
    }
    return { present, late, absent, excused, total: trainees.length };
  }, [localStatus, trainees]);

  const handleSetStatus = (userId: string, status: AttendanceStatus) => {
    setLocalStatus((prev) => ({
      ...prev,
      [userId]: { ...prev[userId], status, notes: prev[userId]?.notes || "" },
    }));
  };

  const handleSetNotes = (userId: string, notes: string) => {
    setLocalStatus((prev) => ({
      ...prev,
      [userId]: {
        status: prev[userId]?.status || "absent",
        notes,
      },
    }));
  };

  const handleSave = async () => {
    if (!selectedSessionId) {
      toast.error("اختر جلسة أولاً");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        sessionId: selectedSessionId,
        records: trainees.map((t) => ({
          userId: t.id,
          status: localStatus[t.id]?.status || "absent",
          notes: localStatus[t.id]?.notes || null,
        })),
      };
      const res = await fetch("/api/coordinator/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "تعذّر الحفظ");
      toast.success(`تم تسجيل حضور ${data.count || trainees.length} متدرب`);
      await loadRecords();
    } catch (e: any) {
      toast.error(e.message || "تعذّر الحفظ");
    } finally {
      setSaving(false);
    }
  };

  const handleMarkAll = (status: AttendanceStatus) => {
    const next: Record<string, { status: AttendanceStatus; notes: string }> = {};
    for (const t of trainees) {
      next[t.id] = {
        status,
        notes: localStatus[t.id]?.notes || "",
      };
    }
    setLocalStatus(next);
  };

  return (
    <div className="space-y-4" dir="rtl">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h1 className="text-2xl font-black text-amber-100 flex items-center gap-2">
            <ClipboardCheck className="w-6 h-6 text-orange-400" />
            تسجيل الحضور
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            اختر جلسة وسجّل حضور المتدربين
          </p>
        </div>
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
      </div>

      {/* اختيار الجلسة */}
      <Card className="bg-card/70 border-amber-500/20">
        <CardHeader className="pb-3">
          <CardTitle className="text-amber-100 text-base flex items-center gap-2">
            <CalendarClock className="w-4 h-4 text-orange-400" />
            اختر الجلسة المجدولة
          </CardTitle>
          <CardDescription>
            {sessions.length === 0
              ? "لا توجد جلسات مجدولة بعد — أنشئها من شاشة الجدولة"
              : `${sessions.length} جلسة مجدولة`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Select
            value={selectedSessionId}
            onValueChange={setSelectedSessionId}
            disabled={sessions.length === 0}
          >
            <SelectTrigger className="bg-background/40 border-amber-500/20 w-full">
              <SelectValue placeholder="اختر جلسة..." />
            </SelectTrigger>
            <SelectContent>
              {sessions.map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  {s.title} — {new Date(s.scheduledAt).toLocaleDateString("ar-EG")}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {selectedSession && (
            <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <div className="p-2 rounded-lg bg-background/40 border border-amber-500/10">
                <div className="text-muted-foreground">التاريخ</div>
                <div className="text-amber-100 font-semibold">
                  {new Date(selectedSession.scheduledAt).toLocaleDateString("ar-EG")}
                </div>
              </div>
              <div className="p-2 rounded-lg bg-background/40 border border-amber-500/10">
                <div className="text-muted-foreground">الوقت</div>
                <div className="text-amber-100 font-semibold">
                  {new Date(selectedSession.scheduledAt).toLocaleTimeString("ar-EG", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </div>
              </div>
              <div className="p-2 rounded-lg bg-background/40 border border-amber-500/10">
                <div className="text-muted-foreground">المكان</div>
                <div className="text-amber-100 font-semibold truncate">
                  {selectedSession.location || "غير محدد"}
                </div>
              </div>
              <div className="p-2 rounded-lg bg-background/40 border border-amber-500/10">
                <div className="text-muted-foreground">رابط الاجتماع</div>
                {selectedSession.meetingLink ? (
                  <a
                    href={selectedSession.meetingLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-emerald-300 hover:underline truncate block"
                  >
                    افتح
                  </a>
                ) : (
                  <span className="text-muted-foreground">—</span>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {selectedSessionId && (
        <>
          {/* إحصائيات سريعة */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <StatCard
              label="الحاضرون"
              value={stats.present}
              icon={<Check className="w-5 h-5" />}
              color="text-emerald-300"
              border="border-emerald-500/30"
              bg="from-emerald-500/15 to-emerald-600/5"
            />
            <StatCard
              label="المتأخرون"
              value={stats.late}
              icon={<Clock className="w-5 h-5" />}
              color="text-amber-300"
              border="border-amber-500/30"
              bg="from-amber-500/15 to-orange-600/5"
            />
            <StatCard
              label="الغائبون"
              value={stats.absent}
              icon={<X className="w-5 h-5" />}
              color="text-rose-300"
              border="border-rose-500/30"
              bg="from-rose-500/15 to-pink-600/5"
            />
            <StatCard
              label="بعذر"
              value={stats.excused}
              icon={<FileText className="w-5 h-5" />}
              color="text-cyan-300"
              border="border-cyan-500/30"
              bg="from-cyan-500/15 to-sky-600/5"
            />
          </div>

          {/* أزرار سريعة */}
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="text-xs text-muted-foreground flex items-center gap-1">
              <Users className="w-3.5 h-3.5" />
              {trainees.length} متدرب
            </div>
            <div className="flex items-center gap-1 flex-wrap">
              <span className="text-xs text-muted-foreground ml-1">
                تحديد الكل:
              </span>
              {(
                ["present", "late", "absent", "excused"] as AttendanceStatus[]
              ).map((st) => (
                <Button
                  key={st}
                  size="sm"
                  variant="outline"
                  className={`h-7 px-2 text-[11px] ${STATUS_CONFIG[st].cls}`}
                  onClick={() => handleMarkAll(st)}
                >
                  {STATUS_CONFIG[st].label}
                </Button>
              ))}
            </div>
          </div>

          {/* جدول الحضور */}
          <Card className="bg-card/70 border-amber-500/20">
            <CardContent className="p-0">
              {loadingRecords ? (
                <div className="text-center py-12">
                  <Loader2 className="w-6 h-6 animate-spin mx-auto text-amber-400" />
                  <div className="text-sm text-muted-foreground mt-2">
                    جاري تحميل السجلات...
                  </div>
                </div>
              ) : trainees.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  لا يوجد متدربون مسجّلون
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow className="border-amber-500/20 hover:bg-transparent">
                      <TableHead className="text-amber-200">المتدرب</TableHead>
                      <TableHead className="text-amber-200 hidden md:table-cell">
                        الفريق
                      </TableHead>
                      <TableHead className="text-amber-200 text-center">
                        الحالة
                      </TableHead>
                      <TableHead className="text-amber-200 hidden lg:table-cell">
                        ملاحظات
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {trainees.map((t, i) => {
                      const st = localStatus[t.id]?.status || "absent";
                      return (
                        <motion.tr
                          key={t.id}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: Math.min(i * 0.02, 0.3) }}
                          className="border-amber-500/10 hover:bg-amber-500/5"
                        >
                          <TableCell>
                            <div className="font-semibold text-amber-100">
                              {t.realName}
                            </div>
                            <div className="text-[11px] text-muted-foreground">
                              {t.playName}
                            </div>
                          </TableCell>
                          <TableCell className="hidden md:table-cell">
                            {t.team ? (
                              <Badge
                                variant="outline"
                                className="border-emerald-500/40 text-emerald-300"
                              >
                                {t.team.icon} {t.team.name}
                              </Badge>
                            ) : (
                              <span className="text-xs text-muted-foreground">
                                —
                              </span>
                            )}
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-1 justify-center flex-wrap">
                              {(
                                [
                                  "present",
                                  "late",
                                  "absent",
                                  "excused",
                                ] as AttendanceStatus[]
                              ).map((status) => {
                                const cfg = STATUS_CONFIG[status];
                                const active = st === status;
                                return (
                                  <button
                                    key={status}
                                    onClick={() => handleSetStatus(t.id, status)}
                                    title={cfg.label}
                                    className={`flex items-center gap-1 px-2 py-1 rounded-md border text-[11px] font-semibold transition-all ${
                                      active ? cfg.activeCls : cfg.cls
                                    }`}
                                  >
                                    {cfg.icon}
                                    <span className="hidden sm:inline">
                                      {cfg.label}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          </TableCell>
                          <TableCell className="hidden lg:table-cell">
                            <Input
                              placeholder="ملاحظة..."
                              value={localStatus[t.id]?.notes || ""}
                              onChange={(e) =>
                                handleSetNotes(t.id, e.target.value)
                              }
                              className="bg-background/40 border-amber-500/20 text-xs h-8"
                            />
                          </TableCell>
                        </motion.tr>
                      );
                    })}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>

          {/* زر الحفظ */}
          {trainees.length > 0 && (
            <div className="flex justify-end">
              <Button
                onClick={handleSave}
                disabled={saving}
                className="bg-emerald-600 hover:bg-emerald-700 text-white min-w-32"
              >
                {saving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                حفظ الحضور
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  icon,
  color,
  border,
  bg,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  color: string;
  border: string;
  bg: string;
}) {
  return (
    <Card className={`bg-gradient-to-br ${bg} ${border} backdrop-blur`}>
      <CardContent className="flex items-center justify-between py-3">
        <div>
          <div className={`text-2xl font-black ${color}`}>{value}</div>
          <div className="text-[11px] text-muted-foreground">{label}</div>
        </div>
        <div className={`w-9 h-9 rounded-lg bg-background/40 flex items-center justify-center ${color}`}>
          {icon}
        </div>
      </CardContent>
    </Card>
  );
}
