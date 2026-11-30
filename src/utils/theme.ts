import { SITE } from '@/data/site';
import { tt } from '@/i18n';
import {
  buildCustomHctTheme,
  DEFAULT_CUSTOM_HUE,
  DEFAULT_CUSTOM_SEED,
  normalizeHue,
  seedHexFromHue,
  type CustomHctTheme,
} from '@/utils/hct';
import { getMotionEasing, prefersReducedMotion } from '@/utils/motion';
import { showSnackbar } from '@/utils/snackbar';

export type ThemeMode = 'light' | 'dark';

export interface ThemeTransitionOrigin {
  x: number;
  y: number;
}

export type ThemeOriginInput = Event | Element | ThemeTransitionOrigin | null | undefined;

type ViewTransitionHandle = {
  ready: Promise<void>;
  finished: Promise<void>;
  skipTransition?: () => void;
};

type StartViewTransitionDocument = Document & {
  startViewTransition?: (callback: () => void | Promise<void>) => ViewTransitionHandle;
};

let activeTransition: ViewTransitionHandle | null = null;
let transitionToken = 0;
let rippleRafId = 0;
let rippleStyleRule: CSSStyleRule | null = null;

const RIPPLE_DURATION_MS = 380;

function cancelRippleRaf(): void {
  if (rippleRafId) {
    cancelAnimationFrame(rippleRafId);
    rippleRafId = 0;
  }
}

function getRippleStyleRule(): CSSStyleRule | null {
  if (rippleStyleRule) return rippleStyleRule;
  if (typeof CSSStyleSheet === 'undefined' || !('adoptedStyleSheets' in document)) {
    return null;
  }
  try {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(
      "html[data-theme-transition='ripple']::view-transition-new(root) { clip-path: none; }"
    );
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
    rippleStyleRule = (sheet.cssRules[0] as CSSStyleRule | undefined) ?? null;
    return rippleStyleRule;
  } catch {
    return null;
  }
}

/** Evaluates Material 3 emphasized curve `cubic-bezier(0.2, 0, 0, 1)`. */
function evaluateEmphasizedEasing(t: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  // x(u) = ((a_x * u + b_x) * u + c_x) * u for x1 = 0.2, x2 = 0
  const cx = 0.6;
  const bx = -1.2;
  const ax = 1.6;
  let u = t;
  for (let i = 0; i < 5; i++) {
    const x = ((ax * u + bx) * u + cx) * u - t;
    const dx = (3 * ax * u + 2 * bx) * u + cx;
    if (Math.abs(dx) < 1e-6) break;
    u = Math.min(1, Math.max(0, u - x / dx));
  }
  // y(u) = 3(1-u)u^2 + u^3 = u^2 * (3 - 2u) for y1 = 0, y2 = 1
  return u * u * (3 - 2 * u);
}

function elementCenter(el: Element | null | undefined): ThemeTransitionOrigin | null {
  if (!el || typeof el.getBoundingClientRect !== 'function') return null;
  const rect = el.getBoundingClientRect();
  if (rect.width <= 0 && rect.height <= 0) return null;
  return {
    x: rect.left + rect.width / 2,
    y: rect.top + rect.height / 2,
  };
}

function resolveOrigin(source?: ThemeOriginInput): ThemeTransitionOrigin {
  if (source && typeof source === 'object' && 'x' in source && 'y' in source) {
    if (typeof source.x === 'number' && typeof source.y === 'number') {
      return { x: source.x, y: source.y };
    }
  }

  if (typeof MouseEvent !== 'undefined' && source instanceof MouseEvent) {
    if (source.clientX !== 0 || source.clientY !== 0) {
      return { x: source.clientX, y: source.clientY };
    }
  }

  if (typeof Event !== 'undefined' && source instanceof Event) {
    const targetCenter =
      elementCenter(source.currentTarget instanceof Element ? source.currentTarget : null) ??
      elementCenter(source.target instanceof Element ? source.target : null);
    if (targetCenter) return targetCenter;
  }

  if (source && typeof Element !== 'undefined' && source instanceof Element) {
    const elCenter = elementCenter(source);
    if (elCenter) return elCenter;
  }

  const modeBtnCenter = elementCenter(document.getElementById('m3-mode-toggle'));
  if (modeBtnCenter) return modeBtnCenter;

  return {
    x: Math.max(0, window.innerWidth - 40),
    y: 36,
  };
}

