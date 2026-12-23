---
meta:
  title: Split Input
  description: A value and its unit, edited side by side and submitted as one field.
layout: component
---

```html:preview
<zn-split-input label="Retry after" name="retry" value="30d" units='{"h":"Hours","d":"Days","w":"Weeks"}'></zn-split-input>
```

The control submits one field: the amount followed by the unit's value, e.g. `30d`. While the amount is empty the value is empty, so `required` works as on any input.

## Examples

### Units

Give `units` as a `value: label` object, a JSON array, or space-separated values. A single unit shows as a fixed suffix instead of a select.

```html:preview
<zn-split-input label="Width" value="12rem" units="px rem %"></zn-split-input>
<br />
<zn-split-input label="Timeout" value="45" units='{"":"seconds"}'></zn-split-input>
```

### Separator

`separator` goes between the amount and the unit in the value, e.g. a space for `30 days`.

```html:preview
<zn-split-input label="Trial length" value="14 days" separator=" " units="days weeks months"></zn-split-input>
```

### Numbers and Text

`type="number"` (the default) accepts numbers and honours `min`, `max` and `step`. `type="text"` accepts any string.

```html:preview
<zn-split-input label="Quantity" type="number" min="1" max="100" units="items boxes pallets"></zn-split-input>
<br />
<zn-split-input label="Version" type="text" placeholder="2.0.77" separator="-" units="stable beta rc"></zn-split-input>
```

### Form Integration

```html:preview
<form class="split-input-form">
  <zn-split-input label="Billing interval" name="interval" value="1m" required
                  units='{"d":"Days","w":"Weeks","m":"Months"}'
                  help-text="How often the customer is charged"></zn-split-input>
  <br />
  <zn-button type="submit">Submit</zn-button>
</form>

<script type="module">
  const form = document.querySelector('.split-input-form');
  form.addEventListener('submit', e => {
    e.preventDefault();
    alert(JSON.stringify(Object.fromEntries(new FormData(form))));
  });
</script>
```
