import { prefersReducedMotion } from '@/utils/motion';

export interface IndicatorRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface IndicatorLiveState {
  rect: IndicatorRect;
  vx: number;
  vy: number;
  vw: number;
  vh: number;
}

export interface SlidingIndicatorOptions {
  container: HTMLElement;
  indicatorEl?: HTMLElement | null;
  indicatorClass?: string;
  stiffness?: number;
  damping?: number;
  sizeStiffness?: number;
  sizeDamping?: number;
  fixedX?: number;
  fixedWidth?: number;
  insetY?: number;
  stretch?: boolean;
  initialRect?: IndicatorRect | null;
  initialVelocity?: Omit<IndicatorLiveState, 'rect'> | null;
  signal?: AbortSignal;
}

export interface SlidingIndicator {
  moveTo: (target: HTMLElement | null, animate?: boolean) => void;
  snap: (target: HTMLElement | null) => void;
  getRect: () => IndicatorRect | null;
  getLiveState: () => IndicatorLiveState | null;
  element: HTMLElement;
}

/**
 * Measures target's layout position and size relative to `container`,
 * immune to CSS transforms on the target (e.g. active press scale).
 */
export function measureRelativeRect(
  container: HTMLElement,
  target: HTMLElement
): IndicatorRect | null {
  if (container.getClientRects().length === 0 || target.getClientRects().length === 0) {
    return null;
  }

  let x = 0;
  let y = 0;
  let el: HTMLElement | null = target;
  while (el && el !== container && container.contains(el)) {
    x += el.offsetLeft;
    y += el.offsetTop;
    el = el.offsetParent as HTMLElement | null;
  }

  if (el === container) {
    return {
      x,
      y,
      w: target.offsetWidth,
      h: target.offsetHeight,
    };
  }

  const cRect = container.getBoundingClientRect();
  const tRect = target.getBoundingClientRect();
  return {
    x: tRect.left - cRect.left + container.scrollLeft,
    y: tRect.top - cRect.top + container.scrollTop,
    w: tRect.width,
    h: tRect.height,
  };
}

function rectsAlmostEqual(a: IndicatorRect, b: IndicatorRect, eps = 0.25): boolean {
  return (
    Math.abs(a.x - b.x) < eps &&
    Math.abs(a.y - b.y) < eps &&
    Math.abs(a.w - b.w) < eps &&
    Math.abs(a.h - b.h) < eps
  );
}

/**
 * Creates a spring-driven sliding highlight capsule behind active nav/tab/switcher items
 * with slight overshoot and velocity-coupled squash & stretch during flight.
 */
