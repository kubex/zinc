import {classMap} from "lit/directives/class-map.js";
import {type CSSResultGroup, html, type PropertyValues, unsafeCSS} from 'lit';
import {defaultValue} from "../../internal/default-value";
import {FormControlController} from "../../internal/form";
import {HasSlotController} from "../../internal/slot";
import {ifDefined} from "lit/directives/if-defined.js";
import {live} from "lit/directives/live.js";
import {property, query, state} from 'lit/decorators.js';
import {watch} from "../../internal/watch";
import AirDatepicker, {type AirDatepickerLocale, type AirDatepickerOptions} from "air-datepicker";
import ZincElement from '../../internal/zinc-element';
import ZnIcon from "../icon";
import ZnTooltip from "../tooltip";
import type {ZincFormControl} from '../../internal/zinc-element';

import airDatepickerStyles from '../../../scss/air-datapicker.scss';
import formControlStyles from '../../form-control.scss';
import styles from './datepicker.scss';

/**
 * @summary A date picker component with calendar popup and input validation.
 * @documentation https://zinc.style/components/datepicker
 * @status experimental
 * @since 1.0
 *
 * @dependency zn-icon
 * @dependency zn-tooltip
 *
 * @event zn-change - Emitted when the date value changes.
 * @event zn-input - Emitted when the input value changes.
 * @event zn-blur - Emitted when the input loses focus.
 * @event zn-focus - Emitted when the input gains focus.
 *
 * @slot label - The datepicker's label. Alternatively, you can use the `label` attribute.
 * @slot label-tooltip - Tooltip content for the label. Alternatively, you can use the `label-tooltip` attribute.
 * @slot context-note - Additional context text displayed above the input. Alternatively, you can use the `context-note` attribute.
 * @slot help-text - Help text displayed below the input. Alternatively, you can use the `help-text` attribute.
 * @slot prefix - Content to display before the input (in addition to the default calendar icon).
 * @slot suffix - Content to display after the input.
 *
 * @csspart base - The component's base wrapper.
 * @csspart form-control - The form control wrapper.
 * @csspart form-control-label - The label element.
 * @csspart form-control-input - The input wrapper.
 * @csspart form-control-help-text - The help text element.
 *
 * @property format - Date format using AirDatepicker tokens. Default: 'dd/MM/yyyy'
 *   Supported formats:
 *   - dd/MM/yyyy (31/12/2024) - Default
 *   - MM/dd/yyyy (12/31/2024)
 *   - yyyy-MM-dd (2024-12-31)
 *   - dd-MM-yyyy (31-12-2024)
 *   - yyyy/MM/dd (2024/12/31)
 *
 * @cssproperty --zn-input-* - Inherited input component CSS custom properties.
 * @cssproperty --zn-datepicker-inline-border-color - Border colour of the calendar in `inline` mode.
 */
export default class ZnDatepicker extends ZincElement implements ZincFormControl {
  static styles: CSSResultGroup = [unsafeCSS(formControlStyles), unsafeCSS(styles)];

  static dependencies = {
    'zn-icon': ZnIcon,
    'zn-tooltip': ZnTooltip
  }

  private readonly formControlController = new FormControlController(this, {
    assumeInteractionOn: ['zn-blur', 'zn-input']
  });
  private readonly hasSlotController = new HasSlotController(this, 'help-text', 'label', 'label-tooltip');

  @query('.input__control') input: HTMLInputElement;

  @state() private hasFocus = false;
  private escapeSwallowed = false;
  private typedSinceChange = false;

  @property() title = "" // make reactive pass through

  /** The name of the input, submitted as a name/value pair with form data. */
  @property() name: string = "";

  /** The current value of the input, submitted as a name/value pair with form data. */
  @property() value: any = '';

  /** The default value of the form control. Primarily used for resetting the form control. */
  @defaultValue() defaultValue: string = '';

  /** The inputs size **/
  @property({reflect: true}) size: 'small' | 'medium' | 'large' = 'medium';

