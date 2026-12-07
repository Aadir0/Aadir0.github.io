"use client";

import React, { useEffect, useMemo, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { GitHubIcon } from "@/components/ui/BrandIcons";
import { Skeleton } from "@/components/modern/Skeleton";
import {
  buildHeatmapColumns,
  fetchGitHubContributions,
  fetchLeetCodeContributions,
  formatDateLabel,
  type HeatmapDay,
} from "@/lib/contributions";

// Enhanced color palette matching the site theme
const GREEN_LEVELS: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: "#0d0f0c",
  1: "#1a3a24",
  2: "#2a5c34",
  3: "#3d874a",
  4: "#54c36b",
};

function HeatmapPanel({
  platform,
  profileUrl,
  handle,
  loading,
  error,
  days,
  summaryText,
  unitLabel,
  fallbackText,
  icon,
  delay = 0,
}: {
  platform: string;
  profileUrl: string;
  handle: string;
  loading: boolean;
  error: boolean;
  days: HeatmapDay[];
  summaryText: string;
  unitLabel: string;
  fallbackText: string;
  icon: React.ReactNode;
  delay?: number;
}) {
  const [hovered, setHovered] = useState<HeatmapDay | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const { weeks, monthLabels } = useMemo(
    () => buildHeatmapColumns(days),
    [days]
  );

  return (
    <motion.div
      initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay, ease: [0.16, 1, 0.3, 1] }}
      className="rounded-xl border border-white/10 bg-black/50 p-5 sm:p-6 transition-all duration-300 hover:border-white/20"
    >
      {/* Header */}
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        <div className="flex items-center gap-2.5">
          <span
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white/[0.04]"
          >
            {icon}
          </span>
          <h3 className="text-base font-semibold text-white">{platform}</h3>
        </div>

        <a
          href={profileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex items-center gap-1.5 font-mono text-xs text-neutral-400 transition-colors hover:text-white"
        >
          <span>{handle}</span>
          <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </a>
      </div>

      {/* Summary & Hover Tooltip */}
      <div className="mb-4 flex flex-col justify-between gap-1 sm:flex-row sm:items-center">
        <div className="font-mono text-xs text-neutral-400">
          {loading ? (
            <Skeleton className="h-3.5 w-44" />
          ) : error ? (
            <span className="text-neutral-500">Data unavailable</span>
          ) : (
            <span>{summaryText}</span>
          )}
        </div>

        <div className="min-h-[18px] font-mono text-[11px] text-neutral-300">
          {hovered ? (
            <span className="flex items-center gap-1.5">
              <span className="inline-flex h-2 w-2 rounded-[2px]" style={{ backgroundColor: GREEN_LEVELS[hovered.level] }} />
              {hovered.count} {unitLabel}
              {hovered.count === 1 ? "" : "s"} on{" "}
              {formatDateLabel(hovered.date)}
            </span>
          ) : (
            <span className="text-neutral-600">Hover a day</span>
          )}
        </div>
      </div>

      {/* Calendar */}
      {loading ? (
        <div className="space-y-2.5 rounded-lg border border-white/10 bg-black/30 p-3.5">
          <div className="flex gap-2">
            <Skeleton className="h-2.5 w-8" />
            <Skeleton className="h-2.5 w-8" />
            <Skeleton className="h-2.5 w-8" />
            <Skeleton className="h-2.5 w-8" />
          </div>
          <div className="grid grid-cols-12 gap-1.5">
            {Array.from({ length: 48 }).map((_, i) => (
              <Skeleton key={i} className="h-2.5 w-full rounded-[2px]" />
            ))}
          </div>
        </div>
      ) : error || weeks.length === 0 ? (
        <div className="flex h-28 flex-col items-center justify-center gap-2 rounded-lg border border-white/10 bg-black/30 p-4 text-center">
          <p className="font-mono text-xs text-neutral-400">{fallbackText}</p>
          <a
            href={profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-mono text-xs text-white underline underline-offset-4 hover:text-[var(--accent-sage)] transition-colors"
          >
            Open {platform} Profile <ArrowUpRight className="h-3 w-3" />
          </a>
        </div>
      ) : (
        <div className="overflow-x-auto pb-1.5">
          <div className="inline-block min-w-max">
            {/* Month Labels */}
            <div className="mb-1.5 flex pl-7 font-mono text-[10px] text-neutral-500">
              {weeks.map((_, colIdx) => {
                const month = monthLabels.find((m) => m.colIndex === colIdx);
                return (
                  <div key={colIdx} className="w-[11px] shrink-0">
                    {month ? month.label : ""}
                  </div>
                );
              })}
            </div>

            {/* Weekday Labels + Cells */}
            <div className="flex gap-1.5">
              <div className="grid grid-rows-7 gap-[2px] pr-1 font-mono text-[9px] leading-[10px] text-neutral-500">
                <span className="h-[10px]" />
                <span className="h-[10px]">Mon</span>
                <span className="h-[10px]" />
                <span className="h-[10px]">Wed</span>
                <span className="h-[10px]" />
                <span className="h-[10px]">Fri</span>
                <span className="h-[10px]" />
              </div>

              <div className="flex gap-[2px]">
                {weeks.map((week, colIdx) => (
                  <div key={colIdx} className="grid grid-rows-7 gap-[2px]">
                    {week.map((day, rowIdx) => {
                      if (!day) {
                        return (
                          <span
                            key={`empty-${colIdx}-${rowIdx}`}
                            className="h-[10px] w-[10px]"
                          />
                        );
                      }
                      return (
                        <button
                          key={day.date}
                          type="button"
                          onMouseEnter={() => setHovered(day)}
                          onFocus={() => setHovered(day)}
                          onMouseLeave={() => setHovered(null)}
                          aria-label={`${day.count} ${unitLabel}s on ${formatDateLabel(day.date)}`}
                          className="h-[10px] w-[10px] rounded-[2px] border border-white/[0.06] transition-all duration-100 hover:scale-125 hover:border-white/30 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white relative"
                          style={{
                            backgroundColor: GREEN_LEVELS[day.level],
                          }}
                        >
                          {day.level > 0 && (
                            <span
                              className="absolute inset-0 bg-white/5 opacity-0 hover:opacity-100 transition-opacity"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="mt-3.5 flex items-center justify-between border-t border-white/10 pt-3 font-mono text-[10px] text-neutral-500">
        <span>Past 12 months</span>
        <div className="flex items-center gap-1.5">
          <span>Less</span>
          {([0, 1, 2, 3, 4] as const).map((lvl) => (
            <span
              key={lvl}
              className="h-[10px] w-[10px] rounded-[2px] border border-white/10 transition-transform hover:scale-125"
              style={{ backgroundColor: GREEN_LEVELS[lvl] }}
            />
          ))}
          <span>More</span>
        </div>
      </div>
    </motion.div>
  );
}

export function ContributionsSection() {
  const [ghDays, setGhDays] = useState<HeatmapDay[]>([]);
  const [ghTotal, setGhTotal] = useState(0);
  const [ghLoading, setGhLoading] = useState(true);
  const [ghError, setGhError] = useState(false);

  const [lcDays, setLcDays] = useState<HeatmapDay[]>([]);
  const [lcActiveDays, setLcActiveDays] = useState(0);
  const [lcStreak, setLcStreak] = useState(0);
  const [lcLoading, setLcLoading] = useState(true);
  const [lcError, setLcError] = useState(false);

  useEffect(() => {
    let active = true;

    fetchGitHubContributions()
      .then((data) => {
        if (!active) return;
        setGhDays(data.days);
        setGhTotal(data.total);
        setGhLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setGhError(true);
        setGhLoading(false);
      });

    fetchLeetCodeContributions()
      .then((data) => {
        if (!active) return;
        setLcDays(data.days);
        setLcActiveDays(data.activeDays);
        setLcStreak(data.streak);
        setLcLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setLcError(true);
        setLcLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="max-w-3xl space-y-6">
      <div className="font-mono text-xs uppercase tracking-widest text-neutral-500">
        04 / Contributions
      </div>

      <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
        Activity
      </h2>

      <div className="flex flex-col gap-5">
        <HeatmapPanel
          platform="GitHub Contributions"
          profileUrl="https://github.com/Aadir0"
          handle="Aadir0"
          loading={ghLoading}
          error={ghError}
          days={ghDays}
          summaryText={`${ghTotal} contributions in the last year`}
          unitLabel="contribution"
          fallbackText="Unable to reach public GitHub contributions endpoint."
          icon={<GitHubIcon className="h-4 w-4" />}
          delay={0.04}
        />

        <HeatmapPanel
          platform="LeetCode Activity"
          profileUrl="https://leetcode.com/u/cholebhature_hehe/"
          handle="cholebhature_hehe"
          loading={lcLoading}
          error={lcError}
          days={lcDays}
          summaryText={`${lcActiveDays} active days${
            lcStreak > 0 ? ` · ${lcStreak}d max streak` : ""
          }`}
          unitLabel="submission"
          fallbackText="Unable to reach public LeetCode calendar endpoint."
          delay={0.1}
          icon={
            <svg
              viewBox="0 0 24 24"
              fill="currentColor"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <path d="M13.483 0a1.374 1.374 0 0 0-.961.438L7.116 6.226l-3.854 4.126a5.266 5.266 0 0 0-1.209 2.104 5.35 5.35 0 0 0-.125.513 5.527 5.527 0 0 0 .062 2.362 5.83 5.83 0 0 0 .349 1.017 5.938 5.938 0 0 0 1.271 1.818l4.277 4.193.039.038c2.248 2.165 5.852 2.133 8.063-.074l2.396-2.392c.54-.54.54-1.414.003-1.955a1.378 1.378 0 0 0-1.951-.003l-2.396 2.392a3.021 3.021 0 0 1-4.205.038l-.02-.019-4.276-4.193c-.652-.64-.972-1.469-.948-2.263a2.68 2.68 0 0 1 .066-.523 2.545 2.545 0 0 1 .619-1.164L9.13 8.114c1.058-1.134 3.204-1.27 4.43-.278l3.501 2.831c.593.48 1.461.387 1.94-.207a1.384 1.384 0 0 0-.207-1.943l-3.5-2.831c-.8-.647-1.766-1.045-2.774-1.202l2.015-2.158A1.384 1.384 0 0 0 13.483 0zm-2.866 12.815a1.38 1.38 0 0 0-1.38 1.382 1.38 1.38 0 0 0 1.38 1.382H20.79a1.38 1.38 0 0 0 1.38-1.382 1.38 1.38 0 0 0-1.38-1.382z" />
            </svg>
          }
        />
      </div>
    </div>
  );
}