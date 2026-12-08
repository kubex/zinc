import '../../../dist/zn.min.js';
import {expect, fixture, html, waitUntil} from '@open-wc/testing';
import type ZnOption from '../option/option.component';
import type ZnSelect from './select.component';

// The popup's ResizeObserver can emit a benign "loop completed with undelivered notifications"
// warning when the dropdown opens during layout-measuring tests. It's not a real error — ignore it
// so the test runner doesn't treat it as an uncaught exception (capture phase runs before the runner's).
window.addEventListener('error', (e: ErrorEvent) => {
  if (typeof e.message === 'string' && e.message.includes('ResizeObserver loop')) {
    e.stopImmediatePropagation();
    e.preventDefault();
  }
}, true);

describe('<zn-select>', () => {
  it('should render a component', async () => {
    const el = await fixture(html`
      <zn-select></zn-select> `);

    expect(el).to.exist;
  });

  describe('search functionality', () => {
    let el: ZnSelect;

    beforeEach(async () => {
      el = await fixture<ZnSelect>(html`
        <zn-select search>
          <zn-option value="apple">Apple</zn-option>
          <zn-option value="banana">Banana</zn-option>
          <zn-option value="cherry">Cherry</zn-option>
          <zn-option value="date">Date</zn-option>
          <zn-option value="elderberry">Elderberry</zn-option>
        </zn-select>
      `);
      await el.updateComplete;
    });

    it('should have the search attribute set', () => {
      expect(el.search).to.be.true;
      expect(el.hasAttribute('search')).to.be.true;
    });

    it('should have a readonly display input when closed', () => {
      const displayInput = el.shadowRoot!.querySelector<HTMLInputElement>('.select__display-input')!;
      expect(displayInput.readOnly).to.be.true;
    });

    it('should make the display input editable when opened', async () => {
      await el.show();
      await el.updateComplete;
      const displayInput = el.shadowRoot!.querySelector<HTMLInputElement>('.select__display-input')!;
      expect(displayInput.readOnly).to.be.false;
    });

    it('should filter options based on typed text', async () => {
      await el.show();
      await el.updateComplete;

      const displayInput = el.shadowRoot!.querySelector<HTMLInputElement>('.select__display-input')!;
      displayInput.value = 'app';
      displayInput.dispatchEvent(new Event('input'));
      await el.updateComplete;

      const options = el.querySelectorAll<ZnOption>('zn-option');
      const visibleOptions = [...options].filter(o => !o.hidden);
      const hiddenOptions = [...options].filter(o => o.hidden);

      expect(visibleOptions.length).to.equal(1);
      expect(visibleOptions[0].value).to.equal('apple');
      expect(hiddenOptions.length).to.equal(4);
    });

    it('should show all options when search is cleared', async () => {
      await el.show();
      await el.updateComplete;

      const displayInput = el.shadowRoot!.querySelector<HTMLInputElement>('.select__display-input')!;

      // Type to filter
      displayInput.value = 'app';
      displayInput.dispatchEvent(new Event('input'));
      await el.updateComplete;

      // Clear the search
      displayInput.value = '';
      displayInput.dispatchEvent(new Event('input'));
      await el.updateComplete;

      const options = el.querySelectorAll<ZnOption>('zn-option');
      const visibleOptions = [...options].filter(o => !o.hidden);
      expect(visibleOptions.length).to.equal(5);
    });

    it('should match against option values as well as labels', async () => {
      await el.show();
      await el.updateComplete;

      const displayInput = el.shadowRoot!.querySelector<HTMLInputElement>('.select__display-input')!;
      displayInput.value = 'elder';
      displayInput.dispatchEvent(new Event('input'));
      await el.updateComplete;

      const options = el.querySelectorAll<ZnOption>('zn-option');
      const visibleOptions = [...options].filter(o => !o.hidden);

      expect(visibleOptions.length).to.equal(1);
      expect(visibleOptions[0].value).to.equal('elderberry');
    });

    it('should not show search text after dropdown closes', async () => {
      // Open and type a search query
      await el.show();
      await el.updateComplete;

      const displayInput = el.shadowRoot!.querySelector<HTMLInputElement>('.select__display-input')!;
      displayInput.value = 'ban';
      displayInput.dispatchEvent(new Event('input'));
      await el.updateComplete;

      // Close the dropdown
      await el.hide();
      await el.updateComplete;

      // Display input should not show the search text (no value selected, so should be empty)
      expect(displayInput.value).to.not.equal('ban');
    });

    it('should restore all options visibility after closing', async () => {
      await el.show();
      await el.updateComplete;

      const displayInput = el.shadowRoot!.querySelector<HTMLInputElement>('.select__display-input')!;
      displayInput.value = 'app';
      displayInput.dispatchEvent(new Event('input'));
      await el.updateComplete;

      // Close the dropdown
      await el.hide();
      await el.updateComplete;

      // All options should be visible again
      const options = el.querySelectorAll<ZnOption>('zn-option');
      const hiddenOptions = [...options].filter(o => o.hidden);
      expect(hiddenOptions.length).to.equal(0);
    });

    it('should be case-insensitive when filtering', async () => {
      await el.show();
      await el.updateComplete;

      const displayInput = el.shadowRoot!.querySelector<HTMLInputElement>('.select__display-input')!;
      displayInput.value = 'APPLE';
      displayInput.dispatchEvent(new Event('input'));
      await el.updateComplete;

      const options = el.querySelectorAll<ZnOption>('zn-option');
      const visibleOptions = [...options].filter(o => !o.hidden);

      expect(visibleOptions.length).to.equal(1);
      expect(visibleOptions[0].value).to.equal('apple');
    });
  });

  describe('search across opt-group labels', () => {
    let el: ZnSelect;

    const type = async (text: string) => {
      const displayInput = el.shadowRoot!.querySelector<HTMLInputElement>('.select__display-input')!;
      displayInput.value = text;
      displayInput.dispatchEvent(new Event('input'));
      await el.updateComplete;
    };

    const visibleValues = () =>
      [...el.querySelectorAll<ZnOption>('zn-option')].filter(o => !o.hidden).map(o => o.value);

    beforeEach(async () => {
      el = await fixture<ZnSelect>(html`
        <zn-select search>
          <zn-opt-group label="Citrus">
            <zn-option value="orange">Orange</zn-option>
            <zn-option value="lemon">Lemon</zn-option>
          </zn-opt-group>
          <zn-opt-group label="Berries">
            <zn-option value="strawberry">Strawberry</zn-option>
            <zn-option value="blueberry">Blueberry</zn-option>
          </zn-opt-group>
          <zn-option value="citrus-punch">Citrus Punch</zn-option>
        </zn-select>
      `);
      await el.updateComplete;
      await el.show();
      await el.updateComplete;
    });

    it('keeps every option in a group whose label matches, alongside option-label matches', async () => {
      await type('citrus');

      expect(visibleValues()).to.deep.equal(['orange', 'lemon', 'citrus-punch']);
    });

    it('matches group labels case-insensitively', async () => {
      await type('BERR');

      expect(visibleValues()).to.deep.equal(['strawberry', 'blueberry']);
    });

    it('keeps the matching group visible and hides the others', async () => {
      await type('citrus');

      const groups = el.querySelectorAll('zn-opt-group');
      expect(groups[0].hidden, 'Citrus group').to.be.false;
      expect(groups[1].hidden, 'Berries group').to.be.true;
    });

    it('still matches option labels inside a non-matching group', async () => {
      await type('lemon');

      expect(visibleValues()).to.deep.equal(['lemon']);
    });

    it('drops the separator on the first visible group when earlier groups are filtered out', async () => {
      const groups = el.querySelectorAll('zn-opt-group');

      await type('berr');
      expect(groups[1].hasAttribute('data-first-visible'), 'Berries group while alone').to.be.true;

      await type('');
      expect(groups[1].hasAttribute('data-first-visible'), 'Berries group with Citrus restored').to.be.false;
    });
  });

  describe('Escape key', () => {
    it('keeps focus on the display input when the dropdown is closed and Escape is pressed', async () => {
      const el = await fixture<ZnSelect>(html`<zn-select></zn-select>`);
      await el.updateComplete;

      const displayInput = el.shadowRoot!.querySelector<HTMLInputElement>('.select__display-input')!;
      el.focus();
      await el.updateComplete;
      expect(el.shadowRoot!.activeElement).to.equal(displayInput);
      expect(el.open).to.be.false;

      displayInput.dispatchEvent(new KeyboardEvent('keydown', {
        key: 'Escape',
        bubbles: true,
        composed: true,
        cancelable: true
      }));
      await el.updateComplete;

      expect(el.shadowRoot!.activeElement, 'display input should keep focus').to.equal(displayInput);
    });

  });

  describe('multiple + search layout', () => {
    const openWithTags = async (width: number) => {
      const el = await fixture<ZnSelect>(html`
        <zn-select search multiple max-options-visible="0" style="width: ${width}px;">
          <zn-option value="a" selected>Urgent</zn-option>
          <zn-option value="b" selected>Backend</zn-option>
          <zn-option value="c" selected>Frontend</zn-option>
          <zn-option value="d" selected>stetset</zn-option>
          <zn-option value="e" selected>another</zn-option>
        </zn-select>
      `);
      await el.updateComplete;
      await el.show();
      await el.updateComplete;
      return el.shadowRoot!.querySelector<HTMLElement>('.select__combobox')!;
    };

    it('grows to show all tags instead of clipping them when they wrap', async () => {
      const cb = await openWithTags(360);
      // scrollHeight > clientHeight would mean wrapped rows are clipped by the box.
      expect(cb.scrollHeight).to.equal(cb.clientHeight);
    });

    it('does not clip tags at very narrow widths', async () => {
      const cb = await openWithTags(180);
      expect(cb.scrollHeight).to.equal(cb.clientHeight);
    });

    it('keeps closed tags to one row, folding the rest into "+n", and shows them all when opened', async () => {
      const el = await fixture<ZnSelect>(html`
        <zn-select multiple max-options-visible="0" style="width: 240px;">
          <zn-option value="a" selected>Urgent</zn-option>
          <zn-option value="b" selected>Backend</zn-option>
          <zn-option value="c" selected>Frontend</zn-option>
          <zn-option value="d" selected>stetset</zn-option>
        </zn-select>
      `);
      await waitUntil(() => el.shadowRoot!.querySelector('.select__tags > zn-chip'));
      const tags = el.shadowRoot!.querySelector<HTMLElement>('.select__tags')!;
      const removable = () => tags.querySelectorAll(':scope > div > zn-chip').length;

      expect(tags.scrollWidth).to.equal(tags.clientWidth);
      expect(removable()).to.be.within(1, 3);
      expect(tags.querySelector(':scope > zn-chip')!.textContent!.trim()).to.equal(`+${4 - removable()}`);

      await el.show();
      await el.updateComplete;
      expect(removable()).to.equal(4);
    });

    it('shows a pointer cursor on a tag remove icon (even in search mode)', async () => {
      // In search/free-text mode the combobox uses cursor:text, which the chips would otherwise inherit.
      const el = await fixture<ZnSelect>(html`
        <zn-select multiple search>
          <zn-option value="a" selected>Apple</zn-option>
        </zn-select>
      `);
      await el.updateComplete;
      const removeIcon = el.shadowRoot!.querySelector<HTMLElement>('.select__tags zn-icon[slot="action"]');
      expect(removeIcon, 'remove icon should exist').to.exist;
      // Only the remove X is clickable, so only it gets a pointer cursor...
      expect(getComputedStyle(removeIcon!).cursor).to.equal('pointer');
      // ...the chip body is not clickable, so it should not show a pointer.
      const chip = el.shadowRoot!.querySelector<HTMLElement>('.select__tags zn-chip')!;
      expect(getComputedStyle(chip).cursor).to.equal('default');
    });

    it('removes a value when the tag remove icon is clicked before any other interaction', async () => {
      const el = await fixture<ZnSelect>(html`
        <zn-select multiple value="a b c">
          <zn-option value="a">Option 1</zn-option>
          <zn-option value="b">Option 2</zn-option>
          <zn-option value="c">Option 3</zn-option>
        </zn-select>
      `);
      await el.updateComplete;
      expect(el.value).to.deep.equal(['a', 'b', 'c']);

      let changed = false;
      el.addEventListener('zn-change', () => {
        changed = true;
      });

      const removeIcon = el.shadowRoot!.querySelector<HTMLElement>('.select__tags zn-icon[slot="action"]')!;
      removeIcon.click();
      await el.updateComplete;
      // handleValueChange runs as a @watch on the next update cycle; give it a beat
      await el.updateComplete;

      expect(el.value).to.deep.equal(['b', 'c']);
      expect(el.shadowRoot!.querySelectorAll('.select__tags zn-chip').length).to.equal(2);
      expect(changed).to.be.true;
    });
  });

  describe('trigger-submit', () => {
    it('submits the form when a tag is removed', async () => {
      const form = await fixture<HTMLFormElement>(html`
        <form>
          <zn-select multiple trigger-submit value="a b">
            <zn-option value="a">Option 1</zn-option>
            <zn-option value="b">Option 2</zn-option>
          </zn-select>
        </form>
      `);
      const el = form.querySelector<ZnSelect>('zn-select')!;
      await el.updateComplete;

      let submitted = false;
      form.addEventListener('submit', e => {
        e.preventDefault();
        submitted = true;
      });

      const removeIcon = el.shadowRoot!.querySelector<HTMLElement>('.select__tags zn-icon[slot="action"]')!;
      removeIcon.click();
      await el.updateComplete;
      await el.updateComplete;

      expect(el.value).to.deep.equal(['b']);
      expect(submitted).to.be.true;
    });
  });

  describe('free-text', () => {
    const type = (el: ZnSelect, text: string) => {
      const displayInput = el.shadowRoot!.querySelector<HTMLInputElement>('.select__display-input')!;
      displayInput.value = text;
      displayInput.dispatchEvent(new Event('input'));
    };

    const pressEnter = (el: ZnSelect) => {
      const displayInput = el.shadowRoot!.querySelector<HTMLInputElement>('.select__display-input')!;
      displayInput.dispatchEvent(new KeyboardEvent('keydown', {
        key: 'Enter',
        bubbles: true,
        composed: true,
        cancelable: true
      }));
    };

    it('commits typed text not in the list as the value on Enter', async () => {
      const el = await fixture<ZnSelect>(html`
        <zn-select free-text>
          <zn-option value="apple">Apple</zn-option>
        </zn-select>
      `);
      await el.updateComplete;
      await el.show();
      await el.updateComplete;

      type(el, 'kiwi');
      await el.updateComplete;
      pressEnter(el);
      await el.updateComplete;

      expect(el.value).to.equal('kiwi');
    });

    it('adds typed values as tags in multiple mode, keeping the dropdown open', async () => {
      const el = await fixture<ZnSelect>(html`
        <zn-select free-text multiple></zn-select>
      `);
      await el.updateComplete;
      await el.show();
      await el.updateComplete;

      type(el, 'kiwi');
      await el.updateComplete;
      pressEnter(el);
      await el.updateComplete;

      type(el, 'mango');
      await el.updateComplete;
      pressEnter(el);
      await el.updateComplete;

      expect(el.value).to.deep.equal(['kiwi', 'mango']);
      expect(el.open).to.be.true;
    });

    it('replaces placeholder options when the real options arrive later', async () => {
      const el = await fixture<ZnSelect>(html`
        <zn-select free-text multiple value="urgent backend"></zn-select>
      `);
      await el.updateComplete;

      expect(el.querySelectorAll('[data-free-text]').length).to.equal(2);

      el.insertAdjacentHTML('beforeend', `
        <zn-option value="urgent">Urgent</zn-option>
        <zn-option value="backend">Backend</zn-option>
        <zn-option value="frontend">Frontend</zn-option>`);
      await waitUntil(() => !el.querySelector('[data-free-text]'));
      await el.updateComplete;

      expect(el.value).to.deep.equal(['urgent', 'backend']);
      expect(el.querySelectorAll('zn-option').length).to.equal(3);
    });

    it('selects the existing option instead of creating a duplicate on exact match', async () => {
      const el = await fixture<ZnSelect>(html`
        <zn-select free-text>
          <zn-option value="apple">Apple</zn-option>
        </zn-select>
      `);
      await el.updateComplete;
      await el.show();
      await el.updateComplete;

      type(el, 'Apple'); // case-insensitive match of the existing label
      await el.updateComplete;
      pressEnter(el);
      await el.updateComplete;

      expect(el.value).to.equal('apple');
      expect(el.querySelectorAll('zn-option').length).to.equal(1);
      expect(el.querySelector('[data-free-text]')).to.be.null;
    });

    it('shows an Add row for non-matching text and commits it on click', async () => {
      const el = await fixture<ZnSelect>(html`
        <zn-select free-text>
          <zn-option value="apple">Apple</zn-option>
        </zn-select>
      `);
      await el.updateComplete;
      await el.show();
      await el.updateComplete;

      type(el, 'kiwi');
      await el.updateComplete;

      const addRow = el.shadowRoot!.querySelector<HTMLElement>('.select__add-option');
      expect(addRow, 'Add row should be visible for non-matching text').to.exist;

      addRow!.dispatchEvent(new MouseEvent('mousedown', {bubbles: true, composed: true, cancelable: true}));
      addRow!.dispatchEvent(new MouseEvent('mouseup', {bubbles: true, composed: true}));
      await el.updateComplete;

      expect(el.value).to.equal('kiwi');
    });

    it('commits the Add row on click without also selecting an option', async () => {
      const el = await fixture<ZnSelect>(html`
        <zn-select free-text multiple>
          <zn-option value="apple">Apple</zn-option>
          <zn-option value="banana">Banana</zn-option>
        </zn-select>
      `);
      await el.updateComplete;
      await el.show();
      await el.updateComplete;

      // "ap" filters to Apple (still visible) and offers Add "ap" at the top of the listbox
      type(el, 'ap');
      await el.updateComplete;

      const addRow = el.shadowRoot!.querySelector<HTMLElement>('.select__add-option')!;
      addRow.dispatchEvent(new MouseEvent('mousedown', {bubbles: true, composed: true, cancelable: true}));
      await el.updateComplete;

      // The mouseup hits whatever now sits under the cursor. If committing on mousedown removed the Add
      // row (the bug), the first option shifts up into that spot and would be wrongly selected on mouseup.
      const underCursor = el.shadowRoot!.querySelector<HTMLElement>('.select__add-option')
        ?? el.querySelector<HTMLElement>('zn-option');
      underCursor!.dispatchEvent(new MouseEvent('mouseup', {bubbles: true, composed: true}));
      await el.updateComplete;

      // Only the typed value is committed — the first option ("apple") must not be selected too
      expect(el.value).to.deep.equal(['ap']);
    });

    it('keeps the Add row text in sync as the user keeps typing', async () => {
      const el = await fixture<ZnSelect>(html`
        <zn-select free-text>
          <zn-option value="apple">Apple</zn-option>
        </zn-select>
      `);
      await el.updateComplete;
      await el.show();
      await el.updateComplete;

      type(el, 'te');
      await el.updateComplete;
      expect(el.shadowRoot!.querySelector('.select__add-option')!.textContent!.trim())
        .to.equal('Add "te"');

      // Continue typing without crossing the match/no-match boundary
      type(el, 'testssdfs');
      await el.updateComplete;
      expect(el.shadowRoot!.querySelector('.select__add-option')!.textContent!.trim())
        .to.equal('Add "testssdfs"');
    });

    it('does not show the Add row when the text exactly matches an option', async () => {
      const el = await fixture<ZnSelect>(html`
        <zn-select free-text>
          <zn-option value="apple">Apple</zn-option>
        </zn-select>
      `);
      await el.updateComplete;
      await el.show();
      await el.updateComplete;

      type(el, 'Apple');
      await el.updateComplete;

      expect(el.shadowRoot!.querySelector('.select__add-option')).to.be.null;
    });

    it('commits pending typed text when the dropdown closes', async () => {
      const el = await fixture<ZnSelect>(html`<zn-select free-text></zn-select>`);
      await el.updateComplete;
      await el.show();
      await el.updateComplete;

      type(el, 'kiwi');
      await el.updateComplete;

      await el.hide();
      await el.updateComplete;

      expect(el.value).to.equal('kiwi');
    });

    it('removes the backing option from the DOM when a custom tag is removed', async () => {
      const el = await fixture<ZnSelect>(html`<zn-select free-text multiple></zn-select>`);
      await el.updateComplete;
      await el.show();
      await el.updateComplete;

      type(el, 'kiwi');
      await el.updateComplete;
      pressEnter(el);
      await el.updateComplete;

      expect(el.querySelectorAll('[data-free-text]').length).to.equal(1);

      const chip = el.shadowRoot!.querySelector('.select__tags zn-chip')!;
      chip.dispatchEvent(new CustomEvent('zn-remove', {bubbles: true, composed: true}));
      await el.updateComplete;

      expect(el.querySelectorAll('[data-free-text]').length).to.equal(0);
      expect(el.value).to.deep.equal([]);
    });

    it('materialises an unmatched initial value as a custom option', async () => {
      const el = await fixture<ZnSelect>(html`
        <zn-select free-text value="custom-thing">
          <zn-option value="apple">Apple</zn-option>
        </zn-select>
      `);
      await el.updateComplete;

      expect(el.value).to.equal('custom-thing');
      const created = el.querySelector('[data-free-text]');
      expect(created, 'a backing option should be created').to.exist;
      expect(created!.getAttribute('value')).to.equal('custom-thing');
      expect(el.displayLabel).to.equal('custom-thing');
    });

    it('does not add a duplicate when the same custom value is committed twice', async () => {
      const el = await fixture<ZnSelect>(html`<zn-select free-text multiple></zn-select>`);
      await el.updateComplete;
      await el.show();
      await el.updateComplete;

      type(el, 'kiwi');
      await el.updateComplete;
      pressEnter(el);
      await el.updateComplete;

      type(el, 'kiwi');
      await el.updateComplete;
      pressEnter(el);
      await el.updateComplete;

      expect(el.value).to.deep.equal(['kiwi']);
      expect(el.querySelectorAll('[data-free-text]').length).to.equal(1);
    });

    it('enables an editable, filtering input on its own (without search)', async () => {
      const el = await fixture<ZnSelect>(html`
        <zn-select free-text>
          <zn-option value="apple">Apple</zn-option>
          <zn-option value="banana">Banana</zn-option>
        </zn-select>
      `);
      await el.updateComplete;
      await el.show();
      await el.updateComplete;

      const displayInput = el.shadowRoot!.querySelector<HTMLInputElement>('.select__display-input')!;
      expect(displayInput.readOnly).to.be.false;

      type(el, 'app');
      await el.updateComplete;

      const visible = [...el.querySelectorAll<ZnOption>('zn-option')].filter(o => !o.hidden);
      expect(visible.map(o => o.value)).to.deep.equal(['apple']);
    });

    it('submits committed free-text values as form data', async () => {
      const form = await fixture<HTMLFormElement>(html`
        <form>
          <zn-select name="fruits" free-text multiple></zn-select>
        </form>
      `);
      const el = form.querySelector<ZnSelect>('zn-select')!;
      await el.updateComplete;
      await el.show();
      await el.updateComplete;

      type(el, 'kiwi');
      await el.updateComplete;
      pressEnter(el);
      await el.updateComplete;

      type(el, 'mango');
      await el.updateComplete;
      pressEnter(el);
      await el.updateComplete;

      const formData = new FormData(form);
      expect(formData.getAll('fruits')).to.deep.equal(['kiwi', 'mango']);
    });

    it('cancels uncommitted free-text on Escape instead of committing it', async () => {
      const el = await fixture<ZnSelect>(html`<zn-select free-text></zn-select>`);
      await el.updateComplete;
      await el.show();
      await el.updateComplete;

      type(el, 'kiwi');
      await el.updateComplete;

      const displayInput = el.shadowRoot!.querySelector<HTMLInputElement>('.select__display-input')!;
      displayInput.dispatchEvent(new KeyboardEvent('keydown', {
        key: 'Escape',
        bubbles: true,
        composed: true,
        cancelable: true
      }));
      await el.updateComplete;

      expect(el.value).to.equal('');
    });

    it('removes a previous custom entry when a different option is selected (single)', async () => {
      const el = await fixture<ZnSelect>(html`
        <zn-select free-text>
          <zn-option value="apple">Apple</zn-option>
        </zn-select>
      `);
      await el.updateComplete;
      await el.show();
      await el.updateComplete;

      type(el, 'kiwi');
      await el.updateComplete;
      pressEnter(el);
      await el.updateComplete;
      expect(el.value).to.equal('kiwi');
      expect(el.querySelectorAll('[data-free-text]').length).to.equal(1);

      // Reopen and pick a real option
      await el.show();
      await el.updateComplete;
      const apple = el.querySelector<ZnOption>('zn-option[value="apple"]')!;
      apple.dispatchEvent(new MouseEvent('mouseup', {bubbles: true, composed: true}));
      await el.updateComplete;

      expect(el.value).to.equal('apple');
      expect(el.querySelectorAll('[data-free-text]').length).to.equal(0);
    });

    it('shows a committed custom option as a selected row in the listbox', async () => {
      const el = await fixture<ZnSelect>(html`
        <zn-select free-text>
          <zn-option value="apple">Apple</zn-option>
        </zn-select>
      `);
      await el.updateComplete;
      await el.show();
      await el.updateComplete;

      type(el, 'kiwi');
      await el.updateComplete;
      pressEnter(el);
      await el.updateComplete;

      // Reopen the dropdown
      await el.show();
      await el.updateComplete;

      const custom = el.querySelector<ZnOption>('[data-free-text]')!;
      expect(custom, 'custom option should exist').to.exist;
      expect(custom.hidden, 'custom option should be visible so it can be deselected').to.be.false;
      expect(custom.selected, 'custom option should be selected').to.be.true;
    });

    it('removes a committed custom option when it is deselected from the dropdown', async () => {
      const el = await fixture<ZnSelect>(html`<zn-select free-text multiple></zn-select>`);
      await el.updateComplete;
      await el.show();
      await el.updateComplete;

      type(el, 'kiwi');
      await el.updateComplete;
      pressEnter(el);
      await el.updateComplete;
      expect(el.value).to.deep.equal(['kiwi']);

      // Click the custom option's row in the listbox to deselect it
      const custom = el.querySelector<ZnOption>('[data-free-text]')!;
      custom.dispatchEvent(new MouseEvent('mouseup', {bubbles: true, composed: true}));
      await el.updateComplete;

      expect(el.value).to.deep.equal([]);
      expect(el.querySelectorAll('[data-free-text]').length).to.equal(0);
    });

    it('can re-add a free-text value after it was removed', async () => {
      const el = await fixture<ZnSelect>(html`<zn-select free-text multiple></zn-select>`);
      await el.updateComplete;
      await el.show();
      await el.updateComplete;

      // Add "foo"
      type(el, 'foo');
      await el.updateComplete;
      pressEnter(el);
      await el.updateComplete;
      expect(el.value).to.deep.equal(['foo']);

      // Remove it via the tag's remove button
      const chip = el.shadowRoot!.querySelector('.select__tags zn-chip')!;
      chip.dispatchEvent(new CustomEvent('zn-remove', {bubbles: true, composed: true}));
      await el.updateComplete;
      expect(el.value).to.deep.equal([]);
      expect(el.querySelectorAll('[data-free-text]').length).to.equal(0);

      // Add the same value again
      type(el, 'foo');
      await el.updateComplete;
      pressEnter(el);
      await el.updateComplete;
      expect(el.value).to.deep.equal(['foo']);
      expect(el.querySelectorAll('[data-free-text]').length).to.equal(1);
    });

    it('does not put the "N selected" summary in the input placeholder in multiple mode', async () => {
      const el = await fixture<ZnSelect>(html`
        <zn-select free-text multiple>
          <zn-option value="apple">Apple</zn-option>
        </zn-select>
      `);
      await el.updateComplete;
      await el.show();
      await el.updateComplete;

      // Select an option — in multiple+search the dropdown stays open
      const apple = el.querySelector<ZnOption>('zn-option[value="apple"]')!;
      apple.dispatchEvent(new MouseEvent('mouseup', {bubbles: true, composed: true}));
      await el.updateComplete;

      const input = el.shadowRoot!.querySelector<HTMLInputElement>('.select__display-input')!;
      // The tags convey the selection; the input placeholder must not also show "1 option selected"
      expect(input.placeholder).to.equal('');
    });

    it('lets keyboard navigation reach the Add row over a closer-matching option', async () => {
      const el = await fixture<ZnSelect>(html`
        <zn-select free-text>
          <zn-option value="apple">Apple</zn-option>
        </zn-select>
      `);
      await el.updateComplete;
      await el.show();
      await el.updateComplete;

      type(el, 'app'); // matches Apple AND offers Add "app"
      await el.updateComplete;

      // ArrowDown highlights the Add row (it sits at the top of the list)
      const input = el.shadowRoot!.querySelector<HTMLInputElement>('.select__display-input')!;
      input.dispatchEvent(new KeyboardEvent('keydown', {
        key: 'ArrowDown',
        bubbles: true,
        composed: true,
        cancelable: true
      }));
      await el.updateComplete;

      // Enter commits the typed value, not the matching option
      pressEnter(el);
      await el.updateComplete;

      expect(el.value).to.equal('app');
    });

    it('renders the Add row text at the small option font size', async () => {
      const el = await fixture<ZnSelect>(html`
        <zn-select free-text style="--zn-font-size-small: 11px; --zn-font-size-medium: 99px;">
          <zn-option value="apple">Apple</zn-option>
        </zn-select>
      `);
      await el.updateComplete;
      await el.show();
      await el.updateComplete;

      type(el, 'kiwi');
      await el.updateComplete;

      const addRow = el.shadowRoot!.querySelector<HTMLElement>('.select__add-option')!;
      expect(getComputedStyle(addRow).fontSize).to.equal('11px');
    });
  });

  it('does not flicker the open listbox when a second select is opened', async () => {
    const wrapper = await fixture(html`
      <div>
        <zn-select id="first">
          <zn-option value="apple">Apple</zn-option>
          <zn-option value="banana">Banana</zn-option>
        </zn-select>
        <zn-select id="second">
          <zn-option value="cherry">Cherry</zn-option>
          <zn-option value="date">Date</zn-option>
        </zn-select>
      </div>
    `);

    const first = wrapper.querySelector<ZnSelect>('#first')!;
    const second = wrapper.querySelector<ZnSelect>('#second')!;
    await Promise.all([first.updateComplete, second.updateComplete]);

    const popoverOf = (el: ZnSelect) =>
      el.shadowRoot!.querySelector('zn-popup')!.shadowRoot!.querySelector<HTMLElement>('#popup')!;

    const states: string[] = [];
    popoverOf(first).addEventListener('beforetoggle', (event: Event) =>
      states.push((event as ToggleEvent).newState));

    await first.show();
    states.length = 0;

    // Mimic a click on the second select: the document mousedown closes the first, the combobox
    // mousedown opens the second
    document.dispatchEvent(new MouseEvent('mousedown', {bubbles: true, composed: true}));
    second.shadowRoot!.querySelector('.select__combobox')!
      .dispatchEvent(new MouseEvent('mousedown', {bubbles: true, composed: true}));
    await second.updateComplete;
    await waitUntil(() => !first.open && states.includes('closed'));

    expect(states).to.deep.equal(['closed']);
    expect(popoverOf(second).matches(':popover-open')).to.be.true;
  });
});

