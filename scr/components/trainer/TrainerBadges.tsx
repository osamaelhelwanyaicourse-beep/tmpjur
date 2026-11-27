"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { useGame } from "@/lib/store";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  Award,
  Search,
  Loader2,
  Check,
  Sparkles,
  Lock,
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
import { Badge as UiBadge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import type { BadgeDef } from "@/lib/game-config";

interface TraineeMini {
  id: string;
  realName: string;
  playName: string;
  email: string;
  team?: { name: string; icon: string } | null;
  totalXP: number;
  badges: { badge: { code: string; name: string; icon: string; points: number } }[];
}

export function TrainerBadges() {
  const { selectedTraineeId, selectTrainee } = useGame();
  const [trainees, setTrainees] = useState<TraineeMini[]>([]);
  const [availableBadges, setAvailableBadges] = useState<BadgeDef[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [granting, setGranting] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [trRes, bdRes] = await Promise.all([
        fetch("/api/trainer/trainees"),
        fetch("/api/trainer/badge"),
      ]);
      const trData = await trRes.json();
      const bdData = await bdRes.json();
      setTrainees(
        (trData.trainees || []).map((t: any) => ({
          id: t.id,
          realName: t.realName,
          playName: t.playName,
          email: t.email,
          team: t.team,
          totalXP: t.totalXP,
          badges: t.badges || [],
        }))
      );
      setAvailableBadges(bdData.badges || []);
    } catch (e) {
      console.error(e);
      toast.error("تعذّر تحميل البيانات");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredTrainees = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return trainees;
    return trainees.filter(
      (t) =>
        t.realName.toLowerCase().includes(q) ||
        t.playName.toLowerCase().includes(q) ||
        t.email.toLowerCase().includes(q)
    );
  }, [trainees, search]);

  const selectedTrainee = useMemo(
    () => trainees.find((t) => t.id === selectedTraineeId) || null,
    [trainees, selectedTraineeId]
  );

  const grantedCodes = useMemo(() => {
    if (!selectedTrainee) return new Set<string>();
    return new Set(selectedTrainee.badges.map((b) => b.badge.code));
  }, [selectedTrainee]);

  const grouped = useMemo(() => {
    const groups: Record<string, BadgeDef[]> = {
      skill: [],
      behavior: [],
      secret: [],
    };
    for (const b of availableBadges) {
      if (groups[b.type]) groups[b.type].push(b);
    }
    return groups;
  }, [availableBadges]);

  const handleGrant = async (badgeCode: string) => {
    if (!selectedTrainee) return;
    setGranting(badgeCode);
    try {
      const res = await fetch("/api/trainer/badge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: selectedTrainee.id,
          badgeCode,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "خطأ");
      toast.success(
        `تم منح الشارة${data.rankUp ? ` · ترقية رتبة: ${data.rankUp.name}` : ""}`
      );
      loadData();
    } catch (e: any) {
      toast.error(e?.message || "تعذّر منح الشارة");
    } finally {
      setGranting(null);
    }
  };

  const TYPE_LABELS: Record<string, string> = {
    skill: "شارات المهارة",
    behavior: "الشارات السلوكية",
    secret: "الشارات السرية",
  };

  const TYPE_DESC: Record<string, string> = {
    skill: "تُمنح بناءً على تميّز في مهمة محددة",
    behavior: "تُمنح للسلوكيات اللاصفية المتميّزة",
    secret: "شارات خاصة لا يراها المتدرب إلا عند منحها",
  };

  return (
    <div className="space-y-6" dir="rtl">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-2xl sm:text-3xl font-black text-amber-100">
          منح الشارات
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          اختر المتدرب ثم منحه شارة مهارية أو سلوكية أو سرية
        </p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* اختيار المتدرب */}
        <Card className="bg-card/70 border-amber-500/20 lg:col-span-1">
          <CardHeader className="pb-3">
            <CardTitle className="text-amber-100 text-base flex items-center gap-2">
              <Search className="w-4 h-4 text-amber-400" />
              اختيار المتدرب
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="relative">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="ابحث..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pr-9 bg-background/40 border-amber-500/20 text-amber-100"
              />
            </div>
            <div className="max-h-72 overflow-y-auto custom-scroll space-y-1">
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-12 rounded-lg bg-background/40 animate-pulse"
                  />
                ))
              ) : filteredTrainees.length === 0 ? (
                <div className="text-center text-sm text-muted-foreground py-4">
                  لا يوجد متدربون
                </div>
              ) : (
                filteredTrainees.map((t) => {
                  const active = t.id === selectedTraineeId;
                  return (
                    <button
                      key={t.id}
                      onClick={() => selectTrainee(t.id)}
                      className={`w-full flex items-center justify-between p-2.5 rounded-lg border text-right transition-all ${
                        active
                          ? "bg-amber-500/15 border-amber-500/50"
                          : "bg-background/40 border-amber-500/10 hover:border-amber-500/30"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-amber-100 truncate">
                          {t.realName}
                        </div>
                        <div className="text-[11px] text-muted-foreground truncate">
                          {t.playName}
                          {t.team ? ` · ${t.team.icon} ${t.team.name}` : ""}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <UiBadge variant="outline" className="border-amber-500/40 text-amber-300">
                          {t.badges.length}
                        </UiBadge>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </CardContent>
        </Card>

        {/* الشارات */}
        <div className="lg:col-span-2 space-y-4">
          {/* الشارات الممنوحة للمتدرب */}
          {selectedTrainee && (
            <Card className="bg-card/70 border-emerald-500/20">
              <CardHeader className="pb-3">
                <CardTitle className="text-amber-100 text-base flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-400" />
                  شارات {selectedTrainee.realName} الممنوحة
                </CardTitle>
                <CardDescription>
                  {selectedTrainee.badges.length} شارة · {selectedTrainee.totalXP} XP
                </CardDescription>
              </CardHeader>
              <CardContent>
                {selectedTrainee.badges.length === 0 ? (
                  <div className="text-center text-sm text-muted-foreground py-4">
                    لا توجد شارات ممنوحة بعد
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {selectedTrainee.badges.map((b, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30"
                      >
                        <span className="text-lg">{b.badge.icon}</span>
                        <div className="text-xs">
                          <div className="font-semibold text-emerald-200">
                            {b.badge.name}
                          </div>
                          <div className="text-[10px] text-muted-foreground">
                            +{b.badge.points} XP
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* الشارات المتاحة للمنح */}
          <Card className="bg-card/70 border-amber-500/20">
            <CardHeader className="pb-3">
              <CardTitle className="text-amber-100 text-base flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-400" />
                الشارات المتاحة للمنح
              </CardTitle>
              <CardDescription>
                {selectedTrainee
                  ? `اختر شارة لمنحها لـ ${selectedTrainee.realName}`
                  : "اختر متدربًا أولًا"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {!selectedTrainee ? (
                <div className="text-center text-sm text-muted-foreground py-8 flex flex-col items-center gap-2">
                  <Lock className="w-8 h-8 text-amber-400/40" />
                  اختر متدربًا من القائمة لعرض الشارات
                </div>
              ) : loading ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div
                      key={i}
                      className="h-24 rounded-lg bg-background/40 animate-pulse"
                    />
                  ))}
                </div>
              ) : (
                <Tabs defaultValue="skill" dir="rtl">
                  <TabsList className="bg-background/40 border border-amber-500/20 w-full justify-start overflow-x-auto custom-scroll">
                    <TabsTrigger value="skill" className="data-[state=active]:bg-amber-500/20 data-[state=active]:text-amber-200">
                      {TYPE_LABELS.skill} ({grouped.skill.length})
                    </TabsTrigger>
                    <TabsTrigger value="behavior" className="data-[state=active]:bg-amber-500/20 data-[state=active]:text-amber-200">
                      {TYPE_LABELS.behavior} ({grouped.behavior.length})
                    </TabsTrigger>
                    <TabsTrigger value="secret" className="data-[state=active]:bg-amber-500/20 data-[state=active]:text-amber-200">
                      {TYPE_LABELS.secret} ({grouped.secret.length})
                    </TabsTrigger>
                  </TabsList>

                  {(["skill", "behavior", "secret"] as const).map((type) => (
                    <TabsContent key={type} value={type} className="mt-3">
                      <p className="text-xs text-muted-foreground mb-3">
                        {TYPE_DESC[type]}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                        {grouped[type].map((b) => {
                          const granted = grantedCodes.has(b.code);
                          const isGranting = granting === b.code;
                          return (
                            <div
                              key={b.code}
                              className={`p-3 rounded-xl border text-center transition-all ${
                                granted
                                  ? "bg-emerald-500/10 border-emerald-500/30"
                                  : "bg-background/40 border-amber-500/10 hover:border-amber-500/30"
                              }`}
                            >
                              <div className="text-3xl mb-1">{b.icon}</div>
                              <div className="text-sm font-bold text-amber-100">
                                {b.name}
                              </div>
                              <div className="text-[11px] text-muted-foreground line-clamp-2 min-h-[2.5rem] mt-1">
                                {b.description}
                              </div>
                              <div className="text-[11px] text-amber-300 mt-1">
                                +{b.points} XP
                              </div>
                              {granted ? (
                                <div className="mt-2 flex items-center justify-center gap-1 text-xs text-emerald-300 font-semibold">
                                  <Check className="w-3.5 h-3.5" />
                                  ممنوحة
                                </div>
                              ) : (
                                <Button
                                  size="sm"
                                  className="mt-2 w-full bg-amber-600 hover:bg-amber-700 text-white h-7 text-xs"
                                  onClick={() => handleGrant(b.code)}
                                  disabled={isGranting}
                                >
                                  {isGranting ? (
                                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                  ) : (
                                    <Award className="w-3.5 h-3.5" />
                                  )}
                                  منح
                                </Button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </TabsContent>
                  ))}
                </Tabs>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
