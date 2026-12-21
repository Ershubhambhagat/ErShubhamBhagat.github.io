/**
 * Disclosure utilities — the single shared collapsible-content system.
 *
 * Every collapsible element on the site (sections, cards, timeline entries,
 * skill items) is built from this module, so behaviour, accessibility and the
 * animation stay identical everywhere and no section carries its own toggle
 * logic. The animation is the CSS grid `0fr -> 1fr` technique: it animates to
 * the content's natural height, works for any content size, and never uses a
 * fixed height. Styling lives in css/components/disclosure.css.
 *
 * Behaviour contract (docs/ui-redesign/COLLAPSIBLE_SECTIONS_AND_CARDS.md):
 * - `collapsible: true`  -> starts collapsed, heading toggles it.
 * - `collapsible: false` -> permanently expanded, no control rendered.
 * - omitted              -> permanently expanded, no control rendered (existing
 *                           behaviour is untouched).
 *
 * Accessibility: real <button> triggers, aria-expanded, aria-controls,
 * keyboard operation (native button semantics give Tab/Enter/Space), visible
 * focus outline, and `inert` + aria-hidden on collapsed content so links and
 * buttons inside a closed panel are neither focusable nor announced.
 */

let counter = 0;

/** Next unique id fragment for panels that have no natural id. */
function nextId(prefix) {
  counter += 1;
  return `${prefix}-disclosure-${counter}`;
}

/**
 * Inline chevron. A dedicated builder (instead of section-kit's createIcon)
 * keeps this module dependency-free so card.js / timeline-item.js can import
 * it without pulling section-kit.
 *
 * @returns {HTMLElement} Decorative span holding the chevron SVG.
 */
export function createChevron() {
  const chevron = document.createElement("span");
  chevron.className = "disclosure__chevron";
  chevron.setAttribute("aria-hidden", "true");
  chevron.innerHTML =
    '<svg viewBox="0 0 16 16" width="16" height="16" fill="none" ' +
    'stroke="currentColor" stroke-width="1.75" stroke-linecap="round" ' +
    'stroke-linejoin="round" focusable="false" aria-hidden="true">' +
    '<path d="M3.5 6l4.5 4.5L12.5 6" /></svg>';
  return chevron;
}

/**
 * Turns a trigger button and a panel into a working disclosure.
 *
 * @param {Object} options
 * @param {HTMLButtonElement} options.trigger The toggle button. The caller
 *   decides what goes inside it (heading, chevron) — this function only wires
 *   behaviour and state attributes.
 * @param {HTMLElement} options.panel The grid-animated wrapper
 *   (`.disclosure`); it receives the `is-collapsed` class and the id used by
 *   aria-controls.
 * @param {HTMLElement} options.inner The panel's direct child
 *   (`.disclosure__inner`); it receives aria-hidden and `inert`.
 * @param {boolean} [options.collapsed=true] Start state.
 * @param {string} [options.id] Panel id; generated when omitted.
 * @returns {{panelId: string, setExpanded: (expanded: boolean) => void,
 *   isExpanded: () => boolean}}
 */
export function wireDisclosure({
  trigger,
  panel,
  inner,
  collapsed = true,
  id
} = {}) {
  if (!(trigger instanceof HTMLButtonElement)) {
    throw new TypeError("wireDisclosure: trigger must be a <button>.");
  }
  if (!(panel instanceof HTMLElement) || !(inner instanceof HTMLElement)) {
    throw new TypeError("wireDisclosure: panel and inner must be elements.");
  }

  const panelId = typeof id === "string" && id ? id : nextId("panel");
  panel.id = panelId;
  trigger.setAttribute("aria-controls", panelId);

  const apply = (expanded) => {
    trigger.setAttribute("aria-expanded", String(expanded));
    panel.classList.toggle("is-collapsed", !expanded);
    inner.setAttribute("aria-hidden", String(!expanded));
    // Collapsed content must not trap Tab order or be announced; `inert`
    // blocks focus and pointer events on the hidden subtree. Ignored by older
    // browsers, where aria-hidden still covers assistive tech.
    if (expanded) {
      inner.removeAttribute("inert");
    } else {
      inner.setAttribute("inert", "");
    }
  };

  apply(!collapsed);

  trigger.addEventListener("click", () => {
    apply(trigger.getAttribute("aria-expanded") !== "true");
  });

  return {
    panelId,
    setExpanded: (expanded) => apply(expanded === true),
    isExpanded: () => trigger.getAttribute("aria-expanded") === "true"
  };
}

/**
 * Normalises a `collapsible` value from JSON data. Only the exact boolean
 * `true` activates collapsibility — strings like "true" never count (they are
 * rejected by the JSON Manager validator instead of silently coerced).
 *
 * @param {unknown} value
 * @returns {boolean}
 */
export function readCollapsible(value) {
  return value === true;
}
