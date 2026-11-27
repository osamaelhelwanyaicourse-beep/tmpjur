"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  MessageSquare,
  RefreshCw,
  Trophy,
  Users,
  TrendingUp,
  Star,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge as UiBadge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  PEER_REVIEW_TYPES,
  getCamp,
} from "@/lib/game-config";

interface ReviewUser {
  id: string;
  playName: string;
  realName: string;
  teamId?: string | null;
}
interface ReviewRow {
  id: string;
  reviewerId: string;
  revieweeId: string;
  campId: number;
  sessionId?: number | null;
  situation: string;
  behavior: string;
  impact: string;
  score: number;
  reviewType: string;
  comments?: string | null;
  createdAt: string;
  reviewer: ReviewUser;
  reviewee: ReviewUser;
}

export function TrainerPeerReviews() {
  const [reviews, setReviews] = useState<ReviewRow[]>([]);
  const [loading, setLoading] = useState(true);

  const loadReviews = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/trainer/peer-reviews");
      const data = await res.json();
      setReviews(data.reviews || []);
    } catch (e) {
      console.error(e);
      toast.error("تعذّر تحميل مراجعات الأقران");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  // الإحصائيات
  const stats = useMemo(() => {
    const total = reviews.length;
    const byType: Record<string, number> = {};
    let scoreSum = 0;
    let scoreCount = 0;
    const receivedCount = new Map<string, number>();
    const givenCount = new Map<string, number>();
    const pairsSet = new Set<string>();

    for (const r of reviews) {
      byType[r.reviewType] = (byType[r.reviewType] || 0) + 1;
      if (r.score > 0) {
        scoreSum += r.score;
        scoreCount += 1;
      }
      receivedCount.set(r.revieweeId, (receivedCount.get(r.revieweeId) || 0) + 1);
      givenCount.set(r.reviewerId, (givenCount.get(r.reviewerId) || 0) + 1);
      const pairKey = [r.reviewerId, r.revieweeId].sort().join("→");
      pairsSet.add(pairKey);
    }

    const avgScore = scoreCount > 0 ? Math.round(scoreSum / scoreCount) : 0;

    // أكثر من استلم مراجعات
    const topReceived = Array.from(receivedCount.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([userId, count]) => {
        const u = reviews.find((r) => r.revieweeId === userId)?.reviewee;
        return { user: u, count };
      })
      .filter((x) => x.user);

    // أكثر من قدم مراجعات
    const topGiven = Array.from(givenCount.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([userId, count]) => {
        const u = reviews.find((r) => r.reviewerId === userId)?.reviewer;
        return { user: u, count };
      })
      .filter((x) => x.user);

    return {
      total,
      byType,
      avgScore,
      pairsCount: pairsSet.size,
      topReceived,
      topGiven,
    };
  }, [reviews]);

  // أعلى المراجعات
  const topReviews = useMemo(
    () =>
      [...reviews]
        .sort((a, b) => (b.score || 0) - (a.score || 0))
        .slice(0, 8),
    [reviews]
  );

  const typeLabel = (code: string) =>
    PEER_REVIEW_TYPES.find((t) => t.code === code)?.name || code;
  const typeIcon = (code: string) =>
    PEER_REVIEW_TYPES.find((t) => t.code === code)?.icon || "💬";

  const statCards = [
    {
      label: "إجمالي المراجعات",
      value: stats.total,
      icon: MessageSquare,
      color: "from-amber-500/20 to-amber-600/10",
      iconColor: "text-amber-300",
      border: "border-amber-500/30",
    },
    {
      label: "متوسط الدرجات",
      value: `${stats.avgScore}%`,
      icon: TrendingUp,
      color: "from-yellow-500/20 to-amber-600/10",
      iconColor: "text-yellow-300",
      border: "border-yellow-500/30",
    },
    {
      label: "ثنائيات المراجعة",
      value: stats.pairsCount,
      icon: Users,
      color: "from-emerald-500/20 to-emerald-600/10",
      iconColor: "text-emerald-300",
      border: "border-emerald-500/30",
    },
    {
      label: "أنواع المراجعات",
      value: Object.keys(stats.byType).length,
      icon: Star,
      color: "from-cyan-500/20 to-emerald-600/10",
      iconColor: "text-cyan-300",
      border: "border-cyan-500/30",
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
            مراجعات الأقران
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            نظرة شاملة على مراجعات الأقران بين المتدربين
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={loadReviews}
          disabled={loading}
          className="border-amber-500/30 text-amber-200 hover:bg-amber-500/10"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          تحديث
        </Button>
      </motion.div>

      {/* بطاقات الإحصائيات */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {statCards.map((s, i) => {
          const Icon = s.icon;
          return (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Card className={`bg-gradient-to-br ${s.color} ${s.border} backdrop-blur`}>
                <CardContent className="flex items-center justify-between py-4">
                  <div>
                    <div className="text-2xl sm:text-3xl font-black text-amber-100">
                      {s.value}
                    </div>
                    <div className="text-xs sm:text-sm text-muted-foreground mt-1">
                      {s.label}
                    </div>
                  </div>
                  <div className="w-11 h-11 rounded-xl bg-background/40 flex items-center justify-center">
                    <Icon className={`w-6 h-6 ${s.iconColor}`} />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* التوزيع حسب النوع */}
      <Card className="bg-card/70 border-amber-500/20">
        <CardHeader className="pb-3">
          <CardTitle className="text-amber-100 text-base">
            توزيع المراجعات حسب النوع
          </CardTitle>
          <CardDescription>عدد المراجعات لكل نوع</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {PEER_REVIEW_TYPES.map((t) => {
            const count = stats.byType[t.code] || 0;
            const pct =
              stats.total > 0 ? Math.round((count / stats.total) * 100) : 0;
            return (
              <div
                key={t.code}
                className="p-3 rounded-xl bg-background/40 border border-amber-500/10"
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xl">{t.icon}</span>
                  <span className="text-sm font-bold text-amber-100">
                    {t.name}
                  </span>
                </div>
                <div className="text-2xl font-black text-amber-200">
                  {count}
                </div>
                <div className="text-[11px] text-muted-foreground">
                  {pct}% من الإجمالي
                </div>
                <div className="text-[10px] text-muted-foreground mt-1 line-clamp-1">
                  {t.description}
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      <Tabs defaultValue="top" dir="rtl">
        <TabsList className="bg-background/40 border border-amber-500/20">
          <TabsTrigger value="top" className="data-[state=active]:bg-amber-500/20 data-[state=active]:text-amber-200">
            الأعلى تقييمًا
          </TabsTrigger>
          <TabsTrigger value="received" className="data-[state=active]:bg-amber-500/20 data-[state=active]:text-amber-200">
            الأكثر استلامًا
          </TabsTrigger>
          <TabsTrigger value="given" className="data-[state=active]:bg-amber-500/20 data-[state=active]:text-amber-200">
            الأكثر تقديمًا
          </TabsTrigger>
          <TabsTrigger value="all" className="data-[state=active]:bg-amber-500/20 data-[state=active]:text-amber-200">
            كل المراجعات
          </TabsTrigger>
        </TabsList>

        {/* الأعلى تقييمًا */}
        <TabsContent value="top" className="mt-4">
          <Card className="bg-card/70 border-amber-500/20">
            <CardHeader className="pb-3">
              <CardTitle className="text-amber-100 text-base flex items-center gap-2">
                <Trophy className="w-4 h-4 text-yellow-400" />
                المراجعات الأكثر تميّزًا
              </CardTitle>
              <CardDescription>أعلى 8 مراجعات تقييمًا</CardDescription>
            </CardHeader>
            <CardContent className="max-h-96 overflow-y-auto custom-scroll space-y-2">
              {loading ? (
                <SkeletonRows />
              ) : topReviews.length === 0 ? (
                <EmptyRow text="لا توجد مراجعات بعد" />
              ) : (
                topReviews.map((r, i) => (
                  <ReviewCard key={r.id} r={r} rank={i + 1} />
                ))
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* الأكثر استلامًا */}
        <TabsContent value="received" className="mt-4">
          <Card className="bg-card/70 border-amber-500/20">
            <CardHeader className="pb-3">
              <CardTitle className="text-amber-100 text-base flex items-center gap-2">
                <Users className="w-4 h-4 text-emerald-400" />
                المتدربون الأكثر استلامًا للمراجعات
              </CardTitle>
              <CardDescription>من حصل على أكبر عدد من مراجعات الأقران</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {loading ? (
                <SkeletonRows />
              ) : stats.topReceived.length === 0 ? (
                <EmptyRow text="لا توجد بيانات" />
              ) : (
                stats.topReceived.map((x, i) => (
                  <RankRow
                    key={x.user!.id}
                    index={i + 1}
                    name={x.user!.realName}
                    playName={x.user!.playName}
                    count={x.count}
                    label="مراجعة مستلمة"
                  />
                ))
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* الأكثر تقديمًا */}
        <TabsContent value="given" className="mt-4">
          <Card className="bg-card/70 border-amber-500/20">
            <CardHeader className="pb-3">
              <CardTitle className="text-amber-100 text-base flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-cyan-400" />
                المتدربون الأكثر تقديمًا للمراجعات
              </CardTitle>
              <CardDescription>المعلم الصغير — أكثر من قدّم تغذية راجعة للزملاء</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {loading ? (
                <SkeletonRows />
              ) : stats.topGiven.length === 0 ? (
                <EmptyRow text="لا توجد بيانات" />
              ) : (
                stats.topGiven.map((x, i) => (
                  <RankRow
                    key={x.user!.id}
                    index={i + 1}
                    name={x.user!.realName}
                    playName={x.user!.playName}
                    count={x.count}
                    label="مراجعة مقدّمة"
                  />
                ))
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* كل المراجعات */}
        <TabsContent value="all" className="mt-4">
          <Card className="bg-card/70 border-amber-500/20">
            <CardHeader className="pb-3">
              <CardTitle className="text-amber-100 text-base">
                كل المراجعات ({reviews.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="max-h-96 overflow-y-auto custom-scroll space-y-2">
              {loading ? (
                <SkeletonRows />
              ) : reviews.length === 0 ? (
                <EmptyRow text="لا توجد مراجعات بعد" />
              ) : (
                reviews.map((r) => <ReviewCard key={r.id} r={r} />)
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function ReviewCard({ r, rank }: { r: ReviewRow; rank?: number }) {
  const camp = getCamp(r.campId);
  return (
    <div className="p-3 rounded-lg bg-background/40 border border-amber-500/10">
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex items-center gap-2 min-w-0">
          {rank && (
            <span className="text-amber-400 font-bold text-sm w-5 shrink-0">
              {rank}
            </span>
          )}
          <UiBadge variant="outline" className="border-amber-500/30 text-amber-200 shrink-0">
            {typeIcon(r.reviewType)} {typeLabel(r.reviewType)}
          </UiBadge>
          <div className="text-xs text-muted-foreground truncate">
            {r.reviewer.realName} ← {r.reviewee.realName}
          </div>
        </div>
        <UiBadge
          variant="outline"
          className={`shrink-0 ${
            r.score >= 80
              ? "border-emerald-500/40 text-emerald-300"
              : r.score >= 50
              ? "border-amber-500/40 text-amber-300"
              : "border-rose-500/40 text-rose-300"
          }`}
        >
          {r.score}%
        </UiBadge>
      </div>
      <div className="text-[11px] text-muted-foreground mb-1">
        {camp?.name || `معسكر ${r.campId}`}
        {r.sessionId ? ` · جلسة ${r.sessionId}` : ""}
        {" · "}
        {new Date(r.createdAt).toLocaleDateString("ar-EG")}
      </div>
      {(r.situation || r.behavior || r.impact) && (
        <div className="space-y-1 mt-2 text-xs">
          {r.situation && (
            <div className="text-muted-foreground">
              <span className="text-amber-300 font-semibold">الموقف:</span>{" "}
              {r.situation}
            </div>
          )}
          {r.behavior && (
            <div className="text-muted-foreground">
              <span className="text-amber-300 font-semibold">السلوك:</span>{" "}
              {r.behavior}
            </div>
          )}
          {r.impact && (
            <div className="text-muted-foreground">
              <span className="text-amber-300 font-semibold">الأثر:</span>{" "}
              {r.impact}
            </div>
          )}
        </div>
      )}
      {r.comments && (
        <div className="text-xs text-muted-foreground mt-1.5 italic">
          {r.comments}
        </div>
      )}
    </div>
  );
}

function RankRow({
  index,
  name,
  playName,
  count,
  label,
}: {
  index: number;
  name: string;
  playName: string;
  count: number;
  label: string;
}) {
  return (
    <div className="flex items-center justify-between p-2.5 rounded-lg bg-background/40 border border-amber-500/10">
      <div className="flex items-center gap-2 min-w-0">
        <span className="text-amber-400 font-bold text-sm w-5">{index}</span>
        <div className="min-w-0">
          <div className="text-sm font-bold text-amber-100 truncate">{name}</div>
          <div className="text-[11px] text-muted-foreground truncate">
            {playName}
          </div>
        </div>
      </div>
      <UiBadge variant="outline" className="border-amber-500/40 text-amber-300 shrink-0">
        {count} {label}
      </UiBadge>
    </div>
  );
}

function SkeletonRows() {
  return (
    <>
      {[1, 2, 3, 4].map((i) => (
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
