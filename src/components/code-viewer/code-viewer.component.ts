import {type CSSResultGroup, html, nothing, type TemplateResult, unsafeCSS} from 'lit';
import {property, state} from 'lit/decorators.js';
import ZincElement from '../../internal/zinc-element';

import styles from './code-viewer.scss';

const JSON_TOKEN = /("(?:[^"\\]|\\.)*")(\s*:)?|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)|(true|false|null)/g;

/**
 * @summary Code viewers show a block of text or JSON with line numbers, JSON highlighting and a copy button.
 * @documentation https://zinc.style/components/code-viewer
 * @status experimental
 * @since 2.0
 *
 * @csspart base - The viewer's wrapper.
 * @csspart bar - The bar above the code.
 * @csspart code - The `<pre>` holding the lines.
 *
 * @cssproperty --zn-code-viewer-background - The block's fill; dark in every theme by default.
 * @cssproperty --zn-code-viewer-max-height - The height the code scrolls past.
 */
export default class ZnCodeViewer extends ZincElement {
  static styles: CSSResultGroup = unsafeCSS(styles);

  /** The text to show. A JSON object or array gets the Formatted/Raw switch and highlighting. */
  @property() value = '';

  /** The bar's caption for text that is not JSON. */
  @property() label = 'Text';

  /** Shows JSON on one line, as it arrived, instead of pretty-printed. */
  @property({type: Boolean, reflect: true}) raw = false;

  @state() private copied = false;

  private copiedTimer = 0;

  private get json(): unknown {
    try {
      const parsed: unknown = JSON.parse(this.value);
      return typeof parsed === 'object' && parsed !== null ? parsed : undefined;
    } catch {
      return undefined;
    }
  }

  /** The text as shown, which is also what Copy copies. */
  get formatted(): string {
    const json = this.json;
    if (json === undefined) {
      return this.value;
    }
    return this.raw ? JSON.stringify(json) : JSON.stringify(json, null, 2);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    window.clearTimeout(this.copiedTimer);
  }

  private setRaw(raw: boolean) {
    this.raw = raw;
  }

  private async copy() {
    try {
      await navigator.clipboard.writeText(this.formatted);
      this.copied = true;
      window.clearTimeout(this.copiedTimer);
      this.copiedTimer = window.setTimeout(() => {
        this.copied = false;
      }, 1600);
    } catch {
      // Clipboard refused; the code is still selectable.
    }
  }

  render() {
    const isJson = this.json !== undefined;
    return html`
      <div part="base" class="code">
        <div part="bar" class="code__bar">
          ${isJson ? html`
            <span class="code__format" role="group" aria-label="Format">
              <button aria-pressed="${!this.raw}" @click="${() => this.setRaw(false)}">Formatted</button>
              <button aria-pressed="${this.raw}" @click="${() => this.setRaw(true)}">Raw</button>
            </span>` : html`<span class="code__label">${this.label}</span>`}
          <button class="code__copy" @click="${this.copy}">
            <zn-icon src="${this.copied ? 'check@lu' : 'copy@lu'}" size="13"></zn-icon>
            <span>${this.copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
        <pre part="code">${this.value === '' ? nothing : this.formatted.split('\n')
          .map(line => html`<span class="line">${isJson ? highlight(line) : line}</span>`)}</pre>
      </div>`;
  }
}

function highlight(line: string): (TemplateResult | string)[] {
  const out: (TemplateResult | string)[] = [];
  let last = 0;
  for (const m of line.matchAll(JSON_TOKEN)) {
    out.push(line.slice(last, m.index));
    if (m[2]) {
      out.push(html`<span class="t-key">${m[1]}</span>${m[2]}`);
    } else {
      const cls = m[1] ? 't-str' : m[4] === 'null' ? 't-null' : 't-num';
      out.push(html`<span class="${cls}">${m[0]}</span>`);
    }
    last = m.index! + m[0].length;
  }
  out.push(line.slice(last));
  return out;
}
