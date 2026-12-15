import {classMap} from "lit/directives/class-map.js";
import {type CSSResultGroup, html, nothing, type PropertyValues, unsafeCSS} from 'lit';
import {
  customErrorValidityState,
  FormControlController,
  validValidityState,
  valueMissingValidityState
} from "../../internal/form";
import {HasSlotController} from "../../internal/slot";
import {type IndicatorEdges, slideTabIndicator, squishTabIndicator} from "../../internal/tab-indicator";
import {property, query, state} from 'lit/decorators.js';
import {watch} from '../../internal/watch';
import ZincElement from '../../internal/zinc-element';
import type {ZincFormControl} from '../../internal/zinc-element';
import type ZnRadio from "../radio";

import formControlStyles from '../../form-control.scss';
import styles from './radio-group.scss';

/**
 * @summary Radio groups combine radios into a single form control.
 * @documentation https://zinc.style/components/radio-group
 * @status experimental
 * @since 1.0
 *
 * @slot - The default slot.
 *
 * @cssproperty --zn-radio-group-column-width - Minimum column width used by the horizontal contained grid, or the card basis when `wrap` is set.
 */
export default class ZnRadioGroup extends ZincElement implements ZincFormControl {
  static styles: CSSResultGroup = [unsafeCSS(formControlStyles), unsafeCSS(styles)];

  protected readonly formControlController = new FormControlController(this);
  private readonly hasSlotController = new HasSlotController(this, 'help-text', 'label');
  private customValidityMessage = '';
  private validationTimeout: number;

  @query('slot:not([name])') defaultSlot: HTMLSlotElement;
  @query('.radio-group__validation-input') validationInput: HTMLInputElement;
  @query('.segmented__indicator') segmentIndicator: HTMLElement | null;

  private _segmentTarget: IndicatorEdges | null = null;
  private _segmentFrame: number | null = null;
  // Measured again once the track has a size, such as when a dropdown holding it opens
  private _segmentResize = new ResizeObserver(() => this.syncSegment());

  @state() private errorMessage = '';
  @state() defaultValue = '';

  /**
   * The radio group's label. Required for proper accessibility. If you need to display HTML, use the `label` slot
   * instead.
   */
  @property() label = '';

  /** Text that appears in a tooltip next to the label. If you need to display HTML in the tooltip, use the `label-tooltip` slot instead. */
  @property({attribute: 'label-tooltip'}) labelTooltip = '';

  /** The radio groups' help text. If you need to display HTML, use the `help-text` slot instead. */
  @property({attribute: 'help-text'}) helpText = '';

  /** The name of the radio group, submitted as a name/value pair with form data. */
  @property() name = '';

  /** The current value of the radio group, submitted as a name/value pair with form data. */
  @property({reflect: true}) value = '';

  /** The radio group's size. This size will be applied to all child radios */
  @property({reflect: true}) size: 'small' | 'medium' | 'large' = 'medium';

  /** The radio group's orientation. Changes the group's layout from the default (vertical) to horizontal. */
  @property({type: Boolean, reflect: true}) horizontal = false;

  /** The radio group's style. Changes the group's style from the default (plain) style to the 'contained' style. This style will be applied to all child radios. */
  @property({type: Boolean, reflect: true}) contained = false;

  /** Squares off the corners of every contained radio in the group, which are rounded by default. */
  @property({type: Boolean, reflect: true}) square = false;

  /** Centres the text of every contained radio in the group. */
  @property({type: Boolean, reflect: true}) centered = false;

  /**
   * Lays horizontal contained radios out as a wrapping row instead of an equal-width grid, so each one sizes from
   * `--zn-radio-group-column-width` (set it to `auto` to size from content) and wraps onto a new line when needed.
   */
  @property({type: Boolean, reflect: true}) wrap = false;

  /**
   * Lays the radios out as a segmented scale, in document order, filling every segment up to the checked one. Suits
   * ordered answers such as 1 to 10, and unlike a range input it has no value until one is picked.
   */
  @property({type: Boolean, reflect: true}) scale = false;

  /**
   * Lays the radios out as a segmented control: one row of label-width segments on a track, the checked one raised.
   * Suits a short set of exclusive options, such as a view or a mode.
   */
  @property({type: Boolean, reflect: true}) segmented = false;

