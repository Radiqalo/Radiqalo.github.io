/**
 * Material 3 Expressive (M3E) Shadow DOM enhancements for @material/web components.
 *
 * @material/web 2.x implements M3 Baseline (static 9999px pills, linear/emphasized switch timing).
 * This patch appends lightweight CSSStyleSheets to element constructors (for future instances
 * across View Transitions) and existing shadowRoots so buttons, icon buttons, FABs, and switches
 * share M3E press shape morphing and spring physics.
 */

const BUTTON_TAGS = [
  'md-filled-button',
  'md-filled-tonal-button',
  'md-outlined-button',
  'md-text-button',
] as const;

const ICON_BUTTON_TAGS = [
  'md-icon-button',
  'md-filled-icon-button',
  'md-filled-tonal-icon-button',
  'md-outlined-icon-button',
] as const;

const BUTTON_PATCH_CSS = `
:host {
  transition:
    border-radius 240ms var(--md-sys-motion-spring-fast, cubic-bezier(0.2, 1.4, 0.4, 1)),
    transform 260ms var(--md-sys-motion-spring-spatial, cubic-bezier(0.34, 1.56, 0.64, 1));
}

.button,
.background,
.outline,
md-ripple {
  transition: border-radius 240ms var(--md-sys-motion-spring-fast, cubic-bezier(0.2, 1.4, 0.4, 1));
}

::slotted([slot='icon']) {
  transition: transform 240ms var(--md-sys-motion-spring-spatial, cubic-bezier(0.34, 1.56, 0.64, 1));
}

:host(:not([disabled], [soft-disabled])[trailing-icon]:hover) ::slotted([slot='icon']) {
  transform: translateX(2px);
}

:host(:not([disabled], [soft-disabled]):active) {
  --md-filled-button-container-shape: var(--md-sys-shape-corner-sm, 8px);
  --md-filled-tonal-button-container-shape: var(--md-sys-shape-corner-sm, 8px);
  --md-outlined-button-container-shape: var(--md-sys-shape-corner-sm, 8px);
  --md-text-button-container-shape: var(--md-sys-shape-corner-sm, 8px);
  --md-filled-button-pressed-container-shape: var(--md-sys-shape-corner-sm, 8px);
  --md-filled-tonal-button-pressed-container-shape: var(--md-sys-shape-corner-sm, 8px);
  --md-outlined-button-pressed-container-shape: var(--md-sys-shape-corner-sm, 8px);
  --md-text-button-pressed-container-shape: var(--md-sys-shape-corner-sm, 8px);
  border-radius: var(--md-sys-shape-corner-sm, 8px);
  transform: scale(0.96);
}

:host(:not([disabled], [soft-disabled]):active) .button,
:host(:not([disabled], [soft-disabled]):active) .background,
:host(:not([disabled], [soft-disabled]):active) .outline,
:host(:not([disabled], [soft-disabled]):active) md-ripple,
:host(:not([disabled], [soft-disabled])) .button:active {
  border-radius: var(--md-sys-shape-corner-sm, 8px);
}

@media (prefers-reduced-motion: reduce) {
  :host,
  .button,
  .background,
  .outline,
  md-ripple,
  ::slotted([slot='icon']) {
    transition: none !important;
    transform: none !important;
  }
}
`;

