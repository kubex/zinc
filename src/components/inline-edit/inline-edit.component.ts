import { classMap } from "lit/directives/class-map.js";
import { ConditionalController } from "../../internal/conditional";
import { type CSSResultGroup, html, type HTMLTemplateResult, type PropertyValues, unsafeCSS } from 'lit';
import { defaultValue } from "../../internal/default-value";
import { FormControlController } from "../../internal/form";
import { HasSlotController } from "../../internal/slot";
import { ifDefined } from "lit/directives/if-defined.js";
import { parseSlashItems, type SlashMenuItem } from "../slash-menu";
import { property, query, state } from 'lit/decorators.js';
import { watch } from "../../internal/watch";
import ZincElement from '../../internal/zinc-element';
import ZnSelect from "../select";
import type { ZincFormControl } from '../../internal/zinc-element';
import type ZnInput from "../input";

import formElementStyles from '../../../scss/shared/_form-elements.scss';
import styles from './inline-edit.scss';

/**
 * @summary Inline edits let users change a value in place, switching between view and edit modes.
 * @documentation https://zinc.style/components/inline-edit
 * @status experimental
 * @since 1.0
 *
 * @slot - Default slot. When `input-type` is `select`, accepts `zn-option` elements to define select options. If provided, takes precedence over the `options` property.
 * @slot help-text - Text that describes how to use the input. Alternatively, you can use the `help-text` attribute.
 *
 * @cssproperty --zn-inline-edit-hover-background - The fill behind a field while hovered or focused.
 * @cssproperty --zn-inline-edit-bleed - How far the hover fill extends past the left edge of the value.
 * @cssproperty --zn-inline-edit-underline-color - The dotted underline marking an editable value at rest.
 */
export default class ZnInlineEdit extends ZincElement implements ZincFormControl {
  static styles: CSSResultGroup = [unsafeCSS(formElementStyles), unsafeCSS(styles)];

  private readonly formControlController = new FormControlController(this, {
    defaultValue: (control: ZnInlineEdit) => control.defaultValue,
    value: (control: ZnInlineEdit) => {
      if (control.multiple) {
        const val = typeof control.value === 'string'
          ? control.value.split(' ').filter(v => v !== '')
          : control.value;
        return val.length > 0 ? val : '';
      }
      return control.value;
    },
  });
  private readonly hasSlotController = new HasSlotController(this, 'help-text', '[default]');
  private readonly conditionalController = new ConditionalController(this);

  @property() value: string | string[] = '';

  @property() name: string;

  @property({ reflect: true }) placeholder: string;

  @property({ attribute: 'edit-text' }) editText: string;

  /**
   * A masked value (e.g. `j***@example.com`) shown in place of the input when not editing. Hovering reveals the
   * real value via an embedded `zn-reveal`. The real `value` is still what gets edited and submitted.
   */
  @property({ attribute: 'display-value' }) displayValue: string = '';

  /**
   * When set, the edit input starts empty instead of pre-filled with the current value. Cancelling restores the
   * original value. Useful with `display-value` when the real value shouldn't be pre-filled into the input.
   */
  @property({ type: Boolean, attribute: 'clear-on-edit' }) clearOnEdit: boolean = false;

  @property() conditional = '';

  /**
   * Ids or names of controls that must have a value before this one becomes
   * usable, comma separated.
   */
  @property() requires = '';

  @property({ type: Boolean }) disabled: boolean

  @property({ type: Boolean }) inline: boolean

  @property({ type: Boolean, reflect: true }) padded: boolean

  /** Edits a title in place: the value keeps the surrounding text's font and sizes to fit. */
  @property({ type: Boolean, reflect: true }) heading: boolean

  @property({ reflect: true }) size: 'small' | 'medium' | 'large' = 'medium';

  @property({ type: Boolean }) required: boolean

  @property() pattern: string;

  @property({ type: Boolean, reflect: true }) multiple: boolean;

