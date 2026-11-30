import {
  cubicBezier,
  Easings,
  MaterialShapes,
  Morph,
  morphToPath,
  roundedPolygonToPath,
  type MaterialShapeName,
} from 'material-shapes-ts';

export type ShapeAlias = 'clover' | 'scallop' | 'arch' | 'burst' | 'gem' | 'pill';
export type ExpressiveShapeInput = ShapeAlias | MaterialShapeName;

export const SHAPE_ALIAS_MAP: Record<ShapeAlias, MaterialShapeName> = {
  clover: 'Clover4Leaf',
  scallop: 'Cookie9Sided',
  arch: 'Arch',
  burst: 'SoftBurst',
  gem: 'Gem',
  pill: 'Pill',
};

export const COMPLEMENTARY_MORPH: Partial<Record<MaterialShapeName, MaterialShapeName>> = {
  Clover4Leaf: 'Cookie9Sided',
  Cookie9Sided: 'Flower',
  Arch: 'Puffy',
  SoftBurst: 'SoftBoom',
  Gem: 'Diamond',
  Pill: 'Oval',
  Heart: 'SoftBoom',
  Flower: 'Sunny',
};

export function resolveShapeName(shape: string): MaterialShapeName {
  return shape in SHAPE_ALIAS_MAP
    ? SHAPE_ALIAS_MAP[shape as ShapeAlias]
    : (shape as MaterialShapeName);
}

const morphCache = new Map<string, Morph>();

export function getCachedMorph(from: MaterialShapeName, to: MaterialShapeName): Morph {
  const key = `${from}->${to}`;
  let morph = morphCache.get(key);
  if (!morph) {
    morph = new Morph(MaterialShapes.byName(from), MaterialShapes.byName(to));
    morphCache.set(key, morph);
  }
  return morph;
}

interface MorphState {
  raf: number;
  progress: number;
}

const activeMorphs = new WeakMap<SVGPathElement, MorphState>();

/**
 * Smoothly morphs an SVG <path> between two Material shapes using material-shapes-ts.
 * Tracks live progress so rapid hover-in / hover-out reversals never jump.
 */
export function tweenShapeMorph(
  pathEl: SVGPathElement,
  fromName: ExpressiveShapeInput,
  toName: ExpressiveShapeInput,
  target: 0 | 1,
  duration = 420
): void {
  const from = resolveShapeName(fromName);
  const to = resolveShapeName(toName);
  if (from === to) return;

  const prev = activeMorphs.get(pathEl);
  if (prev?.raf) cancelAnimationFrame(prev.raf);

  const startProgress = prev?.progress ?? (target === 1 ? 0 : 1);
  const morph = getCachedMorph(from, to);

  if (
    duration <= 0 ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    pathEl.setAttribute('d', morphToPath(morph, target).toSvgPathData());
    activeMorphs.set(pathEl, { raf: 0, progress: target });
    return;
  }

  const startTime = performance.now();
  const state: MorphState = { raf: 0, progress: startProgress };
  activeMorphs.set(pathEl, state);

  const tick = (now: number) => {
    const t = Math.min(1, (now - startTime) / duration);
    const eased = Easings.emphasizedDecelerate(t);
    const current = startProgress + (target - startProgress) * eased;
    state.progress = current;
    pathEl.setAttribute('d', morphToPath(morph, current).toSvgPathData());

    if (t < 1) {
      state.raf = requestAnimationFrame(tick);
    } else {
      state.raf = 0;
      state.progress = target;
    }
  };

  state.raf = requestAnimationFrame(tick);
}

/**
 * Morphs from whatever shape `pathEl` is currently displaying (`dataset.currentShape`)
 * to a brand new target shape (used by interactive shape playgrounds).
 */
export function morphToShape(
  pathEl: SVGPathElement,
  nextShape: ExpressiveShapeInput,
  duration = 460
): void {
  const to = resolveShapeName(nextShape);
  const from = resolveShapeName(pathEl.dataset.currentShape || to);
  if (from === to) return;

  const prev = activeMorphs.get(pathEl);
  if (prev?.raf) cancelAnimationFrame(prev.raf);

  pathEl.dataset.currentShape = to;
  const morph = getCachedMorph(from, to);

  if (
    duration <= 0 ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    pathEl.setAttribute('d', morphToPath(morph, 1).toSvgPathData());
    activeMorphs.set(pathEl, { raf: 0, progress: 1 });
    return;
  }

  const startTime = performance.now();
  const state: MorphState = { raf: 0, progress: 0 };
  activeMorphs.set(pathEl, state);

  const tick = (now: number) => {
    const t = Math.min(1, (now - startTime) / duration);
    const eased = Easings.emphasized(t);
    state.progress = eased;
    pathEl.setAttribute('d', morphToPath(morph, eased).toSvgPathData());

    if (t < 1) {
      state.raf = requestAnimationFrame(tick);
    } else {
      state.raf = 0;
      state.progress = 1;
    }
  };

  state.raf = requestAnimationFrame(tick);
}