const ICON_BUTTON_PATCH_CSS = `
:host {
  --md-filled-icon-button-container-shape: var(--md-sys-shape-corner-pill-md, 20px);
  --md-filled-tonal-icon-button-container-shape: var(--md-sys-shape-corner-pill-md, 20px);
  --md-outlined-icon-button-container-shape: var(--md-sys-shape-corner-pill-md, 20px);
  transition:
    background-color 180ms ease,
    border-radius 220ms var(--md-sys-motion-spring-fast, cubic-bezier(0.2, 1.4, 0.4, 1)),
    transform 260ms var(--md-sys-motion-spring-spatial, cubic-bezier(0.34, 1.56, 0.64, 1));
}

.icon-button,
md-ripple {
  border-radius: var(--_state-layer-shape, var(--md-sys-shape-corner-pill-md, 20px));
  transition:
    border-radius 220ms var(--md-sys-motion-spring-fast, cubic-bezier(0.2, 1.4, 0.4, 1)),
    background-color 180ms ease,
    color 180ms ease;
}

.icon {
  transition: transform 260ms var(--md-sys-motion-spring-spatial, cubic-bezier(0.34, 1.56, 0.64, 1));
}

:host([selected]) {
  --md-icon-button-state-layer-shape: var(--md-sys-shape-corner-md, 12px);
  --md-filled-icon-button-container-shape: var(--md-sys-shape-corner-md, 12px);
  --md-filled-tonal-icon-button-container-shape: var(--md-sys-shape-corner-md, 12px);
  --md-outlined-icon-button-container-shape: var(--md-sys-shape-corner-md, 12px);
  border-radius: var(--md-sys-shape-corner-md, 12px);
}

:host([selected]) .icon-button,
:host([selected]) md-ripple {
  border-radius: var(--md-sys-shape-corner-md, 12px);
}

:host(:not([disabled], [soft-disabled], [aria-disabled='true']):active) {
  --md-icon-button-state-layer-shape: var(--md-sys-shape-corner-sm, 8px);
  --md-filled-icon-button-container-shape: var(--md-sys-shape-corner-sm, 8px);
  --md-filled-tonal-icon-button-container-shape: var(--md-sys-shape-corner-sm, 8px);
  --md-outlined-icon-button-container-shape: var(--md-sys-shape-corner-sm, 8px);
  border-radius: var(--md-sys-shape-corner-sm, 8px);
  transform: scale(0.92);
}

:host(:not([disabled], [soft-disabled], [aria-disabled='true']):active) .icon-button,
:host(:not([disabled], [soft-disabled], [aria-disabled='true']):active) md-ripple {
  border-radius: var(--md-sys-shape-corner-sm, 8px);
}

@media (prefers-reduced-motion: reduce) {
  :host,
  .icon-button,
  .icon,
  md-ripple {
    transition: none !important;
    transform: none !important;
  }
}
`;

const FAB_PATCH_CSS = `
.fab,
.ripple {
  transition:
    background-color 180ms ease,
    border-radius 240ms var(--md-sys-motion-spring-fast, cubic-bezier(0.2, 1.4, 0.4, 1)),
    box-shadow 220ms ease;
}

:host(:active) .fab,
:host(:active) .ripple {
  border-radius: var(--md-sys-shape-corner-md, 12px);
}

@media (prefers-reduced-motion: reduce) {
  .fab,
  .ripple {
    transition: none !important;
  }
}
`;

const SWITCH_PATCH_CSS = `
.switch {
  transition: transform 240ms var(--md-sys-motion-spring-spatial, cubic-bezier(0.34, 1.56, 0.64, 1));
}

:host(:not([disabled]):active) .switch {
  transform: scale(0.96);
}

.track::before {
  transition:
    opacity 180ms ease,
    background-color 220ms var(--md-sys-motion-emphasized, cubic-bezier(0.2, 0, 0, 1)),
    border-color 220ms var(--md-sys-motion-emphasized, cubic-bezier(0.2, 0, 0, 1));
}

.handle-container {
  transition: margin 340ms var(--md-sys-motion-spring-spatial, cubic-bezier(0.34, 1.56, 0.64, 1));
}

.handle {
  transition:
    height 240ms var(--md-sys-motion-spring-spatial, cubic-bezier(0.34, 1.56, 0.64, 1)),
    width 240ms var(--md-sys-motion-spring-spatial, cubic-bezier(0.34, 1.56, 0.64, 1)),
    border-radius 220ms var(--md-sys-motion-spring-fast, cubic-bezier(0.2, 1.4, 0.4, 1));
}

.handle::before {
  transition: background-color 220ms var(--md-sys-motion-emphasized, cubic-bezier(0.2, 0, 0, 1));
}

.selected:not(.disabled):active .handle,
.unselected:not(.disabled):active .handle {
  transition-timing-function: var(--md-sys-motion-spring-spatial, cubic-bezier(0.34, 1.56, 0.64, 1));
  transition-duration: 240ms;
}

.icon {
  transition:
    fill 180ms ease,
    color 180ms ease,
    opacity 180ms ease,
    transform 320ms var(--md-sys-motion-spring-spatial, cubic-bezier(0.34, 1.56, 0.64, 1));
}

.unselected .icon--on {
  transform: rotate(-55deg) scale(0.55);
}

.selected .icon--off {
  transform: rotate(55deg) scale(0.55);
}

.selected .icon--on,
.unselected .icon--off {
  transform: rotate(0deg) scale(1);
}

@media (prefers-reduced-motion: reduce) {
  .switch,
  .track::before,
  .handle-container,
  .handle,
  .handle::before,
  .icon {
    transition: none !important;
    transform: none !important;
  }
}
`;

