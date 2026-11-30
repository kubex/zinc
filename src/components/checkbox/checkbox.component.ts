import {animateTo, EASE_OUT} from "../../internal/animate";
import {classMap} from "lit/directives/class-map.js";
import {type CSSResultGroup, html, unsafeCSS} from 'lit';
import {defaultValue} from "../../internal/default-value";
import {FormControlController} from "../../internal/form";
import {HasSlotController} from "../../internal/slot";
import {ifDefined} from "lit/directives/if-defined.js";
import {live} from "lit/directives/live.js";
import {PointerIntentController} from "../../internal/pointer-intent";
import {property, query, state} from 'lit/decorators.js';
import {watch} from '../../internal/watch';
import ZincElement from '../../internal/zinc-element';
import ZnIcon from "../icon";
import type {SelectionCardControlPosition, SelectionCardImagePosition} from '../../internal/selection-card';
import type {ZincFormControl} from '../../internal/zinc-element';

import formControlStyles from '../../form-control.scss';
import selectionCardStyles from '../../selection-card.scss';
import styles from './checkbox.scss';

type ColorOption = 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning' | 'transparent';

/**
 * @summary Checkboxes let users toggle an option on or off.
 * @documentation https://zinc.style/components/checkbox
 * @status experimental
 * @since 1.0
 *
 * @dependency zn-icon
 *
 * @slot - The checkbox's label.
 * @slot image - Replaces the built-in image used by contained checkboxes.
 * @slot description - A description of the checkbox's label. Serves as help text for a checkbox item. Alternatively, you can use the `description` attribute.
 * @slot selected-content - Use to nest rich content (like an input) inside a selected checkbox item. Use only with the contained style.
 *
 * @event zn-blur - Emitted when the checkbox loses focus.
 * @event zn-change - Emitted when the checked state changes.
 * @event zn-focus - Emitted when the checkbox gains focus.
 * @event zn-input - Emitted when the checkbox receives input.
 * @event zn-invalid - Emitted when the form control has been checked for validity and its constraints aren't satisfied.
 *
 * @csspart base - The component's base wrapper.
 * @csspart control - The square container that wraps the checkbox's checked state.
 * @csspart control--checked - Matches the control part when the checkbox is checked.
 * @csspart control--indeterminate - Matches the control part when the checkbox is indeterminate.
 * @csspart checked-icon - The checked icon, an `<zn-icon>` element.
 * @csspart unchecked-icon - The unchecked icon, an `<zn-icon>` element.
 * @csspart indeterminate-icon - The indeterminate icon, an `<svg>` element.
 * @csspart image-container - The wrapper around the built-in image or image slot.
 * @csspart image - The built-in image.
 * @csspart card-title - The title inside a selection card.
 * @csspart label - The container that wraps the checkbox's label.
 * @csspart description - The container that wraps the checkbox's description.
 * @csspart selected-content - The container that wraps optional content that appears when a checkbox is checked.
 *
 * @cssproperty --zn-selection-card-image-width - Width of the built-in card image.
 * @cssproperty --zn-selection-card-image-height - Height of the built-in card image.
 * @cssproperty --zn-selection-card-min-height - Minimum height of a contained checkbox with an image.
 * @cssproperty --zn-checkbox-icon-only-size - Side of an icon-only checkbox's square hit area.
 * @cssproperty --zn-checkbox-icon-only-width - Width of an icon-only checkbox's hit area, when it isn't square.
 * @cssproperty --zn-checkbox-icon-only-background - Background of an unchecked icon-only checkbox.
 * @cssproperty --zn-checkbox-icon-only-hover-background - Background of an unchecked icon-only checkbox on hover.
 * @cssproperty --zn-checkbox-icon-only-active-background - Background of an unchecked icon-only checkbox while pressed.
 * @cssproperty --zn-checkbox-icon-only-checked-background - Background of a checked icon-only checkbox.
 * @cssproperty --zn-checkbox-icon-only-checked-border-color - Border of a checked icon-only checkbox.
 * @cssproperty --zn-checkbox-icon-only-checked-hover-background - Background of a checked icon-only checkbox on hover.
 * @cssproperty --zn-checkbox-icon-only-checked-active-background - Background of a checked icon-only checkbox while pressed.
 * @cssproperty --zn-checkbox-icon-only-checked-shadow - Shadow of a checked icon-only checkbox.
 * @cssproperty --zn-selection-card-content-min-width - Width the card text keeps before it wraps below the image.
 * @cssproperty --zn-selection-card-title-font-size - Font size of a selection card title.
 * @cssproperty --zn-selection-card-padding - Equal inset around the contents of a selection card.
 * @cssproperty --zn-selection-card-gap - Space between the image, title, and indicator gutter.
 * @cssproperty --zn-selection-card-control-offset - Distance between a positioned control and the card edge.
 * @cssproperty --zn-selection-card-border-radius - Corner radius of a contained container.
 */
