import {
  addMonths,
  CALENDAR_VIEWS,
  type CalendarEvent,
  type CalendarValue,
  type CalendarView,
  convertWall,
  dayDate,
  type DayNumber,
  formatDay,
  formatWall,
  monthGrid,
  nowWall,
  parseCalendar,
  parseWall,
  placeEvents,
  startOfMonth,
  toDay,
  viewDays
} from './calendar';
import {type CSSResultGroup, html, nothing, unsafeCSS} from 'lit';
import {defaultValue} from '../../internal/default-value';
import {formatClock, localTimezone, MINUTES_IN_DAY, type ScheduleDay} from '../schedule-builder/schedule';
import {FormControlController, validValidityState} from '../../internal/form';
import {LocalizeController} from '../../utilities/localize';
import {property, state} from 'lit/decorators.js';
import {watch} from '../../internal/watch';
import ZincElement from '../../internal/zinc-element';
import ZnButton from '../button';
import ZnCalendarMonth from './modules/calendar-month';
import ZnCalendarTimeGrid from './modules/calendar-time-grid';
import ZnCheckbox from '../checkbox';
import ZnConfirm from '../confirm';
import ZnDatepicker from '../datepicker';
import ZnIcon from '../icon';
import ZnInput from '../input';
import ZnPopup from '../popup';
import ZnRadio from '../radio';
import ZnRadioGroup from '../radio-group';
import type {CalendarModuleEvents} from './modules/calendar-drag';
import type {TimelineWindow} from '../schedule-timeline/timeline';
import type {VirtualElement} from '../popup';
import type {ZincFormControl} from '../../internal/zinc-element';

import styles from './calendar.scss';

type ModuleEvent<K extends keyof CalendarModuleEvents> = CustomEvent<CalendarModuleEvents[K]>;

/**
 * The event popup's fields. Timed events use `YYYY-MM-DDTHH:MM` and all-day ones `YYYY-MM-DD`, both
 * in the display zone; an all-day `end` is the last day, inclusive, as people read it.
 */
interface EventDraft {
  index: number | null;
  readonly: boolean;
  title: string;
  allDay: boolean;
  start: string;
  end: string;
  /** The event's own properties, read by the custom fields. */
  data: Record<string, unknown>;
}

type FieldControl = HTMLElement & { value: unknown; checked?: boolean };

const VIEW_LABELS: Record<CalendarView, string> = {month: 'Month', week: 'Week', day: 'Day'};

/**
 * @summary An event calendar with month, week and day views. Clicking a time or an event opens a popup
 * to add, edit or delete it, and events can be moved and resized by dragging. It posts its events as
 * JSON with a form.
 * @documentation https://zinc.style/components/calendar
 * @status experimental
 * @since 2.0
 *
 * @dependency zn-button
 * @dependency zn-calendar-month
 * @dependency zn-calendar-time-grid
 * @dependency zn-checkbox
 * @dependency zn-datepicker
 * @dependency zn-icon
 * @dependency zn-input
 * @dependency zn-popup
 * @dependency zn-radio
 * @dependency zn-radio-group
 *
 * @slot event-field - Form controls, such as `zn-input` or `zn-select`, added to the event popup. Each
 * edits the event property its `property` attribute names.
 *
 * @event zn-change - Emitted after an event is added, edited, moved, resized or deleted.
 * @event {{ event: CalendarEvent }} zn-calendar-select - Emitted when an event is clicked, before its
 * popup opens. Call `preventDefault()` to open your own editor instead.
 * @event {{ start: string, end: string, allDay: boolean }} zn-calendar-create - Emitted when empty time
 * is clicked or dragged across, before the new event popup opens. Call `preventDefault()` to add the
 * event your own way instead.
 * @event {{ event: CalendarEvent }} zn-calendar-delete - Emitted before an event is removed: once the
 * confirmation from its popup's Delete button, or from Delete or Backspace on a focused event, is accepted,
 * or straight away by `removeEvent()`. Call `preventDefault()` to keep it.
 * @event {{ view: string, date: string, rangeStart: string, rangeEnd: string }} zn-calendar-navigate -
 * Emitted when the view or the date shown changes. `rangeEnd` is exclusive.
 *
 * @csspart base - The component's base wrapper.
 * @csspart header - The navigation bar.
 * @csspart popup - The event popup.
 *
 * @cssproperty --calendar-event-color - The colour of events that don't set their own `color`.
 * @cssproperty --calendar-max-height - The height the week and day views scroll within.
 * @cssproperty --calendar-hour-height - The height of an hour in the week and day views.
 * @cssproperty --calendar-month-row-height - The minimum height of a week in the month view.
 * @cssproperty --calendar-day-min-width - The narrowest a day gets in the week and day views before they scroll
 * sideways. Defaults to 88px.
 */