  @property({ type: Boolean }) clearable: boolean;

  @property() min: string | number;

  @property() max: string | number;

  @property() step: number | 'any';

  @property({ attribute: "input-type" }) inputType: 'select' | 'text' | 'data-select' | 'number' | 'textarea' = 'text';
  @property({ attribute: "textarea-rows", type: Number }) textareaRows: 1;

  /**
   * Quick insertions offered by the slash menu of a `text` or `textarea` input. Accepts a JSON array of items, or
   * the shorthand `Brand name={{BRAND_NAME}}, Support email={{SUPPORT_EMAIL}}`.
   */
  @property({
    attribute: 'slash-items',
    converter: {
      fromAttribute: (value: string) => parseSlashItems(value),
      toAttribute: (value: SlashMenuItem[]) => JSON.stringify(value)
    }
  })
  slashItems: SlashMenuItem[] = [];

  /** Names of item sets registered with `registerSlashMenuPreset`, comma separated. */
  @property({ attribute: 'slash-preset' }) slashPreset = '';

  /** The characters that open the slash menu. */
  @property({ attribute: 'slash-trigger' }) slashTrigger = '/';

  /** The name the slash menu's list is announced by. */
  @property({ attribute: 'slash-heading' }) slashHeading = 'Insert';

  /** Hides the insertion keys normally shown against the slash menu's items. */
  @property({ attribute: 'slash-hide-keys', type: Boolean }) slashHideKeys = false;

  /** Lists the slash menu items most recently chosen here above the rest, remembered under this key. */
  @property({ attribute: 'slash-recent-key' }) slashRecentKey = '';

  /** Resolves additional slash menu items each time the menu opens. JavaScript only. */
  @property({ attribute: false }) slashItemsProvider?: (query: string) => SlashMenuItem[] | Promise<SlashMenuItem[]>;

  @property({ type: Object }) options: { [key: string]: string } = {};

  @property({ attribute: 'provider' }) selectProvider: string;

  @property({ attribute: 'icon-position', type: Boolean }) iconPosition: 'start' | 'end' | 'none' = 'none';

  /**
   * The URL to fetch options from. When set , the component fetches JSON from this URL and renders the results as
   * options. The expected format is an array of objects with `key` and `value` properties:
   * `[{"key": "us", "value": "United States"}, ...]`
   * When not set, the component works exactly as before using slotted `<zn-option>` elements.
   * Only works with type select.
   */
  @property({ attribute: 'data-uri' }) dataUri: string;

  /**
   * Context data to send as a header when fetching options from the URL specified by the `src` property.
   */
  @property({ attribute: 'context-data' }) contextData: string;

  /** Enables search/filtering on select inputs. */
  @property({ type: Boolean }) search: boolean;

  /**
   * Allows entering values that aren't in the options list on select inputs ("free text"). Setting this implies
   * `input-type="select"` (unless a data `provider` is used) and forwards the behavior to the inner `<zn-select>`.
   */
  @property({ type: Boolean, attribute: 'free-text' }) freeText: boolean;

  /** The input's help text. If you need to display HTML, use the `help-text` slot instead. **/
  @property({ attribute: 'help-text' }) helpText: string = '';

  /** The text direction for the input (ltr or rtl) **/
  @property() dir: 'ltr' | 'rtl' | 'auto' = 'auto';

  /**
   * Specifies what permission the browser has to provide assistance in filling out form field values. Refer to
   * [this page on MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/autocomplete) for available values.
   */
  @property() autocomplete: string;

  @state() private hasFocus: boolean;

  @state() private isEditing: boolean;

  @state() private textScrolledToEnd = false;

  private _valueBeforeEdit: string | string[];
  private _editStartValue: string | string[];

  @query('.ai__input') input: ZnInput | ZnSelect;

  @defaultValue('value') defaultValue: string | string[];

