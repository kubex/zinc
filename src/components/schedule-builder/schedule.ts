/** Pure schedule model shared by the schedule builder and timeline. */

/** The seven weekday keys used throughout the schedule. */
export type ScheduleDay = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

/** A single opening period within a day. Times are `HH:MM` in the schedule's own timezone. */
export interface ScheduleRange {
  start: string;
  end: string;
}

/**
 * A dated deviation from the weekly pattern. Exceptions are never edited by the builder, they only
 * annotate it — the surrounding application owns them.
 */
export interface ScheduleException {
  id?: string;
  /** Human readable name, e.g. `Christmas Eve — early close`. */
  label?: string;
  /** A single calendar date (`YYYY-MM-DD`). */
  date?: string;
  /** Inclusive start of a multi-day exception (`YYYY-MM-DD`). */
  from?: string;
  /** Inclusive end of a multi-day exception (`YYYY-MM-DD`). */
  to?: string;
  /** Weekdays the exception applies to. Defaults to every weekday inside the date window. */
  days?: ScheduleDay[];
  /** When true the affected days close outright and `ranges` is ignored. */
  closed?: boolean;
  /** Replacement opening hours for the affected days. */
  ranges?: ScheduleRange[];
}

export type ScheduleDayMap = Record<ScheduleDay, ScheduleRange[]>;

/** The shape serialised into the form value. */
export interface ScheduleValue {
  timezone?: string;
  days: ScheduleDayMap;
  exceptions: ScheduleException[];
}

export const DAY_KEYS: ScheduleDay[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

export const DAY_LABELS: Record<ScheduleDay, { short: string; long: string }> = {
  mon: {short: 'Mon', long: 'Monday'},
  tue: {short: 'Tue', long: 'Tuesday'},
  wed: {short: 'Wed', long: 'Wednesday'},
  thu: {short: 'Thu', long: 'Thursday'},
  fri: {short: 'Fri', long: 'Friday'},
  sat: {short: 'Sat', long: 'Saturday'},
  sun: {short: 'Sun', long: 'Sunday'}
};

export const MINUTES_IN_DAY = 24 * 60;

export function emptyDays(): ScheduleDayMap {
  return {mon: [], tue: [], wed: [], thu: [], fri: [], sat: [], sun: []};
}

/** Parses `HH:MM`, `H:MM` or `HH:MM:SS` into minutes past midnight. `24:00` is accepted as end of day. */
export function parseTime(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return Math.min(Math.max(Math.round(value), 0), MINUTES_IN_DAY);
  }

  if (typeof value !== 'string') return null;

  const match = /^(\d{1,2}):(\d{2})(?::\d{2})?$/.exec(value.trim());
  if (!match) return null;

  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 24 || minutes > 59) return null;

  const total = hours * 60 + minutes;
  return total > MINUTES_IN_DAY ? null : total;
}

export function formatHours(minutes: number): string {
  return String(Number((minutes / 60).toFixed(2)));
}

/** A length of time as hours and minutes, such as `7h 30m` or `4h`. */
export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = Math.round(minutes % 60);
  return [hours ? `${hours}h` : '', mins ? `${mins}m` : ''].filter(Boolean).join(' ') || '0m';
}

export function formatMinutes(minutes: number): string {
  const clamped = Math.min(Math.max(Math.round(minutes), 0), MINUTES_IN_DAY);
  const hours = Math.floor(clamped / 60);
  const mins = clamped % 60;
  return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
}

/** Minutes past midnight as a clock time: `09:30` in 24 hour, `9:30am` (or `9am` on the hour) in 12. End of day reads as `23:59`. */
export function formatClock(minutes: number, format: '12' | '24'): string {
  minutes = Math.min(minutes, MINUTES_IN_DAY - 1);
  if (format === '24') return formatMinutes(minutes);

  const hours = Math.floor(minutes / 60) % 24;
  const mins = minutes % 60;
  const suffix = hours < 12 ? 'am' : 'pm';
  const display = hours % 12 === 0 ? 12 : hours % 12;

  return mins === 0 ? `${display}${suffix}` : `${display}:${String(mins).padStart(2, '0')}${suffix}`;
}

