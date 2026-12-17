import {colors} from "../data-select/providers/color-data-provider";
import {type CSSResultGroup, html, nothing, unsafeCSS} from 'lit';
import {customErrorValidityState, FormControlController, validValidityState, valueMissingValidityState} from "../../internal/form";
import {property, query} from 'lit/decorators.js';
import {styleMap} from 'lit/directives/style-map.js';
import {watch} from "../../internal/watch";
import ZincElement from '../../internal/zinc-element';
import ZnColorPicker from "../color-picker";
import ZnDropdown from "../dropdown";
import ZnIcon from "../icon";
import ZnOption from "../option";
import ZnSelect from "../select";
import type {ZincFormControl} from '../../internal/zinc-element';

import formControlStyles from '../../form-control.scss';
import styles from './color-select.scss';

// What the picker shows while no colour is set.
const EMPTY_PICK = '#000000';

/**
 * @summary A simple color picker. The dropdown lists color swatches with names, or with `custom` a full colour picker;
 * the closed control shows only the selected color's swatch.
 * @documentation https://zinc.style/components/color-select
 * @status experimental
 * @since 1.0
 *
 * @dependency zn-color-picker
 * @dependency zn-dropdown
 * @dependency zn-icon
 * @dependency zn-option
 * @dependency zn-select
 *
 * @event zn-input - Emitted when the selected color changes.
 * @event zn-clear - Emitted when the clear button is activated.
 *
 * @csspart swatch - The color swatch shown in the closed control.
 * @csspart combobox - The container that wraps the swatch and expand button (forwarded from zn-select).
 * @csspart form-control-help-text - The help text's wrapper (forwarded from zn-select).
 * @csspart form-control-input - The select's wrapper (forwarded from zn-select).
 */
export default class ZnColorSelect extends ZincElement implements ZincFormControl {
  static styles: CSSResultGroup = [unsafeCSS(formControlStyles), unsafeCSS(styles)];
  static dependencies = {
    'zn-color-picker': ZnColorPicker,
    'zn-dropdown': ZnDropdown,
    'zn-icon': ZnIcon,
    'zn-option': ZnOption,
    'zn-select': ZnSelect,
  };

  @query('#select') select: ZnSelect;

  /** The name of the select. Used for form submission. */
  @property() name: string;

  /** The selected color: a lowercase name such as "red", or with `custom` a `#RRGGBB` colour. Used for form submission. */
  @property() value = '';

  /** Picks any colour from a colour picker instead of the named list. */
  @property({type: Boolean, reflect: true}) custom = false;

  /** With `custom`, the text shown while no colour is set. */
  @property() placeholder = '';

  /** The select's label. */
  @property() label = '';

  /** The select's help text. */
  @property({attribute: 'help-text'}) helpText = '';

  /** Disables the select. */
  @property({type: Boolean, reflect: true}) disabled = false;

  /** Makes the select a required field. */
  @property({type: Boolean, reflect: true}) required = false;

  /** Shows a clear button when a color is selected. */
  @property({type: Boolean}) clearable = false;

  private readonly formControlController = new FormControlController(this);
  private customValidity = '';
  private pickFormat = 'hex';

  get validity(): ValidityState {
    if (!this.custom) return this.select.validity;
    if (this.customValidity) return customErrorValidityState;
    return this.required && !this.value ? valueMissingValidityState : validValidityState;
  }

  get validationMessage(): string {
    return this.custom ? this.customValidity : this.select?.validationMessage ?? '';
  }

  checkValidity(): boolean {
    return this.custom ? this.validity.valid : this.select.checkValidity();
  }

  getForm(): HTMLFormElement | null {
    return this.formControlController.getForm();
  }

  reportValidity(): boolean {
    if (!this.custom) return this.select.reportValidity();
    const valid = this.validity.valid;
    if (!valid) {
      this.formControlController.emitInvalidEvent();
      this.shadowRoot?.querySelector<HTMLElement>('#trigger')?.focus();
    }
    return valid;
  }

  setCustomValidity(message: string): void {
    this.customValidity = message;
    this.select?.setCustomValidity(message);
    this.formControlController.updateValidity();
  }

  @watch('value', {waitUntilFirstUpdate: true})
  handleValueChange() {
    this.formControlController.updateValidity();
  }