  /** The inputs label. If you need to display HTML, use the `label` slot. **/
  @property() label: string = '';

  /** Text that appears in a tooltip next to the label. If you need to display HTML in the tooltip, use the
   * `label-tooltip` slot.
   * **/
  @property({attribute: 'label-tooltip'}) labelTooltip: string = '';

  /**
   * Text that appears above the input, on the right, to add additional context. If you need to display HTML
   * in this text, use the `context-note` slot instead
   */
  @property({attribute: 'context-note'}) contextNote: string = '';

  /** The input's help text. If you need to display HTML, use the `help-text` slot instead. **/
  @property({attribute: 'help-text'}) helpText: string = '';

  /** Disables the input **/
  @property({type: Boolean, reflect: true}) disabled: boolean = false;

  /** Placeholder text to show as a hint when the input is empty. */
  @property() placeholder: string = '';

  /** Makes the input read-only **/
  @property({type: Boolean, reflect: true}) readonly: boolean = false;

  /**
   * By default, form-controls are associated with the nearest containing `<form>` element. This attribute allows you
   * to place the form control outside a form and associate it with the form that has this `id`. The form must be
   * in the same document or shadow root for this to work.
   */
  @property({reflect: true}) form: string;

  @property({type: Boolean, reflect: true}) flush = false;

  /** Renders the calendar in place instead of a popup, hiding the text input. */
  @property({type: Boolean, reflect: true}) inline = false;

  /** Makes the input a required field. */
  @property({type: Boolean, reflect: true}) required = false;

  /** Short text shown next to the label, styled like the help text, e.g. `optional`. */
  @property({attribute: 'label-note'}) labelNote = '';

  /** Adds a clear button to the calendar for removing a selected date. **/
  @property({type: Boolean}) clearable = false;

  /** Makes the input a range picker. **/
  @property({type: Boolean}) range = false;

  /** Disallows selecting past dates. **/
  @property({type: Boolean, attribute: 'disable-past-dates'}) disablePastDates = false;

  /** Minimum date that can be selected. Overrides disable-past-dates if both are set. Accepts Date object or date string. **/
  @property({attribute: 'min-date'}) minDate?: string | Date;

  /** Maximum date that can be selected. Accepts Date object or date string. **/
  @property({attribute: 'max-date'}) maxDate?: string | Date;

  /**
   * Date format for display and input. Uses AirDatepicker format tokens.
   *
   * Common formats:
   * - 'dd/MM/yyyy' (31/12/2024) - Default, European style
   * - 'MM/dd/yyyy' (12/31/2024) - US style
   * - 'yyyy-MM-dd' (2024-12-31) - ISO style
   * - 'dd-MM-yyyy' (31-12-2024) - Alternative European
   * - 'yyyy/MM/dd' (2024/12/31) - Alternative ISO
   *
   * Format tokens:
   * - dd: Day with leading zero (01-31)
   * - MM: Month with leading zero (01-12)
   * - yyyy: Full year (2024)
   */
  @property() format: string = 'MM/dd/yyyy';

  /** Display time selector. **/
  @property({attribute: 'time-picker',type: Boolean, reflect: true}) timePicker?: boolean = false;

  /** Display only time selector, without date. **/
  @property({attribute: 'only-time'}) onlyTimepicker?: boolean = false;

  /**
   * Time format for display and input selector. Uses AirDatepicker format tokens.
   * Default : hh:mm AA
   *
   * Possible symbols:
   * h — hours in 12-hour mode
   * hh — hours in 12-hour mode with leading zero
   * H — hours in 24-hour mode
   * HH — hours in 24-hour mode with leading zero
   * m — minutes
   * mm — minutes with leading zero
   * aa — day period lower case
   * AA — day period upper case
   */
  @property({attribute: 'format-time'}) timeFormat?: string = "hh:mm AA";

  /** The minutes the time selector moves by. */
  @property({attribute: 'minutes-step', type: Number}) minutesStep = 1;