export default class ZnCheckbox extends ZincElement implements ZincFormControl {
  static styles: CSSResultGroup = [unsafeCSS(formControlStyles), unsafeCSS(selectionCardStyles), unsafeCSS(styles)];
  static dependencies = {'zn-icon': ZnIcon};

  private readonly formControlController = new FormControlController(this, {
    value: (control: ZnCheckbox) => (control.checked ? control.value || 'on' : control.uncheckedValue || undefined),
    defaultValue: (control: ZnCheckbox) => control.defaultChecked,
    setValue: (control: ZnCheckbox, checked: boolean) => (control.checked = checked)
  });
  private readonly hasSlotController = new HasSlotController(this, '[default]', 'description', 'image');
  private readonly pointerIntent = new PointerIntentController(this);

  @query('input[type="checkbox"]') input: HTMLInputElement;
  @query('.checkbox__control') control: HTMLElement;

  @state() private hasFocus = false;

  @property() title = ''; // make reactive to pass through

  /** The name of the checkbox, submitted as a name/value pair with form data. */
  @property() name = '';

  /** The current value of the checkbox, submitted as a name/value pair with form data. */
  @property() value: string;

  /** Title rendered inside the card. The default slot takes precedence when provided. */
  @property({attribute: 'card-title'}) cardTitle = '';

  /** The unchecked value of the checkbox, submitted as a name/value pair with form data. */
  @property({attribute: 'unchecked-value', reflect: true}) uncheckedValue: string;

  /** The checkbox's size. */
  @property({reflect: true}) size: 'small' | 'medium' | 'large' = 'medium';

  /** Disables the checkbox. */
  @property({type: Boolean, reflect: true}) disabled = false;

  /** Draws the checkbox in a checked state. */
  @property({type: Boolean, reflect: true}) checked = false;

  /**
   * Draws the checkbox in an indeterminate state. This is usually applied to checkboxes that represents a "select
   * all/none" behavior when associated checkboxes have a mix of checked and unchecked states.
   */
  @property({type: Boolean, reflect: true}) indeterminate = false;

  /** Draws a container around the checkbox. */
  @property({type: Boolean, reflect: true}) contained = false;

  /** Squares off the corners of the container drawn by `contained`, which is rounded by default. */
  @property({type: Boolean, reflect: true}) square = false;

  /** Centres the text of a contained checkbox that has no image or `card-title`. */
  @property({type: Boolean, reflect: true}) centered = false;

  /** URL for the image shown in a contained checkbox. */
  @property() src = '';

  /** Accessible text for the built-in image. Leave empty when the image is decorative. */
  @property({attribute: 'image-alt'}) imageAlt = '';

  /** Places the image above, beside, or below the checkbox's text. Requires `contained`. */
  @property({attribute: 'image-position', reflect: true}) imagePosition: SelectionCardImagePosition = 'left';

  /**
   * Places the checkbox indicator within a contained card. A contained checkbox without an image or `card-title` hides it
   * at `start`, as does `none`. Requires `contained`.
   */
  @property({attribute: 'control-position', reflect: true}) controlPosition: SelectionCardControlPosition = 'start';

