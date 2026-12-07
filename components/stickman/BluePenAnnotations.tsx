"use client";

import React, { useEffect, useState } from "react";
import type { AnnotationPayload } from "./types";

interface BluePenAnnotationsProps {
  annotation: AnnotationPayload | null;
  writingActive: boolean;
}

export function BluePenAnnotations({
  annotation,
  writingActive,
}: BluePenAnnotationsProps) {
  const [revealedCount, setRevealedCount] = useState(0);
  const [coords, setCoords] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (!annotation) {
      setRevealedCount(0);
      setCoords(null);
      return;
    }

    const boxW = 220;
    const boxH = 74;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const { left, right, top, bottom } = annotation.rect;

    let x = right + 14;
    let y = Math.max(76, Math.min(vh - boxH - 16, top + 4));

    if (x + boxW > vw - 16) {
      if (left - boxW - 14 >= 16) {
        x = left - boxW - 14;
      } else {
        x = Math.max(16, Math.min(vw - boxW - 16, left + 12));
        y =
          bottom + boxH + 12 <= vh
            ? bottom + 8
            : Math.max(72, top - boxH - 8);
      }
    }

    setCoords({ x, y });
    setRevealedCount(0);
  }, [annotation]);

  // Only start writing progressively once the stickman actually reaches the spot & starts writing!
  useEffect(() => {
    if (!annotation || !writingActive) return;

    const total = annotation.text.length;
    const timer = window.setInterval(() => {
      setRevealedCount((prev) => {
        if (prev >= total) {
          window.clearInterval(timer);
          return prev;
        }
        return prev + 1;
      });
    }, 28);

    return () => window.clearInterval(timer);
  }, [annotation, writingActive]);

  if (!annotation || !coords || !writingActive) return null;

  const visibleText = annotation.text.slice(0, revealedCount);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed z-30 w-[220px] -rotate-1 rounded-sm border border-[#2866B2]/35 bg-[#F3EFE6]/95 px-3 py-2 font-hand-body text-sm leading-snug text-[#2866B2] shadow-xs"
      style={{
        left: `${coords.x}px`,
        top: `${coords.y}px`,
      }}
    >
      <div className="mb-0.5 flex items-center gap-1 text-[11px] opacity-75">
        <span>✎ note:</span>
      </div>
      <p>
        {visibleText}
        {revealedCount < annotation.text.length && (
          <span className="inline-block w-1 animate-pulse border-r-2 border-[#2866B2]">
            &nbsp;
          </span>
        )}
      </p>
    </div>
  );
}
