export interface HorizontalSwipeOptions {
  onPrev: () => void;
  onNext: () => void;
  signal: AbortSignal;
  threshold?: number;
  shouldHandle?: () => boolean;
  onDragOffset?: (dx: number) => void;
}

/**
 * Attaches unified pointer (mouse drag + touch/pen swipe) horizontal navigation
 * without blocking vertical page scroll. Suppresses trailing clicks after drags.
 */
export function attachHorizontalSwipe(
  el: HTMLElement | null,
  {
    onPrev,
    onNext,
    signal,
    threshold = 42,
    shouldHandle,
    onDragOffset,
  }: HorizontalSwipeOptions
): void {
  if (!el) return;

  let activePointerId: number | null = null;
  let startX = 0;
  let startY = 0;
  let startTime = 0;
  let isDragging = false;
  let lastDragAt = 0;
  let lastWheelAt = 0;

  el.addEventListener(
    'wheel',
    (e) => {
      if (shouldHandle && !shouldHandle()) return;
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) * 1.15) return;
      if (Math.abs(e.deltaX) < 18) return;
      e.preventDefault();
      const now = performance.now();
      if (now - lastWheelAt < 420) return;
      lastWheelAt = now;
      if (e.deltaX > 0) {
        onNext();
      } else {
        onPrev();
      }
    },
    { passive: false, signal }
  );

  el.addEventListener(
    'dragstart',
    (e) => {
      e.preventDefault();
    },
    { signal }
  );

  el.addEventListener(
    'pointerdown',
    (e) => {
      if (shouldHandle && !shouldHandle()) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (!e.isPrimary) return;

      const target = e.target as HTMLElement | null;
      if (target?.closest('[data-m3ec-zoom], [data-hc-prev], [data-hc-next], [data-carousel-prev], [data-carousel-next]')) {
        return;
      }

      activePointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      startTime = performance.now();
      isDragging = false;
    },
    { signal }
  );

  const resetDragState = () => {
    activePointerId = null;
    if (isDragging) {
      el.classList.remove('is-dragging');
      onDragOffset?.(0);
    }
    isDragging = false;
  };

  window.addEventListener(
    'pointermove',
    (e) => {
      if (activePointerId === null || e.pointerId !== activePointerId) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;

      if (!isDragging) {
        if (Math.abs(dy) > 14 && Math.abs(dy) > Math.abs(dx)) {
          resetDragState();
          return;
        }
        if (Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(dy)) {
          isDragging = true;
          el.classList.add('is-dragging');
        }
      }

      if (isDragging) {
        onDragOffset?.(dx);
      }
    },
    { passive: true, signal }
  );

  const handlePointerEnd = (e: PointerEvent, cancelled: boolean) => {
    if (activePointerId === null || e.pointerId !== activePointerId) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    const dt = performance.now() - startTime;
    const wasDragging = isDragging;

    resetDragState();

    if (cancelled) return;
    if (wasDragging) {
      lastDragAt = performance.now();
    }

    if (dt > 900 || Math.abs(dx) < threshold || Math.abs(dx) < Math.abs(dy) * 1.15) {
      return;
    }

    lastDragAt = performance.now();
    if (dx < 0) {
      onNext();
    } else {
      onPrev();
    }
  };

  window.addEventListener('pointerup', (e) => handlePointerEnd(e, false), { signal });
  window.addEventListener('pointercancel', (e) => handlePointerEnd(e, true), { signal });

  el.addEventListener(
    'click',
    (e) => {
      if (performance.now() - lastDragAt < 350) {
        e.preventDefault();
        e.stopPropagation();
      }
    },
    { capture: true, signal }
  );
}

/**
 * Enables desktop mouse drag-to-scroll on horizontally scrollable tracks
 * while preserving native touch momentum scrolling and scroll-snap.
 */
export function attachDragScroll(el: HTMLElement | null, signal: AbortSignal): void {
  if (!el) return;

  let activePointerId: number | null = null;
  let startX = 0;
  let startScrollLeft = 0;
  let isDragging = false;
  let lastDragAt = 0;

  el.addEventListener(
    'dragstart',
    (e) => {
      e.preventDefault();
    },
    { signal }
  );

  el.addEventListener(
    'pointerdown',
    (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0 || !e.isPrimary) return;
      activePointerId = e.pointerId;
      startX = e.clientX;
      startScrollLeft = el.scrollLeft;
      isDragging = false;
    },
    { signal }
  );

  window.addEventListener(
    'pointermove',
    (e) => {
      if (activePointerId === null || e.pointerId !== activePointerId) return;
      const dx = e.clientX - startX;
      if (!isDragging && Math.abs(dx) > 6) {
        isDragging = true;
        el.classList.add('is-dragging');
      }
      if (isDragging) {
        el.scrollLeft = startScrollLeft - dx;
      }
    },
    { passive: true, signal }
  );

  const stopDrag = (e: PointerEvent) => {
    if (activePointerId === null || e.pointerId !== activePointerId) return;
    activePointerId = null;
    if (isDragging) {
      isDragging = false;
      el.classList.remove('is-dragging');
      lastDragAt = performance.now();
    }
  };

  window.addEventListener('pointerup', stopDrag, { signal });
  window.addEventListener('pointercancel', stopDrag, { signal });

  el.addEventListener(
    'click',
    (e) => {
      if (performance.now() - lastDragAt < 350) {
        e.preventDefault();
        e.stopPropagation();
      }
    },
    { capture: true, signal }
  );
}

