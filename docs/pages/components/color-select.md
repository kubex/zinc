---
meta:
  title: Color Select
  description: A simple color picker. The dropdown lists color swatches with names; the closed control shows only the selected color's swatch.
layout: component
---

```html:preview
<zn-color-select label="Color" name="color"></zn-color-select>
```

## Examples

### With a Default Value

Set the selected color with the `value` attribute (lowercase color name).

```html:preview
<zn-color-select label="Color" name="color" value="blue"></zn-color-select>
```

### Clearable

Add the `clearable` attribute to show a clear button when a color is selected.

```html:preview
<zn-color-select label="Color" name="color" value="green" clearable></zn-color-select>
```

### Any Colour

Add the `custom` attribute to pick any colour from a colour picker instead of the named list. The value is a
`#RRGGBB` colour.

```html:preview
<zn-color-select label="Color" name="color" value="#0f766e" custom clearable></zn-color-select>
```

### Help Text

```html:preview
<zn-color-select label="Color" name="color" help-text="Pick a color for the label."></zn-color-select>
```

### Events

Listen for `zn-input` to react when a color is picked, and read the new color from `value`. `zn-clear` fires when the
clear button empties it.

```html:preview
<zn-color-select class="color-select-events" label="Color" clearable></zn-color-select>
<p>Selected: <code class="color-select-events-out">none</code></p>

<script type="module">
  const select = document.querySelector('.color-select-events');
  const out = document.querySelector('.color-select-events-out');
  select.addEventListener('zn-input', () => out.textContent = select.value || 'none');
  select.addEventListener('zn-clear', () => out.textContent = 'none');
</script>
```