export default class ZnCalendar extends ZincElement implements ZincFormControl {
  static styles: CSSResultGroup = unsafeCSS(styles);

  static formAssociated = true;

  static dependencies = {
    'zn-button': ZnButton,
    'zn-calendar-month': ZnCalendarMonth,
    'zn-calendar-time-grid': ZnCalendarTimeGrid,
    'zn-checkbox': ZnCheckbox,
    'zn-confirm': ZnConfirm,
    'zn-datepicker': ZnDatepicker,
    'zn-icon': ZnIcon,
    'zn-input': ZnInput,
    'zn-popup': ZnPopup,
    'zn-radio': ZnRadio,
    'zn-radio-group': ZnRadioGroup,
  };

  private readonly formControlController = new FormControlController(this, {
    assumeInteractionOn: ['zn-change'],
    // ElementInternals posts the value; a name here would post it a second time.
    name: () => ''
  });

  private readonly localize = new LocalizeController(this);
  private readonly internals: ElementInternals | null;

  /** The name of the form control, submitted as a name/value pair with form data. */
  @property({reflect: true}) name: string;

  /** The events as JSON: `{"timezone": "...", "events": [...]}` or a bare array of events. */
  @property() value: string = '';

  /** The default value, used when resetting the containing form. */
  @defaultValue() defaultValue: string = '';

  /** The view shown. Falls back to the first of `views` when that list leaves it out. */
  @property({reflect: true}) view: CalendarView = 'month';

  /**
   * The views offered, in the order the switch shows them, such as `month` alone or `week day`. The
   * switch hides when there is only one, and dates open their day only when `day` is offered.
   */
  @property({
    converter: {
      fromAttribute: (value: string) => value.split(/[,\s]+/).filter(Boolean),
      toAttribute: (value: CalendarView[]) => value.join(' ')
    }
  }) views: CalendarView[] = [...CALENDAR_VIEWS];

  /** The date (`YYYY-MM-DD`) the view is opened on. Defaults to today. */
  @property({reflect: true}) date: string = '';

  /** The weekday the week starts on. */
  @property({attribute: 'week-start'}) weekStart: ScheduleDay = 'mon';

  /** Displays times as 12 or 24 hour. */
  @property({attribute: 'time-format'}) timeFormat: '12' | '24' = '24';

  /** The first hour drawn in the week and day views. */
  @property({attribute: 'start-hour', type: Number}) startHour: number = 0;

  /** The last hour drawn in the week and day views. */
  @property({attribute: 'end-hour', type: Number}) endHour: number = 24;

  /** Drags snap to this many minutes. */
  @property({attribute: 'snap-minutes', type: Number}) snapMinutes: number = 15;

  /**
   * The IANA timezone events are shown in, or `auto` for the viewer's own. Defaults to the value's
   * `timezone`, and to the viewer's own when the value has none.
   */
  @property({attribute: 'display-timezone'}) displayTimezone: string = '';

  /** Marks the current time in the week and day views. */
  @property({attribute: 'show-now', type: Boolean}) showNow: boolean = false;

  /** Hides the month/week/day switch. */
  @property({attribute: 'no-toggle', type: Boolean}) noToggle: boolean = false;

  /** Shows events without letting them be added, edited, moved or resized. Clicking one shows its details. */
  @property({type: Boolean, reflect: true}) readonly: boolean = false;

  @property({type: Boolean, reflect: true}) disabled: boolean = false;

  /** Invalid until there is at least one event. */
  @property({type: Boolean, reflect: true}) required: boolean = false;

  /** The id of the form to associate with, when the control sits outside of it. */
  @property({reflect: true}) form: string;

  @state() private _draft: EventDraft | null = null;
  @state() private _deleting: CalendarEvent | null = null;

  private _value: CalendarValue = {events: []};
  private _clock: ReturnType<typeof setInterval> | undefined;
  private _popupRect = new DOMRect();
  private readonly _popupAnchor: VirtualElement = {getBoundingClientRect: () => this._anchorRect()};
  // A click that dismisses a popup doesn't also open one for empty time, though a drag does.
  private _dismissing = false;
  private _revealPopup = false;

  constructor() {
    super();
    this.internals = typeof this.attachInternals === 'function' ? this.attachInternals() : null;
    this.addEventListener('focusout', this._handleFocusOut);
  }

  /** The events as plain objects. Assigning replaces them and keeps the value's timezone. */
  get events(): CalendarEvent[] {
    return this._value.events.map(event => ({...event}));
  }

