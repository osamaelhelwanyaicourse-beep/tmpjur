"use client";

import { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  Trophy,
  Loader2,
  Send,
  Megaphone,
  History,
  Pin,
  Sparkles,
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
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge as UiBadge } from "@/components/ui/badge";

interface AnnouncementRow {
  id: string;
  title: string;
  content: string;
  type: string;
  isPinned: boolean;
  createdAt: string;
  user?: { playName?: string; realName?: string } | null;
}

const CHALLENGE_IDEAS = [
  {
    title: "تحدّي 5 أهداف",
    content:
      "صُغ 5 أهداف تدريبية بمعايير SMART و ABCD لموضوع تختاره. أرسلها قبل نهاية الأسبوع، وأعلى تقييم يحصل على شارة الأهداف.",
  },
  {
    title: "تحدّي تغذية راجعة SBI",
    content:
      "قدّم تغذية راجعة بمنهج SBI لزميل على افتتاحيته في الجلسة 3. أرسل النص قبل نهاية الأسبوع للحصول على 25 نقطة.",
  },
  {
    title: "تحدّي مثال حقيقي",
    content:
      "أحضر مثالًا حقيقيًا من عملك يخدم موضوع الجلسة الحالية، وشاركه مع الدفعة مع تقييم مختصر لفائدته. المثال الأكثر إفادة يحصل على 25 نقطة.",
  },
  {
    title: "تحدّي بنك الأسئلة",
    content:
      "أضف 5 أسئلة إلى بنك الأسئلة المشترك، مرتبطة بأهداف الجلسة الحالية. الأكثر إبداعًا يحصل على شارة المبدع.",
  },
];

