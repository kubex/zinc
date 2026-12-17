/** Pure calendar model shared by zn-calendar and its view modules. */
import {DAY_KEYS, MINUTES_IN_DAY, type ScheduleDay, timezoneOffset} from '../schedule-builder/schedule';

export type CalendarView = 'month' | 'week' | 'day';

export const CALENDAR_VIEWS: CalendarView[] = ['month', 'week', 'day'];

export interface CalendarEvent {
  id: string;
  title: string;
  /** `YYYY-MM-DDTHH:MM` in the value's timezone, an ISO time with an offset, or `YYYY-MM-DD` when all-day. */
  start: string;
  /** Exclusive: an all-day event on the 3rd ends on the 4th. */
  end: string;
  allDay?: boolean;
  /** A zinc colour name such as `primary` or `violet`, or any CSS colour. */
  color?: string;
  /** Can't be moved or resized, though it can still be selected. */
  readonly?: boolean;
}

export interface CalendarValue {
  timezone?: string;
  events: CalendarEvent[];
}

/** A date as whole days since 1970-01-01, so date maths is integer arithmetic that DST can't skew. */
export type DayNumber = number;

/** An event placed in the display timezone. `start`/`end` are wall-clock minutes since 1970-01-01. */
export interface PlacedEvent {
  event: CalendarEvent;
  index: number;
  start: number;
  end: number;
  allDay: boolean;
}

/** The part of a timed event that falls on one day, in minutes past that day's midnight. */
export interface DaySegment {
  placed: PlacedEvent;
  start: number;
  end: number;
}

const DAY_MS = 86400000;
const DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
const NAIVE = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::\d{2}(?:\.\d+)?)?$/;

export function toDay(value: string): DayNumber | null {
  const match = DATE.exec(value?.trim() ?? '');
  if (!match) return null;
  const time = Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return Number.isNaN(time) ? null : Math.floor(time / DAY_MS);
}

export function formatDay(day: DayNumber): string {
  return new Date(day * DAY_MS).toISOString().slice(0, 10);
}

/** A day as a UTC-midnight `Date`, for `Intl` formatting with `timeZone: 'UTC'`. */
export function dayDate(day: DayNumber): Date {
  return new Date(day * DAY_MS);
}

export function weekdayOf(day: DayNumber): ScheduleDay {
  // 1970-01-01 was a Thursday.
  return DAY_KEYS[(((day + 3) % 7) + 7) % 7];
}

export function startOfWeek(day: DayNumber, weekStart: ScheduleDay): DayNumber {
  const back = (DAY_KEYS.indexOf(weekdayOf(day)) - Math.max(DAY_KEYS.indexOf(weekStart), 0) + 7) % 7;
  return day - back;
}

export function startOfMonth(day: DayNumber): DayNumber {
  const date = dayDate(day);
  return Math.floor(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1) / DAY_MS);
}

export function addMonths(day: DayNumber, months: number): DayNumber {
  const date = dayDate(day);
  const target = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + months, 1));
  const lastDay = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  target.setUTCDate(Math.min(date.getUTCDate(), lastDay));
  return Math.floor(target.getTime() / DAY_MS);
}

/** The six full weeks a month view shows, starting on `weekStart`. */
export function monthGrid(day: DayNumber, weekStart: ScheduleDay): DayNumber[] {
  const first = startOfWeek(startOfMonth(day), weekStart);
  return Array.from({length: 42}, (_, index) => first + index);
}

/** The days a view covers. */
export function viewDays(view: CalendarView, day: DayNumber, weekStart: ScheduleDay): DayNumber[] {
  if (view === 'month') return monthGrid(day, weekStart);
  if (view === 'week') return Array.from({length: 7}, (_, index) => startOfWeek(day, weekStart) + index);
  return [day];
}

/** Minutes east of UTC; the viewer's own offset when `zone` is empty. */
export function zoneOffset(zone: string, epoch: number): number {
  return zone ? timezoneOffset(zone, new Date(epoch)) : -new Date(epoch).getTimezoneOffset();
}

/** Wall-clock minutes in `zone` → epoch ms. Resolved twice so a wall time across a DST change lands right. */
function wallToEpoch(wall: number, zone: string): number {
  const guess = wall * 60000 - zoneOffset(zone, wall * 60000) * 60000;
  return wall * 60000 - zoneOffset(zone, guess) * 60000;
}

function epochToWall(epoch: number, zone: string): number {
  return Math.round(epoch / 60000) + zoneOffset(zone, epoch);
}

/** The wall-clock minute it is now in `zone`. */
export function nowWall(zone: string, now: number = Date.now()): number {
  return epochToWall(now, zone);
}

/** Converts a wall-clock minute from one zone to another. */
export function convertWall(wall: number, from: string, to: string): number {
  return from === to ? wall : epochToWall(wallToEpoch(wall, from), to);
}