/** Sorts, drops zero-length/invalid periods and merges overlapping or touching ones. */
export function normaliseRanges(ranges: ScheduleRange[]): ScheduleRange[] {
  const spans: [number, number][] = [];

  ranges.forEach(range => {
    const start = parseTime(range?.start);
    const end = parseTime(range?.end);
    if (start === null || end === null || end <= start) return;
    spans.push([start, end]);
  });

  spans.sort((a, b) => a[0] - b[0]);

  const merged: [number, number][] = [];
  spans.forEach(span => {
    const last = merged[merged.length - 1];
    if (last && span[0] <= last[1]) {
      last[1] = Math.max(last[1], span[1]);
      return;
    }
    merged.push([span[0], span[1]]);
  });

  return merged.map(([start, end]) => ({start: formatMinutes(start), end: formatMinutes(end)}));
}

/** Accepts `{start, end}` objects as well as the `"08:00-18:00"` shorthand. */
export function coerceRanges(input: unknown): ScheduleRange[] {
  if (!Array.isArray(input)) return [];

  const ranges: ScheduleRange[] = [];
  input.forEach(entry => {
    if (typeof entry === 'string') {
      const [start, end] = entry.split(/\s*[-–—]\s*/);
      if (start && end) ranges.push({start, end});
      return;
    }

    if (entry && typeof entry === 'object') {
      const range = entry as Partial<ScheduleRange>;
      if (range.start && range.end) ranges.push({start: String(range.start), end: String(range.end)});
    }
  });

  return normaliseRanges(ranges);
}

export function unionSpan(ranges: ScheduleRange[], start: number, end: number): ScheduleRange[] {
  return normaliseRanges([...ranges, {start: formatMinutes(start), end: formatMinutes(end)}]);
}

export function subtractSpan(ranges: ScheduleRange[], start: number, end: number): ScheduleRange[] {
  const remaining: ScheduleRange[] = [];

  ranges.forEach(range => {
    const rangeStart = parseTime(range.start);
    const rangeEnd = parseTime(range.end);
    if (rangeStart === null || rangeEnd === null) return;

    if (rangeEnd <= start || rangeStart >= end) {
      remaining.push(range);
      return;
    }

    if (rangeStart < start) remaining.push({start: formatMinutes(rangeStart), end: formatMinutes(start)});
    if (rangeEnd > end) remaining.push({start: formatMinutes(end), end: formatMinutes(rangeEnd)});
  });

  return normaliseRanges(remaining);
}

export function totalMinutes(ranges: ScheduleRange[]): number {
  return ranges.reduce((total, range) => {
    const start = parseTime(range.start);
    const end = parseTime(range.end);
    return start === null || end === null ? total : total + (end - start);
  }, 0);
}

export function parseDate(value: string | undefined): Date | null {
  if (!value) return null;

  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value.trim());
  if (!match) return null;

  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return Number.isNaN(date.getTime()) ? null : date;
}

export function exceptionStart(exception: ScheduleException): Date | null {
  return parseDate(exception.date ?? exception.from);
}

export function exceptionEnd(exception: ScheduleException): Date | null {
  return parseDate(exception.to ?? exception.date ?? exception.from);
}

/**
 * The weekdays an exception changes. The builder edits a repeating weekly pattern, so only
 * exceptions that describe a change to that pattern are drawn against it: ones that name their
 * `days`, and ones whose date window is at least a full week. A one-off date is a single occurrence,
 * not a pattern, so it rides along in the value but is never painted onto the week.
 */
export function exceptionWeekdays(exception: ScheduleException): ScheduleDay[] {
  if (exception.days?.length) {
    return exception.days.filter(day => DAY_KEYS.includes(day));
  }

  const start = exceptionStart(exception);
  const end = exceptionEnd(exception);
  if (!start || !end) return [];

  // Compared as UTC midnights so daylight saving shifts can't skew the day count.
  const startDay = Date.UTC(start.getFullYear(), start.getMonth(), start.getDate());
  const endDay = Date.UTC(end.getFullYear(), end.getMonth(), end.getDate());
  const span = Math.round((endDay - startDay) / 86400000);

  return span >= DAY_KEYS.length - 1 ? [...DAY_KEYS] : [];
}

/**
 * The hours an exception leaves open. `null` means the exception carries no hours of its own and is
 * purely informational, so the weekly pattern stands.
 */
export function exceptionRanges(exception: ScheduleException): ScheduleRange[] | null {
  if (exception.closed) return [];
  if (!exception.ranges) return null;
  return coerceRanges(exception.ranges);
}

