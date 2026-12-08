---
meta:
  title: Filter Container
  description: A container component with a built-in search input that filters child elements based on their data-filter attribute. Automatically shows/hides items and sections based on search terms.
layout: component
---

```html:preview

<zn-filter-container>
  <zn-sp flush>
    <zn-panel caption="Section One">
      <div style="display: flex; flex-direction: column;">
        <div data-filter="John Doe"
             style="padding: 10px 0; display: flex; flex-direction: column; border-bottom: 1px solid grey;">
          <strong>John Doe</strong>
          <span>john.doe@zinc.style</span>
        </div>

        <div data-filter="Gary Smith"
             style="padding: 10px 0; display: flex; flex-direction: column; border-bottom: 1px solid grey;">
          <strong>Gary Smith</strong>
          <span>gary.smith@zinc.style</span>
        </div>

        <div data-filter="Lisa Wong"
             style="padding: 10px 0; display: flex; flex-direction: column; border-bottom: 1px solid grey;">
          <strong>Lisa Wong</strong>
          <span>lisa.wong@zinc.style</span>
        </div>

        <div data-filter="Emma Johnson"
             style="padding: 10px 0; display: flex; flex-direction: column; border-bottom: 1px solid grey;">
          <strong>Emma Johnson</strong>
          <span>emma.johnson@zinc.style</span>
        </div>
      </div>

    </zn-panel>

    <zn-panel caption="Section Two">
      <div style="display: flex; flex-direction: column;">
        <div data-filter="Michael Brown"
             style="padding: 10px 0; display: flex; flex-direction: column; border-bottom: 1px solid grey;">
          <strong>Michael Brown</strong>
          <span>michael.brown@zinc.style</span>
        </div>
        <div data-filter="Sophia Davis"
             style="padding: 10px 0; display: flex; flex-direction: column; border-bottom: 1px solid grey;">
          <strong>Sophia Davis</strong>
          <span>sophia.davis@zinc.style</span>
        </div>
        <div data-filter="Lisa Wong"
             style="padding: 10px 0; display: flex; flex-direction: column; border-bottom: 1px solid grey;">
          <strong>Lisa Wong</strong>
          <span>lisa.wong@zinc.style</span>
        </div>
      </div>
    </zn-panel>
  </zn-sp>
</zn-filter-container>
```

## Examples

### Basic List Filtering

Filter a simple list of items by adding the `data-filter` attribute.

```html:preview
<zn-filter-container>
  <div data-filter="Apple">Apple</div>
  <div data-filter="Banana">Banana</div>
  <div data-filter="Cherry">Cherry</div>
  <div data-filter="Date">Date</div>
  <div data-filter="Elderberry">Elderberry</div>
</zn-filter-container>
```

### Tile List

Filter a list of tiles.

```html:preview
<zn-filter-container>
  <div style="display: grid; gap: 10px;">
    <zn-tile data-filter="Product Alpha" caption="Product Alpha" description="Description of Product Alpha"></zn-tile>
    <zn-tile data-filter="Product Beta" caption="Product Beta" description="Description of Product Beta"></zn-tile>
    <zn-tile data-filter="Product Gamma" caption="Product Gamma" description="Description of Product Gamma"></zn-tile>
  </div>
</zn-filter-container>
```

### Grouped Sections

Filter items within multiple panel sections. Empty sections are automatically hidden.

```html:preview
<zn-filter-container>
  <zn-sp flush>
    <zn-panel caption="Fruits">
      <div data-filter="Apple" style="padding: 5px;">Apple</div>
      <div data-filter="Banana" style="padding: 5px;">Banana</div>
      <div data-filter="Cherry" style="padding: 5px;">Cherry</div>
    </zn-panel>

    <zn-panel caption="Vegetables">
      <div data-filter="Carrot" style="padding: 5px;">Carrot</div>
      <div data-filter="Broccoli" style="padding: 5px;">Broccoli</div>
      <div data-filter="Spinach" style="padding: 5px;">Spinach</div>
    </zn-panel>

    <zn-panel caption="Grains">
      <div data-filter="Rice" style="padding: 5px;">Rice</div>
      <div data-filter="Wheat" style="padding: 5px;">Wheat</div>
      <div data-filter="Oats" style="padding: 5px;">Oats</div>
    </zn-panel>
  </zn-sp>
</zn-filter-container>
```

### Contact List

