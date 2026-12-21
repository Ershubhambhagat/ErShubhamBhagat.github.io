/**
 * js/core/motion.js - the scroll-reveal and entrance system (PART 1).
 *
 * One IntersectionObserver for the whole page. It marks sections and cards as
 * they enter the viewport; CSS (css/animations.css) does the actual animation,
 * so the system animates only transform and opacity and never touches layout.
 *
 * Progressive enhancement rules:
 *   - The .reveal class is ADDED by this module, never present in markup. With
 *     JavaScript unavailable nothing is ever hidden - the brief requires all
 *     essential text to be visible immediately without JS.
 *   - A revealed element is unobserved: reveals play once per page view, they
 *     do not replay when scrolling back up.
 *   - Cards revealed in the same batch get a small incremental transition delay
 *     (--reveal-delay), which reads as a stagger without animating each
 *     paragraph independently.
 *   - prefers-reduced-motion: no classes are added at all; the page renders
 *     fully visible and static.
 */

const REVEAL_SELECTORS = Object.freeze([
  "#main-content > section",
  "#main-content .card",
  "#main-content .section-head"
]);

/** Hero children that take part in the load-time entrance, in DOM order. */
const ENTRANCE_SELECTOR = "#profile .profile-hero__intro > *, #profile .profile-side";

/** Milliseconds between two cards revealed by the same intersection batch. */
const CARD_STAGGER_MS = 70;

/** Milliseconds between hero entrance steps. */
const ENTRANCE_STAGGER_MS = 110;

/**
 * @returns {boolean}
 */
function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/** @type {IntersectionObserver|null} */
let observer = null;

/** @type {(() => void)|null} */
let teardownPrevious = null;

/**
 * Adds the reveal/entrance classes and starts observing.
 *
 * Safe to call more than once: the previous teardown runs first, and elements
 * that already carry .reveal are left alone.
 *
 * @returns {void}
 */
export function initMotion() {
  if (typeof document === "undefined" || typeof window === "undefined") {
    return;
  }

  if (typeof teardownPrevious === "function") {
    teardownPrevious();
    teardownPrevious = null;
  }

  if (prefersReducedMotion() || typeof IntersectionObserver !== "function") {
    return;
  }

  const targets = new Set();

  for (const selector of REVEAL_SELECTORS) {
    document.querySelectorAll(selector).forEach((element) => {
      if (element instanceof HTMLElement) {
        targets.add(element);
      }
    });
  }

  // Hero entrance: the same .reveal mechanism, but with a controlled stagger
  // and no observer delay - the hero is above the fold on load.
  const heroParts = document.querySelectorAll(ENTRANCE_SELECTOR);
  heroParts.forEach((element, index) => {
    if (element instanceof HTMLElement) {
      element.style.setProperty("--reveal-delay", `${Math.min(index * ENTRANCE_STAGGER_MS, 900)}ms`);
      targets.add(element);
    }
  });

  targets.forEach((element) => {
    if (!element.classList.contains("reveal")) {
      element.classList.add("reveal");
    }
  });

  observer = new IntersectionObserver(
    (entries) => {
      let batchIndex = 0;

      for (const entry of entries) {
        if (!entry.isIntersecting || !(entry.target instanceof HTMLElement)) {
          continue;
        }

        // Only cards pick up the batch stagger; sections land immediately.
        if (entry.target.classList.contains("card")) {
          entry.target.style.setProperty(
            "--reveal-delay",
            `${Math.min(batchIndex * CARD_STAGGER_MS, 420)}ms`
          );
          batchIndex += 1;
        }

        entry.target.classList.add("is-revealed");
        observer?.unobserve(entry.target);
      }
    },
    { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
  );

  targets.forEach((element) => observer?.observe(element));

  teardownPrevious = () => {
    observer?.disconnect();
    observer = null;
  };
}
