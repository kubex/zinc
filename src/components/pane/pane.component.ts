import {classMap} from "lit/directives/class-map.js";
import {type CSSResultGroup, html, unsafeCSS} from 'lit';
import {OverlayScrollbarController} from '../../internal/overlay-scrollbar';
import {property} from "lit/decorators.js";
import ZincElement from '../../internal/zinc-element';

import styles from './pane.scss';

/**
 * @summary Panes are containers with an optional header that scroll their own overflowing content.
 * @documentation https://zinc.style/components/pane
 * @status experimental
 * @since 1.0
 *
 * @slot - The default slot.
 */
export default class ZnPane extends ZincElement {
  static styles: CSSResultGroup = unsafeCSS(styles);

  @property({type: Boolean}) flush: boolean;

  protected _header: HTMLElement | null = null;

  protected readonly _overlayScrollbar = new OverlayScrollbarController(this, () => this.renderRoot.querySelector<HTMLElement>('.pane__content'));

  connectedCallback() {
    super.connectedCallback();
    this._header = Array.from(this.children).find((child): child is HTMLElement => child.tagName === 'ZN-HEADER') ?? null;
  }

  render() {
    if (this._header) {
      this.classList.add("with-header");
      this._header.setAttribute('slot', 'top')
    }

    return html`
      ${this._header}
      <div class="${classMap({
        'pane__content': true,
        'pane__content--flush': this.flush,
      })}">
        <slot></slot>
      </div>`;
  }
}
