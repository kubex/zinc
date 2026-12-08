import '../../../dist/zn.min.js';
import { expect, fixture, html } from '@open-wc/testing';

describe('<zn-toggle>', () => {
  it('should render a component', async () => {
    const el = await fixture(html` <zn-toggle></zn-toggle> `);

    expect(el).to.exist;
  });

  it('should render the description under the label', async () => {
    const el = await fixture<HTMLElement>(html`
      <zn-toggle label="Email notifications" description="Receive an email when mentioned."></zn-toggle> `);

    const label = el.shadowRoot!.querySelector('.switch-label')!;
    const description = el.shadowRoot!.querySelector('[part="description"]')!;

    expect(description.textContent).to.include('Receive an email when mentioned.');
    expect(label.nextElementSibling).to.equal(description);
  });

  it('shows the label for its current state', async () => {
    const el = await fixture<HTMLElement & { updateComplete: Promise<boolean> }>(html`
      <zn-toggle label="Status" on-label="Enabled" off-label="Disabled" checked></zn-toggle> `);
    const label = () => el.shadowRoot!.querySelector('.switch-label')!.textContent;

    expect(label()).to.equal('Enabled');
    el.shadowRoot!.querySelector('input')!.click();
    await el.updateComplete;
    expect(label()).to.equal('Disabled');
  });

  it('emits zn-change when switched', async () => {
    const el = await fixture<HTMLElement & { updateComplete: Promise<boolean> }>(html` <zn-toggle label="On"></zn-toggle> `);
    let changes = 0;
    el.addEventListener('zn-change', () => changes++);

    el.shadowRoot!.querySelector<HTMLInputElement>('input')!.click();
    await el.updateComplete;

    expect(changes).to.equal(1);
  });

  describe('form submission', () => {
    it('should submit the value when checked', async () => {
      const form = await fixture<HTMLFormElement>(html`
        <form>
          <zn-toggle name="feature" value="enabled" checked></zn-toggle>
        </form>`);

      expect(new FormData(form).get('feature')).to.equal('enabled');
    });

    it('should submit "off" when unchecked', async () => {
      const form = await fixture<HTMLFormElement>(html`
        <form>
          <zn-toggle name="feature" value="enabled"></zn-toggle>
        </form>`);

      expect(new FormData(form).get('feature')).to.equal('off');
    });

    it('should submit the fallback value when unchecked', async () => {
      const form = await fixture<HTMLFormElement>(html`
        <form>
          <zn-toggle name="feature" value="enabled" fallback="disabled"></zn-toggle>
        </form>`);

      expect(new FormData(form).get('feature')).to.equal('disabled');
    });
  });

  it('keeps a right-hand label beside the switch', async () => {
    const el = await fixture<HTMLElement>(html`<zn-toggle label="Short" label-position="right" style="width: 400px"></zn-toggle>`);
    const toggle = el.shadowRoot!.querySelector('.switch__input-wrapper')!.getBoundingClientRect();
    const text = el.shadowRoot!.querySelector('.switch__label-wrapper')!.getBoundingClientRect();
    expect(text.left - toggle.right).to.be.within(0, 8);
  });

  it('makes the whole menu row the toggle, label first and switch at the end', async () => {
    const el = await fixture<HTMLElement & { checked: boolean }>(html`<zn-toggle label="Hide empty queues" menu style="width: 260px"></zn-toggle>`);
    const label = el.shadowRoot!.querySelector('label')!;
    const host = el.getBoundingClientRect();
    const box = label.getBoundingClientRect();

    expect(getComputedStyle(label).flexDirection).to.equal('row');
    expect([box.width, box.height]).to.deep.equal([host.width, host.height]);

    label.click();
    await el.updateComplete;
    expect(el.checked).to.be.true;
  });
});
