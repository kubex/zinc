export type ZnCalendarCreateEvent = CustomEvent<{ start: string; end: string; allDay: boolean }>;

declare global {
  interface GlobalEventHandlersEventMap {
    'zn-calendar-create': ZnCalendarCreateEvent;
  }
}
