"use client";

import { useEffect, useState, useMemo, useCallback } from "react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import {
  Search,
  Filter,
  Pencil,
  Loader2,
  Users,
  RefreshCw,
  Crown,
  UserX,
  UserCheck,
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
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
import { getRank, ROLE_LABELS, type UserRole } from "@/lib/game-config";

interface CoordinatorUser {
  id: string;
  realName: string;
  playName: string;
  email: string;
  role: UserRole;
  teamId: string | null;
  team?: { id: string; name: string; icon: string; color: string } | null;
  isActive: boolean;
  totalXP: number;
  coins: number;
  streak: number;
  currentCampId: number;
  jokersRemaining: number;
  createdAt: string;
}

interface TeamRow {
  id: string;
  name: string;
  icon: string;
  color: string;
}

export function CoordinatorUsers() {
  const [users, setUsers] = useState<CoordinatorUser[]>([]);
  const [teams, setTeams] = useState<TeamRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [teamFilter, setTeamFilter] = useState<string>("all");
  const [editUser, setEditUser] = useState<CoordinatorUser | null>(null);
  const [saving, setSaving] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const [usersRes, teamsRes] = await Promise.all([
        fetch("/api/coordinator/users"),
        fetch("/api/coordinator/teams"),
      ]);
      const usersData = await usersRes.json();
      const teamsData = await teamsRes.json();
      setUsers(usersData.users || []);
      setTeams(teamsData.teams || []);
    } catch (e) {
      console.error(e);
      toast.error("تعذّر تحميل المستخدمين");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const filtered = useMemo(() => {
    return users.filter((u) => {
      if (roleFilter !== "all" && u.role !== roleFilter) return false;
      if (teamFilter !== "all") {
        if (teamFilter === "none" && u.teamId) return false;
        if (teamFilter !== "none" && u.teamId !== teamFilter) return false;
      }
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        if (
          !u.realName.toLowerCase().includes(q) &&
          !u.playName.toLowerCase().includes(q) &&
          !u.email.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [users, roleFilter, teamFilter, search]);

  const handleSave = async () => {
    if (!editUser) return;
    setSaving(true);
    try {
      const res = await fetch("/api/coordinator/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: editUser.id,
          isActive: editUser.isActive,
          teamId: editUser.teamId || null,
          role: editUser.role,
          jokersRemaining: editUser.jokersRemaining,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "تعذّر الحفظ");
      }
      toast.success("تم تحديث بيانات المستخدم");
      setEditUser(null);
      await loadUsers();
    } catch (e: any) {
      toast.error(e.message || "تعذّر الحفظ");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4" dir="rtl">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h1 className="text-2xl font-black text-amber-100 flex items-center gap-2">
            <Users className="w-6 h-6 text-amber-400" />
            إدارة المستخدمين
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            عرض وتعديل جميع المستخدمين في النظام
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={loadUsers}
          disabled={loading}
          className="border-amber-500/30 text-amber-200 hover:bg-amber-500/10"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          تحديث
        </Button>
      </div>

      {/* أدوات الفلترة */}
      <Card className="bg-card/70 border-amber-500/20">
        <CardHeader className="pb-3">
          <CardTitle className="text-amber-100 text-base flex items-center gap-2">
            <Filter className="w-4 h-4 text-amber-400" />
            بحث وفلترة
          </CardTitle>
          <CardDescription>
            {filtered.length} من {users.length} مستخدم
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative sm:col-span-1">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="ابحث بالاسم أو البريد..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pr-9 bg-background/40 border-amber-500/20"
            />
          </div>
          <Select value={roleFilter} onValueChange={setRoleFilter}>
            <SelectTrigger className="bg-background/40 border-amber-500/20">
              <SelectValue placeholder="الدور" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">كل الأدوار</SelectItem>
              <SelectItem value="trainee">متدرب</SelectItem>
              <SelectItem value="trainer">مدرب</SelectItem>
              <SelectItem value="coordinator">منسّق</SelectItem>
            </SelectContent>
          </Select>
          <Select value={teamFilter} onValueChange={setTeamFilter}>
            <SelectTrigger className="bg-background/40 border-amber-500/20">
              <SelectValue placeholder="الفريق" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">كل الفرق</SelectItem>
              <SelectItem value="none">بدون فريق</SelectItem>
              {teams.map((t) => (
                <SelectItem key={t.id} value={t.id}>
                  {t.icon} {t.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* جدول المستخدمين */}
      <Card className="bg-card/70 border-amber-500/20">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-amber-500/20 hover:bg-transparent">
                <TableHead className="text-amber-200">الاسم الحقيقي</TableHead>
                <TableHead className="text-amber-200">اسم اللعب</TableHead>
                <TableHead className="text-amber-200 hidden md:table-cell">
                  البريد
                </TableHead>
                <TableHead className="text-amber-200">الدور</TableHead>
                <TableHead className="text-amber-200 hidden lg:table-cell">
                  الفريق
                </TableHead>
                <TableHead className="text-amber-200">XP</TableHead>
                <TableHead className="text-amber-200 hidden md:table-cell">
                  الرتبة
                </TableHead>
                <TableHead className="text-amber-200">الحالة</TableHead>
                <TableHead className="text-amber-200">إجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-12">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto text-amber-400" />
                    <div className="text-sm text-muted-foreground mt-2">
                      جاري التحميل...
                    </div>
                  </TableCell>
                </TableRow>
              ) : filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-12">
                    <div className="text-muted-foreground">
                      لا يوجد مستخدمون مطابقون
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((u, i) => {
                  const rank = getRank(u.totalXP || 0);
                  return (
                    <motion.tr
                      key={u.id}
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: Math.min(i * 0.02, 0.3) }}
                      className="border-amber-500/10 hover:bg-amber-500/5"
                    >
                      <TableCell className="font-semibold text-amber-100">
                        {u.realName}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {u.playName}
                      </TableCell>
                      <TableCell className="text-muted-foreground text-xs hidden md:table-cell">
                        {u.email}
                      </TableCell>
                      <TableCell>
                        <RoleBadge role={u.role} />
                      </TableCell>
                      <TableCell className="hidden lg:table-cell">
                        {u.team ? (
                          <Badge
                            variant="outline"
                            className="border-emerald-500/40 text-emerald-300"
                          >
                            {u.team.icon} {u.team.name}
                          </Badge>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <span className="font-bold text-amber-200">
                          {u.totalXP || 0}
                        </span>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        <span className="text-xs">
                          {rank.icon} {rank.name}
                        </span>
                      </TableCell>
                      <TableCell>
                        {u.isActive ? (
                          <Badge className="bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                            نشط
                          </Badge>
                        ) : (
                          <Badge className="bg-rose-500/15 text-rose-300 border border-rose-500/30">
                            موقوف
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <Button
                          size="sm"
                          variant="outline"
                          className="border-amber-500/30 text-amber-200 hover:bg-amber-500/10"
                          onClick={() => setEditUser({ ...u })}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          تعديل
                        </Button>
                      </TableCell>
                    </motion.tr>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* حوار التعديل */}
      <Dialog
        open={!!editUser}
        onOpenChange={(o) => !o && setEditUser(null)}
      >
        <DialogContent className="bg-card border-amber-500/30 max-w-md">
          <DialogHeader>
            <DialogTitle className="text-amber-100 flex items-center gap-2">
              <Pencil className="w-4 h-4 text-amber-400" />
              تعديل مستخدم
            </DialogTitle>
            <DialogDescription>
              {editUser?.realName} ({editUser?.email})
            </DialogDescription>
          </DialogHeader>

          {editUser && (
            <div className="space-y-4">
              {/* الحالة */}
              <div className="flex items-center justify-between p-3 rounded-lg bg-background/40 border border-amber-500/20">
                <div className="flex items-center gap-2">
                  {editUser.isActive ? (
                    <UserCheck className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <UserX className="w-4 h-4 text-rose-400" />
                  )}
                  <div>
                    <Label className="text-amber-100">حالة الحساب</Label>
                    <p className="text-xs text-muted-foreground">
                      تفعيل أو تعطيل الدخول
                    </p>
                  </div>
                </div>
                <Switch
                  checked={editUser.isActive}
                  onCheckedChange={(v) =>
                    setEditUser({ ...editUser, isActive: v })
                  }
                />
              </div>

              {/* الدور */}
              <div className="space-y-2">
                <Label className="text-amber-100">الدور</Label>
                <Select
                  value={editUser.role}
                  onValueChange={(v) =>
                    setEditUser({ ...editUser, role: v as UserRole })
                  }
                >
                  <SelectTrigger className="bg-background/40 border-amber-500/20">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="trainee">متدرب</SelectItem>
                    <SelectItem value="trainer">مدرب</SelectItem>
                    <SelectItem value="coordinator">منسّق</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* الفريق */}
              <div className="space-y-2">
                <Label className="text-amber-100">الفريق</Label>
                <Select
                  value={editUser.teamId || "none"}
                  onValueChange={(v) =>
                    setEditUser({
                      ...editUser,
                      teamId: v === "none" ? null : v,
                    })
                  }
                >
                  <SelectTrigger className="bg-background/40 border-amber-500/20">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">بدون فريق</SelectItem>
                    {teams.map((t) => (
                      <SelectItem key={t.id} value={t.id}>
                        {t.icon} {t.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* الجوكرات */}
              <div className="space-y-2">
                <Label className="text-amber-100 flex items-center justify-between">
                  <span>الجوكرات المتبقية</span>
                  <span className="text-xs text-muted-foreground">
                    {editUser.jokersRemaining} متبقّي
                  </span>
                </Label>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="border-amber-500/30 text-amber-200"
                    onClick={() =>
                      setEditUser({
                        ...editUser,
                        jokersRemaining: Math.max(0, editUser.jokersRemaining - 1),
                      })
                    }
                  >
                    -
                  </Button>
                  <div className="flex-1 text-center text-2xl font-black text-amber-100">
                    {editUser.jokersRemaining}
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="border-amber-500/30 text-amber-200"
                    onClick={() =>
                      setEditUser({
                        ...editUser,
                        jokersRemaining: editUser.jokersRemaining + 1,
                      })
                    }
                  >
                    +
                  </Button>
                </div>
              </div>

              {/* معلومات إضافية */}
              <div className="grid grid-cols-3 gap-2 pt-2">
                <InfoBox label="XP" value={editUser.totalXP} />
                <InfoBox label="عملات" value={editUser.coins} />
                <InfoBox label="سلسلة" value={editUser.streak} />
              </div>
            </div>
          )}

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setEditUser(null)}
              className="border-amber-500/20"
            >
              إلغاء
            </Button>
            <Button
              onClick={handleSave}
              disabled={saving}
              className="bg-amber-500 hover:bg-amber-600 text-amber-950"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Crown className="w-4 h-4" />
              )}
              حفظ التغييرات
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function RoleBadge({ role }: { role: UserRole }) {
  const map: Record<UserRole, { cls: string; icon: React.ReactNode }> = {
    trainee: {
      cls: "border-amber-500/40 text-amber-300 bg-amber-500/10",
      icon: <span>🧗</span>,
    },
    trainer: {
      cls: "border-emerald-500/40 text-emerald-300 bg-emerald-500/10",
      icon: <span>🎓</span>,
    },
    coordinator: {
      cls: "border-yellow-500/40 text-yellow-300 bg-yellow-500/10",
      icon: <span>📋</span>,
    },
  };
  const c = map[role];
  return (
    <Badge variant="outline" className={c.cls}>
      {c.icon} {ROLE_LABELS[role]}
    </Badge>
  );
}

function InfoBox({ label, value }: { label: string; value: number }) {
  return (
    <div className="text-center p-2 rounded-lg bg-background/40 border border-amber-500/20">
      <div className="text-lg font-black text-amber-100">{value}</div>
      <div className="text-[10px] text-muted-foreground">{label}</div>
    </div>
  );
}
