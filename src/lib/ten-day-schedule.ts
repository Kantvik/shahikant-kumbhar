import type { PaperCode, StoredQuestion } from "./types";

export interface TenDayScheduleItem {
  dayNumber: number; // 1..10
  dateIso: string; // YYYY-MM-DD
  dateLabel: string; // e.g. "Fri, 25 Dec 2026"
  seed: number;
}

/** Generate 10 consecutive daily mock tests starting from 2026-12-25 */
export function getTenDaySchedule(startDateIso = "2026-12-25"): TenDayScheduleItem[] {
  const start = new Date(`${startDateIso}T00:00:00+05:30`);
  const items: TenDayScheduleItem[] = [];
  for (let i = 0; i < 10; i++) {
    const d = new Date(start.getTime() + i * 24 * 60 * 60 * 1000);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    const dateIso = `${yyyy}-${mm}-${dd}`;
    const dateLabel = d.toLocaleDateString("en-IN", {
      weekday: "short",
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
    items.push({
      dayNumber: i + 1,
      dateIso,
      dateLabel,
      seed: (i + 1) * 7919,
    });
  }
  return items;
}

/** Deterministic PRNG (Mulberry32) */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Deterministically shuffle an array without mutating the input */
export function seededShuffle<T>(arr: T[], seed: number): T[] {
  const rng = mulberry32(seed);
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Reorder questions within GA (Q1-Q10: 5x1M + 5x2M) and Tech (Q11-Q65: 25x1M + 30x2M) */
export function buildDailyShuffledQuestions(
  baseQuestions: StoredQuestion[],
  paperCode: PaperCode,
  dayNumber: number,
  seed: number
): StoredQuestion[] {
  const idPrefix = `${paperCode.toLowerCase()}-day${String(dayNumber).padStart(2, "0")}`;

  const ga1 = seededShuffle(baseQuestions.slice(0, 5), seed + 1);
  const ga2 = seededShuffle(baseQuestions.slice(5, 10), seed + 2);
  const tech1 = seededShuffle(baseQuestions.slice(10, 35), seed + 3);
  const tech2 = seededShuffle(baseQuestions.slice(35, 65), seed + 4);

  const ordered = [...ga1, ...ga2, ...tech1, ...tech2];
  return ordered.map((q, idx) => {
    const newId = `${idPrefix}-q${String(idx + 1).padStart(2, "0")}`;
    return {
      ...q,
      id: newId,
      options: q.options.map((o) => ({
        ...o,
        id: `${newId}-${o.label}`,
      })),
      images: q.images.map((im, imIdx) => ({
        ...im,
        id: `${newId}-img-${imIdx + 1}`,
      })),
    };
  });
}
