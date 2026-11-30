import { classMap } from "lit/directives/class-map.js";
import { type CSSResultGroup, html, unsafeCSS } from 'lit';
import { property } from 'lit/decorators.js';
import ZincElement from '../../internal/zinc-element';

import styles from './tile-property.scss';

/**
 * @summary Tile properties show a captioned value, with an optional icon, inside a tile.
 * @documentation https://zinc.style/components/tile-property
 * @status experimental
 * @since 1.0
 *
 * @slot - The default slot.
 */
export default class ZnTileProperty extends ZincElement {
  static styles: CSSResultGroup = unsafeCSS(styles);

  @property({ attribute: 'caption', reflect: true }) caption: string;
  @property({ attribute: 'description', reflect: true }) description: string;
  @property({ attribute: 'icon', reflect: true }) icon: string;

  render() {
    return html`
      <div class="${classMap({'tile__property': true})}">
        ${this.icon ? html`
          <zn-icon part="icon" class="tile__icon" src="${this.icon}"></zn-icon>` : ''}
        <div class="tile__property_container">
          <p part="caption" class="tile__caption">${this.caption}</p>
          <slot part="description" class="tile__description">${this.description}</slot>
        </div>
      </div>`;
  }
}