/**
 * A half-open `[start, end)` span of week minutes, where 0 is Monday 00:00 and 10080 is the end of
 * Sunday. Timezone conversion is a rotation of the whole week, so spans — not per-day ranges — are
 * the representation everything is converted in.
 */
export type WeekSpan = [number, number];

export const WEEK_MINUTES = 7 * MINUTES_IN_DAY;

export function normaliseSpans(spans: WeekSpan[]): WeekSpan[] {
  const sorted = spans.filter(([start, end]) => end > start).sort((a, b) => a[0] - b[0]);
  const merged: WeekSpan[] = [];

  sorted.forEach(span => {
    const last = merged[merged.length - 1];
    if (last && span[0] <= last[1]) {
      last[1] = Math.max(last[1], span[1]);
      return;
    }
    merged.push([span[0], span[1]]);
  });

  return merged;
}

export function daysToSpans(days: ScheduleDayMap): WeekSpan[] {
  const spans: WeekSpan[] = [];

  DAY_KEYS.forEach((day, index) => {
    const offset = index * MINUTES_IN_DAY;

    days[day].forEach(range => {
      const start = parseTime(range.start);
      const end = parseTime(range.end);
      if (start === null || end === null || end <= start) return;
      spans.push([offset + start, offset + end]);
    });
  });

  return normaliseSpans(spans);
}

export function spansToDays(spans: WeekSpan[]): ScheduleDayMap {
  const days = emptyDays();

  normaliseSpans(spans).forEach(([start, end]) => {
    let cursor = start;

    // A span can straddle midnight, so slice it at every day boundary it crosses.
    while (cursor < end) {
      const index = Math.min(Math.floor(cursor / MINUTES_IN_DAY), DAY_KEYS.length - 1);
      const offset = index * MINUTES_IN_DAY;
      const sliceEnd = Math.min(end, offset + MINUTES_IN_DAY);

      days[DAY_KEYS[index]].push({
        start: formatMinutes(cursor - offset),
        end: formatMinutes(sliceEnd - offset)
      });

      cursor = sliceEnd;
    }
  });

  DAY_KEYS.forEach(day => {
    days[day] = normaliseRanges(days[day]);
  });

  return days;
}

/** Rotates spans around the week, splitting any that wrap past Sunday midnight. */
export function shiftSpans(spans: WeekSpan[], delta: number): WeekSpan[] {
  if (!delta) return spans.map(span => [span[0], span[1]] as WeekSpan);

  const shifted: WeekSpan[] = [];

  spans.forEach(([start, end]) => {
    const length = Math.min(end - start, WEEK_MINUTES);
    const from = (((start + delta) % WEEK_MINUTES) + WEEK_MINUTES) % WEEK_MINUTES;
    const to = from + length;

    if (to <= WEEK_MINUTES) {
      shifted.push([from, to]);
      return;
    }

    shifted.push([from, WEEK_MINUTES]);
    shifted.push([0, to - WEEK_MINUTES]);
  });

  return normaliseSpans(shifted);
}

export function shiftDays(days: ScheduleDayMap, delta: number): ScheduleDayMap {
  return delta ? spansToDays(shiftSpans(daysToSpans(days), delta)) : days;
}

export function subtractSpans(spans: WeekSpan[], remove: WeekSpan[]): WeekSpan[] {
  let remaining = normaliseSpans(spans);

  normaliseSpans(remove).forEach(([start, end]) => {
    const next: WeekSpan[] = [];

    remaining.forEach(([spanStart, spanEnd]) => {
      if (spanEnd <= start || spanStart >= end) {
        next.push([spanStart, spanEnd]);
        return;
      }

      if (spanStart < start) next.push([spanStart, start]);
      if (spanEnd > end) next.push([end, spanEnd]);
    });

    remaining = next;
  });

  return remaining;
}

export function spansCover(spans: WeekSpan[], minute: number): boolean {
  return spans.some(([start, end]) => minute >= start && minute < end);
}

/**
 * The offset of a timezone from UTC in minutes at a given moment, positive east of Greenwich.
 * Returns 0 for an empty or unrecognised zone so a typo degrades to "no conversion".
 */
