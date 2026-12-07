"use client";

import React, { useEffect, useMemo, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import {
  buildHeatmapColumns,
  fetchGitHubContributions,
  fetchLeetCodeContributions,
  formatDateLabel,
  type HeatmapDay,
} from "@/lib/contributions";

const NOTEBOOK_LEVELS: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: "#EDE7DA",
  1: "#C7DEC8",
  2: "#8FC095",
  3: "#4E9A59",
  4: "#2C6B37",
};

function NotebookCalendarCard({
  title,
  handle,
  url,
  loading,
  error,
  days,
  summary,
  unitLabel,
  fallbackText,
  onCellHover,
}: {
  title: string;
  handle: string;
  url: string;
  loading: boolean;
  error: boolean;
  days: HeatmapDay[];
  summary: string;
  unitLabel: string;
  fallbackText: string;
  onCellHover?: (label: string) => void;
}) {
  const [hovered, setHovered] = useState<HeatmapDay | null>(null);
  const { weeks, monthLabels } = useMemo(
    () => buildHeatmapColumns(days),
    [days]
  );

  return (
    <div className="rounded-sm border border-[#D8D2C7] bg-[#FAF6EE]/90 p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-[#D8D2C7] pb-2.5">
        <h3
          data-destructible="true"
          className="font-hand-heading text-2xl font-bold text-[#25221F]"
        >
          {title}
        </h3>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-hand-body text-base text-[#777168] hover:text-[#25221F]"
        >
          <span data-destructible="true">@{handle}</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      </div>

      <div className="mb-3 flex min-h-[22px] flex-wrap items-center justify-between gap-2 font-hand-body text-base">
        <span data-destructible="true" className="text-[#25221F]">
          {loading ? "Loading calendar..." : error ? fallbackText : summary}
        </span>
        {hovered && (
          <span className="text-sm text-[#D97736]">
            {hovered.count} {unitLabel}
            {hovered.count === 1 ? "" : "s"} on {formatDateLabel(hovered.date)}
          </span>
        )}
      </div>

      {!loading && !error && weeks.length > 0 && (
        <div className="overflow-x-auto pb-2">
          <div className="inline-block min-w-max">
            <div className="relative mb-1.5 h-4 font-hand-body text-xs text-[#777168]">
              {monthLabels.map((m) => (
                <span
                  key={`${m.label}-${m.colIndex}`}
                  style={{ left: `${m.colIndex * 13}px` }}
                  className="absolute top-0"
                >
                  {m.label}
                </span>
              ))}
            </div>

            <div className="flex gap-[3px]">
              {weeks.map((week, wIdx) => (
                <div key={wIdx} className="flex flex-col gap-[3px]">
                  {week.map((day, dIdx) =>
                    day ? (
                      <div
                        key={day.date}
                        data-destructible-cell={day.count > 0 ? "true" : undefined}
                        onMouseEnter={() => {
                          setHovered(day);
                          if (day.count > 0) {
                            onCellHover?.(`${day.count}!`);
                          }
                        }}
                        onMouseLeave={() => setHovered(null)}
                        title={`${day.count} ${unitLabel}${
                          day.count === 1 ? "" : "s"
                        } on ${formatDateLabel(day.date)}`}
                        className="h-[10px] w-[10px] rounded-[2px] border border-[#25221F]/15 transition-transform duration-100 hover:scale-125"
                        style={{ backgroundColor: NOTEBOOK_LEVELS[day.level] }}
                      />
                    ) : (
                      <div key={`empty-${wIdx}-${dIdx}`} className="h-[10px] w-[10px]" />
                    )
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

interface NotebookContributionsProps {
  onCellHover?: (label: string) => void;
}

export function NotebookContributions({
  onCellHover,
}: NotebookContributionsProps) {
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
      .then((d) => {
        if (!active) return;
        setGhDays(d.days);
        setGhTotal(d.total);
        setGhLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setGhError(true);
        setGhLoading(false);
      });

    fetchLeetCodeContributions()
      .then((d) => {
        if (!active) return;
        setLcDays(d.days);
        setLcActiveDays(d.activeDays);
        setLcStreak(d.streak);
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
    <section
      id="notebook-contributions"
      className="space-y-5 py-4"
    >
      <div className="space-y-1">
        <span className="font-hand-body text-sm tracking-wide text-[#777168]">
          # 04 — activity log
        </span>
        <h2
          data-climbable="true"
          data-destructible="true"
          className="font-hand-heading text-4xl font-bold text-[#25221F] sm:text-5xl"
        >
          Contributions &amp; Streaks
        </h2>
      </div>

      <div className="space-y-5">
        <NotebookCalendarCard
          title="GitHub Contributions"
          handle="Aadir0"
          url="https://github.com/Aadir0"
          loading={ghLoading}
          error={ghError}
          days={ghDays}
          summary={`${ghTotal} contributions in the last year`}
          unitLabel="contribution"
          fallbackText="Unable to reach public GitHub contributions endpoint."
          onCellHover={onCellHover}
        />

        <NotebookCalendarCard
          title="LeetCode Activity"
          handle="cholebhature_hehe"
          url="https://leetcode.com/u/cholebhature_hehe/"
          loading={lcLoading}
          error={lcError}
          days={lcDays}
          summary={`${lcActiveDays} active days${
            lcStreak > 0 ? ` · ${lcStreak}d max streak` : ""
          }`}
          unitLabel="submission"
          fallbackText="Unable to reach public LeetCode calendar endpoint."
          onCellHover={onCellHover}
        />
      </div>
    </section>
  );
}
