import '../../../dist/zn.min.js';
import { expect, fixture, html } from '@open-wc/testing';
import type ZnStatsTile from './stat.component';

describe('<zn-stat>', () => {
  it('should render a component', async () => {
    const el = await fixture(html` <zn-stat></zn-stat> `);

    expect(el).to.exist;
    expect(el.shadowRoot).to.exist;
  });

  it('renders a positive delta in the success text colour', async () => {
    const el = await fixture<HTMLElement>(html`
      <zn-stat amount="110" previous="100" show-delta style="--zn-color-success-fg: rgb(1, 2, 3)"></zn-stat>`);
    const positive = el.shadowRoot!.querySelector('.positive')!;

    expect(positive).to.exist;
    expect(getComputedStyle(positive).color).to.equal('rgb(1, 2, 3)');
  });

  it('renders the whole stat as a link with an arrow when given an href', async () => {
    const el = await fixture<HTMLElement>(html`
      <zn-stat layout="value-first" caption="Fails" amount="3" href="/fails" data-target="primary"></zn-stat>`);
    await (el as unknown as {updateComplete: Promise<unknown>}).updateComplete;
    const link = el.shadowRoot!.querySelector('a.stat-link')!;

    expect(link).to.exist;
    expect(link.getAttribute('href')).to.equal('/fails');
    expect(link.getAttribute('data-target')).to.equal('primary');
    expect(link.querySelector('.caption')!.textContent).to.equal('Fails');
    expect(link.querySelector('zn-icon.stat-link__icon')).to.exist;
  });

  it('renders no link without an href', async () => {
    const el = await fixture<HTMLElement>(html` <zn-stat amount="3"></zn-stat> `);

    expect(el.shadowRoot!.querySelector('a')).to.not.exist;
  });

  it('compares amounts written with separators and symbols', async () => {
    const el = await fixture<HTMLElement>(html`
      <zn-stat layout="tile" amount="$2,941" previous="$2,875" show-delta></zn-stat>`);
    await (el as unknown as {updateComplete: Promise<unknown>}).updateComplete;
    const delta = el.shadowRoot!.querySelector('.delta')!;

    expect(delta.classList.contains('delta--good')).to.be.true;
    expect(delta.textContent!.trim()).to.equal('2.3%');
  });

  it('shows the plain difference from a previous zero', async () => {
    const el = await fixture<HTMLElement>(html`
      <zn-stat layout="tile" amount="5" previous="0" show-delta invert-delta></zn-stat>`);
    await (el as unknown as {updateComplete: Promise<unknown>}).updateComplete;
    const delta = el.shadowRoot!.querySelector('.delta')!;

    expect(delta.classList.contains('delta--bad')).to.be.true;
    expect(delta.textContent!.trim()).to.equal('5');
  });

  it('shows no change from a previous zero that stays zero', async () => {
    const el = await fixture<HTMLElement>(html`
      <zn-stat layout="tile" amount="0" previous="0" show-delta></zn-stat>`);
    await (el as unknown as {updateComplete: Promise<unknown>}).updateComplete;
    const delta = el.shadowRoot!.querySelector('.delta')!;

    expect(delta.classList.contains('delta--flat')).to.be.true;
    expect(delta.textContent!.trim()).to.equal('No change');
  });

  it('colours a rise as bad news with invert-delta', async () => {
    const el = await fixture<HTMLElement>(html`
      <zn-stat layout="tile" amount="148" previous="140" show-delta invert-delta></zn-stat>`);
    await (el as unknown as {updateComplete: Promise<unknown>}).updateComplete;

    expect(el.shadowRoot!.querySelector('.delta')!.classList.contains('delta--bad')).to.be.true;
  });

  it('draws a sparkline from the spark values', async () => {
    const el = await fixture<HTMLElement>(html`<zn-stat layout="tile" amount="1" spark="1,3,2"></zn-stat>`);
    await (el as unknown as {updateComplete: Promise<unknown>}).updateComplete;

    expect(el.shadowRoot!.querySelectorAll('.spark path')).to.have.length(2);
  });

  it('toggles a selectable tile', async () => {
    const el = await fixture<HTMLElement & {selected: boolean; updateComplete: Promise<unknown>}>(html`
      <zn-stat layout="tile" selectable caption="Declined" amount="148"></zn-stat>`);
    await el.updateComplete;
    const button = el.shadowRoot!.querySelector('button')!;

    expect(button.getAttribute('aria-pressed')).to.equal('false');
    button.click();
    await el.updateComplete;
    expect(el.selected).to.be.true;
    expect(button.getAttribute('aria-pressed')).to.equal('true');
  });

  it('rolls each changed digit to its new value and keeps the amount readable', async () => {
    const el = await fixture<ZnStatsTile>(html`<zn-stat amount="$2,941" style="--zn-ease-out: ease-out"></zn-stat>`);
    const reels = () => [...el.shadowRoot!.querySelectorAll<HTMLElement>('.roll__reel')];

    expect(el.shadowRoot!.querySelector('.visually-hidden')!.textContent).to.equal('$2,941');
    expect(el.shadowRoot!.querySelector('.roll')!.getAttribute('aria-hidden')).to.equal('true');
    expect(reels().map(r => r.style.transform)).to.deep.equal(
      ['translateY(-20%)', 'translateY(-90%)', 'translateY(-40%)', 'translateY(-10%)']);
    const units = reels()[3];
    // A transition needs a computed style to start from
    units.getBoundingClientRect();

    el.amount = '$2,945';
    await el.updateComplete;

    expect(reels()[3]).to.equal(units);
    expect(units.style.transform).to.equal('translateY(-50%)');
    expect(units.getAnimations().length).to.equal(1);
  });
});

