import {dayDate, type PlacedEvent} from '../calendar';
import {MINUTES_IN_DAY} from '../../schedule-builder/schedule';
import type {Point} from '../../../internal/drag';

/**
 * What a view module reports to zn-calendar. Times are wall-clock minutes in the display zone, and
 * `anchor` is where the calendar's event popup points.
 */
export interface CalendarModuleEvents {
  'calendar-select': { index: number; anchor: DOMRect };
  'calendar-delete': { index: number };
  'calendar-open-day': { day: number };
  /** `click` is set for a plain click rather than a drag. */
  'calendar-create': { start: number; end: number; allDay: boolean; anchor: DOMRect; click: boolean };
  'calendar-update': { index: number; start: number; end: number; allDay: boolean };
}

export function fire<K extends keyof CalendarModuleEvents>(target: HTMLElement, name: K, detail: CalendarModuleEvents[K]) {
  target.dispatchEvent(new CustomEvent(name, {detail}));
}

/** Fires `calendar-select` anchored to the clicked event. */
export function selectOnClick(target: HTMLElement, index: number) {
  return (event: Event) => fire(target, 'calendar-select', {
    index,
    anchor: (event.currentTarget as HTMLElement).getBoundingClientRect()
  });
}

/** A point on screen as a rect for the popup to point at. */
export function pointRect({x, y}: Point): DOMRect {
  return new DOMRect(x, y, 0, 0);
}

/** Where a pointer or mouse event happened. */
export function pointOf(event: MouseEvent): Point {
  return {x: event.clientX, y: event.clientY};
}

/** Delete or Backspace on an editable event asks the calendar to remove it. */
export function deleteKey(target: HTMLElement, editable: boolean, index: number, readonly?: boolean) {
  return (event: KeyboardEvent) => {
    if (!editable || readonly || (event.key !== 'Delete' && event.key !== 'Backspace')) return;
    event.preventDefault();
    fire(target, 'calendar-delete', {index});
  };
}

/** The event's colour: a zinc colour name such as `violet`, any CSS colour, or the calendar's default. */
export function eventColor(color?: string) {
  if (!color) return {'--event-color': 'var(--calendar-event-color, rgb(var(--zn-primary)))'};
  return {'--event-color': /^[a-z]+$/i.test(color) ? `var(--zn-color-${color.toLowerCase()}-500, ${color})` : color};
}

/** A timed bar's start and end with their weekdays, such as `Tue 10:00 → Thu 13:45`. */
export function barTime(placed: Pick<PlacedEvent, 'start' | 'end'>, format: (minute: number) => string, lang: string) {
  const weekday = new Intl.DateTimeFormat(lang, {weekday: 'short', timeZone: 'UTC'});
  const at = (minute: number) => `${weekday.format(dayDate(Math.floor(minute / MINUTES_IN_DAY)))} ${format(minute % MINUTES_IN_DAY)}`;
  return `${at(placed.start)} → ${at(placed.end)}`;
}

/** An event's own times of day, as `22:00 – 02:00` on every day an overnight event touches. */
export function clockRange(start: number, end: number, format: (minute: number) => string) {
  return `${format(start % MINUTES_IN_DAY)} – ${format(end % MINUTES_IN_DAY)}`;
}

/** A day as people say it, such as `Thursday 17 December`. */
export function dayLabel(day: number, lang: string) {
  return new Intl.DateTimeFormat(lang, {weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC'}).format(dayDate(day));
}

/** An event's accessible name: its title, days and times. */
export function eventLabel(placed: Pick<PlacedEvent, 'start' | 'end' | 'allDay' | 'event'>, format: (minute: number) => string, lang: string) {
  const first = Math.floor(placed.start / MINUTES_IN_DAY);
  if (placed.allDay) {
    const last = Math.max(first, Math.ceil(placed.end / MINUTES_IN_DAY) - 1);
    return `${placed.event.title}, ${dayLabel(first, lang)}${last > first ? ` – ${dayLabel(last, lang)}` : ''}`;
  }
  const last = Math.floor((placed.end - 1) / MINUTES_IN_DAY);
  const time = (minute: number) => format(minute % MINUTES_IN_DAY);
  return last === first
    ? `${placed.event.title}, ${dayLabel(first, lang)}, ${time(placed.start)} – ${time(placed.end)}`
    : `${placed.event.title}, ${dayLabel(first, lang)} ${time(placed.start)} – ${dayLabel(last, lang)} ${time(placed.end)}`;
}

const EVENTS = 'button[data-index]';
const DIRECTIONS: Record<string, [number, number]> = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]};

/**
 * Arrow keys move focus to the nearest event that way on screen. Events share one tab stop: the selected
 * one, else the last focused, else the first.
 */
export class EventFocus {
  private _last: string | null = null;
  private readonly root: () => ShadowRoot | null;

  constructor(root: () => ShadowRoot | null) {
    this.root = root;
  }

  handleFocusIn = (event: FocusEvent) => {
    const target = event.composedPath()[0] as HTMLElement;
    if (target.matches?.(EVENTS)) this._last = target.dataset.index!;
  };

  handleKeyDown = (event: KeyboardEvent) => {
    const from = event.composedPath()[0] as HTMLElement;
    const direction = DIRECTIONS[event.key];
    if (!direction || !from.matches?.(EVENTS)) return;
    event.preventDefault();

    const [dx, dy] = direction;
    const centre = (rect: DOMRect) => [rect.left + rect.width / 2, rect.top + rect.height / 2];
    const [x, y] = centre(from.getBoundingClientRect());
    let best: HTMLElement | null = null;
    let bestScore = Infinity;
    for (const candidate of this._events()) {
      if (candidate.dataset.index === from.dataset.index) continue;
      const [cx, cy] = centre(candidate.getBoundingClientRect());
      const along = (cx - x) * dx + (cy - y) * dy;
      if (along <= 1) continue;
      // Straying sideways costs more than distance ahead, so Down stays in the day before it jumps a column.
      const score = along + 3 * Math.abs((cx - x) * dy + (cy - y) * dx);
      if (score < bestScore) [best, bestScore] = [candidate, score];
    }
    best?.focus();
  };

  /** Gives one event the tab stop. Call after every render. */
  sync(selected: number | null) {
    const events = this._events();
    const pick = (index: string | null) => (index === null ? undefined : events.find(element => element.dataset.index === index));
    const stop = pick(selected === null ? null : String(selected)) ?? pick(this._last) ?? events[0];
    for (const element of events) element.tabIndex = element === stop ? 0 : -1;
  }

  private _events() {
    return [...(this.root()?.querySelectorAll<HTMLElement>(EVENTS) ?? [])];
  }
}
