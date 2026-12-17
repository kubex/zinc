import ZnCalendarMonth from './calendar-month.component';

export * from './calendar-month.component';
export default ZnCalendarMonth;

ZnCalendarMonth.define('zn-calendar-month');

declare global {
  interface HTMLElementTagNameMap {
    'zn-calendar-month': ZnCalendarMonth;
  }
}