function runThemeRipple(
  apply: () => void,
  source?: ThemeOriginInput,
  onSettled?: () => void
): void {
  const doc = document as StartViewTransitionDocument;
  if (typeof doc.startViewTransition !== 'function' || prefersReducedMotion()) {
    apply();
    onSettled?.();
    return;
  }

  cancelRippleRaf();
  activeTransition?.skipTransition?.();
  const token = ++transitionToken;
  const root = document.documentElement;
  const { x, y } = resolveOrigin(source);
  const cx = Math.round(x);
  const cy = Math.round(y);
  const endRadius = Math.ceil(
    Math.hypot(Math.max(cx, window.innerWidth - cx), Math.max(cy, window.innerHeight - cy))
  );
  const rule = getRippleStyleRule();

  if (rule) {
    rule.style.clipPath = `circle(0px at ${cx}px ${cy}px)`;
  }
  root.setAttribute('data-theme-transition', 'ripple');

  let transition: ViewTransitionHandle;
  try {
    transition = doc.startViewTransition(() => {
      apply();
    });
  } catch {
    if (token === transitionToken) {
      activeTransition = null;
      if (rule) rule.style.clipPath = 'none';
      root.removeAttribute('data-theme-transition');
    }
    apply();
    onSettled?.();
    return;
  }

  activeTransition = transition;

  transition.ready
    .then(() => {
      if (token !== transitionToken) return;

      if (!rule) {
        root.animate(
          {
            clipPath: [
              `circle(0px at ${cx}px ${cy}px)`,
              `circle(${endRadius}px at ${cx}px ${cy}px)`,
            ],
          },
          {
            duration: RIPPLE_DURATION_MS,
            easing: getMotionEasing('emphasized'),
            pseudoElement: '::view-transition-new(root)',
            fill: 'both',
          }
        );
        return;
      }

      const holdAnim = root.animate(
        { opacity: [1, 1] },
        {
          duration: 1200,
          pseudoElement: '::view-transition-old(root)',
        }
      );

      const startTime = performance.now();
      const tick = (now: number) => {
        if (token !== transitionToken) return;
        const t = Math.min(1, Math.max(0, (now - startTime) / RIPPLE_DURATION_MS));
        const eased = evaluateEmphasizedEasing(t);
        const radius = (endRadius * eased).toFixed(1);
        rule.style.clipPath = `circle(${radius}px at ${cx}px ${cy}px)`;

        if (t < 1) {
          rippleRafId = requestAnimationFrame(tick);
        } else {
          rippleRafId = requestAnimationFrame(() => {
            rippleRafId = 0;
            if (token !== transitionToken) return;
            try {
              holdAnim.finish();
            } catch {
              // ignore if transition already ended
            }
          });
        }
      };

      rippleRafId = requestAnimationFrame(tick);
    })
    .catch(() => {});

  transition.finished
    .catch(() => {})
    .finally(() => {
      if (token !== transitionToken) return;
      cancelRippleRaf();
      activeTransition = null;
      requestAnimationFrame(() => {
        if (token !== transitionToken) return;
        if (rule) rule.style.clipPath = 'none';
        root.removeAttribute('data-theme-transition');
        requestAnimationFrame(() => {
          if (token !== transitionToken) return;
          window.dispatchEvent(new CustomEvent('m3e:theme-transition-end'));
          onSettled?.();
        });
      });
    });
}

export function getTheme(): string {
  return document.documentElement.getAttribute('data-theme') || SITE.defaultTheme;
}

const CUSTOM_HUE_KEY = 'm3e-custom-hue';
const CUSTOM_SWATCH_KEY = 'm3e-custom-swatch-v4';
const CUSTOM_CSS_KEY = 'm3e-custom-theme-css-v4';

export interface CustomThemeOptions {
  ripple?: boolean;
  origin?: ThemeOriginInput;
  showFeedback?: boolean;
  onAfterApply?: () => void;
}

export function isCustomThemeActive(): boolean {
  return getTheme() === 'custom';
}

export function getCustomHue(): number {
  const raw =
    localStorage.getItem(CUSTOM_HUE_KEY) ??
    document.getElementById('m3e-custom-hct-theme')?.dataset.hue;
  if (raw !== null && raw !== undefined && raw !== '') {
    const parsed = Number(raw);
    if (Number.isFinite(parsed)) {
      return normalizeHue(parsed);
    }
  }
  return DEFAULT_CUSTOM_HUE;
}

export function getCustomSwatch(): string {
  const saved =
    localStorage.getItem(CUSTOM_SWATCH_KEY) ??
    document.getElementById('m3e-custom-hct-theme')?.dataset.swatch;
  return saved || DEFAULT_CUSTOM_SEED;
}

