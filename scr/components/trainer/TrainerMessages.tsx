"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { useGame } from "@/lib/store";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  Mail,
  Search,
  Loader2,
  Send,
  Sparkles,
  History,
  MailOpen,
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

interface TraineeMini {
  id: string;
  realName: string;
  playName: string;
  email: string;
  team?: { name: string; icon: string } | null;
  currentCampId: number;
}

interface SentMessage {
  id: string;
  traineeId: string;
  traineeName: string;
  title: string;
  message: string;
  sentAt: number;
}

interface MessageTemplate {
  code: string;
  title: string;
  body: (name: string) => string;
  color: string;
  icon: string;
}

const TEMPLATES: MessageTemplate[] = [
  {
    code: "gate_passed",
    title: "اجتياز البوابة",
    body: (name) =>
      `أحسنت يا ${name}! عبرت البوابة بنجاح. حقيبتك أصبحت أقوى، والمسيرة تمضي نحو القمة. استعد للمعسكر التالي بثقة.`,
    color: "from-emerald-500/15 to-teal-600/10 border-emerald-500/30",
    icon: "🥾",
  },
  {
    code: "stumble",
    title: "تعثّر في البوابة",
    body: (name) =>
      `لا بأس يا ${name}، البوابات صُمّمت لتُتقن لا لتُسقط. راجع ملاحظاتي على المخرج، وسنجلس 20 دقيقة قبل المحاولة التالية لتجاوزها معًا.`,
    color: "from-rose-500/15 to-rose-600/10 border-rose-500/30",
    icon: "🌅",
  },
  {
    code: "excellence",
    title: "تميّز",
    body: (name) =>
      `مخرجك في آخر مهمة كان من أقوى ما رأيناه في الدفعة يا ${name}. واصل هذا المستوى، فالقمة قريبة من أمثالك.`,
    color: "from-amber-500/15 to-yellow-600/10 border-amber-500/30",
    icon: "🌟",
  },
  {
    code: "absence",
    title: "غياب",
    body: (name) =>
      `افتقدناك في الجلسة يا ${name}. هذه مهمة التعويض (خلال 5 أيام) لتعود إلى سلسلتك وتحتفظ بـ 80% من النقاط. أنا بانتظارك.`,
    color: "from-orange-500/15 to-rose-600/10 border-orange-500/30",
    icon: "📅",
  },
  {
    code: "encouragement",
    title: "تشجيع عام",
    body: (name) =>
      `مرحبًا يا ${name}، تذكّر أن كل خطوة في هذا الطريق تقرّبك من القمة. أنا هنا لو احتجت أي مساعدة في رحلتك التدريبية.`,
    color: "from-cyan-500/15 to-emerald-600/10 border-cyan-500/30",
    icon: "💌",
  },
  {
    code: "streak",
    title: "كسر السلسلة",
    body: (name) =>
      `لاحظت أن سلسلتك توقّفت يا ${name}. لا تقلق، عودة البطل بانتظارك: أنجز المهمة التعويضية خلال 5 أيام لتعود بقوة.`,
    color: "from-yellow-500/15 to-amber-600/10 border-yellow-500/30",
    icon: "⚡",
  },
];

