---
meta:
  title: Schedule Timeline
  description: Shows a weekly schedule read-only, as one horizontal bar of open hours per day.
layout: component
---

```html:preview
<zn-schedule-timeline
  show-now
  value='{
    "timezone": "UTC",
    "days": {
      "mon": ["09:00-12:30", "13:30-17:30"],
      "tue": ["09:00-12:30", "13:30-17:30"],
      "wed": ["09:00-12:30", "13:30-17:30"],
      "thu": ["09:00-12:30", "13:30-17:30"],
      "fri": ["09:00-12:30", "13:30-17:30"],
      "sat": ["10:00-14:00"],
      "sun": []
    },
    "exceptions": [
      {"label": "Winter Thursdays", "from": "2026-12-01", "to": "2027-02-28", "days": ["thu"], "ranges": ["09:00-15:00"]}
    ]
  }'>
</zn-schedule-timeline>
```

The timeline takes the same `value` that [Schedule Builder](/components/schedule-builder) posts, so a
saved schedule can be shown anywhere without an editor. Hours an exception removes are drawn in a
lighter shade, as in the builder.

## Examples

### Today

Set `day` to `today` to show a single row for the current day in the display timezone, or to a
weekday key such as `mon` for that day. `show-now` marks the current time.

```html:preview
<zn-schedule-timeline
  day="today"
  show-now
  start-hour="0"
  end-hour="24"
  value='{"mon":["09:00-17:30"],"tue":["09:00-17:30"],"wed":["09:00-17:30"],"thu":["09:00-17:30"],"fri":["09:00-17:30"],"sat":["10:00-14:00"],"sun":["10:00-14:00"]}'>
</zn-schedule-timeline>
```

### Timezones

The hours are shown in the schedule's own `timezone` unless `display-timezone` names another, or
`auto` for the viewer's own.

```html:preview
<zn-schedule-timeline
  display-timezone="America/New_York"
  value='{"timezone": "Europe/London", "days": {"mon":["09:00-17:00"],"tue":["09:00-17:00"],"wed":["09:00-17:00"],"thu":["09:00-17:00"],"fri":["09:00-17:00"]}}'>
</zn-schedule-timeline>
```

### Window, Week Start and Time Format

`start-hour` and `end-hour` set the hours drawn, `week-start` the first row, and `time-format` 12 or
24 hour labels. `hide-summary` drops the ranges written out beside each bar.

```html:preview
<zn-schedule-timeline
  start-hour="8"
  end-hour="20"
  week-start="sun"
  time-format="12"
  hide-summary
  value='{"mon":["09:00-17:00"],"tue":["09:00-17:00"],"wed":["09:00-17:00"],"thu":["09:00-17:00"],"fri":["09:00-15:00"],"sat":[],"sun":[]}'>
</zn-schedule-timeline>
```
