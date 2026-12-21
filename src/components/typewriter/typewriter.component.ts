import {type CSSResultGroup, html, unsafeCSS} from 'lit';
import {property, state} from 'lit/decorators.js';
import ZincElement from '../../internal/zinc-element';

import styles from './typewriter.scss';

/**
 * @summary Types its text out one character at a time, then shows anything slotted after it. Text that grows by
 * appending, as a stream does, carries on from where typing had reached.
 * @documentation https://zinc.style/components/typewriter
 * @status experimental
 * @since 2.0
 *
 * @event zn-finish - Emitted each time the shown text catches up with the slotted text.
 *
 * @slot - The text to type. Read as plain text.
 * @slot after - Content held back until typing finishes.
 *
 * @csspart base - The typed text wrapper.
 * @csspart caret - The blinking caret shown while typing.
 *
 * @usage
 * ```html
 * <zn-typewriter>Here are the articles that cover deep strike.</zn-typewriter>
 * ```
 */
export default class ZnTypewriter extends ZincElement {
  static styles: CSSResultGroup = unsafeCSS(styles);

  /** Milliseconds per character. */
  @property({type: Number}) speed = 18;

  /** Longer text types faster so it never takes more than this many milliseconds; appended text gets the same budget. */
  @property({type: Number, attribute: 'max-duration'}) maxDuration = 1500;

  /** Pads the typed text like a zn-sp, so after-slot content can sit flush beneath it. */
  @property({type: Boolean, reflect: true}) padded = false;

  @state() private _text = '';
  @state() private _shown = 0;

  private _timer?: ReturnType<typeof setTimeout>;
  private _step = 1;

  get done(): boolean {
    return this._shown >= this._text.length;
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    clearTimeout(this._timer);
    this._timer = undefined;
  }

  private _handleSlotChange = (event: Event) => {
    const slot = event.target as HTMLSlotElement;
    const text = slot.assignedNodes({flatten: true}).map(node => node.textContent ?? '').join('').trim();
    if (text !== this._text) {
      this._start(text, text.startsWith(this._text));
    }
  };

  private _start(text: string, grows: boolean) {
    const from = grows ? this._shown : 0;
    this._text = text;
    this._shown = from;
    if (this.done || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      clearTimeout(this._timer);
      this._timer = undefined;
      this._finish();
      return;
    }
    const delay = Math.max(this.speed, 1);
    this._step = Math.max(1, Math.ceil((text.length - from) * delay / Math.max(this.maxDuration, delay)));
    // Rescheduling a running tick would starve it while text arrives faster than one tick.
    if (grows && this._timer !== undefined) {
      return;
    }
    clearTimeout(this._timer);
    this._timer = setTimeout(this._tick, delay);
  }

  private _tick = () => {
    this._shown = Math.min(this._text.length, this._shown + this._step);
    if (this.done) {
      this._timer = undefined;
      this._finish();
    } else {
      this._timer = setTimeout(this._tick, Math.max(this.speed, 1));
    }
  };

  private _finish() {
    this._shown = this._text.length;
    this.emit('zn-finish');
  }

  // No whitespace between top-level nodes: a consumer's inherited white-space: pre-* would render it as blank lines.
  render() {
    return html`<span part="base" class="typewriter">
        <span class="typewriter__label">${this._text}</span>
        <span aria-hidden="true" class="typewriter__typed">${this._text.slice(0, this._shown)}${this.done ? '' : html`<span part="caret" class="typewriter__caret"></span>`}</span>
        <span aria-hidden="true" class="typewriter__space">${this._text}</span>
      </span><slot class="typewriter__source" @slotchange=${this._handleSlotChange}></slot><div class="typewriter__after" ?hidden=${!this.done}><slot name="after"></slot></div>`;
  }
}
