import '../../../dist/zn.min.js';
import * as commands from '@web/test-runner-commands';
import {aTimeout, expect, fixture, html, oneEvent} from '@open-wc/testing';
import type * as BrowserCommands from '@web/test-runner-commands/browser/commands';
import type {CalendarValue} from './calendar';
import type {ZnCalendarSelectEvent} from '../../events/zn-calendar-select';
import type ZnCalendar from './calendar.component';
import type ZnConfirm from '../confirm';
import type ZnInput from '../input';

const value = JSON.stringify({
  timezone: 'UTC',
  events: [
    {id: 'standup', title: 'Standup', start: '2026-12-16T09:00', end: '2026-12-16T09:30'},
    {id: 'review', title: 'Review', start: '2026-12-16T09:15', end: '2026-12-16T10:00'},
    {id: 'offsite', title: 'Offsite', start: '2026-12-17', end: '2026-12-19'}
  ]
});

// With `node` module resolution TypeScript reads the package's Node-side types, which lack the browser commands.
const {resetMouse, sendMouse} = commands as unknown as typeof BrowserCommands;

const view = (el: ZnCalendar, tag: string) => el.shadowRoot!.querySelector(tag)!;

const popup = (el: ZnCalendar) => el.shadowRoot!.querySelector<HTMLElement>('.event-popup');

/** The title, then each end as `YYYY-MM-DD` or `YYYY-MM-DDTHH:MM`, read from the popup's fields. */
const popupFields = (el: ZnCalendar): string[] => {
  const root = popup(el)!;
  const ends = [...root.querySelectorAll('zn-datepicker')].map(picker => {
    const [date, time] = String(picker.value).split(' ');
    const day = date.split('/').reverse().join('-');
    return time ? `${day}T${time}` : day;
  });
  return [String(root.querySelector('zn-input')!.value), ...ends];
};

/** Clicks a popup button by its label; zn-button's own click() doesn't dispatch one. */
const clickPopupButton = async (el: ZnCalendar, label: string) => {
  const button = [...popup(el)!.querySelectorAll('zn-button')].find(candidate => candidate.textContent!.trim() === label)!;
  button.shadowRoot!.querySelector<HTMLElement>('button')!.click();
  await el.updateComplete;
};

/** The delete confirmation, once it has been asked for. */
const deleteConfirm = async (el: ZnCalendar) => {
  await el.updateComplete;
  const confirm = el.shadowRoot!.querySelector<ZnConfirm>('zn-confirm')!;
  await confirm.updateComplete;
  return confirm;
};

const create = (el: ZnCalendar, start: number, end: number, allDay: boolean) =>
  el.shadowRoot!.querySelector('zn-calendar-month, zn-calendar-time-grid')!.dispatchEvent(
    new CustomEvent('calendar-create', {detail: {start, end, allDay, anchor: new DOMRect()}}));