/** A `YYYY-MM-DDTHH:MM` wall time as minutes since 1970-01-01, or null. */
export function parseWall(value: string): number | null {
  const naive = NAIVE.exec(value?.trim() ?? '');
  if (!naive) return null;
  const day = toDay(`${naive[1]}-${naive[2]}-${naive[3]}`);
  return day === null ? null : day * MINUTES_IN_DAY + Number(naive[4]) * 60 + Number(naive[5]);
}

function readTime(value: string, zone: string): number | null {
  if (NAIVE.test(value.trim())) return parseWall(value);

  const epoch = Date.parse(value);
  return Number.isNaN(epoch) ? null : epochToWall(epoch, zone);
}

export function formatWall(wall: number): string {
  const day = Math.floor(wall / MINUTES_IN_DAY);
  const minute = wall - day * MINUTES_IN_DAY;
  return `${formatDay(day)}T${String(Math.floor(minute / 60)).padStart(2, '0')}:${String(minute % 60).padStart(2, '0')}`;
}

/** Places every readable event in the display zone. `source` is the zone naive times are written in. */
export function placeEvents(events: CalendarEvent[], source: string, display: string): PlacedEvent[] {
  const placed: PlacedEvent[] = [];

  events.forEach((event, index) => {
    const allDay = Boolean(event.allDay) || (DATE.test(event.start.trim()) && DATE.test(event.end.trim()));

    if (allDay) {
      const start = toDay(event.start.slice(0, 10));
      const end = toDay(event.end.slice(0, 10));
      if (start === null || end === null) return;
      placed.push({
        event,
        index,
        allDay,
        start: start * MINUTES_IN_DAY,
        end: Math.max(end, start + 1) * MINUTES_IN_DAY
      });
      return;
    }

    const start = readTime(event.start, source);
    const end = readTime(event.end, source);
    if (start === null || end === null || end <= start) return;
    placed.push({
      event,
      index,
      allDay,
      start: convertWall(start, source, display),
      end: convertWall(end, source, display)
    });
  });

  return placed.sort((a, b) => a.start - b.start || b.end - a.end);
}

/** Whether an event is drawn as a bar across its days: all-day ones, and timed ones a day or longer. */
export function onBar(event: Pick<PlacedEvent, 'start' | 'end' | 'allDay'>): boolean {
  return event.allDay || event.end - event.start >= MINUTES_IN_DAY;
}

/** Events touching `day`: all-day ones whole, timed ones cut to that day. */
export function eventsOnDay(placed: PlacedEvent[], day: DayNumber): { allDay: PlacedEvent[]; timed: DaySegment[] } {
  const from = day * MINUTES_IN_DAY;
  const to = from + MINUTES_IN_DAY;
  const touching = placed.filter(event => event.end > from && event.start < to);

  return {
    allDay: touching.filter(onBar),
    timed: touching.filter(event => !onBar(event))
      .map(event => ({placed: event, start: Math.max(event.start, from) - from, end: Math.min(event.end, to) - from}))
  };
}

/** An event on a bar (see `onBar`) drawn across the days it covers in a run of days, such as a week. */
export interface DayBar {
  placed: PlacedEvent;
  /** The first day's position in the run, and how many days the bar covers. */
  column: number;
  span: number;
  /** The row it keeps on every day it covers. */
  slot: number;
  /** Whether it carries on before or after the run. */
  before: boolean;
  after: boolean;
}

/**
 * Lays bar events out across consecutive `days`, each in the first row free on all of
 * its days, so a bar never breaks between days.
 */
export function layoutDayBars(placed: PlacedEvent[], days: DayNumber[]): DayBar[] {
  if (!days.length) return [];
  const first = days[0];
  const last = days[days.length - 1];
  const rowEnds: number[] = [];

  return placed
    .filter(onBar)
    .map(event => {
      const from = Math.floor(event.start / MINUTES_IN_DAY);
      const to = Math.ceil(event.end / MINUTES_IN_DAY) - 1;
      return {
        placed: event,
        column: Math.max(from, first) - first,
        end: Math.min(to, last) - first,
        before: from < first,
        after: to > last
      };
    })
    .filter(({column, end}) => end >= column && end >= 0 && column < days.length)
    .sort((a, b) => a.column - b.column || b.end - a.end)
    .map(({placed: event, column, end, before, after}) => {
      let slot = rowEnds.findIndex(rowEnd => rowEnd < column);
      if (slot === -1) slot = rowEnds.push(0) - 1;
      rowEnds[slot] = end;
      return {placed: event, column, span: end - column + 1, slot, before, after};
    });
}

/**
 * Where a range not yet saved goes as a bar across `days`: over the days it touches, in the first row
 * that `taken` leaves free on all of them. Null when it misses the days.
 */
export function freeBar(range: { start: number; end: number }, days: DayNumber[], taken: Pick<DayBar, 'column' | 'span' | 'slot'>[]) {
  const first = days[0];
  const last = days[days.length - 1];
  const from = Math.floor(range.start / MINUTES_IN_DAY);
  const to = Math.ceil(range.end / MINUTES_IN_DAY) - 1;
  if (!days.length || to < first || from > last) return null;

  const column = Math.max(from, first) - first;
  const span = Math.min(to, last) - first - column + 1;
  let slot = 0;
  while (taken.some(bar => bar.slot === slot && bar.column < column + span && bar.column + bar.span > column)) slot++;
  return {column, span, slot, before: from < first, after: to > last};
}