  /** Lays the radios out as menu rows, the checked one ticked at the end. Suits a choice inside a `panel` dropdown; `--zn-radio-menu-inset` sets the rows' inset. */
  @property({type: Boolean, reflect: true}) menu = false;

  /**
   * By default, form controls are associated with the nearest containing `<form>` element. This attribute allows you
   * to place the form control outside a form and associate it with the form that has this `id`. The form must be in
   * the same document or shadow root for this to work.
   */
  @property({reflect: true}) form = '';

  /** Ensures a child radio is checked before allowing the containing form to submit. */
  @property({type: Boolean, reflect: true}) required = false;

  get validity() {
    const isRequiredAndEmpty = this.required && !this.value;
    const hasCustomValidityMessage = this.customValidityMessage !== '';

    if (hasCustomValidityMessage) {
      return customErrorValidityState;
    }

    if (isRequiredAndEmpty) {
      return valueMissingValidityState;
    }

    return validValidityState;
  }

  /** Gets the validation message */
  get validationMessage() {
    const isRequiredAndEmpty = this.required && !this.value;
    const hasCustomValidityMessage = this.customValidityMessage !== '';

    if (hasCustomValidityMessage) {
      return this.customValidityMessage;
    }

    if (isRequiredAndEmpty) {
      return this.validationInput.validationMessage;
    }

    return '';
  }

  connectedCallback() {
    super.connectedCallback();
    this.defaultValue = this.value;
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._segmentResize.disconnect();
    if (this._segmentFrame !== null) {
      cancelAnimationFrame(this._segmentFrame);
    }
  }

  protected updated(changed: PropertyValues) {
    super.updated(changed);
    this._segmentResize.disconnect();
    if (this.segmented && this.segmentIndicator?.parentElement) {
      this._segmentResize.observe(this.segmentIndicator.parentElement);
    }
  }

  /** Slides the segmented control's shared pill onto the checked radio, as pill tabs move theirs. */
  private syncSegment() {
    if (this._segmentFrame !== null) {
      cancelAnimationFrame(this._segmentFrame);
    }

    this._segmentFrame = requestAnimationFrame(() => {
      this._segmentFrame = null;
      const indicator = this.segmentIndicator;
      const track = indicator?.parentElement;
      const checked = this.getAllRadios().find(radio => radio.checked);
      const box = track?.getBoundingClientRect();
      const rect = checked?.getBoundingClientRect();
      if (!indicator || !box || !rect || rect.width === 0) {
        indicator?.classList.remove('segmented__indicator--shown');
        this._segmentTarget = null;
        return;
      }

      const target = {left: rect.left - box.left, right: rect.right - box.left};
      const previous = this._segmentTarget;
      if (previous && Math.abs(previous.left - target.left) < 0.5 && Math.abs(previous.right - target.right) < 0.5) {
        return;
      }

      // The first placement, and a resize under the same choice, jump; a new choice slides from where the pill is drawn
      const drawn = indicator.getBoundingClientRect();
      const slide = previous !== null && indicator.classList.contains('segmented__indicator--shown');
      indicator.style.left = `${target.left}px`;
      indicator.style.width = `${target.right - target.left}px`;
      indicator.classList.add('segmented__indicator--shown');
      this._segmentTarget = target;
      if (slide) {
        squishTabIndicator(indicator);
        slideTabIndicator(indicator, {left: drawn.left - box.left, right: drawn.right - box.left}, target);
      }
    });
  }

  protected firstUpdated(_changedProperties: PropertyValues) {
    super.firstUpdated(_changedProperties);
    this.formControlController.updateValidity();
  }

  private getAllRadios() {
    return [...this.querySelectorAll<ZnRadio>('zn-radio')];
  }

  private handleRadioClick(event: MouseEvent) {
    const target = (event.target as HTMLElement).closest<ZnRadio>('zn-radio')!;
    const radios = this.getAllRadios();

    if (!target || target.disabled) {
      return;
    }

    this.value = target.value;
    radios.forEach(radio => (radio.checked = radio === target));
    this.syncSegment();
  }

