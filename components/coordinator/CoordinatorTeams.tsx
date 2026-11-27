"use client";

import { useEffect, useState, useCallback } from "react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import {
  UsersRound,
  Plus,
  RefreshCw,
  Loader2,
  Award,
  TrendingUp,
  ChevronLeft,
  ChevronDown,
  UserPlus,
  ArrowLeftRight,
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
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { TEAMS } from "@/lib/game-config";
import { getRank } from "@/lib/game-config";

interface TeamMember {
  id: string;
  realName: string;
  playName: string;
  totalXP: number;
  currentCampId: number;
  streak: number;
  badges: { id: string }[];
}

interface TeamRow {
  id: string;
  name: string;
  icon: string;
  color: string;
  description?: string | null;
  membersCount: number;
  avgXP: number;
  totalBadges: number;
  completedCamps: number;
  members: TeamMember[];
}

interface CoordinatorUser {
  id: string;
  realName: string;
  playName: string;
  email: string;
  role: string;
  teamId: string | null;
  team?: { id: string; name: string } | null;
}

const COLOR_OPTIONS = [
  { value: "amber", label: "ذهبي", cls: "bg-amber-500" },
  { value: "emerald", label: "زمردي", cls: "bg-emerald-500" },
  { value: "rose", label: "وردي", cls: "bg-rose-500" },
  { value: "orange", label: "برتقالي", cls: "bg-orange-500" },
  { value: "cyan", label: "سماوي", cls: "bg-cyan-500" },
  { value: "violet", label: "بنفسجي", cls: "bg-violet-500" },
  { value: "yellow", label: "أصفر", cls: "bg-yellow-500" },
];

const ICON_OPTIONS = ["🦅", "🦉", "🏮", "🔥", "⚔️", "🛡️", "🏹", "🐺", "🦁", "🐉", "⭐", "🌟"];

