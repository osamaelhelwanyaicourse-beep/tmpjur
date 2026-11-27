"use client";

import { useEffect, useState } from "react";
import { useGame } from "@/lib/store";
import { motion } from "framer-motion";
import { BookOpen, Download, ExternalLink, FileText, Wrench, Video, Lock } from "lucide-react";
import { SESSIONS } from "@/lib/game-config";

export function ContentView() {
  const { user, staticData } = useGame();
  const [selectedSession, setSelectedSession] = useState<number | null>(null);
  const [contents, setContents] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!selectedSession) return;
    let isMounted = true;
    const fetchData = async () => {
      try {
        const res = await fetch(`/api/game/content?sessionId=${selectedSession}`);
        const d = await res.json();
        if (isMounted) setContents(d.contents || []);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchData();
    return () => {
      isMounted = false;
    };
  }, [selectedSession]);

  if (!user) return null;

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-black text-amber-100 mb-1">
          📚 المحتوى التعليمي
        </h1>
        <p className="text-sm text-muted-foreground">
          قوالب، أدوات، ومراجع لكل جلسة. بعض المحتوى حصري ويُفتح بعد اجتياز البوابات.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* قائمة الجلسات */}
        <div className="md:col-span-1">
          <div className="bg-card/60 backdrop-blur border border-amber-500/20 rounded-2xl p-4 sticky top-20">
            <div className="text-sm font-bold text-amber-100 mb-3">اختر الجلسة</div>
            <div className="space-y-1 max-h-96 overflow-y-auto custom-scroll">
              {SESSIONS.map((s) => {
                const active = selectedSession === s.id;
                return (
                  <button
                    key={s.id}
                    onClick={() => setSelectedSession(s.id)}
                    className={`w-full text-right p-2 rounded-lg text-sm transition-colors ${
                      active
                        ? "bg-amber-500/15 border border-amber-500/40"
                        : "hover:bg-amber-500/5 border border-transparent"
                    }`}
                  >
                    <div className="font-bold text-amber-100">
                      الجلسة {s.id}
                    </div>
                    <div className="text-xs text-muted-foreground truncate">
                      {s.title.split(":")[1] || s.title}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* المحتوى */}
        <div className="md:col-span-2 space-y-4">
          {selectedSession ? (
            <>
              <div className="bg-gradient-to-l from-amber-500/15 to-transparent border border-amber-500/30 rounded-2xl p-5">
                <div className="text-xs text-amber-300/80 mb-1">جلسة {selectedSession}</div>
                <h2 className="text-xl font-black text-amber-100">
                  {SESSIONS.find((s) => s.id === selectedSession)?.title}
                </h2>
                <p className="text-sm text-muted-foreground mt-1">
                  {SESSIONS.find((s) => s.id === selectedSession)?.description}
                </p>
                {SESSIONS.find((s) => s.id === selectedSession)?.objectives && (
                  <div className="mt-3">
                    <div className="text-xs font-bold text-amber-200 mb-1">الأهداف:</div>
                    <ul className="text-xs text-muted-foreground space-y-1 list-disc list-inside">
                      {SESSIONS.find((s) => s.id === selectedSession)?.objectives?.map((o, i) => (
                        <li key={i}>{o}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {loading ? (
                <div className="text-center py-8 text-muted-foreground">
                  <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                  جاري التحميل...
                </div>
              ) : contents.length === 0 ? (
                <div className="bg-card/60 border border-amber-500/20 rounded-xl p-8 text-center text-muted-foreground">
                  <BookOpen className="w-10 h-10 mx-auto mb-3 opacity-40" />
                  لا يوجد محتوى متاح لهذه الجلسة بعد
                </div>
              ) : (
                <div className="space-y-3">
                  {contents.map((c, i) => (
                    <motion.div
                      key={c.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.1 }}
                      className="bg-card/60 backdrop-blur border border-amber-500/20 rounded-xl p-4 flex items-center gap-4"
                    >
                      <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                        c.type === "template" ? "bg-amber-500/15 text-amber-300" :
                        c.type === "tool" ? "bg-cyan-500/15 text-cyan-300" :
                        c.type === "video" ? "bg-rose-500/15 text-rose-300" :
                        "bg-emerald-500/15 text-emerald-300"
                      }`}>
                        {c.isExclusive ? <Lock className="w-5 h-5" /> :
                         c.type === "template" ? <FileText className="w-5 h-5" /> :
                         c.type === "tool" ? <Wrench className="w-5 h-5" /> :
                         c.type === "video" ? <Video className="w-5 h-5" /> :
                         <BookOpen className="w-5 h-5" />}
                      </div>
                      <div className="flex-1">
                        <div className="font-bold text-amber-100 text-sm">{c.title}</div>
                        <div className="text-xs text-muted-foreground">{c.description}</div>
                        {c.isExclusive && (
                          <div className="text-[10px] text-amber-400 mt-1">
                            🔒 محتوى حصري — يُفتح بعد المعسكر {c.unlockCampId}
                          </div>
                        )}
                      </div>
                      {c.url ? (
                        <a
                          href={c.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 rounded-lg bg-amber-500/20 text-amber-300 hover:bg-amber-500/30"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      ) : (
                        <button
                          onClick={() => {
                            // تحميل المحتوى كملف نصي
                            const blob = new Blob([c.content || ""], { type: "text/plain;charset=utf-8" });
                            const url = URL.createObjectURL(blob);
                            const a = document.createElement("a");
                            a.href = url;
                            a.download = `${c.title}.md`;
                            a.click();
                          }}
                          className="p-2 rounded-lg bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                      )}
                    </motion.div>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="bg-card/60 border border-amber-500/20 rounded-xl p-12 text-center text-muted-foreground">
              <BookOpen className="w-12 h-12 mx-auto mb-4 opacity-40" />
              اختر جلسة من القائمة لعرض محتواها التعليمي
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