export function TrainerChallenges() {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [publishing, setPublishing] = useState(false);
  const [announcements, setAnnouncements] = useState<AnnouncementRow[]>([]);
  const [loading, setLoading] = useState(true);

  const loadAnnouncements = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/game/announcements");
      const data = await res.json();
      setAnnouncements(data.announcements || []);
    } catch (e) {
      console.error(e);
      toast.error("تعذّر تحميل الإعلانات");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAnnouncements();
  }, [loadAnnouncements]);

  const handlePublish = async () => {
    if (!title.trim() || !content.trim()) {
      toast.error("العنوان والمحتوى مطلوبان");
      return;
    }
    setPublishing(true);
    try {
      const res = await fetch("/api/trainer/weekly-challenge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          content: content.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "خطأ");
      toast.success("تم نشر تحدّي الأسبوع وإشعار كل المتدربين");
      setTitle("");
      setContent("");
      loadAnnouncements();
    } catch (e: any) {
      toast.error(e?.message || "تعذّر نشر التحدّي");
    } finally {
      setPublishing(false);
    }
  };

  const challenges = announcements.filter((a) => a.type === "weekly_challenge");
  const otherAnnouncements = announcements.filter((a) => a.type !== "weekly_challenge");

  const applyIdea = (idea: { title: string; content: string }) => {
    setTitle(idea.title);
    setContent(idea.content);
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
            تحدّي الأسبوع
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            انشر تحدّيًا أسبوعيًّا للدفعة، يُكلَّف بـ 25 نقطة جانبية
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={loadAnnouncements}
          disabled={loading}
          className="border-amber-500/30 text-amber-200 hover:bg-amber-500/10"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          تحديث
        </Button>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* نموذج النشر */}
        <div className="lg:col-span-2 space-y-4">
          <Card className="bg-card/70 border-amber-500/20">
            <CardHeader className="pb-3">
              <CardTitle className="text-amber-100 text-base flex items-center gap-2">
                <Trophy className="w-4 h-4 text-yellow-400" />
                نموذج نشر التحدّي
              </CardTitle>
              <CardDescription>
                يُنشأ إعلان مثبّت من نوع «تحدّي الأسبوع» ويُشعَر به كل المتدربين
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <Label className="text-amber-200 text-xs mb-1.5 block">
                  عنوان التحدّي
                </Label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="مثال: تحدّي 5 أهداف بمعايير SMART"
                  className="bg-background/40 border-amber-500/20 text-amber-100"
                />
              </div>
              <div>
                <Label className="text-amber-200 text-xs mb-1.5 block">
                  محتوى التحدّي
                </Label>
                <Textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="اشرح التحدّي، المطلوب، والمكافأة، وموعد التسليم..."
                  className="bg-background/40 border-amber-500/20 text-amber-100 min-h-32"
                />
              </div>
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="text-xs text-muted-foreground">
                  <Sparkles className="w-3.5 h-3.5 inline text-amber-400 ml-1" />
                  المكافأة الافتراضية: 25 نقطة جانبية
                </div>
                <Button
                  className="bg-amber-600 hover:bg-amber-700 text-white"
                  onClick={handlePublish}
                  disabled={publishing || !title.trim() || !content.trim()}
                >
                  {publishing ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                  نشر التحدّي
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* أفكار سريعة */}
          <Card className="bg-card/70 border-amber-500/20">
            <CardHeader className="pb-3">
              <CardTitle className="text-amber-100 text-base flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-400" />
                أفكار جاهزة
              </CardTitle>
              <CardDescription>اضغط لاستخدام فكرة في النموذج</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {CHALLENGE_IDEAS.map((idea, i) => (
                <button
                  key={i}
                  onClick={() => applyIdea(idea)}
                  className="text-right p-3 rounded-lg bg-background/40 border border-amber-500/10 hover:border-amber-500/30 transition-colors"
                >
                  <div className="text-sm font-bold text-amber-100">
                    {idea.title}
                  </div>
                  <div className="text-[11px] text-muted-foreground line-clamp-2 mt-1">
                    {idea.content}
                  </div>
                </button>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* التحديات السابقة */}
        <Card className="bg-card/70 border-amber-500/20">
          <CardHeader className="pb-3">
            <CardTitle className="text-amber-100 text-base flex items-center gap-2">
              <History className="w-4 h-4 text-amber-400" />
              التحديات السابقة
            </CardTitle>
            <CardDescription>
              {challenges.length} تحدٍّ منشور
            </CardDescription>
          </CardHeader>
          <CardContent className="max-h-[28rem] overflow-y-auto custom-scroll space-y-2">
            {loading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className="h-20 rounded-lg bg-background/40 animate-pulse"
                />
              ))
            ) : challenges.length === 0 ? (
              <div className="text-center text-sm text-muted-foreground py-6">
                لم تُنشر تحديات بعد
              </div>
            ) : (
              challenges.map((c) => (
                <div
                  key={c.id}
                  className="p-3 rounded-lg bg-amber-500/5 border border-amber-500/20"
                >
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <Trophy className="w-4 h-4 text-yellow-400 shrink-0" />
                      <div className="text-sm font-bold text-amber-100 truncate">
                        {c.title}
                      </div>
                    </div>
                    {c.isPinned && (
                      <Pin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-3">
                    {c.content}
                  </p>
                  <div className="flex items-center justify-between mt-1.5">
                    <span className="text-[10px] text-muted-foreground">
                      {new Date(c.createdAt).toLocaleDateString("ar-EG")}
                    </span>
                    <span className="text-[10px] text-amber-300/70">
                      {c.user?.playName || c.user?.realName || "غير معروف"}
                    </span>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* بقية الإعلانات */}
      {otherAnnouncements.length > 0 && (
        <Card className="bg-card/70 border-amber-500/20">
          <CardHeader className="pb-3">
            <CardTitle className="text-amber-100 text-base flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-amber-400" />
              إعلانات أخرى
            </CardTitle>
            <CardDescription>
              آخر الإعلانات العامة للدفعة
            </CardDescription>
          </CardHeader>
          <CardContent className="max-h-80 overflow-y-auto custom-scroll space-y-2">
            {otherAnnouncements.map((a) => (
              <div
                key={a.id}
                className="p-3 rounded-lg bg-background/40 border border-amber-500/10"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    {a.isPinned && (
                      <UiBadge className="bg-amber-500/20 text-amber-300 border-amber-500/40 shrink-0">
                        مثبّت
                      </UiBadge>
                    )}
                    <div className="text-sm font-bold text-amber-100 truncate">
                      {a.title}
                    </div>
                  </div>
                  <span className="text-[10px] text-muted-foreground shrink-0">
                    {new Date(a.createdAt).toLocaleDateString("ar-EG")}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                  {a.content}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