export interface ContinuousScrubOptions {
  signal: AbortSignal;
  onStart?: () => void;
  onMove: (dx: number) => void;
  onEnd: (dx: number, velocityX: number, didDrag: boolean) => void;
  onWheelDelta?: (deltaX: number) => void;
  ignoreSelector?: string;
}

/**
 * Attaches continuous 1:1 pointer (mouse drag + touch) and trackpad wheel scrubbing
 * with velocity tracking and synthetic click suppression after drags.
 */
export function attachContinuousScrub(
  el: HTMLElement | null,
  {
    signal,
    onStart,
    onMove,
    onEnd,
    onWheelDelta,
    ignoreSelector = '[data-m3ec-zoom], [data-hc-prev], [data-hc-next]',
  }: ContinuousScrubOptions
): void {
  if (!el) return;

  let activePointerId: number | null = null;
  let activePointerType = '';
  let startX = 0;
  let startY = 0;
  let prevX = 0;
  let prevTime = 0;
  let velocityX = 0;
  let isDragging = false;
  let lastDragAt = 0;
  let latestDx = 0;
  let moveRafId = 0;

  const cancelMoveRaf = () => {
    if (moveRafId) {
      cancelAnimationFrame(moveRafId);
      moveRafId = 0;
    }
  };

  signal.addEventListener('abort', cancelMoveRaf, { once: true });

  el.addEventListener(
    'dragstart',
    (e) => {
      e.preventDefault();
    },
    { signal }
  );

  if (onWheelDelta) {
    el.addEventListener(
      'wheel',
      (e) => {
        if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) * 1.1) return;
        if (Math.abs(e.deltaX) < 1) return;
        e.preventDefault();
        onWheelDelta(e.deltaX);
      },
      { passive: false, signal }
    );
  }

  el.addEventListener(
    'pointerdown',
    (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (!e.isPrimary) return;

      const target = e.target as HTMLElement | null;
      if (ignoreSelector && target?.closest(ignoreSelector)) return;

      cancelMoveRaf();
      activePointerId = e.pointerId;
      activePointerType = e.pointerType;
      startX = e.clientX;
      startY = e.clientY;
      prevX = e.clientX;
      prevTime = performance.now();
      velocityX = 0;
      latestDx = 0;
      isDragging = false;
    },
    { signal }
  );

  window.addEventListener(
    'pointermove',
    (e) => {
      if (activePointerId === null || e.pointerId !== activePointerId) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;

      if (!isDragging) {
        if (Math.abs(dy) > 14 && Math.abs(dy) > Math.abs(dx)) {
          activePointerId = null;
          return;
        }
        if (Math.abs(dx) > 5 && Math.abs(dx) > Math.abs(dy)) {
          isDragging = true;
          if (activePointerType === 'mouse') {
            el.classList.add('is-dragging');
          }
          onStart?.();
        }
      }

      if (isDragging) {
        const now = performance.now();
        const dt = now - prevTime;
        if (dt > 0) {
          const instantV = (e.clientX - prevX) / dt;
          velocityX = velocityX * 0.55 + instantV * 0.45;
          prevX = e.clientX;
          prevTime = now;
        }
        latestDx = dx;
        if (!moveRafId) {
          moveRafId = requestAnimationFrame(() => {
            moveRafId = 0;
            if (isDragging) {
              onMove(latestDx);
            }
          });
        }
      }
    },
    { passive: true, signal }
  );

  const finishPointer = (e: PointerEvent, cancelled: boolean) => {
    if (activePointerId === null || e.pointerId !== activePointerId) return;
    const dx = e.clientX - startX;
    const wasDragging = isDragging;
    const pointerType = activePointerType;
    const hadPendingMove = moveRafId !== 0;

    cancelMoveRaf();
    if (wasDragging && !cancelled && hadPendingMove) {
      onMove(dx);
    }

    activePointerId = null;
    activePointerType = '';
    isDragging = false;
    if (wasDragging) {
      if (pointerType === 'mouse') {
        el.classList.remove('is-dragging');
      }
      lastDragAt = performance.now();
    }

    onEnd(cancelled ? 0 : dx, cancelled ? 0 : velocityX, wasDragging);
  };

  window.addEventListener('pointerup', (e) => finishPointer(e, false), { signal });
  window.addEventListener('pointercancel', (e) => finishPointer(e, true), { signal });

  el.addEventListener(
    'click',
    (e) => {
      if (performance.now() - lastDragAt < 350) {
        e.preventDefault();
        e.stopPropagation();
      }
    },
    { capture: true, signal }
  );
}
