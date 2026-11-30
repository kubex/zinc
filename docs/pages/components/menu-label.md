---
meta:
  title: Menu Label
  description: A heading for a group of items in a menu, or a section of an app sidebar.
layout: component
---

```html:preview
<zn-menu>
  <zn-menu-label>Customer</zn-menu-label>
  <zn-menu-item>Send email</zn-menu-item>
  <zn-menu-item>Issue refund</zn-menu-item>
  <zn-menu-label>Account</zn-menu-label>
  <zn-menu-item>Change plan</zn-menu-item>
</zn-menu>
```

Labels are skipped by the menu's keyboard navigation. See [Menu](/components/menu) for menus in full.

## Examples

### Sidebar Section Heading

Set `variant="navigation"` for an app sidebar's section heading. It collapses to a dot when the sidebar does; see
[Menu Group](/components/menu-group).

```html:preview
<div style="width: 240px">
  <zn-menu-label variant="navigation">Departments</zn-menu-label>
  <zn-menu-item variant="navigation" href="#"><zn-icon slot="prefix" src="headset@lu" size="16"></zn-icon>Support</zn-menu-item>
  <zn-menu-item variant="navigation" href="#"><zn-icon slot="prefix" src="receipt@lu" size="16"></zn-icon>Billing</zn-menu-item>
</div>
```

### Actions

Put controls in the `actions` slot. They stay faint until the heading is hovered or focused, or a dropdown among them
is open.

```html:preview
<div style="width: 240px">
  <zn-menu-label variant="navigation">
    Departments
    <zn-button slot="actions" icon="settings@lu" icon-button="x-small" plain></zn-button>
  </zn-menu-label>
  <zn-menu-item variant="navigation" href="#"><zn-icon slot="prefix" src="headset@lu" size="16"></zn-icon>Support</zn-menu-item>
</div>
```
