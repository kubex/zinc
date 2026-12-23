import {classMap} from 'lit/directives/class-map.js';
import {type CSSResultGroup, html, type PropertyValues, unsafeCSS} from 'lit';
import {defaultValue} from '../../internal/default-value';
import {FormControlController} from '../../internal/form';
import {HasSlotController} from '../../internal/slot';
import {property, query, state} from 'lit/decorators.js';
import ZincElement from '../../internal/zinc-element';
import ZnInput from '../input';
import ZnOption from '../option';
import ZnSelect from '../select';
import type {ZincFormControl} from '../../internal/zinc-element';

import formControlStyles from '../../form-control.scss';
import styles from './split-input.scss';

/** Unit value -> label. */
export type SplitInputUnits = Record<string, string>;

/**
 * @summary A value and its unit, e.g. `30 | days`, edited side by side and submitted as one field.
 * @documentation https://zinc.style/components/split-input
 * @status experimental
 * @since 2.0
 *
 * @dependency zn-input
 * @dependency zn-option
 * @dependency zn-select
 *
 * @slot label - The label. Alternatively, you can use the `label` attribute.
 * @slot help-text - Help text below the control. Alternatively, you can use the `help-text` attribute.
 *
 * @event zn-input - Emitted when the amount or unit receives input.
 * @event zn-change - Emitted when the amount or unit is committed.
 *
 * @csspart amount - The amount's `zn-input`.
 * @csspart unit - The unit's `zn-select`.
 *
 * @cssproperty --zn-split-input-unit-width - The width of the unit select. Defaults to fit the widest unit label.
 */
export default class ZnSplitInput extends ZincElement implements ZincFormControl {
  static styles: CSSResultGroup = [unsafeCSS(formControlStyles), unsafeCSS(styles)];
  static dependencies = {
    'zn-input': ZnInput,
    'zn-option': ZnOption,
    'zn-select': ZnSelect,
  };

  private readonly formControlController = new FormControlController(this, {
    assumeInteractionOn: ['zn-blur', 'zn-input']
  });
  private readonly hasSlotController = new HasSlotController(this, 'label', 'help-text');

  @query('.split-input__amount') input: ZnInput;

  @property() name = '';

  /** The amount and unit joined by `separator`, e.g. `30d`. Empty while the amount is empty. */
  @property() value = '';

  /** The default value of the form control. Primarily used for resetting the form control. */
  @defaultValue() defaultValue = '';

  /** `number` accepts only numbers, honouring `min`, `max` and `step`; `text` accepts any string. */
  @property({reflect: true}) type: 'number' | 'text' = 'number';

  /**
   * The units to choose from, as a value -> label object, an array of values, or space-separated values:
   * `units='{"d":"Days","w":"Weeks"}'`, `units="px rem %"`. A single unit shows as a fixed suffix instead of a select.
   */
  @property({
    converter: (value: string | null): SplitInputUnits => {
      if (!value) return {};
      let parsed: unknown;
      try {
        parsed = JSON.parse(value);
      } catch {
        parsed = value.trim().split(/\s+/);
      }
      return Array.isArray(parsed) ? Object.fromEntries(parsed.map(u => [String(u), String(u)])) : parsed as SplitInputUnits;
    }
  }) units: SplitInputUnits = {};

  /** Placed between the amount and the unit in `value`, e.g. a space for `30 days`. */
  @property() separator = '';

  @property() label = '';
  @property({attribute: 'help-text'}) helpText = '';
  @property() placeholder = '';
  @property({reflect: true}) size: 'small' | 'medium' | 'large' = 'medium';
  @property({type: Boolean, reflect: true}) disabled = false;
  @property({type: Boolean, reflect: true}) required = false;
  @property() min: number | string;
  @property() max: number | string;
  @property() step: number | 'any';

  @state() private amount = '';
  @state() private unit = '';

  get validity(): ValidityState {
    return this.input?.validity;
  }

