// Keep in sync with --zn-ease-* in scss/themes/_light.scss; WAAPI easing can't read var().
export const EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)';
export const EASE_IN_OUT = 'cubic-bezier(0.77, 0, 0.175, 1)';
export const EASE_DRAWER = 'cubic-bezier(0.32, 0.72, 0, 1)';

/**
 * Animates an element using keyframes. Returns a promise that resolves after the animation completes or gets canceled.
 */
export function animateTo(el: Element, keyframes: Keyframe[], options?: KeyframeAnimationOptions) {
  return new Promise(resolve => {
    if (options?.duration === Infinity) {
      throw new Error('Promise-based animations must be finite.');
    }

    let animation: Animation;
    if (prefersReducedMotion()) {
      const fade = reduceKeyframes(keyframes);
      const fades = fade.some(keyframe => 'opacity' in keyframe);
      animation = el.animate(fade, {...options, duration: fades ? Math.min(Number(options?.duration ?? 0), 150) : 0});
    } else {
      animation = el.animate(keyframes, options);
    }

    animation.addEventListener('cancel', resolve, {once: true});
    animation.addEventListener('finish', resolve, {once: true});
  });
}

/** Keeps only the opacity of each keyframe: fades still aid comprehension under reduced motion, movement doesn't. */
function reduceKeyframes(keyframes: Keyframe[]): Keyframe[] {
  const kept = ['offset', 'easing', 'composite', 'opacity'];
  return keyframes.map(keyframe => Object.fromEntries(Object.entries(keyframe).filter(([key]) => kept.includes(key))));
}

/** Fades a list item out, then closes the space it held. It stays collapsed until the caller removes it. */
export function collapseOut(el: HTMLElement) {
  // A slotted item's gap comes from the slot's container, not its light DOM parent
  const list = el.assignedSlot?.parentElement ?? el.parentElement;
  const gap = list ? parseFloat(getComputedStyle(list).rowGap) || 0 : 0;
  // Takes the flex gap with it, or the list closes all but that and then jumps
  const margin = el.previousElementSibling ? 'marginTop' : 'marginBottom';
  el.style.overflow = 'clip';
  el.style.boxSizing = 'border-box';
  el.style.pointerEvents = 'none';
  return animateTo(el, [
    {opacity: 1, height: `${el.offsetHeight}px`},
    {opacity: 0, offset: 0.4},
    {opacity: 0, height: '0px', paddingBlock: '0px', borderBlockWidth: '0px', [margin]: `${-gap}px`},
  ], {duration: 240, easing: EASE_OUT, fill: 'forwards'});
}

/** Parses a CSS duration and returns the number of milliseconds. */
export function parseDuration(delay: number | string) {
  delay = delay.toString().toLowerCase();

  if (delay.indexOf('ms') > -1) {
    return parseFloat(delay);
  }

  if (delay.indexOf('s') > -1) {
    return parseFloat(delay) * 1000;
  }

  return parseFloat(delay);
}

/** Tells if the user has enabled the "reduced motion" setting in their browser or OS. */
export function prefersReducedMotion() {
  const query = window.matchMedia('(prefers-reduced-motion: reduce)');
  return query.matches;
}

/**
 * Stops all active animations on the target element. Returns a promise that resolves after all animations are canceled.
 */
export function stopAnimations(el: HTMLElement) {
  return Promise.all(
    el.getAnimations().map(animation => {
      return new Promise(resolve => {
        animation.cancel();
        requestAnimationFrame(resolve);
      });
    })
  );
}

/**
 * We can't animate `height: auto`, but we can calculate the height and shim keyframes by replacing it with the
 * element's scrollHeight before the animation.
 */
export function shimKeyframesHeightAuto(keyframes: Keyframe[], calculatedHeight: number) {
  return keyframes.map(keyframe => ({
    ...keyframe,
    height: keyframe.height === 'auto' ? `${calculatedHeight}px` : keyframe.height
  }));
}
