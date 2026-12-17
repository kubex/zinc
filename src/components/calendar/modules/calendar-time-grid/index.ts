import ZnCalendarTimeGrid from './calendar-time-grid.component';

export * from './calendar-time-grid.component';
export default ZnCalendarTimeGrid;

ZnCalendarTimeGrid.define('zn-calendar-time-grid');

declare global {
  interface HTMLElementTagNameMap {
    'zn-calendar-time-grid': ZnCalendarTimeGrid;
  }
}
