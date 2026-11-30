---
meta:
  title: Absolute Container
  description: The absolute container will take the total inner height of the content (positioned absolute), and set that as it's min height, Creating enough space to show the content.
layout: component
---

```html:preview

<zn-sidebar>
  <div style="display: flex; flex-direction: column; position: relative;">
    This is content on the outside
    <zn-absolute-container>
      <div style="background-color: rgb(var(--zn-yellow)); height: 400px; width: 100%; position: absolute;">
        This is the content of the absoloute
      </div>
    </zn-absolute-container>
  </div>
</zn-sidebar>
```

## Examples

The absolute container is used to wrap absolute elements, that would otherwise cause problems with the dom.

```html:preview

<div style="display: flex; position: relative;">
  <zn-absolute-container>
    <div style="background-color: rgb(var(--zn-yellow)); height: 400px; width: 100%; position: absolute;">
      This is the content of the absoloute
    </div>
  </zn-absolute-container>
</div>
```