interface LaneEntry<T> {
  item: T;
  lane: number;
  lanes: number;
  cluster: number;
}

export interface ColumnEntry<T> {
  item: T;
  /** Fractions of the column's width. */
  left: number;
  width: number;
}

/** The items of one overlapping cluster that didn't fit, from the earliest start among them. */
export interface ColumnMore<T> {
  items: T[];
  start: number;
}

/**
 * Lays overlapping items out side by side in equal lanes, each widening into the lanes to its right
 * that are free for its whole time, so nothing is covered. Lanes past `maxLanes` fold into a `more`
 * entry per overlapping cluster, and the lanes kept share the whole width.
 */
export function layoutColumns<T extends { start: number; end: number }>(items: T[], maxLanes: number) {
  const laid = layoutLanes(items);
  const max = Math.max(1, maxLanes);
  const shown: ColumnEntry<T>[] = [];
  const more = new Map<number, ColumnMore<T>>();

  laid.forEach(entry => {
    const {item, lane, lanes, cluster} = entry;
    const visible = Math.min(lanes, max);
    const share = 1 / visible;

    if (lane >= visible) {
      const fold = more.get(cluster) ?? {items: [], start: item.start};
      fold.items.push(item);
      fold.start = Math.min(fold.start, item.start);
      more.set(cluster, fold);
      return;
    }

    const stop = Math.min(visible, ...laid
      .filter(other =>
        other.cluster === cluster && other.lane > lane && other.lane < visible &&
        other.item.start < item.end && other.item.end > item.start)
      .map(other => other.lane));
    shown.push({item, left: lane * share, width: (stop - lane) * share});
  });

  return {shown, more: [...more.values()]};
}

/**
 * Packs overlapping items side by side: each gets the first free lane, and every item in an
 * overlapping cluster shares that cluster's lane count so their widths match.
 */
export function layoutLanes<T extends { start: number; end: number }>(items: T[]): LaneEntry<T>[] {
  const sorted = [...items].sort((a, b) => a.start - b.start || b.end - a.end);
  const result: LaneEntry<T>[] = [];
  let cluster: LaneEntry<T>[] = [];
  let clusters = 0;
  let laneEnds: number[] = [];
  let clusterEnd = -Infinity;

  const close = () => cluster.forEach(entry => (entry.lanes = laneEnds.length));

  sorted.forEach(item => {
    if (item.start >= clusterEnd) {
      close();
      clusters++;
      cluster = [];
      laneEnds = [];
    }

    let lane = laneEnds.findIndex(end => end <= item.start);
    if (lane === -1) lane = laneEnds.push(0) - 1;
    laneEnds[lane] = item.end;
    clusterEnd = Math.max(clusterEnd, item.end);

    const entry = {item, lane, lanes: 1, cluster: clusters};
    cluster.push(entry);
    result.push(entry);
  });

  close();
  return result;
}

/** The events with one swapped for its drag preview. */
export function withPreview(events: PlacedEvent[], preview: {
  start: number;
  end: number;
  index: number | null;
} | null): PlacedEvent[] {
  if (preview?.index === null || preview?.index === undefined) return events;
  return events.map(entry => entry.index === preview.index ? {
    ...entry,
    start: preview.start,
    end: preview.end
  } : entry);
}

export function snap(minute: number, step: number): number {
  return step > 0 ? Math.round(minute / step) * step : minute;
}

function coerceEvent(input: unknown, index: number): CalendarEvent | null {
  if (!input || typeof input !== 'object') return null;
  const raw = input as Record<string, unknown>;
  if (typeof raw.start !== 'string' || typeof raw.end !== 'string') return null;

  return {
    ...raw,
    id: raw.id === undefined || raw.id === null || raw.id === '' ? `event-${index}` : String(raw.id),
    title: typeof raw.title === 'string' ? raw.title : '',
    start: raw.start,
    end: raw.end
  };
}

/** Accepts a JSON string, a `CalendarValue` or a bare array of events. Returns null when unreadable. */
export function parseCalendar(input: unknown): CalendarValue | null {
  let data = input;

  if (typeof data === 'string') {
    if (!data.trim()) return {events: []};
    try {
      data = JSON.parse(data);
    } catch {
      return null;
    }
  }

  const list = Array.isArray(data) ? data : (data as CalendarValue | null)?.events;
  if (!Array.isArray(list)) return null;

  const timezone = !Array.isArray(data) && typeof (data as CalendarValue).timezone === 'string'
    ? (data as CalendarValue).timezone
    : undefined;

  return {
    ...(timezone ? {timezone} : {}),
    events: list.map(coerceEvent).filter((event): event is CalendarEvent => event !== null)
  };
}