  set events(events: CalendarEvent[]) {
    this._value = {...this._value, events: events.map(event => ({...event}))};
    this.value = JSON.stringify(this._value);
  }

  /** The dates the current view covers, as `YYYY-MM-DD` with an exclusive end. */
  get visibleRange(): { start: string; end: string } {
    const days = viewDays(this._view, this._anchor, this.weekStart);
    return {start: formatDay(days[0]), end: formatDay(days[days.length - 1] + 1)};
  }

  /** Removes the event with this id. Returns false when there is none, or a `zn-calendar-delete` listener kept it. */
  removeEvent(id: string): boolean {
    return this._remove(this._value.events.findIndex(event => event.id === id));
  }

  get validity(): ValidityState {
    return this.internals?.validity ?? validValidityState;
  }

  get validationMessage(): string {
    return this.internals?.validationMessage ?? '';
  }

  checkValidity(): boolean {
    return this.internals?.checkValidity() ?? true;
  }

  getForm(): HTMLFormElement | null {
    return this.formControlController.getForm();
  }

  reportValidity(): boolean {
    return this.internals?.reportValidity() ?? true;
  }

  setCustomValidity(message: string) {
    this._customValidity = message;
    this._syncFormValue();
    this.formControlController.updateValidity();
  }

  formResetCallback() {
    this.value = this.defaultValue;
  }

  formStateRestoreCallback(restoredValue: string) {
    this.value = restoredValue;
  }

  private _customValidity: string = '';

  @watch('value')
  handleValueChange() {
    // A typo keeps the last good events on screen.
    this._value = parseCalendar(this.value) ?? this._value;
    this._syncFormValue();
  }

  @watch(['required', 'disabled'])
  handleValidationStateChange() {
    this._syncFormValue();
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
    this._closePopup();
  }

  private _syncFormValue() {
    if (!this.internals) return;

    this.internals.setFormValue(this.value);

    if (this._customValidity) {
      this.internals.setValidity({customError: true}, this._customValidity);
    } else if (this.required && !this._value.events.length) {
      this.internals.setValidity({valueMissing: true}, 'Please add at least one event.');
    } else {
      this.internals.setValidity({});
    }
  }

  private get _sourceZone(): string {
    return this._value.timezone ?? '';
  }

  private get _displayZone(): string {
    if (this.displayTimezone === 'auto') return localTimezone();
    return this.displayTimezone || this._sourceZone;
  }

  private get _today(): DayNumber {
    return Math.floor(nowWall(this._displayZone) / MINUTES_IN_DAY);
  }

  private get _anchor(): DayNumber {
    return toDay(this.date) ?? this._today;
  }

  private get _window(): TimelineWindow {
    const start = Math.min(Math.max(Math.round(this.startHour), 0), 23) * 60;
    const end = Math.min(Math.max(Math.round(this.endHour), 1), 24) * 60;
    return [start, end <= start ? Math.min(start + 60, MINUTES_IN_DAY) : end];
  }

  private get _editable(): boolean {
    return !this.readonly && !this.disabled;
  }

  private get _views(): CalendarView[] {
    const views = this.views.filter(view => CALENDAR_VIEWS.includes(view));
    return views.length ? views : CALENDAR_VIEWS;
  }

  private get _view(): CalendarView {
    return this._views.includes(this.view) ? this.view : this._views[0];
  }

  private _navigate(view: CalendarView, day: DayNumber) {
    this._closePopup();
    this.view = view;
    this.date = formatDay(day);
    const {start, end} = this.visibleRange;
    this.emit('zn-calendar-navigate', {detail: {view, date: this.date, rangeStart: start, rangeEnd: end}});
  }

  private _step(direction: 1 | -1) {
    const anchor = this._anchor;
    const view = this._view;
    if (view === 'month') this._navigate('month', addMonths(anchor, direction));
    else this._navigate(view, anchor + direction * (view === 'week' ? 7 : 1));
  }

  private _handleViewChange(event: Event) {
    // The switch is a view control, so its own change event must not read as a value change.
    event.stopPropagation();
    const view = (event.target as ZnRadioGroup).value as CalendarView;
    if (view !== this._view) this._navigate(view, this._anchor);
  }

  /** A wall-clock minute in the display zone, written as the value stores it. */
  private _write(wall: number, allDay: boolean): string {
    if (allDay) return formatDay(Math.floor(wall / MINUTES_IN_DAY));
    return formatWall(convertWall(wall, this._displayZone, this._sourceZone));
  }