  // Validity delegates to the inner control, so "updated" must include its first render
  protected override async getUpdateComplete(): Promise<boolean> {
    const result = await super.getUpdateComplete();
    await this.input?.updateComplete;
    return result;
  }

  get validity(): ValidityState {
    return this.input?.validity;
  }

  get validationMessage(): string {
    return this.input.validationMessage;
  }

  checkValidity(): boolean {
    return this.input.checkValidity();
  }

  getForm(): HTMLFormElement | null {
    return this.formControlController.getForm();
  }

  reportValidity(): boolean {
    return this.input.reportValidity();
  }

  setCustomValidity(message: string): void {
    this.input.setCustomValidity(message);
  }

  connectedCallback() {
    super.connectedCallback();
    document.addEventListener('keydown', this.escKeyHandler);
    document.addEventListener('keydown', this.submitKeyHandler);
    document.addEventListener('click', this.mouseEventHandler);
    this.addEventListener('mousedown', this.captureMouseDown, { capture: true });
    this.addEventListener('keydown', this.captureKeyDown, { capture: true });
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    document.removeEventListener('keydown', this.escKeyHandler);
    document.removeEventListener('keydown', this.submitKeyHandler);
    document.removeEventListener('click', this.mouseEventHandler);
    this.removeEventListener('mousedown', this.captureMouseDown, true);
    this.removeEventListener('keydown', this.captureKeyDown, true);
  }

  async firstUpdated() {
    await this.updateComplete;
    this.sizeHeading();
    // Measured in a fallback font until the title's web font arrives
    if (this.heading) document.fonts.ready.then(() => this.sizeHeading());
    this.input.addEventListener('onclick', this.handleEditClick);
    this.conditionalController.setup();
  }

  protected willUpdate(changedProperties: PropertyValues) {
    if (changedProperties.has('value') || changedProperties.has('multiple')) {
      if (this.multiple && typeof this.value === 'string') {
        this.value = this.value.split(' ').filter(v => v !== '');
      } else if (!this.multiple && Array.isArray(this.value)) {
        this.value = (this.value as string[]).join(' ');
      }
    }
  }

  @watch('value', { waitUntilFirstUpdate: true })
  async handleValueChange() {
    await this.updateComplete;
    this.formControlController.updateValidity();
    this.sizeHeading();
  }

  private static measure?: CanvasRenderingContext2D | null;

  // A heading is as wide as its text. Measured rather than left to CSS field-sizing, which not every browser has.
  private sizeHeading() {
    const control = this.textControl;
    if (!this.heading || !control) return;
    const context = ZnInlineEdit.measure ??= document.createElement('canvas').getContext('2d');
    if (!context) return;
    const style = getComputedStyle(control);
    context.font = style.font;
    context.letterSpacing = style.letterSpacing;
    const width = context.measureText(control.value || control.placeholder).width;
    this.style.setProperty('--ai-heading-text-width', `${Math.ceil(width) + 1}px`);
  }

  @watch('isEditing', { waitUntilFirstUpdate: true })
  async handleIsEditingChange() {
    await this.updateComplete;
    if (this.input instanceof ZnSelect && !this.isEditing) {
      await this.input.hide();
    }
    if (this.isEditing) {
      // Masked fields hide the input until now, and the edit button holds focus itself
      if (!this.input.matches(':focus-within')) this.input.focus();
      // Renaming a title replaces it more often than it amends it
      if (this.heading) this.textControl?.select();
      this.textControl?.addEventListener('scroll', this.updateTextScrolledToEnd);
      this.updateTextScrolledToEnd();
    }
    this.conditionalController.check();
  }

  private get textControl(): HTMLInputElement | HTMLTextAreaElement | undefined {
    const control: unknown = (this.input as Partial<ZnInput> | undefined)?.input;
    return control instanceof HTMLInputElement || control instanceof HTMLTextAreaElement ? control : undefined;
  }

