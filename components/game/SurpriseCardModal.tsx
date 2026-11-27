"use client";

import { useGame } from "@/lib/store";
import { motion, AnimatePresence } from "framer-motion";
import { X, Sparkles } from "lucide-react";

export function SurpriseCardModal({
  card,
  onClose,
}: {
  card: any;
  onClose: () => void;
}) {
  if (!card) return null;

  const rarityColors: Record<string, string> = {
    common: "from-slate-500/20 to-slate-700/10 border-slate-400/40",
    rare: "from-cyan-500/20 to-blue-700/10 border-cyan-400/40",
    epic: "from-violet-500/20 to-purple-700/10 border-violet-400/40",
    legendary: "from-amber-500/30 to-orange-700/20 border-amber-400/60",
  };

  const rarityLabels: Record<string, string> = {
    common: "شائعة",
    rare: "نادرة",
    epic: "ملحمية",
    legendary: "أسطورية",
  };

  const rarity = card.rarity || "common";
  const rarityColor = rarityColors[rarity];
  const rarityLabel = rarityLabels[rarity];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-[60]"
      >
        <motion.div
          initial={{ scale: 0.5, rotateY: 180 }}
          animate={{ scale: 1, rotateY: 0 }}
          exit={{ scale: 0.5, rotateY: 180 }}
          transition={{ type: "spring", stiffness: 200, damping: 20 }}
          onClick={(e) => e.stopPropagation()}
          className={`relative bg-gradient-to-br ${rarityColor} border-2 rounded-3xl p-8 max-w-md w-full text-center shadow-2xl ${
            rarity === "legendary" ? "glow-gold" : ""
          }`}
        >
          {/* sparkles */}
          {rarity === "legendary" && (
            <>
              <motion.div
                animate={{
                  scale: [1, 1.2, 1],
                  opacity: [0.5, 1, 0.5],
                }}
                transition={{ duration: 2, repeat: Infinity }}
                className="absolute top-4 right-4 text-2xl"
              >
                ✨
              </motion.div>
              <motion.div
                animate={{
                  scale: [1, 1.3, 1],
                  opacity: [0.5, 1, 0.5],
                }}
                transition={{ duration: 2.5, repeat: Infinity, delay: 0.5 }}
                className="absolute bottom-4 left-4 text-2xl"
              >
                ✨
              </motion.div>
            </>
          )}

          <button
            onClick={onClose}
            className="absolute top-3 left-3 p-1 rounded-full bg-black/30 hover:bg-black/50 text-white/70"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="text-[10px] uppercase tracking-widest text-amber-200/80 mb-2">
            🎁 صندوق المفاجآت
          </div>

          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="text-8xl my-4"
          >
            {card.icon}
          </motion.div>

          <div className="text-xs px-3 py-1 rounded-full bg-black/40 text-amber-200 inline-block mb-3">
            بطاقة {rarityLabel}
          </div>

          <h2 className="text-2xl font-black text-amber-100 mb-2">{card.name}</h2>
          <p className="text-sm text-amber-100/80 mb-4">{card.description}</p>

          <div className="bg-black/30 rounded-xl p-3 mb-4">
            <div className="text-xs text-amber-200/70 mb-1">المكافأة</div>
            <div className="text-lg font-bold text-amber-300">
              {card.type === "points" && `+${card.value} XP`}
              {card.type === "coin" && `+${card.value} عملة`}
              {card.type === "joker" && `+${card.value} جوكر`}
              {card.type === "template" && "قالب حصري جديد"}
              {card.type === "title" && "لقب مؤقت"}
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-full py-3 bg-gradient-to-r from-amber-500 to-orange-600 text-white font-bold rounded-xl hover:scale-[1.02] transition-transform flex items-center justify-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            رائع! شكرًا
          </button>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