describe('<zn-calendar>', () => {
  it('should show the month with events on their days', async () => {
    const el: ZnCalendar = await fixture(html`
      <zn-calendar date="2026-12-16" value=${value}></zn-calendar>`);
    const month = view(el, 'zn-calendar-month') as HTMLElement & { updateComplete: Promise<boolean> };
    await month.updateComplete;

    expect(el.shadowRoot!.querySelector('.calendar__title')!.textContent).to.contain('2026');
    expect(month.shadowRoot!.querySelectorAll('.month__cell').length).to.equal(42);
    // The two-day offsite is one bar across both days.
    const bars = month.shadowRoot!.querySelectorAll<HTMLElement>('.chip--bar');
    expect(bars.length).to.equal(1);
    expect(bars[0].style.gridColumn).to.match(/span 2/);
  });

  it('should draw day-long timed events as bars and link overnight pieces', async () => {
    const el: ZnCalendar = await fixture(html`
      <zn-calendar view="week" date="2026-12-16" value=${JSON.stringify({
        timezone: 'UTC',
        events: [
          {id: 'w', title: 'Workshop', start: '2026-12-15T10:00', end: '2026-12-17T13:45'},
          {id: 'n', title: 'Night shift', start: '2026-12-18T22:00', end: '2026-12-19T02:00'}
        ]
      })}></zn-calendar>`);
    const grid = view(el, 'zn-calendar-time-grid') as HTMLElement & { updateComplete: Promise<boolean> };
    await grid.updateComplete;
    const root = grid.shadowRoot!;

    const bar = root.querySelector<HTMLElement>('.grid__all-day .chip')!;
    expect(bar.querySelector('.chip__time')!.textContent).to.equal('Tue 10:00 → Thu 13:45');
    expect(bar.style.gridColumn).to.equal('3 / span 3');

    const pieces = [...root.querySelectorAll<HTMLElement>('.block[data-index="1"]')];
    expect(pieces.map(piece => piece.className.includes('block--after') ? 'after' : 'before')).to.deep.equal(['after', 'before']);
    expect(pieces.map(piece => piece.querySelector('.block__time')!.textContent)).to.deep.equal(['22:00 – 02:00', '22:00 – 02:00']);
  });

  it('should set up a new day-long timed event on a placeholder bar', async () => {
    const el: ZnCalendar = await fixture(html`<zn-calendar view="week" date="2026-12-16" value=${value}></zn-calendar>`);
    const grid = view(el, 'zn-calendar-time-grid') as HTMLElement & { updateComplete: Promise<boolean> };
    await grid.updateComplete;
    const tuesday = (Date.UTC(2026, 11, 15) / 86400000) * 1440;

    create(el, tuesday + 630, tuesday + 2 * 1440 + 1035, false);
    await el.updateComplete;
    await grid.updateComplete;

    const placeholder = grid.shadowRoot!.querySelector<HTMLElement>('.chip--placeholder')!;
    expect(placeholder.textContent!.trim()).to.equal('Tue 10:30 → Thu 17:15');
    expect(placeholder.style.gridColumn).to.equal('3 / span 3');
    expect(grid.shadowRoot!.querySelector('.block--preview')).to.equal(null);
  });

  it('should set up a new event in the month view on a placeholder bar in the first free row', async () => {
    const el: ZnCalendar = await fixture(html`<zn-calendar view="month" date="2026-12-16" value=${value}></zn-calendar>`);
    const month = view(el, 'zn-calendar-month') as HTMLElement & { updateComplete: Promise<boolean> };
    await month.updateComplete;
    const tuesday = (Date.UTC(2026, 11, 15) / 86400000) * 1440;

    // Tue 15 – Thu 17: Standup and Review sit in rows 1 and 2 on Wednesday, so the bar takes row 3.
    create(el, tuesday, tuesday + 3 * 1440, true);
    await el.updateComplete;
    await month.updateComplete;

    const placeholder = month.shadowRoot!.querySelector<HTMLElement>('.chip--placeholder')!;
    expect(placeholder.style.gridColumn).to.equal('2 / span 3');
    expect(placeholder.style.gridRow).to.equal('4');
    expect(placeholder.textContent!.trim()).to.equal('');
  });

  it('should keep a placeholder in an empty month week to one bar high, inside its days', async () => {
    const el: ZnCalendar = await fixture(html`<zn-calendar view="month" date="2026-12-16" value=${value}></zn-calendar>`);
    const month = view(el, 'zn-calendar-month') as HTMLElement & { updateComplete: Promise<boolean> };
    await month.updateComplete;
    const tuesday = (Date.UTC(2026, 11, 22) / 86400000) * 1440;

    create(el, tuesday, tuesday + 1440, true);
    await el.updateComplete;
    await month.updateComplete;

    const placeholder = month.shadowRoot!.querySelector<HTMLElement>('.chip--placeholder')!;
    const week = placeholder.closest('.month__week')!;
    const cell = week.querySelector('.month__cell')!.getBoundingClientRect();
    expect(placeholder.getBoundingClientRect().height).to.be.below(30);
    expect(cell.bottom).to.be.closeTo(week.getBoundingClientRect().bottom, 3);
  });

  it('should lay overlapping events side by side in the week view', async () => {
    const el: ZnCalendar = await fixture(html`
      <zn-calendar view="week" date="2026-12-16" value=${value}></zn-calendar>`);
    const grid = view(el, 'zn-calendar-time-grid') as HTMLElement & { updateComplete: Promise<boolean> };
    await grid.updateComplete;

    const blocks = [...grid.shadowRoot!.querySelectorAll<HTMLElement>('.block')];
    expect(grid.shadowRoot!.querySelectorAll('.grid__column').length).to.equal(7);
    const [first, second] = blocks.map(block => block.getBoundingClientRect());
    expect(first.width).to.be.closeTo(second.width, 0.5);
    expect(second.left).to.be.closeTo(first.right, 0.5);
  });

  it('should colour events by zinc colour name, CSS colour or the calendar default', async () => {
    const el: ZnCalendar = await fixture(html`
      <zn-calendar view="day" date="2026-12-16" style="--calendar-event-color: rgb(1, 2, 3)" value='{"timezone":"UTC","events":[
        {"id":"a","title":"A","start":"2026-12-16T09:00","end":"2026-12-16T10:00"},
        {"id":"b","title":"B","start":"2026-12-16T11:00","end":"2026-12-16T12:00","color":"#db2777"},
        {"id":"c","title":"C","start":"2026-12-16T13:00","end":"2026-12-16T14:00","color":"violet"}]}'></zn-calendar>`);
    const grid = view(el, 'zn-calendar-time-grid') as HTMLElement & { updateComplete: Promise<boolean> };
    await grid.updateComplete;

    const outlines = [...grid.shadowRoot!.querySelectorAll<HTMLElement>('.block')].map(block => getComputedStyle(block).boxShadow);
    expect(outlines[0]).to.contain('rgb(1, 2, 3)');
    expect(outlines[1]).to.contain('rgb(219, 39, 119)');
    expect(outlines[2]).to.not.contain('rgb(1, 2, 3)');
  });

  it('should fold events that do not fit into a pill that lists them', async () => {
    const events = ['A', 'B', 'C', 'D', 'E'].map(id => ({
      id,
      title: `Event ${id}`,
      start: '2026-12-16T10:00',
      end: '2026-12-16T11:00'
    }));
    const el: ZnCalendar = await fixture(html`
      <zn-calendar view="day" date="2026-12-16" style="width: 260px"
                   value=${JSON.stringify({timezone: 'UTC', events})}></zn-calendar>`);
    const grid = view(el, 'zn-calendar-time-grid') as HTMLElement & { updateComplete: Promise<boolean> };
    await grid.updateComplete;
    await aTimeout(50);
    await grid.updateComplete;

    const root = grid.shadowRoot!;
    const pill = root.querySelector<HTMLElement>('.grid__more')!;
    const hidden = events.length - root.querySelectorAll('.block').length;
    expect(hidden).to.be.greaterThan(0);
    expect(pill.textContent!.trim()).to.match(new RegExp(`^\\+${hidden}`));
    const column = root.querySelector('.grid__column')!.getBoundingClientRect();
    for (const block of root.querySelectorAll('.block')) {
      expect(block.getBoundingClientRect().right).to.be.at.most(column.right - 39);
    }

    pill.click();
    await grid.updateComplete;
    await aTimeout(50);
    const rows = [...root.querySelectorAll<HTMLElement>('.more-list__item')];
    expect(rows).to.have.length(hidden);
    expect(pill.getAttribute('aria-expanded')).to.equal('true');

    root.querySelector('.more-list')!.dispatchEvent(new KeyboardEvent('keydown', {
      key: 'Escape',
      bubbles: true,
      composed: true
    }));
    await grid.updateComplete;
    expect(root.querySelector('.more-list')).to.equal(null);
    expect(root.activeElement).to.equal(pill);

    pill.click();
    await grid.updateComplete;
    const title = root.querySelector('.more-list__title')!.textContent!.trim();
    root.querySelector<HTMLElement>('.more-list__item')!.click();
    await el.updateComplete;
    await grid.updateComplete;
    expect(root.querySelector('.more-list')).to.equal(null);
    expect(popupFields(el)[0]).to.equal(title);
    expect(pill.classList.contains('grid__more--selected')).to.be.true;
  });

  it('should navigate and report the visible range', async () => {
    const el: ZnCalendar = await fixture(html`
      <zn-calendar view="week" date="2026-12-16"></zn-calendar>`);
    const next = el.shadowRoot!.querySelectorAll('zn-button')[2];

    setTimeout(() => next.shadowRoot!.querySelector<HTMLElement>('button')!.click());
    const event = await oneEvent(el, 'zn-calendar-navigate');

    expect(event.detail).to.deep.equal({
      view: 'week',
      date: '2026-12-23',
      rangeStart: '2026-12-21',
      rangeEnd: '2026-12-28'
    });
  });

  it('should select an event when it is clicked', async () => {
    const el: ZnCalendar = await fixture(html`
      <zn-calendar view="day" date="2026-12-16" value=${value}></zn-calendar>`);
    const grid = view(el, 'zn-calendar-time-grid') as HTMLElement & { updateComplete: Promise<boolean> };
    await grid.updateComplete;

    setTimeout(() => grid.shadowRoot!.querySelector<HTMLElement>('.block')!.click());
    const event: ZnCalendarSelectEvent = await oneEvent(el, 'zn-calendar-select');

    expect(event.detail.event.id).to.equal('standup');
  });

  it('should write moved events back in the value timezone and post them', async () => {
    const form: HTMLFormElement = await fixture(html`
      <form>
        <zn-calendar name="events" display-timezone="America/New_York" value=${value}></zn-calendar>
      </form>`);
    const el = form.querySelector('zn-calendar')!;
    const month = view(el, 'zn-calendar-month');

    // The view reports New York wall time; the value stores UTC.
    month.dispatchEvent(new CustomEvent('calendar-update', {detail: {index: 0, start: 0, end: 30, allDay: false}}));
    await el.updateComplete;

    expect(el.events[0].start).to.equal('1970-01-01T05:00');
    expect((JSON.parse(new FormData(form).get('events') as string) as CalendarValue).events.length).to.equal(3);
    expect(new FormData(form).getAll('events')).to.have.length(1);
  });

  it('should open a new event popup on create and add the event on save', async () => {
    const el: ZnCalendar = await fixture(html`
      <zn-calendar value='{"timezone":"UTC","events":[]}'></zn-calendar>`);

    create(el, 0, 1440, true);
    await el.updateComplete;
    expect(el.events).to.have.length(0);
    expect(popupFields(el)).to.deep.equal(['', '1970-01-01', '1970-01-01']);

    const endDate = popup(el)!.querySelectorAll('zn-datepicker')[1];
    endDate.value = '03/01/1970';
    endDate.dispatchEvent(new CustomEvent('zn-change', {bubbles: true, composed: true}));
    await el.updateComplete;

    await clickPopupButton(el, 'Save');
    expect(popup(el)).to.equal(null);
    expect(el.events[0]).to.include({title: 'New event', start: '1970-01-01', end: '1970-01-04', allDay: true});
  });

  it('should not open the popup when the host prevents create', async () => {
    const el: ZnCalendar = await fixture(html`
      <zn-calendar value='{"timezone":"UTC","events":[]}'></zn-calendar>`);
    el.addEventListener('zn-calendar-create', event => event.preventDefault(), {once: true});

    create(el, 0, 1440, true);
    await el.updateComplete;
    expect(popup(el)).to.equal(null);
  });

  it('should open a clicked event in the popup, pre-filled, and save edits', async () => {
    const el: ZnCalendar = await fixture(html`
      <zn-calendar view="day" date="2026-12-16" value=${value}></zn-calendar>`);
    const grid = view(el, 'zn-calendar-time-grid') as HTMLElement & { updateComplete: Promise<boolean> };
    await grid.updateComplete;

    grid.shadowRoot!.querySelector<HTMLElement>('.block')!.click();
    await el.updateComplete;
    expect(popupFields(el)).to.deep.equal(['Standup', '2026-12-16T09:00', '2026-12-16T09:30']);
    await grid.updateComplete;
    expect(grid.shadowRoot!.querySelector('.block--selected')!.getAttribute('data-index')).to.equal('0');

    const title = popup(el)!.querySelector('zn-input')!;
    title.value = 'Daily standup';
    title.dispatchEvent(new CustomEvent('zn-input', {bubbles: true, composed: true}));
    const end = popup(el)!.querySelectorAll('zn-datepicker')[1];
    end.value = '16/12/2026 9:45 AM';
    end.dispatchEvent(new CustomEvent('zn-input', {bubbles: true, composed: true}));
    await clickPopupButton(el, 'Save');

    expect(el.events[0]).to.include({
      id: 'standup',
      title: 'Daily standup',
      start: '2026-12-16T09:00',
      end: '2026-12-16T09:45'
    });
    await aTimeout(0);
    expect(grid.shadowRoot!.activeElement?.getAttribute('data-index')).to.equal('0');
  });

  it('should preview popup edits on the event until they are saved or cancelled', async () => {
    const el: ZnCalendar = await fixture(html`
      <zn-calendar view="day" date="2026-12-16" value=${value}>
        <zn-input slot="event-field" property="color" label="Colour"></zn-input>
      </zn-calendar>`);
    const grid = view(el, 'zn-calendar-time-grid') as HTMLElement & { updateComplete: Promise<boolean> };
    await grid.updateComplete;
    const block = () => grid.shadowRoot!.querySelector<HTMLElement>('.block[data-index="0"]')!;
    const edit = async () => {
      block().click();
      await el.updateComplete;
      const title = popup(el)!.querySelector('zn-input')!;
      title.value = 'Daily standup';
      title.dispatchEvent(new CustomEvent('zn-input', {bubbles: true, composed: true}));
      const color = el.querySelector<ZnInput>('zn-input[property="color"]')!;
      color.value = 'rgb(255, 0, 0)';
      color.dispatchEvent(new CustomEvent('zn-input', {bubbles: true, composed: true}));
      await el.updateComplete;
      await grid.updateComplete;
    };

    await edit();
    expect(block().querySelector('.block__title')!.textContent).to.equal('Daily standup');
    expect(getComputedStyle(block()).getPropertyValue('--event-color')).to.contain('rgb(255, 0, 0)');
    expect(el.events[0]).to.include({title: 'Standup'});
    expect(el.value).to.not.contain('Daily standup');

    await clickPopupButton(el, 'Cancel');
    await grid.updateComplete;
    expect(block().querySelector('.block__title')!.textContent).to.equal('Standup');
    expect(getComputedStyle(block()).getPropertyValue('--event-color')).to.not.contain('rgb(255, 0, 0)');

    await edit();
    await clickPopupButton(el, 'Save');
    expect(el.events[0]).to.include({title: 'Daily standup', color: 'rgb(255, 0, 0)'});
  });

  it('should delete an event from its popup', async () => {
    const el: ZnCalendar = await fixture(html`
      <zn-calendar view="day" date="2026-12-16" value=${value}></zn-calendar>`);
    const grid = view(el, 'zn-calendar-time-grid') as HTMLElement & { updateComplete: Promise<boolean> };
    await grid.updateComplete;

    grid.shadowRoot!.querySelector<HTMLElement>('.block')!.click();
    await el.updateComplete;
    await clickPopupButton(el, 'Delete');
    const confirm = await deleteConfirm(el);
    expect(confirm.content).to.equal('Delete "Standup"? This can\'t be undone.');

    confirm.hide();
    expect(popup(el)).to.not.equal(null);
    expect(el.events).to.have.length(3);

    await clickPopupButton(el, 'Delete');
    (await deleteConfirm(el)).submitDialog();
    await el.updateComplete;
    expect(popup(el)).to.equal(null);
    expect(el.events.map(event => event.id)).to.deep.equal(['review', 'offsite']);
  });

  it('should close the popup when its event is removed through removeEvent', async () => {
    const el: ZnCalendar = await fixture(html`
      <zn-calendar view="day" date="2026-12-16" value=${value}></zn-calendar>`);
    const grid = view(el, 'zn-calendar-time-grid') as HTMLElement & { updateComplete: Promise<boolean> };
    await grid.updateComplete;

    grid.shadowRoot!.querySelector<HTMLElement>('.block')!.click();
    await el.updateComplete;
    expect(el.removeEvent('standup')).to.be.true;
    await el.updateComplete;
    expect(popup(el)).to.equal(null);
    expect(el.events.map(event => event.id)).to.deep.equal(['review', 'offsite']);
  });

  it('should show a read-only event without fields', async () => {
    const el: ZnCalendar = await fixture(html`
      <zn-calendar readonly view="day" date="2026-12-16" value=${value}></zn-calendar>`);
    const grid = view(el, 'zn-calendar-time-grid') as HTMLElement & { updateComplete: Promise<boolean> };
    await grid.updateComplete;

    grid.shadowRoot!.querySelector<HTMLElement>('.block')!.click();
    await el.updateComplete;

    expect(popup(el)!.querySelectorAll('zn-input, zn-datepicker').length).to.equal(0);
    expect(popup(el)!.querySelector('.event-popup__title')!.textContent).to.equal('Standup');
  });

  it('should edit custom properties with slotted fields', async () => {
    const el: ZnCalendar = await fixture(html`
      <zn-calendar view="day" date="2026-12-16" value=${value}>
        <zn-input slot="event-field" property="location" label="Location"></zn-input>
      </zn-calendar>`);
    const grid = view(el, 'zn-calendar-time-grid') as HTMLElement & { updateComplete: Promise<boolean> };
    await grid.updateComplete;

    grid.shadowRoot!.querySelector<HTMLElement>('.block')!.click();
    await el.updateComplete;
    const location = el.querySelector<ZnInput>('zn-input[property="location"]')!;
    expect(popup(el)!.querySelector('slot[name="event-field"]')).to.not.equal(null);
    expect(location.value).to.equal('');

    location.value = 'Room 4';
    await clickPopupButton(el, 'Save');
    expect(el.events[0]).to.include({id: 'standup', title: 'Standup', location: 'Room 4'});

    el.readonly = true;
    await el.updateComplete;
    grid.shadowRoot!.querySelector<HTMLElement>('.block')!.click();
    await el.updateComplete;
    expect(popup(el)!.querySelector('.event-popup__field')!.textContent!.replace(/\s+/g, ' ').trim()).to.equal('Location Room 4');
  });

  it('should only offer the views it is given', async () => {
    const el: ZnCalendar = await fixture(html`
      <zn-calendar views="month" view="week" date="2026-12-16" value=${value}></zn-calendar>`);
    const month = view(el, 'zn-calendar-month') as HTMLElement & { updateComplete: Promise<boolean> };
    await month.updateComplete;

    expect(month).to.exist;
    expect(el.shadowRoot!.querySelector('.calendar__views')).to.equal(null);
    // Without a day view, dates aren't buttons.
    expect(month.shadowRoot!.querySelectorAll('button.month__date').length).to.equal(0);

    el.views = ['week', 'day'];
    await el.updateComplete;
    expect([...el.shadowRoot!.querySelectorAll('zn-radio')].map(radio => radio.getAttribute('value'))).to.deep.equal(['week', 'day']);
  });

  describe('dragging', () => {
    afterEach(() => resetMouse());

    // Day view, 08:00–12:00, so each hour is 48px and nothing scrolls.
    const setup = async () => {
      const el: ZnCalendar = await fixture(html`
        <zn-calendar view="day" date="2026-12-16" start-hour="8" end-hour="12" snap-minutes="15"
                     value='{"timezone":"UTC","events":[{"id":"a","title":"A","start":"2026-12-16T09:00","end":"2026-12-16T10:00"}]}'></zn-calendar>`);
      const grid = el.shadowRoot!.querySelector('zn-calendar-time-grid')!;
      await grid.updateComplete;
      const rect = grid.shadowRoot!.querySelector('.grid__columns')!.getBoundingClientRect();
      const x = Math.round(rect.left + rect.width / 2);
      const y = (minute: number) => Math.round(rect.top + ((minute - 480) / 60) * 48);
      const drag = async (from: number, to: number) => {
        await sendMouse({type: 'move', position: [x, from]});
        await sendMouse({type: 'down'});
        await sendMouse({type: 'move', position: [x, to]});
        await sendMouse({type: 'up'});
        await el.updateComplete;
      };
      return {el, y, drag};
    };

    it('should move an event by the snapped distance', async () => {
      const {el, y, drag} = await setup();
      await drag(y(570), y(632));
      expect(el.events[0]).to.include({start: '2026-12-16T10:00', end: '2026-12-16T11:00'});
    });

    it('should move a multi-day event along the all-day row', async () => {
      const el: ZnCalendar = await fixture(html`<zn-calendar view="week" date="2026-12-16" value=${value}></zn-calendar>`);
      const grid = view(el, 'zn-calendar-time-grid') as HTMLElement & { updateComplete: Promise<boolean> };
      await grid.updateComplete;
      const cells = [...grid.shadowRoot!.querySelectorAll('.grid__all-day-cell')].map(cell => cell.getBoundingClientRect());
      const y = Math.round(cells[0].top + cells[0].height / 2);
      const middle = (rect: DOMRect) => Math.round(rect.left + rect.width / 2);

      // Offsite runs Thu 17 – Fri 18; grab its Friday and drop it on Sunday.
      await sendMouse({type: 'move', position: [middle(cells[4]), y]});
      await sendMouse({type: 'down'});
      await sendMouse({type: 'move', position: [middle(cells[5]), y]});
      await sendMouse({type: 'move', position: [middle(cells[6]), y]});
      await sendMouse({type: 'up'});
      await el.updateComplete;

      expect(el.events[2]).to.include({start: '2026-12-19', end: '2026-12-21'});
    });

    it('should resize an event from its bottom edge', async () => {
      const {el, y, drag} = await setup();
      await drag(y(600) - 2, y(630) - 2);
      expect(el.events[0]).to.include({start: '2026-12-16T09:00', end: '2026-12-16T10:30'});
    });

    it('should stop a resize short of a full day', async () => {
      const el: ZnCalendar = await fixture(html`
        <zn-calendar view="week" date="2026-12-16" start-hour="8" end-hour="12" snap-minutes="15"
                     value='{"timezone":"UTC","events":[{"id":"a","title":"A","start":"2026-12-16T09:00","end":"2026-12-16T10:00"}]}'></zn-calendar>`);
      const grid = el.shadowRoot!.querySelector('zn-calendar-time-grid')!;
      await grid.updateComplete;
      const handle = grid.shadowRoot!.querySelector('.block__resize')!.getBoundingClientRect();
      const x = Math.round(handle.left + handle.width / 2);
      const y = Math.round(handle.top + handle.height / 2);

      // Wednesday 10:00 to the same height in Thursday's column, a full day on.
      await sendMouse({type: 'move', position: [x, y]});
      await sendMouse({type: 'down'});
      await sendMouse({type: 'move', position: [x, y + 20]});
      await sendMouse({type: 'move', position: [x + Math.round(grid.shadowRoot!.querySelector('.grid__columns')!.getBoundingClientRect().width / 7), y]});
      await grid.updateComplete;
      expect(grid.shadowRoot!.querySelector('.block--dragging')).to.exist;
      await sendMouse({type: 'up'});
      await el.updateComplete;

      expect(el.events[0]).to.include({start: '2026-12-16T09:00', end: '2026-12-17T08:45'});
    });

    it('should move a hidden event by dragging it out of the "+N" list', async () => {
      const events = ['A', 'B', 'C', 'D', 'E'].map(id => ({
        id,
        title: id,
        start: '2026-12-16T10:00',
        end: '2026-12-16T11:00'
      }));
      const el: ZnCalendar = await fixture(html`
        <zn-calendar view="day" date="2026-12-16" start-hour="8" end-hour="12" style="width: 260px"
                     value=${JSON.stringify({timezone: 'UTC', events})}></zn-calendar>`);
      const grid = el.shadowRoot!.querySelector('zn-calendar-time-grid')!;
      await grid.updateComplete;
      await aTimeout(50);
      await grid.updateComplete;
      const root = grid.shadowRoot!;
      root.querySelector<HTMLElement>('.grid__more')!.click();
      await grid.updateComplete;
      await aTimeout(50);

      const row = root.querySelector('.more-list__item')!;
      const title = row.querySelector('.more-list__title')!.textContent!.trim();
      const from = row.getBoundingClientRect();
      const columns = root.querySelector('.grid__columns')!.getBoundingClientRect();
      await sendMouse({type: 'move', position: [Math.round(from.left + 20), Math.round(from.top + from.height / 2)]});
      await sendMouse({type: 'down'});
      await sendMouse({
        type: 'move',
        position: [Math.round(columns.left + 20), Math.round(columns.top + (columns.height * 30) / 240) + 2]
      });
      expect(root.querySelector('.more-list')).to.equal(null);
      await sendMouse({type: 'up'});
      await el.updateComplete;

      expect(el.events.find(event => event.title === title)).to.include({
        start: '2026-12-16T08:30',
        end: '2026-12-16T09:30'
      });
      expect(popup(el)).to.equal(null);
    });

    it('should leave an event where it was when Escape cancels the drag', async () => {
      const {el, y} = await setup();
      const x = Math.round(el.getBoundingClientRect().left + el.getBoundingClientRect().width / 2);
      await sendMouse({type: 'move', position: [x, y(570)]});
      await sendMouse({type: 'down'});
      await sendMouse({type: 'move', position: [x, y(632)]});
      window.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape'}));
      await sendMouse({type: 'up'});
      await el.updateComplete;

      expect(el.events[0]).to.include({start: '2026-12-16T09:00', end: '2026-12-16T10:00'});
      expect(popup(el)).to.equal(null);
    });

    it('should start a new event by dragging while a popup is open', async () => {
      const {el, y, drag} = await setup();
      await drag(y(660) + 2, y(700));
      await drag(y(480) + 2, y(520));
      expect(popupFields(el)).to.deep.equal(['', '2026-12-16T08:00', '2026-12-16T08:45']);
    });

    it('should open the new event popup for the dragged range', async () => {
      const {el, y, drag} = await setup();
      await drag(y(660) + 2, y(700));
      expect(popupFields(el)).to.deep.equal(['', '2026-12-16T11:00', '2026-12-16T11:45']);
    });

    it('should start a clicked event where one ending inside the cell finishes', async () => {
      const {el, y} = await setup();
      el.events = [{id: 'a', title: 'A', start: '2026-12-16T09:00', end: '2026-12-16T10:15'}];
      await el.updateComplete;
      const grid = el.shadowRoot!.querySelector('zn-calendar-time-grid')!;
      await grid.updateComplete;
      const x = Math.round(grid.shadowRoot!.querySelector('.grid__columns')!.getBoundingClientRect().left + 20);

      await sendMouse({type: 'move', position: [x, y(620)]});
      await grid.updateComplete;
      expect(grid.shadowRoot!.querySelector('.grid__hover')!.textContent!.trim()).to.equal('10:15');

      await sendMouse({type: 'click', position: [x, y(620)]});
      await el.updateComplete;
      expect(popupFields(el)).to.deep.equal(['', '2026-12-16T10:15', '2026-12-16T11:15']);
    });

    it('should open the new event popup for an hour on a click', async () => {
      const {el, y} = await setup();
      const x = Math.round(el.shadowRoot!.querySelector('zn-calendar-time-grid')!.shadowRoot!.querySelector('.grid__columns')!.getBoundingClientRect().left + 20);
      await sendMouse({type: 'click', position: [x, y(660) + 2]});
      await el.updateComplete;
      expect(popupFields(el)).to.deep.equal(['', '2026-12-16T11:00', '2026-12-16T12:00']);

      const grid = el.shadowRoot!.querySelector('zn-calendar-time-grid')!;
      await grid.updateComplete;
      expect(grid.shadowRoot!.querySelector('.block--preview')).to.not.equal(null);
      await clickPopupButton(el, 'Cancel');
      await grid.updateComplete;
      expect(grid.shadowRoot!.querySelector('.block--preview')).to.equal(null);
    });

    it('should select rather than move on a click', async () => {
      const {el, y} = await setup();
      let changed = false;
      el.addEventListener('zn-change', () => (changed = true));

      const block = el.shadowRoot!.querySelector('zn-calendar-time-grid')!.shadowRoot!.querySelector('.block')!;
      const x = Math.round(block.getBoundingClientRect().left + 10);
      setTimeout(() => void sendMouse({type: 'click', position: [x, y(570)]}));
      const event: ZnCalendarSelectEvent = await oneEvent(el, 'zn-calendar-select');

      expect(event.detail.event.id).to.equal('a');
      expect(changed).to.be.false;
    });
  });

  it('should post the new value by the time zn-change fires', async () => {
    const form: HTMLFormElement = await fixture(html`
      <form>
        <zn-calendar name="events" required value='{"timezone":"UTC","events":[]}'></zn-calendar>
      </form>`);
    const el = form.querySelector('zn-calendar')!;
    let posted = '';
    el.addEventListener('zn-change', () => (posted = new FormData(form).get('events') as string));

    create(el, 0, 1440, true);
    await el.updateComplete;
    await clickPopupButton(el, 'Save');

    expect((JSON.parse(posted) as CalendarValue).events).to.have.length(1);
    expect(el.checkValidity()).to.be.true;
  });

  it('should confirm, then delete a focused event with the Delete key unless the host prevents it', async () => {
    const el: ZnCalendar = await fixture(html`
      <zn-calendar view="day" date="2026-12-16" value=${value}></zn-calendar>`);
    const grid = view(el, 'zn-calendar-time-grid') as HTMLElement & { updateComplete: Promise<boolean> };
    await grid.updateComplete;
    const press = () => grid.shadowRoot!.querySelector('.block')!.dispatchEvent(new KeyboardEvent('keydown', {key: 'Delete'}));

    press();
    const confirm = await deleteConfirm(el);
    expect(el.events).to.have.length(3);

    el.addEventListener('zn-calendar-delete', event => event.preventDefault(), {once: true});
    confirm.submitDialog();
    expect(el.events).to.have.length(3);

    press();
    (await deleteConfirm(el)).submitDialog();
    expect(el.events.map(event => event.id)).to.deep.equal(['review', 'offsite']);
  });

  it('should focus the next event after a delete, and the title when none is drawn', async () => {
    const el: ZnCalendar = await fixture(html`
      <zn-calendar view="day" date="2026-12-16" value=${value}></zn-calendar>`);
    const grid = view(el, 'zn-calendar-time-grid') as HTMLElement & { updateComplete: Promise<boolean> };
    await grid.updateComplete;
    const settle = async () => {
      await el.updateComplete;
      await grid.updateComplete;
      await aTimeout(0);
    };

    // Offsite, left last, isn't on this day.
    for (const next of ['Review', null]) {
      grid.shadowRoot!.querySelector('button[data-index="0"]')!.dispatchEvent(new KeyboardEvent('keydown', {key: 'Delete'}));
      (await deleteConfirm(el)).submitDialog();
      await settle();
      if (next) expect(grid.shadowRoot!.activeElement!.getAttribute('aria-label')).to.match(new RegExp(`^${next}, `));
      else expect(el.shadowRoot!.activeElement!.classList.contains('calendar__title')).to.be.true;
    }
  });

  it('should name events with their days and times', async () => {
    const el: ZnCalendar = await fixture(html`
      <zn-calendar view="week" date="2026-12-16" value=${value}></zn-calendar>`);
    const grid = view(el, 'zn-calendar-time-grid') as HTMLElement & { updateComplete: Promise<boolean> };
    await grid.updateComplete;

    const labels = [...grid.shadowRoot!.querySelectorAll('button[data-index]')].map(button => button.getAttribute('aria-label'));
    expect(labels.some(label => /^Standup, Wednesday,? .*16.*, 09:00 – 09:30$/.test(label!))).to.be.true;
    expect(labels.some(label => /^Offsite, Thursday,? .*17.* – Friday,? .*18/.test(label!))).to.be.true;
  });

  it('should move focus between events with the arrow keys from one tab stop', async () => {
    const el: ZnCalendar = await fixture(html`
      <zn-calendar view="week" date="2026-12-16" value=${value}></zn-calendar>`);
    const grid = view(el, 'zn-calendar-time-grid') as HTMLElement & { updateComplete: Promise<boolean> };
    await grid.updateComplete;
    const root = grid.shadowRoot!;
    const event = (index: number) => root.querySelector<HTMLElement>(`button[data-index="${index}"]`)!;
    const press = (key: string) => (root.activeElement as HTMLElement).dispatchEvent(new KeyboardEvent('keydown', {key, bubbles: true, composed: true}));

    expect([...root.querySelectorAll<HTMLElement>('button[data-index]')].filter(button => button.tabIndex === 0)).to.have.length(1);
    event(0).focus();
    press('ArrowRight');
    expect(root.activeElement).to.equal(event(1));
    press('ArrowLeft');
    expect(root.activeElement).to.equal(event(0));
    press('ArrowUp');
    expect(root.activeElement).to.equal(event(2));
  });

  it('should set up a new event from the header button from now on, and return focus to the title on cancel', async () => {
    const el: ZnCalendar = await fixture(html`
      <zn-calendar view="day" date="2099-01-05" value=${value}></zn-calendar>`);
    const button = () => el.shadowRoot!.querySelector('.calendar__new')?.shadowRoot!.querySelector<HTMLElement>('button');
    const add = async () => {
      button()!.click();
      await el.updateComplete;
    };

    await add();
    expect(popupFields(el)).to.deep.equal(['', '2099-01-05T09:00', '2099-01-05T10:00']);

    await clickPopupButton(el, 'Cancel');
    await aTimeout(0);
    expect(popup(el)).to.equal(null);
    expect(el.shadowRoot!.activeElement!.classList.contains('calendar__title')).to.be.true;

    // A day in the past moves to today, starting at the next 15 minutes in the value's UTC.
    el.date = '2000-01-05';
    await el.updateComplete;
    await add();
    const start = new Date(Math.ceil(Date.now() / 900000) * 900000).toISOString().slice(0, 16);
    expect(el.date).to.equal(new Date().toISOString().slice(0, 10));
    expect(popupFields(el)[1]).to.equal(start);

    await clickPopupButton(el, 'Cancel');
    el.view = 'month';
    el.date = '2099-01-05';
    await el.updateComplete;
    await add();
    expect(popupFields(el)).to.deep.equal(['', '2099-01-05', '2099-01-05']);

    el.readonly = true;
    await el.updateComplete;
    expect(button()).to.equal(undefined);
  });

  it('should close the popup when focus leaves the calendar', async () => {
    const wrapper = await fixture(html`
      <div>
        <zn-calendar view="day" date="2026-12-16" value=${value}></zn-calendar>
        <button>Outside</button>
      </div>`);
    const el = wrapper.querySelector<ZnCalendar>('zn-calendar')!;
    const grid = view(el, 'zn-calendar-time-grid') as HTMLElement & { updateComplete: Promise<boolean> };
    await grid.updateComplete;

    grid.shadowRoot!.querySelector<HTMLElement>('.block')!.click();
    await el.updateComplete;
    await aTimeout(50);
    expect(popup(el)).to.not.equal(null);

    wrapper.querySelector('button')!.focus();
    await el.updateComplete;
    expect(popup(el)).to.equal(null);
  });

  it('should keep the popup open when focus falls back to an ancestor, as Safari does clicking a button', async () => {
    const wrapper = await fixture(html`
      <div tabindex="-1">
        <zn-calendar view="day" date="2026-12-16" value=${value}></zn-calendar>
      </div>`);
    const el = wrapper.querySelector<ZnCalendar>('zn-calendar')!;
    const grid = view(el, 'zn-calendar-time-grid') as HTMLElement & { updateComplete: Promise<boolean> };
    await grid.updateComplete;

    grid.shadowRoot!.querySelector<HTMLElement>('.block')!.click();
    await el.updateComplete;
    await aTimeout(50);
    expect(popup(el)).to.not.equal(null);

    (wrapper as HTMLElement).focus();
    await el.updateComplete;
    expect(popup(el)).to.not.equal(null);
  });

  it('should remove an event by id', async () => {
    const el: ZnCalendar = await fixture(html`
      <zn-calendar value=${value}></zn-calendar>`);

    expect(el.removeEvent('review')).to.be.true;
    expect(el.removeEvent('missing')).to.be.false;
    expect(el.events.map(event => event.id)).to.deep.equal(['standup', 'offsite']);
  });

  it('should be invalid when required and empty', async () => {
    const el: ZnCalendar = await fixture(html`
      <zn-calendar required></zn-calendar>`);
    expect(el.checkValidity()).to.be.false;

    el.value = value;
    await el.updateComplete;
    expect(el.checkValidity()).to.be.true;
  });
});
