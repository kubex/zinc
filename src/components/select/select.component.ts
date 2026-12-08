import {classMap} from "lit/directives/class-map.js";
import {ConditionalController} from "../../internal/conditional";
import {FormControlController} from "../../internal/form";
import {HasSlotController} from "../../internal/slot";
import {html, nothing, unsafeCSS} from 'lit';
import {LocalizeController} from "../../utilities/localize";
import {modeSignal, themeSignal} from '../../internal/theme';
import {property, query, state} from 'lit/decorators.js';
import {scrollIntoView} from "../../internal/scroll";
import {unsafeHTML} from "lit/directives/unsafe-html.js";
import {waitForEvent} from "../../internal/event";
import {watch} from '../../internal/watch';
import ZincElement from '../../internal/zinc-element';
import ZnChip from "../chip";
import ZnIcon from "../icon";
import ZnOptGroup from "../opt-group";
import ZnOption from "../option";
import ZnPopup from "../popup";
import type {CSSResultGroup, PropertyValues, TemplateResult} from 'lit';
import type {ZincFormControl} from '../../internal/zinc-element';
import type {ZnRemoveEvent} from "../../events/zn-remove";

import formControlStyles from '../../form-control.scss';
import styles from './select.scss';

/**
 * @summary Selects let users choose items from a menu of predefined options.
 * @documentation https://zinc.style/components/select
 * @status experimental
 * @since 1.0
 *
 * @dependency zn-icon
 * @dependency zn-opt-group
 * @dependency zn-option
 * @dependency zn-popup
 * @dependency zn-tag
 *
 * @slot - The listbox options. Must be `<zn-option>` elements. You can use `<zn-opt-group>` to group options under a labeled header, or `<zn-divider>` to group items visually.
 * @slot label - The input's label. Alternatively, you can use the `label` attribute.
 * @slot label-tooltip - Used to add text that is displayed in a tooltip next to the label. Alternatively, you can use the `label-tooltip` attribute.
 * @slot context-note - Used to add contextual text that is displayed above the select, on the right. Alternatively, you can use the `context-note` attribute.
 * @slot prefix - Used to prepend a presentational icon or similar element to the combobox.
 * @slot suffix - Used to append a presentational element — a chip marking the selected option's state, for
 *   instance — to the combobox, between the value and the clear and expand icons.
 * @slot clear-icon - An icon to use in lieu of the default clear icon.
 * @slot expand-icon - The icon to show when the control is expanded and collapsed. Rotates on open and close.
 * @slot help-text - Text that describes how to use the input. Alternatively, you can use the `help-text` attribute.
 *
 * @event zn-change - Emitted when the control's value changes.
 * @event zn-clear - Emitted when the control's value is cleared.
 * @event zn-input - Emitted when the control receives input.
 * @event zn-focus - Emitted when the control gains focus.
 * @event zn-blur - Emitted when the control loses focus.
 * @event zn-show - Emitted when the select's menu opens.
 * @event zn-after-show - Emitted after the select's menu opens and all animations are complete.
 * @event zn-hide - Emitted when the select's menu closes.
 * @event zn-after-hide - Emitted after the select's menu closes and all animations are complete.
 * @event zn-invalid - Emitted when the form control has been checked for validity and its constraints aren't satisfied.
 * @event zn-load - Emitted when options have been successfully loaded from the `src` URL.
 * @event zn-error - Emitted when loading options from the `src` URL fails.
 *
 * @csspart search-loading - The container shown while a remote search request is in flight.
 * @csspart max-results-indicator - The message shown when results are truncated by `max-results`.
 * @csspart form-control - The form control that wraps the label, input, and help text.
 * @csspart form-control-label - The label's wrapper.
 * @csspart form-control-input - The select's wrapper.
 * @csspart form-control-help-text - The help text's wrapper.
 * @csspart combobox - The container the wraps the prefix, combobox, clear icon, and expand button.
 * @csspart prefix - The container that wraps the prefix slot.
 * @csspart suffix - The container that wraps the suffix slot.
 * @csspart display-input - The element that displays the selected option's label, an `<input>` element.
 * @csspart listbox - The listbox container where options are slotted.
 * @csspart tags - The container that houses option tags when `multiselect` is used.
 * @csspart tag - The individual tags that represent each multiselect option.
 * @csspart tag__base - The tag's base part.
 * @csspart tag__content - The tag's content part.
 * @csspart tag__remove-button - The tag's remove button.
 * @csspart tag__remove-button__base - The tag's remove button base part.
 * @csspart clear-button - The clear button.
 * @csspart expand-icon - The container that wraps the expand icon.
 */
export default class ZnSelect extends ZincElement implements ZincFormControl {
  static styles: CSSResultGroup = [unsafeCSS(formControlStyles), unsafeCSS(styles)];
  static dependencies = {
    'zn-icon': ZnIcon,
    'zn-opt-group': ZnOptGroup,
    'zn-option': ZnOption,
    'zn-popup': ZnPopup,
    'zn-tag': ZnChip
  };

  protected readonly formControlController = new FormControlController(this, {
    assumeInteractionOn: ['zn-blur', 'zn-input']
  });
  private readonly conditionalController = new ConditionalController(this);
  private readonly hasSlotController = new HasSlotController(this, 'help-text', 'label');
  private readonly localize = new LocalizeController(this);
  private typeToSelectString = '';
  private escapeSwallowed = false;
  private typeToSelectTimeout: number;
  private closeWatcher: CloseWatcher | null;

  @query('.select') popup: ZnPopup;
  @query('.select__combobox') combobox: HTMLSlotElement;
  @query('.select__display-input') displayInput: HTMLInputElement;
  @query('.select__value-input') valueInput: HTMLInputElement;
  @query('.select__listbox') listbox: HTMLSlotElement;
  @query('.select__tags') tagsContainer: HTMLElement;
  @query('slot[name="prefix"]') prefixSlot: HTMLSlotElement;

  @state() private hasFocus = false;
  @state() displayLabel = '';
  @state() currentOption: ZnOption;
  @state() selectedOptions: ZnOption[] = [];
  @state() private valueHasChanged: boolean = false;
  @state() private checkboxPrefix = false;

  /** How many tags fit on the closed select's single row; the rest fold into the "+n" chip. */
  @state() private _fittingTags = Infinity;
  private _fitRun = 0;
  private readonly _resizeObserver = new ResizeObserver(() => this.fitTags());

  /** @internal - current search/filter text when search is enabled (lowercased for matching) */
  private _searchQuery = '';

  /** @internal - raw display value of the search input (preserves case for the input field). Reactive so the
   * free-text "Add" row re-renders on every keystroke, not just when the match/no-match state changes. */
  @state() private _searchDisplayValue = '';

  /** @internal - whether the "no matching options" empty state is visible */
  @state() private _noResultsVisible = false;

  /** @internal - whether the free-text "Add" row is the active keyboard-navigation target */
  @state() private _addOptionActive = false;

  /** @internal */
  @state() private _fetchedOptions: ({ key: string; value: string; group?: undefined } | {
    group: string;
    options: { key: string; value: string }[];
  })[] = [];

  /** @internal */
  @state() private _fetchLoading = false;

  /** @internal */
  @state() private _fetchError = '';

  /** @internal */
  private _fetchAbortController: AbortController | null = null;

  /** @internal - debounce timer for remote search */
  private _searchDebounceTimer: number | null = null;

  /** @internal - whether a remote search fetch is in progress (distinct from initial load) */
  @state() private _searchLoading = false;

  /** @internal - the query string of the last successful remote search */
  private _lastRemoteQuery: string | null = null;

  /** @internal - whether the last remote result set was exhaustive (fewer than maxResults returned) */
  private _lastRemoteExhaustive = false;

  /** @internal - the unqueried option list, restored when the search query is cleared */
  private _baseRemoteOptions: { options: ZnSelect['_fetchedOptions']; exhaustive: boolean } | null = null;

  /** @internal - total number of results before maxResults truncation (0 = not truncated) */
  @state() private _totalResultCount = 0;

  /**
   * @internal - tracks selected items by key/value during remote search so they survive
   * when search results replace the fetched options list.
   */
  private _selectedRemoteItems: { key: string; value: string }[] = [];

  /** The name of the select, submitted as a name/value pair with form data. */
  @property() name = '';

  @property({type: Boolean, attribute: "non-removable"}) nonRemovable = false;

  private _value: string | string[] = '';

  get value() {
    return this._value;
  }

  /**
   * The current value of the select, submitted as a name/value pair with form data. When `multiple` is enabled, the
   * value property will be an array. Values may contain spaces when using JSON array syntax in the attribute,
   * e.g. `value='["my value", "their value"]'`. Space-delimited strings are still supported for backward compatibility.
   */
  @state()
  set value(val: string | string[]) {
    if (this.multiple) {
      if (Array.isArray(val)) {
        // Already an array, keep as-is
      } else if (val.trimStart().startsWith('[')) {
        try {
          const parsed = JSON.parse(val) as unknown;
          val = Array.isArray(parsed) ? parsed : val.split(" ");
        } catch {
          if (typeof val === "string") {
            val = val.split(" ");
          }
        }
      } else {
        val = val.split(" ");
      }
    } else {
      val = Array.isArray(val) ? val.join(" ") : val;
    }

    if (this._value === val) {
      return;
    }

    this.valueHasChanged = true;
    this._value = val;

    if (this.hasUpdated) {
      this.updateDependencies();
    }
  }