/**
 * Binds hover/focus-within morphing to elements with `[data-morph-target]`.
 * Expects an ancestor `[data-morph-trigger]` (or the shape element itself).
 */
export function initInteractiveMorphs(signal: AbortSignal): void {
  document.querySelectorAll<SVGPathElement>('path[data-morph-from][data-morph-to]').forEach((pathEl) => {
    const from = pathEl.dataset.morphFrom as ExpressiveShapeInput | undefined;
    const to = pathEl.dataset.morphTo as ExpressiveShapeInput | undefined;
    if (!from || !to || from === to) return;

    const trigger =
      pathEl.closest<HTMLElement>('[data-morph-trigger]') ??
      pathEl.closest<HTMLElement>('.m3e-shape');
    if (!trigger) return;

    trigger.addEventListener(
      'mouseenter',
      () => tweenShapeMorph(pathEl, from, to, 1, 420),
      { signal }
    );
    trigger.addEventListener(
      'mouseleave',
      () => tweenShapeMorph(pathEl, from, to, 0, 380),
      { signal }
    );
    trigger.addEventListener(
      'focusin',
      () => tweenShapeMorph(pathEl, from, to, 1, 420),
      { signal }
    );
    trigger.addEventListener(
      'focusout',
      () => tweenShapeMorph(pathEl, from, to, 0, 380),
      { signal }
    );
  });
}

export const DEFAULT_LOADER_SHAPES: readonly MaterialShapeName[] = [
  'SoftBurst',
  'Cookie9Sided',
  'Pentagon',
  'Pill',
  'Sunny',
  'Cookie4Sided',
  'Oval',
];

const LOADER_STEP_MS = 760;
const LOADER_MORPH_EASING = cubicBezier(0.38, 1.38, 0.22, 1);

function isLoaderVisible(el: HTMLElement): boolean {
  if (!el.isConnected || el.hidden || el.closest('[hidden]') !== null) {
    return false;
  }
  if (el.closest('.m3-route-status')) {
    return document.documentElement.hasAttribute('data-route-loading');
  }
  if (el.getClientRects().length === 0) {
    return false;
  }
  return window.getComputedStyle(el).visibility !== 'hidden';
}

const boundLoaders = new WeakSet<HTMLElement>();

/**
 * Starts a cyclic M3 Expressive polygon-morphing loop on a `[data-shape-loader]` element.
 * Automatically pauses when hidden or off-viewport and honors `prefers-reduced-motion`.
 */