  private _commit(events: CalendarEvent[]) {
    this.events = events;
    this._syncFormValue();
    this.formControlController.updateValidity();
    this.emit('zn-change');
  }

  private _handleSelect(event: ModuleEvent<'calendar-select'>) {
    const {index, anchor} = event.detail;
    const selected = this._value.events[index];
    if (!selected || this.emit('zn-calendar-select', {detail: {event: {...selected}}}).defaultPrevented) return;

    const placed = placeEvents([selected], this._sourceZone, this._displayZone)[0];
    if (!placed) return;
    this._openPopup(anchor, {
      index,
      readonly: !this._editable || Boolean(selected.readonly),
      title: selected.title,
      data: {...selected},
      ...this._draftTimes(placed.start, placed.end, placed.allDay)
    });
  }

  private _handleCreate(event: ModuleEvent<'calendar-create'>) {
    const {start, end, allDay, anchor, click} = event.detail;
    if (!click || !this._dismissing) this._create(start, end, allDay, anchor);
  }

  /** Sets up an event from now on: at the next snap step today, or 09:00 on a later day in view. */
  private _handleNewEvent(event: MouseEvent) {
    const anchor = (event.currentTarget as HTMLElement).getBoundingClientRect();
    const view = this._view;
    const today = this._today;
    const shown = view === 'month'
      ? startOfMonth(this._anchor) === startOfMonth(today)
      : viewDays(view, this._anchor, this.weekStart).includes(today);
    const day = shown || this._anchor < today ? today : this._anchor;
    if (!shown && day === today) this._navigate(view, today);

    if (view === 'month') {
      this._create(day * MINUTES_IN_DAY, (day + 1) * MINUTES_IN_DAY, true, anchor);
      return;
    }
    const step = Math.max(1, this.snapMinutes);
    const start = day === today ? Math.ceil(nowWall(this._displayZone) / step) * step : day * MINUTES_IN_DAY + 9 * 60;
    this._create(start, start + 60, false, anchor);
  }

  private _create(start: number, end: number, allDay: boolean, anchor: DOMRect) {
    const detail = {start: this._write(start, allDay), end: this._write(end, allDay), allDay};
    if (this.emit('zn-calendar-create', {detail}).defaultPrevented) return;

    this._openPopup(anchor, {
      index: null,
      readonly: false,
      title: '',
      data: {}, ...this._draftTimes(start, end, allDay)
    });
  }

  /** Wall-clock minutes as the popup's field values. */
  private _draftTimes(start: number, end: number, allDay: boolean): Pick<EventDraft, 'allDay' | 'start' | 'end'> {
    if (!allDay) return {allDay, start: formatWall(start), end: formatWall(end)};
    const first = Math.floor(start / MINUTES_IN_DAY);
    return {allDay, start: formatDay(first), end: formatDay(Math.max(Math.ceil(end / MINUTES_IN_DAY) - 1, first))};
  }

  /** The draft's times as wall-clock minutes, or null when they don't make a forward range. */
  private _draftRange(draft: EventDraft): { start: number; end: number } | null {
    const start = draft.allDay ? (toDay(draft.start) ?? NaN) * MINUTES_IN_DAY : parseWall(draft.start);
    const end = draft.allDay ? ((toDay(draft.end) ?? NaN) + 1) * MINUTES_IN_DAY : parseWall(draft.end);
    return start === null || end === null || Number.isNaN(start) || Number.isNaN(end) || end <= start ? null : {
      start,
      end
    };
  }

  /** Controls in the `event-field` slot. `property` keys them, as a `name` would post them with the calendar's form. */
  private get _fieldControls(): FieldControl[] {
    return [...this.querySelectorAll<FieldControl>(':scope > [slot="event-field"][property]')];
  }

  private _fillFields(data: Record<string, unknown>) {
    for (const control of this._fieldControls) {
      const value = data[control.getAttribute('property')!];
      if (typeof control.checked === 'boolean') control.checked = Boolean(value);
      else control.value = value ?? '';
    }
  }

  /** Custom field values as people read them, for the read-only popup. */
  private _describeFields(data: Record<string, unknown>): { label: string; value: string }[] {
    return this._fieldControls.flatMap(control => {
      const name = control.getAttribute('property')!;
      const raw = data[name];
      if (raw === undefined || raw === null || raw === '' || raw === false) return [];

      const option = (value: unknown) =>
        control.querySelector(`zn-option[value="${CSS.escape(String(value))}"]`)?.textContent?.trim() || String(value);
      const value = raw === true ? 'Yes' : Array.isArray(raw) ? raw.map(option).join(', ') : option(raw);
      return [{label: control.getAttribute('label') || control.textContent?.trim() || name, value}];
    });
  }