function writeCustomHctTheme(theme: CustomHctTheme, hue: number): void {
  let styleEl = document.getElementById('m3e-custom-hct-theme') as HTMLStyleElement | null;
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = 'm3e-custom-hct-theme';
    document.head.appendChild(styleEl);
  }
  styleEl.textContent = theme.cssText;
  styleEl.dataset.swatch = theme.swatchHex;
  styleEl.dataset.hue = String(hue);

  localStorage.setItem(CUSTOM_SWATCH_KEY, theme.swatchHex);
  localStorage.setItem(CUSTOM_CSS_KEY, theme.cssText);
  localStorage.setItem(CUSTOM_HUE_KEY, String(hue));
  document.documentElement.setAttribute('data-custom-hue', String(hue));
}

export function refreshCustomThemeFromHue(): void {
  if (!localStorage.getItem(CUSTOM_HUE_KEY) && !isCustomThemeActive()) return;
  const hue = getCustomHue();
  const nextSeed = seedHexFromHue(hue);
  const theme = buildCustomHctTheme(nextSeed, hue);
  const styleEl = document.getElementById('m3e-custom-hct-theme');
  if (
    styleEl?.textContent !== theme.cssText ||
    localStorage.getItem(CUSTOM_CSS_KEY) !== theme.cssText ||
    localStorage.getItem(CUSTOM_SWATCH_KEY) !== theme.swatchHex
  ) {
    writeCustomHctTheme(theme, hue);
  }
}

export function syncThemeColor(): void {
  const surface = getComputedStyle(document.documentElement)
    .getPropertyValue('--md-sys-color-surface')
    .trim();
  if (!surface) return;
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (meta) meta.content = surface;
}

export function setTheme(
  theme: string,
  origin?: ThemeOriginInput,
  onAfterApply?: () => void
): void {
  if (getTheme() === theme) {
    onAfterApply?.();
    return;
  }
  runThemeRipple(
    () => {
      document.documentElement.setAttribute('data-theme', theme);
      localStorage.setItem('m3e-theme', theme);
      onAfterApply?.();
    },
    origin,
    () => {
      syncThemeColor();
    }
  );
}

export function setCustomHue(
  hue: number,
  options: CustomThemeOptions = {}
): CustomHctTheme {
  const safeHue = normalizeHue(hue);
  const nextSeed = seedHexFromHue(safeHue);
  const theme = buildCustomHctTheme(nextSeed, safeHue);
  const { ripple = true, origin, showFeedback = false, onAfterApply } = options;

  if (!ripple) {
    writeCustomHctTheme(theme, safeHue);
    document.documentElement.setAttribute('data-theme', 'custom');
    localStorage.setItem('m3e-theme', 'custom');
    onAfterApply?.();
    syncThemeColor();
    return theme;
  }

  if (isCustomThemeActive() && getCustomHue() === safeHue) {
    onAfterApply?.();
    return theme;
  }

  runThemeRipple(
    () => {
      writeCustomHctTheme(theme, safeHue);
      document.documentElement.setAttribute('data-theme', 'custom');
      localStorage.setItem('m3e-theme', 'custom');
      onAfterApply?.();
    },
    origin,
    () => {
      syncThemeColor();
      if (showFeedback) {
        showSnackbar({ id: 'custom-theme', message: tt('snackbar.customThemeApplied') });
      }
    }
  );

  return theme;
}

export function getMode(): ThemeMode {
  return document.documentElement.getAttribute('data-mode') === 'dark' ? 'dark' : 'light';
}

export function setMode(
  dark: boolean,
  origin?: ThemeOriginInput,
  onSettled?: () => void
): void {
  const next: ThemeMode = dark ? 'dark' : 'light';
  if (getMode() === next) {
    onSettled?.();
    return;
  }
  runThemeRipple(
    () => {
      document.documentElement.setAttribute('data-mode', next);
      localStorage.setItem('m3e-mode', next);
    },
    origin,
    () => {
      syncThemeColor();
      onSettled?.();
    }
  );
}

export function setModeWithFeedback(dark: boolean, origin?: ThemeOriginInput): void {
  setMode(dark, origin, () => {
    showSnackbar({
      id: 'mode-toggle',
      message: dark ? tt('snackbar.modeDark') : tt('snackbar.modeLight'),
      action: {
        label: tt('snackbar.undo'),
        onClick: () => setMode(!dark, document.getElementById('m3-snackbar')),
      },
    });
  });
}

export function onThemeChange(callback: () => void, signal?: AbortSignal): void {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme', 'data-mode', 'data-custom-hue'],
  });
  signal?.addEventListener('abort', () => observer.disconnect(), { once: true });
}
