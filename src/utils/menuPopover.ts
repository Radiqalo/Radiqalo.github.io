import { prefersReducedMotion } from '@/utils/motion';

export interface MenuPopoverOptions {
  openOnHover?: boolean;
  hoverLeaveDelayMs?: number;
  closeAnimMs?: number;
  itemSelector?: string;
  signal: AbortSignal;
}

/**
 * Wires accessible popover open/close behavior, keyboard navigation, optional
 * mouse hover-intent opening, and exit animation cleanup for a menu trigger pair.
 */
export function setupMenuPopover(
  containerSel: string,
  triggerSel: string,
  menuSel: string,
  {
    openOnHover = false,
    hoverLeaveDelayMs = 120,
    closeAnimMs = 220,
    itemSelector = 'a',
    signal,
  }: MenuPopoverOptions
): (restoreFocus?: boolean, immediate?: boolean) => void {
  const wrap = document.querySelector<HTMLElement>(containerSel);
  const trigger = wrap?.querySelector<HTMLElement>(triggerSel);
  const menu = wrap?.querySelector<HTMLElement>(menuSel);
  if (!wrap || !trigger || !menu) return () => {};

  let closeAnimTimer: number | null = null;
  let hoverLeaveTimer: number | null = null;
  let openedByHover = false;

  const clearHoverLeave = () => {
    if (hoverLeaveTimer !== null) {
      window.clearTimeout(hoverLeaveTimer);
      hoverLeaveTimer = null;
    }
  };

  const clearCloseAnim = () => {
    if (closeAnimTimer !== null) {
      window.clearTimeout(closeAnimTimer);
      closeAnimTimer = null;
    }
    menu.classList.remove('is-closing');
  };

  const finishClose = () => {
    clearCloseAnim();
    menu.setAttribute('hidden', '');
  };

  menu.addEventListener(
    'animationend',
    (e: AnimationEvent) => {
      if (e.target !== menu || !menu.classList.contains('is-closing')) return;
      finishClose();
    },
    { signal }
  );

  const close = (restoreFocus = false, immediate = false) => {
    clearHoverLeave();
    openedByHover = false;
    if (menu.hasAttribute('hidden')) return;
    if (!immediate && menu.classList.contains('is-closing')) return;
    trigger.setAttribute('aria-expanded', 'false');
    if (restoreFocus) trigger.focus();
    if (immediate || prefersReducedMotion()) {
      finishClose();
      return;
    }
    clearCloseAnim();
    menu.classList.add('is-closing');
    closeAnimTimer = window.setTimeout(finishClose, closeAnimMs);
  };

  const open = (focusFirst = false, byHover = false) => {
    clearHoverLeave();
    const wasHidden = menu.hasAttribute('hidden') || menu.classList.contains('is-closing');
    clearCloseAnim();
    menu.removeAttribute('hidden');
    trigger.setAttribute('aria-expanded', 'true');
    if (wasHidden) {
      openedByHover = byHover;
    } else if (!byHover) {
      openedByHover = false;
    }
    if (focusFirst) {
      const target =
        menu.querySelector<HTMLElement>(`${itemSelector}.is-active, ${itemSelector}[aria-checked="true"]`) ??
        menu.querySelector<HTMLElement>(itemSelector);
      requestAnimationFrame(() => target?.focus());
    }
  };

  if (openOnHover) {
    wrap.addEventListener(
      'pointerenter',
      (e) => {
        if (e.pointerType !== 'mouse') return;
        clearHoverLeave();
        if (menu.hasAttribute('hidden') || menu.classList.contains('is-closing')) {
          open(false, true);
        }
      },
      { signal }
    );

    wrap.addEventListener(
      'pointerleave',
      (e) => {
        if (e.pointerType !== 'mouse') return;
        clearHoverLeave();
        hoverLeaveTimer = window.setTimeout(() => close(), hoverLeaveDelayMs);
      },
      { signal }
    );
  }

  trigger.addEventListener(
    'click',
    (e) => {
      e.stopPropagation();
      if (menu.hasAttribute('hidden') || menu.classList.contains('is-closing')) {
        open(e.detail === 0, false);
      } else if (openedByHover && e.detail > 0) {
        openedByHover = false;
      } else {
        close();
      }
    },
    { signal }
  );

  menu.addEventListener(
    'keydown',
    (e) => {
      const items = Array.from(menu.querySelectorAll<HTMLElement>(itemSelector));
      if (items.length === 0) return;
      const idx = items.indexOf(document.activeElement as HTMLElement);
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        e.preventDefault();
        items[(idx + 1) % items.length]?.focus();
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        e.preventDefault();
        items[(idx - 1 + items.length) % items.length]?.focus();
      } else if (e.key === 'Home') {
        e.preventDefault();
        items[0]?.focus();
      } else if (e.key === 'End') {
        e.preventDefault();
        items[items.length - 1]?.focus();
      } else if (e.key === 'Tab') {
        close();
      }
    },
    { signal }
  );

  document.addEventListener(
    'click',
    (e) => {
      const path = typeof e.composedPath === 'function' ? e.composedPath() : null;
      const isInside = path ? path.includes(wrap) : e.target instanceof Node && wrap.contains(e.target);
      if (!isInside) close();
    },
    { signal }
  );

  document.addEventListener(
    'keydown',
    (e) => {
      if (e.key === 'Escape' && !menu.hasAttribute('hidden')) {
        e.preventDefault();
        close(true);
      }
    },
    { signal }
  );

  signal.addEventListener(
    'abort',
    () => {
      clearHoverLeave();
      clearCloseAnim();
    },
    { once: true }
  );

  document.addEventListener('astro:before-swap', () => close(false, true), { signal });
  return close;
}
