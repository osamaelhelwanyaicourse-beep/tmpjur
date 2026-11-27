"use client";

import { useEffect, useState } from "react";
import { useGame } from "@/lib/store";
import { motion } from "framer-motion";
import { Calendar, MapPin, Link as LinkIcon, Clock } from "lucide-react";

export function ScheduleView() {
  const { user } = useGame();
  const [sessions, setSessions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/game/schedule")
      .then((r) => r.json())
      .then((d) => setSessions(d.sessions || []))
      .finally(() => setLoading(false));
  }, []);

  if (!user) return null;

  const upcoming = sessions.filter((s) => new Date(s.scheduledAt) >= new Date());
  const past = sessions.filter((s) => new Date(s.scheduledAt) < new Date());

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-black text-amber-100 mb-1">
          📅 جدول الجلسات
        </h1>
        <p className="text-sm text-muted-foreground">
          مواعيد الجلسات والروابط والتسجيلات
        </p>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="w-10 h-10 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto" />
        </div>
      ) : sessions.length === 0 ? (
        <div className="bg-card/60 border border-amber-500/20 rounded-2xl p-12 text-center text-muted-foreground">
          <Calendar className="w-12 h-12 mx-auto mb-4 opacity-40" />
          لا توجد جلسات مجدولة بعد. سيظهر الجدول هنا عند إضافته من المنسّق.
        </div>
      ) : (
        <>
          {/* القادمة */}
          {upcoming.length > 0 && (
            <div>
              <h2 className="font-bold text-amber-100 mb-3 flex items-center gap-2">
                <Clock className="w-5 h-5 text-emerald-300" />
                الجلسات القادمة
              </h2>
              <div className="space-y-3">
                {upcoming.map((s, i) => (
                  <SessionCard key={s.id} session={s} isUpcoming />
                ))}
              </div>
            </div>
          )}

          {/* السابقة */}
          {past.length > 0 && (
            <div>
              <h2 className="font-bold text-amber-100 mb-3 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-muted-foreground" />
                الجلسات السابقة
              </h2>
              <div className="space-y-3">
                {past.map((s) => (
                  <SessionCard key={s.id} session={s} isUpcoming={false} />
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function SessionCard({ session, isUpcoming }: { session: any; isUpcoming: boolean }) {
  const date = new Date(session.scheduledAt);
  const dateStr = date.toLocaleDateString("ar-EG", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  const timeStr = date.toLocaleTimeString("ar-EG", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`bg-card/60 backdrop-blur border rounded-2xl p-5 ${
        isUpcoming
          ? "border-amber-500/30 bg-gradient-to-l from-amber-500/5 to-transparent"
          : "border-amber-500/10 opacity-70"
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <div className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
              isUpcoming ? "bg-emerald-500/20 text-emerald-300" : "bg-muted text-muted-foreground"
            }`}>
              {isUpcoming ? "قادمة" : "منتهية"}
            </div>
            <span className="text-xs text-muted-foreground">
              الجلسة {session.sessionId}
            </span>
          </div>
          <div className="font-bold text-amber-100 mb-2">{session.title}</div>
          {session.topic && (
            <div className="text-xs text-muted-foreground mb-3">{session.topic}</div>
          )}
          <div className="flex flex-wrap gap-3 text-xs">
            <div className="flex items-center gap-1 text-amber-200">
              <Calendar className="w-3.5 h-3.5" />
              {dateStr}
            </div>
            <div className="flex items-center gap-1 text-amber-200">
              <Clock className="w-3.5 h-3.5" />
              {timeStr}
            </div>
            {session.location && (
              <div className="flex items-center gap-1 text-cyan-300">
                <MapPin className="w-3.5 h-3.5" />
                {session.location}
              </div>
            )}
          </div>
          {session.notes && (
            <div className="text-xs text-muted-foreground mt-2 bg-background/40 rounded p-2">
              📝 {session.notes}
            </div>
          )}
        </div>
        {session.meetingLink && isUpcoming && (
          <a
            href={session.meetingLink}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-shrink-0 px-3 py-2 bg-emerald-500/20 border border-emerald-500/40 text-emerald-200 rounded-lg text-xs font-bold hover:bg-emerald-500/30 flex items-center gap-1"
          >
            <LinkIcon className="w-3.5 h-3.5" />
            انضم
          </a>
        )}
      </div>
    </motion.div>
  );
}
