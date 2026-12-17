import {
  addMonths,
  convertWall,
  eventsOnDay,
  formatDay,
  formatWall,
  layoutColumns,
  layoutDayBars,
  layoutLanes,
  monthGrid,
  parseCalendar,
  placeEvents,
  startOfWeek,
  toDay,
  weekdayOf
} from './calendar';
import {expect} from '@open-wc/testing';

const day = (value: string) => toDay(value)!;

describe('calendar model', () => {
  it('round-trips days and knows their weekday', () => {
    expect(formatDay(day('2026-12-16'))).to.equal('2026-12-16');
    expect(weekdayOf(day('1970-01-01'))).to.equal('thu');
    expect(weekdayOf(day('2026-12-16'))).to.equal('wed');
    expect(toDay('16/12/2026')).to.equal(null);
  });

  it('starts weeks on the configured day', () => {
    expect(formatDay(startOfWeek(day('2026-12-16'), 'mon'))).to.equal('2026-12-14');
    expect(formatDay(startOfWeek(day('2026-12-16'), 'sun'))).to.equal('2026-12-13');
    expect(formatDay(startOfWeek(day('2026-12-14'), 'mon'))).to.equal('2026-12-14');
  });

  it('moves by months, clamping to the shorter month and crossing years', () => {
    expect(formatDay(addMonths(day('2026-01-31'), 1))).to.equal('2026-02-28');
    expect(formatDay(addMonths(day('2026-12-10'), 1))).to.equal('2027-01-10');
    expect(formatDay(addMonths(day('2026-01-10'), -1))).to.equal('2025-12-10');
  });

  it('draws six full weeks around the month', () => {
    // March 2026 starts on a Sunday and spans the European DST change.
    const grid = monthGrid(day('2026-03-20'), 'mon');
    expect(grid.length).to.equal(42);
    expect(formatDay(grid[0])).to.equal('2026-02-23');
    expect(formatDay(grid[6])).to.equal('2026-03-01');
    expect(formatDay(grid[41])).to.equal('2026-04-05');
  });

  it('parses leniently, dropping unreadable events', () => {
    expect(parseCalendar('{"events": [{"start": "2026-12-16", "end": "2026-12-17"}, {"title": "no times"}]}')!.events.length).to.equal(1);
    expect(parseCalendar([{id: 7, title: 'x', start: '2026-12-16', end: '2026-12-17'}])!.events[0].id).to.equal('7');
    expect(parseCalendar('{oops')).to.equal(null);
    expect(parseCalendar('')!.events).to.deep.equal([]);
  });

  it('converts wall times between zones', () => {
    const wall = day('2026-07-01') * 1440 + 9 * 60;
    expect(formatWall(convertWall(wall, 'Europe/London', 'America/New_York'))).to.equal('2026-07-01T04:00');
    expect(formatWall(convertWall(wall, 'UTC', 'UTC'))).to.equal('2026-07-01T09:00');
  });

  it('places timed and all-day events and cuts multi-day ones per day', () => {
    const placed = placeEvents([
      {id: 'a', title: 'Offsite', start: '2026-12-16', end: '2026-12-18'},
      {id: 'b', title: 'Overnight', start: '2026-12-16T22:00', end: '2026-12-17T02:00'},
      {id: 'c', title: 'Bad', start: '2026-12-16T10:00', end: '2026-12-16T09:00'}
    ], 'UTC', 'UTC');

    expect(placed.length).to.equal(2);
    const first = eventsOnDay(placed, day('2026-12-16'));
    const second = eventsOnDay(placed, day('2026-12-17'));
    expect(first.allDay.length).to.equal(1);
    expect(first.timed.map(segment => [segment.start, segment.end])).to.deep.equal([[1320, 1440]]);
    expect(second.timed.map(segment => [segment.start, segment.end])).to.deep.equal([[0, 120]]);
    expect(eventsOnDay(placed, day('2026-12-18')).allDay.length).to.equal(0);
  });

  it('packs overlapping events into lanes', () => {
    const lanes = layoutLanes([
      {start: 0, end: 60},
      {start: 30, end: 90},
      {start: 60, end: 120},
      {start: 200, end: 260}
    ]);

    expect(lanes.map(entry => [entry.lane, entry.lanes])).to.deep.equal([[0, 2], [1, 2], [0, 2], [0, 1]]);
  });

  it('lays overlaps side by side, widening into lanes free for their whole time', () => {
    const {shown, more} = layoutColumns([
      {start: 0, end: 120},
      {start: 0, end: 30},
      {start: 0, end: 30},
      {start: 60, end: 120}
    ], 10);

    expect(shown.map(entry => [entry.item.start, +entry.left.toFixed(3), +entry.width.toFixed(3)])).to.deep.equal([
      [0, 0, 0.333],
      [0, 0.333, 0.333],
      [0, 0.667, 0.333],
      [60, 0.333, 0.667]
    ]);
    expect(more).to.have.length(0);
  });

  it('folds lanes past the limit into one more entry per cluster', () => {
    const {shown, more} = layoutColumns([
      {start: 0, end: 60},
      {start: 0, end: 60},
      {start: 0, end: 60},
      {start: 0, end: 60},
      {start: 120, end: 180}
    ], 3);

    const round = (value: number) => +value.toFixed(3);
    expect(shown.map(entry => [round(entry.left), round(entry.width)])).to.deep.equal([[0, 0.333], [0.333, 0.333], [0.667, 0.333], [0, 1]]);
    expect(more).to.have.length(1);
    expect(more[0].start).to.equal(0);
    expect(more[0].items).to.have.length(1);
  });

  it('lays all-day events across a week as bars that keep one row', () => {
    const event = (index: number, from: number, to: number) =>
      ({
        event: {id: String(index), title: '', start: '', end: ''},
        index,
        start: from * 1440,
        end: (to + 1) * 1440,
        allDay: true
      });
    const bars = layoutDayBars([
      event(0, 9, 11),
      event(1, 10, 10),
      event(2, 12, 16),
      event(3, 5, 10),
      // Timed: under a day stays in the hours, a day or longer joins the bars on the days it touches.
      {...event(4, 10, 10), end: 10 * 1440 + 1380, allDay: false},
      {...event(5, 13, 15), start: 13 * 1440 + 600, end: 15 * 1440 + 825, allDay: false}
    ], [10, 11, 12, 13, 14, 15, 16]);

    expect(bars.map(bar => [bar.placed.index, bar.column, bar.span, bar.slot, bar.before, bar.after])).to.deep.equal([
      [0, 0, 2, 0, true, false],
      [1, 0, 1, 1, false, false],
      [3, 0, 1, 2, true, false],
      [2, 2, 5, 0, false, false],
      [5, 3, 3, 1, false, false]
    ]);
  });
});
