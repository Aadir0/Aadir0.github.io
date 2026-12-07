"use client";

import React, { useEffect, useState } from "react";

interface BluePenAnnotationsProps {
  text: string | null;
  pos: { x: number; y: number } | null;
}

export function BluePenAnnotations({ text, pos }: BluePenAnnotationsProps) {
  const [revealedCount, setRevealedCount] = useState(0);

  useEffect(() => {
    if (!text || !pos) {
      setRevealedCount(0);
      return;
    }

    setRevealedCount(0);
    const total = text.length;
    const timer = window.setInterval(() => {
      setRevealedCount((prev) => {
        if (prev >= total) {
          window.clearInterval(timer);
          return prev;
        }
        return prev + 1;
      });
    }, 26);

    return () => window.clearInterval(timer);
  }, [text, pos]);

  if (!text || !pos) return null;

  const left = Math.max(16, Math.min(window.innerWidth - 220, pos.x));
  const top = Math.max(70, pos.y - 26);

  return (
    <p
      aria-hidden="true"
      className="pointer-events-none fixed z-30 max-w-[210px] -rotate-1 font-hand-body text-sm leading-snug text-[#2866B2] select-none"
      style={{ left: `${left}px`, top: `${top}px` }}
    >
      {text.slice(0, revealedCount)}
    </p>
  );
}