  // The fade under the actions signals text continuing beneath them, so it goes once the end is in view
  updateTextScrolledToEnd = () => {
    const control = this.textControl;
    this.textScrolledToEnd = !!control && control.scrollLeft + control.clientWidth >= control.scrollWidth - 1;
  };

  private startEditing() {
    if (this.disabled || this.isEditing) return;
    this._valueBeforeEdit = this.value;
    if (this.clearOnEdit) {
      this.value = this.multiple ? [] : '';
    }
    this._editStartValue = this.value;
    this.isEditing = true;
  }

  /** Leaves edit mode when nothing was changed; an edit in progress stays open. */
  private cancelIfUnchanged() {
    if (!this.isEditing) return;
    const hasChanged = Array.isArray(this.value)
      ? JSON.stringify(this.value) !== JSON.stringify(this._editStartValue)
      : this.value !== this._editStartValue;

    if (!hasChanged) {
      this.isEditing = false;
      this.value = this._valueBeforeEdit;
      this.input.blur();
    }
  }

  mouseEventHandler = (e: MouseEvent) => {
    if (!this.contains(e.target as Node)) {
      this.cancelIfUnchanged();
    }
  };

  // Any route into the control (click, Tab, autofill) is an edit, so the field never takes a caret at rest
  handleFocusIn = () => {
    this.startEditing();
  };

  // Deferred: focus briefly lands nowhere while edit-mode buttons re-render, and that isn't leaving
  handleFocusOut = () => {
    requestAnimationFrame(() => {
      if (!this.containsFocus()) this.cancelIfUnchanged();
    });
  };

  // :focus-within misses a pressed select option, though the active-element chain passes through us
  private containsFocus() {
    for (let el = document.activeElement; el; el = el.shadowRoot?.activeElement ?? null) {
      if (el === this) return true;
    }
    return false;
  }