  get validationMessage(): string {
    return this.input?.validationMessage ?? '';
  }

  checkValidity(): boolean {
    return this.input.checkValidity();
  }

  reportValidity(): boolean {
    return this.input.reportValidity();
  }

  setCustomValidity(message: string): void {
    this.input.setCustomValidity(message);
    this.formControlController.updateValidity();
  }

  getForm(): HTMLFormElement | null {
    return this.formControlController.getForm();
  }

  focus(options?: FocusOptions) {
    this.input.focus(options);
  }

  protected willUpdate(changed: PropertyValues<this>) {
    super.willUpdate(changed);
    const keys = Object.keys(this.units);
    // An external value or unit list resets the split; our own writes already match it.
    if ((changed.has('value') || changed.has('units') || changed.has('separator')) && this.value !== this.compose()) {
      const unit = [...keys].sort((a, b) => b.length - a.length)
        .find(u => u && this.value.endsWith(this.separator + u));
      this.amount = unit === undefined ? this.value : this.value.slice(0, -(this.separator + unit).length);
      this.unit = unit ?? keys[0] ?? '';
    }
    if (!keys.includes(this.unit)) this.unit = keys[0] ?? '';
  }

  protected updated(changed: PropertyValues<this>) {
    super.updated(changed);
    if (changed.has('value')) this.formControlController.updateValidity();
  }

  private compose(amount = this.amount, unit = this.unit) {
    return amount === '' ? '' : amount + (unit ? this.separator + unit : '');
  }

  private handleAmount = (e: Event) => {
    this.amount = String((e.target as ZnInput).value ?? '');
    this.value = this.compose();
  };

  private handleUnit = (e: Event) => {
    this.unit = String((e.target as ZnSelect).value ?? '');
    this.value = this.compose();
  };

  render() {
    const units = Object.entries(this.units);
    const hasLabel = !!this.label || this.hasSlotController.test('label');
    const hasHelpText = !!this.helpText || this.hasSlotController.test('help-text');

    return html`
      <div class=${classMap({
        'form-control': true,
        [`form-control--${this.size}`]: true,
        'form-control--has-label': hasLabel,
        'form-control--has-help-text': hasHelpText,
      })}>
        <label id="label" class="form-control__label" aria-hidden=${hasLabel ? 'false' : 'true'}>
          <slot name="label">${this.label}</slot>
        </label>

        <div class=${classMap({'split-input': true, 'split-input--has-unit': units.length > 1})}
             role="group"
             aria-labelledby="label">
          <zn-input part="amount"
                    class="split-input__amount"
                    type=${this.type}
                    .value=${this.amount}
                    placeholder=${this.placeholder}
                    size=${this.size}
                    .min=${this.min}
                    .max=${this.max}
                    .step=${this.step}
                    aria-describedby="help-text"
                    no-spin-buttons
                    ?disabled=${this.disabled}
                    ?required=${this.required}
                    @zn-input=${this.handleAmount}
                    @zn-change=${this.handleAmount}>
            ${units.length === 1 ? html`<span slot="suffix">${units[0][1]}</span>` : ''}
          </zn-input>
          ${units.length > 1
            ? html`
              <div class="split-input__units">
                <div class="split-input__sizer" aria-hidden="true">
                  ${units.map(([, label]) => html`<span>${label}</span>`)}
                </div>
                <zn-select part="unit"
                           class="split-input__unit"
                           .value=${this.unit}
                           size=${this.size}
                           aria-label="Unit"
                           ?disabled=${this.disabled}
                           @zn-input=${this.handleUnit}
                           @zn-change=${this.handleUnit}>
                  ${units.map(([value, label]) => html`<zn-option value=${value}>${label}</zn-option>`)}
                </zn-select>
              </div>`
            : ''}
        </div>

        <div id="help-text" class="form-control__help-text" aria-hidden=${hasHelpText ? 'false' : 'true'}>
          <slot name="help-text">${this.helpText}</slot>
        </div>
      </div>`;
  }
}
