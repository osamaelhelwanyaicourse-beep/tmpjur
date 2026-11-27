"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { useGame } from "@/lib/store";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { Send, Loader2, MessagesSquare, RefreshCw, Hash } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge as UiBadge } from "@/components/ui/badge";
import { ROLE_ICONS, ROLE_LABELS } from "@/lib/game-config";

interface ChatMessage {
  id: string;
  userId: string;
  teamId: string | null;
  content: string;
  type: string;
  createdAt: string;
  user: {
    id: string;
    playName: string;
    realName: string;
    role: "trainee" | "trainer" | "coordinator";
  };
}

const MAX_LEN = 500;

export function ChatView() {
  const { user, team } = useGame();
  const [tab, setTab] = useState<"general" | "team">("general");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [draft, setDraft] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  const hasTeam = !!user?.teamId || !!team;

  // ضبط التبويب الافتراضي عند غياب فريق
  useEffect(() => {
    if (!hasTeam && tab === "team") setTab("general");
  }, [hasTeam, tab]);

  const fetchMessages = useCallback(
    async (silent = false) => {
      if (!user) return;
      if (!silent) setLoading(true);
      else setRefreshing(true);
      try {
        const teamOnly = tab === "team";
        const res = await fetch(`/api/game/chat?team=${teamOnly ? "true" : "false"}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "تعذّر تحميل الرسائل");
        setMessages(data.messages || []);
      } catch (e: any) {
        if (!silent) toast.error(e?.message || "تعذّر تحميل الرسائل");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [tab, user]
  );

  // الجلب الأولي + polling كل 5 ثوانٍ
  useEffect(() => {
    fetchMessages();
    const interval = setInterval(() => {
      fetchMessages(true);
    }, 5000);
    return () => clearInterval(interval);
  }, [fetchMessages]);

  // التمرير إلى آخر رسالة بعد التحديث
  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages]);

  async function handleSend() {
    const content = draft.trim();
    if (!content) return;
    if (content.length > MAX_LEN) {
      toast.error(`الرسالة طويلة جدًا (الحد ${MAX_LEN} حرف)`);
      return;
    }
    if (!user) return;
    const teamOnly = tab === "team";
    setSending(true);
    try {
      const res = await fetch("/api/game/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, teamOnly }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "تعذّر إرسال الرسالة");
      // إضافة الرسالة محليًا فورًا
      setMessages((prev) => [...prev, data.message]);
      setDraft("");
    } catch (e: any) {
      toast.error(e?.message || "تعذّر إرسال الرسالة");
    } finally {
      setSending(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    // Ctrl/Cmd + Enter للإرسال السريع
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      handleSend();
    }
  }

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
            <MessagesSquare className="w-6 h-6 text-amber-400" />
            المحادثات
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            تبادل الرسائل مع زملائك — عام للدفعة أو خاص بفريقك
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => fetchMessages(true)}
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

      {/* التبويبات */}
      <div className="flex gap-2 bg-card/40 backdrop-blur border border-amber-500/20 rounded-xl p-1.5 w-fit">
        <TabButton
          active={tab === "general"}
          onClick={() => setTab("general")}
          icon={<Hash className="w-4 h-4" />}
          label="محادثة عامة"
        />
        {hasTeam && (
          <TabButton
            active={tab === "team"}
            onClick={() => setTab("team")}
            icon={<span className="text-base leading-none">{team?.icon || "👥"}</span>}
            label={`فريق ${team?.name || ""}`}
          />
        )}
      </div>

      {/* صندوق المحادثة */}
      <div className="bg-card/60 backdrop-blur border border-amber-500/20 rounded-2xl overflow-hidden flex flex-col h-[60vh] min-h-[400px]">
        {/* شريط معلومات */}
        <div className="px-4 py-2.5 border-b border-amber-500/15 bg-amber-500/5 flex items-center justify-between">
          <div className="text-xs text-amber-200/80">
            {tab === "general"
              ? "قناة عامة — يراها كل المتدربين والمدرّبون"
              : `قناة الفريق ${team?.name || ""} — يراها أعضاء فريقك فقط`}
          </div>
          <div className="text-[10px] text-muted-foreground">
            {messages.length} رسالة
          </div>
        </div>

        {/* قائمة الرسائل */}
        <div
          ref={listRef}
          className="flex-1 overflow-y-auto custom-scroll p-4 space-y-3"
        >
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-16 rounded-xl bg-background/40 animate-pulse"
                />
              ))}
            </div>
          ) : messages.length === 0 ? (
            <EmptyChat tab={tab} teamName={team?.name} />
          ) : (
            <AnimatePresence initial={false}>
              {messages.map((m, idx) => {
                const isMine = m.user?.id === user?.id;
                const prev = messages[idx - 1];
                const showHeader =
                  !prev || prev.user?.id !== m.user?.id || isNewGroup(prev.createdAt, m.createdAt);
                return (
                  <MessageBubble
                    key={m.id}
                    message={m}
                    isMine={isMine}
                    showHeader={showHeader}
                  />
                );
              })}
            </AnimatePresence>
          )}
        </div>

        {/* حقل الإدخال */}
        <div className="border-t border-amber-500/15 bg-card/40 p-3">
          <div className="flex flex-col sm:flex-row gap-2 items-end sm:items-center">
            <div className="flex-1 w-full">
              <Textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={
                  tab === "team"
                    ? `اكتب رسالة لفريق ${team?.name || ""}...`
                    : "اكتب رسالة عامة..."
                }
                maxLength={MAX_LEN}
                disabled={sending}
                className="bg-background/50 border-amber-500/20 text-amber-50 placeholder:text-muted-foreground/60 min-h-[44px] resize-none"
                rows={1}
              />
              <div className="flex justify-between mt-1 px-1">
                <span className="text-[10px] text-muted-foreground/70">
                  Ctrl+Enter للإرسال السريع
                </span>
                <span
                  className={`text-[10px] ${
                    draft.length > MAX_LEN - 50
                      ? "text-amber-400"
                      : "text-muted-foreground/70"
                  }`}
                >
                  {draft.length} / {MAX_LEN}
                </span>
              </div>
            </div>
            <Button
              onClick={handleSend}
              disabled={sending || !draft.trim()}
              className="bg-gradient-to-l from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white font-bold h-11 sm:h-auto sm:px-5"
            >
              {sending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
              إرسال
            </Button>
          </div>
        </div>
      </div>

      {/* ملاحظة */}
      <div className="text-xs text-muted-foreground/70 text-center">
        يتم تحديث الرسائل تلقائيًا كل 5 ثوانٍ. الرسائل من المدرب والمنسّق تظهر بلون ذهبي مميز.
      </div>
    </div>
  );
}

// ===== تبويب =====
function TabButton({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
        active
          ? "bg-amber-500/20 text-amber-200 border border-amber-500/40"
          : "text-muted-foreground hover:text-amber-200 hover:bg-amber-500/5 border border-transparent"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

// ===== فقاعة رسالة =====
function MessageBubble({
  message,
  isMine,
  showHeader,
}: {
  message: ChatMessage;
  isMine: boolean;
  showHeader: boolean;
}) {
  const isStaff =
    message.user?.role === "trainer" || message.user?.role === "coordinator";
  const isSystem = message.type === "system";
  const isAnnouncement = message.type === "announcement";

  if (isSystem) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center my-2"
      >
        <span className="inline-block text-xs px-3 py-1 rounded-full bg-muted/60 text-muted-foreground border border-amber-500/10">
          {message.content}
                        </span>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex ${isMine ? "justify-start" : "justify-end"}`}
    >
      <div
        className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-3.5 py-2.5 border ${
          isAnnouncement
            ? "bg-gradient-to-l from-amber-500/20 to-yellow-600/10 border-amber-400/50"
            : isStaff
            ? "bg-gradient-to-l from-amber-500/15 to-amber-600/5 border-amber-500/40"
            : isMine
            ? "bg-emerald-500/15 border-emerald-500/30"
            : "bg-background/50 border-amber-500/15"
        }`}
      >
        {showHeader && (
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-sm">
              {ROLE_ICONS[message.user?.role || "trainee"]}
            </span>
            <span
              className={`text-xs font-bold ${
                isStaff ? "text-amber-300" : "text-amber-100"
              }`}
            >
              {message.user?.playName || message.user?.realName || "مجهول"}
            </span>
            {(isStaff || isAnnouncement) && (
              <UiBadge className="bg-amber-500/25 text-amber-200 border-amber-500/40 text-[9px] px-1.5 py-0">
                {isAnnouncement ? "إعلان" : ROLE_LABELS[message.user?.role || "trainee"]}
              </UiBadge>
            )}
            <span className="text-[10px] text-muted-foreground/70 mr-auto">
              {formatTime(message.createdAt)}
            </span>
          </div>
        )}
        <div
          className={`text-sm whitespace-pre-wrap break-words ${
            isAnnouncement ? "text-amber-50" : "text-foreground/90"
          }`}
        >
          {message.content}
        </div>
        {!showHeader && (
          <div className="text-[9px] text-muted-foreground/60 text-left mt-0.5">
            {formatTime(message.createdAt)}
          </div>
        )}
      </div>
    </motion.div>
  );
}

// ===== حالة فارغة =====
function EmptyChat({
  tab,
  teamName,
}: {
  tab: "general" | "team";
  teamName?: string | null;
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="h-full flex flex-col items-center justify-center text-center py-12"
    >
      <div className="text-5xl mb-3 opacity-70">
        {tab === "general" ? "💬" : teamName ? "👥" : "🔒"}
      </div>
      <div className="text-amber-100 font-bold mb-1">
        {tab === "general"
          ? "لا توجد رسائل بعد"
          : `لا توجد رسائل في فريق ${teamName || ""} بعد`}
      </div>
      <div className="text-sm text-muted-foreground">
        كن أول من يبدأ المحادثة — اكتب رسالتك في الأسفل
      </div>
    </motion.div>
  );
}

// ===== أدوات مساعدة =====
function formatTime(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleTimeString("ar-EG", {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

function isNewGroup(prevISO: string, currISO: string): boolean {
  try {
    const prev = new Date(prevISO).getTime();
    const curr = new Date(currISO).getTime();
    return curr - prev > 5 * 60 * 1000; // أكثر من 5 دقائق
  } catch {
    return false;
  }
}