export function TrainerMessages() {
  const { selectedTraineeId, selectTrainee } = useGame();
  const [trainees, setTrainees] = useState<TraineeMini[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sending, setSending] = useState(false);

  // الحقول المخصصة
  const [customTitle, setCustomTitle] = useState("");
  const [customBody, setCustomBody] = useState("");

  // سجل الرسائل المرسلة (محلي)
  const [sent, setSent] = useState<SentMessage[]>([]);

  const loadTrainees = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/trainer/trainees");
      const data = await res.json();
      setTrainees(
        (data.trainees || []).map((t: any) => ({
          id: t.id,
          realName: t.realName,
          playName: t.playName,
          email: t.email,
          team: t.team,
          currentCampId: t.currentCampId,
        }))
      );
    } catch (e) {
      console.error(e);
      toast.error("تعذّر تحميل المتدربين");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTrainees();
  }, [loadTrainees]);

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

  const sendMessage = async (title: string, message: string) => {
    if (!selectedTrainee) {
      toast.error("اختر متدربًا أولًا");
      return;
    }
    if (!title.trim() || !message.trim()) {
      toast.error("العنوان والرسالة مطلوبان");
      return;
    }
    setSending(true);
    try {
      const res = await fetch("/api/trainer/message", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: selectedTrainee.id,
          title: title.trim(),
          message: message.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "خطأ");
      toast.success(`تم إرسال الرسالة إلى ${selectedTrainee.realName}`);
      setSent((prev) => [
        {
          id: data.notification?.id || String(Date.now()),
          traineeId: selectedTrainee.id,
          traineeName: selectedTrainee.realName,
          title: title.trim(),
          message: message.trim(),
          sentAt: Date.now(),
        },
        ...prev,
      ]);
      setCustomTitle("");
      setCustomBody("");
    } catch (e: any) {
      toast.error(e?.message || "تعذّر إرسال الرسالة");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6" dir="rtl">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-2xl sm:text-3xl font-black text-amber-100">
          رسائل التشجيع
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          اختر متدربًا وأرسل له رسالة جاهزة أو مخصّصة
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
                      {active && (
                        <Mail className="w-4 h-4 text-amber-300 shrink-0" />
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </CardContent>
        </Card>

        {/* القوالب والرسالة المخصصة */}
        <div className="lg:col-span-2 space-y-4">
          {/* القوالب الجاهزة */}
          <Card className="bg-card/70 border-amber-500/20">
            <CardHeader className="pb-3">
              <CardTitle className="text-amber-100 text-base flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-400" />
                قوالب الرسائل الجاهزة
              </CardTitle>
              <CardDescription>
                {selectedTrainee
                  ? `أرسل قالبًا سريعًا إلى ${selectedTrainee.realName}`
                  : "اختر متدربًا أولًا"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {!selectedTrainee ? (
                <div className="text-center text-sm text-muted-foreground py-8">
                  اختر متدربًا من القائمة لعرض القوالب
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {TEMPLATES.map((tpl) => {
                    const body = tpl.body(selectedTrainee.playName);
                    return (
                      <div
                        key={tpl.code}
                        className={`p-3 rounded-xl bg-gradient-to-br ${tpl.color} border`}
                      >
                        <div className="flex items-center gap-2 mb-1.5">
                          <span className="text-xl">{tpl.icon}</span>
                          <span className="text-sm font-bold text-amber-100">
                            {tpl.title}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground line-clamp-3 mb-2">
                          {body}
                        </p>
                        <Button
                          size="sm"
                          variant="outline"
                          className="w-full h-7 text-xs border-amber-500/30 text-amber-200 hover:bg-amber-500/10"
                          disabled={sending}
                          onClick={() => sendMessage(tpl.title, body)}
                        >
                          {sending ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Send className="w-3.5 h-3.5" />
                          )}
                          إرسال
                        </Button>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          {/* الرسالة المخصصة */}
          <Card className="bg-card/70 border-amber-500/20">
            <CardHeader className="pb-3">
              <CardTitle className="text-amber-100 text-base flex items-center gap-2">
                <MailOpen className="w-4 h-4 text-amber-400" />
                رسالة مخصّصة
              </CardTitle>
              <CardDescription>
                اكتب عنوانًا ونصًّا خاصًّا بك
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <Label className="text-amber-200 text-xs mb-1.5 block">
                  العنوان
                </Label>
                <Input
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  placeholder="عنوان الرسالة..."
                  className="bg-background/40 border-amber-500/20 text-amber-100"
                  disabled={!selectedTrainee || sending}
                />
              </div>
              <div>
                <Label className="text-amber-200 text-xs mb-1.5 block">
                  نص الرسالة
                </Label>
                <Textarea
                  value={customBody}
                  onChange={(e) => setCustomBody(e.target.value)}
                  placeholder="اكتب رسالتك هنا..."
                  className="bg-background/40 border-amber-500/20 text-amber-100 min-h-28"
                  disabled={!selectedTrainee || sending}
                />
              </div>
              <div className="flex justify-end">
                <Button
                  className="bg-amber-600 hover:bg-amber-700 text-white"
                  onClick={() => sendMessage(customTitle, customBody)}
                  disabled={!selectedTrainee || sending || !customTitle.trim() || !customBody.trim()}
                >
                  {sending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                  إرسال الرسالة
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* آخر الرسائل المرسلة */}
      <Card className="bg-card/70 border-amber-500/20">
        <CardHeader className="pb-3">
          <CardTitle className="text-amber-100 text-base flex items-center gap-2">
            <History className="w-4 h-4 text-amber-400" />
            آخر الرسائل المرسلة
          </CardTitle>
          <CardDescription>
            سجلّ الرسائل التي أرسلتها في هذه الجلسة
          </CardDescription>
        </CardHeader>
        <CardContent className="max-h-80 overflow-y-auto custom-scroll">
          {sent.length === 0 ? (
            <div className="text-center text-sm text-muted-foreground py-8">
              لم ترسل أي رسالة بعد في هذه الجلسة
            </div>
          ) : (
            <div className="space-y-2">
              {sent.map((m) => (
                <div
                  key={m.id}
                  className="p-3 rounded-lg bg-background/40 border border-amber-500/10"
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <div className="flex items-center gap-2 min-w-0">
                      <UiBadge className="bg-amber-500/20 text-amber-300 border-amber-500/40 shrink-0">
                        {m.traineeName}
                      </UiBadge>
                      <div className="text-sm font-bold text-amber-100 truncate">
                        {m.title}
                      </div>
                    </div>
                    <span className="text-[10px] text-muted-foreground shrink-0">
                      {new Date(m.sentAt).toLocaleString("ar-EG")}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-2">
                    {m.message}
                  </p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