Filter a contact list with names and emails.

```html:preview
<zn-filter-container>
  <zn-sp flush>
    <zn-panel caption="Team Members">
      <div style="display: flex; flex-direction: column;">
        <div data-filter="Alice Johnson alice.johnson@company.com"
             style="padding: 10px; border-bottom: 1px solid var(--zn-color-neutral-200);">
          <strong>Alice Johnson</strong>
          <div style="color: var(--zn-color-neutral-500); font-size: 0.9em;">alice.johnson@company.com</div>
        </div>
        <div data-filter="Bob Smith bob.smith@company.com"
             style="padding: 10px; border-bottom: 1px solid var(--zn-color-neutral-200);">
          <strong>Bob Smith</strong>
          <div style="color: var(--zn-color-neutral-500); font-size: 0.9em;">bob.smith@company.com</div>
        </div>
        <div data-filter="Carol White carol.white@company.com"
             style="padding: 10px; border-bottom: 1px solid var(--zn-color-neutral-200);">
          <strong>Carol White</strong>
          <div style="color: var(--zn-color-neutral-500); font-size: 0.9em;">carol.white@company.com</div>
        </div>
      </div>
    </zn-panel>
  </zn-sp>
</zn-filter-container>
```

### Custom Filter Attribute

Use a custom attribute name for filtering by setting the `attr` property.

```html:preview
<zn-filter-container attr="search">
  <div data-search="Red Item">Red Item</div>
  <div data-search="Blue Item">Blue Item</div>
  <div data-search="Green Item">Green Item</div>
</zn-filter-container>
```

### Sticky Filter

Add `sticky` to keep the input in view while a long list scrolls beneath it. It pins to the top of the nearest
scroll container; set `--zn-filter-container-sticky-top` to pin it lower.

```html:preview
<div style="height: 200px; overflow: auto;">
  <zn-filter-container sticky>
    <zn-sp flush>
      <zn-checkbox data-filter="charge.amount">charge.amount</zn-checkbox>
      <zn-checkbox data-filter="charge.country">charge.country</zn-checkbox>
      <zn-checkbox data-filter="charge.currency">charge.currency</zn-checkbox>
      <zn-checkbox data-filter="charge.environment">charge.environment</zn-checkbox>
      <zn-checkbox data-filter="charge.id">charge.id</zn-checkbox>
      <zn-checkbox data-filter="method.type">method.type</zn-checkbox>
      <zn-checkbox data-filter="transaction.type">transaction.type</zn-checkbox>
    </zn-sp>
  </zn-filter-container>
</div>
```

### Product Catalog

Filter products with multiple data points in the filter attribute.

```html:preview
<zn-filter-container>
  <div style="display: grid; gap: 10px;">
    <zn-tile data-filter="Laptop Computer Electronics" caption="Laptop" description="Electronics · Computer"></zn-tile>
    <zn-tile data-filter="Smartphone Mobile Electronics" caption="Smartphone" description="Electronics · Mobile"></zn-tile>
    <zn-tile data-filter="Headphones Audio Electronics" caption="Headphones" description="Electronics · Audio"></zn-tile>
  </div>
</zn-filter-container>
```

### Settings Menu

Filter configuration options in a settings interface.

```html:preview
<zn-filter-container>
  <zn-sp flush>
    <zn-panel caption="Account Settings">
      <div data-filter="Profile Information" style="padding: 10px;">Profile Information</div>
      <div data-filter="Email Preferences" style="padding: 10px;">Email Preferences</div>
      <div data-filter="Password Security" style="padding: 10px;">Password Security</div>
    </zn-panel>

    <zn-panel caption="Application Settings">
      <div data-filter="Theme Appearance" style="padding: 10px;">Theme Appearance</div>
      <div data-filter="Language Localization" style="padding: 10px;">Language Localization</div>
      <div data-filter="Notifications Alerts" style="padding: 10px;">Notifications Alerts</div>
    </zn-panel>

    <zn-panel caption="Privacy Settings">
      <div data-filter="Data Sharing" style="padding: 10px;">Data Sharing</div>
      <div data-filter="Cookie Preferences" style="padding: 10px;">Cookie Preferences</div>
      <div data-filter="Two-Factor Authentication" style="padding: 10px;">Two-Factor Authentication</div>
    </zn-panel>
  </zn-sp>
</zn-filter-container>
```
