import '../../../dist/zn.min.js';
import {expect, fixture, html} from '@open-wc/testing';
import type ZnCodeViewer from './code-viewer.component';

describe('<zn-code-viewer>', () => {
  it('pretty-prints and highlights JSON, one numbered line each', async () => {
    const el = await fixture<ZnCodeViewer>(html`<zn-code-viewer value='{"id":7,"ok":true}'></zn-code-viewer>`);
    const lines = el.shadowRoot!.querySelectorAll('.line');

    expect(lines.length).to.equal(4);
    expect(el.shadowRoot!.querySelector('.t-key')!.textContent).to.equal('"id"');
    expect(el.shadowRoot!.querySelector('.code__format')).to.exist;
  });

  it('shows JSON on one line when raw', async () => {
    const el = await fixture<ZnCodeViewer>(html`<zn-code-viewer raw value='{"id":7}'></zn-code-viewer>`);

    expect(el.formatted).to.equal('{"id":7}');
    expect(el.shadowRoot!.querySelectorAll('.line').length).to.equal(1);
  });

  it('labels text that is not JSON and renders markup as text', async () => {
    const el = await fixture<ZnCodeViewer>(html`<zn-code-viewer label="Status" .value=${'<b>404</b>'}></zn-code-viewer>`);

    expect(el.shadowRoot!.querySelector('.code__format')).to.not.exist;
    expect(el.shadowRoot!.querySelector('.code__label')!.textContent).to.equal('Status');
    expect(el.shadowRoot!.querySelector('b')).to.not.exist;
    expect(el.shadowRoot!.querySelector('.line')!.textContent).to.equal('<b>404</b>');
  });

  it('keeps a JSON string or number as plain text', async () => {
    const el = await fixture<ZnCodeViewer>(html`<zn-code-viewer value="42"></zn-code-viewer>`);

    expect(el.shadowRoot!.querySelector('.code__format')).to.not.exist;
  });
});