  /**
   * Overrides where the calendar popup is mounted. By default it renders at the document level
   * (or inside the containing dialog/popover) so it can't be clipped by ancestor shadow roots
   * or overflow containers — you rarely need to set this.
   */
  @property({attribute: 'container'}) container?: string | HTMLElement;

  private _instance: AirDatepicker<HTMLInputElement>;


  get timestamp(): number {
    const timestamp = (this.input.parentElement!.querySelector("#date-picker-timestamp")! as HTMLInputElement).value  ?? '';
    return Number(timestamp);
  }

  /** Gets the validity state object */
  get validity() {
    return this.input?.validity;
  }

  /** Gets the validation message */
  get validationMessage() {
    return this.input.validationMessage;
  }

  @watch('disabled', {waitUntilFirstUpdate: true})
  handleDisabledChange() {
    // Disabled form controls are always valid
    this.formControlController.setValidity(this.disabled);
  }

  @watch('value', {waitUntilFirstUpdate: true})
  async handleValueChange() {
    await this.updateComplete;
    this.formControlController.updateValidity();

    // Selecting rewrites the input, so a value still being typed waits for blur
    if (this._instance && this.value && !(this.typedSinceChange && this.value === this.input.value)) {
      const date = this.parseDate(String(this.value));
      if (date) {
        await this._instance.selectDate(date, {silent: true, updateTime: true});
        if (this.input.value) this.value = this.input.value;
      }
    } else if (this._instance && !this.value) {
      this._instance.clear({silent: true});
    }
  }

  @watch('clearable', {waitUntilFirstUpdate: true})
  @watch('format', {waitUntilFirstUpdate: true})
  @watch('range', {waitUntilFirstUpdate: true})
  @watch('minDate', {waitUntilFirstUpdate: true})
  @watch('maxDate', {waitUntilFirstUpdate: true})
  @watch('disablePastDates', {waitUntilFirstUpdate: true})
  @watch('timePicker', {waitUntilFirstUpdate: true})
  @watch('timeFormat', {waitUntilFirstUpdate: true})
  @watch('minutesStep', {waitUntilFirstUpdate: true})
  @watch('inline', {waitUntilFirstUpdate: true})
  handleDatepickerOptionsChange() {
    this.init();
  }

  /** Sets focus on the input. */
  focus(options?: FocusOptions) {
    this.input.focus(options);
  }

  /** Removes focus from the input. */
  blur() {
    this.input.blur();
  }

  /** Selects all the text in the input. */
  select() {
    this.input.select();
  }

  /** Checks the validity but does not show a validation message. Returns `true` when valid and `false` when invalid. */
  checkValidity(): boolean {
    return this.input.checkValidity();
  }

  /** Gets the associated form, if one exists. */
  getForm(): HTMLFormElement | null {
    return this.formControlController.getForm();
  }

  /** Checks for validity and shows the browser's validation message if the control is invalid. */
  reportValidity() {
    return this.input.reportValidity();
  }

  /** Sets a custom validation message. Pass an empty string to restore validity. */
  setCustomValidity(message: string) {
    this.input.setCustomValidity(message);
    this.formControlController.updateValidity();
  }