export function timezoneOffset(timeZone: string, reference: Date): number {
  if (!timeZone) return 0;

  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hour12: false,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    }).formatToParts(reference);

    const read = (type: Intl.DateTimeFormatPartTypes) => Number(parts.find(part => part.type === type)?.value);

    // `hour12: false` reports midnight as hour 24 in some engines.
    const hour = read('hour') % 24;
    const asUtc = Date.UTC(read('year'), read('month') - 1, read('day'), hour, read('minute'), read('second'));

    return Math.round((asUtc - reference.getTime()) / 60000);
  } catch {
    return 0;
  }
}

export function formatOffset(minutes: number): string {
  const sign = minutes < 0 ? '-' : '+';
  const absolute = Math.abs(minutes);
  return `UTC${sign}${String(Math.floor(absolute / 60)).padStart(2, '0')}:${String(absolute % 60).padStart(2, '0')}`;
}

/** A zone offered by the picker, optionally under a friendlier name than its IANA one. */
export interface TimezoneOption {
  zone: string;
  label?: string;
}

/** `Europe/London (UTC+01:00)`, or just `UTC` for the zone that needs no explaining. */
export function formatZone(option: TimezoneOption, reference: Date): string {
  if (!option.label && option.zone === 'UTC') return 'UTC';
  const name = option.label ?? option.zone.replace(/_/g, ' ');
  return `${name} (${formatOffset(timezoneOffset(option.zone, reference))})`;
}

export function localTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
}

/** Reads a JSON string, a full `ScheduleValue` or a bare day map; `null` when the JSON doesn't parse. */
export function parseSchedule(input: unknown): ScheduleValue | null {
  let parsed: unknown = input;

  if (typeof input === 'string') {
    const trimmed = input.trim();
    if (!trimmed) return {days: emptyDays(), exceptions: []};

    try {
      parsed = JSON.parse(trimmed);
    } catch {
      return null;
    }
  }

  if (!parsed || typeof parsed !== 'object') return {days: emptyDays(), exceptions: []};

  const source = parsed as Partial<ScheduleValue> & Partial<ScheduleDayMap>;
  const daySource = (source.days ?? source) as Partial<Record<ScheduleDay, unknown>>;
  const days = emptyDays();

  DAY_KEYS.forEach(day => {
    days[day] = coerceRanges(daySource?.[day]);
  });

  return {
    ...(typeof source.timezone === 'string' && source.timezone ? {timezone: source.timezone} : {}),
    days,
    exceptions: Array.isArray(source.exceptions) ? source.exceptions : []
  };
}

/** The week spans the exceptions take away from the weekly pattern, in the schedule's own timezone. */
export function exceptionReductions(exceptions: ScheduleException[]): WeekSpan[] {
  const spans: WeekSpan[] = [];

  exceptions.forEach(exception => {
    const ranges = exceptionRanges(exception);
    if (ranges === null) return;

    exceptionWeekdays(exception).forEach(day => {
      const offset = DAY_KEYS.indexOf(day) * MINUTES_IN_DAY;

      // Whatever the exception doesn't leave open on that weekday is taken away.
      spans.push(...subtractSpans([[offset, offset + MINUTES_IN_DAY]], ranges.reduce<WeekSpan[]>((open, range) => {
        const start = parseTime(range.start);
        const end = parseTime(range.end);
        if (start !== null && end !== null) open.push([offset + start, offset + end]);
        return open;
      }, [])));
    });
  });

  return normaliseSpans(spans);
}

/** The parts of `spans` that fall on one weekday, as minutes past that day's midnight. */
export function daySpans(spans: WeekSpan[], day: ScheduleDay): WeekSpan[] {
  const offset = DAY_KEYS.indexOf(day) * MINUTES_IN_DAY;

  return spans
    .filter(([start, end]) => end > offset && start < offset + MINUTES_IN_DAY)
    .map(([start, end]) => [Math.max(start, offset) - offset, Math.min(end, offset + MINUTES_IN_DAY) - offset]);
}

/** The weekday and minute it is now in a timezone; the viewer's own when `timeZone` is empty. */
export function nowInZone(timeZone: string, now: Date = new Date()): { day: ScheduleDay; minute: number } {
  const offset = timeZone ? timezoneOffset(timeZone, now) : -now.getTimezoneOffset();
  const local = new Date(now.getTime() + offset * 60000);

  return {
    day: DAY_KEYS[(local.getUTCDay() + 6) % 7],
    minute: local.getUTCHours() * 60 + local.getUTCMinutes()
  };
}
