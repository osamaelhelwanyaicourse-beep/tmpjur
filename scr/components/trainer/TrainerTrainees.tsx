"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { useGame } from "@/lib/store";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  Users,
  Search,
  RefreshCw,
  Eye,
  ClipboardList,
  Award,
  FolderCheck,
  Mail,
  Loader2,
  Filter,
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CAMPS, getCamp, getRank, TEAMS } from "@/lib/game-config";

// ====== الأنواع ======
interface TraineeTeam {
  id: string;
  name: string;
  icon: string;
  color: string;
}
interface TraineeCampProgress {
  id: string;
  campId: number;
  status: string;
  gatePassed: boolean;
  gateAttempts: number;
  gateScore: number;
  projectAccepted: boolean;
  projectFeedback?: string | null;
  xpEarned: number;
}
interface TraineeSessionScore {
  id: string;
  sessionId: number;
  campId: number;
  attendance: number;
  sessionTask: number;
  projectOutput: number;
  homework: number;
  journal: number;
  shadowFeedback: number;
  totalXP: number;
  feedback?: string | null;
}
interface TraineeGateAttempt {
  id: string;
  campId: number;
  attemptNumber: number;
  score: number;
  passed: boolean;
  feedback?: string | null;
}
interface TraineeBadgeRow {
  badgeId: string;
  awardedAt: string;
  badge: {
    code: string;
    name: string;
    icon: string;
    type: string;
    points: number;
  };
}
interface TraineeJournalEntry {
  id: string;
  sessionId: number;
  content: string;
  trainerFeedback?: string | null;
}
interface TraineeRow {
  id: string;
  realName: string;
  playName: string;
  email: string;
  role: string;
  teamId: string | null;
  team?: TraineeTeam | null;
  currentCampId: number;
  totalXP: number;
  coins: number;
  streak: number;
  jokersRemaining: number;
  campProgress: TraineeCampProgress[];
  sessionScores: TraineeSessionScore[];
  gateScores: TraineeGateAttempt[];
  badges: TraineeBadgeRow[];
  sideTasks: { id: string; taskCode: string; points: number; verified: boolean }[];
  journalEntries: TraineeJournalEntry[];
}

type DialogMode = "details" | "project" | "message" | null;

