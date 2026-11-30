---
meta:
  title: Option
  description: Options are the choices inside a select, badge or similar menu.
layout: component
---

```html:preview
<zn-select label="Status" value="open">
  <zn-option value="new">New</zn-option>
  <zn-option value="open">Open</zn-option>
  <zn-option value="closed">Closed</zn-option>
</zn-select>
```

An option's `value` is what the parent submits, and its text is the label shown. Options go inside a [Select](/components/select), [Badge](/components/badge) or [Opt Group](/components/opt-group).

## Examples

### Icons

Use the `prefix` and `suffix` slots to add an icon or other element before or after the label.

```html:preview
<zn-select label="Channel" value="email">
  <zn-option value="email"><zn-icon slot="prefix" src="mail"></zn-icon>Email</zn-option>
  <zn-option value="phone"><zn-icon slot="prefix" src="call"></zn-icon>Phone</zn-option>
  <zn-option value="chat"><zn-icon slot="prefix" src="chat"></zn-icon>Chat<zn-icon slot="suffix" src="star"></zn-icon></zn-option>
</zn-select>
```

### Disabled Options

Add `disabled` to an option to show it but stop it being chosen.

```html:preview
<zn-select label="Plan" value="starter">
  <zn-option value="starter">Starter</zn-option>
  <zn-option value="pro">Pro</zn-option>
  <zn-option value="enterprise" disabled>Enterprise (contact sales)</zn-option>
</zn-select>
```
