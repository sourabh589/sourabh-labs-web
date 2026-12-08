"use client";

import { useRef, useState, type ButtonHTMLAttributes, type MouseEvent } from "react";
import { motion, useReducedMotion } from "framer-motion";

type Variant = "primary" | "cta" | "glass" | "ghost";
type Size = "sm" | "md" | "lg";

interface GlassButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  magnetic?: boolean;
}

const variantClasses: Record<Variant, string> = {
  primary: "bg-olive text-cream hover:bg-olive-600 shadow-glow-olive/40 border border-olive-600/30",
  cta: "bg-burnt text-cream hover:bg-burnt-600 shadow-glow-burnt/50 border border-burnt-600/30",
  glass: "glass glass-matte text-forest hover:border-olive/45",
  ghost: "bg-transparent text-forest hover:bg-forest/10",
};

const sizeClasses: Record<Size, string> = {
  sm: "px-3.5 py-2 text-xs rounded-xl",
  md: "px-5 py-2.5 text-sm rounded-2xl",
  lg: "px-6 py-3.5 text-base rounded-2xl",
};

export function GlassButton({
  children,
  variant = "primary",
  size = "md",
  magnetic = true,
  className = "",
  onClick,
  disabled,
  ...props
}: GlassButtonProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const prefersReduced = useReducedMotion();
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [ripple, setRipple] = useState<{ x: number; y: number; id: number } | null>(null);

  const handleMouseMove = (e: MouseEvent<HTMLButtonElement>) => {
    if (!magnetic || disabled || prefersReduced || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    setOffset({
      x: (e.clientX - rect.left - rect.width / 2) * 0.14,
      y: (e.clientY - rect.top - rect.height / 2) * 0.14,
    });
  };

  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    if (!prefersReduced && ref.current) {
      const rect = ref.current.getBoundingClientRect();
      setRipple({ x: e.clientX - rect.left, y: e.clientY - rect.top, id: Date.now() });
    }
    onClick?.(e);
  };

  return (
    <motion.button
      ref={ref}
      type={props.type ?? "button"}
      disabled={disabled}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setOffset({ x: 0, y: 0 })}
      onClick={handleClick}
      animate={{ x: offset.x, y: offset.y }}
      whileTap={prefersReduced ? undefined : { scale: 0.97 }}
      transition={{ type: "spring", stiffness: 380, damping: 22 }}
      className={`relative inline-flex items-center justify-center gap-2 overflow-hidden font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...(props as Record<string, unknown>)}
    >
      {ripple && (
        <motion.span
          key={ripple.id}
          aria-hidden="true"
          initial={{ scale: 0, opacity: 0.45 }}
          animate={{ scale: 4, opacity: 0 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
          onAnimationComplete={() => setRipple(null)}
          style={{ left: ripple.x - 16, top: ripple.y - 16 }}
          className="pointer-events-none absolute h-8 w-8 rounded-full bg-cream/60"
        />
      )}
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
    </motion.button>
  );
}

