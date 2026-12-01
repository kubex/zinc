import {type CSSResultGroup, html, unsafeCSS} from 'lit';
import {defaultValue} from "../../internal/default-value";
import {FormControlController, validValidityState} from "../../internal/form";
import {ifDefined} from "lit/directives/if-defined.js";
import {property, query} from 'lit/decorators.js';
import ZincElement from '../../internal/zinc-element';
import type {ZincFormControl} from '../../internal/zinc-element';
import type {ZnMenuSelectEvent} from "../../events/zn-menu-select";
import type ZnButton from "../button";
import type ZnDropdown from "../dropdown";

import styles from './split-button.scss';

/**
 * @summary A primary action button joined to a dropdown of related secondary actions.
 * @documentation https://zinc.style/components/split-button
 * @status experimental
 * @since 1.0
 *
 * @dependency zn-dropdown
 * @dependency zn-button-group
 * @dependency zn-button
 *
 * @slot menu - The `<zn-menu>` shown when the caret is clicked.
 * @slot trigger - Replaces the default button group.
 */
export default class ZnSplitButton extends ZincElement implements ZincFormControl {
  static styles: CSSResultGroup = unsafeCSS(styles);

  private readonly formControlController = new FormControlController(this);

  @property() caption: string;

  @property() href: string;

  @property() name: string;

  @property() value: string;

  @defaultValue() defaultValue: string;

  @property() type: string;

  @query('zn-dropdown') dropdown: ZnDropdown;

  @query('zn-button#trigger-btn') button: ZnButton;

  connectedCallback() {
    super.connectedCallback();
    this.addEventListener('zn-menu-select', this.handleMenuItemClick);
    this.defaultValue = this.value;
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.removeEventListener('zn-menu-select', this.handleMenuItemClick);
  }

  public handleMenuItemClick(e: ZnMenuSelectEvent) {
    if (this.dropdown) {
      this.value = e.detail.value;
      this.dropdown.hide();
    }

    if (this.type === 'submit') {
      this.formControlController.submit();
    }
  }

  public handleTriggerClick() {
    this.value = this.defaultValue;

    if (this.type === 'submit') {
      this.formControlController.submit();
    }
  }

  // Only the caret, the trigger's last button, opens the menu; the main button runs its own action. Arrow keys still
  // open it from either button.
  private _onlyCaret = (e: Event) => {
    if (e instanceof KeyboardEvent && e.key !== 'Enter' && e.key !== ' ') return;
    const button = e.composedPath().find(node => node instanceof Element && node.tagName === 'ZN-BUTTON') as Element | undefined;
    const buttons = button?.parentElement?.querySelectorAll(':scope > zn-button');
    if (button && buttons && button !== buttons[buttons.length - 1]) e.stopPropagation();
  };

  render() {
    return html`
      <zn-dropdown placement="bottom-end">
        ${this.renderTriggerSlot()}
        <div>
          <slot name="menu"></slot>
        </div>
      </zn-dropdown>
    `;
  }

  private renderTriggerSlot() {
    const hasTriggerSlot = !!this.querySelector('[slot="trigger"]');
    if (hasTriggerSlot) {
      // A slotted zn-button-group is display: contents and has no box to anchor the menu to
      return html`
        <div slot="trigger" @click=${this._onlyCaret} @keydown=${this._onlyCaret} @keyup=${this._onlyCaret}>
          <slot name="trigger"></slot>
        </div>`;
    }

    return html`
      <div slot="trigger" @click=${this._onlyCaret} @keydown=${this._onlyCaret} @keyup=${this._onlyCaret}>
        <zn-button-group>
          <zn-button id="trigger-btn"
                     href=${ifDefined(this.href)}
                     @click=${this.handleTriggerClick}>
            ${this.caption}
          </zn-button>
          <zn-button class="split-button__caret" icon="chevron-down@lu" icon-size="16" label="More options"></zn-button>
        </zn-button-group>
      </div>
    `;
  }

  checkValidity(): boolean {
    if (this._isButton() && this.button) {
      return this.button.checkValidity();
    }

    return true;
  }

  getForm(): HTMLFormElement | null {
    return this.formControlController.getForm();
  }

  reportValidity() {
    if (this._isButton() && this.button) {
      return this.button.reportValidity();
    }

    return true;
  }

  setCustomValidity(message: string) {
    if (this._isButton()) {
      this.button.setCustomValidity(message);
      this.formControlController.updateValidity();
    }
  }

  get validity() {
    if (this._isButton() && this.button) {
      return this.button.validity;
    }

    return validValidityState;
  }

  get validationMessage() {
    if (this._isButton() && this.button) {
      return this.button.validationMessage;
    }

    return '';
  }

  private _isButton() {
    return this.type === 'submit' || this.type === 'button' || this.type === 'reset';
  }
}
