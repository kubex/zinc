import '../../../dist/zn.min.js';
import {expect, fixture, html} from '@open-wc/testing';

describe('<zn-color-select>', () => {
  it('should render a component', async () => {
    const el = await fixture(html`<zn-color-select></zn-color-select>`);
    expect(el).to.exist;
    expect(el.shadowRoot).to.exist;
  });

  it('should list the nine built-in colors', async () => {
    const el = await fixture(html`<zn-color-select></zn-color-select>`);
    const options = el.shadowRoot!.querySelectorAll('zn-option');
    expect(options.length).to.equal(9);
  });

  it('should show the selected color swatch in the preview', async () => {
    const el = await fixture(html`<zn-color-select value="red"></zn-color-select>`);
    const swatch = el.shadowRoot!.querySelector('[slot="prefix"]')!;
    expect(swatch.classList.contains('color-swatch--red')).to.be.true;
  });

  it('should show an empty swatch when no color is selected', async () => {
    const el = await fixture(html`<zn-color-select></zn-color-select>`);
    const swatch = el.shadowRoot!.querySelector('[slot="prefix"]')!;
    expect(swatch.classList.contains('color-swatch--empty')).to.be.true;
  });

  it('should pick any colour with custom, emitting zn-input once per change, and clear it', async () => {
    const el = await fixture<HTMLElement & { value: string }>(html`<zn-color-select custom clearable></zn-color-select>`);
    const root = el.shadowRoot!;
    expect(root.querySelector('zn-select')).to.equal(null);
    expect(root.querySelector('[part="swatch"]')!.classList.contains('color-swatch--empty')).to.be.true;

    let inputs = 0;
    el.addEventListener('zn-input', () => inputs++);
    const picker = root.querySelector('zn-color-picker') as HTMLElement & { value: string; updateComplete: Promise<boolean> };
    picker.value = '#0f766e';
    picker.dispatchEvent(new CustomEvent('zn-input', {bubbles: true, composed: true}));
    picker.dispatchEvent(new CustomEvent('zn-input', {bubbles: true, composed: true}));
    expect(el.value.toLowerCase()).to.equal('#0f766e');
    expect(inputs).to.equal(1);

    await (el as unknown as { updateComplete: Promise<boolean> }).updateComplete;
    expect(root.querySelector<HTMLElement>('[part="swatch"]')!.style.background).to.contain('rgb(15, 118, 110)');
    root.querySelector<HTMLElement>('.custom__clear')!.click();
    expect(el.value).to.equal('');
  });

  it('should ignore a format switch but take black picked from empty', async () => {
    const el = await fixture<HTMLElement & { value: string }>(html`<zn-color-select custom></zn-color-select>`);
    const picker = el.shadowRoot!.querySelector('zn-color-picker') as HTMLElement & { value: string; format: string };
    const emit = () => picker.dispatchEvent(new CustomEvent('zn-input', {bubbles: true, composed: true}));

    picker.format = 'rgb';
    emit();
    expect(el.value).to.equal('');

    picker.value = '#000000';
    emit();
    expect(el.value).to.equal('#000000');
  });

  it('should report a missing or custom error in custom mode', async () => {
    const el = await fixture<HTMLElement & { reportValidity: () => boolean; setCustomValidity: (m: string) => void; validationMessage: string }>(
      html`<zn-color-select custom required></zn-color-select>`);
    let invalid = 0;
    el.addEventListener('zn-invalid', () => invalid++);

    expect(el.reportValidity()).to.be.false;
    expect(invalid).to.equal(1);
    expect(el.shadowRoot!.activeElement?.id).to.equal('trigger');

    (el as unknown as { value: string }).value = '#0f766e';
    expect(el.reportValidity()).to.be.true;
    el.setCustomValidity('Pick a brand colour');
    expect(el.reportValidity()).to.be.false;
    expect(el.validationMessage).to.equal('Pick a brand colour');
  });
});