  init() {
    if (this._instance) {
      if (Object.prototype.hasOwnProperty.call(this._instance, 'destroy')) {
        this._instance.destroy();
      }
    }

    const inputElement = this.shadowRoot!.querySelector('input')! as HTMLInputElement;
    if (inputElement) {
      const timestampField = this.shadowRoot!.querySelector("#date-picker-timestamp")! as  HTMLElement;

      const options: AirDatepickerOptions = {
        locale: enLocale,
        inline: this.inline,
        dateFormat: this.format,
        range: this.range,
        toggleSelected: false,
        timepicker: this.timePicker,
        onlyTimepicker: this.onlyTimepicker,
        timeFormat: this.timeFormat,
        minutesStep: Math.max(1, this.minutesStep),
        container: this.container ?? this.getCalendarContainer(),
        altField: timestampField,
        onSelect: ({date}) => {
        if (this.timePicker || this.onlyTimepicker){
          // An inline calendar never hides, so there's no later event to report the time on
          if (this.inline) {
            this.handleChange();
          } else {
            // zn-change waits for the calendar to close, so each pick of a day or time is reported as input
            this.value = this.input.value;
            this.emit('zn-input');
          }
          return
        }
        if (date && !this.range) {
          this.hideCalendarKeepingFocus();
          this.handleChange();
        } else if (date && this.range && Array.isArray(date) && date.length === 2) {
           // For range selection, hide only after both dates are selected
           this.hideCalendarKeepingFocus();
           this.handleChange();
        }
        },
        onHide:(isAnimationComplete) => {
          if (!isAnimationComplete) {
            return
          }

          if (this.timePicker || this.onlyTimepicker){
            this.handleChange();
          }
        },
      };

      if (this.minDate) {
        options.minDate = typeof this.minDate === 'string' ? new Date(this.minDate) : this.minDate;
      } else if (this.disablePastDates) {
        options.minDate = this.normalizeDate(new Date());
      }

      if (this.maxDate) {
        options.maxDate = typeof this.maxDate === 'string' ? new Date(this.maxDate) : this.maxDate;
      }

      if (this.clearable) {
        options.buttons = ['clear'];
      }

      if (this.inline) {
        this.adoptCalendarStyles(this.shadowRoot!);
      }

      this._instance = new AirDatepicker(inputElement, options);

      const date = this.value && !this.range ? this.parseDate(String(this.value)) : null;
      if (date) {
        void this._instance.selectDate(date, {silent: true, updateTime: true});
      }
    }
  }

  /**
   * Resolves where the calendar should be mounted. By default AirDatepicker mounts it in a global
   * container on `document.body`, so ancestor shadow roots and overflow containers can't clip it.
   * However, when the datepicker is inside a top-layer element (a modal `<dialog>` or a popover),
   * a document-level calendar would render behind it and be inert, and inside a `role="dialog"`
   * panel a click on it would count as outside the panel and close it, so we mount inside that element.
   */
  private getCalendarContainer(): HTMLElement | undefined {
    const topLayer = this.findTopLayerAncestor();
    if (!topLayer) {
      return undefined;
    }

    let container = topLayer.querySelector<HTMLElement>(':scope > .zn-datepicker-container');
    if (!container) {
      container = document.createElement('div');
      container.className = 'air-datepicker-global-container zn-datepicker-container';
      // Fixed positioning escapes the top-layer element's overflow clipping; AirDatepicker
      // positions the calendar relative to this container's actual rect, so the math holds
      container.style.cssText = 'position: fixed; top: 0; left: 0;';
      topLayer.appendChild(container);
    }

    // Document-level calendar styles can't pierce a shadow root, so adopt them where needed
    const root = container.getRootNode();
    if (root instanceof ShadowRoot) {
      this.adoptCalendarStyles(root);
    }

    return container;
  }

  private adoptCalendarStyles(root: ShadowRoot) {
    const sheet = getAirDatepickerSheet();
    if (!root.adoptedStyleSheets.includes(sheet)) {
      root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
    }
  }

  /** Finds the closest `<dialog>`, popover or `role="dialog"` ancestor, crossing shadow DOM boundaries. */
  private findTopLayerAncestor(): HTMLElement | null {
    let node: Node | null = this.assignedSlot ?? this.parentNode;
    while (node) {
      if (node instanceof HTMLElement && (node.tagName === 'DIALOG' || node.hasAttribute('popover') || node.getAttribute('role') === 'dialog')) {
        return node;
      }
      node = (node as Element).assignedSlot ?? (node instanceof ShadowRoot ? node.host : node.parentNode);
    }
    return null;
  }

