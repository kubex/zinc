---
meta:
  title: Motion
  description: Demos of Zinc's transitions, together on one page.
---

# Motion

Each demo below runs one of Zinc's transitions. With reduced motion turned on, every one of them swaps or fades instead.

## Number Odometer

When a `zn-stat` amount changes, each digit rolls to its new value. Separators and symbols stay still.

```html:preview
<zn-cols layout="1,1,1">
  <zn-stat class="motion-stat" layout="tile" caption="Orders today" amount="1,204"></zn-stat>
  <zn-stat class="motion-stat" layout="tile" caption="Revenue" amount="$48,310.25"></zn-stat>
  <zn-stat class="motion-stat" layout="tile" caption="Approval rate" amount="91.4%"></zn-stat>
</zn-cols>
<br>
<zn-button id="motion-stat-roll" size="small">Change values</zn-button>

<script>
  document.getElementById('motion-stat-roll').addEventListener('click', () => {
    const [orders, revenue, rate] = document.querySelectorAll('.motion-stat');
    orders.amount = Math.round(800 + Math.random() * 9000).toLocaleString('en-GB');
    revenue.amount = '$' + (Math.random() * 99999).toLocaleString('en-GB', {minimumFractionDigits: 2, maximumFractionDigits: 2});
    rate.amount = (80 + Math.random() * 19.9).toFixed(1) + '%';
  });
</script>
```

## Delete Collapse

Removing an item through `removeItem()` fades it out first, then closes the gap it leaves.

```html:preview
<zn-cols layout="1,1">
  <div>
    <zn-priority-list id="motion-priority" label="Deployment Order">
      <div value="database">Database Migrations</div>
      <div value="backend">Backend Services</div>
      <div value="frontend">Frontend App</div>
      <div value="cdn">CDN Cache Invalidation</div>
    </zn-priority-list>
    <br>
    <zn-button id="motion-priority-remove" size="small">Remove second item</zn-button>
  </div>
  <div>
    <zn-kanban id="motion-kanban-remove">
      <zn-kanban-column value="todo" caption="To do">
        <zn-kanban-item value="a">Write proposal</zn-kanban-item>
        <zn-kanban-item value="b">Book kickoff</zn-kanban-item>
        <zn-kanban-item value="c">Send contract</zn-kanban-item>
        <zn-kanban-item value="d">Chase signature</zn-kanban-item>
      </zn-kanban-column>
    </zn-kanban>
    <br>
    <zn-button id="motion-kanban-remove-btn" size="small">Remove first card</zn-button>
  </div>
</zn-cols>

<script>
  document.getElementById('motion-priority-remove').addEventListener('click', () => {
    const list = document.getElementById('motion-priority');
    const key = list.value[1] ?? list.value[0];
    if (key) list.removeItem(key);
  });
  document.getElementById('motion-kanban-remove-btn').addEventListener('click', () => {
    const kanban = document.getElementById('motion-kanban-remove');
    const card = kanban.querySelector('zn-kanban-item');
    if (card) kanban.removeItem(card);
  });
</script>
```

## Drag Gap

While a card is dragged, the cards around it slide aside to open its gap instead of jumping.

```html:preview
<zn-kanban>
  <zn-kanban-column value="todo" caption="To do">
    <zn-kanban-item value="a">Write proposal</zn-kanban-item>
    <zn-kanban-item value="b">Book kickoff</zn-kanban-item>
    <zn-kanban-item value="c">Send contract</zn-kanban-item>
  </zn-kanban-column>
  <zn-kanban-column value="doing" caption="Doing">
    <zn-kanban-item value="d">Pricing review</zn-kanban-item>
    <zn-kanban-item value="e">Security questionnaire</zn-kanban-item>
  </zn-kanban-column>
  <zn-kanban-column value="done" caption="Done"></zn-kanban-column>
</zn-kanban>
```

## Theme Wipe

Switching between light and dark spreads the new theme in a circle from the theme selector. The <kbd>\</kbd> key
does the same. This one belongs to the docs site, so the console needs its own wiring to match.

```html:preview
<zn-button id="motion-theme" size="small">Toggle theme</zn-button>

<script>
  document.getElementById('motion-theme').addEventListener('click', () => {
    document.dispatchEvent(new KeyboardEvent('keydown', {key: '\\', bubbles: true}));
  });
</script>
```

## Toast Stack

The toast pile is part of Rubix's shell rather than Zinc, so it can only be seen in the Rubix console. There, press
<kbd>D</kbd> then <kbd>T</kbd> to send a burst of sample toasts: they collapse into a pile in the bottom corner and
spread into a list on hover.
