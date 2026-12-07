"use client";

import React, { useRef } from "react";
import type { AnnotationPayload } from "./types";

interface NotebookAboutProps {
  onAnnotate?: (payload: AnnotationPayload) => void;
  onClearAnnotate?: () => void;
}

const AWARD_ANNOTATIONS: Record<string, string> = {
  "time-traveler-award":
    "Built deterministic timeline loop & ghost replay under hackathon time pressure.",
  "nightmare-award":
    "Crafted eerie fairytale lighting & precision hazard pacing for Geek-N-Jam.",
};

export function NotebookAbout({
  onAnnotate,
  onClearAnnotate,
}: NotebookAboutProps) {
  const hoverTimerRef = useRef<number | null>(null);

  const scheduleAnnotation = (
    id: string,
    e: React.MouseEvent<HTMLLIElement>
  ) => {
    if (hoverTimerRef.current) window.clearTimeout(hoverTimerRef.current);
    const rect = e.currentTarget.getBoundingClientRect();
    hoverTimerRef.current = window.setTimeout(() => {
      onAnnotate?.({
        id,
        text: AWARD_ANNOTATIONS[id],
        rect: {
          left: rect.left,
          right: rect.right,
          top: rect.top,
          bottom: rect.bottom,
        },
      });
    }, 380);
  };

  const cancelAnnotation = () => {
    if (hoverTimerRef.current) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
    onClearAnnotate?.();
  };

  return (
    <section
      id="notebook-about"
      className="scroll-mt-20 space-y-8 py-10 sm:py-14"
    >
      <div className="space-y-4">
        <span className="inline-block font-hand-body text-sm tracking-wide text-[#777168]">
          # 01 — about me
        </span>

        <h1
          data-climbable="true"
          data-destructible="true"
          className="font-hand-heading text-4xl font-bold text-[#25221F] sm:text-6xl"
        >
          Hey there! Myself{" "}
          <span className="relative inline-block">
            Aaditya!
            <svg
              viewBox="0 0 140 12"
              preserveAspectRatio="none"
              className="pointer-events-none absolute -bottom-1 left-0 h-2.5 w-full"
              fill="none"
            >
              <path
                d="M2 7 Q38 3, 75 7 T138 5"
                stroke="#D97736"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
            </svg>
          </span>
        </h1>

        <p
          data-destructible="true"
          className="max-w-2xl font-hand-body text-xl leading-relaxed text-[#25221F] sm:text-2xl"
        >
          I&apos;m a computer science student and indie game developer. I enjoy
          building games, experimenting with mechanics, and figuring out how
          things work behind the scenes.
        </p>

        <p
          data-destructible="true"
          className="max-w-2xl font-hand-body text-lg leading-relaxed text-[#777168] sm:text-xl"
        >
          I focus on tactile movement, tight player feedback, and systemic
          mechanics — exploring gameplay programming, multiplayer systems,
          procedural generation, and 2D/3D game development across game jams and
          personal prototypes.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 border-t border-dashed border-[#D8D2C7] pt-7 sm:grid-cols-2">
        <div className="space-y-2.5">
          <h2
            data-climbable="true"
            data-destructible="true"
            className="font-hand-heading text-2xl font-bold text-[#25221F]"
          >
            Education &amp; Community
          </h2>
          <ul className="space-y-1.5 font-hand-body text-lg text-[#25221F]">
            <li data-destructible="true" className="flex items-start gap-2">
              <span className="text-[#D97736]">•</span>
              <span>SRM University-AP</span>
            </li>
            <li data-destructible="true" className="flex items-start gap-2">
              <span className="text-[#D97736]">•</span>
              <span>GDAI Student Ambassador Program</span>
            </li>
            <li data-destructible="true" className="flex items-start gap-2">
              <span className="text-[#D97736]">•</span>
              <span>SRM AP Game Development Club — Core Team</span>
            </li>
          </ul>
        </div>

        <div className="space-y-2.5">
          <h2
            data-climbable="true"
            data-destructible="true"
            className="font-hand-heading text-2xl font-bold text-[#25221F]"
          >
            Achievements &amp; Awards
          </h2>
          <ul className="space-y-1.5 font-hand-body text-lg text-[#25221F]">
            <li
              data-destructible="true"
              onMouseEnter={(e) => scheduleAnnotation("time-traveler-award", e)}
              onMouseLeave={cancelAnnotation}
              className="flex cursor-default items-start gap-2 rounded-sm px-1 transition-colors hover:bg-[#2866B2]/8"
            >
              <span className="text-[#D97736]">★</span>
              <span>1st Place, Just a Hackathon — Time Traveler</span>
            </li>
            <li
              data-destructible="true"
              onMouseEnter={(e) => scheduleAnnotation("nightmare-award", e)}
              onMouseLeave={cancelAnnotation}
              className="flex cursor-default items-start gap-2 rounded-sm px-1 transition-colors hover:bg-[#2866B2]/8"
            >
              <span className="text-[#D97736]">★</span>
              <span>Best Art Direction, Geek-N-Jam — Nightmare</span>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
