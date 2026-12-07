"use client";

import React from "react";
import { motion, useReducedMotion } from "motion/react";

interface HighlighterProps {
  children: React.ReactNode;
  delay?: number;
  action?: "highlight" | "underline";
}

export function Highlighter({
  children,
  delay = 0.15,
  action = "highlight",
}: HighlighterProps) {
  const shouldReduceMotion = useReducedMotion();

  if (action === "underline") {
    return (
      <span className="relative inline-block whitespace-normal text-white">
        <span className="relative z-10">{children}</span>
        <motion.span
          aria-hidden="true"
          initial={shouldReduceMotion ? { scaleX: 1 } : { scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.68, delay, ease: [0.16, 1, 0.3, 1] }}
          className="absolute bottom-0 left-0 right-0 h-[1.5px] origin-left bg-[var(--accent-sage)]/80"
        />
      </span>
    );
  }

  return (
    <span className="relative inline-block rounded-[3px] px-1 py-0.5 text-white">
      <motion.span
        aria-hidden="true"
        initial={shouldReduceMotion ? { scaleX: 1 } : { scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 0.72, delay, ease: [0.16, 1, 0.3, 1] }}
        className="absolute inset-0 origin-left rounded-[3px] bg-[var(--accent-sage)]/20"
      />
      <span className="relative z-10 font-medium">{children}</span>
    </span>
  );
}