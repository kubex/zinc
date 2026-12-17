---
meta:
  title: Calendar
  description: An event calendar with month, week and day views, where events are created, moved and resized by dragging.
layout: component
---

```html:preview
<zn-calendar
  id="calendar-overview"
  view="week"
  date="2026-12-16"
  show-now
  value='{
    "timezone": "UTC",
    "events": [
      {"id": "1", "title": "Standup", "start": "2026-12-14T09:00", "end": "2026-12-14T09:15"},
      {"id": "2", "title": "Standup", "start": "2026-12-15T09:00", "end": "2026-12-15T09:15"},
      {"id": "3", "title": "Design review", "start": "2026-12-16T10:00", "end": "2026-12-16T11:30", "color": "violet"},
      {"id": "4", "title": "Pairing", "start": "2026-12-16T10:30", "end": "2026-12-16T12:00", "color": "green"},
      {"id": "5", "title": "Release", "start": "2026-12-17T15:00", "end": "2026-12-17T16:00", "color": "orange"},
      {"id": "6", "title": "Offsite", "start": "2026-12-18", "end": "2026-12-20", "color": "blue"}
    ]
  }'>
</zn-calendar>

<script type="module">
  const calendar = document.querySelector('#calendar-overview');
  calendar.addEventListener('zn-calendar-select', event => console.log('select', event.detail.event));
  calendar.addEventListener('zn-change', () => console.log('change', calendar.events));
</script>
```

Click empty time to add an event, or drag across it to choose the times first. A popup opens to set
the title, times and whether it lasts all day. Clicking an event opens the same popup with its
details filled in, where it can be edited or deleted. Drag an event to move it, or drag its bottom
edge to resize it. In the month view, click or drag across days to add an all-day event, or drag one
onto another day. Delete or Backspace removes the focused event. Clicking a date opens that day.

Overlapping events in the week and day views sit side by side. When a column is too narrow for them
all, the rest fold into a "+N" pill at the column's edge, placed at the earliest hidden start. Click it
to list those events: click one to open it, or drag it onto the grid to move it.

## Examples

### Views

`view` is `month`, `week` or `day`, and `date` (`YYYY-MM-DD`) is the date it opens on. The header
switches between them unless `no-toggle` is set.

```html:preview
<zn-calendar
  view="month"
  date="2026-12-16"
  value='[
    {"id": "1", "title": "Sprint planning", "start": "2026-12-01T10:00", "end": "2026-12-01T11:00"},
    {"id": "2", "title": "Christmas", "start": "2026-12-25", "end": "2026-12-27", "color": "red"},
    {"id": "3", "title": "Retro", "start": "2026-12-11T16:00", "end": "2026-12-11T17:00", "color": "violet"}
  ]'>
</zn-calendar>
```

### Choosing views

`views` lists the views offered, in the order the switch shows them. With one view the switch
hides, and without `day` the dates stop opening a day view. This calendar only shows months.

```html:preview
<zn-calendar
  views="month"
  date="2026-12-16"
  value='[{"id": "1", "title": "Payroll", "start": "2026-12-28", "end": "2026-12-29", "color": "green"}]'>
</zn-calendar>
```

### Value

