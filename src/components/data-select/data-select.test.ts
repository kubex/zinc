import '../../../dist/zn.min.js';
import { expect, fixture, html } from '@open-wc/testing';

describe('<zn-data-select>', () => {
  it('should render a component', async () => {
    const el = await fixture(html` <zn-data-select></zn-data-select> `);

    expect(el).to.exist;
  });

  it('keeps the menu padding around its options', async () => {
    const el = await fixture(html`
      <zn-data-select provider="country" style="--zn-menu-padding: 4px"></zn-data-select>`);
    const listbox = el.shadowRoot!.querySelector('zn-select')!.shadowRoot!.querySelector('.select__listbox')!;

    expect(getComputedStyle(listbox).paddingBlockStart).to.equal('4px');
  });
});