  /** The default value of the form control. Primarily used for resetting the form control. */
  @property({
    attribute: 'value',
    converter: {
      fromAttribute: (value) => {
        if (!value || Array.isArray(value)) return value;

        // Auto-detect JSON array syntax: value='["my value", "their value"]'
        if (value.trimStart().startsWith('[')) {
          try {
            const parsed = JSON.parse(value) as unknown;
            if (Array.isArray(parsed)) return parsed as string[];
          } catch {
            // Not valid JSON, fall through to space-delimited parsing
          }
        }

        return value.includes(' ') ? value.split(' ') : value;
      },
      toAttribute: (value) => {
        if (Array.isArray(value) && value.some((v: string) => v.includes(' '))) {
          return JSON.stringify(value);
        }
        return Array.isArray(value) ? value.join(' ') : value;
      }
    }
  }) defaultValue: string | string[] = '';


  /** The select's size. */
  @property({reflect: true}) size: 'small' | 'medium' | 'large' = 'medium';

  /** Placeholder text to show as a hint when the select is empty. */
  @property() placeholder = '';

  /**
   * Treats each option's value as a link: choosing one opens it, as clicking a link with the same href would. Set
   * `navigate-target` to give that link a `data-target`, such as `primary` for the console's main space.
   */
  @property({type: Boolean, reflect: true}) navigate = false;

  /** The `data-target` of the link a `navigate` select opens. */
  @property({attribute: 'navigate-target'}) navigateTarget = '';

  /** Allows more than one option to be selected. */
  @property({type: Boolean, reflect: true}) multiple = false;

  /** Max number of options that can be selected when `multiple` is true. Set to 0 to allow unlimited selections. */
  @property({attribute: 'max-options', type: Number}) maxOptions = 0;

  /**
   * The maximum number of selected options to show when `multiple` is true. After the maximum, "+n" will be shown to
   * indicate the number of additional items that are selected. Set to 0 to remove the limit. While closed, tags that
   * don't fit on one row also fold into "+n".
   */
  @property({attribute: 'max-options-visible', type: Number}) maxOptionsVisible = 3;

  /** Disables the select control. */
  @property({type: Boolean, reflect: true}) disabled = false;

  /** Adds a clear button when the select is not empty. */
  @property({type: Boolean}) clearable = false;

  /**
   * Indicates whether or not the select is open. You can toggle this attribute to show and hide the menu, or you can
   * use the `show()` and `hide()` methods and this attribute will reflect the select's open state.
   */
  @property({type: Boolean, reflect: true}) open = false;

  /**
   * Enable this option to prevent the listbox from being clipped when the component is placed inside a container with
   * `overflow: auto|scroll`. Hoisting uses a fixed positioning strategy that works in many, but not all, scenarios.
   */
  @property({type: Boolean}) hoist = false;

  /** Draws a pill-style select with rounded edges. */
  @property({type: Boolean, reflect: true}) pill = false;

  /** Enables search/filter functionality. When enabled, the user can type into the select to filter the visible options. */
  @property({type: Boolean, reflect: true}) search = false;

  /**
   * Allows the user to enter values that are not in the options list ("free text"). Implies the editable,
   * filtering input behavior of `search`. A typed value that doesn't match an existing option is committed
   * by pressing Enter, clicking the "Add" row, or blurring the field, and becomes a selected option — a tag
   * when `multiple` is enabled. The committed value is both the option's value and its label.
   */
  @property({type: Boolean, reflect: true, attribute: 'free-text'}) freeText = false;

  /** The select's label. If you need to display HTML, use the `label` slot instead. */
  @property() label = '';

  /** Text that appears in a tooltip next to the label. If you need to display HTML in the tooltip, use the `label-tooltip` slot instead. */
  @property({attribute: 'label-tooltip'}) labelTooltip = '';

  /** Text that appears above the input, on the right, to add additional context. If you need to display HTML in this text, use the `context-note` slot instead. */
  @property({attribute: 'context-note'}) contextNote = '';

  /**
   * The preferred placement of the selects menu. Note that the actual placement may vary as needed to keep the listbox
   * inside the viewport.
   */
  @property({reflect: true}) placement: 'top' | 'bottom' = 'bottom';

  /** The select's help text. If you need to display HTML, use the `help-text` slot instead. */
  @property({attribute: 'help-text'}) helpText = '';

  /**
   * By default, form controls are associated with the nearest containing `<form>` element. This attribute allows you
   * to place the form control outside a form and associate it with the form that has this `id`. The form must be in
   * the same document or shadow root for this to work.
   */
  @property({reflect: true}) form: string;

  /** The select's required attribute. */
  @property({type: Boolean, reflect: true}) required = false;

  /** Short text shown next to the label, styled like the help text, e.g. `optional`. */
  @property({attribute: 'label-note'}) labelNote = '';

  @property({attribute: 'cache-key'}) cacheKey: string = "";

  @property({type: Boolean, attribute: 'trigger-submit'}) triggerSubmit = false;

  /**
   * A function that customizes the tags to be rendered when multiple=true. The first argument is the option, the second
   * is the current tag's index.  The function should return either a Lit TemplateResult or a string containing trusted HTML of the symbol to render at
   * the specified value.
   */
  @property() getTag: (option: ZnOption, index: number) => TemplateResult | string | HTMLElement = option => {
    return html`
      <zn-chip
        part="tag"
        exportparts="
              base:tag__base,
              content:tag__content,
              remove-button:tag__remove-button,
              remove-button__base:tag__remove-button__base"
        ?pill=${this.pill}
        size="x-small"
        type="primary"
        @zn-remove=${(event: ZnRemoveEvent) => this.handleTagRemove(event, option)}>
        ${option.getTextLabel()}
        ${(!this.nonRemovable) ? html`
          <zn-icon slot="action" src="x@lu" size="16"
                   role="button"
                   tabindex=${this.disabled ? '-1' : '0'}
                   aria-label="Remove ${option.getTextLabel()}"
                   @click=${(e: any) => this.handleTagRemove(e as ZnRemoveEvent, option)}
                   @keydown=${(e: KeyboardEvent) => this.handleTagRemoveKeyDown(e, option)}></zn-icon>` : nothing}
      </zn-chip>
    `;
  };

  /** Automatically select the first option if no value is set. */
  @property({attribute: 'select-first', type: Boolean}) selectFirst = false;

  @property() distinct = "";

  @property() conditional = "";

  /**
   * Ids or names of controls that must have a value before this one becomes
   * usable, comma separated. The control stays disabled until every one of them
   * is filled, and is disabled again if any is cleared.
   */
  @property() requires = "";

  /**
   * The URL to fetch options from. When set, the component fetches JSON from this URL and renders the results as
   * options. The expected format is an array of objects with `key` and `value` properties:
   * `[{"key": "us", "value": "United States"}, ...]`
   * When not set, the component works exactly as before using slotted `<zn-option>` elements.
   */
  @property({attribute: 'data-uri'}) dataUri: string;

  /**
   * Context data to send as a header when fetching options from the URL specified by the `src` property.
   */
  @property({attribute: 'context-data'}) contextData: string;

  /**
   * The maximum number of options to display from a remote fetch response. Set to 0 for unlimited.
   * Only applies when fetching from `data-uri`.
   */
  @property({attribute: 'max-results', type: Number}) maxResults = 0;

  /**
   * Debounce delay in milliseconds for remote search requests. The component waits this long after the user
   * stops typing before sending a request.
   */
  @property({attribute: 'search-debounce', type: Number}) searchDebounce = 300;

  /**
   * The query parameter name appended to the `data-uri` URL for remote search requests.
   * Defaults to `"q"`, e.g. `/api/items?q=search+term`. Set to a custom value like `"search"` or `"filter"` to match your API.
   */
  @property({attribute: 'search-param'}) searchParam = 'q';

  /**
   * When set alongside `search` and `data-uri`, the component will not fetch options on initial load.
   * Options are only fetched when the user starts typing a search query.
   */
  @property({attribute: 'search-only', type: Boolean}) searchOnly = false;

  /** Gets the validity state object */
  get validity() {
    return this.valueInput?.validity;
  }

  /** Gets the validation message */
  get validationMessage() {
    return this.valueInput?.validationMessage;
  }

  connectedCallback() {
    super.connectedCallback();
    this.addEventListener('zn-change', this.handleNavigate);

    this.updateComplete.then(() => {
      this.handleDefaultSlotChange();
      this._resizeObserver.observe(this.combobox);
    });

    // Because this is a form control, it shouldn't be opened initially
    this.open = false;

    if (this.cacheKey) {
      const cache = JSON.parse(localStorage.getItem('zn-linked-select-cache') || '{}') as Record<string, string | string[]>;
      if (cache[this.cacheKey]) {
        this.value = cache[this.cacheKey];
      }
    }
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.removeEventListener('zn-change', this.handleNavigate);
    this._resizeObserver.disconnect();
    this._fetchAbortController?.abort();
    this._fetchAbortController = null;
    if (this._searchDebounceTimer !== null) {
      clearTimeout(this._searchDebounceTimer);
      this._searchDebounceTimer = null;
    }
  }