  private _openPopup(anchor: DOMRect, draft: EventDraft) {
    this._popupRect = anchor;
    if (!draft.readonly) this._fillFields(draft.data);
    this._draft = draft;
    this._revealPopup = true;
    document.addEventListener('pointerdown', this._handleDocumentPointerDown, true);
  }

  private get _viewModule(): ZnCalendarMonth | ZnCalendarTimeGrid | null {
    return this.shadowRoot?.querySelector('zn-calendar-month, zn-calendar-time-grid') ?? null;
  }

  /**
   * The new event's placeholder or the selected event, so the popup sits beside it rather than over it. One
   * spread over several days is anchored by its last day, trimmed to the hours in view.
   */
  private _anchorRect(): DOMRect {
    const root = this._viewModule?.shadowRoot;
    const marked = root?.querySelectorAll(
      '.block--preview, .chip--placeholder, .block--selected, .chip--selected, .grid__more--selected');
    const last = marked?.[marked.length - 1];
    if (!last) return this._popupRect;

    const rect = last.getBoundingClientRect();
    const scroller = last.closest('.grid__scroll')?.getBoundingClientRect();
    if (!scroller) return rect;
    const top = Math.max(rect.top, scroller.top);
    return new DOMRect(rect.left, top, rect.width, Math.max(0, Math.min(rect.bottom, scroller.bottom) - top));
  }

  // zn-popup keeps its content hidden until it has been positioned, so the entrance and focus wait for that.
  private _handlePopupReposition() {
    if (!this._revealPopup) return;
    this._revealPopup = false;

    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.shadowRoot?.querySelector('.event-popup')?.animate(
      still ? [{opacity: 0}, {opacity: 1}] : [{opacity: 0, transform: 'scale(0.96)'}, {opacity: 1, transform: 'none'}],
      {duration: 150, easing: 'cubic-bezier(0.23, 1, 0.32, 1)'});
    this.shadowRoot?.querySelector<ZnInput | ZnButton>('.event-popup zn-input, .event-popup zn-button')?.focus();
  }

  /** Closes the popup, handing keyboard focus to the event at `returnTo`, or the title for `null`. */
  private _closePopup(returnTo?: number | null) {
    this._draft = null;
    document.removeEventListener('pointerdown', this._handleDocumentPointerDown, true);
    if (returnTo !== undefined) void this._focusEvent(returnTo);
  }

  /** Focuses the event at `index`, or the title when it isn't drawn, so focus never drops to the page. */
  private async _focusEvent(index: number | null) {
    await this.updateComplete;
    const view = this._viewModule;
    await view?.updateComplete;
    const target = index === null ? null : view?.shadowRoot?.querySelector<HTMLElement>(`button[data-index="${index}"]`);
    (target ?? this.shadowRoot?.querySelector<HTMLElement>('.calendar__title'))?.focus();
  }

  private _handleFocusOut = (event: FocusEvent) => {
    const next = event.relatedTarget as Node | null;
    if (!this._draft || !next || this.contains(next) || this.shadowRoot!.contains(next)) return;
    // Safari doesn't focus a clicked button: focus falls back to the nearest focusable ancestor instead.
    for (let node: Node | null = this.parentNode; node; node = node.parentNode ?? (node as ShadowRoot).host ?? null) {
      if (node === next) return;
    }
    this._closePopup();
  };

  private _handleDocumentPointerDown = (event: PointerEvent) => {
    // The popup host, not just its content, as a date picker's calendar is placed inside it.
    const path = event.composedPath();
    if (['zn-popup', 'zn-confirm'].some(tag => path.includes(this.shadowRoot?.querySelector(tag) as EventTarget))) return;

    this._closePopup();
    this._dismissing = true;
    document.addEventListener('pointerup', () => setTimeout(() => (this._dismissing = false)), {once: true});
  };

  private _updateDraft(patch: Partial<EventDraft>) {
    if (this._draft) this._draft = {...this._draft, ...patch};
  }

  private _toggleAllDay(allDay: boolean) {
    const draft = this._draft;
    if (!draft || draft.allDay === allDay) return;

    const startDay = draft.start.slice(0, 10);
    const endDay = draft.end.slice(0, 10);
    this._updateDraft(allDay
      ? {allDay, start: startDay, end: endDay < startDay ? startDay : endDay}
      : {allDay, start: `${startDay}T09:00`, end: `${endDay}T10:00`});
  }