  /** Removes a container around the checkbox. */
  @property({type: Boolean, reflect: true}) borderless = false;

  /** Applies styles relevant to checkboxes in a horizontal layout. */
  @property({type: Boolean, reflect: true}) horizontal = false;

  /** The default value of the form control. Primarily used for resetting the form control. */
  @defaultValue('checked') defaultChecked = false;

  /**
   * By default, form controls are associated with the nearest containing `<form>` element. This attribute allows you
   * to place the form control outside of a form and associate it with the form that has this `id`. The form must be in
   * the same document or shadow root for this to work.
   */
  @property({reflect: true}) form = '';

  /** Makes the checkbox a required field. */
  @property({type: Boolean, reflect: true}) required = false;

  /** Submits the form when checkbox is clicked. */
  @property({attribute: 'submit-on-click', type: Boolean, reflect: true}) submitOnClick: boolean = false;

  /** The checkbox's help text. If you need to display HTML, use the `description` slot instead. */
  @property({attribute: 'description'}) description = '';

  @property() label: string;

  @property({attribute: 'label-tooltip'}) labelTooltip: string;

  /** The icon to show when the checkbox is checked. */
  @property({attribute: 'checked-icon'}) checkedIcon = '';

  /** The icon to show when the checkbox is unchecked. Defaults to a muted `checked-icon`. */
  @property({attribute: 'unchecked-icon'}) uncheckedIcon = '';

  /** The color of the checkbox. */
  @property({reflect: true}) color: ColorOption = 'default';

  /** The color of the checkbox when checked. Overrides `color`. */
  @property({attribute: 'checked-color'}) checkedColor: ColorOption;

  /** The color of the checkbox when unchecked. Overrides `color`. */
  @property({attribute: 'unchecked-color'}) uncheckedColor: ColorOption;

  /** Gets the validity state object */
  get validity() {
    return this.input?.validity;
  }

  get isChecked() {
    return this.checked;
  }

  /** Gets the validation message */
  get validationMessage() {
    return this.input.validationMessage;
  }

  firstUpdated() {
    this.formControlController.updateValidity();
  }

  private handleClick() {
    if (this.disabled) {
      return;
    }

    this.checked = !this.checked;
    this.indeterminate = false;
    this.emit('zn-change');

    const form = this.getForm();
    if (this.submitOnClick && form) {
      form.requestSubmit();
    }
  }

  private handleBlur() {
    this.hasFocus = false;
    this.emit('zn-blur');
  }

  private handleInput() {
    this.emit('zn-input');
  }

  private handleInvalid(event: Event) {
    this.formControlController.setValidity(false);
    this.formControlController.emitInvalidEvent(event);
  }

  private handleFocus() {
    this.hasFocus = true;
    this.emit('zn-focus');
  }

  private handleSelectedContentClick(event: MouseEvent) {
    // Prevent clicks on selected content from unchecking the checkbox
    event.preventDefault();
  }

  @watch('disabled', {waitUntilFirstUpdate: true})
  handleDisabledChange() {
    // Disabled form controls are always valid
    this.formControlController.setValidity(this.disabled);
  }

  @watch(['checked', 'indeterminate'], {waitUntilFirstUpdate: true})
  async handleStateChange() {
    this.input.checked = this.checked; // force a sync update
    this.input.indeterminate = this.indeterminate; // force a sync update
    this.formControlController.updateValidity();

    const animate = this.pointerIntent.consume();
    await this.updateComplete;
    if (!animate) {
      return;
    }

    animateTo(this.control, [{scale: '0.9'}, {scale: '1'}], {duration: 160, easing: EASE_OUT});

    const tick = this.control.querySelector('.checkbox__checked-icon');
    if (tick) {
      animateTo(tick, [{strokeDashoffset: 12}, {strokeDashoffset: 0}], {duration: 180, delay: 40, easing: EASE_OUT, fill: 'backwards'});
    }

    if (this.uncheckedIcon && this.uncheckedIcon !== this.checkedIcon && !this.indeterminate) {
      animateTo(this.control.querySelector('.checkbox__icon')!, [
        {scale: '0.6', opacity: 0},
        {scale: '1', opacity: 1}
      ], {duration: 180, easing: EASE_OUT});
    }

    const bar = this.control.querySelector('.checkbox__indeterminate-icon');
    if (bar) {
      animateTo(bar, [{scale: '0 1'}, {scale: '1 1'}], {duration: 160, easing: EASE_OUT});
    }
  }