  private handleInput(event?: InputEvent) {
    const originalValue = this.input.value;
    const cursorPosition = this.input.selectionStart || 0;
    const separator = this.getFormatSeparator();

    // Remove any invalid characters (keep only digits and the separator), and shape the date part
    let formattedValue: string;
    if (this.onlyTimepicker) {
      formattedValue = originalValue.replace(TIME_CHARS, '');
    } else {
      const validCharPattern = new RegExp(`[^0-9${this.escapeRegex(separator)}]`, 'g');
      const [date, ...time] = this.timePicker ? originalValue.split(' ') : [originalValue];
      formattedValue = this.autoFormatDate(date.replace(validCharPattern, ''), separator);
      if (time.length) formattedValue += ` ${time.join(' ').replace(TIME_CHARS, '')}`;
    }

    if (originalValue !== formattedValue) {
      this.input.value = formattedValue;

      // Adjust the cursor position if a separator was auto-inserted
      if (formattedValue.length > originalValue.length && event?.inputType === 'insertText') {
        const newCursorPos = cursorPosition + (formattedValue.length - originalValue.length);
        this.input.setSelectionRange(newCursorPos, newCursorPos);
      } else {
        this.input.setSelectionRange(cursorPosition, cursorPosition);
      }
    }

    this.value = this.input.value;
    this.formControlController.updateValidity();
    this.typedSinceChange = true;
    this.emit('zn-input');
  }

  private handleChange() {
    this.typedSinceChange = false;
    this.value = this.input.value;
    this.emit('zn-change');
  }

  private handleInvalid(event: Event) {
    this.formControlController.setValidity(false);
    this.formControlController.emitInvalidEvent(event);
  }

  private handleKeyDown(event: KeyboardEvent) {
    if (this._instance && this._instance.visible) {
      // AirDatepicker's own Escape handler would hide through its blurring hide()
      if (event.key === 'Escape' && !this.inline) {
        event.stopImmediatePropagation();
        this.hideCalendarKeepingFocus();
      }
      return;
    }

    // The calendar only opens on focus, so a focused field needs another way to reopen it
    if (event.key === 'ArrowDown' && this._instance && !this.inline) {
      event.preventDefault();
      this._instance.show();
      return;
    }

    // The first Escape stays in the field so it doesn't also dismiss a containing popup; a repeat bubbles
    if (event.key === 'Escape') {
      if (!this.escapeSwallowed) {
        this.escapeSwallowed = true;
        event.stopPropagation();
      }
      return;
    }
    this.escapeSwallowed = false;

    // Allow navigation and control keys
    const allowedKeys = [
      'Backspace', 'Delete', 'Tab', 'Escape', 'Enter',
      'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown',
      'Home', 'End'
    ];

    // Allow Ctrl/Cmd shortcuts
    if (event.ctrlKey || event.metaKey) {
      return;
    }

    // Allow allowed navigation keys
    if (allowedKeys.includes(event.key)) {
      return;
    }

    // Allow digits and the format separator, and a time's characters when there is one
    const separator = this.getFormatSeparator();
    const allowedPattern = new RegExp(`^[0-9${this.escapeRegex(separator)}]$`);

    if (allowedPattern.test(event.key) || ((this.timePicker || this.onlyTimepicker) && /^[0-9: apmAPM]$/.test(event.key))) {
      return;
    }

    event.preventDefault();
  }

  private handlePaste(event: ClipboardEvent) {
    const pastedText = event.clipboardData?.getData('text') || '';

    // Only allow digits, the format separator, and whitespace
    const separator = this.getFormatSeparator();
    const time = this.timePicker || this.onlyTimepicker ? ':apmAPM' : '';
    const allowedPattern = new RegExp(`^[0-9${this.escapeRegex(separator)}${time}\\s]*$`);

    if (!allowedPattern.test(pastedText)) {
      event.preventDefault();
    }
  }

