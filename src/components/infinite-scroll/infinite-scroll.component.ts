import {animateTo, EASE_OUT} from '../../internal/animate';
import {type CSSResultGroup, html, nothing, unsafeCSS} from 'lit';
import {property, query, state} from 'lit/decorators.js';
import {watch} from '../../internal/watch';
import ZincElement from '../../internal/zinc-element';
import ZnSkeleton from '../skeleton';

import styles from './infinite-scroll.scss';

/**
 * @summary Loads further pages of server-rendered content as the user scrolls to the end.
 * @documentation https://zinc.style/components/infinite-scroll
 * @status experimental
 * @since 2.0
 *
 * @dependency zn-skeleton
 *
 * @event zn-load - Emitted after a page has been appended.
 * @event zn-finish - Emitted when a page comes back empty, so there is nothing more to load.
 * @event zn-error - Emitted when a page request fails. Loading stops.
 *
 * @slot - The first page of content. Later pages are appended here.
 * @slot loader - Placeholder content shown at the end while a page loads. Defaults to a skeleton bar.
 * @slot empty - Content shown once loading has finished with nothing to show, such as a `zn-empty-state`.
 *
 * @csspart loader - The default skeleton bar shown while a page loads.
 */
export default class ZnInfiniteScroll extends ZincElement {
  static styles: CSSResultGroup = unsafeCSS(styles);
  static dependencies = {'zn-skeleton': ZnSkeleton};

  /**
   * The page URL, with `#page#` replaced by the page number to load. Changing it starts the list again: what was
   * loaded is cleared and the first page of the new URL loads.
   */
  @property() uri = '';

  /**
   * The last page already rendered. The next request is for `page + 1`. When it isn't set and the component starts
   * empty, the first request is for page 1.
   */
  @property({type: Number, reflect: true}) page = 1;

  /** Set once there is nothing more to load. */
  @property({type: Boolean, reflect: true}) finished = false;

  @state() private loading = false;

  @query('.sentinel') private sentinel: HTMLElement;

  private observer?: IntersectionObserver;
  private abort?: AbortController;
  private scroller: HTMLElement | null = null;
  // Read from the attribute on first connect, before the reflected default would put one there
  private pageGiven?: boolean;

  connectedCallback() {
    super.connectedCallback();
    this.pageGiven ??= this.hasAttribute('page');
    // rootMargin only grows the root, so a viewport root can't look ahead inside a scrolling container
    this.scroller = findScrollContainer(this);
    this.createObserver();
    this.updateComplete.then(() => this.watchSentinel());
  }

  private createObserver() {
    this.observer?.disconnect();
    this.observer = new IntersectionObserver(entries => {
      if (entries.some(e => e.isIntersecting)) this.loadNext();
    }, {root: this.scroller, rootMargin: '0px 0px 100% 0px'});
  }

  /** Clears what has loaded and loads from the first page again, such as after the list's filters change. */
  async reset() {
    this.abort?.abort();
    this.items().forEach(item => item.remove());
    this.page = 0;
    this.finished = false;
    this.loading = false;
    if (this.scroller) this.scroller.scrollTop = 0;
    this.createObserver();
    await this.updateComplete;
    this.watchSentinel();
  }

  @watch('uri', {waitUntilFirstUpdate: true})
  handleUriChange() {
    void this.reset();
  }

  private items() {
    return Array.from(this.children).filter(child => !child.slot);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.observer?.disconnect();
    this.abort?.abort();
  }

  // Re-observing reports the sentinel's current state, so a page too short to push it off-screen loads the next one.
  private watchSentinel() {
    if (!this.sentinel || !this.observer || this.finished) return;
    this.observer.unobserve(this.sentinel);
    this.observer.observe(this.sentinel);
  }

  private async loadNext() {
    if (this.loading || this.finished || !this.uri) return;
    // Checked here rather than on connect, when server-rendered children may not be parsed yet
    if (!this.pageGiven && this.page === 1 && this.items().length === 0) {
      this.page = 0;
    }
    this.loading = true;
    // A reset aborts this request and may start the next before this one unwinds, so only the current one touches state
    const request = new AbortController();
    this.abort = request;
    // Reaching the end mid-load would otherwise hand the wheel to the page
    const scroller = this.scroller;
    const overscroll = scroller?.style.overscrollBehaviorY ?? '';
    if (scroller) scroller.style.overscrollBehaviorY = 'contain';
    try {
      const response = await fetch(this.uri.replace('#page#', String(this.page + 1)), {
        credentials: 'same-origin',
        headers: {'x-kx-inline': 'inline'},
        signal: request.signal,
      });
      if (!response.ok) {
        this.stop();
        this.emit('zn-error', {detail: {status: response.status, message: response.statusText}});
        return;
      }
      const content = await response.text();
      if (request.signal.aborted) return;
      if (!content.trim()) {
        this.stop();
        this.emit('zn-finish');
        return;
      }
      const previousLast = this.lastElementChild;
      this.insertAdjacentHTML('beforeend', content);
      this.fadeIn(previousLast ? previousLast.nextElementSibling : this.firstElementChild);
      this.page++;
      this.emit('zn-load');
    } catch (err) {
      if ((err as Error).name === 'AbortError') return;
      this.stop();
      this.emit('zn-error', {detail: {message: (err as Error).message}});
      return;
    } finally {
      if (this.abort === request) this.loading = false;
      if (scroller) scroller.style.overscrollBehaviorY = overscroll;
    }
    await this.updateComplete;
    this.watchSentinel();
  }

  // Opacity only, so nothing shifts under the reader; WAAPI so the items' own transitions are left alone
  private fadeIn(from: Element | null) {
    for (let el = from; el; el = el.nextElementSibling) {
      if (el.slot) continue;
      animateTo(el, [{opacity: 0}, {opacity: 1}], {duration: 200, easing: EASE_OUT});
    }
  }

  private stop() {
    this.finished = true;
    this.observer?.disconnect();
  }

  protected willUpdate() {
    this.setAttribute('aria-busy', String(this.loading));
  }

  render() {
    return html`
      <slot></slot>
      ${this.finished && this.items().length === 0 ? html`<slot name="empty"></slot>` : nothing}
      <div class="sentinel" aria-hidden="true">
        ${this.loading
          ? html`<slot name="loader"><zn-skeleton part="loader" height="40px"></zn-skeleton></slot>`
          : nothing}
      </div>
    `;
  }
}

function findScrollContainer(el: Element): HTMLElement | null {
  const parentOf = (node: Element): Element | null =>
    node.assignedSlot ?? node.parentElement ?? (node.getRootNode() instanceof ShadowRoot ? (node.getRootNode() as ShadowRoot).host : null);

  for (let node = parentOf(el); node && node !== document.body && node !== document.documentElement; node = parentOf(node)) {
    const {overflowY} = getComputedStyle(node);
    if (overflowY === 'auto' || overflowY === 'scroll') return node as HTMLElement;
  }
  return null;
}
