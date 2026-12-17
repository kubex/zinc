import type {CalendarEvent} from '../components/calendar/calendar';

export type ZnCalendarDeleteEvent = CustomEvent<{ event: CalendarEvent }>;

declare global {
  interface GlobalEventHandlersEventMap {
    'zn-calendar-delete': ZnCalendarDeleteEvent;
  }
}
