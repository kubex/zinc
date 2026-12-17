import {
  barTime,
  clockRange,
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
import {
  type ColumnMore,
  dayDate,
  type DayNumber,
  type DaySegment,
  eventsOnDay,
  freeBar,
  layoutColumns,
  layoutDayBars,
  onBar,
  type PlacedEvent,
  snap,
  withPreview
} from '../../calendar';
import {type CSSResultGroup, html, nothing, unsafeCSS} from 'lit';
import {LocalizeController} from '../../../../utilities/localize';
import {MINUTES_IN_DAY} from '../../../schedule-builder/schedule';
import {type Point, PointerDrag} from '../../../../internal/drag';
import {property, query, state} from 'lit/decorators.js';
import {styleMap} from 'lit/directives/style-map.js';
import ZincElement from '../../../../internal/zinc-element';
import ZnPopup from '../../../popup';
import type {TimelineWindow} from '../../../schedule-timeline/timeline';

import sharedStyles from '../calendar-module.scss';
import styles from './calendar-time-grid.scss';

// Narrower lanes fold into the "+N" pill, in a rail this wide at the column's right.
const MIN_LANE_WIDTH = 56;
const RAIL_WIDTH = 40;
// Roughly a title's height: an event starting this close to a neighbour sits beside it, not over it.

type Fold = ColumnMore<DaySegment>;

type GridDrag =
  | { mode: 'create'; anchor: number }
  | { mode: 'move' | 'resize'; anchor: number; placed: PlacedEvent };

/**
 * @summary The week and day views of `zn-calendar`: a column of hours per day, with timed events
 * placed by their start and end and all-day events in a row above.
 * @documentation https://zinc.style/components/calendar
 * @status experimental
 * @since 2.0
 */
export default class ZnCalendarTimeGrid extends ZincElement {
  static styles: CSSResultGroup = [unsafeCSS(sharedStyles), unsafeCSS(styles)];

  static dependencies = {'zn-popup': ZnPopup};

  @property({attribute: false}) days: DayNumber[] = [];
  @property({attribute: false}) today: DayNumber = 0;
  @property({attribute: false}) events: PlacedEvent[] = [];
  @property({attribute: false}) editable = false;
  @property({attribute: false}) format: (minute: number) => string = String;

  /** The minutes of the day drawn, `[start, end)`. */
  @property({attribute: false}) window: TimelineWindow = [0, MINUTES_IN_DAY];

  /** Drags snap to this many minutes. */
  @property({attribute: false}) step = 15;

  /** The wall-clock minute of now in the display zone, or null to hide the line. */
  @property({attribute: false}) now: number | null = null;

  /** Whether the day headings open their day view. */
  @property({attribute: false}) openDay = true;

  /** The index of the event whose popup is open. */
  @property({attribute: false}) selected: number | null = null;

  /** The range of a new event being set up in the popup, drawn where it will go. */
  @property({attribute: false}) pending: { start: number; end: number; allDay: boolean } | null = null;

  @query('.grid__columns') private columns: HTMLElement;
  @query('.grid__scroll') private scroller: HTMLElement;

  @state() private _preview: { start: number; end: number; index: number | null } | null = null;

  /** Where an all-day bar being dragged would land. */
  @state() private _barPreview: { start: number; end: number; index: number } | null = null;

  private readonly localize = new LocalizeController(this);
  private readonly _eventFocus = new EventFocus(() => this.shadowRoot);

  @state() private _columnsWidth = 0;

  /** The "+N" pill whose list of hidden events is open, keyed by its day and start. */
  @state() private _more: { day: DayNumber; start: number; pill: HTMLElement } | null = null;

  private _revealMore = false;

  /** The start of the empty cell under the pointer, which a click would add an event at. */
  @state() private _hover: { start: number; end: number } | null = null;

  private _drag: GridDrag | null = null;
  private readonly _resizeObserver = new ResizeObserver(() => {
    this._columnsWidth = this.columns.offsetWidth;
  });

  private readonly drag = new PointerDrag<GridDrag>({
    row: () => this.columns,
    ghost: () => null,
    scrollArea: () => this.scroller,
    cursor: drag => (drag.mode === 'resize' ? 'ns-resize' : drag.mode === 'create' ? 'cell' : 'grabbing'),
    start: drag => {
      this._drag = drag;
      // A drag from the "+N" list moves its event in the grid underneath.
      this._closeMore();
    },
    move: point => this._track(point),
    end: (point, cancel) => {
      // The first move past the threshold only starts the drag, so a quick flick has no preview yet.
      if (!cancel) this._track(point);
      const preview = this._preview;
      const drag = this._drag!;
      this._preview = null;
      this._drag = null;
      if (!preview || cancel) return;

      if (drag.mode === 'create') {
        fire(this, 'calendar-create', {
          start: preview.start,
          end: preview.end,
          allDay: false,
          anchor: pointRect(point),
          click: false
        });
      } else if (preview.start !== drag.placed.start || preview.end !== drag.placed.end) {
        fire(this, 'calendar-update', {
          index: drag.placed.index,
          start: preview.start,
          end: preview.end,
          allDay: drag.placed.allDay
        });
      }
    }
  });

  private _barDrag: { anchor: DayNumber; placed: PlacedEvent } | null = null;

  private readonly barDrag = new PointerDrag<{ anchor: DayNumber; placed: PlacedEvent }>({
    row: () => this.shadowRoot!.querySelector<HTMLElement>('.grid__all-day'),
    ghost: () => null,
    start: drag => (this._barDrag = drag),
    move: point => this._trackBar(point),
    end: (point, cancel) => {
      if (!cancel) this._trackBar(point);
      const preview = this._barPreview;
      const placed = this._barDrag!.placed;
      this._barPreview = null;
      this._barDrag = null;
      if (preview && !cancel && preview.start !== placed.start) {
        fire(this, 'calendar-update', {index: placed.index, start: preview.start, end: preview.end, allDay: placed.allDay});
      }
    }
  });

  private _trackBar({x}: Point) {
    const drag = this._barDrag!;
    const cells = [...this.shadowRoot!.querySelectorAll('.grid__all-day-cell')];
    const column = cells.findIndex(cell => x < cell.getBoundingClientRect().right);
    const delta = (this.days[column === -1 ? cells.length - 1 : column] - drag.anchor) * MINUTES_IN_DAY;
    this._barPreview = {start: drag.placed.start + delta, end: drag.placed.end + delta, index: drag.placed.index};
  }

  private _handleBarPointerDown(event: PointerEvent, placed: PlacedEvent) {
    if (!this.editable || placed.event.readonly) return;
    const cells = [...this.shadowRoot!.querySelectorAll('.grid__all-day-cell')];
    const column = cells.findIndex(cell => event.clientX < cell.getBoundingClientRect().right);
    this.barDrag.handlePointerDown(event, {anchor: this.days[column === -1 ? cells.length - 1 : column], placed});
  }

  /** Draws the preview for the pointer at this point. */
  private _track(point: Point) {
    const drag = this._drag!;
    const at = this._wallAt(point);

    if (drag.mode === 'create') {
      const from = Math.floor(drag.anchor / this.step) * this.step;
      const to = Math.floor(at / this.step) * this.step;
      this._preview = {start: Math.min(from, to), end: Math.max(from, to) + this.step, index: null};
    } else if (drag.mode === 'move') {
      const delta = snap(at - drag.anchor, this.step);
      this._preview = {start: drag.placed.start + delta, end: drag.placed.end + delta, index: drag.placed.index};
    } else {
      this._preview = {
        start: drag.placed.start,
        // A day or longer turns the event into an all-day-row bar, out from under the pointer.
        end: Math.min(Math.max(drag.placed.start + this.step, snap(at, this.step)), drag.placed.start + MINUTES_IN_DAY - this.step),
        index: drag.placed.index
      };
    }
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._resizeObserver.disconnect();
    this.drag.stop();
    this.barDrag.stop();
    this._closeMore();
  }

  willUpdate(changed: Map<string, unknown>) {
    if (changed.has('days')) this._closeMore();
  }

  updated() {
    this._syncScroll();
    this._eventFocus.sync(this.selected);
  }

  private _syncScroll() {
    const left = this.scroller.scrollLeft;
    this.shadowRoot!.querySelectorAll<HTMLElement>('.grid__head, .grid__all-day').forEach(row => (row.scrollLeft = left));
  }

  firstUpdated() {
    this._resizeObserver.observe(this.columns);
    // Open on the working day rather than midnight.
    const [start, end] = this.window;
    const target = Math.min(Math.max(8 * 60, start), end);
    this.scroller.scrollTop = ((target - start) / (end - start)) * this.columns.offsetHeight;
  }

  /** The wall-clock minute under the pointer. */
  private _wallAt({x, y}: Point): number {
    const rect = this.columns.getBoundingClientRect();
    const [start, end] = this.window;
    const col = Math.min(Math.max(Math.floor(((x - rect.left) / rect.width) * this.days.length), 0), this.days.length - 1);
    const minute = Math.min(Math.max(start + ((y - rect.top) / rect.height) * (end - start), start), end);
    return this.days[col] * MINUTES_IN_DAY + minute;
  }

  private _handlePointerDown(event: PointerEvent) {
    if (!this.editable) return;
    const target = event.composedPath()[0] as HTMLElement;
    const block = target.closest<HTMLElement>('.block');
    if (target.closest('.grid__more')) return;

    if (block) {
      const placed = this.events.find(entry => entry.index === Number(block.dataset.index));
      if (!placed || placed.event.readonly) return;
      const mode = target.closest('.block__resize') ? 'resize' : 'move';
      this.drag.handlePointerDown(event, {mode, anchor: this._wallAt(pointOf(event)), placed});
      return;
    }

    this.drag.handlePointerDown(event, {mode: 'create', anchor: this._wallAt(pointOf(event))});
  }

  /** A click on empty time adds an hour-long event there. */
  private _handleClick(event: MouseEvent) {
    if (!this.editable || (event.composedPath()[0] as HTMLElement).closest('.block, .grid__more')) return;
    const {start} = this._cellAt(pointOf(event));
    this._hover = null;
    fire(this, 'calendar-create', {
      start,
      end: start + Math.max(60, this._slot),
      allDay: false,
      anchor: pointRect(pointOf(event)),
      click: true
    });
  }

  /** The cell a click picks: at least half an hour, in whole snap steps, so it can be aimed at. */
  private get _slot(): number {
    return this.step >= 30 ? this.step : this.step * Math.ceil(30 / this.step);
  }

  /** The free part of the cell under the point, trimmed by events that end or start inside it. */
  private _cellAt(point: Point): { start: number; end: number } {
    const at = this._wallAt(point);
    const cell = Math.floor(at / this._slot) * this._slot;
    const timed = this.events.filter(placed => !placed.allDay);
    return {
      start: Math.max(cell, ...timed.filter(placed => placed.end > cell && placed.end <= at).map(placed => placed.end)),
      end: Math.min(cell + this._slot, ...timed.filter(placed => placed.start > at && placed.start < cell + this._slot).map(placed => placed.start))
    };
  }

  private _handleHover(event: PointerEvent) {
    const over = this.editable && event.pointerType !== 'touch' && !this._drag &&
      !(event.composedPath()[0] as HTMLElement).closest('.block, .grid__more');
    const cell = over ? this._cellAt(pointOf(event)) : null;
    if (cell?.start !== this._hover?.start || cell?.end !== this._hover?.end) this._hover = cell;
  }

  private _position(start: number, end: number) {
    const [from, to] = this.window;
    const top = Math.max(start, from);
    const bottom = Math.min(end, to);
    return {top: `${((top - from) / (to - from)) * 100}%`, height: `${((bottom - top) / (to - from)) * 100}%`};
  }

  /** The event being dragged, drawn full width at its preview times over the untouched layout. */
  private _renderDragGhost(day: DayNumber) {
    const preview = this._preview;
    const source = preview?.index === null ? undefined : this.events.find(entry => entry.index === preview?.index);
    if (!preview || !source) return nothing;

    const [segment] = eventsOnDay([{...source, start: preview.start, end: preview.end}], day).timed;
    if (!segment) return nothing;

    return html`
      <span class="block block--dragging"
            style=${styleMap({
              ...this._position(segment.start, segment.end),
              left: '0',
              width: '100%', ...eventColor(source.event.color)
            })}>
        <span class="block__body">
          <span class="block__title">${source.event.title}</span>
          <span class="block__time">${clockRange(preview.start, preview.end, this.format)}</span>
        </span>
      </span>`;
  }

  /** Where a new event will go, with its times. */
  private _renderPreview(start: number, end: number) {
    return html`
      <span class="block block--preview" style=${styleMap(this._position(start, end))}>
        <span class="block__body"><span class="block__time">${this.format(start)} – ${this.format(end)}</span></span>
      </span>`;
  }

  /** A day's timed events in lanes, laid out from the stored times so others hold still while one is dragged. */
  private _layout(day: DayNumber) {
    const [from, to] = this.window;
    const visible = eventsOnDay(this.events, day).timed.filter(segment => segment.end > from && segment.start < to);
    const width = this._columnsWidth / Math.max(1, this.days.length);
    const maxLanes = width ? Math.floor((width - RAIL_WIDTH) / MIN_LANE_WIDTH) : Infinity;
    return layoutColumns(visible, maxLanes);
  }

  private _renderColumn(day: DayNumber, {shown, more}: ReturnType<ZnCalendarTimeGrid['_layout']>) {
    const [from, to] = this.window;
    const preview = this._preview ?? (this.pending && !onBar(this.pending) ? {...this.pending, index: null} : null);
    const dayStart = day * MINUTES_IN_DAY;
    const nowMinute = this.now !== null && this.now >= dayStart && this.now < dayStart + MINUTES_IN_DAY ? this.now - dayStart : null;
    // Lanes share what the rail leaves.
    const across = (fraction: number) => (more.length ? `calc((100% - ${RAIL_WIDTH}px) * ${fraction})` : `${fraction * 100}%`);

    return html`
      <div class=${day === this.today ? 'grid__column grid__column--today' : 'grid__column'}>
        ${shown.map(({item, left, width}) => {
          const {event} = item.placed;
          const label = clockRange(item.placed.start, item.placed.end, this.format);

          return html`
            <button type="button"
                    class=${[
                      'block',
                      item.placed.index === preview?.index ? 'block--source' : '',
                      item.placed.index === this.selected ? 'block--selected' : '',
                      item.placed.start < dayStart ? 'block--before' : '',
                      item.placed.end > dayStart + MINUTES_IN_DAY ? 'block--after' : ''
                    ].filter(Boolean).join(' ')}
                    data-index=${item.placed.index}
                    aria-label=${eventLabel(item.placed, this.format, this.localize.lang())}
                    aria-haspopup="dialog"
                    aria-expanded=${item.placed.index === this.selected ? 'true' : 'false'}
                    title="${event.title}, ${label}"
                    style=${styleMap({
                      ...this._position(item.start, item.end),
                      left: across(left),
                      width: across(width),
                      ...eventColor(item.placed.event.color)
                    })}
                    @click=${selectOnClick(this, item.placed.index)}
                    @keydown=${deleteKey(this, this.editable, item.placed.index, event.readonly)}>
              <span class="block__body">
                <span class="block__title">${event.title}</span>
                <span class="block__time">${label}</span>
              </span>
              ${this.editable && !event.readonly && item.end === item.placed.end - dayStart
                ? html`<span class="block__resize" aria-hidden="true"></span>`
                : nothing}
            </button>`;
        })}
        ${more.map(fold => this._renderMorePill(day, fold))}
        ${this._hover && !preview && this._hover.start >= dayStart && this._hover.start < dayStart + MINUTES_IN_DAY
          ? html`
            <span class="grid__hover"
                  style=${styleMap(this._position(this._hover.start - dayStart, this._hover.end - dayStart))}>
              <span class="grid__hover-time">${this.format(this._hover.start - dayStart)}</span>
            </span>`
          : nothing}
        ${this._renderDragGhost(day)}
        ${preview?.index === null && preview.end > dayStart && preview.start < dayStart + MINUTES_IN_DAY
          ? this._renderPreview(Math.max(preview.start, dayStart) - dayStart, Math.min(preview.end, dayStart + MINUTES_IN_DAY) - dayStart)
          : nothing}
        ${nowMinute !== null && nowMinute >= from && nowMinute <= to
          ? html`<span class="grid__now" style=${styleMap({top: this._position(nowMinute, nowMinute).top})}></span>`
          : nothing}
      </div>`;
  }

  render() {
    const [from, to] = this.window;
    const hours = (to - from) / 60;
    const bars = layoutDayBars(withPreview(this.events, this._barPreview), this.days);
    const pending = this.pending && onBar(this.pending) ? freeBar(this.pending, this.days, bars) : null;
    const layouts = this.days.map(day => this._layout(day));

    return html`
      <div class="grid"
           part="base"
           style=${styleMap({'--days': String(this.days.length), '--hours': String(hours)})}
           @keydown=${this._eventFocus.handleKeyDown}
           @focusin=${this._eventFocus.handleFocusIn}>
        <div class="grid__head">
          <span class="grid__gutter"></span>
          ${this.days.map(day => {
            const label = html`
              <span class="grid__weekday">${this.localize.date(dayDate(day), {
                weekday: 'short',
                timeZone: 'UTC'
              })}</span>
              <span class="grid__date">${dayDate(day).getUTCDate()}</span>`;
            const className = day === this.today ? 'grid__day grid__day--today' : 'grid__day';

            return this.openDay
              ? html`
                <button type="button"
                        class=${className}
                        aria-label=${this.localize.date(dayDate(day), {dateStyle: 'full', timeZone: 'UTC'})}
                        @click=${() => fire(this, 'calendar-open-day', {day})}>${label}
                </button>`
              : html`
                <div class=${className}>${label}</div>`;
          })}
        </div>

        ${pending || bars.length
          ? html`
            <div class=${this.editable ? 'grid__all-day grid__all-day--editable' : 'grid__all-day'}
                 style=${styleMap({'--rows': String(Math.max(1, ...[...bars, ...(pending ? [pending] : [])].map(bar => bar.slot + 1)))})}>
              <span class="grid__gutter"></span>
              ${this.days.map((_, column) => html`
                <div class="grid__all-day-cell"
                     style=${styleMap({'grid-column': String(column + 2)})}></div>`)}
              ${bars.map(bar => html`
                <button type="button"
                        class=${[
                          'chip',
                          'chip--all-day',
                          'chip--bar',
                          bar.before ? 'chip--before' : '',
                          bar.after ? 'chip--after' : '',
                          bar.placed.index === this.selected ? 'chip--selected' : ''
                        ].filter(Boolean).join(' ')}
                        data-index=${bar.placed.index}
                        aria-label=${eventLabel(bar.placed, this.format, this.localize.lang())}
                        aria-haspopup="dialog"
                        aria-expanded=${bar.placed.index === this.selected ? 'true' : 'false'}
                        style=${styleMap({
                          'grid-column': `${bar.column + 2} / span ${bar.span}`,
                          'grid-row': String(bar.slot + 1),
                          ...eventColor(bar.placed.event.color)
                        })}
                        @pointerdown=${(event: PointerEvent) => this._handleBarPointerDown(event, bar.placed)}
                        @click=${selectOnClick(this, bar.placed.index)}
                        @keydown=${deleteKey(this, this.editable, bar.placed.index, bar.placed.event.readonly)}>
                  <span class="chip__title">${bar.placed.event.title}</span>
                  ${bar.placed.allDay
                    ? nothing
                    : html`<span class="chip__time">${barTime(bar.placed, this.format, this.localize.lang())}</span>`}
                </button>`)}
              ${pending
                ? html`
                  <span class=${['chip', 'chip--bar', 'chip--placeholder', pending.before ? 'chip--before' : '', pending.after ? 'chip--after' : '']
                          .filter(Boolean).join(' ')}
                        style=${styleMap({'grid-column': `${pending.column + 2} / span ${pending.span}`, 'grid-row': String(pending.slot + 1)})}>
                    ${this.pending!.allDay ? nothing : html`<span class="chip__time">${barTime(this.pending!, this.format, this.localize.lang())}</span>`}
                  </span>`
                : nothing}
            </div>`
          : nothing}

        <div class="grid__scroll" @scroll=${this._syncScroll}>
          <div class="grid__body">
            <div class="grid__gutter grid__hours" aria-hidden="true">
              ${Array.from({length: Math.ceil(hours) - 1}, (_, index) => (Math.floor(from / 60) + index + 1) * 60).map(minute => html`
                <span class="grid__hour"
                      style=${styleMap({top: this._position(minute, minute).top})}>${this.format(minute)}</span>`)}
            </div>
            <div class=${this.editable ? 'grid__columns grid__columns--editable' : 'grid__columns'}
                 @pointerdown=${this._handlePointerDown}
                 @pointermove=${this._handleHover}
                 @pointerleave=${() => (this._hover = null)}
                 @click=${this._handleClick}>
              ${layouts.map((layout, column) => this._renderColumn(this.days[column], layout))}
            </div>
          </div>
        </div>
        ${this._renderMoreList(layouts)}
      </div>`;
  }

  private _renderMorePill(day: DayNumber, fold: Fold) {
    const open = this._more?.day === day && this._more.start === fold.start;
    const selected = fold.items.some(item => item.placed.index === this.selected);
    const titles = fold.items.map(item => item.placed.event.title).join(', ');

    return html`
      <button type="button"
              class=${['grid__more', open ? 'grid__more--open' : '', selected ? 'grid__more--selected' : ''].filter(Boolean).join(' ')}
              aria-label="${fold.items.length} more on ${dayLabel(day, this.localize.lang())}: ${titles}"
              aria-haspopup="dialog"
              aria-expanded=${open ? 'true' : 'false'}
              style=${styleMap({top: this._position(fold.start, fold.start).top})}
              @click=${(event: MouseEvent) => this._toggleMore(day, fold.start, event.currentTarget as HTMLElement)}>
        <span>+${fold.items.length}</span>
        <span class="grid__more-dots" aria-hidden="true">
          ${fold.items.slice(0, 3).map(item => html`<span class="grid__more-dot"
                                                          style=${styleMap(eventColor(item.placed.event.color))}></span>`)}
        </span>
      </button>`;
  }

  /** The hidden events of the open pill, listed beside it. */
  private _renderMoreList(layouts: ReturnType<ZnCalendarTimeGrid['_layout']>[]) {
    const open = this._more;
    const column = open ? this.days.indexOf(open.day) : -1;
    const fold = open && layouts[column]?.more.find(entry => entry.start === open.start);
    if (!open || !fold) return nothing;

    const end = Math.max(...fold.items.map(item => item.end));
    const label = `${fold.items.length} more`;

    return html`
      <zn-popup .anchor=${open.pill}
                placement="left-start"
                strategy="fixed"
                distance="6"
                shift-padding="8"
                flip
                shift
                active
                @zn-reposition=${this._handleMoreReposition}>
        <div class="more-list" role="dialog" aria-label=${label} @keydown=${this._handleMoreKeyDown}>
          <span class="more-list__heading">${label} · ${this.format(fold.start)} – ${this.format(end)}</span>
          ${fold.items.map(item => html`
            <button type="button"
                    class=${this.editable && !item.placed.event.readonly ? 'more-list__item more-list__item--draggable' : 'more-list__item'}
                    style=${styleMap(eventColor(item.placed.event.color))}
                    @pointerdown=${(event: PointerEvent) => this._handleHiddenPointerDown(event, item)}
                    @click=${() => this._selectHidden(item)}>
              <span class="more-list__bar" aria-hidden="true"></span>
              <span class="more-list__text">
                <span class="more-list__title">${item.placed.event.title}</span>
                <span class="more-list__time">${this.format(item.start)} – ${this.format(item.end)}</span>
              </span>
            </button>`)}
          ${this.openDay
            ? html`
              <div class="more-list__footer">
                <button type="button" class="more-list__open" @click=${() => this._openMoreDay(open.day)}>
                  Open ${this.localize.date(dayDate(open.day), {
                  weekday: 'short',
                  day: 'numeric',
                  month: 'short',
                  timeZone: 'UTC'
                })}
                </button>
              </div>`
            : nothing}
        </div>
      </zn-popup>`;
  }

  private _toggleMore(day: DayNumber, start: number, pill: HTMLElement) {
    if (this._more?.day === day && this._more.start === start) {
      this._closeMore();
      return;
    }
    this._more = {day, start, pill};
    this._revealMore = true;
    document.addEventListener('pointerdown', this._handleMoreOutside, true);
  }

  /** Closes the list, handing focus back to its pill when asked. */
  private _closeMore(refocus = false) {
    const pill = this._more?.pill;
    if (!this._more) return;
    this._more = null;
    document.removeEventListener('pointerdown', this._handleMoreOutside, true);
    if (refocus) pill?.focus();
  }

  private _handleMoreOutside = (event: PointerEvent) => {
    const path = event.composedPath();
    const popup = this.shadowRoot?.querySelector('zn-popup');
    if ((popup && path.includes(popup)) || (this._more && path.includes(this._more.pill))) return;
    this._closeMore();
  };

  private _handleMoreKeyDown(event: KeyboardEvent) {
    if (event.key !== 'Escape') return;
    event.stopPropagation();
    this._closeMore(true);
  }

  // zn-popup keeps its content hidden until it has been positioned, so the entrance and focus wait for that.
  private _handleMoreReposition() {
    if (!this._revealMore) return;
    this._revealMore = false;

    const list = this.shadowRoot?.querySelector<HTMLElement>('.more-list');
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    list?.animate(
      still ? [{opacity: 0}, {opacity: 1}] : [{opacity: 0, transform: 'scale(0.96)'}, {opacity: 1, transform: 'none'}],
      {duration: 150, easing: 'cubic-bezier(0.23, 1, 0.32, 1)'});
    list?.querySelector<HTMLElement>('.more-list__item')?.focus();
  }

  /** Pressing a hidden event and dragging moves it, its start following the pointer. */
  private _handleHiddenPointerDown(event: PointerEvent, item: DaySegment) {
    if (!this.editable || item.placed.event.readonly) return;
    this.drag.handlePointerDown(event, {mode: 'move', anchor: item.placed.start, placed: item.placed});
  }

  private _selectHidden(item: DaySegment) {
    const anchor = this._more!.pill.getBoundingClientRect();
    this._closeMore();
    fire(this, 'calendar-select', {index: item.placed.index, anchor});
  }

  private _openMoreDay(day: DayNumber) {
    this._closeMore();
    fire(this, 'calendar-open-day', {day});
  }
}
