"use client";

import React, { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";

interface TechTextProps {
  text: string;
  as?: "h1" | "h2";
  className?: string;
}

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/+-_";

export function TechText({
  text,
  as: Tag = "h2",
  className = "",
}: TechTextProps) {
  const shouldReduceMotion = useReducedMotion();
  const [displayChars, setDisplayChars] = useState<string[]>(() =>
    text.split("")
  );
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  useEffect(() => {
    const target = text.split("");

    if (shouldReduceMotion) {
      setDisplayChars(target);
      return;
    }

    let step = 0;
    const totalSteps = Math.max(target.length * 2, 12);

    const interval = window.setInterval(() => {
      step += 1;
      const settledCount = Math.floor((step / totalSteps) * target.length);

      setDisplayChars(
        target.map((ch, idx) => {
          if (ch === " ") return " ";
          if (idx < settledCount) return ch;
          return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        })
      );

      if (step >= totalSteps) {
        window.clearInterval(interval);
        setDisplayChars(target);
      }
    }, 48);

    return () => window.clearInterval(interval);
  }, [text, shouldReduceMotion]);

  return (
    <Tag
      className={`inline-flex flex-wrap items-baseline font-semibold tracking-tight text-white ${className}`}
      aria-label={text}
    >
      {displayChars.map((ch, idx) => {
        const isSpace = ch === " ";
        const isNearHover =
          hoveredIdx !== null && Math.abs(hoveredIdx - idx) <= 1;

        return (
          <motion.span
            key={`${idx}-${text}`}
            onMouseEnter={() => !isSpace && setHoveredIdx(idx)}
            onMouseLeave={() => setHoveredIdx(null)}
            animate={
              shouldReduceMotion
                ? undefined
                : {
                    y: isNearHover && !isSpace ? -2 : 0,
                  }
            }
            transition={{ type: "spring", stiffness: 360, damping: 24 }}
            className={`inline-block transition-colors duration-150 ${
              isSpace ? "w-[0.28em]" : ""
            } ${
              isNearHover && !isSpace
                ? "underline decoration-dashed decoration-white/60 underline-offset-4"
                : ""
            }`}
          >
            {ch}
          </motion.span>
        );
      })}
    </Tag>
  );
}
