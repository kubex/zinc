---
meta:
  title: Code Viewer
  description: Code viewers show a block of text or JSON with line numbers, highlighting and a copy button.
layout: component
---

```html:preview
<zn-code-viewer value='{"id":"ch_1042","amount":1999,"captured":true,"refunds":null}'></zn-code-viewer>
```

## Examples

### Text

Text that is not a JSON object or array shows the `label` in the bar instead of the Formatted/Raw switch.

```html:preview
<zn-code-viewer label="Status" value="404 Not Found"></zn-code-viewer>
```

### Raw JSON

Add `raw` to start on the JSON as it arrived, on one line.

```html:preview
<zn-code-viewer raw value='{"id":"ch_1042","amount":1999}'></zn-code-viewer>
```

### Height

The viewer fills the height it is given. Set `--zn-code-viewer-max-height` to scroll past a height instead.

```html:preview
<zn-code-viewer style="--zn-code-viewer-max-height: 120px"
                value='{"a":1,"b":2,"c":3,"d":4,"e":5,"f":6,"g":7}'></zn-code-viewer>
```