  // AirDatepicker's hide() blurs its input, and refocusing would reopen the calendar
  // shortcut: toggles AirDatepicker's private elIsInput (v3.6), recheck on upgrade
  private hideCalendarKeepingFocus() {
    // hide() on a closed calendar throws, as its element is already detached
    if (this.inline || !this._instance.visible) return;
    const instance = this._instance as unknown as {elIsInput: boolean};
    const elIsInput = instance.elIsInput;
    instance.elIsInput = false;
    try {
      this._instance.hide();
    } finally {
      // left false, AirDatepicker renders the calendar inside the input and it never shows again
      instance.elIsInput = elIsInput;
    }
  }

  private handleInputClick() {
    if (this._instance && !this._instance.visible) {
      this._instance.show();
    }
  }

  // mousedown default would blur the input, and AirDatepicker hides the calendar on blur
  private handleIconMouseDown(event: MouseEvent) {
    event.preventDefault();
  }

  private handleIconClick() {
    if (this.disabled) return;
    this.input.focus();
    this.handleInputClick();
  }

  private handleBlur() {
    if (this._instance && this._instance.visible) {
      return;
    }

    if (!this.input.value || this.input.value.trim() === '') {
      return;
    }

    // AirDatepicker joins a range with ", "
    const parts = this.range ? this.input.value.split(',').map(part => part.trim()) : [this.input.value];
    const dates = parts.map(part => this.parseDate(part));
    if (parts.length > (this.range ? 2 : 1) || dates.some(date => !date || !this.isDateInRange(date))) {
      this.clearInvalidDate();
      return;
    }

    if (!this._instance) {
      return;
    }

    const selected = this._instance.selectedDates;
    const isSynced = selected.length === dates.length && dates.every((date, i) => date!.getTime() === selected[i].getTime());

    // onSelect emits zn-change
    if (!isSynced) {
      // selecting several dates at once fires onSelect once per date
      this._instance.clear({silent: true});
      this._instance.selectDate(dates.slice(0, -1) as Date[], {silent: true, updateTime: true});
      // With a time, onSelect only reports input, so the change is reported once it has been applied
      void this._instance.selectDate(dates[dates.length - 1]!, {updateTime: true}).then(() => {
        if (this.timePicker || this.onlyTimepicker) this.handleChange();
      });
    } else if (this.typedSinceChange) {
      this.handleChange();
    }
  }

  private parseDate(value: string): Date | null {
    if (this.onlyTimepicker) {
      return this.withTime(this.normalizeDate(new Date()), value.trim());
    }

    const [datePart, ...timePart] = value.trim().split(/\s+/);
    if (timePart.length && !this.timePicker) {
      return null;
    }

    const parsed = this.parseDateString(datePart);
    if (!parsed) {
      return null;
    }

    const {day, month, year} = parsed;
    const date = new Date(year, month - 1, day);

    // Date rolls impossible parts over (13/45/2026 becomes 14 Feb 2027)
    if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
      return null;
    }