export function TrainerTrainees() {
  const { setView, selectTrainee } = useGame();
  const [trainees, setTrainees] = useState<TraineeRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [teamFilter, setTeamFilter] = useState<string>("all");
  const [campFilter, setCampFilter] = useState<string>("all");

  const [dialogMode, setDialogMode] = useState<DialogMode>(null);
  const [selected, setSelected] = useState<TraineeRow | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // حقول مشروع الاعتماد
  const [projectCampId, setProjectCampId] = useState<string>("");
  const [projectFeedback, setProjectFeedback] = useState("");

  // حقول الرسالة
  const [msgTitle, setMsgTitle] = useState("");
  const [msgBody, setMsgBody] = useState("");

  const loadTrainees = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/trainer/trainees");
      const data = await res.json();
      setTrainees(data.trainees || []);
    } catch (e) {
      console.error(e);
      toast.error("تعذّر تحميل قائمة المتدربين");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTrainees();
  }, [loadTrainees]);

  const filtered = useMemo(() => {
    return trainees.filter((t) => {
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        t.realName.toLowerCase().includes(q) ||
        t.playName.toLowerCase().includes(q) ||
        t.email.toLowerCase().includes(q);
      const matchesTeam =
        teamFilter === "all" || t.teamId === teamFilter || t.team?.id === teamFilter;
      const matchesCamp =
        campFilter === "all" || String(t.currentCampId) === campFilter;
      return matchesSearch && matchesTeam && matchesCamp;
    });
  }, [trainees, search, teamFilter, campFilter]);

  const openDialog = (mode: DialogMode, trainee: TraineeRow) => {
    setSelected(trainee);
    setDialogMode(mode);
    if (mode === "project") {
      // ابحث عن أول معسكر بانتظار الاعتماد، أو المعسكر الحالي
      const pending =
        trainee.campProgress?.find(
          (c) => !c.projectAccepted && c.status === "gate_pending"
        ) ||
        trainee.campProgress?.find((c) => c.campId === trainee.currentCampId);
      setProjectCampId(pending ? String(pending.campId) : String(trainee.currentCampId));
      setProjectFeedback(pending?.projectFeedback || "");
    }
    if (mode === "message") {
      setMsgTitle("");
      setMsgBody("");
    }
  };

  const closeDialog = () => {
    setDialogMode(null);
    setSelected(null);
    setSubmitting(false);
  };

  const submitProject = async (accepted: boolean) => {
    if (!selected || !projectCampId) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/trainer/project", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: selected.id,
          campId: Number(projectCampId),
          accepted,
          feedback: projectFeedback || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "خطأ");
      toast.success(accepted ? "تم اعتماد المشروع" : "تم رفض المشروع");
      closeDialog();
      loadTrainees();
    } catch (e: any) {
      toast.error(e?.message || "تعذّر اعتماد المشروع");
    } finally {
      setSubmitting(false);
    }
  };

  const submitMessage = async () => {
    if (!selected) return;
    if (!msgTitle.trim() || !msgBody.trim()) {
      toast.error("العنوان والرسالة مطلوبان");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/trainer/message", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: selected.id,
          title: msgTitle.trim(),
          message: msgBody.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "خطأ");
      toast.success("تم إرسال الرسالة");
      closeDialog();
    } catch (e: any) {
      toast.error(e?.message || "تعذّر إرسال الرسالة");
    } finally {
      setSubmitting(false);
    }
  };

  const gateStatusBadge = (t: TraineeRow) => {
    const cp = t.campProgress?.find((c) => c.campId === t.currentCampId);
    if (!cp) return <Badge variant="outline" className="text-muted-foreground">لم يبدأ</Badge>;
    if (cp.status === "completed")
      return <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-500/40">مُجتاز</Badge>;
    if (cp.status === "gate_pending")
      return <Badge className="bg-amber-500/20 text-amber-300 border-amber-500/40">بانتظار البوابة</Badge>;
    if (cp.gateAttempts > 1)
      return <Badge className="bg-rose-500/20 text-rose-300 border-rose-500/40">{cp.gateAttempts} محاولات</Badge>;
    if (cp.status === "active")
      return <Badge variant="outline" className="border-cyan-500/40 text-cyan-300">نشط</Badge>;
    return <Badge variant="outline" className="text-muted-foreground">{cp.status}</Badge>;
  };

  return (
    <div className="space-y-6" dir="rtl">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between flex-wrap gap-2"
      >
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-amber-100">
            المتدربون
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {filtered.length} من أصل {trainees.length} متدرب
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={loadTrainees}
          disabled={loading}
          className="border-amber-500/30 text-amber-200 hover:bg-amber-500/10"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          تحديث
        </Button>
      </motion.div>

      {/* شريط الفلاتر */}
      <Card className="bg-card/70 border-amber-500/20">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="ابحث بالاسم أو اسم اللعب أو البريد..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pr-9 bg-background/40 border-amber-500/20 text-amber-100 placeholder:text-muted-foreground"
              />
            </div>
            <Select value={teamFilter} onValueChange={setTeamFilter}>
              <SelectTrigger className="w-full sm:w-44 bg-background/40 border-amber-500/20 text-amber-100">
                <Filter className="w-4 h-4 text-amber-400" />
                <SelectValue placeholder="كل الفرق" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">كل الفرق</SelectItem>
                {TEAMS.map((t) => (
                  <SelectItem key={t.name} value={t.name}>
                    {t.icon} {t.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={campFilter} onValueChange={setCampFilter}>
              <SelectTrigger className="w-full sm:w-48 bg-background/40 border-amber-500/20 text-amber-100">
                <SelectValue placeholder="كل المعسكرات" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">كل المعسكرات</SelectItem>
                {CAMPS.map((c) => (
                  <SelectItem key={c.id} value={String(c.id)}>
                    {c.icon} {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* جدول المتدربين - ديسكتوب */}
      <Card className="hidden md:block bg-card/70 border-amber-500/20">
        <CardContent className="p-0">
          <div className="overflow-x-auto custom-scroll">
            <Table>
              <TableHeader>
                <TableRow className="border-amber-500/20 hover:bg-transparent">
                  <TableHead className="text-amber-300">الاسم</TableHead>
                  <TableHead className="text-amber-300">اسم اللعب</TableHead>
                  <TableHead className="text-amber-300">الفريق</TableHead>
                  <TableHead className="text-amber-300">المعسكر</TableHead>
                  <TableHead className="text-amber-300">XP</TableHead>
                  <TableHead className="text-amber-300">الرتبة</TableHead>
                  <TableHead className="text-amber-300">حالة البوابة</TableHead>
                  <TableHead className="text-amber-300 text-left">إجراءات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i} className="border-amber-500/10">
                      <TableCell colSpan={8}>
                        <div className="h-10 rounded bg-background/40 animate-pulse" />
                      </TableCell>
                    </TableRow>
                  ))
                ) : filtered.length === 0 ? (
                  <TableRow className="border-amber-500/10">
                    <TableCell colSpan={8} className="text-center text-muted-foreground py-8">
                      لا يوجد متدربون مطابقون
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map((t) => {
                    const rank = getRank(t.totalXP || 0);
                    const camp = getCamp(t.currentCampId);
                    return (
                      <TableRow
                        key={t.id}
                        className="border-amber-500/10 hover:bg-amber-500/5"
                      >
                        <TableCell className="font-semibold text-amber-100">
                          {t.realName}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {t.playName}
                        </TableCell>
                        <TableCell>
                          {t.team ? (
                            <span className="text-xs">
                              {t.team.icon} {t.team.name}
                            </span>
                          ) : (
                            <span className="text-xs text-muted-foreground">—</span>
                          )}
                        </TableCell>
                        <TableCell className="text-xs">
                          {camp ? `${camp.icon} ${camp.name}` : `معسكر ${t.currentCampId}`}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="border-amber-500/40 text-amber-300">
                            {t.totalXP || 0}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {rank.icon} {rank.name}
                        </TableCell>
                        <TableCell>{gateStatusBadge(t)}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1 justify-end">
                            <IconBtn
                              title="تفاصيل"
                              onClick={() => openDialog("details", t)}
                            >
                              <Eye className="w-4 h-4" />
                            </IconBtn>
                            <IconBtn
                              title="تسجيل نقاط"
                              onClick={() => {
                                selectTrainee(t.id);
                                setView("trainer-score");
                              }}
                            >
                              <ClipboardList className="w-4 h-4" />
                            </IconBtn>
                            <IconBtn
                              title="منح شارة"
                              onClick={() => {
                                selectTrainee(t.id);
                                setView("trainer-badges");
                              }}
                            >
                              <Award className="w-4 h-4" />
                            </IconBtn>
                            <IconBtn
                              title="اعتماد مشروع"
                              onClick={() => openDialog("project", t)}
                            >
                              <FolderCheck className="w-4 h-4" />
                            </IconBtn>
                            <IconBtn
                              title="رسالة"
                              onClick={() => openDialog("message", t)}
                            >
                              <Mail className="w-4 h-4" />
                            </IconBtn>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* بطاقات المتدربين - موبايل */}
      <div className="md:hidden space-y-3">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-28 rounded-xl bg-background/40 animate-pulse border border-amber-500/10"
            />
          ))
        ) : filtered.length === 0 ? (
          <Card className="bg-card/70 border-amber-500/20">
            <CardContent className="py-8 text-center text-muted-foreground">
              لا يوجد متدربون مطابقون
            </CardContent>
          </Card>
        ) : (
          filtered.map((t) => {
            const rank = getRank(t.totalXP || 0);
            const camp = getCamp(t.currentCampId);
            return (
              <Card key={t.id} className="bg-card/70 border-amber-500/20">
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-bold text-amber-100 truncate">
                        {t.realName}
                      </div>
                      <div className="text-xs text-muted-foreground truncate">
                        {t.playName} · {t.email}
                      </div>
                    </div>
                    <Badge variant="outline" className="border-amber-500/40 text-amber-300 shrink-0">
                      {t.totalXP || 0} XP
                    </Badge>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="text-muted-foreground">
                      {t.team ? `${t.team.icon} ${t.team.name}` : "بلا فريق"}
                    </span>
                    <span className="text-muted-foreground">·</span>
                    <span className="text-amber-200">
                      {camp ? `${camp.icon} ${camp.name}` : `معسكر ${t.currentCampId}`}
                    </span>
                    <span className="text-muted-foreground">·</span>
                    <span className="text-muted-foreground">
                      {rank.icon} {rank.name}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    {gateStatusBadge(t)}
                    <div className="flex items-center gap-1">
                      <IconBtn title="تفاصيل" onClick={() => openDialog("details", t)}>
                        <Eye className="w-4 h-4" />
                      </IconBtn>
                      <IconBtn
                        title="نقاط"
                        onClick={() => {
                          selectTrainee(t.id);
                          setView("trainer-score");
                        }}
                      >
                        <ClipboardList className="w-4 h-4" />
                      </IconBtn>
                      <IconBtn
                        title="شارة"
                        onClick={() => {
                          selectTrainee(t.id);
                          setView("trainer-badges");
                        }}
                      >
                        <Award className="w-4 h-4" />
                      </IconBtn>
                      <IconBtn title="مشروع" onClick={() => openDialog("project", t)}>
                        <FolderCheck className="w-4 h-4" />
                      </IconBtn>
                      <IconBtn title="رسالة" onClick={() => openDialog("message", t)}>
                        <Mail className="w-4 h-4" />
                      </IconBtn>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      {/* حوار التفاصيل */}
      <Dialog open={dialogMode === "details"} onOpenChange={(o) => !o && closeDialog()}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto custom-scroll bg-card border-amber-500/30">
          <DialogHeader>
            <DialogTitle className="text-amber-100 text-lg flex items-center gap-2">
              <Users className="w-5 h-5 text-amber-400" />
              {selected?.realName} ({selected?.playName})
            </DialogTitle>
            <DialogDescription>
              {selected?.email} · {selected?.team ? `${selected.team.icon} ${selected.team.name}` : "بلا فريق"}
            </DialogDescription>
          </DialogHeader>

          {selected && (
            <div className="space-y-4">
              {/* بطاقة إحصائية */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <StatPill label="XP الكلي" value={selected.totalXP || 0} />
                <StatPill label="العملات" value={selected.coins || 0} />
                <StatPill label="السلسلة" value={selected.streak || 0} />
                <StatPill label="الجوكرات" value={selected.jokersRemaining || 0} />
              </div>

              <Tabs defaultValue="scores" dir="rtl">
                <TabsList className="bg-background/40 border border-amber-500/20">
                  <TabsTrigger value="scores" className="data-[state=active]:bg-amber-500/20 data-[state=active]:text-amber-200">نقاط الجلسات</TabsTrigger>
                  <TabsTrigger value="gates" className="data-[state=active]:bg-amber-500/20 data-[state=active]:text-amber-200">البوابات</TabsTrigger>
                  <TabsTrigger value="badges" className="data-[state=active]:bg-amber-500/20 data-[state=active]:text-amber-200">الشارات</TabsTrigger>
                  <TabsTrigger value="journal" className="data-[state=active]:bg-amber-500/20 data-[state=active]:text-amber-200">التأملات</TabsTrigger>
                </TabsList>

                {/* نقاط الجلسات */}
                <TabsContent value="scores" className="space-y-2 mt-3 max-h-72 overflow-y-auto custom-scroll">
                  {selected.sessionScores?.length === 0 ? (
                    <EmptyRow text="لا توجد نقاط مسجّلة بعد" />
                  ) : (
                    selected.sessionScores?.map((s) => {
                      const c = getCamp(s.campId);
                      return (
                        <div key={s.id} className="p-2.5 rounded-lg bg-background/40 border border-amber-500/10 text-sm">
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-amber-100">جلسة {s.sessionId}</span>
                            <Badge variant="outline" className="border-amber-500/40 text-amber-300">{s.totalXP} XP</Badge>
                          </div>
                          <div className="text-[11px] text-muted-foreground mt-1">
                            {c?.name} · حضور {s.attendance}/20 · مهمة {s.sessionTask}/30 · مخرج {s.projectOutput}/50 · تكليف {s.homework}/30 · تأمل {s.journal}/10 · ظل {s.shadowFeedback}/10
                          </div>
                          {s.feedback && (
                            <div className="text-[11px] text-amber-200/80 mt-1 italic">ملاحظات: {s.feedback}</div>
                          )}
                        </div>
                      );
                    })
                  )}
                </TabsContent>

                {/* البوابات */}
                <TabsContent value="gates" className="space-y-2 mt-3 max-h-72 overflow-y-auto custom-scroll">
                  {selected.gateScores?.length === 0 ? (
                    <EmptyRow text="لا توجد محاولات بوابات" />
                  ) : (
                    selected.gateScores?.map((g) => {
                      const c = getCamp(g.campId);
                      return (
                        <div key={g.id} className="p-2.5 rounded-lg bg-background/40 border border-amber-500/10 text-sm flex items-center justify-between">
                          <div>
                            <span className="font-semibold text-amber-100">{c?.gateName || `بوابة ${g.campId}`}</span>
                            <div className="text-[11px] text-muted-foreground">المحاولة {g.attemptNumber}</div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="border-amber-500/40 text-amber-300">{g.score}%</Badge>
                            {g.passed ? (
                              <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-500/40">اجتاز</Badge>
                            ) : (
                              <Badge className="bg-rose-500/20 text-rose-300 border-rose-500/40">لم يجتز</Badge>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </TabsContent>

                {/* الشارات */}
                <TabsContent value="badges" className="space-y-2 mt-3 max-h-72 overflow-y-auto custom-scroll">
                  {selected.badges?.length === 0 ? (
                    <EmptyRow text="لا توجد شارات ممنوحة" />
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {selected.badges?.map((b) => (
                        <div key={b.badgeId} className="p-2.5 rounded-lg bg-background/40 border border-amber-500/10 text-center">
                          <div className="text-2xl">{b.badge.icon}</div>
                          <div className="text-xs font-semibold text-amber-100 mt-1">{b.badge.name}</div>
                          <div className="text-[10px] text-muted-foreground">+{b.badge.points} XP</div>
                        </div>
                      ))}
                    </div>
                  )}
                </TabsContent>

                {/* التأملات */}
                <TabsContent value="journal" className="space-y-2 mt-3 max-h-72 overflow-y-auto custom-scroll">
                  {selected.journalEntries?.length === 0 ? (
                    <EmptyRow text="لا توجد تأملات" />
                  ) : (
                    selected.journalEntries?.map((j) => (
                      <div key={j.id} className="p-2.5 rounded-lg bg-background/40 border border-amber-500/10 text-sm">
                        <div className="text-xs font-semibold text-amber-100">جلسة {j.sessionId}</div>
                        <p className="text-xs text-muted-foreground mt-1">{j.content}</p>
                        {j.trainerFeedback && (
                          <div className="text-[11px] text-amber-200/80 mt-1 italic">تعليق المدرب: {j.trainerFeedback}</div>
                        )}
                      </div>
                    ))
                  )}
                </TabsContent>
              </Tabs>

              <DialogFooter>
                <Button
                  variant="outline"
                  className="border-amber-500/30 text-amber-200 hover:bg-amber-500/10"
                  onClick={() => {
                    selectTrainee(selected.id);
                    setView("trainer-score");
                    closeDialog();
                  }}
                >
                  <ClipboardList className="w-4 h-4" />
                  تسجيل نقاط
                </Button>
                <Button
                  variant="outline"
                  className="border-amber-500/30 text-amber-200 hover:bg-amber-500/10"
                  onClick={() => {
                    selectTrainee(selected.id);
                    setView("trainer-badges");
                    closeDialog();
                  }}
                >
                  <Award className="w-4 h-4" />
                  منح شارة
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* حوار اعتماد المشروع */}
      <Dialog open={dialogMode === "project"} onOpenChange={(o) => !o && closeDialog()}>
        <DialogContent className="max-w-md bg-card border-amber-500/30">
          <DialogHeader>
            <DialogTitle className="text-amber-100 flex items-center gap-2">
              <FolderCheck className="w-5 h-5 text-emerald-400" />
              اعتماد مخرج المشروع
            </DialogTitle>
            <DialogDescription>
              {selected?.realName} — اختر المعسكر واكتب ملاحظاتك
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label className="text-amber-200 text-xs mb-1.5 block">المعسكر</Label>
              <Select value={projectCampId} onValueChange={setProjectCampId}>
                <SelectTrigger className="w-full bg-background/40 border-amber-500/20 text-amber-100">
                  <SelectValue placeholder="اختر المعسكر" />
                </SelectTrigger>
                <SelectContent>
                  {CAMPS.map((c) => (
                    <SelectItem key={c.id} value={String(c.id)}>
                      {c.icon} {c.name} — {c.projectOutput}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-amber-200 text-xs mb-1.5 block">ملاحظات المدرب</Label>
              <Textarea
                value={projectFeedback}
                onChange={(e) => setProjectFeedback(e.target.value)}
                placeholder="ملاحظات على المخرج..."
                className="bg-background/40 border-amber-500/20 text-amber-100 min-h-24"
              />
            </div>
          </div>
          <DialogFooter className="gap-2 sm:gap-2">
            <Button
              variant="outline"
              className="border-rose-500/40 text-rose-300 hover:bg-rose-500/10"
              disabled={submitting}
              onClick={() => submitProject(false)}
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              رفض
            </Button>
            <Button
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
              disabled={submitting}
              onClick={() => submitProject(true)}
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              اعتماد
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* حوار الرسالة */}
      <Dialog open={dialogMode === "message"} onOpenChange={(o) => !o && closeDialog()}>
        <DialogContent className="max-w-md bg-card border-amber-500/30">
          <DialogHeader>
            <DialogTitle className="text-amber-100 flex items-center gap-2">
              <Mail className="w-5 h-5 text-amber-400" />
              رسالة تشجيع
            </DialogTitle>
            <DialogDescription>{selected?.realName}</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label className="text-amber-200 text-xs mb-1.5 block">العنوان</Label>
              <Input
                value={msgTitle}
                onChange={(e) => setMsgTitle(e.target.value)}
                placeholder="عنوان الرسالة..."
                className="bg-background/40 border-amber-500/20 text-amber-100"
              />
            </div>
            <div>
              <Label className="text-amber-200 text-xs mb-1.5 block">الرسالة</Label>
              <Textarea
                value={msgBody}
                onChange={(e) => setMsgBody(e.target.value)}
                placeholder="نص الرسالة..."
                className="bg-background/40 border-amber-500/20 text-amber-100 min-h-28"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              className="border-amber-500/30 text-amber-200 hover:bg-amber-500/10"
              onClick={closeDialog}
            >
              إلغاء
            </Button>
            <Button
              className="bg-amber-600 hover:bg-amber-700 text-white"
              disabled={submitting}
              onClick={submitMessage}
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              إرسال
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function IconBtn({
  children,
  title,
  onClick,
}: {
  children: React.ReactNode;
  title: string;
  onClick: () => void;
}) {
  return (
    <button
      title={title}
      onClick={onClick}
      className="p-1.5 rounded-lg text-amber-300 hover:bg-amber-500/15 transition-colors"
    >
      {children}
    </button>
  );
}

function StatPill({ label, value }: { label: string; value: number }) {
  return (
    <div className="p-2.5 rounded-lg bg-background/40 border border-amber-500/10 text-center">
      <div className="text-lg font-black text-amber-100">{value}</div>
      <div className="text-[10px] text-muted-foreground">{label}</div>
    </div>
  );
}

function EmptyRow({ text }: { text: string }) {
  return (
    <div className="text-center text-sm text-muted-foreground py-6">{text}</div>
  );
}
