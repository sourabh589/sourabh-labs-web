"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import { GlassCard } from "@/components/glass/GlassCard";

interface Shot {
  id: string;
  url: string;
  altText: string;
  caption?: string | null;
}

export function ScreenshotCarousel({ screenshots }: { screenshots: Shot[] }) {
  const [index, setIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const current = screenshots[index] ?? screenshots[0];

  const prev = useCallback(
    () => setIndex((i) => (i === 0 ? screenshots.length - 1 : i - 1)),
    [screenshots.length]
  );
  const next = useCallback(
    () => setIndex((i) => (i === screenshots.length - 1 ? 0 : i + 1)),
    [screenshots.length]
  );

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxOpen, prev, next]);

  if (!current) return null;

  return (
    <>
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
                onClick={() => setLightboxOpen(true)}
                className="max-h-full max-w-full cursor-zoom-in object-contain"
              />
            </motion.div>
          </AnimatePresence>

          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            aria-label="Open full-screen screenshot"
            className="glass-strong absolute right-3 top-3 rounded-full p-2 text-forest hover:bg-cream"
          >
            <Maximize2 className="h-4 w-4" />
          </button>

          {screenshots.length > 1 && (
            <>
              <span className="glass-strong absolute left-3 top-3 rounded-full px-2.5 py-1 font-mono text-[11px] font-bold text-forest">
                {index + 1} / {screenshots.length}
              </span>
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

        {current.caption && (
          <p className="text-center text-xs font-medium text-forest/80">{current.caption}</p>
        )}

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

      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Full-screen screenshot viewer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-forest-950/90 p-4 backdrop-blur-md"
          >
            <div
              className="relative flex h-full max-h-[88vh] w-full max-w-6xl items-center justify-center"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Close full-screen view"
                className="absolute right-2 top-2 z-20 rounded-full bg-cream/90 p-2 text-forest shadow-lg hover:bg-cream"
              >
                <X className="h-5 w-5" />
              </button>

              {screenshots.length > 1 && (
                <span className="absolute left-2 top-2 z-20 rounded-full bg-cream/90 px-3 py-1 font-mono text-xs font-bold text-forest shadow">
                  {index + 1} / {screenshots.length}
                </span>
              )}

              <motion.img
                key={current.id}
                src={current.url}
                alt={current.altText}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -50) next();
                  if (info.offset.x > 50) prev();
                }}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.2 }}
                className="max-h-[82vh] max-w-full rounded-2xl object-contain shadow-2xl cursor-grab active:cursor-grabbing"
              />

              {screenshots.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={prev}
                    aria-label="Previous screenshot"
                    className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-cream/90 p-2.5 text-forest shadow-lg hover:bg-cream"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={next}
                    aria-label="Next screenshot"
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-cream/90 p-2.5 text-forest shadow-lg hover:bg-cream"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>
            {current.caption && (
              <p className="mt-3 text-center text-sm font-medium text-cream/90">
                {current.caption}
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
