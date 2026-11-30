/**
 * Shared Material 3 Expressive motion utilities:
 * - Reads easing curves from CSS tokens (`tokens.css`) as a single source of truth
 * - Provides reduced-motion helper
 * - Provides a unified sub-stepped spring driver for continuous physics interactions
 */

export type MotionEasingToken =
  | 'spring-spatial'
  | 'spring-expressive'
  | 'spring-fast'
  | 'emphasized'
  | 'emphasized-decel'
  | 'emphasized-accel'
  | 'effects-default';

const FALLBACK_EASINGS: Record<MotionEasingToken, string> = {
  'spring-spatial': 'cubic-bezier(0.34, 1.56, 0.64, 1)',
  'spring-expressive': 'cubic-bezier(0.38, 1.21, 0.22, 1)',
  'spring-fast': 'cubic-bezier(0.2, 1.4, 0.4, 1)',
  emphasized: 'cubic-bezier(0.2, 0, 0, 1)',
  'emphasized-decel': 'cubic-bezier(0.05, 0.7, 0.1, 1)',
  'emphasized-accel': 'cubic-bezier(0.3, 0, 0.8, 0.15)',
  'effects-default': 'cubic-bezier(0.2, 0, 0, 1)',
};

/** Reads `--md-sys-motion-<token>` from `:root` computed styles, falling back cleanly. */
export function getMotionEasing(token: MotionEasingToken): string {
  if (typeof window === 'undefined') return FALLBACK_EASINGS[token];
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue(`--md-sys-motion-${token}`)
    .trim();
  return value || FALLBACK_EASINGS[token];
}

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export type SharedAxisDirection = 'forward' | 'backward';

type ViewTransitionHandle = {
  finished: Promise<void>;
  skipTransition?: () => void;
};

type ViewTransitionDocument = Document & {
  startViewTransition?: (callback: () => void | Promise<void>) => ViewTransitionHandle;
};

let activeSharedAxisTransition: ViewTransitionHandle | null = null;
let sharedAxisToken = 0;

/**
 * Runs an in-page DOM update inside a horizontal MD3 Shared Axis X root view transition.
 * Falls back to synchronous DOM update + optional animation callback when unavailable.
 */
export function runSharedAxisXTransition(
  direction: SharedAxisDirection,
  apply: () => void,
  onFallback?: () => void
): void {
  if (typeof document === 'undefined') {
    apply();
    return;
  }

  const doc = document as ViewTransitionDocument;
  const reduced = prefersReducedMotion();
  if (typeof doc.startViewTransition !== 'function' || reduced) {
    apply();
    if (!reduced) onFallback?.();
    return;
  }

  activeSharedAxisTransition?.skipTransition?.();
  const token = ++sharedAxisToken;
  const root = document.documentElement;
  const attrValue = direction === 'backward' ? 'axis-x-backward' : 'axis-x-forward';
  root.setAttribute('data-pagination-transition', attrValue);

  let transition: ViewTransitionHandle;
  try {
    transition = doc.startViewTransition(() => {
      apply();
    });
  } catch {
    if (token === sharedAxisToken && root.getAttribute('data-pagination-transition') === attrValue) {
      root.removeAttribute('data-pagination-transition');
    }
    apply();
    onFallback?.();
    return;
  }

  activeSharedAxisTransition = transition;
  transition.finished
    .catch(() => {})
    .finally(() => {
      if (token !== sharedAxisToken) return;
      activeSharedAxisTransition = null;
      if (root.getAttribute('data-pagination-transition') === attrValue) {
        root.removeAttribute('data-pagination-transition');
      }
    });
}

export interface SpringDriverOptions {
  stiffness?: number;
  damping?: number;
  restDelta?: number;
  restSpeed?: number;
  onUpdate: (value: number) => void;
  onRest?: () => void;
  signal?: AbortSignal;
}

export interface SpringDriver {
  start: (from: number, to: number, initialVelocity?: number) => void;
  stop: () => void;
}

/**
 * Sub-stepped semi-implicit Euler spring driver shared by carousels and
 * continuous scrub interactions so physics parameters and feel stay unified.
 */
export function createSpringDriver({
  stiffness = 240,
  damping = 30,
  restDelta = 0.001,
  restSpeed = 0.008,
  onUpdate,
  onRest,
  signal,
}: SpringDriverOptions): SpringDriver {
  let pos = 0;
  let target = 0;
  let vel = 0;
  let rafId = 0;
  let lastTime = 0;

  const stop = () => {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  };

  const step = (now: number) => {
    const dt = Math.min(0.032, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;

    // Two sub-steps keep semi-implicit Euler crisp and consistent across 60Hz/120Hz displays.
    const subDt = dt * 0.5;
    for (let s = 0; s < 2; s++) {
      const accel = stiffness * (target - pos) - damping * vel;
      vel += accel * subDt;
      pos += vel * subDt;
    }

    if (Math.abs(target - pos) < restDelta && Math.abs(vel) < restSpeed) {
      pos = target;
      vel = 0;
      rafId = 0;
      onUpdate(pos);
      onRest?.();
      return;
    }

    onUpdate(pos);
    rafId = requestAnimationFrame(step);
  };

  const start = (from: number, to: number, initialVelocity = 0) => {
    pos = from;
    target = to;
    vel = initialVelocity;
    if (prefersReducedMotion()) {
      stop();
      pos = target;
      vel = 0;
      onUpdate(pos);
      onRest?.();
      return;
    }
    if (!rafId) {
      lastTime = performance.now();
      rafId = requestAnimationFrame(step);
    }
  };

  signal?.addEventListener('abort', stop, { once: true });

  return { start, stop };
}