describe('<zn-select> disabled', () => {
  it('should not open when the expand icon is clicked', async () => {
    const el: any = await fixture(html`
      <zn-select disabled>
        <zn-option value="a">A</zn-option>
      </zn-select>`);
    await el.updateComplete;

    el.shadowRoot.querySelector('.select__expand-icon')
      .dispatchEvent(new MouseEvent('mousedown', {bubbles: true, composed: true}));
    await el.updateComplete;

    expect(el.open).to.be.false;
  });

  it('should take its chevron from the theme', async () => {
    const el: any = await fixture(html`
      <zn-select style="--zn-select-expand-icon: 'expand_more'; --zn-select-expand-icon-size: 18">
        <zn-option value="a">A</zn-option>
      </zn-select>`);
    await el.updateComplete;

    const icon = el.shadowRoot.querySelector('.select__expand-icon zn-icon');
    expect(icon.getAttribute('src')).to.equal('expand_more');
    expect(icon.getAttribute('size')).to.equal('18');
  });

  it('should open from the expand icon when enabled', async () => {
    const el: any = await fixture(html`
      <zn-select>
        <zn-option value="a">A</zn-option>
      </zn-select>`);
    await el.updateComplete;

    el.shadowRoot.querySelector('.select__expand-icon')
      .dispatchEvent(new MouseEvent('mousedown', {bubbles: true, composed: true}));
    await el.updateComplete;

    expect(el.open).to.be.true;
  });
});

