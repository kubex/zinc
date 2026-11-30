---
meta:
  title: Button Menu
  description: Automatically hides buttons in a menu when the screen is too small.
layout: component
---

```html:preview
<zn-button-menu>
  <zn-button primary icon="edit">Edit</zn-button>
  <zn-button secondary icon="mail">Email</zn-button>
  <zn-button secondary icon="call">Call</zn-button>
  <zn-button icon="download">Export</zn-button>
  <zn-button id="button-menu-delete" color="error" icon="delete">Delete</zn-button>
  <zn-confirm type="error"
              trigger="button-menu-delete"
              caption="Delete customer"
              content="Are you sure you want to delete this customer?">
  </zn-confirm>
</zn-button-menu>
```

A button menu lays its buttons out in a row and moves the ones that don't fit into an overflow menu. Mark the buttons that matter most: `primary` buttons are placed first, then `secondary` ones, then the rest. Link a [Confirm](/components/confirm) to a button's `id` with `trigger` to ask before it runs.

## Examples

### Button Limit

Set `limit` to show at most that many buttons, however much room there is.

```html:preview
<zn-button-menu limit="2">
  <zn-button primary>Edit</zn-button>
  <zn-button secondary>Email</zn-button>
  <zn-button secondary>Call</zn-button>
  <zn-button>Export</zn-button>
</zn-button-menu>
```

### Levels Shown as Buttons

`max-level` sets which buttons may show as buttons at all: `1` for `primary` only, `2` (the default) for `primary` and `secondary`, and `3` for every button. The rest always go in the overflow menu.

```html:preview
<zn-sp>
  <zn-button-menu max-level="1">
    <zn-button primary>Primary</zn-button>
    <zn-button secondary>Secondary</zn-button>
    <zn-button>Other</zn-button>
  </zn-button-menu>

  <zn-button-menu max-level="2">
    <zn-button primary>Primary</zn-button>
    <zn-button secondary>Secondary</zn-button>
    <zn-button>Other</zn-button>
  </zn-button-menu>

  <zn-button-menu max-level="3">
    <zn-button primary>Primary</zn-button>
    <zn-button secondary>Secondary</zn-button>
    <zn-button>Other</zn-button>
  </zn-button-menu>
</zn-sp>
```

With the default `max-level`, a menu with no `primary` or `secondary` buttons shows only the overflow menu.

```html:preview
<zn-button-menu>
  <zn-button>Export</zn-button>
  <zn-button>Print</zn-button>
</zn-button-menu>
```

### Grouping the Overflow Menu

Give buttons the same `category` to group them under a submenu named after it when they overflow. A category with a single button is listed on its own.

```html:preview
<zn-button-menu limit="1">
  <zn-button primary>Edit</zn-button>
  <zn-button>Export</zn-button>
  <zn-button category="manage">Merge</zn-button>
  <zn-button category="manage">Archive</zn-button>
  <zn-button category="share">Copy link</zn-button>
</zn-button-menu>
```

### Max Width

Set `max-width` in pixels to fit the buttons into less room than the parent offers.

```html:preview
<zn-button-menu max-width="300">
  <zn-button primary>Edit</zn-button>
  <zn-button secondary>Email</zn-button>
  <zn-button secondary>Call</zn-button>
  <zn-button secondary>Schedule</zn-button>
</zn-button-menu>
```

### No Gap

Add `no-gap` to remove the space between the buttons.

```html:preview
<zn-button-menu no-gap>
  <zn-button primary>Edit</zn-button>
  <zn-button secondary>Email</zn-button>
  <zn-button secondary>Call</zn-button>
</zn-button-menu>
```
