import {html, nothing} from 'lit';
import {styleMap} from 'lit/directives/style-map.js';
import type {WeekSpan} from '../schedule-builder/schedule';

/** The minutes of the day a timeline draws, `[start, end)`. */
export type TimelineWindow = [number, number];

function position(window: TimelineWindow, start: number, end: number) {
  const length = window[1] - window[0];
  const from = Math.max(start, window[0]);
  const to = Math.min(end, window[1]);

  return {left: `${((from - window[0]) / length) * 100}%`, width: `${((to - from) / length) * 100}%`};
}

/** Hour marks for the axis: every 1, 2, 3, 4 or 6 hours, whichever keeps it to nine labels or fewer. */
export function timelineTicks([start, end]: TimelineWindow): number[] {
  const hours = (end - start) / 60;
  const step = ([1, 2, 3, 4, 6].find(candidate => hours / candidate <= 8) ?? 6) * 60;
  const ticks: number[] = [];

  for (let minute = Math.ceil(start / step) * step; minute <= end; minute += step) {
    ticks.push(minute);
  }

  return ticks;
}

export function renderTimelineAxis(window: TimelineWindow, format: (minute: number) => string) {
  return html`
    <div class="timeline__axis" aria-hidden="true">
      ${timelineTicks(window).map(minute => html`
        <span class="timeline__tick" style=${styleMap({left: position(window, minute, minute).left})}>${format(minute)}</span>`)}
    </div>`;
}

/**
 * The inside of one day's track: grid lines, a bar per open span and a hatched overlay where an
 * exception takes hours away. Spans are minutes past that day's midnight.
 */
export function renderTimelineTrack(window: TimelineWindow, open: WeekSpan[], reduced: WeekSpan[], options: {
  selected?: number;
  now?: number | null;
  reducedLabel?: string;
  /** Labels each open bar with its start and end. */
  format?: (minute: number) => string;
} = {}) {
  const inWindow = ([start, end]: WeekSpan) => end > window[0] && start < window[1];
  const now = options.now ?? null;
  const label = ([start, end]: WeekSpan) => options.format ? `${options.format(start)} – ${options.format(end)}` : '';

  return html`
    ${timelineTicks(window).map(minute => html`
      <span class="timeline__grid" style=${styleMap({left: position(window, minute, minute).left})}></span>`)}
    ${open.map((span, index) => inWindow(span)
      ? html`<span class=${index === options.selected ? 'timeline__bar timeline__bar--selected' : 'timeline__bar'}
                   title=${label(span) || nothing}
                   style=${styleMap(position(window, span[0], span[1]))}>${label(span)
                     ? html`<span class="timeline__bar-label">${label(span)}</span>`
                     : nothing}</span>`
      : nothing)}
    ${reduced.filter(inWindow).map(span => html`
      <span class="timeline__bar timeline__bar--reduced"
            title=${options.reducedLabel || nothing}
            style=${styleMap(position(window, span[0], span[1]))}></span>`)}
    ${now !== null && now >= window[0] && now <= window[1]
      ? html`<span class="timeline__now" style=${styleMap({left: position(window, now, now).left})}></span>`
      : nothing}`;
}