export function createSlidingIndicator({
  container,
  indicatorEl,
  indicatorClass = '',
  stiffness = 380,
  damping = 25,
  sizeStiffness = 360,
  sizeDamping = 26,
  fixedX,
  fixedWidth,
  insetY = 0,
  stretch = true,
  initialRect = null,
  initialVelocity = null,
  signal,
}: SlidingIndicatorOptions): SlidingIndicator {
  const el = indicatorEl ?? document.createElement('span');
  el.classList.add('m3-spring-indicator');
  if (indicatorClass) {
    for (const cls of indicatorClass.split(/\s+/)) {
      if (cls) el.classList.add(cls);
    }
  }
  el.setAttribute('aria-hidden', 'true');
  if (!el.parentElement) {
    container.prepend(el);
  }
  container.setAttribute('data-spring-ready', 'true');

  const measureTargetRect = (target: HTMLElement): IndicatorRect | null => {
    const raw = measureRelativeRect(container, target);
    if (!raw) return null;
    const inset = insetY > 0 && raw.h > insetY * 2 + 8 ? insetY : 0;
    return {
      x: fixedX ?? raw.x,
      y: raw.y + inset,
      w: fixedWidth ?? raw.w,
      h: Math.max(4, raw.h - inset * 2),
    };
  };

  let currentTarget: HTMLElement | null = null;
  let current: IndicatorRect = initialRect ? { ...initialRect } : { x: 0, y: 0, w: 0, h: 0 };
  let targetRect: IndicatorRect = { ...current };
  let vx = initialVelocity?.vx ?? 0;
  let vy = initialVelocity?.vy ?? 0;
  let vw = initialVelocity?.vw ?? 0;
  let vh = initialVelocity?.vh ?? 0;
  let hasPlaced = Boolean(initialRect);
  let rafId = 0;
  let lastTime = 0;

  const stop = () => {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  };

  const render = (canStretch = true) => {
    if (!hasPlaced || current.w <= 0 || current.h <= 0) {
      el.style.opacity = '0';
      return;
    }

    let scaleX = 1;
    let scaleY = 1;
    if (stretch && canStretch) {
      const absVx = Math.abs(vx);
      const absVy = Math.abs(vy);
      if (absVx >= absVy) {
        const norm = Math.min(1, absVx / 950);
        scaleX = 1 + norm * 0.11;
        scaleY = 1 - norm * 0.075;
      } else {
        const norm = Math.min(1, absVy / 700);
        scaleY = 1 + norm * 0.1;
        if (fixedWidth === undefined) {
          scaleX = 1 - norm * 0.06;
        }
      }
    }

    el.style.opacity = '1';
    el.style.width = `${current.w.toFixed(2)}px`;
    el.style.height = `${current.h.toFixed(2)}px`;
    el.style.transform = `translate3d(${current.x.toFixed(2)}px, ${current.y.toFixed(2)}px, 0) scale(${scaleX.toFixed(4)}, ${scaleY.toFixed(4)})`;
  };

  if (initialRect) {
    render(false);
  }

  const step = (now: number) => {
    const dt = Math.min(0.032, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;
    const subDt = dt * 0.5;

    for (let s = 0; s < 2; s++) {
      const ax = stiffness * (targetRect.x - current.x) - damping * vx;
      const ay = stiffness * (targetRect.y - current.y) - damping * vy;
      const aw = sizeStiffness * (targetRect.w - current.w) - sizeDamping * vw;
      const ah = sizeStiffness * (targetRect.h - current.h) - sizeDamping * vh;

      vx += ax * subDt;
      vy += ay * subDt;
      vw += aw * subDt;
      vh += ah * subDt;

      current.x += vx * subDt;
      current.y += vy * subDt;
      current.w = Math.max(0, current.w + vw * subDt);
      current.h = Math.max(0, current.h + vh * subDt);
    }

    const settled =
      Math.abs(targetRect.x - current.x) < 0.15 &&
      Math.abs(targetRect.y - current.y) < 0.15 &&
      Math.abs(targetRect.w - current.w) < 0.15 &&
      Math.abs(targetRect.h - current.h) < 0.15 &&
      Math.abs(vx) < 2 &&
      Math.abs(vy) < 2 &&
      Math.abs(vw) < 2 &&
      Math.abs(vh) < 2;

    if (settled) {
      current = { ...targetRect };
      vx = 0;
      vy = 0;
      vw = 0;
      vh = 0;
      rafId = 0;
      render(false);
      return;
    }

    render(true);
    rafId = requestAnimationFrame(step);
  };

  let observedTarget: HTMLElement | null = null;
  const resizeObserver =
    typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(() => {
          if (!currentTarget) return;
          const rect = measureTargetRect(currentTarget);
          if (!rect) {
            stop();
            el.style.opacity = '0';
            return;
          }
          if (!hasPlaced) {
            current = { ...rect };
            targetRect = { ...rect };
            hasPlaced = true;
            render(false);
            return;
          }
          if (!rectsAlmostEqual(rect, targetRect, 0.3)) {
            targetRect = { ...rect };
            if (prefersReducedMotion()) {
              current = { ...rect };
              render(false);
            } else if (!rafId) {
              lastTime = performance.now();
              rafId = requestAnimationFrame(step);
            }
          }
        })
      : null;

  resizeObserver?.observe(container);

  const observeActive = (target: HTMLElement | null) => {
    if (!resizeObserver || observedTarget === target) return;
    if (observedTarget) resizeObserver.unobserve(observedTarget);
    observedTarget = target;
    if (observedTarget) resizeObserver.observe(observedTarget);
  };

  const moveTo = (target: HTMLElement | null, animate = true) => {
    currentTarget = target;
    observeActive(target);

    if (!target) {
      stop();
      hasPlaced = false;
      el.style.opacity = '0';
      return;
    }

    const rect = measureTargetRect(target);
    if (!rect) {
      stop();
      el.style.opacity = '0';
      return;
    }

    targetRect = { ...rect };

    if (!animate || !hasPlaced || prefersReducedMotion()) {
      stop();
      current = { ...rect };
      vx = 0;
      vy = 0;
      vw = 0;
      vh = 0;
      hasPlaced = true;
      render(false);
      return;
    }

    if (rectsAlmostEqual(current, targetRect, 0.2) && !rafId) {
      current = { ...targetRect };
      render(false);
      return;
    }

    if (!rafId) {
      lastTime = performance.now();
      rafId = requestAnimationFrame(step);
    }
  };

  const snap = (target: HTMLElement | null) => moveTo(target, false);

  const getRect = (): IndicatorRect | null => {
    if (currentTarget) {
      const measured = measureTargetRect(currentTarget);
      if (measured) return measured;
    }
    return hasPlaced && current.w > 0 && current.h > 0 ? { ...current } : null;
  };

  const getLiveState = (): IndicatorLiveState | null =>
    hasPlaced && current.w > 0 && current.h > 0
      ? { rect: { ...current }, vx, vy, vw, vh }
      : null;

  signal?.addEventListener(
    'abort',
    () => {
      stop();
      resizeObserver?.disconnect();
    },
    { once: true }
  );

  return { moveTo, snap, getRect, getLiveState, element: el };
}
