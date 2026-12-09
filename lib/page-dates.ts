const EXACT_ENGLISH_DATE_RE =
  /^(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{1,2}),\s+(\d{4})$/;
const EXACT_ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

export const STATIC_PAGE_UPDATED_AT = {
  "/": "December 8, 2026",
  "/games": "December 8, 2026",
  "/privacy": "December 9, 2026",
  "/terms": "July 24, 2026",
  "/dmca": "July 24, 2026",
  "/editorial-policy": "December 9, 2026",
  "/contact": "December 6, 2026",
  "/traffic-puzzle-games": "December 9, 2026",
  "/how-we-verify-puzzle-levels": "December 9, 2026",
} as const;

export function isExactDateString(value?: string | null): value is string {
  if (!value) return false;
  const trimmed = value.trim();
  return EXACT_ENGLISH_DATE_RE.test(trimmed) || EXACT_ISO_DATE_RE.test(trimmed);
}

/**
 * Parses an exact day-level date string ("December 8, 2026" or "2026-12-08") at 12:00 UTC.
 * Month-only strings such as "October 2026" or invalid calendar dates return null so callers
 * never fabricate a specific day of the month.
 */
export function parseExactDate(value?: string | null): Date | null {
  if (!isExactDateString(value)) return null;
  const trimmed = value.trim();

  const isoMatch = EXACT_ISO_DATE_RE.exec(trimmed);
  if (isoMatch) {
    const year = Number(isoMatch[1]);
    const monthIndex = Number(isoMatch[2]) - 1;
    const day = Number(isoMatch[3]);
    const date = new Date(Date.UTC(year, monthIndex, day, 12, 0, 0));
    if (
      date.getUTCFullYear() !== year ||
      date.getUTCMonth() !== monthIndex ||
      date.getUTCDate() !== day
    ) {
      return null;
    }
    return date;
  }

  const engMatch = EXACT_ENGLISH_DATE_RE.exec(trimmed);
  if (!engMatch) return null;
  const day = Number(engMatch[2]);
  const year = Number(engMatch[3]);
  const parsed = new Date(`${trimmed} 12:00:00 UTC`);
  if (
    Number.isNaN(parsed.getTime()) ||
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCDate() !== day
  ) {
    return null;
  }
  return parsed;
}

/**
 * Checks whether a date string (either exact day or "Month YYYY") lies strictly in the future
 * relative to `referenceNow` (compared by end-of-day UTC).
 */
export function isFutureEditorialDate(
  value: string,
  referenceNow: Date = new Date(),
): boolean {
  const exact = parseExactDate(value);
  const endOfReferenceUtc = Date.UTC(
    referenceNow.getUTCFullYear(),
    referenceNow.getUTCMonth(),
    referenceNow.getUTCDate(),
    23,
    59,
    59,
    999,
  );

  if (exact) {
    return exact.getTime() > endOfReferenceUtc;
  }

  const monthOnlyMatch =
    /^(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{4})$/.exec(
      value.trim(),
    );
  if (monthOnlyMatch) {
    const firstOfMonth = new Date(`${monthOnlyMatch[1]} 1, ${monthOnlyMatch[2]} 00:00:00 UTC`);
    return firstOfMonth.getTime() > endOfReferenceUtc;
  }

  return true;
}

export function maxExactDate(dates: Iterable<string | undefined | null>): Date | undefined {
  let latest: Date | undefined;
  for (const raw of dates) {
    const parsed = parseExactDate(raw);
    if (!parsed) continue;
    if (!latest || parsed.getTime() > latest.getTime()) {
      latest = parsed;
    }
  }
  return latest;
}
