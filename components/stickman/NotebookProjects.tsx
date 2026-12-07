"use client";

import React, { useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Gamepad2,
} from "lucide-react";
import type { ModernProjectEntry } from "@/data/modernProjects";
import {
  getProjectFullDetails,
  type ProjectSketchKind,
} from "@/data/projectDetails";
import { GitHubIcon } from "@/components/ui/BrandIcons";
import type { AnnotationPayload } from "./types";

function ProjectNotebookSketch({
  kind,
  title,
  reverse,
}: {
  kind: ProjectSketchKind;
  title: string;
  reverse: boolean;
}) {
  return (
    <div
      data-destructible-card="true"
      className={`notebook-thumb-float group/thumb relative flex h-40 w-full shrink-0 items-center justify-center overflow-hidden rounded-sm border border-[#25221F]/30 bg-[#FAF6EE] p-3 transition-all duration-300 hover:border-[#2866B2]/70 sm:h-44 sm:w-56 ${
        reverse ? "hover:-rotate-1" : "hover:rotate-1"
      }`}
    >
      <span className="pointer-events-none absolute -top-1.5 left-4 h-3 w-8 -rotate-3 bg-[#E5DEC9]/90" />
      <span className="pointer-events-none absolute -top-1.5 right-4 h-3 w-8 rotate-3 bg-[#E5DEC9]/90" />
      <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/35 to-transparent transition-transform duration-700 group-hover/thumb:translate-x-full" />

      <svg
        viewBox="0 0 180 110"
        className="h-full w-full transition-transform duration-300 group-hover/thumb:scale-105"
        fill="none"
        aria-label={`${title} notebook sketch`}
      >
        <pattern
          id={`dots-${kind}`}
          width="14"
          height="14"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="2" cy="2" r="0.8" fill="#D8D2C7" />
        </pattern>
        <rect width="180" height="110" fill={`url(#dots-${kind})`} />

        {kind === "racing" && (
          <g stroke="#25221F" strokeWidth="1.8" strokeLinecap="round">
            <path d="M22 76 Q62 24 114 54 T160 36" strokeDasharray="4 4" stroke="#777168" />
            <rect x="64" y="42" width="32" height="18" rx="4" transform="rotate(-14 80 51)" fill="#F3EFE6" />
            <circle cx="71" cy="59" r="3.5" fill="#25221F" />
            <circle cx="91" cy="54" r="3.5" fill="#25221F" />
            <path d="M36 74 Q48 66 58 63" stroke="#D97736" strokeWidth="2" />
            <path d="M32 82 Q46 74 56 71" stroke="#D97736" strokeWidth="1.5" />
          </g>
        )}

        {kind === "chronology" && (
          <g stroke="#25221F" strokeWidth="1.8" strokeLinecap="round">
            <circle cx="52" cy="54" r="22" fill="#F3EFE6" />
            <path d="M52 40 V54 L62 60" stroke="#D97736" strokeWidth="2" />
            <path d="M90 54 H136" strokeDasharray="3 4" />
            <path d="M128 46 L138 54 L128 62" />
            <circle cx="144" cy="40" r="6" stroke="#777168" />
            <path d="M144 46 V64 M138 54 H150 M144 64 L139 76 M144 64 L149 76" stroke="#777168" />
          </g>
        )}

        {kind === "train" && (
          <g stroke="#25221F" strokeWidth="1.8" strokeLinecap="round">
            <line x1="12" y1="86" x2="168" y2="86" />
            <rect x="26" y="54" width="56" height="24" rx="2" fill="#F3EFE6" />
            <rect x="90" y="54" width="60" height="24" rx="2" fill="#F3EFE6" />
            <circle cx="38" cy="82" r="4" />
            <circle cx="70" cy="82" r="4" />
            <circle cx="102" cy="82" r="4" />
            <circle cx="138" cy="82" r="4" />
            <circle cx="88" cy="24" r="5" fill="#F3EFE6" />
            <path d="M88 29 V41 M80 35 L98 31 M88 41 L82 49 M88 41 L95 48" />
            <path d="M98 31 L114 20" stroke="#D97736" strokeWidth="2.2" />
          </g>
        )}

        {kind === "nightmare" && (
          <g stroke="#25221F" strokeWidth="1.8" strokeLinecap="round">
            <path d="M132 22 A14 14 0 1 0 148 38 A10 10 0 1 1 132 22 Z" fill="#F3EFE6" />
            <path d="M18 86 L46 66 L76 86 M104 86 L134 58 L162 86" stroke="#777168" />
            <path d="M24 86 H156" />
            <circle cx="88" cy="56" r="6" fill="#F3EFE6" />
            <path d="M88 62 V76 M81 67 L95 67 M88 76 L83 86 M88 76 L93 86" />
            <path d="M62 86 L67 74 L72 86 M108 86 L113 74 L118 86" stroke="#D97736" />
          </g>
        )}

        {kind === "rooms" && (
          <g stroke="#25221F" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <rect x="34" y="24" width="54" height="54" fill="#F3EFE6" />
            <rect x="52" y="38" width="54" height="48" fill="#FAF6EE" stroke="#777168" />
            <path d="M34 24 L52 38 M88 24 L106 38 M34 78 L52 86 M88 78 L106 86" stroke="#777168" />
            <rect x="122" y="42" width="22" height="36" rx="1" stroke="#D97736" />
            <circle cx="139" cy="60" r="1.5" fill="#D97736" />
          </g>
        )}

        {(kind === "engine" || kind === "default") && (
          <g stroke="#25221F" strokeWidth="1.8" strokeLinecap="round">
            <rect x="30" y="22" width="120" height="66" rx="3" fill="#F3EFE6" />
            <line x1="30" y1="36" x2="150" y2="36" />
            <circle cx="38" cy="29" r="2" fill="#D97736" stroke="none" />
            <circle cx="46" cy="29" r="2" fill="#777168" stroke="none" />
            <path d="M44 52 L58 62 L44 72" stroke="#D97736" />
            <line x1="68" y1="68" x2="128" y2="68" strokeDasharray="4 3" />
            <polygon points="116,46 134,56 116,64" fill="#FAF6EE" />
          </g>
        )}
      </svg>

      <svg
        viewBox="0 0 120 10"
        preserveAspectRatio="none"
        className="pointer-events-none absolute bottom-1.5 left-4 h-2 w-[calc(100%-32px)] opacity-0 transition-opacity duration-300 group-hover/thumb:opacity-85"
        fill="none"
      >
        <path
          d="M2 6 Q40 2, 78 6 T118 4"
          stroke="#2866B2"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

interface NotebookProjectsProps {
  games: ModernProjectEntry[];
  projects: ModernProjectEntry[];
  loading: boolean;
  selectedProjectId: string;
  onSelectProject: (id: string) => void;
  onInspectProject?: (title: string, targetX: number) => void;
  onOpenDetails?: () => void;
  onAnnotate?: (payload: AnnotationPayload) => void;
  onClearAnnotate?: () => void;
}

export function NotebookProjects({
  games,
  projects,
  loading,
  selectedProjectId,
  onSelectProject,
  onInspectProject,
  onOpenDetails,
  onAnnotate,
  onClearAnnotate,
}: NotebookProjectsProps) {
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const hoverTimerRef = useRef<number | null>(null);
  const allEntries = [...games, ...projects];

  const currentIdx = Math.max(
    0,
    allEntries.findIndex((p) => p.id === selectedProjectId)
  );
  const currentProject = allEntries[currentIdx];

  const goToIndex = (nextIdx: number) => {
    if (allEntries.length === 0) return;
    const wrapped = (nextIdx + allEntries.length) % allEntries.length;
    onSelectProject(allEntries[wrapped].id);
  };

  const toggleDetails = (id: string) => {
    const nextOpen = !expandedIds[id];
    onSelectProject(id);
    setExpandedIds((prev) => ({ ...prev, [id]: nextOpen }));
    if (nextOpen) onOpenDetails?.();
  };

  const handleArticleEnter = (
    project: ModernProjectEntry,
    noteText: string,
    e: React.MouseEvent<HTMLElement>
  ) => {
    const rect = e.currentTarget.getBoundingClientRect();
    onInspectProject?.(project.title, rect.left + 90);
    if (hoverTimerRef.current) window.clearTimeout(hoverTimerRef.current);
    hoverTimerRef.current = window.setTimeout(() => {
      onAnnotate?.({
        id: project.id,
        text: noteText,
        rect: {
          left: rect.left,
          right: rect.right,
          top: rect.top,
          bottom: rect.bottom,
        },
      });
    }, 350);
  };

  const handleArticleLeave = () => {
    if (hoverTimerRef.current) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
    onClearAnnotate?.();
  };

  return (
    <section id="notebook-projects" className="space-y-5 py-4">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <span className="font-hand-body text-sm tracking-wide text-[#777168]">
            # 03 — games &amp; engineering
          </span>
          <h2
            data-climbable="true"
            data-destructible="true"
            className="font-hand-heading text-4xl font-bold text-[#25221F] sm:text-5xl"
          >
            Featured Projects
          </h2>
        </div>

        {/* Horizontal scroll / carousel controls */}
        {!loading && allEntries.length > 0 && (
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => goToIndex(currentIdx - 1)}
              aria-label="Previous project"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#25221F]/35 bg-[#FAF6EE] text-[#25221F] transition-colors hover:border-[#D97736] hover:text-[#D97736] cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <span className="min-w-[54px] text-center font-hand-body text-base text-[#777168]">
              {String(currentIdx + 1).padStart(2, "0")} /{" "}
              {String(allEntries.length).padStart(2, "0")}
            </span>
            <button
              type="button"
              onClick={() => goToIndex(currentIdx + 1)}
              aria-label="Next project"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#25221F]/35 bg-[#FAF6EE] text-[#25221F] transition-colors hover:border-[#D97736] hover:text-[#D97736] cursor-pointer"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {loading || !currentProject ? (
        <div className="font-hand-body text-lg text-[#777168]">
          Sketching repositories from GitHub...
        </div>
      ) : (
        (() => {
          const details = getProjectFullDetails(currentProject);
          const isExpanded = Boolean(expandedIds[currentProject.id]);
          const isRightAligned = currentIdx % 2 === 1;
          const shortNote = details.mechanics[0] ?? details.decisions;

          return (
            <article
              key={currentProject.id}
              onMouseEnter={(e) =>
                handleArticleEnter(currentProject, shortNote, e)
              }
              onMouseLeave={handleArticleLeave}
              className="rounded-sm border border-dashed border-[#D8D2C7] bg-[#FAF6EE]/65 p-5 sm:p-6"
            >
              <div
                className={`flex flex-col gap-6 md:items-start ${
                  isRightAligned ? "md:flex-row-reverse" : "md:flex-row"
                }`}
              >
                <ProjectNotebookSketch
                  kind={details.sketch}
                  title={currentProject.title}
                  reverse={isRightAligned}
                />

                <div
                  className={`min-w-0 flex-1 space-y-3 ${
                    isRightAligned ? "md:text-right" : "md:text-left"
                  }`}
                >
                  <div
                    className={`flex flex-wrap items-center gap-2.5 ${
                      isRightAligned ? "md:justify-end" : "md:justify-start"
                    }`}
                  >
                    <span
                      data-destructible="true"
                      className="rounded-full border border-[#25221F]/25 bg-[#F3EFE6] px-2.5 py-0.5 font-hand-body text-xs text-[#777168]"
                    >
                      {details.genre}
                    </span>
                    {details.award && (
                      <span
                        data-destructible="true"
                        className="rounded-full border border-[#D97736]/45 bg-[#D97736]/10 px-2.5 py-0.5 font-hand-body text-xs text-[#B5591C]"
                      >
                        ★ {details.award}
                      </span>
                    )}
                  </div>

                  <h3
                    data-climbable="true"
                    data-destructible="true"
                    className="font-hand-heading text-3xl font-bold text-[#25221F]"
                  >
                    {currentProject.title}
                  </h3>

                  <p
                    data-destructible="true"
                    className="font-hand-body text-lg leading-relaxed text-[#25221F]"
                  >
                    {currentProject.descriptionParts.map((part, idx) =>
                      part.highlight ? (
                        <span
                          key={idx}
                          className="bg-[#D97736]/15 px-1 underline decoration-[#D97736]/55 decoration-wavy underline-offset-4"
                        >
                          {part.text}
                        </span>
                      ) : (
                        <React.Fragment key={idx}>{part.text}</React.Fragment>
                      )
                    )}
                  </p>

                  {currentProject.technologies &&
                    currentProject.technologies.length > 0 && (
                      <div
                        className={`flex flex-wrap gap-2 pt-0.5 ${
                          isRightAligned ? "md:justify-end" : "md:justify-start"
                        }`}
                      >
                        {currentProject.technologies.map((tech) => (
                          <span
                            key={tech}
                            data-destructible-card="true"
                            className="rounded-sm border border-[#25221F]/25 bg-[#F3EFE6] px-2.5 py-0.5 font-hand-body text-sm text-[#25221F]"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    )}

                  <div
                    className={`flex flex-wrap items-center gap-3 pt-2 ${
                      isRightAligned ? "md:justify-end" : "md:justify-start"
                    }`}
                  >
                    {currentProject.githubUrl && (
                      <a
                        href={currentProject.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-sm border border-[#25221F] bg-[#25221F] px-3.5 py-1.5 font-hand-body text-base text-[#F3EFE6] transition-colors hover:bg-[#3A3531]"
                      >
                        <GitHubIcon className="h-4 w-4" />
                        <span>GitHub</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    )}

                    {currentProject.itchUrl && (
                      <a
                        href={currentProject.itchUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-sm border border-[#D97736] bg-[#D97736]/10 px-3.5 py-1.5 font-hand-body text-base text-[#B5591C] transition-colors hover:bg-[#D97736]/20"
                      >
                        <Gamepad2 className="h-4 w-4" />
                        <span>Play on itch.io</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    )}

                    <button
                      type="button"
                      onClick={() => toggleDetails(currentProject.id)}
                      aria-expanded={isExpanded}
                      className="inline-flex items-center gap-1.5 rounded-sm border border-[#25221F]/40 bg-[#F3EFE6] px-3.5 py-1.5 font-hand-body text-base text-[#25221F] transition-colors hover:border-[#25221F] cursor-pointer"
                    >
                      <span>
                        {isExpanded ? "Hide Details" : "Full Details"}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 transition-transform duration-200 ${
                          isExpanded ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>

              {isExpanded && (
                <div className="mt-5 max-h-52 space-y-4 overflow-y-auto border-t border-dashed border-[#D8D2C7] pt-4 pr-2 font-hand-body text-base text-[#25221F]">
                  <div>
                    <h4 className="font-hand-heading text-xl font-bold text-[#25221F]">
                      Game Overview
                    </h4>
                    <p className="mt-0.5 leading-relaxed text-[#777168]">
                      {details.overview}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <h4 className="font-hand-heading text-xl font-bold text-[#25221F]">
                        Core Gameplay Mechanics
                      </h4>
                      <ul className="mt-1 space-y-1 text-[#777168]">
                        {details.mechanics.map((m) => (
                          <li key={m} className="flex items-start gap-2">
                            <span className="text-[#D97736]">•</span>
                            <span>{m}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h4 className="font-hand-heading text-xl font-bold text-[#25221F]">
                        My Contributions
                      </h4>
                      <ul className="mt-1 space-y-1 text-[#777168]">
                        {details.contributions.map((c) => (
                          <li key={c} className="flex items-start gap-2">
                            <span className="text-[#2866B2]">•</span>
                            <span>{c}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <h4 className="font-hand-heading text-xl font-bold text-[#25221F]">
                        Technical Implementation
                      </h4>
                      <ul className="mt-1 space-y-1 text-[#777168]">
                        {details.technical.map((t) => (
                          <li key={t} className="flex items-start gap-2">
                            <span className="text-[#25221F]">–</span>
                            <span>{t}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="space-y-2">
                      <div>
                        <h4 className="font-hand-heading text-xl font-bold text-[#25221F]">
                          Interesting Challenges
                        </h4>
                        <p className="mt-0.5 text-[#777168]">
                          {details.challenges}
                        </p>
                      </div>
                      <div>
                        <h4 className="font-hand-heading text-xl font-bold text-[#25221F]">
                          Development Decisions
                        </h4>
                        <p className="mt-0.5 text-[#777168]">
                          {details.decisions}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </article>
          );
        })()
      )}
    </section>
  );
}