const DIALOG_PATCH_CSS = `
.scrim {
  background-color: rgb(0 0 0 / 0.45);
  opacity: 1;
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
}

.container {
  border: 1px solid color-mix(in srgb, var(--md-sys-color-outline-variant) 45%, transparent);
  box-shadow: var(--md-sys-elevation-3);
}
`;

const FILTER_CHIP_PATCH_CSS = `
:host {
  transition:
    border-radius 220ms var(--md-sys-motion-spring-fast, cubic-bezier(0.2, 1.4, 0.4, 1)),
    transform 260ms var(--md-sys-motion-spring-spatial, cubic-bezier(0.34, 1.56, 0.64, 1));
}

.container,
.container::before,
.outline,
.container > md-ripple {
  border-start-start-radius: var(--_container-shape-start-start);
  border-start-end-radius: var(--_container-shape-start-end);
  border-end-end-radius: var(--_container-shape-end-end);
  border-end-start-radius: var(--_container-shape-end-start);
  transition:
    border-radius 220ms var(--md-sys-motion-spring-fast, cubic-bezier(0.2, 1.4, 0.4, 1)),
    background-color 180ms ease;
}

.primary.action {
  transition:
    padding-inline-start 260ms var(--md-sys-motion-spring-spatial, cubic-bezier(0.34, 1.56, 0.64, 1)),
    padding-inline-end 260ms var(--md-sys-motion-spring-spatial, cubic-bezier(0.34, 1.56, 0.64, 1));
}

@media (prefers-reduced-motion: reduce) {
  :host,
  .container,
  .container::before,
  .outline,
  md-ripple,
  .primary.action {
    transition: none !important;
    transform: none !important;
  }
}
`;

const sheetCache = new Map<string, CSSStyleSheet>();

function getSheet(key: string, cssText: string): CSSStyleSheet | null {
  if (typeof CSSStyleSheet === 'undefined') return null;
  let sheet = sheetCache.get(key);
  if (!sheet) {
    sheet = new CSSStyleSheet();
    sheet.replaceSync(cssText);
    sheetCache.set(key, sheet);
  }
  return sheet;
}

type LitCtor = CustomElementConstructor & {
  elementStyles?: CSSStyleSheet[];
};

function patchTag(tagName: string, key: string, cssText: string): void {
  const ctor = customElements.get(tagName) as LitCtor | undefined;
  if (!ctor) return;
  const sheet = getSheet(key, cssText);
  if (!sheet) return;

  if (Array.isArray(ctor.elementStyles) && !ctor.elementStyles.includes(sheet)) {
    ctor.elementStyles = [...ctor.elementStyles, sheet];
  }

  document.querySelectorAll(tagName).forEach((el) => {
    const root = el.shadowRoot;
    if (root && !root.adoptedStyleSheets.includes(sheet)) {
      root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
    }
  });
}

export function initM3eWebEnhancements(): void {
  for (const tag of BUTTON_TAGS) {
    patchTag(tag, 'button', BUTTON_PATCH_CSS);
  }
  for (const tag of ICON_BUTTON_TAGS) {
    patchTag(tag, 'icon-button', ICON_BUTTON_PATCH_CSS);
  }
  patchTag('md-fab', 'fab', FAB_PATCH_CSS);
  patchTag('md-switch', 'switch', SWITCH_PATCH_CSS);
  patchTag('md-dialog', 'dialog', DIALOG_PATCH_CSS);
  patchTag('md-filter-chip', 'filter-chip', FILTER_CHIP_PATCH_CSS);
}