export function bindShapeLoader(el: HTMLElement, signal: AbortSignal): void {
  if (boundLoaders.has(el)) return;
  const pathEl = el.querySelector<SVGPathElement>('[data-loader-path]');
  if (!pathEl) return;
  boundLoaders.add(el);

  const rawShapes = (el.dataset.loaderShapes || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .map(resolveShapeName);
  const shapes = rawShapes.length >= 2 ? rawShapes : [...DEFAULT_LOADER_SHAPES];

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    pathEl.setAttribute('d', roundedPolygonToPath(MaterialShapes.byName(shapes[0])).toSvgPathData());
    return;
  }

  const routeStatus = el.closest<HTMLElement>('.m3-route-status');
  const svgEl = el.querySelector<SVGSVGElement>('.m3-loader__svg');
  const stepMs = routeStatus ? 340 : LOADER_STEP_MS;
  let raf = 0;
  let stepIdx = 0;
  let stepStart = performance.now();
  let inViewport = true;

  const stop = () => {
    if (raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  };

  const tick = (now: number) => {
    if (signal.aborted || !inViewport || !isLoaderVisible(el)) {
      raf = 0;
      return;
    }
    const elapsed = now - stepStart;
    if (elapsed >= stepMs) {
      const stepsAdvanced = Math.floor(elapsed / stepMs);
      stepIdx = (stepIdx + stepsAdvanced) % shapes.length;
      stepStart += stepsAdvanced * stepMs;
    }
    const from = shapes[stepIdx];
    const to = shapes[(stepIdx + 1) % shapes.length];
    const progress = Math.min(1, Math.max(0, (now - stepStart) / stepMs));
    const eased = LOADER_MORPH_EASING(progress);
    const morph = getCachedMorph(from, to);
    pathEl.setAttribute('d', morphToPath(morph, eased).toSvgPathData());
    if (svgEl) {
      const angle = (stepIdx * 120 + eased * 90 + progress * 30) % 360;
      svgEl.style.transform = `rotate(${angle.toFixed(2)}deg)`;
    }
    raf = requestAnimationFrame(tick);
  };

  const syncPlayback = () => {
    if (signal.aborted || !inViewport || !isLoaderVisible(el)) {
      stop();
      return;
    }
    if (!raf) {
      if (routeStatus) {
        stepIdx = (stepIdx + 1) % shapes.length;
      }
      stepStart = performance.now();
      raf = requestAnimationFrame(tick);
    }
  };

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        inViewport = entries.some((entry) => entry.isIntersecting);
        syncPlayback();
      },
      { threshold: 0.05 }
    );
    io.observe(el);
    signal.addEventListener('abort', () => io.disconnect(), { once: true });
  }

  let rafSync = 0;
  const scheduleSync = () => {
    syncPlayback();
    if (rafSync) cancelAnimationFrame(rafSync);
    rafSync = requestAnimationFrame(() => {
      rafSync = 0;
      syncPlayback();
    });
  };

  const mo = new MutationObserver(scheduleSync);
  mo.observe(el, { attributes: true, attributeFilter: ['hidden', 'class', 'style'] });
  const hiddenAncestor = el.closest('[hidden]') ?? el.parentElement;
  if (hiddenAncestor && hiddenAncestor !== el) {
    mo.observe(hiddenAncestor, { attributes: true, attributeFilter: ['hidden'] });
  }
  if (routeStatus) {
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-route-loading'],
    });
    routeStatus.addEventListener('transitionstart', syncPlayback, { signal });
    routeStatus.addEventListener('transitionend', syncPlayback, { signal });
  }
  signal.addEventListener(
    'abort',
    () => {
      if (rafSync) cancelAnimationFrame(rafSync);
      stop();
      mo.disconnect();
      boundLoaders.delete(el);
    },
    { once: true }
  );

  syncPlayback();
}

export function initShapeLoaders(signal: AbortSignal): void {
  document.querySelectorAll<HTMLElement>('[data-shape-loader]').forEach((el) => {
    bindShapeLoader(el, signal);
  });
}

export function createShapeLoaderElement(
  options: {
    size?: number;
    tone?: 'primary' | 'secondary' | 'tertiary';
    contained?: boolean;
    shapes?: readonly ExpressiveShapeInput[];
    label?: string;
  } = {}
): HTMLSpanElement {
  const {
    size = 28,
    tone = 'primary',
    contained = false,
    shapes = DEFAULT_LOADER_SHAPES,
    label,
  } = options;

  const resolved = shapes.map((s) => resolveShapeName(s));
  const initialD = roundedPolygonToPath(MaterialShapes.byName(resolved[0])).toSvgPathData();

  const host = document.createElement('span');
  host.className = `m3-loader m3-loader--${tone}${contained ? ' m3-loader--contained' : ''}`;
  host.style.setProperty('--_loader-size', `${size}px`);
  host.setAttribute('data-shape-loader', '');
  host.setAttribute('data-loader-shapes', resolved.join(','));
  if (label) {
    host.setAttribute('role', 'status');
    host.setAttribute('aria-label', label);
  } else {
    host.setAttribute('aria-hidden', 'true');
  }

  const svgNs = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNs, 'svg');
  svg.setAttribute('viewBox', '0 0 1 1');
  svg.setAttribute('fill', 'currentColor');
  svg.setAttribute('class', 'm3-loader__svg');
  svg.setAttribute('aria-hidden', 'true');

  const path = document.createElementNS(svgNs, 'path');
  path.setAttribute('d', initialD);
  path.setAttribute('data-loader-path', '');

  svg.appendChild(path);
  host.appendChild(svg);
  return host;
}