  // A real link, clicked in the light DOM, so whatever handles the page's links (such as the console's) opens it
  private handleNavigate = () => {
    if (!this.navigate || this.multiple || typeof this.value !== 'string' || !this.value) return;
    const link = this.ownerDocument.createElement('a');
    link.href = this.value;
    link.slot = 'navigate-link';
    link.hidden = true;
    if (this.navigateTarget) link.dataset.target = this.navigateTarget;
    this.append(link);
    link.click();
    link.remove();
  };

  private updateHasCheckboxPrefix() {
    const assigned = this.prefixSlot?.assignedElements({flatten: true}) || [];
    this.checkboxPrefix = assigned.some(el => el.localName === 'zn-checkbox');
  }

  private addOpenListeners() {
    const root = this.getRootNode();
    root.addEventListener('focusin', this.handleDocumentFocusIn);
    root.addEventListener('keydown', this.handleDocumentKeyDown);
    document.addEventListener('mousedown', this.handleDocumentMouseDown);

    if ('CloseWatcher' in window) {
      this.closeWatcher?.destroy();
      this.closeWatcher = new CloseWatcher();
      this.closeWatcher.onclose = () => {
        if (this.open) {
          this.hide().then();
          this.displayInput.focus({preventScroll: true});
        }
      };
    }
  }

  private removeOpenListeners() {
    const root = this.getRootNode();
    root.removeEventListener('focusin', this.handleDocumentFocusIn);
    root.removeEventListener('keydown', this.handleDocumentKeyDown);
    document.removeEventListener('mousedown', this.handleDocumentMouseDown);

    this.closeWatcher?.destroy();
  }

  private handleFocus() {
    this.hasFocus = true;
    this.displayInput.setSelectionRange(0, 0);
    this.emit('zn-focus');
  }

  private handleBlur() {
    this.hasFocus = false;
    this.emit('zn-blur');
  }

  private handleDocumentFocusIn = (event: FocusEvent) => {
    // Close when focusing out of the select
    const path = event.composedPath();
    if (this && !path.includes(this)) {
      this.hide().then();
    }
  };

