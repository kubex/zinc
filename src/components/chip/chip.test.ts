import '../../../dist/zn.min.js';
import { expect, fixture, html } from '@open-wc/testing';

describe('<zn-chip>', () => {
  it('should render a component', async () => {
    const el = await fixture(html` <zn-chip></zn-chip> `);

    expect(el).to.exist;
  });

  it('should colour a custom chip from its override', async () => {
    const el = await fixture<HTMLElement>(html`
      <zn-chip type="custom" style="--chip-color-override: rgb(15, 118, 110)">Ticket</zn-chip>`);
    const base = el.shadowRoot!.querySelector<HTMLElement>('[part="base"]')!;

    expect(getComputedStyle(base).color).to.equal('rgb(15, 118, 110)');
    expect(getComputedStyle(base).backgroundColor).to.match(/0\.1\)$/);
  });

  it('should use the text colour for a custom chip without an override', async () => {
    const el = await fixture<HTMLElement>(html`<zn-chip type="custom">Ticket</zn-chip>`);
    const neutral = await fixture<HTMLElement>(html`<zn-chip>Ticket</zn-chip>`);
    const colour = (chip: HTMLElement) => getComputedStyle(chip.shadowRoot!.querySelector('[part="base"]')!).color;

    expect(colour(el)).to.equal(colour(neutral));
  });

  it('applies the ai, solid and dot classes', async () => {
    const el = await fixture<HTMLElement>(html`<zn-chip type="ai" solid dot>Generated</zn-chip>`);
    const base = el.shadowRoot!.querySelector('[part="base"]')!;

    expect(base.classList.contains('chip--ai')).to.be.true;
    expect(base.classList.contains('chip--solid')).to.be.true;
    expect(base.classList.contains('chip--dot')).to.be.true;
  });

  it('fills a solid chip with its type colour', async () => {
    const el = await fixture<HTMLElement>(html`
      <zn-chip type="custom" solid style="--chip-color-override: rgb(15, 118, 110)">Ticket</zn-chip>`);
    const base = el.shadowRoot!.querySelector('[part="base"]')!;

    expect(getComputedStyle(base).backgroundColor).to.equal('rgb(15, 118, 110)');
  });

  it('sizes a small chip at 18px and sets a mono chip in the monospace font', async () => {
    const el = await fixture<HTMLElement>(html`<zn-chip size="small" mono>orders.created</zn-chip>`);
    const base = (chip: HTMLElement) => getComputedStyle(chip.shadowRoot!.querySelector('[part="base"]')!);

    expect(base(el).height).to.equal('18px');
    expect(base(el).fontFamily).to.contain('monospace');
  });
});
