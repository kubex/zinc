---
meta:
  title: Page Nav
  description: Page navs show grouped links for moving between the sections of a page.
layout: component
---

```html:preview
<zn-page-nav navigation='{"data": [
  {"title": "Account", "items": [
    {"label": "Profile", "icon": "person", "uri": "/settings/profile"},
    {"label": "Security", "icon": "lock", "uri": "/settings/security"}
  ]},
  {"title": "Billing", "items": [
    {"label": "Plan", "icon": "credit_card", "uri": "/settings/plan"},
    {"label": "Invoices", "icon": "receipt", "uri": "/settings/invoices"}
  ]}
]}'></zn-page-nav>
```

Set `navigation` to JSON with a `data` list of groups. Each group has an optional `title` and a list of `items`, each with a `label`, a `uri` and an optional `icon`. On narrow screens the list collapses behind a menu button that shows the current section.

Page nav is built on [Tabs](/components/tabs): each item is a tab whose content is loaded from its `uri`. The tab adds a panel showing "Loading ..." and emits `zn-new-element` on `document`; the host app listens for it and loads the URL into the panel. These docs have no host listener, so the panels here stay on "Loading ...".
