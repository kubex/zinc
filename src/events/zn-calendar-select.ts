import type {CalendarEvent} from '../components/calendar/calendar';

export type ZnCalendarSelectEvent = CustomEvent<{ event: CalendarEvent }>;

declare global {
  interface GlobalEventHandlersEventMap {
    'zn-calendar-select': ZnCalendarSelectEvent;
  }
}
