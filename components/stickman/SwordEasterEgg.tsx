"use client";

import React, { useEffect, useRef, useState } from "react";
import type { CombatOutcome } from "./types";

interface SwordEasterEggProps {
  pickedUp: boolean;
  onPickupChange: (picked: boolean) => void;
  outcome: CombatOutcome;
  hasDestroyed: boolean;
  onResetNotebook: () => void;
  destructionEnabled: boolean;
  onToggleDestruction: () => void;
  stickmanHp: number;
  playerHp: number;
  maxHp: number;
}

export function SwordEasterEgg({
  pickedUp,
  onPickupChange,
  outcome,
  hasDestroyed,
  onResetNotebook,
  destructionEnabled,
  onToggleDestruction,
  stickmanHp,
  playerHp,
  maxHp,
}: SwordEasterEggProps) {
  const [hovered, setHovered] = useState(false);
  const cursorSwordRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!pickedUp) return;

    let lastX = window.innerWidth * 0.5;
    let lastY = window.innerHeight * 0.5;
    let angle = -35;

    const handleMove = (e: PointerEvent) => {
      if (outcome === "stickman-won") return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      lastY = e.clientY;
      angle = Math.max(-65, Math.min(25, -35 + dx * 0.9));
      if (cursorSwordRef.current) {
        cursorSwordRef.current.style.transform = `translate3d(${e.clientX + 6}px, ${e.clientY - 28}px, 0) rotate(${angle.toFixed(1)}deg)`;
      }
    };

    const handleDown = () => {
      if (outcome === "stickman-won") return;
      if (cursorSwordRef.current) {
        cursorSwordRef.current.style.transform = `translate3d(${lastX + 6}px, ${lastY - 28}px, 0) rotate(42deg) scale(1.14)`;
      }
    };

    window.addEventListener("pointermove", handleMove, { passive: true });
    window.addEventListener("pointerdown", handleDown, { passive: true });
    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerdown", handleDown);
    };
  }, [pickedUp, outcome]);

  useEffect(() => {
    if (outcome !== "stickman-won" || !cursorSwordRef.current) return;
    cursorSwordRef.current.style.transition =
      "transform 0.75s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.75s ease";
    cursorSwordRef.current.style.transform = `translate3d(${window.innerWidth * 0.65}px, ${window.innerHeight + 60}px, 0) rotate(540deg)`;
    cursorSwordRef.current.style.opacity = "0";
  }, [outcome]);

  return (
    <>
      {/* Top-left Destruction toggle & Reset Notebook button */}
      <div
        data-stickman-ignore
        className="fixed top-3 left-3.5 z-50 flex items-center gap-2 sm:top-4 sm:left-5"
      >
        <button
          type="button"
          onClick={onToggleDestruction}
          aria-pressed={destructionEnabled}
          title="Toggle letter & card destruction"
          className={`rounded-full border px-3 py-1.5 font-hand-body text-xs shadow-xs transition-colors cursor-pointer ${
            destructionEnabled
              ? "border-[#D97736]/55 bg-[#FAF6EE]/95 text-[#B5591C] hover:border-[#D97736]"
              : "border-[#25221F]/30 bg-[#FAF6EE]/95 text-[#777168] hover:border-[#25221F]/60"
          }`}
        >
          Destruction: {destructionEnabled ? "ON" : "OFF"}
        </button>

        {hasDestroyed && (
          <button
            type="button"
            onClick={onResetNotebook}
            className="rounded-full border border-[#2866B2]/50 bg-[#FAF6EE]/95 px-3 py-1.5 font-hand-body text-xs text-[#2866B2] shadow-xs transition-colors hover:border-[#2866B2] hover:bg-[#2866B2]/10 cursor-pointer"
          >
            ↺ Reset Notebook
          </button>
        )}
      </div>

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

      {pickedUp && (
        <>
          {outcome === "none" && (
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
          )}

          <div
            data-stickman-ignore
            className="fixed bottom-4 left-4 z-40 flex flex-wrap items-center gap-2.5"
          >
            <button
              type="button"
              onClick={() => onPickupChange(false)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#25221F]/35 bg-[#F3EFE6]/95 px-3 py-1.5 font-hand-body text-sm text-[#25221F] transition-colors hover:border-[#D97736] hover:text-[#D97736] cursor-pointer"
            >
              <span>Put away sword</span>
              <span className="hidden text-xs text-[#777168] sm:inline">
                (Esc)
              </span>
            </button>

            <div className="flex items-center gap-3 rounded-full border border-[#25221F]/25 bg-[#FAF6EE]/95 px-3 py-1 font-hand-body text-xs text-[#25221F]">
              <span>
                You: {Math.max(0, playerHp)}/{maxHp}
              </span>
              <span className="text-[#D8D2C7]">|</span>
              <span>
                Stickman: {Math.max(0, stickmanHp)}/{maxHp}
              </span>
            </div>
          </div>
        </>
      )}
    </>
  );
}
