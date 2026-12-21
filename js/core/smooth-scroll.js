/**
 * js/core/smooth-scroll.js - the single smooth-scrolling system (PART 1).
 *
 * Owns exactly one Lenis instance and exactly one requestAnimationFrame loop.
 * Everything that needs a per-frame callback (currently nothing outside this
 * module registers, but the hook exists so no second loop ever appears) can
 * subscribe to the same loop instead of starting its own.
 *
 * Rules from the redesign brief, and how they are met:
 *   - No scroll-jacking: Lenis only smooths wheel input; native touch scrolling
 *     is left alone (smoothTouch stays off), and keyboard scrolling is never
 *     intercepted because Lenis does not touch key events.
 *   - Nested scrolling is preserved: the `prevent` callback exempts everything
 *     inside the feature mounts (#modal-root, #global-search-root,
 *     #theme-studio-root, #json-manager-root), iframes, and any element with
 *     [data-lenis-prevent]. Wheel events there reach the native scroller.
 *   - prefers-reduced-motion: no Lenis at all - the helpers fall through to
 *     native scrolling with the visitor's motion preference honoured.
 *   - Failure tolerance: the CDN module is imported dynamically; if that fails
 *     the site keeps scrolling natively and every helper still works.
 *
 * Anchor navigation goes through smoothScrollTo(), which js/core/navigation.js
 * calls for nav clicks, hash landings and back-to-top - one scroll system,
 * not Lenis fighting scrollIntoView().
 */

import { APP_CONFIG } from "../config.js";

/**
 * The active Lenis instance, or null when smooth scrolling is off (reduced
 * motion, feature disabled, CDN failure).
 * @type {object|null}
 */
let lenisInstance = null;

/**
 * The one animation-loop handle. Module-scoped so destroy() can cancel it and
 * a re-init cannot double-loop.
 * @type {number|null}
 */
let rafHandle = null;

/**
 * Per-frame subscribers. Kept tiny on purpose: a feature that needs a frame
 * hook should register here rather than start a competing loop.
 * @type {Set<(time: number) => void>}
 */
const frameSubscribers = new Set();

/**
 * True when the visitor asked the OS to calm the motion down.
 * @returns {boolean}
 */
function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/**
 * Elements whose own scrolling must never be smoothed.
 * @param {EventTarget|null} node
 * @returns {boolean}
 */
function isInNestedScroller(node) {
  if (!(node instanceof Element)) {
    return false;
  }

  return (
    node.closest(
      "#modal-root, #global-search-root, #theme-studio-root, #json-manager-root, iframe, [data-lenis-prevent]"
    ) !== null
  );
}

/**
 * Starts Lenis and the single rAF loop.
 *
 * @returns {Promise<boolean>} true when Lenis is live, false when native
 *   scrolling stays in charge (off, reduced motion, or load failure).
 */
export async function initSmoothScroll() {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return false;
  }

  if (!APP_CONFIG.features.smoothScroll || prefersReducedMotion()) {
    return false;
  }

  if (lenisInstance) {
    return true;
  }

  try {
    const { default: Lenis } = await import("lenis");

    lenisInstance = new Lenis({
      // PART 1 speed tune, final (owner: the glide itself feels slow). Lenis
      // deliberately lags behind the wheel; these values make it effectively
      // instant: ~0.1s settle, linear easing, 1.3x travel per notch. To turn
      // the library off completely, set APP_CONFIG.features.smoothScroll to
      // false in js/config.js - the page then scrolls natively at full OS
      // speed and every other behaviour stays identical.
      duration: 0.1,
      easing: (t) => t,
      wheelMultiplier: 1.3,
      smoothWheel: true,
      // Trackpads and touch devices keep their native feel.
      syncTouch: false,
      // Modals, search results, Theme Studio, JSON Manager and iframe previews
      // scroll themselves; see isInNestedScroller().
      prevent: (node) => isInNestedScroller(node)
    });

    const loop = (time) => {
      if (lenisInstance) {
        lenisInstance.raf(time);
      }
      frameSubscribers.forEach((subscriber) => subscriber(time));
      rafHandle = window.requestAnimationFrame(loop);
    };

    rafHandle = window.requestAnimationFrame(loop);
    return true;
  } catch (error) {
    // CDN unavailable or blocked: the site must still scroll normally.
    console.warn("[smooth-scroll] Lenis unavailable, using native scrolling:", error);
    lenisInstance = null;
    return false;
  }
}

/**
 * Scrolls to an element or back to the very top through the one scroll system.
 *
 * @param {Element|number} target - Element to land on, or 0 for the page top.
 * @param {{offset?: number, behavior?: "auto"|"smooth"}} [options]
 *   offset shifts the landing position (the sticky header height is what
 *   callers pass); behavior "auto" jumps without gliding (hash landings that
 *   must not animate).
 * @returns {void}
 */
export function smoothScrollTo(target, { offset = 0, behavior = "auto" } = {}) {
  if (lenisInstance) {
    // Lenis does not honour CSS scroll-margin, so element targets shift up by
    // the sticky header (plus the shared 16px breathing room the native path
    // gets from scroll-margin-block-start). Numeric targets (back-to-top) pass
    // through unchanged.
    let resolvedOffset = offset;

    if (target instanceof Element) {
      const rawHeader =
        typeof getComputedStyle === "function"
          ? getComputedStyle(document.documentElement).getPropertyValue("--header-height")
          : "";
      const headerHeight = Number.parseFloat(rawHeader);
      resolvedOffset -= (Number.isFinite(headerHeight) ? headerHeight : 0) + 16;
    }

    lenisInstance.scrollTo(target, {
      offset: resolvedOffset,
      // Lenis glide for real navigations; an instant jump where the old code
      // used behavior "auto" (deep-link landings).
      immediate: behavior !== "smooth"
    });
    return;
  }

  if (target === 0) {
    window.scrollTo({ top: 0, behavior });
  } else if (target instanceof Element) {
    target.scrollIntoView({ behavior, block: "start" });
  }
}

/**
 * Registers a per-frame callback on the single loop.
 *
 * @param {(time: number) => void} subscriber
 * @returns {() => void} unsubscribe.
 */
export function onAnimationFrame(subscriber) {
  frameSubscribers.add(subscriber);
  return () => frameSubscribers.delete(subscriber);
}

/**
 * True when Lenis is driving the page. Callers use this to pick a motion
 * behaviour without reaching into module state.
 * @returns {boolean}
 */
export function isSmoothScrollActive() {
  return lenisInstance !== null;
}

/**
 * Stops the loop and releases Lenis. Part of the teardown contract so a hot
 * re-import never leaves two loops running.
 * @returns {void}
 */
export function destroySmoothScroll() {
  if (rafHandle !== null && typeof window !== "undefined") {
    window.cancelAnimationFrame(rafHandle);
    rafHandle = null;
  }

  frameSubscribers.clear();

  if (lenisInstance) {
    try {
      lenisInstance.destroy();
    } catch (error) {
      console.warn("[smooth-scroll] Lenis destroy failed:", error);
    }
    lenisInstance = null;
  }
}