  private handleKeyDown(event: KeyboardEvent) {
    if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'Enter'].includes(event.key)) {
      return;
    }

    // Keys typed into controls inside a radio's selected content belong to those controls
    if (event.composedPath().some(el => el instanceof HTMLElement && el.slot === 'selected-content')) {
      return;
    }

    const radios = this.getAllRadios().filter(radio => !radio.disabled);
    const checkedRadio = radios.find(radio => radio.checked) ?? radios[0];
    const isSelectKey = event.key === ' ' || event.key === 'Enter';
    // Keys act from the focused radio, which is the checked one unless nothing is checked yet.
    const focusedRadio = (event.target as HTMLElement).closest<ZnRadio>('zn-radio');
    const fromRadio = focusedRadio && radios.includes(focusedRadio) ? focusedRadio : checkedRadio;
    const incr = isSelectKey ? 0 : ['ArrowUp', 'ArrowLeft'].includes(event.key) ? -1 : 1;
    let index = radios.indexOf(fromRadio) + incr;

    if (index < 0) {
      index = radios.length - 1;
    }

    if (index > radios.length - 1) {
      index = 0;
    }

    this.getAllRadios().forEach(radio => {
      radio.checked = false;
    });

    const oldValue = this.value;
    this.value = radios[index].value;
    radios[index].checked = true;
    radios[index].focus();

    if (this.value !== oldValue) {
      this.emit('zn-change');
    }

    event.preventDefault();
  }

  private handleLabelClick() {
    this.focus();
  }

  private handleInvalid(event: Event) {
    this.formControlController.setValidity(false);
    this.formControlController.emitInvalidEvent(event);
  }

  private async syncRadioElements() {
    const radios = this.getAllRadios();

    await Promise.all(
      // Sync the checked state and size
      radios.map(async (radio: ZnRadio) => {
        await radio.updateComplete;
        radio.checked = radio.value === this.value;
        radio.size = this.size;
        radio.horizontal = this.horizontal;
        radio.contained = this.contained;
        radio.segmented = this.segmented;
        radio.menu = this.menu;

        if (this.square) {
          radio.square = true;
        }

        if (this.centered) {
          radio.centered = true;
        }
      })
    );
    this.syncScale();
    this.syncSegment();
    this.syncTabStops();
  }

  /** Keeps one Tab stop for the group, on the checked radio or else the first enabled one; arrows move between them. */
  private syncTabStops() {
    const radios = this.getAllRadios();
    const stop = radios.find(radio => radio.checked && !radio.disabled) ?? radios.find(radio => !radio.disabled);
    radios.forEach(radio => (radio.tabbable = radio === stop));
  }

  private syncScale() {
    const radios = this.getAllRadios();
    const checkedIndex = radios.findIndex(radio => radio.value === this.value);
    radios.forEach((radio, index) => {
      radio.scale = this.scale;
      radio.filled = this.scale && checkedIndex >= 0 && index <= checkedIndex;
    });
  }

  private syncRadios() {
    if (customElements.get('zn-radio')) {
      this.syncRadioElements();
      return;
    }

    if (customElements.get('zn-radio')) {
      this.syncRadioElements();
    } else {
      customElements.whenDefined('zn-radio').then(() => this.syncRadios());
    }
  }

  private updateCheckedRadio() {
    const radios = this.getAllRadios();
    radios.forEach(radio => (radio.checked = radio.value === this.value));
    this.syncScale();
    this.syncSegment();
    this.syncTabStops();
    this.formControlController.setValidity(this.validity?.valid);
  }

  @watch('size', {waitUntilFirstUpdate: true})
  handleSizeChange() {
    this.syncRadios();
  }

  @watch(['scale', 'segmented', 'menu'], {waitUntilFirstUpdate: true})
  handleScaleChange() {
    this.syncRadios();
  }

  @watch('value')
  handleValueChange() {
    if (this.hasUpdated) {
      this.updateCheckedRadio();
    }
  }

  /** Checks for validity but does not show a validation message. Returns `true` when valid and `false` when invalid. */
  checkValidity() {
    const isRequiredAndEmpty = this.required && !this.value;
    const hasCustomValidityMessage = this.customValidityMessage !== '';

    if (isRequiredAndEmpty || hasCustomValidityMessage) {
      this.formControlController.emitInvalidEvent();
      return false;
    }

    return true;
  }

  /** Gets the associated form, if one exists. */
  getForm(): HTMLFormElement | null {
    return this.formControlController.getForm();
  }

  /** Checks for validity and shows the browser's validation message if the control is invalid. */
  reportValidity(): boolean {
    const isValid = this.validity?.valid;

    this.errorMessage = this.customValidityMessage || isValid ? '' : this.validationInput.validationMessage;
    this.formControlController.setValidity(isValid);
    this.validationInput.hidden = true;
    clearTimeout(this.validationTimeout);

    if (!isValid) {
      // Show the browser's constraint validation message
      this.validationInput.hidden = false;
      this.validationInput.reportValidity();
      this.validationTimeout = setTimeout(() => (this.validationInput.hidden = true), 10000) as unknown as number;
    }

    return isValid;
  }

  /** Sets a custom validation message. Pass an empty string to restore validity. */
  setCustomValidity(message = '') {
    this.customValidityMessage = message;
    this.errorMessage = message;
    this.validationInput.setCustomValidity(message);
    this.formControlController.updateValidity();
  }

  public focus(options?: FocusOptions) {
    const radios = this.getAllRadios();
    const checked = radios.find(radio => radio.checked);
    const firstEnabledRadio = radios.find(radio => !radio.disabled);
    const radioToFocus = checked || firstEnabledRadio;

    // Call focus for the checked radio
    // If no radio is checked, focus the first one that is not disabled
    if (radioToFocus) {
      radioToFocus.focus(options);
    }
  }

  render() {
    const hasLabelSlot = this.hasSlotController.test('label');
    const hasLabelTooltipSlot = this.hasSlotController.test('label-tooltip');
    const hasHelpTextSlot = this.hasSlotController.test('help-text');
    const hasLabel = this.label ? true : !!hasLabelSlot;
    const hasLabelTooltip = this.labelTooltip ? true : hasLabelTooltipSlot;
    const hasHelpText = this.helpText ? true : !!hasHelpTextSlot;
    const defaultSlot = html`
      <slot @slotchange=${this.syncRadios} @click=${this.handleRadioClick} @keydown=${this.handleKeyDown}></slot>
    `;

    return html`
      <fieldset
        part="form-control"
        class=${classMap({
          'form-control': true,
          'form-control--small': this.size === 'small',
          'form-control--medium': this.size === 'medium',
          'form-control--large': this.size === 'large',
          'form-control--radio-group': true,
          'form-control--has-label': hasLabel,
          'form-control--has-label-tooltip': hasLabelTooltip,
          'form-control--has-help-text': hasHelpText
        })}
        role="radiogroup"
        aria-labelledby=${hasLabel ? 'label' : nothing}
        aria-label=${hasLabel ? nothing : this.getAttribute('aria-label') ?? nothing}
        aria-describedby="help-text"
        aria-errormessage="error-message">
        <label
          part="form-control-label"
          id="label"
          class="form-control__label"
          aria-hidden=${hasLabel ? 'false' : 'true'}
          @click=${this.handleLabelClick}>
          <slot name="label">${this.label}</slot>
          ${hasLabelTooltip
            ? html`
              <zn-tooltip class="form-control--label-tooltip">
                <div slot="content">
                  <slot name="label-tooltip">${this.labelTooltip}</slot>
                </div>
                <zn-icon src="info"></zn-icon>
              </zn-tooltip>`
            : ''}
        </label>

        <div part="form-control-input" class="form-control-input">
          ${this.segmented
            ? html`<span part="indicator" class="segmented__indicator" aria-hidden="true"></span>`
            : ''}
          <div class="visually-hidden">
            <div id="error-message" aria-live="assertive">${this.errorMessage}</div>
            <label class="radio-group__validation">
              <input
                type="text"
                class="radio-group__validation-input"
                ?required=${this.required}
                tabindex="-1"
                hidden
                @invalid=${this.handleInvalid}/>
            </label>
          </div>
          ${defaultSlot}
        </div>

        <div
          part="form-control-help-text"
          id="help-text"
          class="form-control__help-text"
          aria-hidden=${hasHelpText ? 'false' : 'true'}>
          <slot name="help-text">${this.helpText}</slot>
        </div>
      </fieldset>
    `;
  }
}