  /** Simulates a click on the checkbox. */
  click() {
    this.input.click();
  }

  /** Sets focus on the checkbox. */
  focus(options?: FocusOptions) {
    this.input.focus(options);
  }

  /** Removes focus from the checkbox. */
  blur() {
    this.input.blur();
  }

  /** Checks for validity but does not show a validation message. Returns `true` when valid and `false` when invalid. */
  checkValidity() {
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

  /**
   * Sets a custom validation message. The value provided will be shown to the user when the form is submitted. To clear
   * the custom validation message, call this method with an empty string.
   */
  setCustomValidity(message: string) {
    this.input.setCustomValidity(message);
    this.formControlController.updateValidity();
  }

  render() {
    const hasDescriptionSlot = this.hasSlotController.test('description');
    const hasDescription = this.description ? true : hasDescriptionSlot;
    const hasImage = this.contained && (Boolean(this.src) || this.hasSlotController.test('image'));
    const hasDefaultSlot = this.hasSlotController.test('[default]');
    const isCard = this.contained && (hasImage || Boolean(this.cardTitle) || this.controlPosition !== 'start');
    const hasLabelSlot = this.hasSlotController.test('label');
    const hasLabelTooltip = this.hasSlotController.test('label-tooltip');
    const hasLabel = this.label || hasLabelSlot;

    // Determine the effective color
    const hasCustomIcon = Boolean(this.checkedIcon || this.uncheckedIcon);
    const customIconSize = {small: 16, medium: 20, large: 24}[this.size];
    // A custom icon with no visible text is a toggle button, named by its title; a zn-tooltip around it shows text.
    const iconOnly = hasCustomIcon && !hasLabel && !hasDefaultSlot && !this.cardTitle && !hasDescription && !this.contained;
    const effectiveColor = (this.checked || this.indeterminate)
      ? (this.checkedColor || this.color)
      : (this.uncheckedColor || this.color);

    //
    // NOTE: we use a <div> around the label slot because of this Chrome bug.
    //
    // https://bugs.chromium.org/p/chromium/issues/detail?id=1413733
    //
    return html`
      <div
        class=${classMap({
          'form-control': true,
          'form-control--small': this.size === 'small',
          'form-control--medium': this.size === 'medium',
          'form-control--large': this.size === 'large',
          'form-control--checkbox-contained-wrapper': this.contained,
          'form-control--has-label': hasLabel,
        })}>

        <div
          part="form-control-label"
          id="label"
          class="form-control__label"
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
        </div>

        <label
          part="base"
          class=${classMap({
            checkbox: true,
            'checkbox--checked': this.checked,
            'checkbox--disabled': this.disabled,
            'checkbox--focused': this.hasFocus,
            'checkbox--indeterminate': this.indeterminate,
            'checkbox--contained': this.contained,
            'checkbox--custom-icon': hasCustomIcon,
            'checkbox--icon-only': iconOnly,
            'checkbox--no-border': this.borderless,
            'checkbox--horizontal': this.horizontal,
            'checkbox--small': this.size === 'small',
            'checkbox--medium': this.size === 'medium',
            'checkbox--large': this.size === 'large',
            'checkbox--default': effectiveColor === 'default',
            'checkbox--primary': effectiveColor === 'primary',
            'checkbox--secondary': effectiveColor === 'secondary',
            'checkbox--error': effectiveColor === 'error',
            'checkbox--info': effectiveColor === 'info',
            'checkbox--success': effectiveColor === 'success',
            'checkbox--warning': effectiveColor === 'warning',
            'checkbox--transparent': effectiveColor === 'transparent',
            'checkbox--has-description': hasDescription,
            'checkbox--has-selected-content': this.hasSlotController.test('selected-content'),
            'selection-card': isCard,
            'selection-card--has-image': hasImage,
            [`selection-card--image-${this.imagePosition}`]: hasImage,
            [`selection-card--control-${this.controlPosition}`]: isCard && this.controlPosition !== 'start'
          })}>

          <input
            class="checkbox__input"
            type="checkbox"
            title=${iconOnly ? '' : this.title /* An empty title prevents browser validation tooltips from appearing on hover */}
            aria-label=${ifDefined(iconOnly && this.title ? this.title : undefined)}
            name=${this.name}
            value=${ifDefined(this.value)}
            .indeterminate=${live(this.indeterminate)}
            .checked=${live(this.checked)}
            .disabled=${this.disabled}
            .required=${this.required}
            aria-checked=${this.checked ? 'true' : 'false'}
            aria-describedby=${hasDescription ? 'description' : ''}
            @click=${this.handleClick}
            @input=${this.handleInput}
            @invalid=${this.handleInvalid}
            @blur=${this.handleBlur}
            @focus=${this.handleFocus}
          />
          <span
            part="control${this.checked ? ' control--checked' : ''}${this.indeterminate
              ? ' control--indeterminate'
              : ''}"
            class="checkbox__control selection-card__control">

            ${this.checked && !this.indeterminate
              ? this.checkedIcon
                ? html`
                  <zn-icon part="checked-icon" class="checkbox__icon" src="${this.checkedIcon}"
                           size="${customIconSize}"></zn-icon>`
                : html`
                  <svg viewBox="0 0 16 16"
                       fill="none"
                       stroke="currentColor"
                       stroke-width="2"
                       class="svg-icon">
                    <polyline class="checkbox__checked-icon" points="4 7.8 6.9 10.6 12 5.4"></polyline>
                  </svg>`
              : ''}

            ${!this.checked && !this.indeterminate && hasCustomIcon
              ? html`
                <zn-icon part="unchecked-icon" class="checkbox__icon" src="${this.uncheckedIcon || this.checkedIcon}"
                         size="${customIconSize}"></zn-icon>`
              : ''}

            ${!this.checked && this.indeterminate
              ? html`
                <svg viewBox="0 0 16 16"
                     fill="none"
                     stroke="currentColor"
                     stroke-width="2"
                     part="indeterminate-icon"
                     class="checkbox__indeterminate-icon">
                  <line x1="4" y1="8" x2="12" y2="8"></line>
                </svg>`
              : ''}
          </span>

          ${hasImage
            ? html`
              <span part="image-container" class="selection-card__image-container">
                <slot name="image">
                  ${this.src
                    ? html`<img part="image" class="selection-card__image" src=${this.src} alt=${this.imageAlt}>`
                    : ''}
                </slot>
              </span>`
            : ''}

          <div part="label" class="checkbox__label selection-card__content"
               ?hidden=${!hasDefaultSlot && !this.cardTitle && !hasDescription}>
            <span part="card-title" class="selection-card__title">
              <slot></slot>${hasDefaultSlot ? '' : this.cardTitle}
            </span>
            <div
              aria-hidden=${hasDescription ? 'false' : 'true'}
              class="checkbox__description"
              id="description"
              part="description">
              <slot name="description">${this.description}</slot>
            </div>
            <div class="checkbox__selected-content-wrapper">
              <div class="checkbox__selected-content-inner">
                <slot
                  name="selected-content"
                  part="selected-content"
                  class="checkbox__selected-content"
                  @click=${this.handleSelectedContentClick}></slot>
              </div>
            </div>
          </div>
        </label>
      </div>
    `;
  }
}
