"use client";

import { useEffect, useState, useCallback } from "react";
import { useGame } from "@/lib/store";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  Vote as VoteIcon,
  Trophy,
  Users,
  BarChart3,
  CheckCircle2,
  Crown,
  Dice5,
  Clapperboard,
  Loader2,
  RefreshCw,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge as UiBadge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { VOTE_CATEGORIES } from "@/lib/game-config";

interface VoteResult {
  user: {
    id: string;
    playName: string;
    realName: string;
    team?: { name: string; icon: string } | null;
  } | null;
  votes: number;
}

interface Trainee {
  id: string;
  playName: string;
  realName: string;
  team?: { name: string; icon: string } | null;
  isMe?: boolean;
}

interface VotesData {
  results: Record<string, VoteResult[]>;
  myVotes: Record<string, string>;
  hasVotedIn: Set<string>;
  weekNumber: number;
  categories: typeof VOTE_CATEGORIES;
}

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  trainer_week: <Crown className="w-5 h-5" />,
  best_activity: <Dice5 className="w-5 h-5" />,
  best_opener: <Clapperboard className="w-5 h-5" />,
};

export function VotesView() {
  const { user, fetchLeaderboard, leaderboard } = useGame();
  const [data, setData] = useState<VotesData | null>(null);
  const [trainees, setTrainees] = useState<Trainee[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [votingFor, setVotingFor] = useState<{ category: string; targetId: string } | null>(null);

  const fetchVotes = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    try {
      const res = await fetch("/api/game/votes");
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || "تعذّر تحميل التصويت");
      // تحويل hasVotedIn من array إلى Set
      const hasVotedIn = new Set<string>(
        Array.isArray(d.hasVotedIn) ? d.hasVotedIn : Array.from(d.hasVotedIn || [])
      );
      setData({ ...d, hasVotedIn });
    } catch (e: any) {
      if (!silent) toast.error(e?.message || "تعذّر تحميل التصويت");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // تحميل قائمة المتدربين عبر لوحة المتصدرين
  useEffect(() => {
    if (!leaderboard) {
      fetchLeaderboard();
    }
  }, [leaderboard, fetchLeaderboard]);

  useEffect(() => {
    if (leaderboard?.weekly?.all) {
      setTrainees(leaderboard.weekly.all as Trainee[]);
    }
  }, [leaderboard]);

  useEffect(() => {
    fetchVotes();
  }, [fetchVotes]);

  async function handleVote(category: string, targetId: string) {
    setVotingFor({ category, targetId });
    try {
      const res = await fetch("/api/game/votes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category, targetId }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || "تعذّر التصويت");
      toast.success("تم تسجيل صوتك");
      await fetchVotes(true);
    } catch (e: any) {
      toast.error(e?.message || "تعذّر التصويت");
    } finally {
      setVotingFor(null);
    }
  }

  // إحصائيات سريعة
  const totalVoters = data
    ? new Set(
        Object.values(data.results)
          .flat()
          .map((r) => r.user?.id)
          .filter(Boolean)
      ).size
    : 0;
  const totalCandidates = trainees.filter((t) => !t.isMe).length;
  const myVotesCount = data ? Object.keys(data.myVotes || {}).length : 0;
  const totalCategories = VOTE_CATEGORIES.length;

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
            <VoteIcon className="w-6 h-6 text-amber-400" />
            التصويت الأسبوعي
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            اختر زملاءك المتميّزين — صوت واحد لكل فئة كل أسبوع
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => fetchVotes(true)}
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
      </motion.div>

      {/* إحصائيات سريعة */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard
          icon={<VoteIcon className="w-4 h-4" />}
          label="صوّت في"
          value={`${myVotesCount}/${totalCategories}`}
          color="amber"
        />
        <StatCard
          icon={<Users className="w-4 h-4" />}
          label="عدد الناخبين"
          value={totalVoters}
          color="emerald"
        />
        <StatCard
          icon={<Trophy className="w-4 h-4" />}
          label="عدد المرشحين"
          value={totalCandidates}
          color="amber"
        />
        <StatCard
          icon={<BarChart3 className="w-4 h-4" />}
          label="أسبوع التصويت"
          value={`#${data?.weekNumber ?? "-"}`}
          color="emerald"
        />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {VOTE_CATEGORIES.map((_, i) => (
            <div
              key={i}
              className="h-96 rounded-2xl bg-card/60 border border-amber-500/15 animate-pulse"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {VOTE_CATEGORIES.map((cat) => {
            const myVoteTarget = data?.myVotes?.[cat.code];
            const myVotedUser = myVoteTarget
              ? trainees.find((t) => t.id === myVoteTarget)
              : null;
            const results = data?.results?.[cat.code] || [];
            const maxVotes = results.reduce((m, r) => Math.max(m, r.votes), 0);
            const totalVotesInCat = results.reduce((s, r) => s + r.votes, 0);
            const candidates = trainees.filter((t) => t.id !== user?.id);

            return (
              <CategoryCard
                key={cat.code}
                cat={cat}
                candidates={candidates}
                results={results}
                maxVotes={maxVotes}
                totalVotesInCat={totalVotesInCat}
                myVotedUser={myVotedUser}
                hasVoted={data?.hasVotedIn?.has(cat.code) || false}
                search={search}
                setSearch={setSearch}
                votingFor={votingFor}
                onVote={handleVote}
                currentUserId={user?.id}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  color: "amber" | "emerald";
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-card/60 backdrop-blur border border-amber-500/20 rounded-xl p-4"
    >
      <div
        className={`inline-flex p-2 rounded-lg mb-2 ${
          color === "amber"
            ? "bg-amber-500/10 text-amber-300"
            : "bg-emerald-500/10 text-emerald-300"
        }`}
      >
        {icon}
      </div>
      <div className="text-2xl font-black text-amber-100">{value}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </motion.div>
  );
}

function CategoryCard({
  cat,
  candidates,
  results,
  maxVotes,
  totalVotesInCat,
  myVotedUser,
  hasVoted,
  search,
  setSearch,
  votingFor,
  onVote,
  currentUserId,
}: {
  cat: (typeof VOTE_CATEGORIES)[number];
  candidates: Trainee[];
  results: VoteResult[];
  maxVotes: number;
  totalVotesInCat: number;
  myVotedUser: Trainee | undefined | null;
  hasVoted: boolean;
  search: string;
  setSearch: (s: string) => void;
  votingFor: { category: string; targetId: string } | null;
  onVote: (category: string, targetId: string) => void;
  currentUserId?: string;
}) {
  const [tab, setTab] = useState<"vote" | "results">("vote");

  const q = search.trim().toLowerCase();
  const filtered = q
    ? candidates.filter(
        (t) =>
          t.playName.toLowerCase().includes(q) ||
          t.realName.toLowerCase().includes(q)
      )
    : candidates;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card/60 backdrop-blur border border-amber-500/20 rounded-2xl p-4 flex flex-col"
    >
      {/* رأس الصنف */}
      <div className="flex items-start gap-3 mb-3 pb-3 border-b border-amber-500/15">
        <div className="flex items-center justify-center w-11 h-11 rounded-xl bg-amber-500/15 text-amber-300 border border-amber-500/30 shrink-0">
          {CATEGORY_ICONS[cat.code] || <VoteIcon className="w-5 h-5" />}
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-black text-amber-100 text-sm flex items-center gap-2">
            {cat.icon} {cat.name}
          </div>
          <div className="text-[11px] text-muted-foreground mt-0.5 leading-snug">
            {cat.description}
          </div>
        </div>
        <UiBadge className="bg-amber-500/15 text-amber-300 border-amber-500/30 text-[10px] shrink-0">
          +{cat.points} XP
        </UiBadge>
      </div>

      {/* حالة التصويت */}
      {hasVoted && myVotedUser ? (
        <div className="flex items-center gap-2 p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 mb-3">
          <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
          <div className="text-xs text-emerald-200 flex-1 min-w-0">
            صوّت لـ{" "}
            <span className="font-bold">
              {myVotedUser.playName || myVotedUser.realName}
            </span>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-2 p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 mb-3">
          <VoteIcon className="w-4 h-4 text-amber-300 shrink-0" />
          <div className="text-xs text-amber-200">
            لم تصوّت بعد في هذه الفئة
          </div>
        </div>
      )}

      {/* تبويب صوّت / نتائج */}
      <div className="flex gap-1 bg-muted/40 rounded-lg p-1 mb-3">
        <button
          onClick={() => setTab("vote")}
          className={`flex-1 text-xs py-1.5 rounded-md font-semibold transition-all ${
            tab === "vote"
              ? "bg-amber-500/20 text-amber-200"
              : "text-muted-foreground hover:text-amber-200"
          }`}
        >
          صوّت
        </button>
        <button
          onClick={() => setTab("results")}
          className={`flex-1 text-xs py-1.5 rounded-md font-semibold transition-all ${
            tab === "results"
              ? "bg-amber-500/20 text-amber-200"
              : "text-muted-foreground hover:text-amber-200"
          }`}
        >
          النتائج ({totalVotesInCat})
        </button>
      </div>

      {/* محتوى التبويب */}
      <div className="flex-1 min-h-0">
        {tab === "vote" ? (
          <div className="space-y-2">
            {hasVoted ? (
              <div className="text-center text-xs text-muted-foreground py-6">
                <CheckCircle2 className="w-8 h-8 mx-auto mb-2 text-emerald-400/60" />
                تم تصويتك في هذه الفئة هذا الأسبوع.
                <br />
                النتائج تتغير مع تصويت الزملاء — راجعها في تبويب «النتائج».
              </div>
            ) : candidates.length === 0 ? (
              <div className="text-center text-xs text-muted-foreground py-6">
                لا يوجد متدربون آخرون للتصويت عليهم
              </div>
            ) : (
              <>
                <div className="relative">
                  <Search className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                  <Input
                    placeholder="ابحث عن متدرب..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="bg-background/40 border-amber-500/15 text-amber-100 h-8 text-xs pr-8"
                  />
                </div>
                <div className="max-h-72 overflow-y-auto custom-scroll space-y-1.5">
                  {filtered.length === 0 ? (
                    <div className="text-center text-xs text-muted-foreground py-4">
                      لا نتائج للبحث
                    </div>
                  ) : (
                    filtered.slice(0, 30).map((t) => {
                      const isVoting =
                        votingFor?.category === cat.code &&
                        votingFor?.targetId === t.id;
                      return (
                        <CandidateRow
                          key={t.id}
                          trainee={t}
                          disabled={hasVoted}
                          isVoting={isVoting}
                          onVote={() => onVote(cat.code, t.id)}
                        />
                      );
                    })
                  )}
                </div>
                {filtered.length > 30 && (
                  <div className="text-center text-[10px] text-muted-foreground/70 py-1">
                    تُعرض أول 30 نتيجة فقط — استخدم البحث لتحديد المتدرب
                  </div>
                )}
              </>
            )}
          </div>
        ) : (
          <ResultsList
            results={results}
            maxVotes={maxVotes}
            totalVotes={totalVotesInCat}
            currentUserId={currentUserId}
          />
        )}
      </div>
    </motion.div>
  );
}

function CandidateRow({
  trainee,
  disabled,
  isVoting,
  onVote,
}: {
  trainee: Trainee;
  disabled: boolean;
  isVoting: boolean;
  onVote: () => void;
}) {
  return (
    <motion.div
      layout
      className="flex items-center justify-between gap-2 p-2 rounded-lg bg-background/40 border border-amber-500/10 hover:border-amber-500/30 transition-all"
    >
      <div className="flex items-center gap-2 min-w-0">
        {trainee.team?.icon && (
          <span className="text-base shrink-0">{trainee.team.icon}</span>
        )}
        <div className="min-w-0">
          <div className="text-xs font-bold text-amber-100 truncate">
            {trainee.playName}
          </div>
          {trainee.realName && (
            <div className="text-[10px] text-muted-foreground truncate">
              {trainee.realName}
              {trainee.team?.name ? ` · ${trainee.team.name}` : ""}
            </div>
          )}
        </div>
      </div>
      <Button
        size="sm"
        onClick={onVote}
        disabled={disabled || isVoting}
        className="bg-gradient-to-l from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white font-bold h-7 text-[11px] px-2.5 shrink-0"
      >
        {isVoting ? (
          <Loader2 className="w-3 h-3 animate-spin" />
        ) : (
          <VoteIcon className="w-3 h-3" />
        )}
        تصويت
      </Button>
    </motion.div>
  );
}

function ResultsList({
  results,
  maxVotes,
  totalVotes,
  currentUserId,
}: {
  results: VoteResult[];
  maxVotes: number;
  totalVotes: number;
  currentUserId?: string;
}) {
  if (results.length === 0) {
    return (
      <div className="text-center text-xs text-muted-foreground py-8">
        <BarChart3 className="w-8 h-8 mx-auto mb-2 opacity-50" />
        لا أصوات مسجّلة بعد في هذه الفئة
      </div>
    );
  }

  return (
    <div className="space-y-2 max-h-72 overflow-y-auto custom-scroll">
      <AnimatePresence initial={false}>
        {results.map((r, idx) => {
          const percent = totalVotes > 0 ? Math.round((r.votes / totalVotes) * 100) : 0;
          const isLeading = r.votes === maxVotes && maxVotes > 0;
          const isMine = r.user?.id === currentUserId;
          return (
            <motion.div
              layout
              key={r.user?.id || idx}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              className={`p-2.5 rounded-lg border ${
                isLeading
                  ? "border-amber-500/40 bg-amber-500/10"
                  : "border-amber-500/15 bg-background/40"
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <div className="flex items-center gap-2 min-w-0">
                  {isLeading && (
                    <span className="text-xs">
                      {idx === 0 ? "👑" : "⭐"}
                    </span>
                  )}
                  {r.user?.team?.icon && (
                    <span className="text-sm">{r.user.team.icon}</span>
                  )}
                  <span
                    className={`text-xs font-bold truncate ${
                      isMine ? "text-emerald-300" : "text-amber-100"
                    }`}
                  >
                    {r.user?.playName || r.user?.realName || "متدرب"}
                    {isMine && (
                      <span className="text-[10px] text-emerald-400/80 mr-1">
                        (أنت)
                      </span>
                    )}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs font-black text-amber-200">
                    {percent}%
                  </span>
                  <UiBadge className="bg-amber-500/15 text-amber-200 border-amber-500/30 text-[10px]">
                    {r.votes} صوت
                  </UiBadge>
                </div>
              </div>
              <div className="h-1.5 bg-background/60 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${percent}%` }}
                  transition={{ duration: 0.5 }}
                  className={`h-full ${
                    isLeading
                      ? "bg-gradient-to-l from-amber-400 to-yellow-500"
                      : "bg-gradient-to-l from-amber-600/60 to-orange-600/40"
                  }`}
                />
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
