import {type CSSResultGroup, html, nothing, unsafeCSS} from 'lit';
import {property} from 'lit/decorators.js';
import ZincElement from '../../internal/zinc-element';

import styles from './order-table.scss';

interface OrderTableLine {
  caption?: string;
  summary?: string;
  data: string[];
}

interface OrderTableData {
  headers: string[];
  items: (OrderTableLine & { sub?: OrderTableLine[] })[];
  subtotal?: string;
  shipping?: string;
  tax?: string;
  discount?: string;
  total?: string;
  paid?: string;
  remaining?: string;
}

/**
 * @summary Order tables show grouped order lines followed by subtotal, shipping, tax, discount and total rows.
 * @documentation https://zinc.style/components/order-table
 * @status experimental
 * @since 1.0
 */
export default class ZnOrderTable extends ZincElement {
  static styles: CSSResultGroup = unsafeCSS(styles);

  @property({type: Object, reflect: true}) data: OrderTableData;

  connectedCallback() {
    if (this.data === null || this.data === undefined) {
      if (this.childNodes.length > 0 && this.childNodes[0].nodeType === 3) {
        try {
          this.data = JSON.parse(this.childNodes[0].textContent ?? '') as OrderTableData;
        } catch (e) { /* empty */
        }
      }
    }

    super.connectedCallback();
  }

  render() {
    const headers = this.data?.headers ?? [];
    const columns = Math.max(headers.length, 1);

    return html`
      <div class="scroller">
        <table>
          ${headers.length ? html`
            <thead>
              <tr>
                ${headers.map(header => html`<th scope="col">${header}</th>`)}
              </tr>
            </thead>` : nothing}
          <tbody>
            ${(this.data?.items ?? []).map(item => item.sub?.length
              ? this.renderGroup(item, item.sub, columns)
              : this.renderLine(item, columns, 'line'))}
          </tbody>
          ${this.renderSummary(columns)}
        </table>
      </div>
    `;
  }

  // A parent with no data of its own is a heading over its lines; one with data is a line, and its sub lines adjust it.
  private renderGroup(parent: OrderTableLine, sub: OrderTableLine[], columns: number) {
    const heading = !parent.data?.length;
    const subKind = heading ? 'sub' : 'sub adjustment';

    return html`
      ${this.renderLine(parent, columns, heading ? 'group' : 'line parent')}
      ${sub.map((line, i) => this.renderLine(line, columns, i === sub.length - 1 ? `${subKind} last` : subKind))}
    `;
  }

  private renderLine(line: OrderTableLine, columns: number, kind: string) {
    const data = line.data ?? [];

    return html`
      <tr class=${kind}>
        <th scope="row">
          ${line.caption ? html`<div class="caption">${line.caption}</div>` : nothing}
          ${line.summary ? html`<div class="line-summary">${line.summary}</div>` : nothing}
        </th>
        ${Array.from({length: columns - 1}, (_, i) => html`<td>${data[i] ?? ''}</td>`)}
      </tr>
    `;
  }

  private renderSummary(columns: number) {
    const rows: [string, string | undefined, string?][] = [
      ['Subtotal', this.data?.subtotal],
      ['Shipping', this.data?.shipping],
      ['Tax', this.data?.tax],
      ['Discount', this.data?.discount],
      ['Grand total', this.data?.total, 'total'],
      ['Amount paid', this.data?.paid],
      ['Amount outstanding', this.data?.remaining, 'remaining'],
    ];
    const shown = rows.filter(([, value]) => value);
    if (!shown.length) return nothing;

    return html`
      <tfoot>
        ${shown.map(([title, value, kind]) => html`
          <tr class="summary-item ${kind ?? ''}">
            <td class="summary-item-title" colspan=${Math.max(columns - 1, 1)}>${title}</td>
            <td class="summary-item-value">${value}</td>
          </tr>
        `)}
      </tfoot>
    `;
  }
}