The value is JSON: `{"timezone": "...", "events": [...]}`, or a bare array of events. Each event has
an `id`, a `title`, a `start` and an exclusive `end`. Timed events use `YYYY-MM-DDTHH:MM` in the value's
`timezone` (the viewer's own when there is none), or an ISO time with an offset. All-day events use
`YYYY-MM-DD`, so an event on the 25th ends on the 26th. Events take an optional `color` and
`readonly`, which stops that event being dragged.

An edited event is written back as `YYYY-MM-DDTHH:MM` in the value's timezone. Read or replace the
events as objects through the `events` property.

### Timezones

`display-timezone` shows the events in another IANA timezone, or the viewer's own with `auto`. The
value keeps its own timezone.

```html:preview
<zn-calendar
  view="day"
  date="2026-12-16"
  display-timezone="America/New_York"
  value='{"timezone": "Europe/London", "events": [{"id": "1", "title": "London 9am", "start": "2026-12-16T09:00", "end": "2026-12-16T10:00"}]}'>
</zn-calendar>
```

### Working hours and snapping

`start-hour` and `end-hour` limit the hours drawn in the week and day views. `snap-minutes` sets
the step that drags snap to, and `time-format="12"` shows 12-hour times. A click picks a cell of at
least half an hour, which is shaded under the pointer.

```html:preview
<zn-calendar
  view="week"
  date="2026-12-16"
  start-hour="7"
  end-hour="19"
  snap-minutes="30"
  time-format="12">
</zn-calendar>
```

### Readonly

`readonly` stops events being added, edited or dragged. Clicking an event shows its details, and
still emits `zn-calendar-select`. An event with `readonly` in the value behaves this way on its own.

```html:preview
<zn-calendar
  readonly
  view="month"
  date="2026-12-16"
  value='[{"id": "1", "title": "Code freeze", "start": "2026-12-21", "end": "2027-01-04", "color": "orange"}]'>
</zn-calendar>
```

### Colours

An event's `color` is a zinc colour name, such as `green` or `violet`, or any CSS colour, such as
`#0f766e`. Events without one use `--calendar-event-color`, the primary colour by default. To let people
pick a colour in the popup, add a `zn-color-select` field for `color`, with `custom` for any colour rather than
the named ones.

```html:preview
<zn-calendar view="week"
             date="2026-12-16"
             start-hour="8"
             end-hour="18"
             style="--calendar-event-color: #0f766e"
             value='{"timezone":"Europe/London","events":[
               {"id":"1","title":"Standup","start":"2026-12-16T09:00","end":"2026-12-16T09:30"},
               {"id":"2","title":"Design review","start":"2026-12-16T11:00","end":"2026-12-16T12:00","color":"violet"},
               {"id":"3","title":"Launch","start":"2026-12-17T14:00","end":"2026-12-17T15:30","color":"#db2777"}
             ]}'>
  <zn-color-select slot="event-field" property="color" label="Colour" placeholder="Default" custom clearable></zn-color-select>
</zn-calendar>
```

Events are drawn as a light tint of their colour with darker text in it, so very light colours such as yellow give
fainter text.

### Custom fields

Events keep any extra properties in the value. To edit them in the popup, add form controls to the
`event-field` slot. Each control edits the event property its `property` attribute names; it has no
`name`, so it doesn't post on its own with the calendar's form. Read-only events list the properties
that have a value under each control's label. Any property can be a field, such as `color`, except
`title`, `start`, `end` and `allDay`, which the popup's own fields set.

```html:preview
<zn-calendar view="week"
             date="2026-12-16"
             start-hour="8"
             end-hour="18"
             value='{"timezone":"Europe/London","events":[
               {"id":"standup","title":"Standup","start":"2026-12-16T09:00","end":"2026-12-16T09:30","location":"Room 4","type":"internal"},
               {"id":"demo","title":"Customer demo","start":"2026-12-17T14:00","end":"2026-12-17T15:00","location":"Zoom","type":"external","notes":"Bring the Q4 numbers","readonly":true}
             ]}'>
  <zn-input slot="event-field" property="location" label="Location" size="small"></zn-input>
  <zn-select slot="event-field" property="type" label="Type" size="small">
    <zn-option value="internal">Internal</zn-option>
    <zn-option value="external">External</zn-option>
  </zn-select>
  <zn-textarea slot="event-field" property="notes" label="Notes" size="small" rows="2"></zn-textarea>
</zn-calendar>
```

### Your own editor

`zn-calendar-create` fires when empty time is clicked or dragged across, and `zn-calendar-select` when
an event is clicked, each before the popup opens. Call `preventDefault()` to skip the popup and use
your own editor instead.

```html:preview
<zn-calendar id="calendar-create" view="week" date="2026-12-16" start-hour="8" end-hour="18"></zn-calendar>

<script type="module">
  const calendar = document.querySelector('#calendar-create');
  calendar.addEventListener('zn-calendar-create', event => {
    event.preventDefault();
    const title = prompt('Event title');
    if (title) calendar.events = [...calendar.events, {id: crypto.randomUUID(), title, ...event.detail}];
  });
</script>
```

### Deleting events

The event popup's Delete button, and Delete or Backspace on a focused event, ask with a `zn-confirm` before removing
it. `removeEvent(id)` removes one from code straight away, such as from your own editor. Each emits
`zn-calendar-delete` just before the event goes: call `preventDefault()` to keep it.

```html:preview
<zn-calendar
  view="month"
  date="2026-12-16"
  value='[
    {"id": "1", "title": "Tab to me, then press Delete", "start": "2026-12-16T10:00", "end": "2026-12-16T11:00"},
    {"id": "2", "title": "Locked", "start": "2026-12-17T10:00", "end": "2026-12-17T11:00", "readonly": true}
  ]'>
</zn-calendar>
```

### Loading events per range

`zn-calendar-navigate` fires whenever the view or date changes, with the dates now on screen (`rangeEnd` is exclusive).
Fetch that range and assign it to `events`. `visibleRange` gives the
range for the first load.

```js
const calendar = document.querySelector('zn-calendar');
const load = async ({start, end}) =>
{
  calendar.events = await (await fetch(`/events?from=${start}&to=${end}`)).json();
};

load(calendar.visibleRange);
calendar.addEventListener(
  'zn-calendar-navigate',
  event => load({start: event.detail.rangeStart, end: event.detail.rangeEnd})
);
```

### Forms

With a `name`, the calendar posts its value with a form. `required` makes it invalid until it has an
event.

```html:preview
<form id="calendar-form">
  <zn-calendar name="events" view="month" date="2026-12-16" required></zn-calendar>
  <br>
  <zn-button type="submit">Submit</zn-button>
</form>

<script type="module">
  document.querySelector('#calendar-form').addEventListener('submit', event => {
    event.preventDefault();
    alert(new FormData(event.target).get('events'));
  });
</script>
```
