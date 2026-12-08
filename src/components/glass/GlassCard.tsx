"use client";

import { useRef, useState, type MouseEvent, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  interactive?: boolean;
  strength?: "subtle" | "default" | "strong";
}

export function GlassCard({
  children,
  className = "",
  interactive = false,
  strength = "default",
}: GlassCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });
  const [glow, setGlow] = useState({ x: 50, y: 50, active: false });

  const glassClass =
    strength === "strong"
      ? "glass-strong"
      : strength === "subtle"
      ? "glass-subtle"
      : "glass";

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!interactive || prefersReduced || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({ rotateX: (0.5 - py) * 6, rotateY: (px - 0.5) * 6 });
    setGlow({ x: px * 100, y: py * 100, active: true });
  };

  const handleMouseLeave = () => {
    if (!interactive) return;
    setTilt({ rotateX: 0, rotateY: 0 });
    setGlow((prev) => ({ ...prev, active: false }));
  };

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      animate={
        interactive && !prefersReduced
          ? { rotateX: tilt.rotateX, rotateY: tilt.rotateY, y: glow.active ? -4 : 0 }
          : undefined
      }
      transition={{ type: "spring", stiffness: 280, damping: 24 }}
      style={{ transformStyle: "preserve-3d", perspective: 900 }}
      className={`${glassClass} glass-matte rounded-glass-lg overflow-hidden transition-shadow duration-300 ${
        interactive ? "hover:shadow-glass-light-hover" : ""
      } ${className}`}
    >
      {interactive && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: glow.active ? 1 : 0,
            background: `radial-gradient(280px circle at ${glow.x}% ${glow.y}%, rgba(221, 161, 94, 0.28), transparent 70%)`,
          }}
        />
      )}
      {children}
    </motion.div>
  );
}
