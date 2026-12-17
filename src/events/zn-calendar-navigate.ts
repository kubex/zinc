import type {CalendarView} from '../components/calendar/calendar';

export type ZnCalendarNavigateEvent = CustomEvent<{
  view: CalendarView;
  date: string;
  rangeStart: string;
  rangeEnd: string
}>;

declare global {
  interface GlobalEventHandlersEventMap {
    'zn-calendar-navigate': ZnCalendarNavigateEvent;
  }
}
