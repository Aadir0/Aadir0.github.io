"use client";

import React from "react";

export type PortfolioUiMode = "original" | "stickman";

interface PortfolioModeToggleProps {
  mode: PortfolioUiMode;
  onToggle: () => void;
}

export function PortfolioModeToggle({
  mode,
  onToggle,
}: PortfolioModeToggleProps) {
  const isStickman = mode === "stickman";
  const tooltip = isStickman
    ? "Switch to Original Mode"
    : "Switch to Stickman Mode";

  return (
    <div
      data-stickman-ignore
      className="fixed top-3 right-3.5 z-50 sm:top-4 sm:right-5"
    >
      <button
        type="button"
        onClick={onToggle}
        title={tooltip}
        aria-label={tooltip}
        className={`group relative flex h-9 items-center gap-1.5 rounded-full border px-3 text-xs transition-all duration-200 cursor-pointer ${
          isStickman
            ? "border-[#25221F]/35 bg-[#F3EFE6]/95 text-[#25221F] hover:border-[#D97736]"
            : "border-white/20 bg-black/75 text-neutral-300 backdrop-blur-sm hover:border-white/50 hover:text-white"
        }`}
      >
        {isStickman ? (
          /* Minimalist gamepad icon to return to Original Mode */
          <svg
            viewBox="0 0 20 20"
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="2.5" y="5.5" width="15" height="9" rx="3.5" />
            <path d="M6.5 8.5 V11.5 M5 10 H8" />
            <circle cx="13" cy="9.2" r="0.8" fill="currentColor" />
            <circle cx="14.8" cy="10.8" r="0.8" fill="currentColor" />
          </svg>
        ) : (
          /* Hand-drawn stickman icon to enter Stickman Mode */
          <svg
            viewBox="0 0 20 20"
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="10" cy="4.8" r="2.2" />
            <path d="M10 7 V12.5 M6.5 9.2 L13.5 8.5 M10 12.5 L7.2 17 M10 12.5 L12.8 17" />
          </svg>
        )}

        <span className="hidden sm:inline font-mono text-[11px]">
          {isStickman ? "Original" : "Paper"}
        </span>

        {/* Hover tooltip */}
        <span
          className={`pointer-events-none absolute top-full right-0 mt-2 whitespace-nowrap rounded px-2 py-1 text-[11px] opacity-0 transition-opacity duration-150 group-hover:opacity-100 ${
            isStickman
              ? "border border-[#25221F]/25 bg-[#F3EFE6] text-[#25221F]"
              : "border border-white/15 bg-black/90 text-neutral-200"
          }`}
        >
          {tooltip}
        </span>
      </button>
    </div>
  );
}