    this.normalizeDate(date);
    return timePart.length ? this.withTime(date, timePart.join(' ')) : date;
  }

  /** Sets a time such as `09:30`, `9:30 pm` or `21:30` on the date, or null when it isn't one. */
  private withTime(date: Date, time: string): Date | null {
    const match = /^(\d{1,2}):(\d{2})\s*([ap]m)?$/i.exec(time);
    if (!match) {
      return null;
    }

    const minutes = Number(match[2]);
    const period = match[3]?.toLowerCase();
    let hours = Number(match[1]);
    if (period ? hours < 1 || hours > 12 : hours > 23) {
      return null;
    }
    if (period) {
      hours = (hours % 12) + (period === 'pm' ? 12 : 0);
    }
    if (minutes > 59) {
      return null;
    }

    date.setHours(hours, minutes);
    return date;
  }

  private parseDateString(value: string): { day: number; month: number; year: number } | null {
    const separator = this.getFormatSeparator();

    // Create regex pattern based on format
    // Convert AirDatepicker format tokens to regex
    const escapedSeparator = this.escapeRegex(separator);
    const formatPattern = this.format
      .replace(/dd/g, '(\\d{1,2})')
      .replace(/MM/g, '(\\d{1,2})')
      .replace(/yyyy/g, '(\\d{4})')
      .replace(new RegExp(escapedSeparator, 'g'), escapedSeparator);

    const regex = new RegExp(`^${formatPattern}$`);
    const match = value.match(regex);

    if (!match) {
      return null;
    }

    // Determine which capture group corresponds to which date part
    const formatParts = this.format.split(separator);
    let dayIndex = -1;
    let monthIndex = -1;
    let yearIndex = -1;

    formatParts.forEach((part, index) => {
      if (part === 'dd') dayIndex = index + 1;
      if (part === 'MM') monthIndex = index + 1;
      if (part === 'yyyy') yearIndex = index + 1;
    });

    if (dayIndex === -1 || monthIndex === -1 || yearIndex === -1) {
      return null;
    }

    return {
      day: parseInt(match[dayIndex]),
      month: parseInt(match[monthIndex]),
      year: parseInt(match[yearIndex])
    };
  }

  private isDateInRange(date: Date): boolean {
    let minDate: Date | undefined;
    let maxDate: Date | undefined;

    // Determine minDate
    if (this.minDate) {
      minDate = typeof this.minDate === 'string' ? new Date(this.minDate) : new Date(this.minDate);
      this.normalizeDate(minDate);
    } else if (this.disablePastDates) {
      minDate = this.normalizeDate(new Date());
    }

    // Determine maxDate
    if (this.maxDate) {
      maxDate = typeof this.maxDate === 'string' ? new Date(this.maxDate) : new Date(this.maxDate);
      this.normalizeDate(maxDate);
    }

    // Compared by day, so a time on the last allowed day is still in range
    const day = this.normalizeDate(new Date(date));
    return !((minDate && day < minDate) || (maxDate && day > maxDate));
  }

  private clearInvalidDate() {
    this.input.value = '';
    this.value = '';
    if (this._instance) {
      this._instance.clear();
    }
    this.formControlController.updateValidity();
  }

  private getFormatSeparator(): string {
    const match = this.format.match(/[^dMy]/);
    return match ? match[0] : '/';
  }

  private escapeRegex(str: string): string {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  private normalizeDate(date: Date): Date {
    date.setHours(0, 0, 0, 0);
    return date;
  }

  private autoFormatDate(value: string, separator: string): string {
    const digitsOnly = value.replace(new RegExp(`\\${separator}`, 'g'), '');

    // Get format structure (e.g., "dd/MM/yyyy" -> [2, 2, 4])
    const formatParts = this.format.split(separator);
    const lengths = formatParts.map(part => part.length);

    let formatted = '';
    let digitIndex = 0;

    for (let i = 0; i < lengths.length; i++) {
      const partLength = lengths[i];
      const partValue = digitsOnly.substring(digitIndex, digitIndex + partLength);

      if (partValue) {
        formatted += partValue;
        digitIndex += partLength;

        if (i < lengths.length - 1 && digitIndex < digitsOnly.length) {
          formatted += separator;
        }
      }
    }

    return formatted;
  }

  updated(_changedProperties: PropertyValues) {
    super.updated(_changedProperties);
  }

  firstUpdated(){
    this.init();
  }

  render() {
    const hasLabelSlot = this.hasSlotController.test('label');
    const hasLabelTooltipSlot = this.hasSlotController.test('label-tooltip');
    const hasContextNoteSlot = this.hasSlotController.test('context-note');
    const hasHelpTextSlot = this.hasSlotController.test('help-text');
    const hasLabel = this.label ? true : hasLabelSlot;
    const hasLabelTooltip = this.labelTooltip ? true : hasLabelTooltipSlot;
    const hasContextNote = this.contextNote ? true : hasContextNoteSlot;
    const hasHelpText = this.helpText ? true : hasHelpTextSlot;

    return html`
      <div part="form-control"
           class="${classMap({
             'form-control': true,
             'form-control--small': this.size === 'small',
             'form-control--medium': this.size === 'medium',
             'form-control--large': this.size === 'large',
             'form-control--has-label': hasLabel,
             'form-control--has-label-tooltip': hasLabelTooltip,
             'form-control--has-context-note': hasContextNote,
             'form-control--has-help-text': hasHelpText,
           })}">

        <label part="form-control-label" class="form-control__label" for="input"
               aria-hidden=${hasLabel ? 'false' : 'true'}>
          <slot name="label">${this.label}</slot>

          ${hasLabelTooltip
            ? html`
              <zn-tooltip class="form-control--label-tooltip">
                <div slot="content">
                  <slot name="label-tooltip">${this.labelTooltip}</slot>
                </div>
                <zn-icon src="info@lu" size="16"></zn-icon>
              </zn-tooltip>`
            : ''}
          ${this.labelNote ? html`<span class="form-control__label-note">${this.labelNote}</span>` : ''}
        </label>

        ${hasContextNote
          ? html`
            <span class="form-control__label-context-note"><slot name="context-note">${this.contextNote}</slot></span>`
          : ''}

        <div part="form-control-input" class=${classMap({
          "form-control-input": true,
          "form-control-input--flush": this.flush
        })}>
          <div part="base"
               class=${classMap({
                 'input': true,
                 'input--standard': true,
                 'input--small': this.size === 'small',
                 'input--medium': this.size === 'medium',
                 'input--large': this.size === 'large',
                 'input--disabled': this.disabled,
                 'input--focused': this.hasFocus,
                 'input--empty': !this.value,
               })}>

            <span part="prefix" class="input__prefix">
              <span class="input__prefix-default"
                    @mousedown=${this.handleIconMouseDown}
                    @click=${this.handleIconClick}>
                <zn-icon src="calendar@lu" size="18"></zn-icon>
              </span>
              <slot name="prefix"></slot>
            </span>

            <input id="date-picker"
                   class="input__control"
                   type="text"
                   title=${this.title /* An empty title prevents browser validation tooltips from appearing on hover */}
                   name=${ifDefined(this.name)}
                   autocomplete="off"
                   ?disabled=${this.disabled}
                   ?readonly=${this.readonly}
                   ?required=${this.required}
                   placeholder=${ifDefined(this.placeholder)}
                   .value=${live(this.value)}
                   ?autofocus=${this.autofocus}
                   spellcheck=${this.spellcheck}
                   aria-describedby="help-text"
                   @input=${this.handleInput}
                   @invalid=${this.handleInvalid}
                   @keydown=${this.handleKeyDown}
                   @click=${this.handleInputClick}
                   @paste=${this.handlePaste}
                   @blur=${this.handleBlur}>
            <input id="date-picker-timestamp" type="hidden">
            <span part="suffix" class="input__suffix">
              <slot name="suffix"></slot>
            </span>
          </div>
        </div>

        <div
          part="form-control-help-text"
          id="help-text"
          class="form-control__help-text"
          aria-hidden=${hasHelpText ? 'false' : 'true'}>
          <slot name="help-text">${this.helpText}</slot>
        </div>
      </div>`
  }
}

let airDatepickerSheet: CSSStyleSheet | undefined;

function getAirDatepickerSheet(): CSSStyleSheet {
  if (!airDatepickerSheet) {
    airDatepickerSheet = new CSSStyleSheet();
    airDatepickerSheet.replaceSync(String(airDatepickerStyles));
  }
  return airDatepickerSheet;
}

// Anything that can't appear in a time such as `09:30 PM`
const TIME_CHARS = /[^0-9:apmAPM ]/g;

const enLocale: Partial<AirDatepickerLocale> = {
  days: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  daysShort: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  daysMin: ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'],
  months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  monthsShort: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  today: 'Today',
  clear: 'Clear',
  dateFormat: 'MM/dd/yyyy',
  timeFormat: 'hh:ii aa',
  firstDay: 0
};
