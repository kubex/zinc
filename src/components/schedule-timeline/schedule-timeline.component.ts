import {type CSSResultGroup, html, unsafeCSS} from 'lit';
import {
  DAY_KEYS,
  DAY_LABELS,
  daySpans,
  daysToSpans,
  emptyDays,
  exceptionReductions,
  formatMinutes,
  localTimezone,
  nowInZone,
  parseSchedule,
  shiftSpans,
  subtractSpans,
  timezoneOffset
} from '../schedule-builder/schedule';
import {property} from 'lit/decorators.js';
import {renderTimelineAxis, renderTimelineTrack, type TimelineWindow} from './timeline';
import {styleMap} from 'lit/directives/style-map.js';
import {watch} from '../../internal/watch';
import ZincElement from '../../internal/zinc-element';
import type {ScheduleDay, ScheduleValue, WeekSpan} from '../schedule-builder/schedule';

import styles from './schedule-timeline.scss';
import timelineStyles from './timeline.scss';

/**
 * @summary Shows a weekly schedule read-only, as one horizontal bar of open hours per day.
 * @documentation https://zinc.style/components/schedule-timeline
 * @status experimental
 * @since 1.0
 *
 * @csspart base - The component's base wrapper.
 *
 * @cssproperty --open-color - The fill used for open hours.
 * @cssproperty --reduced-color - The fill used for hours an exception removes.
 */
export default class ZnScheduleTimeline extends ZincElement {
  static styles: CSSResultGroup = [unsafeCSS(timelineStyles), unsafeCSS(styles)];

  /** The schedule as JSON, in the same shape `zn-schedule-builder` posts. */
  @property() value: string = '';

  /** The first hour drawn. */
  @property({attribute: 'start-hour', type: Number}) startHour: number = 6;

  /** The last hour drawn. */
  @property({attribute: 'end-hour', type: Number}) endHour: number = 22;

  /** The weekday the week starts on. */
  @property({attribute: 'week-start'}) weekStart: ScheduleDay = 'mon';

  /** Shows a single day instead of the week: a weekday key, or `today` in the display timezone. */
  @property() day: ScheduleDay | 'today' | '' = '';

  /** Displays times as 12 or 24 hour. */
  @property({attribute: 'time-format'}) timeFormat: '12' | '24' = '24';

  /**
   * The IANA timezone the hours are shown in, or `auto` for the viewer's own. Defaults to the
   * schedule's own timezone.
   */
  @property({attribute: 'display-timezone'}) displayTimezone: string = '';

  /** The word shown against days with no hours. */
  @property({attribute: 'closed-label'}) closedLabel: string = 'Closed';

  /** Marks the current time on today's row. */
  @property({attribute: 'show-now', type: Boolean}) showNow: boolean = false;

  /** Hides the ranges written out beside each bar. */
  @property({attribute: 'hide-summary', type: Boolean}) hideSummary: boolean = false;

  private _schedule: ScheduleValue = {days: emptyDays(), exceptions: []};
  private _clock: ReturnType<typeof setInterval> | undefined;

  /** The schedule as a plain object. Assigning to it replaces the value. */
  get schedule(): ScheduleValue {
    return this._schedule;
  }

  set schedule(schedule: ScheduleValue) {
    this.value = JSON.stringify(schedule);
  }

  @watch('value')
  handleValueChange() {
    // A typo keeps the last good schedule on screen.
    this._schedule = parseSchedule(this.value) ?? this._schedule;
  }

  @watch('showNow')
  handleShowNowChange() {
    clearInterval(this._clock);
    this._clock = this.showNow && this.isConnected ? setInterval(() => this.requestUpdate(), 60000) : undefined;
  }

  connectedCallback() {
    super.connectedCallback();
    this.handleShowNowChange();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    clearInterval(this._clock);
  }

  private get _displayZone(): string {
    if (this.displayTimezone === 'auto') return localTimezone();
    return this.displayTimezone || this._schedule.timezone || '';
  }

  private get _window(): TimelineWindow {
    const start = Math.min(Math.max(Math.round(this.startHour), 0), 23) * 60;
    const end = Math.min(Math.max(Math.round(this.endHour), 1), 24) * 60;
    return [start, end <= start ? Math.min(start + 60, 24 * 60) : end];
  }

  private _formatTime(minutes: number): string {
    if (this.timeFormat === '24') return formatMinutes(minutes);

    const hours = Math.floor(minutes / 60) % 24;
    const mins = minutes % 60;
    const suffix = hours < 12 ? 'am' : 'pm';
    const display = hours % 12 === 0 ? 12 : hours % 12;

    return mins === 0 ? `${display}${suffix}` : `${display}:${String(mins).padStart(2, '0')}${suffix}`;
  }

  render() {
    const zone = this._displayZone;
    const stored = this._schedule.timezone ?? '';
    const now = new Date();
    const delta = zone && stored && zone !== stored ? timezoneOffset(zone, now) - timezoneOffset(stored, now) : 0;

    const open = shiftSpans(daysToSpans(this._schedule.days), delta);
    const reductions = shiftSpans(exceptionReductions(this._schedule.exceptions), delta);
    // The hours an exception removes, limited to hours that are open in the first place.
    const reduced = subtractSpans(open, subtractSpans(open, reductions));

    const today = nowInZone(zone, now);
    const offset = Math.max(DAY_KEYS.indexOf(this.weekStart), 0);
    const week = [...DAY_KEYS.slice(offset), ...DAY_KEYS.slice(0, offset)];
    const days = this.day === 'today' ? [today.day] : DAY_KEYS.includes(this.day as ScheduleDay) ? [this.day as ScheduleDay] : week;
    const window = this._window;
    const format = (minute: number) => this._formatTime(minute);

    const summary = (spans: WeekSpan[]) => spans.length
      ? spans.map(([start, end]) => `${format(start)}–${format(end)}`).join(', ')
      : this.closedLabel;

    return html`
      <div part="base" class=${this.hideSummary ? 'timeline timeline--no-summary' : 'timeline'}>
        ${renderTimelineAxis(window, format)}

        ${days.map((day, index) => {
          const dayOpen = daySpans(open, day);
          const row = {gridRow: String(index + 2)};

          return html`
            <div class=${dayOpen.length ? 'timeline__label' : 'timeline__label timeline__label--closed'} style=${styleMap(row)}>
              ${DAY_LABELS[day].short}
            </div>
            <div class="timeline__tracks" style=${styleMap(row)}>
              <div class="timeline__row">
                <div class="timeline__track" role="img" aria-label="${DAY_LABELS[day].long}: ${summary(dayOpen)}">
                  ${renderTimelineTrack(window, dayOpen, daySpans(reduced, day), {
                    now: this.showNow && day === today.day ? today.minute : null
                  })}
                </div>
              </div>
            </div>
            ${this.hideSummary
              ? ''
              : html`
                <div class=${dayOpen.length ? 'timeline__summary' : 'timeline__summary timeline__summary--closed'}
                     style=${styleMap(row)}
                     aria-hidden="true">
                  ${summary(dayOpen)}
                </div>`}`;
        })}
      </div>
    `;
  }
}
