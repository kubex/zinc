import ZnCalendar from './calendar.component';

export * from './calendar.component';
export default ZnCalendar;

ZnCalendar.define('zn-calendar');

declare global {
  interface HTMLElementTagNameMap {
    'zn-calendar': ZnCalendar;
  }
}
