"use client";

import { useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { ArrowUp } from "lucide-react";
import { GlassCard } from "@/components/glass/GlassCard";
import { easeOutExpo } from "@/lib/motion";

export interface RoadmapEntry {
  id: string;
  title: string;
  description: string;
  platform: string;
  status: "PLANNED" | "IN_PROGRESS" | "RELEASED";
  targetQuarter?: string | null;
  upvoteCount: number;
  appName?: string | null;
}

const statusColors: Record<RoadmapEntry["status"], string> = {
  PLANNED: "bg-forest/15 text-forest",
  IN_PROGRESS: "bg-burnt text-cream",
  RELEASED: "bg-olive text-cream",
};

export function RoadmapTimeline({ initialItems }: { initialItems: RoadmapEntry[] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 80%", "end 60%"],
  });
  const lineScale = useSpring(scrollYProgress, { stiffness: 160, damping: 28 });

  const [items, setItems] = useState(initialItems);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [votedIds, setVotedIds] = useState<Set<string>>(new Set());

  async function handleUpvote(id: string) {
    if (votedIds.has(id)) return;
    const res = await fetch(`/api/roadmap/${id}/vote`, { method: "POST" });
    if (!res.ok) return;
    const data = await res.json();
    setVotedIds((prev) => new Set(prev).add(id));
    if (typeof data.upvoteCount === "number") {
      setItems((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, upvoteCount: data.upvoteCount } : item
        )
      );
    }
  }

  const visible = items.filter((i) => statusFilter === "ALL" || i.status === statusFilter);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap gap-2">
        {["ALL", "PLANNED", "IN_PROGRESS", "RELEASED"].map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
              statusFilter === st ? "bg-olive text-cream" : "glass-subtle text-forest"
            }`}
          >
            {st.replace("_", " ")}
          </button>
        ))}
      </div>

      <div ref={containerRef} className="relative pl-8 sm:pl-10">
        <div className="absolute left-3 top-0 bottom-0 w-[2px] bg-forest/20" />
        <motion.div
          style={prefersReduced ? undefined : { scaleY: lineScale }}
          className="absolute left-3 top-0 bottom-0 w-[2px] origin-top bg-gradient-to-b from-olive via-sand to-burnt"
        />

        <div className="space-y-6">
          {visible.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={
                prefersReduced
                  ? false
                  : { opacity: 0, scale: 0.88, filter: "blur(5px)" }
              }
              whileInView={
                prefersReduced
                  ? undefined
                  : { opacity: 1, scale: 1, filter: "blur(0px)" }
              }
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.6, delay: idx * 0.06, ease: easeOutExpo }}
              className="relative"
            >
              <span className="absolute -left-[29px] sm:-left-[37px] top-6 h-4 w-4 rounded-full border-2 border-cream bg-burnt shadow-glow-burnt" />
              <GlassCard className="p-5 sm:p-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                    <span className={`rounded-full px-2.5 py-0.5 ${statusColors[item.status]}`}>
                      {item.status.replace("_", " ")}
                    </span>
                    <span className="text-forest/80">{item.appName ?? item.platform}</span>
                    {item.targetQuarter && (
                      <span className="font-mono text-forest/75">· {item.targetQuarter}</span>
                    )}
                  </div>
                  <h3 className="font-display text-xl font-bold text-forest">{item.title}</h3>
                  <p className="text-sm text-forest/85">{item.description}</p>
                </div>

                <button
                  type="button"
                  onClick={() => handleUpvote(item.id)}
                  disabled={votedIds.has(item.id)}
                  aria-label={`Upvote ${item.title}`}
                  className={`shrink-0 inline-flex flex-col items-center justify-center rounded-2xl border px-3.5 py-2 text-xs font-bold transition-all ${
                    votedIds.has(item.id)
                      ? "bg-olive text-cream border-olive"
                      : "glass-subtle text-forest hover:border-burnt"
                  }`}
                >
                  <ArrowUp className="h-4 w-4" />
                  <span className="tabular-nums">{item.upvoteCount}</span>
                </button>
              </GlassCard>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