describe('<zn-select> requires', () => {
  const pair = () => fixture(html`
    <div>
      <zn-select id="parent" name="parent">
        <zn-option value="p1">P1</zn-option>
      </zn-select>
      <zn-select id="child" name="child" requires="parent" disabled>
        <zn-option value="c1">C1</zn-option>
      </zn-select>
    </div>`);

  it('should stay disabled while the required control is empty', async () => {
    const root: any = await pair();
    const child = root.querySelector('#child');
    await child.updateComplete;

    expect(child.disabled).to.be.true;
  });

  it('should enable once the required control has a value', async () => {
    const root: any = await pair();
    const parent = root.querySelector('#parent');
    const child = root.querySelector('#child');
    await child.updateComplete;

    parent.value = 'p1';
    parent.dispatchEvent(new CustomEvent('zn-change', {bubbles: true, composed: true}));
    await child.updateComplete;

    expect(child.disabled).to.be.false;
  });

  it('should disable again when the required control is cleared', async () => {
    const root: any = await pair();
    const parent = root.querySelector('#parent');
    const child = root.querySelector('#child');
    await child.updateComplete;

    parent.value = 'p1';
    parent.dispatchEvent(new CustomEvent('zn-change', {bubbles: true, composed: true}));
    await child.updateComplete;

    parent.value = '';
    parent.dispatchEvent(new CustomEvent('zn-change', {bubbles: true, composed: true}));
    await child.updateComplete;

    expect(child.disabled).to.be.true;
  });

  it('should require every named control', async () => {
    const root: any = await fixture(html`
      <div>
        <zn-select id="a" name="a"><zn-option value="1">1</zn-option></zn-select>
        <zn-select id="b" name="b"><zn-option value="2">2</zn-option></zn-select>
        <zn-select id="c" name="c" requires="a,b" disabled></zn-select>
      </div>`);
    const a = root.querySelector('#a');
    const b = root.querySelector('#b');
    const c = root.querySelector('#c');
    await c.updateComplete;

    a.value = '1';
    a.dispatchEvent(new CustomEvent('zn-change', {bubbles: true, composed: true}));
    await c.updateComplete;
    expect(c.disabled, 'one of two filled').to.be.true;

    b.value = '2';
    b.dispatchEvent(new CustomEvent('zn-change', {bubbles: true, composed: true}));
    await c.updateComplete;
    expect(c.disabled, 'both filled').to.be.false;
  });

  it('re-enables a conditional select when the form resets', async () => {
    const form = await fixture<HTMLFormElement>(html`
      <form>
        <zn-select id="allowed" name="allowed" multiple value="" provider="conditional" conditional="blocked">
          <zn-option value="a">A</zn-option>
        </zn-select>
        <zn-select id="blocked" name="blocked" multiple value="" provider="conditional" conditional="allowed">
          <zn-option value="a">A</zn-option>
        </zn-select>
      </form>
    `);
    const allowed = form.querySelector<ZnSelect>('#allowed')!;
    const blocked = form.querySelector<ZnSelect>('#blocked')!;

    blocked.value = ['a'];
    blocked.dispatchEvent(new Event('zn-change'));
    expect(allowed.disabled).to.be.true;

    form.reset();

    await waitUntil(() => !allowed.disabled);
    expect(allowed.disabled).to.be.false;
  });
});