  private handleDocumentKeyDown = (event: KeyboardEvent) => {
    const target = event.target as HTMLElement;
    const isClearButton = target.closest('.select__clear') !== null;
    const isIconButton = target.closest('zn-icon') !== null;

    // and isn't keyboard_arrow_down icon
    const isExpandIcon = target.closest('.select__expand-icon') !== null;

    // Ignore presses when the target is an icon button (e.g. the remove button in <zn-tag>)
    if ((isClearButton || isIconButton) && !isExpandIcon) {
      return;
    }

    // Escape cancels uncommitted free-text rather than letting the close path commit it. Done here (before
    // either the CloseWatcher or the branch below closes the dropdown) so it applies on every browser.
    if (event.key === 'Escape' && this.open && this.freeText && this._searchDisplayValue.trim()) {
      this.clearSearch();
      this.displayInput.value = '';
    }

    // Close when pressing escape
    if ((event.key === 'Escape' || event.key === 'Tab') && this.open && !this.closeWatcher) {
      event.preventDefault();
      event.stopPropagation();
      this.hide().then();
      this.displayInput.focus({preventScroll: true});
    }

    // Handle enter and space. When pressing space, we allow for type to select behaviors so if there's anything in the
    // buffer we _don't_ close it. When search is enabled, space should type into the input, not toggle.
    if (event.key === 'Enter' || (event.key === ' ' && !this._isTypeable && this.typeToSelectString === '')) {
      event.preventDefault();
      event.stopImmediatePropagation();

      // If it's not open, open it
      if (!this.open) {
        this.show().then();
        return;
      }

      // Free-text: commit when the Add row is the active target, or when no real option is highlighted
      if (this.freeText) {
        const addActive = this._addOptionActive && this._freeTextAddValue !== null;
        const usableCurrent = !addActive && this.currentOption && !this.currentOption.disabled && !this.currentOption.hidden;
        if (!usableCurrent && this.commitFreeText()) {
          return;
        }
      }

      // If it is open, update the value based on the current selection and close it
      if (this.currentOption && !this.currentOption.disabled) {
        this.valueHasChanged = true;
        if (this.multiple) {
          this.toggleOptionSelection(this.currentOption);
        } else {
          this.setSelectedOptions(this.currentOption);
        }

        // Clear search after keyboard selection
        if (this._isTypeable) {
          this.clearSearch();
          if (this.multiple) {
            this.displayInput.value = '';
          }
        }

        // Emit after updating
        this.updateComplete.then(() => {
          this.emit('zn-input');
          this.emit('zn-change');
        });

        if (!this.multiple) {
          this.hide().then();
          this.displayInput.focus({preventScroll: true});
        } else if (this._isTypeable) {
          // In multi-select + typeable, re-focus the search input after keyboard selection
          this.updateComplete.then(() => {
            this.displayInput.value = '';
            this.displayInput.focus({preventScroll: true});
          });
        }
      }

      return;
    }

    // Navigate options (and the free-text "Add" row, when shown)
    if (['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) {
      // Prevent scrolling
      event.preventDefault();

      // Open it
      if (!this.open) {
        this.show().then();

        // If an option is already selected, stop here because we want that one to remain highlighted when the listbox
        // opens for the first time
        if (this.currentOption) {
          return;
        }
      }

      const navOptions = this._isTypeable ? this.getVisibleOptions() : this.getAllOptions();
      const hasAdd = this.freeText && this._freeTextAddValue !== null;

      // The Add row, when shown, sits at the top of the listbox and is the first navigable target.
      const ADD = 'add';
      const targets: (ZnOption | typeof ADD)[] = hasAdd ? [ADD, ...navOptions] : [...navOptions];
      if (targets.length === 0) return;

      const currentTarget: ZnOption | typeof ADD | null =
        this._addOptionActive && hasAdd ? ADD : (this.currentOption ?? null);
      const currentIndex = currentTarget === null ? -1 : targets.indexOf(currentTarget);
      let newIndex = Math.max(0, currentIndex);

      if (event.key === 'ArrowDown') {
        newIndex = currentIndex + 1;
        if (newIndex > targets.length - 1) newIndex = 0;
      } else if (event.key === 'ArrowUp') {
        newIndex = currentIndex - 1;
        if (newIndex < 0) newIndex = targets.length - 1;
      } else if (event.key === 'Home') {
        newIndex = 0;
      } else if (event.key === 'End') {
        newIndex = targets.length - 1;
      }

      const next = targets[newIndex];
      if (next === ADD) {
        this._addOptionActive = true;
        this.setCurrentOption(null);
      } else {
        this._addOptionActive = false;
        this.setCurrentOption(next);
      }
    }

    // When typeable, let the input handle keystrokes natively (they go through handleSearchInput)
    if (this._isTypeable) {
      return;
    }

    // All other "printable" keys trigger type to select
    if (event.key.length === 1 || event.key === 'Backspace') {
      const allOptions = this.getAllOptions();

      // Don't block important key combos like CMD+R
      if (event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }

      // Open, unless the key that triggered is backspace
      if (!this.open) {
        if (event.key === 'Backspace') {
          return;
        }

        this.show().then();
      }

      event.stopPropagation();
      event.preventDefault();

      clearTimeout(this.typeToSelectTimeout);
      this.typeToSelectTimeout = window.setTimeout(() => (this.typeToSelectString = ''), 1000);

      if (event.key === 'Backspace') {
        this.typeToSelectString = this.typeToSelectString.slice(0, -1);
      } else {
        this.typeToSelectString += event.key.toLowerCase();
      }

      for (const option of allOptions) {
        const label = option.getTextLabel().toLowerCase();

        if (label.startsWith(this.typeToSelectString)) {
          this.setCurrentOption(option);
          break;
        }
      }
    }
  };

  private handleDocumentMouseDown = (event: MouseEvent) => {
    // Close when clicking outside of the select
    const path = event.composedPath();
    if (this && !path.includes(this)) {
      this.hide().then();
    }
  };

  private handleLabelClick() {
    this.displayInput.focus();
  }

  private handleComboboxMouseDown(event: MouseEvent) {
    const path = event.composedPath();
    const isIcon = path.some(el => el instanceof Element && el.tagName.toLowerCase() === 'zn-icon');

    // not the keyboard_arrow_down icon
    const isExpandIcon = path.some(el => el instanceof Element && el.classList.contains('select__expand-icon'));
    // if click is inside the prefix area (e.g. checkbox), don't toggle the select
    const inPrefix = path.some(el => el instanceof Element && el.classList.contains('select__prefix'));
    // A control that cannot be used never toggles, whatever was clicked — the
    // expand icon included, or a disabled select still opens from its chevron.
    if (this.disabled || this._fetchLoading || this._fetchError) {
      return;
    }
    // Icon clicks (e.g. a tag's remove button) don't toggle, but the expand
    // icon is what opens the control; the prefix area (e.g. a checkbox) never
    // toggles.
    if ((isIcon && !isExpandIcon) || inPrefix) {
      return;
    }

    // When typeable, clicking the input area should open (not toggle) so the user can type
    if (this._isTypeable && this.open && !isExpandIcon) {
      event.preventDefault();
      this.displayInput.focus({preventScroll: true});
      return;
    }

    event.preventDefault();
    this.displayInput.focus({preventScroll: true});
    this.open = !this.open;
  }

  private handleComboboxKeyDown(event: KeyboardEvent) {
    // The first Escape on a closed select stays here; a repeat bubbles so it can dismiss a containing popup
    if (event.key === 'Escape' && !this.open) {
      if (this.escapeSwallowed) return;
      this.escapeSwallowed = true;
    } else {
      this.escapeSwallowed = false;
    }

    if (event.key === 'Tab') {
      return;
    }

    // If keydown originated from within the prefix (e.g. checkbox)
    const path = event.composedPath();
    const inPrefix = path.some(el => el instanceof Element && (el as Element).classList?.contains('select__prefix'));

    if (!inPrefix) {
      event.stopPropagation();
      this.handleDocumentKeyDown(event);
    }
  }

  private handleClearClick(event: MouseEvent) {
    event.stopPropagation();

    if (this.value.length > 0) {
      this.valueHasChanged = true;

      if (this._isTypeable) {
        this.clearSearch();
        this.displayInput.value = '';
      }

      this.setSelectedOptions([]);
      this.displayInput.focus({preventScroll: true});

      // Emit after update
      this.updateComplete.then(() => {
        this.emit('zn-clear');
        this.emit('zn-input');
        this.emit('zn-change');

        if (this.triggerSubmit) {
          this.formControlController.submit();
        }
      });
    }
  }

  private handleClearMouseDown(event: MouseEvent) {
    // Don't lose focus or propagate events when clicking the clear button
    event.stopPropagation();
    event.preventDefault();
  }

  /** Whether the component is in remote-search mode (search + dataUri both set) */
  private get _isRemoteSearch() {
    return this.search && !!this.dataUri;
  }

  /** Whether the display input is editable and filters options (search or free-text). */
  private get _isTypeable() {
    return this.search || this.freeText;
  }

  /** Handles text input on the display input for search/filter mode */
  private handleSearchInput() {
    if (!this._isTypeable) return;

    // A new keystroke resets the Add-row keyboard highlight
    this._addOptionActive = false;

    this._searchDisplayValue = this.displayInput.value;
    this._searchQuery = this._searchDisplayValue.trim().toLowerCase();

    // Open the dropdown when the user starts typing
    if (!this.open) {
      this.show().then();
    }

    if (this._isRemoteSearch) {
      this._cancelRemoteSearch();

      if (!this._searchQuery) {
        this._restoreBaseRemoteOptions();
        return;
      }

      // If the new query is a refinement of the last one and we know the server had no more
      // results to give (i.e. it returned fewer than maxResults), we can filter locally instead
      // of making another round-trip.
      const canFilterLocally = this._lastRemoteExhaustive
        && this._lastRemoteQuery !== null
        && this._searchQuery.startsWith(this._lastRemoteQuery);

      if (canFilterLocally) {
        this.filterOptions();
        return;
      }

      // Remote search: debounce and fetch from server
      this._noResultsVisible = false;
      this._searchDebounceTimer = window.setTimeout(() => {
        this._searchDebounceTimer = null;
        this.fetchOptions(this._searchQuery).then();
      }, this.searchDebounce);
    } else {
      // Local search: filter existing options
      this.filterOptions();
    }
  }

  /** Swaps narrowed search results back to the unqueried list (empty in search-only mode). */
  private _restoreBaseRemoteOptions() {
    if (this._lastRemoteQuery) {
      this._fetchedOptions = this._baseRemoteOptions?.options ?? [];
      this._lastRemoteQuery = this._baseRemoteOptions ? '' : null;
      this._lastRemoteExhaustive = this._baseRemoteOptions?.exhaustive ?? false;
      this._totalResultCount = 0;
      this.updateComplete.then(() => {
        this.handleDefaultSlotChange();
        this.filterOptions();
      });
    }
    this.filterOptions();
  }

  /** Filters visible options based on the current search query */
  private filterOptions() {
    const allOptions = this.getAllOptions();
    const searchQuery = this._searchQuery;

    if (!searchQuery) {
      // Show all options and opt-groups
      allOptions.forEach(option => {
        option.hidden = false;
      });
      this.getAllOptGroups().forEach(group => {
        group.hidden = false;
      });
      this.updateOptGroupSeparators();
      this.updateEmptyState();
      return;
    }

    // A group whose label matches keeps its whole set of options, so searching "citrus" surfaces the group.
    const matchedGroups = new Set(
      this.getAllOptGroups().filter(group => group.label.toLowerCase().includes(searchQuery))
    );

    allOptions.forEach(option => {
      // Don't un-hide selected options that are only in the DOM for value preservation
      if (option.selected && option.hidden) return;

      const group = option.closest<ZnOptGroup>('zn-opt-group');
      if (group && matchedGroups.has(group)) {
        option.hidden = false;
        return;
      }

      const label = option.getTextLabel().toLowerCase();
      const value = option.value.toLowerCase();
      const matches = label.includes(searchQuery) || value.includes(searchQuery);
      option.hidden = !matches;
    });

    // Update opt-group visibility based on whether any child options are visible
    this.getAllOptGroups().forEach(group => group.updateVisibility());
    this.updateOptGroupSeparators();

    // Show empty state when no non-selected options match (selected-but-hidden items are value anchors, not results)
    this._noResultsVisible = allOptions.filter(o => !o.selected).every(option => option.hidden);

    // Reset current option if it's now hidden
    if (this.currentOption && this.currentOption.hidden) {
      const firstVisible = allOptions.find(o => !o.hidden && !o.disabled);
      if (firstVisible) {
        this.setCurrentOption(firstVisible);
      }
    }
  }

  /**
   * Nothing for the user to pick: either the option list is empty or every option is filtered out.
   * The search paths track this themselves, so this covers opening a dropdown with no query.
   */
  private updateEmptyState() {
    const options = this.getAllOptions();
    this._noResultsVisible = options.length === 0 || options.every(option => option.hidden);
  }

  private get emptyStateText(): string {
    return this._searchQuery ? 'No matching options' : 'No options available';
  }

  /** Clears the search query and shows all options */
  private clearSearch() {
    this._searchQuery = '';
    this._searchDisplayValue = '';
    this._noResultsVisible = false;
    this._addOptionActive = false;

    this._cancelRemoteSearch();

    const allOptions = this.getAllOptions();
    allOptions.forEach(option => {
      option.hidden = false;
    });
    // Also unhide any opt-groups that were hidden during filtering
    this.getAllOptGroups().forEach(group => {
      group.hidden = false;
    });
    this.updateOptGroupSeparators();

    if (this._isRemoteSearch) this._restoreBaseRemoteOptions();
  }

  /** Cancels a pending or in-flight remote search, so a stale response can't overwrite newer results. */
  private _cancelRemoteSearch() {
    if (this._searchDebounceTimer !== null) {
      clearTimeout(this._searchDebounceTimer);
      this._searchDebounceTimer = null;
    }
    if (this._searchLoading) {
      this._fetchAbortController?.abort();
      this._fetchAbortController = null;
      this._searchLoading = false;
    }
  }

  // Runs after every visibility change so group separators reflect which groups are actually showing
  private updateOptGroupSeparators() {
    this.getAllOptGroups().forEach(group => group.updateSeparator());
  }

  /**
   * Commits the current typed text as a selected value when `free-text` is enabled. A selected `<zn-option>`
   * (value = label = trimmed text) is created in the light DOM so the value flows through the existing
   * tag/value/selection machinery and appears as a deselectable row in the listbox. Returns `true` when
   * something was committed, `false` when there was nothing to commit.
   */
  private commitFreeText(refocus = true): boolean {
    if (!this.freeText) return false;

    const text = (this.displayInput?.value ?? '').trim();
    if (!text) return false;

    this.valueHasChanged = true;

    // If the text matches an existing option (label or value, case-insensitive), select it instead of
    // creating a duplicate free-text option.
    const lower = text.toLowerCase();
    const existing = this.getAllOptions().find(
      o => o.value.toLowerCase() === lower || o.getTextLabel().toLowerCase() === lower
    );

    const option = existing ?? this._createFreeTextOption(text);

    if (this.multiple) {
      // Add to the existing selection and keep the dropdown open for more entry
      this.toggleOptionSelection(option, true);
    } else {
      this.setSelectedOptions(option);
    }

    this.clearSearch();

    this.updateComplete.then(() => {
      this.emit('zn-input');
      this.emit('zn-change');
    });

    // When committed via blur/close, the dropdown is already closing and focus has left — don't fight it.
    if (!refocus) {
      return true;
    }

    if (this.multiple) {
      // Clear the input so the user can type the next value
      this.displayInput.value = '';
      this.displayInput.focus({preventScroll: true});
    } else {
      this.hide().then();
      this.displayInput.focus({preventScroll: true});
    }

    return true;
  }

  /**
   * The trimmed pending text to offer as a free-text "Add" row, or `null` when no Add row should be shown
   * (free-text disabled, dropdown closed, input empty, or the text exactly matches an existing option).
   */
  private get _freeTextAddValue(): string | null {
    if (!this.freeText || !this.open) return null;

    const text = this._searchDisplayValue.trim();
    if (!text) return null;

    const lower = text.toLowerCase();
    const exact = this.getAllOptions().some(
      o => o.value.toLowerCase() === lower || o.getTextLabel().toLowerCase() === lower
    );

    return exact ? null : text;
  }

  /** Commits the typed value when the "Add" row is pressed, keeping focus on the input. */
  private handleAddOptionMouseDown(event: MouseEvent) {
    // Keep focus on the input but DON'T commit here. Committing on mousedown would clear the search and
    // collapse the listbox, so the following mouseup would land on (and select) whichever option shifted
    // under the cursor. Instead the commit happens on mouseup in handleOptionClick.
    event.preventDefault();
  }

  /**
   * In free-text mode, creates a hidden `<zn-option>` for any value that has no matching option, so values
   * set via the `value`/`defaultValue` attribute (e.g. previously-saved custom entries) render as tags or
   * the display value on load. No-op when free-text is disabled.
   */
  private _materialiseFreeTextValues(values: string[]) {
    if (!this.freeText) return;

    const existingValues = new Set(this.getAllOptions().map(o => o.value));
    values.forEach(value => {
      if (value === '' || existingValues.has(value)) return;
      this._createFreeTextOption(value);
      existingValues.add(value);
    });
  }

  /**
   * Creates a free-text-marked `<zn-option>` in the light DOM (value = label) and returns it. The option is
   * a normal, visible, selectable row so the user can deselect a custom value from the dropdown like any
   * other option; the `data-free-text` marker lets us drop it from the DOM once it's no longer selected.
   */
  private _createFreeTextOption(value: string): ZnOption {
    const option = document.createElement('zn-option') as ZnOption;
    option.value = value;
    option.textContent = value;
    option.setAttribute('data-free-text', '');
    this.appendChild(option);
    return option;
  }

  private handleOptionClick(event: MouseEvent) {
    const target = event.target as HTMLElement;

    // The free-text "Add" row lives in the listbox and commits on this same mouseup, so it can never
    // also trigger an option selection.
    if (target.closest('.select__add-option')) {
      this.commitFreeText();
      return;
    }

    const option = target.closest('zn-option');
    const oldValue = this.value;

    if (option && !option.disabled) {
      this.valueHasChanged = true;
      if (this.multiple) {
        if (this.maxOptions > 0 && this.selectedOptions.length >= this.maxOptions && !option.selected) {
          return;
        }
        this.toggleOptionSelection(option);
      } else {
        this.setSelectedOptions(option);
      }

      // Clear search after selection when in search/free-text mode
      if (this._isTypeable) {
        this.clearSearch();
        if (this.multiple) {
          // Keep the search input clear for further typing
          this.displayInput.value = '';
        }
      }

      // Set focus after updating so the value is announced by screen readers
      this.updateComplete.then(() => {
        if (this.multiple && this._isTypeable && this.open) {
          this.displayInput.value = '';
        }
        this.displayInput.focus({preventScroll: true});
      });

      if (this.value !== oldValue) {
        // Emit after updating
        this.updateComplete.then(() => {
          this.emit('zn-input');
          this.emit('zn-change');
        });
      }

      if (!this.multiple) {
        this.hide().then();
        this.displayInput.focus({preventScroll: true});
      }

      if (this.triggerSubmit) {
        this.formControlController.submit();
      }
    }
  }

  /* @internal - used by options to update labels */
  private handleDefaultSlotChange() {
    if (!customElements.get('zn-option')) {
      customElements.whenDefined('zn-option').then(() => this.handleDefaultSlotChange());
    }

    // A free-text placeholder made before its real option arrived would leave the value selected twice
    const realValues = new Set(this.getAllOptions().filter(o => !o.hasAttribute('data-free-text')).map(o => o.value));
    this.querySelectorAll<ZnOption>('[data-free-text]').forEach(option => {
      if (realValues.has(option.value)) option.remove();
    });

    const allOptions = this.getAllOptions();
    const val = this.valueHasChanged ? this.value : this.defaultValue;
    const value = Array.isArray(val) ? val : [val];
    const values: string[] = [];

    // Check for duplicate values in menu items
    allOptions.forEach(option => values.push(option.value));

    // In free-text mode, materialise any value with no matching option so it renders as a tag/value
    this._materialiseFreeTextValues(value);

    // Select only the options that match the new value (re-query in case options were materialised)
    this.setSelectedOptions(this.getAllOptions().filter(el => value.includes(el.value)));

    this.updateOptGroupSeparators();

    // of check if an option has selected attribute set initially
    if (!this.valueHasChanged) {
      const initiallySelectedOptions = allOptions.filter(el => el.hasAttribute('selected'));
      if (initiallySelectedOptions.length) {
        if (this.multiple) {
          this.setSelectedOptions(initiallySelectedOptions);
        } else {
          this.setSelectedOptions(initiallySelectedOptions[0]);
        }

        if (!this.defaultValue || this.defaultValue.length === 0) {
          this.defaultValue = this.value;
        }
      }
    }

    // Auto-select the first option if selectFirst is enabled and no value is set
    if (this.selectFirst && this.selectedOptions.length === 0 && allOptions.length > 0) {
      this.setSelectedOptions(allOptions[0]);
      this.valueHasChanged = true;
      this.emit('zn-input');
      this.emit('zn-change');
    }

    if (this.open) {
      this.updateEmptyState();
    }
  }

  private handleTagRemoveKeyDown(event: KeyboardEvent, option: ZnOption) {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();

    const removeButtons = () => [...this.shadowRoot!.querySelectorAll<HTMLElement>('.select__tags zn-icon[slot="action"]')];
    const index = removeButtons().indexOf(event.currentTarget as HTMLElement);
    this.handleTagRemove(event, option);
    this.updateComplete.then(() => (removeButtons()[index] ?? this.displayInput).focus());
  }

  private handleTagRemove(event: Event, option: ZnOption) {
    event.stopPropagation();
    event.stopImmediatePropagation();

    if (!this.disabled) {
      this.valueHasChanged = true;

      // Deselecting drops the backing element for free-text values via selectionChanged's cleanup.
      this.toggleOptionSelection(option, false);

      // Emit after updating
      this.updateComplete.then(() => {
        this.emit('zn-input');
        this.emit('zn-change');

        if (this.triggerSubmit) {
          this.formControlController.submit();
        }
      });
    }
  }

  // Gets an array of all <zn-option> elements (both fetched in shadow DOM and slotted in light DOM)
  private getAllOptions() {
    const shadowOptions = this.shadowRoot
      ? [...this.shadowRoot.querySelectorAll<ZnOption>('.select__listbox zn-option')]
      : [];
    const slottedOptions = [...this.querySelectorAll<ZnOption>('zn-option')];
    return [...shadowOptions, ...slottedOptions];
  }

  // Gets an array of all <zn-opt-group> elements (both in shadow DOM and slotted in light DOM)
  private getAllOptGroups() {
    const shadowGroups = this.shadowRoot
      ? [...this.shadowRoot.querySelectorAll<ZnOptGroup>('.select__listbox zn-opt-group')]
      : [];
    const slottedGroups = [...this.querySelectorAll<ZnOptGroup>('zn-opt-group')];
    return [...shadowGroups, ...slottedGroups];
  }

  // Gets an array of visible (not hidden) <zn-option> elements, used by keyboard navigation when search is active
  private getVisibleOptions() {
    return this.getAllOptions().filter(option => !option.hidden);
  }

  // Gets the first <zn-option> element
  public getFirstOption() {
    return this.querySelector<ZnOption>('zn-option');
  }

  // Sets the current option, which is the option the user is currently interacting with (e.g. via keyboard). Only one
  // option may be "current" at a time.
  private setCurrentOption(option: ZnOption | null) {
    const allOptions = this.getAllOptions();

    // Clear selection
    allOptions.forEach((el: ZnOption) => {
      el.current = false;
      el.tabIndex = -1;
    });

    // Select the target option
    if (option) {
      this.currentOption = option;
      option.current = true;
      option.tabIndex = 0;
      // When search is active and the display input has focus, don't steal focus to the option.
      // The user is typing in the search input and we only want to visually highlight the current option.
      if (!(this._isTypeable && this.open && this.shadowRoot?.activeElement === this.displayInput)) {
        option.focus();
      }
    }
  }

  // Sets the selected option(s)
  private setSelectedOptions(option: ZnOption | ZnOption[]) {
    const allOptions = this.getAllOptions();
    const newSelectedOptions = Array.isArray(option) ? option : [option];

    // Clear existing selection
    allOptions.forEach(el => (el.selected = false));

    // Set the new selection
    if (newSelectedOptions.length) {
      newSelectedOptions.forEach(el => (el.selected = true));
    }

    // Update selection, value, and display label
    this.selectionChanged();
  }

  // Toggles an option's selected state
  private toggleOptionSelection(option: ZnOption, force?: boolean) {
    if (force === true || force === false) {
      option.selected = force;
    } else {
      option.selected = !option.selected;
    }

    this.selectionChanged();
  }

  // This method must be called whenever the selection changes. It will update the selected options cache, the current
  // value, and the display value
  private selectionChanged() {
    // Update selected options cache
    this.selectedOptions = this.getAllOptions().filter(el => el.selected);

    // Free-text options exist only to anchor a selected value. Drop any that are no longer selected — e.g.
    // when a single-select value is replaced or the selection is cleared, the previous custom entry should
    // disappear entirely rather than linger as an orphaned option.
    this.querySelectorAll<ZnOption>('[data-free-text]').forEach(option => {
      if (!option.selected) option.remove();
    });

    // In remote-search mode, track selected items so they persist across search result changes
    if (this._isRemoteSearch) {
      this._selectedRemoteItems = this.selectedOptions.map(el => ({
        key: el.value,
        value: el.getTextLabel()
      }));
    }

    // Keep a reference to the previous `valueHasChanged`. Changes made here don't count has changing the value.
    const cachedValueHasChanged: boolean = this.valueHasChanged;

    // Update the value and display label
    if (this.multiple) {
      this.getAllOptions().filter(el => !el.multiple).forEach(el => {
        el.multiple = true;
      });

      this.value = this.selectedOptions.map(el => el.value);

      if (this.value.length === 0) {
        // When no items are selected, keep the value empty so the placeholder shows
        this.displayLabel = '';
      } else {
        this.displayLabel = this.localize.term('numOptionsSelected', this.selectedOptions.length);
      }
    } else {
      this.getAllOptions().filter(el => el.multiple).forEach(el => {
        el.multiple = false;
      });
      const selectedOption = this.selectedOptions[0];
      this.value = selectedOption?.value ?? '';
      this.displayLabel = selectedOption?.getTextLabel() ?? '';
    }

    this.valueHasChanged = cachedValueHasChanged;

    // Update validity
    this.updateComplete.then(() => {
      this.formControlController.updateValidity();
    });
  }

  protected get tags() {
    const limit = Math.min(
      this.maxOptionsVisible > 0 ? this.maxOptionsVisible : Infinity,
      this.open ? Infinity : this._fittingTags
    );
    return this.selectedOptions.map((option, index) => {
      if (index < limit) {
        const tag = this.getTag(option, index);
        return html`
          <div @zn-remove=${(e: ZnRemoveEvent) => this.handleTagRemove(e, option)}>
            ${typeof tag === 'string' ? unsafeHTML(tag) : tag}
          </div>`;
      } else if (index === limit) {
        // Hit tag limit
        return html`
          <zn-chip>+${this.selectedOptions.length - index}</zn-chip>`;
      }
      return html``;
    });
  }

  /**
   * Renders hidden <zn-option> elements for items that are currently selected but not present in
   * the latest `_fetchedOptions` (e.g. because a remote search narrowed the results). This keeps
   * them in the DOM so `handleDefaultSlotChange` can find and re-select them.
   */
  private _renderSelectedRemoteItems() {
    if (!this._isRemoteSearch || this._selectedRemoteItems.length === 0) {
      return nothing;
    }

    // Build a set of keys present in the current fetched options
    const fetchedKeys = new Set<string>();
    for (const item of this._fetchedOptions) {
      if (item.group !== undefined) {
        for (const opt of item.options) fetchedKeys.add(opt.key);
      } else {
        fetchedKeys.add(item.key);
      }
    }

    // Render hidden options for selected items not in the fetched results
    return this._selectedRemoteItems
      .filter(item => !fetchedKeys.has(item.key))
      .map(item => html`
        <zn-option value=${item.key} hidden>${item.value}</zn-option>`);
  }

  private handleInvalid(event: Event) {
    this.formControlController.setValidity(false);
    this.formControlController.emitInvalidEvent(event);
  }

  protected updated(_changedProperties: PropertyValues) {
    super.updated(_changedProperties);
    this.updateOptGroupSeparators();
    if (['selectedOptions', 'open', 'maxOptionsVisible'].some(p => _changedProperties.has(p))) {
      this.fitTags();
    }
  }

  /** Shows every tag, then drops one at a time until the closed row no longer overflows. */
  private async fitTags() {
    const run = ++this._fitRun;
    await this.updateComplete;
    if (run !== this._fitRun || !this.multiple) return;

    this._fittingTags = Infinity;
    await this.updateComplete;
    const tags = this.tagsContainer;
    while (run === this._fitRun && !this.open && tags && tags.scrollWidth > tags.clientWidth) {
      const shown = Math.min(this._fittingTags, this.selectedOptions.length);
      if (shown <= 1) return;
      this._fittingTags = shown - 1;
      await this.updateComplete;
    }
  }

  protected firstUpdated(_changedProperties: PropertyValues) {
    super.firstUpdated(_changedProperties);

    if (this.distinct !== "") {
      // if we are linked to another zn-data-select remove the selected values from that select from this select
      const linkedSelect = document.querySelector<ZnSelect>(`zn-select[id="${this.distinct}"]`)!;
      if (linkedSelect) {
        linkedSelect.addEventListener('zn-change', () => {
          const linkedValues = Array.isArray(linkedSelect.value) ? linkedSelect.value : [linkedSelect.value];
          const options = this.getAllOptions().map(option => option as HTMLElement);
          options.forEach(option => {
            if (linkedValues.includes((option as ZnOption).value)) {
              option.style.display = 'none';
            } else {
              option.style.display = '';
            }
          });
        });

        // trigger the event once to initialize
        linkedSelect.dispatchEvent(new Event('zn-input'));
      }

    }

    this.conditionalController.setup();

    if (this.dataUri && !this.searchOnly) {
      this.fetchOptions().then();
    }

    this.updateHasCheckboxPrefix();
    this.updateDependencies();
  }

  @watch('disabled', {waitUntilFirstUpdate: true})
  handleDisabledChange() {
    if (this.disabled) {
      // Close the listbox and abort any in-progress fetch
      this.open = false;
      this.handleOpenChange().then();
      this._fetchAbortController?.abort();
      this._fetchAbortController = null;
      this._fetchLoading = false;
      this._fetchError = '';
    } else if (this.dataUri && !this.searchOnly) {
      // Fetch options when enabled
      this.fetchOptions().then();
    }
  }

  @watch(['dataUri', 'contextData'], {waitUntilFirstUpdate: true})
  handleSrcChange() {
    if (this.dataUri && !this.searchOnly) {
      this.fetchOptions().then();
    } else {
      this._fetchedOptions = [];
      this._fetchLoading = false;
      this._fetchError = '';
      this.handleDefaultSlotChange();
    }
  }

  private _handleFetchError(message: string) {
    this._fetchError = message;
    this._fetchLoading = false;
    this._fetchAbortController = null;
    this.emit('zn-error', {detail: {status: 400}});
  }

  /** Builds the localStorage cache key for a given search query */
  private _buildCacheKey(searchQuery?: string): string {
    const base = this.cacheKey || this.dataUri;
    return searchQuery ? `zn-select-search:${base}:${searchQuery}` : `zn-select-search:${base}`;
  }

  /** Reads cached results from localStorage */
  private _readCache(searchQuery?: string): typeof this._fetchedOptions | null {
    if (!this.cacheKey) return null;
    try {
      const raw = localStorage.getItem(this._buildCacheKey(searchQuery));
      if (raw) return JSON.parse(raw) as typeof this._fetchedOptions;
    } catch {
      // Ignore corrupt cache
    }
    return null;
  }

  /** Writes results to localStorage cache */
  private _writeCache(searchQuery: string | undefined, data: typeof this._fetchedOptions) {
    if (!this.cacheKey) return;
    try {
      localStorage.setItem(this._buildCacheKey(searchQuery), JSON.stringify(data));
    } catch {
      // Storage full or unavailable — silently ignore
    }
  }

  /**
   * Parses raw JSON data into the internal fetched-options format.
   * Applies `maxResults` limiting to flat option arrays.
   */
  private _parseOptions(data: unknown): typeof this._fetchedOptions | null {
    interface FetchedOption { key: string; value: string; group?: undefined }
    interface FetchedGroup { group: string; options: { key: string; value: string }[] }
    let options: (FetchedOption | FetchedGroup)[];

    if (Array.isArray(data)) {
      const isGrouped = data.length > 0 && data.some(
        (item: unknown) => item && typeof item === 'object' && 'group' in (item as Record<string, unknown>)
      );

      if (isGrouped) {
        options = (data as Record<string, unknown>[]).map(item => {
          if ('group' in item && Array.isArray(item.options)) {
            return {
              group: String(item.group),
              options: item.options as { key: string; value: string }[]
            } as FetchedGroup;
          }
          return item as unknown as FetchedOption;
        });
      } else {
        options = data as FetchedOption[];
      }
    } else if (data && typeof data === 'object') {
      options = Object.entries(data as Record<string, unknown>).map(([key, value]) => ({
        key,
        value: String(value)
      }));
    } else {
      return null;
    }

    // Apply max-results limit to flat (non-grouped) options
    if (this.maxResults > 0) {
      let count = 0;
      const limited: (FetchedOption | FetchedGroup)[] = [];
      for (const item of options) {
        if (count >= this.maxResults) break;
        if (item.group !== undefined) {
          const remaining = this.maxResults - count;
          const slicedOpts = item.options.slice(0, remaining);
          if (slicedOpts.length > 0) {
            limited.push({group: item.group, options: slicedOpts});
            count += slicedOpts.length;
          }
        } else {
          limited.push(item);
          count++;
        }
      }
      options = limited;
    }

    return options;
  }

  /** Fetches options from the URL specified by the `data-uri` property. Optionally appends a search query. */
  async fetchOptions(searchQuery?: string) {
    if (!this.dataUri || this.disabled) return;

    const isRemoteSearch = !!searchQuery;

    // Check cache first
    if (this.cacheKey) {
      const cached = this._readCache(searchQuery);
      if (cached) {
        this._fetchAbortController?.abort();
        this._fetchAbortController = null;
        this._fetchedOptions = cached;
        this._lastRemoteQuery = searchQuery ?? '';
        // Cached entries don't record whether they were truncated, so always refetch refinements
        this._lastRemoteExhaustive = false;
        if (!searchQuery) this._baseRemoteOptions = {options: cached, exhaustive: false};
        this._searchLoading = false;
        this._fetchLoading = false;
        this._totalResultCount = 0;
        this._noResultsVisible = cached.length === 0 && isRemoteSearch;
        this.emit('zn-load');
        this.updateComplete.then(() => this.handleDefaultSlotChange());
        return;
      }
    }

    this._fetchAbortController?.abort();
    this._fetchAbortController = new AbortController();

    if (isRemoteSearch) {
      this._searchLoading = true;
    } else {
      this._fetchLoading = true;
    }
    this._fetchError = '';

    try {
      // Build the URL — append search query as a parameter for remote search
      let url = this.dataUri;
      if (searchQuery) {
        const separator = url.includes('?') ? '&' : '?';
        url = `${url}${separator}${encodeURIComponent(this.searchParam)}=${encodeURIComponent(searchQuery)}`;
      }

      const response = await fetch(url, {
        signal: this._fetchAbortController.signal,
        credentials: 'same-origin',
        headers: {
          'x-kx-fetch-style': 'zn-select-options',
          'x-kx-context-data': this.contextData || ''
        },
      });

      if (!response.ok) {
        this._searchLoading = false;
        this._handleFetchError(response.statusText || `HTTP ${response.status}`);
        return;
      }

      const data: unknown = await response.json();

      // Count raw results before maxResults limiting to determine exhaustiveness
      const rawCount: number = Array.isArray(data)
        ? (data as unknown[]).reduce<number>((n, item) => {
          if (item && typeof item === 'object' && 'group' in (item as Record<string, unknown>)) {
            const group = item as Record<string, unknown>;
            return n + (Array.isArray(group.options) ? (group.options as unknown[]).length : 0);
          }
          return n + 1;
        }, 0)
        : (data && typeof data === 'object') ? Object.keys(data as object).length : 0;

      const options = this._parseOptions(data);

      if (!options) {
        this._searchLoading = false;
        this._handleFetchError('Expected JSON array or object of options');
        return;
      }

      this._fetchedOptions = options;
      this._fetchLoading = false;
      this._searchLoading = false;
      this._fetchAbortController = null;
      this._noResultsVisible = options.length === 0 && isRemoteSearch;

      // Track total vs displayed count for truncation indicator
      this._totalResultCount = this.maxResults > 0 && rawCount > this.maxResults ? rawCount : 0;

      // Track whether the server's result set was exhaustive (returned fewer than the limit).
      // If so, further refinements of this query can be filtered client-side.
      // For the initial load (no search query), this tells us if we already have all results.
      this._lastRemoteQuery = searchQuery ?? '';
      this._lastRemoteExhaustive = this.maxResults > 0 ? rawCount < this.maxResults : true;
      if (!searchQuery) this._baseRemoteOptions = {options, exhaustive: this._lastRemoteExhaustive};

      // Cache the results
      this._writeCache(searchQuery, options);

      this.emit('zn-load');

      this.updateComplete.then(() => {
        this.handleDefaultSlotChange();
      });
    } catch (error: unknown) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        return;
      }

      this._searchLoading = false;
      this._handleFetchError(error instanceof Error ? error.message : 'Failed to load options');
    }
  }

  attributeChangedCallback(name: string, oldVal: string | null, newVal: string | null) {
    super.attributeChangedCallback(name, oldVal, newVal);

    if (name === 'value') {
      const cachedValueHasChanged = this.valueHasChanged;
      this.value = this.defaultValue;

      // Set it back to false since this isn't an interaction.
      this.valueHasChanged = cachedValueHasChanged;
    }
  }

  @watch(['defaultValue', 'value'], {waitUntilFirstUpdate: true})
  handleValueChange() {
    if (!this.valueHasChanged) {
      const cachedValueHasChanged = this.valueHasChanged;
      this.value = this.defaultValue;

      // Set it back to false since this isn't an interaction
      this.valueHasChanged = cachedValueHasChanged;
    }
    const allOptions = this.getAllOptions();
    const value = Array.isArray(this.value) ? this.value : [this.value];

    // Select only the options that match the new value
    this.setSelectedOptions(allOptions.filter(el => value.includes(el.value)));
    this.updateDependencies();
  }

  @watch('open', {waitUntilFirstUpdate: true})
  async handleOpenChange() {
    if (this.open && !this.disabled) {
      // Reset the current option
      this.setCurrentOption(null);

      // When typeable, clear the display input to allow typing and show all options
      if (this._isTypeable) {
        this.clearSearch();
        this.displayInput.value = '';
        this.displayInput.readOnly = false;
      }

      this.updateEmptyState();

      // Show
      this.emit('zn-show');
      this.addOpenListeners();

      this.listbox.hidden = false;
      this.popup.active = true;

      // Select the appropriate option based on value after the listbox opens
      requestAnimationFrame(() => {
        this.setCurrentOption(this.currentOption);
      });

      // Focus the search input so the user can start typing immediately
      if (this._isTypeable) {
        requestAnimationFrame(() => {
          this.displayInput.focus({preventScroll: true});
        });
      }

      await this.popup.updateComplete;

      // Make sure the current option is scrolled into view (required for Safari)
      if (this.currentOption) {
        scrollIntoView(this.currentOption, this.listbox, 'vertical', 'auto');
      }

      this.emit('zn-after-show');
    } else {
      // Hide
      this.emit('zn-hide');
      this.removeOpenListeners();

      // When typeable, restore the display label and clear the search
      if (this._isTypeable) {
        // Commit any pending free-text before clearing it (blur/close-to-commit). Don't refocus —
        // the dropdown is closing because focus left the control.
        if (this.freeText && this._searchDisplayValue.trim()) {
          this.commitFreeText(false);
        }
        this.clearSearch();
        this.displayInput.readOnly = true;
        // In multiple mode, tags show the selection so keep the input empty
        this.displayInput.value = this.multiple ? '' : this.displayLabel;
      }

      this.listbox.hidden = true;
      this.popup.active = false;

      this.emit('zn-after-hide');
    }
  }

  /** Shows the listbox. */
  async show() {
    if (this.open || this.disabled) {
      this.open = false;
      return undefined;
    }

    this.open = true;
    return waitForEvent(this, 'zn-after-show');
  }

  /** Hides the listbox. */
  async hide() {
    if (!this.open || this.disabled) {
      this.open = false;
      return undefined;
    }

    this.open = false;
    return waitForEvent(this, 'zn-after-hide');
  }

  /** Checks for validity but does not show a validation message. Returns `true` when valid and `false` when invalid. */
  checkValidity() {
    return this.valueInput ? this.valueInput.checkValidity() : false;
  }

  /** Gets the associated form, if one exists. */
  getForm(): HTMLFormElement | null {
    return this.formControlController.getForm();
  }

  /** Checks for validity and shows the browser's validation message if the control is invalid. */
  reportValidity() {
    return this.valueInput ? this.valueInput.reportValidity() : false;
  }

  /** Sets a custom validation message. Pass an empty string to restore validity. */
  setCustomValidity(message: string) {
    this.valueInput.setCustomValidity(message);
    this.formControlController.updateValidity();
  }

  /** Sets focus on the control. */
  focus(options?: FocusOptions) {
    this.displayInput.focus(options);
  }

  /** Removes focus from the control. */
  blur() {
    this.displayInput.blur();
  }

  private updateDependencies() {
    const root = this.getRootNode() as Document | ShadowRoot;
    if (!root?.querySelectorAll) return;

    const dependentElements = root.querySelectorAll('[data-disable-on]');
    dependentElements.forEach(el => {
      const selector = el.getAttribute('data-disable-on');
      if (!selector) return;

      let trigger: Element | null = null;
      try {
        trigger = root.querySelector(selector);
      } catch (e) {
        // no-op
      }

      if (!trigger) {
        const idSelector = selector.startsWith('#') ? selector : `#${selector}`;
        try {
          trigger = root.querySelector(idSelector);
        } catch (e) {
          // no-op
        }
      }

      if (trigger === this) {
        this.updateDependencyState(el as HTMLInputElement);
      }
    });
  }

  private updateDependencyState(target: HTMLInputElement) {
    const disableValue = target.getAttribute('data-disable-value');
    if (disableValue !== null) {
      const valuesToCheck = disableValue.split(',').map(v => v.trim());
      let shouldDisable: boolean;

      if (Array.isArray(this.value)) {
        shouldDisable = this.value.some(v => valuesToCheck.includes(v));
      } else {
        shouldDisable = valuesToCheck.includes(String(this.value));
      }

      this.toggleDisabled(target, shouldDisable);
    }
  }

  private toggleDisabled(target: HTMLInputElement, disabled: boolean) {
    const reset = () => {
      if ('defaultChecked' in target && typeof target.defaultChecked === 'boolean') {
        target.checked = target.defaultChecked;
      } else if ('defaultValue' in target && typeof target.defaultValue !== 'undefined') {
        target.value = target.defaultValue;
      }
    }

    target.disabled = disabled;

    if (disabled) {
      reset();
    }
  }

  // A theme picks the chevron through --zn-select-expand-icon and its size through
  // --zn-select-expand-icon-size, as zn-icon sizes itself from its size attribute.
  // Read once per theme and mode: reading styles in render forces a style recalc each time.
  private _expandIcon?: {key: string; src: string; size: string};

  private expandIcon(): {src: string; size: string} {
    const key = `${themeSignal.get()}|${modeSignal.get()}`;
    if (this._expandIcon?.key !== key) {
      const style = getComputedStyle(this);
      const src = style.getPropertyValue('--zn-select-expand-icon').trim().replace(/^["']|["']$/g, '');
      this._expandIcon = {
        key,
        src: src || 'keyboard_arrow_down',
        size: String(parseInt(style.getPropertyValue('--zn-select-expand-icon-size')) || 24),
      };
    }
    return this._expandIcon;
  }

  render() {
    const hasLabelSlot = this.hasSlotController.test('label');
    const hasLabelTooltipSlot = this.hasSlotController.test('label-tooltip');
    const hasContextNoteSlot = this.hasSlotController.test('context-note');
    const hasHelpTextSlot = this.hasSlotController.test('help-text');
    const hasLabel = this.label ? true : hasLabelSlot;
    const hasLabelTooltip = this.labelTooltip ? true : hasLabelTooltipSlot;
    const hasContextNote = this.contextNote ? true : hasContextNoteSlot;
    const hasHelpText = this.helpText ? true : hasHelpTextSlot;
    const hasClearIcon = this.clearable && !this.disabled && this.value.length > 0;
    const isPlaceholderVisible = this.placeholder && this.value.length === 0;
    const isFetchDisabled = this._fetchLoading || !!this._fetchError;
    const isDisabled = this.disabled || isFetchDisabled;

    return html`
      <div
        part="form-control"
        class=${classMap({
          'form-control': true,
          'form-control--small': this.size === 'small',
          'form-control--medium': this.size === 'medium',
          'form-control--large': this.size === 'large',
          'form-control--has-label': hasLabel,
          'form-control--has-label-tooltip': hasLabelTooltip,
          'form-control--has-context-note': hasContextNote,
          'form-control--has-help-text': hasHelpText
        })}>
        <label
          id="label"
          part="form-control-label"
          class="form-control__label"
          aria-hidden=${hasLabel ? 'false' : 'true'}
          @click=${this.handleLabelClick}>
          <slot name="label">${this.label}</slot>
          ${hasLabelTooltip
            ? html`
              <zn-tooltip class="form-control--label-tooltip">
                <div slot="content">
                  <slot name="label-tooltip">${this.labelTooltip}</slot>
                </div>
                <zn-icon src="info@lu" size="16"></zn-icon>
              </zn-tooltip>`
            : ''}
          ${this.labelNote ? html`<span class="form-control__label-note">${this.labelNote}</span>` : ''}
        </label>
        ${hasContextNote
          ? html`
            <span class="form-control__label-context-note"><slot name="context-note">${this.contextNote}</slot></span>`
          : ''}

        <div part="form-control-input" class="form-control-input">
          <zn-popup
            class=${classMap({
              select: true,
              'select--standard': true,
              'select--pill': this.pill,
              'select--open': this.open,
              'select--disabled': isDisabled,
              'select--multiple': this.multiple,
              'select--focused': this.hasFocus,
              'select--placeholder-visible': isPlaceholderVisible,
              'select--top': this.placement === 'top',
              'select--bottom': this.placement === 'bottom',
              'select--small': this.size === 'small',
              'select--medium': this.size === 'medium',
              'select--large': this.size === 'large',
              'select--has-checkbox-prefix': this.checkboxPrefix,
              'select--search': this._isTypeable
            })}
            placement=${this.placement}
            strategy=${this.hoist ? 'fixed' : 'absolute'}
            flip
            flip-min-size="250"
            shift
            sync="width"
            auto-size="vertical"
            auto-size-padding="10">
            <div
              part="combobox"
              class="select__combobox"
              slot="anchor"
              @keydown=${this.handleComboboxKeyDown}
              @mousedown=${this.handleComboboxMouseDown}>
              <slot part="prefix"
                    name="prefix"
                    class="select__prefix"
                    @slotchange=${() => this.updateHasCheckboxPrefix()}></slot>

              <input
                part="display-input"
                class="select__display-input"
                type="text"
                placeholder=${this._fetchLoading ? 'Loading...' : this._fetchError ? this._fetchError : (this._isTypeable && this.open ? (this.multiple ? (this.selectedOptions.length ? '' : (this.placeholder || 'Search...')) : (this.displayLabel || this.placeholder || 'Search...')) : this.placeholder)}
                .disabled=${isDisabled}
                .value=${isFetchDisabled ? '' : (this._isTypeable && this.open) ? this._searchDisplayValue : (this._isTypeable && this.multiple) ? '' : this.displayLabel}
                autocomplete="off"
                spellcheck="false"
                autocapitalize="off"
                ?readonly=${!(this._isTypeable && this.open)}
                aria-controls="listbox"
                aria-expanded=${this.open ? 'true' : 'false'}
                aria-haspopup="listbox"
                aria-labelledby=${hasLabel ? 'label' : nothing}
                aria-label=${hasLabel ? nothing : this.getAttribute('aria-label') ?? nothing}
                aria-disabled=${isDisabled ? 'true' : 'false'}
                aria-describedby="help-text"
                aria-autocomplete=${this._isTypeable ? 'list' : 'none'}
                role="combobox"
                tabindex="0"
                @focus=${this.handleFocus}
                @blur=${this.handleBlur}
                @input=${this.handleSearchInput}
              />

              ${this.multiple ? html`
                <div part="tags" class="select__tags">${this.tags}</div>` : ''}

              <input
                class="select__value-input"
                type="text"
                disabled=${isDisabled || nothing}
                required=${this.required || nothing}
                value=${Array.isArray(this.value) ? this.value.join(', ') : this.value}
                tabindex="-1"
                aria-hidden="true"
                @focus=${() => this.focus()}
                @invalid=${this.handleInvalid}
              />

              <slot part="suffix" name="suffix" class="select__suffix"></slot>

              ${hasClearIcon
                ? html`
                  <button
                    part="clear-button"
                    class="select__clear"
                    type="button"
                    aria-label=${this.localize.term('clearEntry')}
                    @mousedown=${this.handleClearMouseDown}
                    @click=${this.handleClearClick}>
                    <slot name="clear-icon">
                      <zn-icon src="circle-x@lu" size="20"></zn-icon>
                    </slot>
                  </button>`
                : ''}

              ${this._fetchLoading
                ? html`
                  <zn-icon src="loader-circle@lu" class="select__expand-icon select__spinner"></zn-icon>`
                : this._fetchError
                  ? html`
                    <zn-icon src="circle-alert@lu" class="select__expand-icon select__fetch-error-icon"></zn-icon>`
                  : html`
                    <slot name="expand-icon" part="expand-icon" class="select__expand-icon">
                      <zn-icon src="${this.expandIcon().src}" size="${this.expandIcon().size}"></zn-icon>
                    </slot>`
              }
            </div>

            <div
              id="listbox"
              role="listbox"
              aria-expanded=${this.open ? 'true' : 'false'}
              aria-multiselectable=${this.multiple ? 'true' : 'false'}
              aria-labelledby=${hasLabel ? 'label' : nothing}
              aria-label=${hasLabel ? nothing : this.getAttribute('aria-label') ?? nothing}
              part="listbox"
              class="select__listbox"
              tabindex="-1"
              @mouseup=${this.handleOptionClick}
              @slotchange=${this.handleDefaultSlotChange}>
              ${this._freeTextAddValue !== null
                ? html`
                  <div
                    part="add-option"
                    class=${classMap({
                      'select__add-option': true,
                      'select__add-option--current': this._addOptionActive
                    })}
                    role="option"
                    aria-selected=${this._addOptionActive ? 'true' : 'false'}
                    @mousedown=${this.handleAddOptionMouseDown}>
                    Add "${this._freeTextAddValue}"
                  </div>`
                : nothing}
              <slot></slot>
              ${this._renderSelectedRemoteItems()}
              ${this._fetchedOptions.map(item =>
                item.group !== undefined
                  ? html`
                    <zn-opt-group label=${item.group}>
                      ${item.options.map(
                        option => html`
                          <zn-option value=${option.key}>${option.value}</zn-option>`
                      )}
                    </zn-opt-group>`
                  : html`
                    <zn-option value=${item.key}>${item.value}</zn-option>`
              )}
              ${this._totalResultCount > 0
                ? html`
                  <div part="max-results-indicator" class="select__max-results-indicator">
                    Showing ${this.maxResults} of ${this._totalResultCount} results — refine your search for more
                  </div>`
                : nothing
              }
              ${this._searchLoading
                ? html`
                  <div part="search-loading" class="select__search-loading">
                    <zn-icon src="loader-circle@lu" class="select__spinner"></zn-icon>
                    Searching...
                  </div>`
                : this.searchOnly && this._fetchedOptions.length === 0 && !this._searchQuery
                  ? html`
                    <div part="empty-state" class="select__empty-state">
                      Type to search...
                    </div>`
                  : html`
                    <div part="empty-state" class="select__empty-state"
                         ?hidden=${!this._noResultsVisible || this._freeTextAddValue !== null}>
                      ${this.emptyStateText}
                    </div>`
              }
            </div>
          </zn-popup>
        </div>


        <div
          part="form-control-help-text"
          id="help-text"
          class="form-control__help-text"
          aria-hidden=${hasHelpText ? 'false' : 'true'}>
          <slot name="help-text">${this.helpText}</slot>
        </div>
      </div>
    `;
  }
}
