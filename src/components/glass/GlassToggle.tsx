"use client";

import { motion } from "framer-motion";

interface GlassToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  disabled?: boolean;
}

export function GlassToggle({
  checked,
  onChange,
  label,
  disabled = false,
}: GlassToggleProps) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-3 select-none">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-7 w-[52px] items-center rounded-full border p-1 backdrop-blur-md transition-all duration-300 disabled:opacity-50 ${
          checked
            ? "bg-olive border-olive-600/50 shadow-glow-olive"
            : "bg-cream/60 border-forest/25"
        }`}
      >
        <motion.span
          layout
          transition={{ type: "spring", stiffness: 500, damping: 32 }}
          className={`h-5 w-5 rounded-full shadow-md ${
            checked ? "translate-x-6 bg-cream" : "translate-x-0 bg-forest/85"
          }`}
        />
      </button>
      {label && <span className="text-sm font-medium text-forest">{label}</span>}
    </label>
  );
}
