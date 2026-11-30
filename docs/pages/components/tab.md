---
meta:
  title: Tab
  description: A tab panel inside a zn-page. Each zn-tab becomes a tab in the page's tab bar.
layout: component
---

```html:preview
<zn-page caption="Margot Foster">
  <zn-tab caption="Overview" icon="user@lu">
    <zn-sp>Contact details and plan.</zn-sp>
  </zn-tab>
  <zn-tab caption="Invoices" icon="receipt@lu" selected>
    <zn-sp>Invoices for this customer.</zn-sp>
  </zn-tab>
</zn-page>
```

`zn-tab` only works inside a [Page](/components/page). Set `caption` for the tab's label and `icon` for an icon before
it. Add `selected` to open a tab other than the first, `priority` to reorder tabs (higher numbers come first), and `uri`
to load the tab's content from that address when it is first opened. The Page docs show each of these in full.
