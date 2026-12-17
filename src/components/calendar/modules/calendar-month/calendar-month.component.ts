import {
  barTime,
  dayLabel,
  deleteKey,
  eventColor,
  EventFocus,
  eventLabel,
  fire,
  pointOf,
  pointRect,
  selectOnClick
} from '../calendar-drag';
import {type CSSResultGroup, html, nothing, unsafeCSS} from 'lit';
import {
  type DayBar,
  dayDate,
  type DayNumber,
  eventsOnDay,
  freeBar,
  layoutDayBars,
  type PlacedEvent,
  startOfMonth,
  withPreview
} from '../../calendar';
import {LocalizeController} from '../../../../utilities/localize';
import {MINUTES_IN_DAY} from '../../../schedule-builder/schedule';
import {type Point, PointerDrag} from '../../../../internal/drag';
import {property, query, state} from 'lit/decorators.js';
import {styleMap} from 'lit/directives/style-map.js';
import ZincElement from '../../../../internal/zinc-element';

import sharedStyles from '../calendar-module.scss';
import styles from './calendar-month.scss';

type MonthDrag = { mode: 'create'; anchor: DayNumber } | { mode: 'move'; anchor: DayNumber; placed: PlacedEvent };

/**
 * @summary The month view of `zn-calendar`: six weeks of days with each day's events as chips.
 * @documentation https://zinc.style/components/calendar
 * @status experimental
 * @since 2.0
 */
export default class ZnCalendarMonth extends ZincElement {
  static styles: CSSResultGroup = [unsafeCSS(sharedStyles), unsafeCSS(styles)];

  /** The 42 days drawn, from `monthGrid`. */
  @property({attribute: false}) days: DayNumber[] = [];

  /** A day in the month being shown; days outside it are dimmed. */
  @property({attribute: false}) anchor: DayNumber = 0;

  @property({attribute: false}) today: DayNumber = 0;
  @property({attribute: false}) events: PlacedEvent[] = [];
  @property({attribute: false}) editable = false;
  @property({attribute: false}) format: (minute: number) => string = String;

  /** Chips shown per day before the rest fold into "+N more". */
  @property({attribute: false}) maxEvents = 3;

  /** Whether a date can open its day view. Without one, every chip shows and dates aren't buttons. */
  @property({attribute: false}) openDay = true;

  /** The index of the event whose popup is open. */
  @property({attribute: false}) selected: number | null = null;

  /** The range of a new event being set up in the popup, drawn where it will go. */
  @property({attribute: false}) pending: { start: number; end: number; allDay: boolean } | null = null;

  @query('.month__body') private body: HTMLElement;

  @state() private _preview: { start: number; end: number; index: number | null } | null = null;

  private readonly localize = new LocalizeController(this);
  private readonly _eventFocus = new EventFocus(() => this.shadowRoot);

  private _drag: MonthDrag | null = null;

  /** Week bottoms from the body's top, measured when a drag starts. */
  private _weekBottoms: number[] | null = null;

  private readonly drag = new PointerDrag<MonthDrag>({
    row: () => this.body,
    ghost: () => null,
    start: drag => {
      this._drag = drag;
      // The preview can resize weeks, and hit-testing the resized layout would move the preview back.
      const top = this.body.getBoundingClientRect().top;
      this._weekBottoms = [...this.body.querySelectorAll('.month__week')].map(week => week.getBoundingClientRect().bottom - top);
    },
    move: point => this._track(point),
    end: (point, cancel) => {
      // The first move past the threshold only starts the drag, so a quick flick has no preview yet.
      if (!cancel) this._track(point);
      const preview = this._preview;
      const drag = this._drag!;
      this._preview = null;
      this._drag = null;
      this._weekBottoms = null;
      if (!preview || cancel) return;

      if (drag.mode === 'create') {
        fire(this, 'calendar-create', {
          start: preview.start,
          end: preview.end,
          allDay: true,
          anchor: pointRect(point),
          click: false
        });
      } else if (preview.start !== drag.placed.start) {
        fire(this, 'calendar-update', {
          index: drag.placed.index,
          start: preview.start,
          end: preview.end,
          allDay: drag.placed.allDay
        });
      }
    }
  });

  /** Draws the preview for the pointer at this point. */
  private _track(point: Point) {
    const day = this._dayAt(point);
    const drag = this._drag!;

    if (drag.mode === 'create') {
      this._preview = {
        start: Math.min(drag.anchor, day) * MINUTES_IN_DAY,
        end: (Math.max(drag.anchor, day) + 1) * MINUTES_IN_DAY,
        index: null
      };
      return;
    }

    const delta = (day - drag.anchor) * MINUTES_IN_DAY;
    this._preview = {start: drag.placed.start + delta, end: drag.placed.end + delta, index: drag.placed.index};
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.drag.stop();
  }

  updated() {
    this._eventFocus.sync(this.selected);
  }