  private handleInput = (e: Event) => {
    const target = e.target as ZnSelect;
    this.value = (target.value as string) ?? '';
  };

  private handleClear = () => {
    this.value = '';
  };

  // The picker also emits when only its format changes, and its own event would reach listeners twice.
  private handlePick = (event: Event) => {
    event.stopPropagation();
    const picker = event.target as ZnColorPicker;
    if (picker.format !== this.pickFormat) {
      this.pickFormat = picker.format;
      return;
    }
    if (picker.value === this.value) return;
    this.value = picker.value;
    this.emit('zn-input');
  };

  // Escape closes only the picker, not a popup or dialog this field sits in.
  private handleCustomKeyDown = (event: KeyboardEvent) => {
    const dropdown = event.currentTarget as ZnDropdown;
    if (event.key !== 'Escape' || !dropdown.open) return;
    event.stopPropagation();
    void dropdown.hide();
    this.shadowRoot?.querySelector<HTMLElement>('#trigger')?.focus();
  };

    private handleCustomClear = () => {
    this.value = '';
    this.emit('zn-clear');
    this.emit('zn-input');
  };

  private renderCustom() {
    // A name from the list keeps the palette's shade, not the CSS colour of that name.
    const named = colors.some(color => color.toLowerCase() === this.value);

    return html`
      <div part="form-control"
           class=${['form-control', 'form-control--medium', this.label ? 'form-control--has-label' : '', this.helpText ? 'form-control--has-help-text' : ''].join(' ')}>
        <label part="form-control-label" class="form-control__label" for="trigger">${this.label}</label>
        <div part="form-control-input combobox"
             class=${['custom', this.disabled ? 'custom--disabled' : '', this.clearable && this.value ? 'custom--clearable' : ''].join(' ')}>
          <zn-dropdown class="custom__dropdown"
                       placement="bottom-start"
                       ?disabled=${this.disabled}
                       @keydown=${this.handleCustomKeyDown}>
            <button slot="trigger"
                    id="trigger"
                    type="button"
                    class="custom__trigger"
                    aria-label=${this.value ? `${this.label || 'Colour'}: ${this.value}` : this.label || 'Colour'}
                    ?disabled=${this.disabled}>
              <span part="swatch"
                    class=${named ? `color-swatch color-swatch--${this.value}` : this.value ? 'color-swatch' : 'color-swatch color-swatch--empty'}
                    style=${styleMap({background: named ? undefined : this.value || undefined})}></span>
              <span class=${this.value ? 'custom__value' : 'custom__value custom__value--empty'}>${this.value || this.placeholder}</span>
              <zn-icon src="keyboard_arrow_down" size="24"></zn-icon>
            </button>
            <zn-color-picker label=${this.label || 'Colour'}
                             .value=${this.value || EMPTY_PICK}
                             @zn-input=${this.handlePick}></zn-color-picker>
          </zn-dropdown>
          ${this.clearable && this.value
            ? html`
              <button part="clear-button" class="custom__clear" type="button" aria-label="Clear" @click=${this.handleCustomClear}>
                <zn-icon src="circle-x@lu" size="20"></zn-icon>
              </button>`
            : nothing}
        </div>
        ${this.helpText ? html`<div part="form-control-help-text" class="form-control__help-text">${this.helpText}</div>` : nothing}
      </div>`;
  }

  protected render() {
    if (this.custom) return this.renderCustom();

    return html`
      <zn-select id="select"
                 placement="bottom-start"
                 label="${this.label}"
                 help-text="${this.helpText}"
                 name="${this.name}"
                 clearable=${this.clearable || nothing}
                 required=${this.required || nothing}
                 ?disabled="${this.disabled}"
                 .value="${this.value}"
                 @zn-input="${this.handleInput}"
                 @zn-clear="${this.handleClear}"
                 exportparts="combobox,form-control-help-text,form-control-input">
        <div slot="prefix" part="swatch"
             class="color-swatch ${this.value ? `color-swatch--${this.value}` : 'color-swatch--empty'}"></div>
        ${colors.map(color => html`
          <zn-option value="${color.toLowerCase()}">
            <div slot="prefix" class="color-swatch color-swatch--${color.toLowerCase()}"></div>
            ${color}
          </zn-option>`)}
      </zn-select>`;
  }
}