describe('<zn-select> empty state', () => {
  const emptyState = (el: ZnSelect) =>
    el.shadowRoot!.querySelector<HTMLElement>('[part="empty-state"]')!;

  it('should tell the user there is nothing to pick when opened with no options', async () => {
    const el = await fixture<ZnSelect>(html`
      <zn-select placeholder="Select a reason"></zn-select>`);
    await el.show();
    await el.updateComplete;

    expect(emptyState(el).hidden).to.be.false;
    expect(emptyState(el).textContent!.trim()).to.equal('No options available');
  });

  it('should stay hidden when the select has options', async () => {
    const el = await fixture<ZnSelect>(html`
      <zn-select>
        <zn-option value="apple">Apple</zn-option>
      </zn-select>`);
    await el.show();
    await el.updateComplete;

    expect(emptyState(el).hidden).to.be.true;
  });

  it('should distinguish a filtered-out list from an empty one', async () => {
    const el = await fixture<ZnSelect>(html`
      <zn-select search>
        <zn-option value="apple">Apple</zn-option>
      </zn-select>`);
    await el.show();
    await el.updateComplete;

    const displayInput = el.shadowRoot!.querySelector<HTMLInputElement>('.select__display-input')!;
    displayInput.value = 'zzz';
    displayInput.dispatchEvent(new Event('input'));
    await el.updateComplete;

    expect(emptyState(el).hidden).to.be.false;
    expect(emptyState(el).textContent!.trim()).to.equal('No matching options');
  });

  it('should drop the empty state once options arrive while open', async () => {
    const el = await fixture<ZnSelect>(html`
      <zn-select></zn-select>`);
    await el.show();
    await el.updateComplete;
    expect(emptyState(el).hidden, 'empty before options').to.be.false;

    const option = document.createElement('zn-option');
    option.value = 'apple';
    option.textContent = 'Apple';
    el.appendChild(option);
    await waitUntil(() => emptyState(el).hidden);

    expect(emptyState(el).hidden).to.be.true;
  });

  it('opens the chosen option as a link when it navigates', async () => {
    const el = await fixture<HTMLElement & { value: string }>(html`
      <zn-select navigate navigate-target="primary">
        <zn-option value="/inbox/sales">Sales</zn-option>
      </zn-select>
    `);
    const clicked: { href: string; target?: string }[] = [];
    const listener = (e: Event) => {
      const link = e.target as HTMLAnchorElement;
      if (link.localName === 'a') {
        e.preventDefault();
        clicked.push({href: link.getAttribute('href')!, target: link.dataset.target});
      }
    };
    document.addEventListener('click', listener, true);
    el.value = '/inbox/sales';
    el.dispatchEvent(new CustomEvent('zn-change'));
    document.removeEventListener('click', listener, true);

    expect(clicked).to.deep.equal([{href: '/inbox/sales', target: 'primary'}]);
    expect(el.querySelector('a')).to.not.exist;
  });

  it('names an unlabelled select from its aria-label', async () => {
    const select = await fixture<HTMLElement>(html`
      <zn-select aria-label="Queue"><zn-option value="a">A</zn-option></zn-select>
    `);
    const combobox = select.shadowRoot!.querySelector('[role="combobox"]')!;
    expect(combobox.getAttribute('aria-label')).to.equal('Queue');
    expect(combobox.hasAttribute('aria-labelledby')).to.be.false;
  });
});
