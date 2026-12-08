import '../../../dist/zn.min.js';
import { expect, fixture, html } from '@open-wc/testing';
import type ZnOption from './option.component';

describe('<zn-option>', () => {
  it('should render a component', async () => {
    const el = await fixture(html` <zn-option></zn-option> `);

    expect(el).to.exist;
  });

  it('keeps the selected fill through hover and keyboard focus', async () => {
    // Inject the palette so the computed colors resolve deterministically in the test environment.
    const el = await fixture<ZnOption>(html`
      <zn-option
        value="a"
        selected
        style="--zn-color-primary-100: rgb(10, 20, 30); --zn-color-primary-200: rgb(40, 50, 60);">
        A
      </zn-option>
    `);
    await el.updateComplete;

    const base = el.shadowRoot!.querySelector<HTMLElement>('.option')!;
    expect(getComputedStyle(base).backgroundColor).to.equal('rgb(40, 50, 60)');

    el.current = true;
    await el.updateComplete;
    expect(getComputedStyle(base).backgroundColor, 'current').to.equal('rgb(40, 50, 60)');

    el.current = false;
    el.hasHover = true;
    await el.updateComplete;
    expect(getComputedStyle(base).backgroundColor, 'hover').to.equal('rgb(40, 50, 60)');
  });

  it('highlights an unselected option on hover', async () => {
    const el = await fixture<ZnOption>(html`
      <zn-option value="a" style="--zn-color-primary-100: rgb(10, 20, 30);">A</zn-option>
    `);
    el.hasHover = true;
    await el.updateComplete;
    const base = el.shadowRoot!.querySelector<HTMLElement>('.option')!;
    expect(getComputedStyle(base).backgroundColor).to.equal('rgb(10, 20, 30)');
  });
});
