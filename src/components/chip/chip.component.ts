import {classMap} from "lit/directives/class-map.js";
import {type CSSResultGroup, html, unsafeCSS} from 'lit';
import {HasSlotController} from "../../internal/slot";
import {property} from 'lit/decorators.js';
import ZincElement from '../../internal/zinc-element';

import styles from './chip.scss';

/**
 * @summary Chips are compact labels for tags, categories and other small pieces of information.
 * @documentation https://zinc.style/components/chip
 * @status experimental
 * @since 1.0
 *
 * @slot - The default slot.
 *
 * @csspart base - The component's base wrapper.
 *
 * @cssproperty --chip-color-override - The text, icon and tinted background colour of a `custom` chip.
 */
export default class ZnChip extends ZincElement {
  static styles: CSSResultGroup = unsafeCSS(styles);

  @property() icon: string = '';
  @property() caption: string = '';

  @property({attribute: 'icon-size', type: Number}) iconSize: number = 18;

  /** `ai` marks AI-generated content only. */
  @property() type: 'info' | 'success' | 'warning' | 'error' | 'primary' | 'ai' |
    'transparent' | 'custom' | 'neutral' = 'neutral';

  /** Fills the chip with its type colour. */
  @property({type: Boolean}) solid = false;

  /** Leads the label with a dot in the type colour. */
  @property({type: Boolean}) dot = false;

  /** `small` fits a chip inline with body text or in a dense table row. */
  @property({reflect: true}) size: 'small' | 'medium' = 'medium';

  /** Sets the label in the monospace font, for identifiers such as subjects, channels and types. */
  @property({type: Boolean, reflect: true}) mono = false;

  @property({attribute: 'flush', type: Boolean, reflect: true}) flush: boolean = false;
  @property({attribute: 'flush-x', type: Boolean, reflect: true}) flushX: boolean = false;
  @property({attribute: 'flush-y', type: Boolean, reflect: true}) flushY: boolean = false;

  private readonly hasSlotController = new HasSlotController(this, '[default]', 'action');

  render() {
    const hasContent = this.hasSlotController.test('[default]')
    return html`
      <div part="base" class="${classMap({
        'chip': true,
        'chip--with-content': hasContent,
        'chip--no-content': !hasContent,
        'chip--with-icon': this.icon,
        'chip--flush': this.flush,
        'chip--flush-x': this.flushX,
        'chip--flush-y': this.flushY,
        'chip--info': this.type === 'info',
        'chip--success': this.type === 'success',
        'chip--warning': this.type === 'warning',
        'chip--error': this.type === 'error',
        'chip--primary': this.type === 'primary',
        'chip--transparent': this.type === 'transparent',
        'chip--custom': this.type === 'custom',
        'chip--neutral': this.type === 'neutral',
        'chip--ai': this.type === 'ai',
        'chip--solid': this.solid,
        'chip--dot': this.dot,
        'chip--small': this.size === 'small',
        'chip--mono': this.mono,
      })}">
        ${this.icon ? html`
          <zn-icon src="${this.icon}" size="${this.iconSize}"></zn-icon>` : ''}
        ${this.caption ? html`
          <span class="chip__caption">${this.caption}</span>` : ''}
        ${hasContent ? html`
          <span class="chip__value"><slot></slot></span>` : ''}
        ${this.hasSlotController.test('action') ? html`
          <slot name="action" class="chip__action"></slot>` : ''}
      </div>
    `;
  }
}