describe('<zn-stat> data-url', () => {
  const original = window.fetch;
  afterEach(() => { window.fetch = original; });

  it('keeps its own attributes until the data loads, then takes the response', async () => {
    let resolve!: (r: Response) => void;
    window.fetch = (() => new Promise<Response>(r => { resolve = r; })) as typeof fetch;
    const el = await fixture<ZnStatsTile>(html`
      <zn-stat layout="tile" caption="Sent" amount="—" data-url="/metrics/stats"></zn-stat>`);

    expect(el.amount).to.equal('—');
    resolve(new Response(JSON.stringify({amount: '1,204', description: '80 in 24 hours', spark: '1,2,3', tone: 'danger'})));
    await new Promise(r => setTimeout(r, 50));
    await el.updateComplete;

    expect(el.caption).to.equal('Sent');
    expect(el.amount).to.equal('1,204');
    expect(el.description).to.equal('80 in 24 hours');
    expect(el.spark).to.equal('1,2,3');
    expect(el.tone).to.equal('danger');
  });

  it('shows a placeholder while loading and the sparkline once loaded', async () => {
    let resolve!: (r: Response) => void;
    window.fetch = (() => new Promise<Response>(r => { resolve = r; })) as typeof fetch;
    const el = await fixture<ZnStatsTile>(html`
      <zn-stat layout="tile" caption="Sent" spark-color="info" data-url="/metrics/stats"></zn-stat>`);

    expect(el.loading).to.equal(true);
    expect(el.shadowRoot!.querySelector('.amount__skeleton')).to.exist;
    expect(el.shadowRoot!.querySelector('.foot__skeleton')).to.exist;
    expect(el.shadowRoot!.querySelector('[part="base"]')!.getAttribute('aria-busy')).to.equal('true');
    expect(el.shadowRoot!.querySelector('.spark__track')).to.exist;

    resolve(new Response(JSON.stringify({amount: '12', spark: '1,2,3'})));
    await new Promise(r => setTimeout(r, 50));
    await el.updateComplete;

    expect(el.loading).to.equal(false);
    expect(el.shadowRoot!.querySelector('.amount__skeleton')).to.not.exist;
    expect(el.shadowRoot!.querySelector('.spark svg')).to.exist;
  });

  it('holds no sparkline room while loading a data-url stat without spark-color', async () => {
    window.fetch = (() => new Promise<Response>(() => undefined)) as typeof fetch;
    const el = await fixture<ZnStatsTile>(html`
      <zn-stat layout="tile" caption="Open" data-url="/tickets/stat"></zn-stat>`);

    expect(el.loading).to.equal(true);
    expect(el.shadowRoot!.querySelector('.amount__skeleton')).to.exist;
    expect(el.shadowRoot!.querySelector('.spark')).to.not.exist;
  });

  it('holds no sparkline room for a loading stat that will not have one', async () => {
    const el = await fixture<ZnStatsTile>(html`<zn-stat layout="tile" caption="Sent" loading></zn-stat>`);
    expect(el.shadowRoot!.querySelector('.amount__skeleton')).to.exist;
    expect(el.shadowRoot!.querySelector('.spark')).to.not.exist;

    el.spark = '1,2';
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('.spark__track')).to.exist;
  });

  it('stops loading when the request fails', async () => {
    window.fetch = (() => Promise.resolve(new Response('', {status: 500}))) as typeof fetch;
    const el = await fixture<ZnStatsTile>(html`
      <zn-stat layout="tile" caption="Sent" amount="0" data-url="/metrics/stats"></zn-stat>`);
    await new Promise(r => setTimeout(r, 50));
    await el.updateComplete;

    expect(el.loading).to.equal(false);
    expect(el.amount).to.equal('0');
  });
});
