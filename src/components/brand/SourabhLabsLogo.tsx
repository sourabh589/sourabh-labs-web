"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";

interface SourabhLabsLogoProps {
  compact?: boolean;
  href?: string;
}

export function SourabhLabsLogo({
  compact = false,
  href = "/",
}: SourabhLabsLogoProps) {
  const prefersReduced = useReducedMotion();

  return (
    <Link
      href={href}
      aria-label="Sourabh Labs Home"
      className="group inline-flex items-center gap-2.5 focus-visible:rounded-xl shrink-0"
    >
      <motion.span
        whileHover={prefersReduced ? undefined : { scale: 1.05 }}
        transition={{ type: "spring", stiffness: 360, damping: 20 }}
        className="inline-flex shrink-0"
      >
        <img
          src="/sourabh-labs-logo.svg"
          alt="Sourabh Labs logo"
          width={38}
          height={38}
          className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl shadow-sm"
        />
      </motion.span>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="font-brand text-lg sm:text-[19px] font-bold tracking-tight text-forest">
            Sourabh <span className="text-olive">Labs</span>
          </span>
          <span className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-forest/75">
            by Sourabh Samaddar
          </span>
        </span>
      )}
    </Link>
  );
}