  /** The popup's fields as event properties, or null while its times don't make a range. */
  private _draftFields(draft: EventDraft): Omit<CalendarEvent, 'id'> | null {
    const range = this._draftRange(draft);
    if (!range) return null;

    const custom = Object.fromEntries(this._fieldControls.map(control => {
      const value = typeof control.checked === 'boolean' ? control.checked : control.value;
      return [control.getAttribute('property')!, value === '' || value === false ? undefined : value];
    }));
    return {
      ...custom,
      title: draft.title.trim() || 'New event',
      start: this._write(range.start, draft.allDay),
      end: this._write(range.end, draft.allDay),
      allDay: draft.allDay || undefined
    };
  }

  private _saveDraft() {
    const draft = this._draft;
    const fields = draft && this._draftFields(draft);
    if (!draft || !fields) return;
    const events = this.events;

    if (draft.index === null) {
      events.push({...fields, id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`});
    } else if (events[draft.index]) {
      events[draft.index] = {...events[draft.index], ...fields};
    }

    this._closePopup(draft.index ?? events.length - 1);
    this._commit(events);
  }

  private _deleteDraft() {
    const index = this._draft?.index;
    if (index !== null && index !== undefined) void this._askRemove(index);
  }

  private async _askRemove(index: number) {
    const target = this._value.events[index];
    if (!target) return;
    this._deleting = target;
    await this.updateComplete;
    void this.shadowRoot!.querySelector<ZnConfirm>('zn-confirm')!.show();
  }

  private _confirmRemove(event: SubmitEvent) {
    event.preventDefault();
    const index = this._deleting ? this._value.events.indexOf(this._deleting) : -1;
    this._deleting = null;
    // The event after it takes its index.
    if (this._remove(index)) void this._focusEvent(index);
  }

  private _handlePopupKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      event.stopPropagation();
      this._closePopup(this._draft?.index ?? null);
    }
  }

  // Runs in capture so it can stop a slotted zn-input submitting the page's form, which it does on its own Enter.
  private _handlePopupEnter = {
    capture: true,
    handleEvent: (event: KeyboardEvent) => {
      if (event.key !== 'Enter' || (event.target as HTMLElement).localName !== 'zn-input') return;
      event.preventDefault();
      this._saveDraft();
    }
  };

  private _handleUpdate(event: ModuleEvent<'calendar-update'>) {
    const {index, start, end, allDay} = event.detail;
    const events = this.events;
    const target = events[index];
    if (!target) return;

    events[index] = {...target, start: this._write(start, allDay), end: this._write(end, allDay)};
    this._commit(events);
  }

  private _remove(index: number): boolean {
    const target = this._value.events[index];
    if (!target || this.emit('zn-calendar-delete', {detail: {event: {...target}}}).defaultPrevented) return false;

    this._commit(this._value.events.filter((_, position) => position !== index));
    // A listener may confirm first and remove it later through removeEvent(), with the popup still open.
    const open = this._draft?.index ?? -1;
    if (open === index) this._closePopup();
    else if (this._draft && open > index) this._draft = {...this._draft, index: open - 1};
    return true;
  }

  private _handleDelete(event: ModuleEvent<'calendar-delete'>) {
    void this._askRemove(event.detail.index);
  }

  private _handleOpenDay(event: ModuleEvent<'calendar-open-day'>) {
    this._navigate('day', event.detail.day);
    void this._focusEvent(null);
  }

  private _title(anchor: DayNumber): string {
    const format = (day: DayNumber, options: Intl.DateTimeFormatOptions) =>
      this.localize.date(dayDate(day), {...options, timeZone: 'UTC'});

    if (this._view === 'month') return format(anchor, {month: 'long', year: 'numeric'});
    if (this._view === 'day') return format(anchor, {dateStyle: 'full'});

    const days = viewDays('week', anchor, this.weekStart);
    return new Intl.DateTimeFormat(this.localize.lang(), {day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC'})
      .formatRange(dayDate(days[0]), dayDate(days[6]));
  }

  private _renderView(anchor: DayNumber) {
    const zone = this._displayZone;
    const draft = this._draft;
    const range = draft?.index === null ? this._draftRange(draft) : null;
    const pending = range && {...range, allDay: draft!.allDay};
    // The event being edited is drawn as the popup has it, until it is saved or the edit is dropped.
    const edit = draft?.readonly === false && draft.index !== null ? this._draftFields(draft) : null;
    const source = edit ? this._value.events.map((event, index) => (index === draft!.index ? {...event, ...edit} : event)) : this._value.events;
    const events = placeEvents(source, this._sourceZone, zone);
    const format = (minute: number) => formatClock(minute, this.timeFormat);
    const view = this._view;
    const openDay = this._views.includes('day') && view !== 'day';

    if (view === 'month') {
      return html`
        <zn-calendar-month .days=${monthGrid(anchor, this.weekStart)}
                           .anchor=${anchor}
                           .today=${this._today}
                           .events=${events}
                           .editable=${this._editable}
                           .format=${format}
                           .openDay=${openDay}
                           .pending=${pending}
                           .selected=${draft?.index ?? null}
                           @calendar-select=${this._handleSelect}
                           @calendar-delete=${this._handleDelete}
                           @calendar-create=${this._handleCreate}
                           @calendar-update=${this._handleUpdate}
                           @calendar-open-day=${this._handleOpenDay}></zn-calendar-month>`;
    }

    return html`
      <zn-calendar-time-grid .days=${viewDays(view, anchor, this.weekStart)}
                             .today=${this._today}
                             .events=${events}
                             .editable=${this._editable}
                             .format=${format}
                             .window=${this._window}
                             .step=${Math.max(1, this.snapMinutes)}
                             .now=${this.showNow ? nowWall(zone) : null}
                             .openDay=${openDay}
                             .pending=${pending}
                             .selected=${draft?.index ?? null}
                             @calendar-select=${this._handleSelect}
                             @calendar-delete=${this._handleDelete}
                             @calendar-create=${this._handleCreate}
                             @calendar-update=${this._handleUpdate}
                             @calendar-open-day=${this._handleOpenDay}></zn-calendar-time-grid>`;
  }

  private _renderPopup() {
    const draft = this._draft;
    if (!draft) return nothing;

    const valid = this._draftRange(draft) !== null;
    // The popup's own controls must not read as changes to the calendar's value.
    // Slotted fields change without touching the draft, so their edits redraw the preview here.
    const contain = (event: Event) => {
      event.stopPropagation();
      this.requestUpdate();
    };

    return html`
      <zn-popup .anchor=${this._popupAnchor}
                placement="right-start"
                strategy="fixed"
                distance="8"
                shift-padding="8"
                flip
                shift
                active
                @keydown=${this._handlePopupEnter}
                @zn-reposition=${this._handlePopupReposition}>
        <div part="popup"
             class="event-popup"
             role="dialog"
             aria-modal="false"
             aria-label=${draft.index === null ? 'New event' : draft.title || 'Event'}
             @keydown=${this._handlePopupKeyDown}
             @zn-change=${contain}
             @zn-input=${contain}>
          ${draft.readonly
            ? html`
              <h3 class="event-popup__title">${draft.title}</h3>
              <p class="event-popup__when">${this._describeDraft(draft)}</p>
              ${this._describeFields(draft.data).map(field => html`
                <div class="event-popup__field">
                  <span class="event-popup__label">${field.label}</span>
                  <span>${field.value}</span>
                </div>`)}
              <div class="event-popup__actions">
                <zn-button size="small" outline @click=${() => this._closePopup(draft.index)}>Close</zn-button>
              </div>`
            : html`
              <zn-input size="small"
                        label="Title"
                        placeholder="New event"
                        .value=${draft.title}
                        @zn-input=${(event: Event) => this._updateDraft({title: String((event.target as ZnInput).value)})}></zn-input>
              <zn-checkbox size="small"
                           .checked=${draft.allDay}
                           @zn-change=${(event: Event) => this._toggleAllDay((event.target as ZnCheckbox).checked)}>All
                day
              </zn-checkbox>
              <div class="event-popup__times">
                ${this._renderWhen('start', 'Starts', draft)}
                ${this._renderWhen('end', 'Ends', draft)}
              </div>
              ${this._fieldControls.length
                ? html`
                  <div class="event-popup__fields">
                    <slot name="event-field"></slot>
                  </div>`
                : nothing}
              ${valid ? nothing : html`<p class="event-popup__error" role="alert">The event must end after it starts.</p>`}
              <div class="event-popup__actions">
                ${draft.index === null
                  ? nothing
                  : html`
                    <zn-button size="small" color="error" text @click=${() => this._deleteDraft()}>Delete</zn-button>`}
                <span class="event-popup__spacer"></span>
                <zn-button size="small" outline @click=${() => this._closePopup(draft.index)}>Cancel</zn-button>
                <zn-button size="small" ?disabled=${!valid} @click=${() => this._saveDraft()}>Save</zn-button>
              </div>`}
        </div>
      </zn-popup>`;
  }

  /** A date picker for one end of the draft, with a time unless the event is all day. */
  private _renderWhen(key: 'start' | 'end', label: string, draft: EventDraft) {
    const [date, time] = draft[key].split('T');
    const day = date.split('-').reverse().join('/');
    const update = (event: Event) => this._setWhen(key, String((event.target as ZnDatepicker).value));

    return html`
      <zn-datepicker size="small"
                     label=${label}
                     format="dd/MM/yyyy"
                     format-time=${this.timeFormat === '12' ? 'hh:mm AA' : 'HH:mm'}
                     minutes-step=${Math.max(1, this.snapMinutes)}
                     ?time-picker=${!draft.allDay}
                     .value=${draft.allDay ? day : `${day} ${time}`}
                     @zn-input=${update}
                     @zn-change=${update}></zn-datepicker>`;
  }

  /** Writes the picker's `dd/MM/yyyy`, and its time when there is one, into one end of the draft. */
  private _setWhen(key: 'start' | 'end', value: string) {
    const draft = this._draft;
    const match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}):(\d{2})\s*([ap]m)?)?$/i.exec(value.trim());
    if (!draft || !match) return;

    const [, day, month, year, hours, minutes, period] = match;
    const date = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
    if (draft.allDay) {
      this._updateDraft({[key]: date});
      return;
    }

    const hour = period ? (Number(hours) % 12) + (period.toLowerCase() === 'pm' ? 12 : 0) : Number(hours);
    const time = hours ? `${String(hour).padStart(2, '0')}:${minutes}` : draft[key].split('T')[1];
    this._updateDraft({[key]: `${date}T${time}`});
  }

  /** The draft's dates and times written out, for the read-only popup. */
  private _describeDraft(draft: EventDraft): string {
    const range = this._draftRange(draft);
    if (!range) return '';

    const date = (wall: number) =>
      this.localize.date(dayDate(Math.floor(wall / MINUTES_IN_DAY)), {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        timeZone: 'UTC'
      });
    const time = (wall: number) => formatClock(((wall % MINUTES_IN_DAY) + MINUTES_IN_DAY) % MINUTES_IN_DAY, this.timeFormat);
    const lastDay = range.end - MINUTES_IN_DAY;

    if (draft.allDay) return lastDay > range.start ? `${date(range.start)} – ${date(lastDay)}` : date(range.start);
    return Math.floor(range.start / MINUTES_IN_DAY) === Math.floor((range.end - 1) / MINUTES_IN_DAY)
      ? `${date(range.start)}, ${time(range.start)} – ${time(range.end)}`
      : `${date(range.start)}, ${time(range.start)} – ${date(range.end)}, ${time(range.end)}`;
  }

  render() {
    const anchor = this._anchor;
    const views = this._views;

    return html`
      <div part="base" class=${this.disabled ? 'calendar calendar--disabled' : 'calendar'}>
        <div part="header" class="calendar__header">
          <zn-button class="calendar__today"
                     color="secondary"
                     outline
                     @click=${() => this._navigate(this._view, this._today)}>Today</zn-button>
          <div class="calendar__step">
            <zn-button icon="chevron-left@lu"
                       icon-size="18"
                       icon-button="small"
                       aria-label=${`Previous ${this._view}`}
                       plain
                       @click=${() => this._step(-1)}></zn-button>
            <zn-button icon="chevron-right@lu"
                       icon-size="18"
                       icon-button="small"
                       aria-label=${`Next ${this._view}`}
                       plain
                       @click=${() => this._step(1)}></zn-button>
            ${this._editable
              ? html`
                <zn-button class="calendar__new"
                           icon="plus@lu"
                           icon-size="18"
                           icon-button="small"
                           aria-label="New event"
                           plain
                           @click=${this._handleNewEvent}></zn-button>`
              : nothing}
          </div>
          <h2 class="calendar__title" tabindex="-1" aria-live="polite">${this._title(anchor)}</h2>
          ${this.noToggle || views.length < 2
            ? ''
            : html`
              <zn-radio-group class="calendar__views"
                              aria-label="Calendar view"
                              .value=${this._view}
                              segmented
                              @zn-change=${this._handleViewChange}
                              @zn-input=${(event: Event) => event.stopPropagation()}>
                ${views.map(view => html`
                  <zn-radio value=${view}>${VIEW_LABELS[view]}</zn-radio>`)}
              </zn-radio-group>`}
        </div>
        ${this._renderView(anchor)}
        ${this._renderPopup()}
        <zn-confirm type="error"
                    caption="Delete event"
                    content=${this._deleting ? `Delete "${this._deleting.title}"? This can't be undone.` : ''}
                    confirm-text="Delete">
          <form @submit=${this._confirmRemove}></form>
        </zn-confirm>
      </div>
    `;
  }
}
