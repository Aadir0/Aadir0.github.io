export interface HeatmapDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface GitHubContributionsData {
  days: HeatmapDay[];
  total: number;
}

export interface LeetCodeContributionsData {
  days: HeatmapDay[];
  activeDays: number;
  streak: number;
}

interface GitHubApiResponse {
  total: {
    lastYear?: number;
    [year: string]: number | undefined;
  };
  contributions: HeatmapDay[];
}

interface LeetCodeCalendarResponse {
  totalActiveDays?: number;
  streak?: number;
  submissionCalendar?: string | Record<string, number>;
}

export const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export function formatDateLabel(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function buildHeatmapColumns(days: HeatmapDay[]) {
  if (!days.length) {
    return {
      weeks: [] as Array<Array<HeatmapDay | null>>,
      monthLabels: [] as Array<{ label: string; colIndex: number }>,
    };
  }

  const sorted = [...days].sort((a, b) => a.date.localeCompare(b.date));
  const firstDate = new Date(`${sorted[0].date}T00:00:00Z`);
  const leadingEmpty = firstDate.getUTCDay();
  const padded: Array<HeatmapDay | null> = [
    ...Array(leadingEmpty).fill(null),
    ...sorted,
  ];

  const weeks: Array<Array<HeatmapDay | null>> = [];
  for (let i = 0; i < padded.length; i += 7) {
    const slice = padded.slice(i, i + 7);
    while (slice.length < 7) slice.push(null);
    weeks.push(slice);
  }

  const monthLabels: Array<{ label: string; colIndex: number }> = [];
  let lastMonth = -1;
  weeks.forEach((col, colIdx) => {
    const firstReal = col.find((d) => d !== null);
    if (!firstReal) return;
    const mIdx = Number(firstReal.date.split("-")[1]) - 1;
    if (mIdx !== lastMonth) {
      monthLabels.push({ label: MONTH_NAMES[mIdx], colIndex: colIdx });
      lastMonth = mIdx;
    }
  });

  return { weeks, monthLabels };
}

export function mapLeetCodeCalendarToDays(
  calendarRaw: string | Record<string, number>
): HeatmapDay[] {
  const parsed: Record<string, number> =
    typeof calendarRaw === "string" ? JSON.parse(calendarRaw) : calendarRaw;

  const countsByIso = new Map<string, number>();
  for (const [tsStr, count] of Object.entries(parsed)) {
    const tsMs = Number(tsStr) * 1000;
    if (!Number.isFinite(tsMs)) continue;
    const iso = new Date(tsMs).toISOString().slice(0, 10);
    countsByIso.set(iso, (countsByIso.get(iso) ?? 0) + Number(count || 0));
  }

  const today = new Date();
  const endUtc = Date.UTC(
    today.getUTCFullYear(),
    today.getUTCMonth(),
    today.getUTCDate()
  );

  const days: HeatmapDay[] = [];
  for (let offset = 364; offset >= 0; offset--) {
    const d = new Date(endUtc - offset * 86400000);
    const iso = d.toISOString().slice(0, 10);
    const count = countsByIso.get(iso) ?? 0;
    let level: 0 | 1 | 2 | 3 | 4 = 0;
    if (count >= 7) level = 4;
    else if (count >= 4) level = 3;
    else if (count >= 2) level = 2;
    else if (count >= 1) level = 1;
    days.push({ date: iso, count, level });
  }

  return days;
}

let cachedGitHub: GitHubContributionsData | null = null;
let cachedLeetCode: LeetCodeContributionsData | null = null;

export async function fetchGitHubContributions(): Promise<GitHubContributionsData> {
  if (cachedGitHub) return cachedGitHub;
  const res = await fetch(
    "https://github-contributions-api.jogruber.de/v4/Aadir0?y=last"
  );
  if (!res.ok) throw new Error("GitHub fetch failed");
  const json: GitHubApiResponse = await res.json();
  const total =
    json.total?.lastYear ??
    json.contributions.reduce((acc, d) => acc + d.count, 0);
  cachedGitHub = {
    days: json.contributions ?? [],
    total,
  };
  return cachedGitHub;
}

export async function fetchLeetCodeContributions(): Promise<LeetCodeContributionsData> {
  if (cachedLeetCode) return cachedLeetCode;
  let json: LeetCodeCalendarResponse | null = null;

  try {
    const res1 = await fetch(
      "https://alfa-leetcode-api.onrender.com/cholebhature_hehe/calendar"
    );
    if (res1.ok) json = await res1.json();
  } catch {
    // Fallback below
  }

  if (!json?.submissionCalendar) {
    const res2 = await fetch(
      "https://leetcode-api-faisalshohag.vercel.app/cholebhature_hehe"
    );
    if (!res2.ok) throw new Error("LeetCode fetch failed");
    json = await res2.json();
  }

  if (!json?.submissionCalendar) {
    throw new Error("Empty LeetCode calendar");
  }

  const mapped = mapLeetCodeCalendarToDays(json.submissionCalendar);
  cachedLeetCode = {
    days: mapped,
    activeDays:
      json.totalActiveDays ?? mapped.filter((d) => d.count > 0).length,
    streak: json.streak ?? 0,
  };
  return cachedLeetCode;
}