  private _dayAt({x, y}: Point): DayNumber {
    const rect = this.body.getBoundingClientRect();
    const col = Math.min(Math.max(Math.floor(((x - rect.left) / rect.width) * 7), 0), 6);
    // Weeks grow to fit their events, so they aren't all the same height.
    const bottoms = this._weekBottoms ?? [...this.body.querySelectorAll('.month__week')].map(week => week.getBoundingClientRect().bottom - rect.top);
    const row = bottoms.findIndex(bottom => y - rect.top < bottom);
    return this.days[(row === -1 ? bottoms.length - 1 : row) * 7 + col];
  }

  private _handlePointerDown(event: PointerEvent) {
    if (!this.editable) return;
    const target = event.composedPath()[0] as HTMLElement;
    const chip = target.closest<HTMLElement>('.chip');

    if (chip) {
      const placed = this.events.find(entry => entry.index === Number(chip.dataset.index));
      if (placed && !placed.event.readonly) this.drag.handlePointerDown(event, {
        mode: 'move',
        anchor: this._dayAt(pointOf(event)),
        placed
      });
      return;
    }

    if (!target.closest('button')) this.drag.handlePointerDown(event, {
      mode: 'create',
      anchor: this._dayAt(pointOf(event))
    });
  }

  /** A click on an empty part of a day adds an all-day event on it. */
  private _handleClick(event: MouseEvent) {
    if (!this.editable || (event.composedPath()[0] as HTMLElement).closest('button')) return;
    const day = this._dayAt(pointOf(event));
    fire(this, 'calendar-create', {
      start: day * MINUTES_IN_DAY,
      end: (day + 1) * MINUTES_IN_DAY,
      allDay: true,
      anchor: pointRect(pointOf(event)),
      click: true
    });
  }

  /** A chip for an event on one day, in its row of the week. */
  private _renderChip(placed: PlacedEvent, day: DayNumber, column: number, slot: number) {
    const {event} = placed;
    const dayStart = day * MINUTES_IN_DAY;
    const time = placed.start < dayStart ? '' : this.format(placed.start - dayStart);

    return html`
      <button type="button"
              class=${placed.index === this.selected ? 'chip chip--selected' : 'chip'}
              data-index=${placed.index}
              aria-label=${eventLabel(placed, this.format, this.localize.lang())}
              aria-haspopup="dialog"
              aria-expanded=${placed.index === this.selected ? 'true' : 'false'}
              style=${styleMap({
                'grid-column': String(column + 1),
                'grid-row': String(slot + 2), ...eventColor(event.color)
              })}
              @click=${selectOnClick(this, placed.index)}
              @keydown=${deleteKey(this, this.editable, placed.index, event.readonly)}>
        ${time ? html`<span class="chip__time">${time}</span>` : nothing}
        <span class="chip__title">${event.title}</span>
      </button>`;
  }

  /** An all-day event as one bar across its days of the week. */
  private _renderBar(bar: DayBar) {
    const {placed} = bar;

    return html`
      <button type="button"
              class=${[
                'chip',
                'chip--all-day',
                'chip--bar',
                bar.before ? 'chip--before' : '',
                bar.after ? 'chip--after' : '',
                placed.index === this.selected ? 'chip--selected' : ''
              ].filter(Boolean).join(' ')}
              data-index=${placed.index}
              aria-label=${eventLabel(placed, this.format, this.localize.lang())}
              aria-haspopup="dialog"
              aria-expanded=${placed.index === this.selected ? 'true' : 'false'}
              style=${styleMap({
                'grid-column': `${bar.column + 1} / span ${bar.span}`,
                'grid-row': String(bar.slot + 2),
                ...eventColor(placed.event.color)
              })}
              @click=${selectOnClick(this, placed.index)}
              @keydown=${deleteKey(this, this.editable, placed.index, placed.event.readonly)}>
        <span class="chip__title">${placed.event.title}</span>
        ${placed.allDay ? nothing : html`<span class="chip__time">${barTime(placed, this.format, this.localize.lang())}</span>`}
      </button>`;
  }

