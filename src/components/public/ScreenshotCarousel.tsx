"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { GlassCard } from "@/components/glass/GlassCard";

interface Shot {
  id: string;
  url: string;
  altText: string;
  caption?: string | null;
}

export function ScreenshotCarousel({ screenshots }: { screenshots: Shot[] }) {
  const [index, setIndex] = useState(0);
  const current = screenshots[index];

  const prev = () => setIndex((i) => (i === 0 ? screenshots.length - 1 : i - 1));
  const next = () => setIndex((i) => (i === screenshots.length - 1 ? 0 : i + 1));

  return (
    <GlassCard className="p-4 sm:p-6 space-y-4">
      <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl bg-forest/8">
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            onDragEnd={(_, info) => {
              if (info.offset.x < -50) next();
              if (info.offset.x > 50) prev();
            }}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.28 }}
            className="relative flex h-full w-full items-center justify-center cursor-grab active:cursor-grabbing"
          >
            <img
              src={current.url}
              alt={current.altText}
              className="max-h-full max-w-full object-contain"
            />
          </motion.div>
        </AnimatePresence>

        {screenshots.length > 1 && (
          <>
            <button
              type="button"
              onClick={prev}
              aria-label="Previous screenshot"
              className="glass-strong absolute left-3 top-1/2 -translate-y-1/2 rounded-full p-2 text-forest"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next screenshot"
              className="glass-strong absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-2 text-forest"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
      </div>

      {screenshots.length > 1 && (
        <div className="flex gap-2.5 overflow-x-auto pb-1">
          {screenshots.map((shot, i) => (
            <button
              key={shot.id}
              type="button"
              onClick={() => setIndex(i)}
              className={`relative h-14 w-24 shrink-0 overflow-hidden rounded-xl border-2 transition-all ${
                i === index
                  ? "border-burnt scale-105"
                  : "border-transparent opacity-70 hover:opacity-100"
              }`}
            >
              <img src={shot.url} alt={shot.altText} className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </GlassCard>
  );
}
