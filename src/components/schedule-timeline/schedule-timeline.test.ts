import '../../../dist/zn.min.js';
import {expect, fixture, html} from '@open-wc/testing';
import type ZnScheduleTimeline from './schedule-timeline.component';

const bars = (el: ZnScheduleTimeline, row: number, modifier = '') =>
  el.shadowRoot!.querySelectorAll('.timeline__track')[row].querySelectorAll(`.timeline__bar${modifier}`);

const barStyle = (el: ZnScheduleTimeline, row: number) => (bars(el, row)[0] as HTMLElement).style;

describe('<zn-schedule-timeline>', () => {
  it('should render a row per day', async () => {
    const el: ZnScheduleTimeline = await fixture(html`
      <zn-schedule-timeline value='{"mon":["09:00-12:30","13:30-17:30"],"sat":["10:00-14:00"]}'></zn-schedule-timeline>`);

    expect(el.shadowRoot!.querySelectorAll('.timeline__track').length).to.equal(7);
    expect(bars(el, 0).length).to.equal(2);
    expect(bars(el, 6).length).to.equal(0);
  });

  it('should place bars within the drawn hours', async () => {
    const el: ZnScheduleTimeline = await fixture(html`
      <zn-schedule-timeline start-hour="8" end-hour="16" value='{"mon":["10:00-12:00"]}'></zn-schedule-timeline>`);

    expect(barStyle(el, 0).left).to.equal('25%');
    expect(barStyle(el, 0).width).to.equal('25%');
  });

  it('should show a single weekday', async () => {
    const el: ZnScheduleTimeline = await fixture(html`
      <zn-schedule-timeline day="sat" value='{"sat":["10:00-14:00"]}'></zn-schedule-timeline>`);

    expect(el.shadowRoot!.querySelectorAll('.timeline__track').length).to.equal(1);
    expect(el.shadowRoot!.querySelector('.timeline__label')!.textContent!.trim()).to.equal('Sat');
  });

  it('should write the ranges out beside each bar unless hidden', async () => {
    const el: ZnScheduleTimeline = await fixture(html`
      <zn-schedule-timeline value='{"mon":["09:00-12:30","13:30-17:30"]}'></zn-schedule-timeline>`);

    const summaries = el.shadowRoot!.querySelectorAll('.timeline__summary');
    expect(summaries[0].textContent!.trim()).to.equal('09:00–12:30, 13:30–17:30');
    expect(summaries[1].textContent!.trim()).to.equal('Closed');

    el.hideSummary = true;
    await el.updateComplete;
    expect(el.shadowRoot!.querySelectorAll('.timeline__summary').length).to.equal(0);
  });

  it('should shade hours a weekday exception removes', async () => {
    const el: ZnScheduleTimeline = await fixture(html`
      <zn-schedule-timeline value='{
        "days": {"fri": ["08:00-18:00"]},
        "exceptions": [{"days": ["fri"], "ranges": ["08:00-16:00"]}]
      }'></zn-schedule-timeline>`);

    expect(bars(el, 4, '--reduced').length).to.equal(1);
  });

  it('should show the hours in the display timezone', async () => {
    const el: ZnScheduleTimeline = await fixture(html`
      <zn-schedule-timeline display-timezone="Asia/Kolkata"
                            value='{"timezone":"UTC","days":{"mon":["09:00-10:00"]}}'></zn-schedule-timeline>`);

    expect(el.shadowRoot!.querySelectorAll('.timeline__summary')[0].textContent!.trim()).to.equal('14:30–15:30');
  });

  it('should mark the current time only when asked', async () => {
    const el: ZnScheduleTimeline = await fixture(html`
      <zn-schedule-timeline day="today" start-hour="0" end-hour="24" value='{}'></zn-schedule-timeline>`);

    expect(el.shadowRoot!.querySelector('.timeline__now')).to.not.exist;

    el.showNow = true;
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('.timeline__now')).to.exist;
  });
});