  /**
   * One week: all-day events as bars that keep their row across days, timed events in each day's free
   * rows, and what doesn't fit counted in a day's "+N more".
   */
  private _renderWeek(week: DayNumber[], events: PlacedEvent[], month: number, preview: {
    start: number;
    end: number;
    index: number | null;
    allDay?: boolean;
  } | null) {
    const max = this.openDay ? this.maxEvents : Infinity;
    const bars = layoutDayBars(events, week);
    const days = week.map((day, column) => {
      const covering = bars.filter(bar => column >= bar.column && column < bar.column + bar.span);
      const taken = new Set(covering.map(bar => bar.slot));
      let free = 0;
      const chips = eventsOnDay(events, day).timed.map(segment => {
        while (taken.has(free)) free++;
        return {placed: segment.placed, slot: free++};
      });
      const total = covering.length + chips.length;
      return {day, column, covering, chips, total, limit: total > max ? max - 1 : max};
    });
    const shownBars = bars.filter(bar => days.slice(bar.column, bar.column + bar.span).every(entry => bar.slot < entry.limit));
    const placed = days.map(entry => {
      const visible = [
        ...shownBars.filter(bar => entry.covering.includes(bar)).map(bar => bar.slot),
        ...entry.chips.filter(chip => chip.slot < entry.limit).map(chip => chip.slot)
      ];
      const hidden = [
        ...entry.covering.filter(bar => !shownBars.includes(bar)).map(bar => bar.placed),
        ...entry.chips.filter(chip => chip.slot >= entry.limit).map(chip => chip.placed)
      ];
      return {...entry, hidden, rows: hidden.length ? entry.limit + 1 : Math.max(0, ...visible.map(slot => slot + 1))};
    });
    const pending = preview?.index === null
      ? freeBar(preview, week, [
        ...shownBars,
        ...placed.flatMap(entry => entry.chips.filter(chip => chip.slot < entry.limit).map(chip => ({column: entry.column, span: 1, slot: chip.slot})))
      ])
      : null;

    return html`
      <div class="month__week"
           style=${styleMap({
             '--rows': String(Number.isFinite(max) ? max : Math.max(pending ? pending.slot + 1 : 0, ...placed.map(entry => entry.rows)))
           })}>
        ${placed.map(({day, column}) => html`
          <div class=${[
            'month__cell',
            startOfMonth(day) !== month ? 'month__cell--outside' : ''
          ].filter(Boolean).join(' ')}
               style=${styleMap({'grid-column': String(column + 1)})}></div>`)}
        ${placed.map(({day, column}) => {
          const className = [
            'month__date',
            startOfMonth(day) !== month ? 'month__date--outside' : '',
            day === this.today ? 'month__date--today' : ''
          ].filter(Boolean).join(' ');
          const style = styleMap({'grid-column': String(column + 1)});
          return this.openDay
            ? html`
              <button type="button"
                      class=${className}
                      style=${style}
                      aria-label=${this.localize.date(dayDate(day), {dateStyle: 'full', timeZone: 'UTC'})}
                      @click=${() => fire(this, 'calendar-open-day', {day})}>${dayDate(day).getUTCDate()}
              </button>`
            : html`<span class=${className} style=${style}>${dayDate(day).getUTCDate()}</span>`;
        })}
        ${shownBars.map(bar => this._renderBar(bar))}
        ${pending
          ? html`
            <span class=${['chip', 'chip--bar', 'chip--placeholder', pending.before ? 'chip--before' : '', pending.after ? 'chip--after' : '']
                    .filter(Boolean).join(' ')}
                  style=${styleMap({'grid-column': `${pending.column + 1} / span ${pending.span}`, 'grid-row': String(pending.slot + 2)})}>
              ${preview!.allDay !== false ? nothing : html`<span class="chip__time">${barTime(preview!, this.format, this.localize.lang())}</span>`}
            </span>`
          : nothing}
        ${placed.map(({day, column, chips, limit}) =>
          chips.filter(chip => chip.slot < limit).map(chip => this._renderChip(chip.placed, day, column, chip.slot)))}
        ${placed.map(({day, column, hidden, limit}) => hidden.length
          ? html`
            <button type="button"
                    class="month__more"
                    style=${styleMap({'grid-column': String(column + 1), 'grid-row': String(limit + 2)})}
                    title=${hidden.map(entry => entry.event.title).join(', ')}
                    aria-label="${hidden.length} more on ${dayLabel(day, this.localize.lang())}: ${hidden.map(entry => entry.event.title).join(', ')}"
                    @click=${() => fire(this, 'calendar-open-day', {day})}>+${hidden.length} more
            </button>`
          : nothing)}
      </div>`;
  }

  render() {
    const month = startOfMonth(this.anchor);
    const shown = withPreview(this.events, this._preview);
    const preview = this._preview ?? (this.pending && {...this.pending, index: null});
    const weeks = Array.from({length: Math.ceil(this.days.length / 7)}, (_, row) => this.days.slice(row * 7, row * 7 + 7));

    return html`
      <div class="month"
           part="base"
           @keydown=${this._eventFocus.handleKeyDown}
           @focusin=${this._eventFocus.handleFocusIn}>
        <div class="month__head" aria-hidden="true">
          ${this.days.slice(0, 7).map(day => html`
            <span>${this.localize.date(dayDate(day), {weekday: 'short', timeZone: 'UTC'})}</span>`)}
        </div>
        <div class="month__body"
             @pointerdown=${this._handlePointerDown}
             @click=${this._handleClick}>
          ${weeks.map(week => this._renderWeek(week, shown, month, preview))}
        </div>
      </div>`;
  }
}
