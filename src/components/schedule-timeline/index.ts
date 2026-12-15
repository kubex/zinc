import ZnScheduleTimeline from './schedule-timeline.component';

export * from './schedule-timeline.component';
export default ZnScheduleTimeline;

ZnScheduleTimeline.define('zn-schedule-timeline');

declare global {
  interface HTMLElementTagNameMap {
    'zn-schedule-timeline': ZnScheduleTimeline;
  }
}