  escKeyHandler = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && this.isEditing) {
      this.isEditing = false;
      this.value = this._valueBeforeEdit;
      this.input.blur();
    }
  };

  submitKeyHandler = (e: KeyboardEvent) => {
    // A textarea keeps plain Enter for new lines, so it saves on ⌘/Ctrl+Enter instead
    const saves = this.inputType === 'textarea' ? e.metaKey || e.ctrlKey : !e.shiftKey;
    if (e.key === 'Enter' && this.isEditing && saves) {
      this.isEditing = false;
      this.emit('zn-submit', { detail: { value: this.value, element: this } });
      this.formControlController.submit();
      this.input.blur();
    }
  }

  captureMouseDown = (e: MouseEvent) => {
    if (this.disabled && !this.isEditing) {
      e.stopPropagation();
    }
  }

  captureKeyDown = (e: KeyboardEvent) => {
    if (this.disabled && !this.isEditing) {
      e.stopPropagation();
      e.preventDefault();
    }
  }

  handleEditClick = (e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    this.startEditing();
  }

  handleSubmitClick = (e: MouseEvent) => {
    e.preventDefault();
    this.isEditing = false;
    this.emit('zn-submit', { detail: { value: this.value, element: this } });
    this.formControlController.submit();
  };

  handleCancelClick = (e: MouseEvent) => {
    e.preventDefault();
    this.isEditing = false;
    this.value = this._valueBeforeEdit;
  };

  handleBlur = () => {
    this.hasFocus = false;
  };

  handleInput = (e: Event) => {
    if (this.disabled) {
      return;
    }

    this.startEditing();

    this.value = (e.target as (HTMLInputElement | HTMLSelectElement)).value;
    this.sizeHeading();
    this.emit('zn-input');
    requestAnimationFrame(this.updateTextScrolledToEnd);
  };

  private moveSlottedOptionsToSelect() {
    if (!(this.input instanceof ZnSelect)) return;

    const options = Array.from(this.querySelectorAll('zn-option'));
    options.forEach(option => {
      this.input.appendChild(option);
    });
  }

  handleSlotChange = async () => {
    await this.updateComplete;
    if (this.input instanceof ZnSelect) {
      this.moveSlottedOptionsToSelect();
    }
  };

  protected render() {
    const hasEditText = this.editText;
    const hasHelpTextSlot = this.hasSlotController.test('help-text');
    const hasHelpText = this.helpText ? true : hasHelpTextSlot;

    // An options list that renders empty is still a select — never silently fall back to free text
    if (Object.keys(this.options).length > 0 || this.hasAttribute('options')) {
      this.inputType = 'select';
    }

    // Default to data-select if provider is provided
    if (this.selectProvider) {
      this.inputType = 'data-select';
    }

    // Free text is a select capability — imply a select input when it's set (unless a data provider is used)
    if (this.freeText && !this.selectProvider) {
      this.inputType = 'select';
    }

    let input: HTMLTemplateResult;
    switch (this.inputType) {
      case 'select':
        input = this._getSelectInput();
        break;
      case 'data-select':
        input = this._getDataSelectInput();
        break;
      case 'number':
        input = this._getNumberInput();
        break;
      case 'textarea':
        input = this._getTextAreaInput();
        break
      default:
        input = this._getTextInput();
    }

    return html`
      <div class="${classMap({
        'ai': true,
        'ai--editing': this.isEditing,
        'ai--text-end': this.textScrolledToEnd,
        'ai--focused': this.hasFocus,
        'ai--disabled': this.disabled,
        'ai--inline': this.inline,
        'ai--masked': !!this.displayValue,
      })}" dir="ltr" @focusout="${this.handleFocusOut}">

        <div class="ai__left"
             @click="${this.disabled ? undefined : this.handleEditClick}"
             @focusin="${this.handleFocusIn}">
          ${this.displayValue && !this.isEditing ? html`
            <zn-reveal class="ai__reveal"
                       initial="${this.displayValue}"
                       revealed="${Array.isArray(this.value) ? this.value.join(' ') : this.value}"
                       no-toggle></zn-reveal>` : ''}
          ${input}
        </div>

        <div class="ai__right" part="actions">
          ${!this.isEditing ?
            html`
              ${hasEditText ? html`
                <zn-button @click="${this.disabled ? undefined : this.handleEditClick}"
                           color="secondary">
                  ${this.editText}
                </zn-button>` : html`
                <zn-button @click="${this.disabled ? undefined : this.handleEditClick}"
                           class="button--edit"
                           label="${this.heading ? 'Rename' : 'Edit'}"
                           icon="pencil@lu"
                           icon-size="16"
                           color="transparent"
                           icon-button="small"
                           plain></zn-button>`}` :
            html`
              <zn-button type="submit" class="button--save" @click="${this.handleSubmitClick}" icon="check@lu"
                         icon-size="16" color="transparent" icon-button="small" plain label="Save"></zn-button>
              <zn-button type="button" class="button--cancel" @click="${this.handleCancelClick}" icon="x@lu"
                         icon-size="16" color="transparent" icon-button="small" plain label="Cancel"></zn-button>`}
        </div>
      </div>

      ${this.isEditing && hasHelpText ? html`
        <div
          part="form-control-help-text"
          id="help-text"
          class="form-control__help-text"
          aria-hidden="false">
          <slot name="help-text">${this.helpText}</slot>
        </div>
      ` : ''}

      ${this.inputType === 'select' ? html`
        <div style="display: none;">
          <slot @slotchange="${this.handleSlotChange}"></slot>
        </div>
      ` : ''}`;
  }


  protected _getTextAreaInput(): HTMLTemplateResult {
    return html`
      <zn-textarea
        class="ai__input"
        name="${this.name}"
        size="${this.size}"
        resize="auto"
        rows="${this.textareaRows}"
        .value="${this.value}"
        placeholder="${this.placeholder}"
        pattern=${ifDefined(this.pattern)}
        autocomplete=${ifDefined(this.autocomplete)}
        dir="${this.dir}"
        slash-trigger="${this.slashTrigger}"
        slash-heading="${this.slashHeading}"
        slash-preset="${this.slashPreset}"
        slash-recent-key="${this.slashRecentKey}"
        ?slash-hide-keys="${this.slashHideKeys}"
        .slashItems="${this.slashItems}"
        .slashItemsProvider="${this.slashItemsProvider}"
        @zn-input="${this.handleInput}"
        @zn-blur="${this.handleBlur}">
      </zn-textarea>`;
  }

  protected _getTextInput(): HTMLTemplateResult {
    return html`
      <zn-input type="text"
                class="ai__input"
                name="${this.name}"
                size="${this.size}"
                value="${this.value}"
                placeholder="${this.placeholder}"
                pattern=${ifDefined(this.pattern)}
                autocomplete=${ifDefined(this.autocomplete)}
                required=${ifDefined(this.required)}
                dir="${this.dir}"
                slash-trigger="${this.slashTrigger}"
                slash-heading="${this.slashHeading}"
                slash-preset="${this.slashPreset}"
                slash-recent-key="${this.slashRecentKey}"
                ?slash-hide-keys="${this.slashHideKeys}"
                .slashItems="${this.slashItems}"
                .slashItemsProvider="${this.slashItemsProvider}"
                @zn-input="${this.handleInput}"
                @zn-blur="${this.handleBlur}">
      </zn-input>`;
  }

  protected _getNumberInput(): HTMLTemplateResult {
    return html`
      <zn-input type="number"
                class="ai__input"
                name="${this.name}"
                size="${this.size}"
                value="${this.value}"
                placeholder="${this.placeholder}"
                pattern=${ifDefined(this.pattern)}
                autocomplete=${ifDefined(this.autocomplete)}
                min=${ifDefined(this.min)}
                max=${ifDefined(this.max)}
                step=${ifDefined(this.step)}
                required=${ifDefined(this.required)}
                dir="${this.dir}"
                @zn-input="${this.handleInput}"
                @zn-blur="${this.handleBlur}">
      </zn-input>`;
  }

  protected _getSelectInput(): HTMLTemplateResult {
    const hasSlottedOptions = this.hasSlotController.test('[default]');
    const value = this.multiple && Array.isArray(this.value) ? (this.value as string[]).join(' ') : this.value;

    return html`
      <zn-select class="ai__input"
                 name="${this.name}"
                 value="${ifDefined(value)}"
                 size="${this.size}"
                 placeholder="${this.placeholder}"
                 required=${ifDefined(this.required)}
                 dir="${this.dir}"
                 multiple=${ifDefined(this.multiple)}
                 clearable=${ifDefined(this.isEditing ? this.clearable : undefined)}
                 ?search=${this.search}
                 ?free-text=${this.freeText}
                 ?non-removable=${!this.isEditing}
                 data-uri=${ifDefined(this.dataUri)}
                 context-data=${ifDefined(this.contextData)}
                 @zn-input="${this.handleInput}"
                 @zn-blur="${this.handleBlur}">
        ${!hasSlottedOptions
          ? Object.keys(this.options).map(key => html`
            <zn-option value="${key}">
              ${this.options[key]}
            </zn-option>`)
          : ''}
      </zn-select>`
  }

  protected _getDataSelectInput(): HTMLTemplateResult {
    return html`
      <zn-data-select class="ai__input"
                      clearable=${ifDefined(this.isEditing ? this.clearable : undefined)}
                      dir="${this.dir}"
                      icon-position="${ifDefined(this.iconPosition)}"
                      multiple=${ifDefined(this.multiple)}
                      name="${this.name}"
                      provider="${this.selectProvider}"
                      required=${ifDefined(this.required)}
                      size="${this.size}"
                      value="${this.value}"
                      @zn-blur="${this.handleBlur}"
                      @zn-input="${this.handleInput}"
      >
      </zn-data-select>`;
  }
}
