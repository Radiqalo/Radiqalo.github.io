import { prefersReducedMotion } from './motion';

let activeScrollRaf = 0;
let activeScrollAbort: AbortController | null = null;

/** Cancel any in-flight clamped scroll-to-top animation. */
export function cancelActiveScrollToTop(): void {
  if (activeScrollRaf) {
    cancelAnimationFrame(activeScrollRaf);
    activeScrollRaf = 0;
  }
  activeScrollAbort?.abort();
  activeScrollAbort = null;
}

/**
 * Clamp the starting offset to at most `maxDistance` before animating to top,
 * keeping scroll duration and deceleration feel identical regardless of post length.
 */
export function scrollToTopClamped(
  fromY = window.scrollY,
  maxDistance = 520,
  durationMs = 300
): void {
  cancelActiveScrollToTop();
  if (fromY <= 0) return;

  if (prefersReducedMotion()) {
    window.scrollTo({ top: 0, behavior: 'instant' });
    return;
  }

  const startY = Math.min(fromY, maxDistance);
  if (Math.abs(window.scrollY - startY) > 1) {
    window.scrollTo({ top: startY, behavior: 'instant' });
  }

  const abortController = new AbortController();
  activeScrollAbort = abortController;
  const { signal } = abortController;

  window.addEventListener('wheel', cancelActiveScrollToTop, { passive: true, once: true, signal });
  window.addEventListener('touchstart', cancelActiveScrollToTop, { passive: true, once: true, signal });

  const started = performance.now();
  const step = (now: number) => {
    if (signal.aborted) return;
    const progress = Math.min(1, (now - started) / durationMs);
    const eased = 1 - Math.pow(1 - progress, 3);
    window.scrollTo({ top: startY * (1 - eased), behavior: 'instant' });
    if (progress < 1) {
      activeScrollRaf = requestAnimationFrame(step);
    } else {
      cancelActiveScrollToTop();
    }
  };
  activeScrollRaf = requestAnimationFrame(step);
}