export function CoordinatorTeams() {
  const [teams, setTeams] = useState<TeamRow[]>([]);
  const [users, setUsers] = useState<CoordinatorUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [moveOpen, setMoveOpen] = useState<{
    user: CoordinatorUser;
    fromTeam: string;
  } | null>(null);
  const [saving, setSaving] = useState(false);

  // نموذج الإنشاء
  const [formName, setFormName] = useState("");
  const [formIcon, setFormIcon] = useState("🦅");
  const [formColor, setFormColor] = useState("amber");
  const [formDescription, setFormDescription] = useState("");

  // نموذج النقل
  const [moveTarget, setMoveTarget] = useState<string>("none");

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [teamsRes, usersRes] = await Promise.all([
        fetch("/api/coordinator/teams"),
        fetch("/api/coordinator/users"),
      ]);
      const teamsData = await teamsRes.json();
      const usersData = await usersRes.json();
      setTeams(teamsData.teams || []);
      setUsers(usersData.users || []);
    } catch (e) {
      console.error(e);
      toast.error("تعذّر تحميل الفرق");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleCreate = async () => {
    if (!formName.trim() || !formIcon || !formColor) {
      toast.error("الاسم والأيقونة واللون مطلوبة");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/coordinator/teams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formName.trim(),
          icon: formIcon,
          color: formColor,
          description: formDescription.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "تعذّر إنشاء الفريق");
      toast.success(`تم إنشاء فريق ${formName}`);
      setCreateOpen(false);
      setFormName("");
      setFormIcon("🦅");
      setFormColor("amber");
      setFormDescription("");
      await loadAll();
    } catch (e: any) {
      toast.error(e.message || "تعذّر إنشاء الفريق");
    } finally {
      setSaving(false);
    }
  };

  const handleMove = async () => {
    if (!moveOpen) return;
    setSaving(true);
    try {
      const res = await fetch("/api/coordinator/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: moveOpen.user.id,
          teamId: moveTarget === "none" ? null : moveTarget,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "تعذّر نقل العضو");
      toast.success("تم نقل العضو بنجاح");
      setMoveOpen(null);
      setMoveTarget("none");
      await loadAll();
    } catch (e: any) {
      toast.error(e.message || "تعذّر نقل العضو");
    } finally {
      setSaving(false);
    }
  };

  // المتدربون بدون فريق
  const unassigned = users.filter(
    (u) => u.role === "trainee" && !u.teamId
  );

  return (
    <div className="space-y-4" dir="rtl">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h1 className="text-2xl font-black text-amber-100 flex items-center gap-2">
            <UsersRound className="w-6 h-6 text-emerald-400" />
            إدارة الفرق
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {teams.length} فريق · {unassigned.length} متدرب بدون فريق
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={loadAll}
            disabled={loading}
            className="border-amber-500/30 text-amber-200 hover:bg-amber-500/10"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            تحديث
          </Button>
          <Button
            size="sm"
            onClick={() => setCreateOpen(true)}
            className="bg-emerald-600 hover:bg-emerald-700 text-white"
          >
            <Plus className="w-4 h-4" />
            إنشاء فريق
          </Button>
        </div>
      </div>

      {/* بطاقات الفرق */}
      {loading ? (
        <div className="text-center py-12">
          <Loader2 className="w-8 h-8 animate-spin mx-auto text-emerald-400" />
          <div className="text-sm text-muted-foreground mt-2">جاري التحميل...</div>
        </div>
      ) : teams.length === 0 ? (
        <Card className="bg-card/70 border-amber-500/20">
          <CardContent className="py-12 text-center text-muted-foreground">
            <UsersRound className="w-12 h-12 mx-auto mb-3 opacity-40" />
            لا توجد فرق بعد — أنشئ أول فريق
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {teams.map((team, i) => (
            <motion.div
              key={team.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i * 0.06, 0.4) }}
            >
              <TeamCard
                team={team}
                unassignedCount={unassigned.length}
                onMoveMember={(memberId) => {
                  const u = users.find((x) => x.id === memberId);
                  if (u) {
                    setMoveOpen({ user: u, fromTeam: team.id });
                    setMoveTarget("none");
                  }
                }}
              />
            </motion.div>
          ))}
        </div>
      )}

      {/* قسم المتدربين بدون فريق */}
      {unassigned.length > 0 && (
        <Card className="bg-card/70 border-amber-500/20">
          <CardHeader className="pb-3">
            <CardTitle className="text-amber-100 text-base flex items-center gap-2">
              <UserPlus className="w-4 h-4 text-amber-400" />
              متدربون بدون فريق
            </CardTitle>
            <CardDescription>
              {unassigned.length} متدرب بانتظار تعيين فريق
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {unassigned.map((u) => (
              <div
                key={u.id}
                className="flex items-center justify-between p-2.5 rounded-lg bg-background/40 border border-amber-500/10"
              >
                <div className="min-w-0">
                  <div className="text-sm font-bold text-amber-100 truncate">
                    {u.realName}
                  </div>
                  <div className="text-[11px] text-muted-foreground truncate">
                    {u.playName}
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  className="border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/10"
                  onClick={() => {
                    setMoveOpen({ user: u, fromTeam: "" });
                    setMoveTarget("none");
                  }}
                >
                  <ArrowLeftRight className="w-3.5 h-3.5" />
                  تعيين
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* حوار إنشاء فريق */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="bg-card border-amber-500/30 max-w-md max-h-[90vh] overflow-y-auto custom-scroll">
          <DialogHeader>
            <DialogTitle className="text-amber-100 flex items-center gap-2">
              <Plus className="w-4 h-4 text-emerald-400" />
              إنشاء فريق جديد
            </DialogTitle>
            <DialogDescription>
              أنشئ قبيلة جديدة للمتدربين
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-amber-100">اسم الفريق *</Label>
              <Input
                placeholder="مثال: النسور"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                className="bg-background/40 border-amber-500/20"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-amber-100">الأيقونة *</Label>
              <div className="flex flex-wrap gap-2">
                {ICON_OPTIONS.map((ic) => (
                  <button
                    key={ic}
                    type="button"
                    onClick={() => setFormIcon(ic)}
                    className={`w-10 h-10 rounded-lg flex items-center justify-center text-xl transition-all ${
                      formIcon === ic
                        ? "bg-emerald-500/30 border-2 border-emerald-500/60 scale-110"
                        : "bg-background/40 border border-amber-500/20 hover:border-amber-500/50"
                    }`}
                  >
                    {ic}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-amber-100">اللون *</Label>
              <div className="flex flex-wrap gap-2">
                {COLOR_OPTIONS.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    onClick={() => setFormColor(c.value)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border transition-all ${
                      formColor === c.value
                        ? "border-emerald-500/60 bg-emerald-500/10"
                        : "border-amber-500/20 bg-background/40 hover:border-amber-500/50"
                    }`}
                  >
                    <span className={`w-4 h-4 rounded ${c.cls}`}></span>
                    <span className="text-xs text-amber-100">{c.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-amber-100">الوصف (اختياري)</Label>
              <Textarea
                placeholder="وصف قصير للفريق..."
                value={formDescription}
                onChange={(e) => setFormDescription(e.target.value)}
                className="bg-background/40 border-amber-500/20 min-h-20"
              />
            </div>

            <div className="text-xs text-muted-foreground bg-background/40 p-2 rounded border border-amber-500/10">
              يمكنك الإلهام من الفرق الافتراضية:{" "}
              {TEAMS.map((t) => `${t.icon} ${t.name}`).join("، ")}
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
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Plus className="w-4 h-4" />
              )}
              إنشاء
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* حوار نقل عضو */}
      <Dialog
        open={!!moveOpen}
        onOpenChange={(o) => !o && setMoveOpen(null)}
      >
        <DialogContent className="bg-card border-amber-500/30 max-w-md">
          <DialogHeader>
            <DialogTitle className="text-amber-100 flex items-center gap-2">
              <ArrowLeftRight className="w-4 h-4 text-amber-400" />
              نقل عضو بين الفرق
            </DialogTitle>
            <DialogDescription>
              نقل {moveOpen?.user.realName} ({moveOpen?.user.playName})
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3">
            <div className="p-3 rounded-lg bg-background/40 border border-amber-500/20">
              <div className="text-xs text-muted-foreground mb-1">
                الفريق الحالي
              </div>
              <div className="text-sm font-bold text-amber-100">
                {moveOpen?.fromTeam
                  ? teams.find((t) => t.id === moveOpen.fromTeam)?.name || "—"
                  : "بدون فريق"}
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-amber-100">الفريق الجديد</Label>
              <Select value={moveTarget} onValueChange={setMoveTarget}>
                <SelectTrigger className="bg-background/40 border-amber-500/20">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">بدون فريق</SelectItem>
                  {teams
                    .filter((t) => t.id !== moveOpen?.fromTeam)
                    .map((t) => (
                      <SelectItem key={t.id} value={t.id}>
                        {t.icon} {t.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setMoveOpen(null)}
              className="border-amber-500/20"
            >
              إلغاء
            </Button>
            <Button
              onClick={handleMove}
              disabled={saving}
              className="bg-amber-500 hover:bg-amber-600 text-amber-950"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <ArrowLeftRight className="w-4 h-4" />
              )}
              نقل العضو
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function TeamCard({
  team,
  onMoveMember,
}: {
  team: TeamRow;
  unassignedCount: number;
  onMoveMember: (memberId: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const colorCls = colorToClass(team.color);

  return (
    <Card className={`bg-card/70 ${colorCls.border} overflow-hidden`}>
      {/* رأس الفريق */}
      <div className={`p-4 bg-gradient-to-br ${colorCls.gradient}`}>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-background/40 flex items-center justify-center text-2xl">
              {team.icon}
            </div>
            <div>
              <CardTitle className="text-amber-100">{team.name}</CardTitle>
              {team.description && (
                <CardDescription className="text-amber-200/70 text-xs mt-1 line-clamp-2">
                  {team.description}
                </CardDescription>
              )}
            </div>
          </div>
          <Badge className="bg-background/40 text-amber-100 border border-amber-500/30">
            {team.membersCount} عضو
          </Badge>
        </div>
      </div>

      <CardContent className="pt-4">
        {/* إحصائيات سريعة */}
        <div className="grid grid-cols-3 gap-2 mb-4">
          <StatBox
            icon={<TrendingUp className="w-3.5 h-3.5" />}
            label="متوسط XP"
            value={team.avgXP}
            color="text-amber-300"
          />
          <StatBox
            icon={<Award className="w-3.5 h-3.5" />}
            label="الشارات"
            value={team.totalBadges}
            color="text-emerald-300"
          />
          <StatBox
            icon={<UsersRound className="w-3.5 h-3.5" />}
            label="أكملوا"
            value={team.completedCamps}
            color="text-yellow-300"
          />
        </div>

        {/* قائمة الأعضاء القابلة للطي */}
        {team.membersCount > 0 ? (
          <Collapsible open={open} onOpenChange={setOpen}>
            <CollapsibleTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="w-full justify-between text-amber-200 hover:bg-amber-500/10"
              >
                <span>عرض الأعضاء ({team.membersCount})</span>
                <ChevronLeft
                  className={`w-4 h-4 transition-transform ${
                    open ? "-rotate-90" : ""
                  }`}
                />
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent className="mt-2 space-y-1.5 max-h-72 overflow-y-auto custom-scroll">
              {team.members.map((m) => {
                const rank = getRank(m.totalXP || 0);
                return (
                  <div
                    key={m.id}
                    className="flex items-center justify-between p-2 rounded-lg bg-background/40 border border-amber-500/10"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-amber-100 truncate">
                        {m.realName}
                      </div>
                      <div className="text-[10px] text-muted-foreground truncate">
                        {rank.icon} {rank.name} · معسكر {m.currentCampId} ·{" "}
                        {m.badges.length} شارة
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs font-bold text-amber-200">
                        {m.totalXP}
                      </span>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 w-7 p-0 text-amber-300 hover:bg-amber-500/10"
                        onClick={() => onMoveMember(m.id)}
                        title="نقل لفريق آخر"
                      >
                        <ArrowLeftRight className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </CollapsibleContent>
          </Collapsible>
        ) : (
          <div className="text-center text-xs text-muted-foreground py-3">
            لا يوجد أعضاء بعد
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function StatBox({
  icon,
  label,
  value,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  color: string;
}) {
  return (
    <div className="text-center p-2 rounded-lg bg-background/40 border border-amber-500/10">
      <div className={`flex items-center justify-center ${color} mb-1`}>
        {icon}
      </div>
      <div className="text-base font-black text-amber-100">{value}</div>
      <div className="text-[10px] text-muted-foreground">{label}</div>
    </div>
  );
}

function colorToClass(color: string): {
  border: string;
  gradient: string;
} {
  const map: Record<string, { border: string; gradient: string }> = {
    amber: {
      border: "border-amber-500/30",
      gradient: "from-amber-500/20 to-orange-600/10",
    },
    emerald: {
      border: "border-emerald-500/30",
      gradient: "from-emerald-500/20 to-teal-600/10",
    },
    rose: {
      border: "border-rose-500/30",
      gradient: "from-rose-500/20 to-pink-600/10",
    },
    orange: {
      border: "border-orange-500/30",
      gradient: "from-orange-500/20 to-amber-600/10",
    },
    cyan: {
      border: "border-cyan-500/30",
      gradient: "from-cyan-500/20 to-sky-600/10",
    },
    violet: {
      border: "border-violet-500/30",
      gradient: "from-violet-500/20 to-purple-600/10",
    },
    yellow: {
      border: "border-yellow-500/30",
      gradient: "from-yellow-500/20 to-amber-600/10",
    },
  };
  return map[color] || map.amber;
}
