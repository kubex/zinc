---
meta:
  title: Translation Field
  description: A field's source text beside the control that translates it.
layout: component
---

```html:preview
<zn-translation-field label="Subject" source-code="en">
  <span slot="source">Your order has shipped</span>
  <zn-input value="Votre commande a été expédiée">
    <span slot="prefix">FR</span>
  </zn-input>
</zn-translation-field>
```

Put the source text in the `source` slot and the control the translation is written in in the default slot. Group
several fields in [Translation Fields](/components/translation-fields) to let the viewer switch layouts.

## Examples

### Multiline Source

Add `multiline` for source text that runs over several lines, such as a message body.

```html:preview
<zn-translation-field label="Body" source-code="en" multiline>
  <span slot="source">Hi Margot,<br>Your order #1042 has shipped and should arrive on Thursday.</span>
  <zn-textarea value="Bonjour Margot,&#10;Votre commande n° 1042 a été expédiée et devrait arriver jeudi."></zn-textarea>
</zn-translation-field>
```

### Actions

Put controls beside the label in the `actions` slot.

```html:preview
<zn-translation-field label="Subject" source-code="en">
  <zn-button slot="actions" icon="sparkles@lu" icon-button="x-small" plain></zn-button>
  <span slot="source">Your order has shipped</span>
  <zn-input>
    <span slot="prefix">FR</span>
  </zn-input>
</zn-translation-field>
```

Add `offset` when the control has a toolbar above it, such as a compact `zn-editor`, to line the source up with the
text.
