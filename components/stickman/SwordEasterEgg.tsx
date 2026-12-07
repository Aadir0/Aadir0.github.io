"use client";

import React, { useEffect, useRef, useState } from "react";

interface SwordEasterEggProps {
  pickedUp: boolean;
  onPickupChange: (picked: boolean) => void;
}

export function SwordEasterEgg({
  pickedUp,
  onPickupChange,
}: SwordEasterEggProps) {
  const [hovered, setHovered] = useState(false);
  const cursorSwordRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!pickedUp) return;

    let lastX = window.innerWidth * 0.5;
    let lastY = window.innerHeight * 0.5;
    let angle = -35;

    const handleMove = (e: PointerEvent) => {
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      lastY = e.clientY;
      angle = Math.max(-65, Math.min(25, -35 + dx * 0.9));
      if (cursorSwordRef.current) {
        cursorSwordRef.current.style.transform = `translate3d(${e.clientX + 6}px, ${e.clientY - 28}px, 0) rotate(${angle.toFixed(1)}deg)`;
      }
    };

    const handleDown = () => {
      if (cursorSwordRef.current) {
        cursorSwordRef.current.style.transform = `translate3d(${lastX + 6}px, ${lastY - 28}px, 0) rotate(38deg) scale(1.12)`;
      }
    };

    window.addEventListener("pointermove", handleMove, { passive: true });
    window.addEventListener("pointerdown", handleDown, { passive: true });
    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerdown", handleDown);
    };
  }, [pickedUp]);

  return (
    <>
      {/* Hidden sword tucked behind a subtle crumpled-paper doodle near bottom-left */}
      {!pickedUp && (
        <div
          data-stickman-ignore
          className="fixed bottom-4 left-4 z-30 select-none"
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
        >
          <button
            type="button"
            onClick={() => onPickupChange(true)}
            aria-label="Inspect mysterious notebook doodle"
            className="group relative flex h-11 w-11 items-center justify-center cursor-pointer"
          >
            {/* Sword peeking out subtly on hover */}
            <svg
              viewBox="0 0 36 36"
              className={`absolute -top-2 -right-2 h-8 w-8 transition-all duration-300 ${
                hovered
                  ? "translate-x-1 -translate-y-1.5 rotate-12 opacity-100"
                  : "translate-x-0 translate-y-0 rotate-45 opacity-25"
              }`}
              fill="none"
            >
              <path
                d="M18 4 L21 9 L19 24 L17 24 L15 9 Z"
                fill="#F3EFE6"
                stroke="#25221F"
                strokeWidth="1.6"
              />
              <line
                x1="13"
                y1="24"
                x2="23"
                y2="24"
                stroke="#D97736"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <line
                x1="18"
                y1="24"
                x2="18"
                y2="30"
                stroke="#25221F"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>

            {/* Crumpled notebook paper doodle hiding the sword */}
            <svg
              viewBox="0 0 40 40"
              className="relative h-9 w-9 transition-transform duration-200 group-hover:scale-105"
              fill="none"
            >
              <path
                d="M8 22 C7 14, 14 9, 22 10 C30 11, 34 17, 32 25 C30 31, 20 33, 13 30 C9 28, 8 25, 8 22 Z"
                fill="#EDE6D8"
                stroke="#777168"
                strokeWidth="1.5"
              />
              <path
                d="M14 16 Q19 20 26 17 M13 24 Q20 21 27 25"
                stroke="#777168"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
            </svg>

            {hovered && (
              <span className="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded border border-[#25221F]/25 bg-[#F3EFE6] px-1.5 py-0.5 font-hand-body text-[11px] text-[#25221F]">
                pick up?
              </span>
            )}
          </button>
        </div>
      )}

      {/* Sword attached to cursor */}
      {pickedUp && (
        <>
          <div
            ref={cursorSwordRef}
            className="pointer-events-none fixed top-0 left-0 z-50 h-9 w-9 origin-bottom-left transition-transform duration-75"
            style={{
              transform: "translate3d(-100px, -100px, 0) rotate(-35deg)",
            }}
          >
            <svg viewBox="0 0 36 36" className="h-full w-full" fill="none">
              <path
                d="M18 3 L21.5 9 L19.5 25 L16.5 25 L14.5 9 Z"
                fill="#F3EFE6"
                stroke="#25221F"
                strokeWidth="1.8"
              />
              <line
                x1="12"
                y1="25"
                x2="24"
                y2="25"
                stroke="#D97736"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <line
                x1="18"
                y1="25"
                x2="18"
                y2="33"
                stroke="#25221F"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </svg>
          </div>

          {/* Clean exit combat button */}
          <div
            data-stickman-ignore
            className="fixed bottom-4 left-4 z-40"
          >
            <button
              type="button"
              onClick={() => onPickupChange(false)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#25221F]/35 bg-[#F3EFE6]/95 px-3 py-1.5 font-hand-body text-sm text-[#25221F] transition-colors hover:border-[#D97736] hover:text-[#D97736] cursor-pointer"
            >
              <span>Put away sword</span>
              <span className="text-xs text-[#777168] hidden sm:inline">
                (Esc)
              </span>
            </button>
          </div>
        </>
      )}
    </>
  );
}
