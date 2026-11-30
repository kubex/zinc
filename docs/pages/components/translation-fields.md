---
meta:
  title: Translation Fields
  description: Lays out translation fields with their source beside or above the translation, chosen by the viewer.
layout: component
---

```html:preview
<zn-translation-fields store-key="" source-label="English">
  <zn-translation-field label="Subject" source-code="en">
    <span slot="source">Your order has shipped</span>
    <zn-input value="Votre commande a été expédiée"><span slot="prefix">FR</span></zn-input>
  </zn-translation-field>
  <zn-translation-field label="Button" source-code="en">
    <span slot="source">Track parcel</span>
    <zn-input value="Suivre le colis"><span slot="prefix">FR</span></zn-input>
  </zn-translation-field>
</zn-translation-fields>
```

The bar lets the viewer choose `split` (source beside the translation) or `stacked` layout, and hide the source with
the toggle. Both choices emit `zn-change` and are remembered in `localStorage` under `store-key`; set `store-key=""` to
forget them. `source-label` names the source on the toggle, such as "Hide English".

## Examples

### Stacked Layout

Set `layout="stacked"` to start with the translation above its source.

```html:preview
<zn-translation-fields store-key="" layout="stacked">
  <zn-translation-field label="Subject" source-code="en">
    <span slot="source">Your order has shipped</span>
    <zn-input value="Votre commande a été expédiée"><span slot="prefix">FR</span></zn-input>
  </zn-translation-field>
</zn-translation-fields>
```

### Reacting to Changes

Listen for `zn-change` and read `layout` and `hideSource`.

```html:preview
<zn-translation-fields class="translation-fields-demo" store-key="">
  <zn-translation-field label="Subject" source-code="en">
    <span slot="source">Your order has shipped</span>
    <zn-input><span slot="prefix">FR</span></zn-input>
  </zn-translation-field>
</zn-translation-fields>

<script type="module">
  const fields = document.querySelector('.translation-fields-demo');
  fields.addEventListener('zn-change', () => console.log(fields.layout, fields.hideSource));
</script>
```
