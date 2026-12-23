import '../../../dist/zn.min.js';
import {expect, fixture, html} from '@open-wc/testing';
import type ZnInput from '../input';
import type ZnSelect from '../select';
import type ZnSplitInput from './split-input.component';

const parts = (el: ZnSplitInput) => ({
  amount: el.shadowRoot!.querySelector<ZnInput>('zn-input')!,
  unit: el.shadowRoot!.querySelector<ZnSelect>('zn-select'),
});

describe('<zn-split-input>', () => {
  it('splits the value into amount and unit, longest unit first', async () => {
    const el = await fixture<ZnSplitInput>(html`<zn-split-input value="5ms" units="s ms m"></zn-split-input>`);
    const {amount, unit} = parts(el);
    expect(amount.value).to.equal('5');
    expect(unit!.value).to.equal('ms');
  });

  it('joins amount, separator and unit as the user edits', async () => {
    const el = await fixture<ZnSplitInput>(html`
      <zn-split-input value="14 days" separator=" " units='{"days":"Days","weeks":"Weeks"}'></zn-split-input>`);
    const {amount, unit} = parts(el);

    amount.value = '3';
    amount.dispatchEvent(new CustomEvent('zn-input'));
    unit!.value = 'weeks';
    unit!.dispatchEvent(new CustomEvent('zn-change'));
    expect(el.value).to.equal('3 weeks');
  });

  it('is empty while the amount is empty, and fails required', async () => {
    const el = await fixture<ZnSplitInput>(html`<zn-split-input required units="px rem"></zn-split-input>`);
    await el.updateComplete;
    await parts(el).amount.updateComplete;
    expect(el.value).to.equal('');
    expect(el.checkValidity()).to.be.false;
  });

  it('shows a single unit as a suffix', async () => {
    const el = await fixture<ZnSplitInput>(html`<zn-split-input value="45" units='{"":"seconds"}'></zn-split-input>`);
    const {amount, unit} = parts(el);
    expect(unit).to.be.null;
    expect(amount.querySelector('[slot="suffix"]')!.textContent).to.equal('seconds');
    expect(amount.value).to.equal('45');
  });

  it('submits one field', async () => {
    const form = await fixture<HTMLFormElement>(html`
      <form><zn-split-input name="interval" value="1m" units="d w m"></zn-split-input></form>`);
    await form.querySelector<ZnSplitInput>('zn-split-input')!.updateComplete;
    expect(new FormData(form).get('interval')).to.equal('1m');
  });
});
