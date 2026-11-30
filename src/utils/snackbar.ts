import { tt } from '@/i18n';
import { prefersReducedMotion } from '@/utils/motion';

export interface SnackbarAction {
  label: string;
  onClick: () => void;
}

export interface SnackbarOptions {
  message: string;
  kbd?: string;
  duration?: number;
  action?: SnackbarAction;
  dismissible?: boolean;
  id?: string;
}

const SNACKBAR_CSS = `
:host {
  position: fixed;
  left: 50%;
  bottom: var(--m3-snackbar-bottom, 1.5rem);
  transform: translateX(-50%);
  z-index: 95;
  display: block;
  width: max-content;
  max-width: calc(100vw - 2rem);
  pointer-events: none;
}

:host([hidden]) {
  display: none;
}

[hidden] {
  display: none !important;
}

.bar {
  box-sizing: border-box;
  pointer-events: auto;
  display: inline-flex;
  align-items: center;
  gap: 0.65rem;
  width: max-content;
  min-height: 48px;
  max-width: min(560px, calc(100vw - 2rem));
  padding: 0.5rem 1rem;
  border-radius: var(--md-sys-shape-corner-sm, 8px);
  background-color: var(--md-sys-color-inverse-surface, #352e34);
  color: var(--md-sys-color-inverse-on-surface, #faedf4);
  border: none;
  box-shadow: var(--md-sys-elevation-3, 0 12px 28px -6px rgb(0 0 0 / 0.22));
  font-family: var(--md-sys-typescale-body-font, system-ui, sans-serif);
  font-size: 0.875rem;
  font-weight: 500;
  letter-spacing: 0.01em;
  line-height: 1.4;
  transform-origin: bottom center;
  animation: m3-snack-in 260ms var(--md-sys-motion-spring-spatial, cubic-bezier(0.34, 1.56, 0.64, 1)) both;
}

.bar.is-closing {
  pointer-events: none;
  animation: m3-snack-out 160ms var(--md-sys-motion-emphasized-accel, cubic-bezier(0.3, 0, 0.8, 0.15)) both;
}

.bar.has-action,
.bar.is-dismissible {
  padding-right: 0.5rem;
}

.kbd {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 1.45rem;
  height: 1.45rem;
  padding: 0 0.4rem;
  border-radius: var(--md-sys-shape-corner-xs, 4px);
  background-color: color-mix(in srgb, var(--md-sys-color-inverse-on-surface, #faedf4) 16%, transparent);
  color: var(--md-sys-color-inverse-on-surface, #faedf4);
  border: 1px solid color-mix(in srgb, var(--md-sys-color-inverse-on-surface, #faedf4) 26%, transparent);
  font-family: var(--md-sys-typescale-mono-font, ui-monospace, monospace);
  font-size: 0.75rem;
  font-weight: 700;
  line-height: 1;
  flex-shrink: 0;
}

.msg {
  flex: 1 1 auto;
  min-width: 0;
  overflow-wrap: break-word;
}

.action {
  box-sizing: border-box;
  appearance: none;
  border: none;
  background: transparent;
  color: var(--md-sys-color-inverse-primary, #f5b2f8);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 36px;
  font-family: var(--md-sys-typescale-display-font, system-ui, sans-serif);
  font-size: 0.84rem;
  font-weight: 700;
  letter-spacing: 0.01em;
  line-height: 1;
  padding: 0 0.75rem;
  border-radius: var(--md-sys-shape-corner-pill-sm, 18px);
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;
  transition:
    background-color 150ms ease,
    border-radius 220ms var(--md-sys-motion-spring-fast, cubic-bezier(0.2, 1.4, 0.4, 1)),
    transform 240ms var(--md-sys-motion-spring-spatial, cubic-bezier(0.34, 1.56, 0.64, 1));
}

.action:hover {
  background-color: color-mix(in srgb, var(--md-sys-color-inverse-primary, #f5b2f8) 12%, transparent);
  border-radius: var(--md-sys-shape-corner-pill-sm, 18px);
}

.action:active {
  border-radius: var(--md-sys-shape-corner-sm, 8px);
  transform: scale(0.96);
}

.close {
  box-sizing: border-box;
  appearance: none;
  border: none;
  background: transparent;
  color: color-mix(in srgb, var(--md-sys-color-inverse-on-surface, #faedf4) 80%, transparent);
  width: 36px;
  height: 36px;
  padding: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--md-sys-shape-corner-pill-sm, 18px);
  cursor: pointer;
  flex-shrink: 0;
  transition:
    background-color 150ms ease,
    color 150ms ease,
    border-radius 220ms var(--md-sys-motion-spring-fast, cubic-bezier(0.2, 1.4, 0.4, 1)),
    transform 240ms var(--md-sys-motion-spring-spatial, cubic-bezier(0.34, 1.56, 0.64, 1));
}

.close:hover {
  background-color: color-mix(in srgb, var(--md-sys-color-inverse-on-surface, #faedf4) 12%, transparent);
  color: var(--md-sys-color-inverse-on-surface, #faedf4);
  border-radius: var(--md-sys-shape-corner-pill-sm, 18px);
}

.close:active {
  border-radius: var(--md-sys-shape-corner-sm, 8px);
  transform: scale(0.92);
}

.action:focus-visible,
.close:focus-visible {
  outline: 2px solid var(--md-sys-color-inverse-primary, #f5b2f8);
  outline-offset: 2px;
}

@keyframes m3-snack-in {
  from {
    opacity: 0;
    transform: translateY(14px) scale(0.94);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@keyframes m3-snack-out {
  from {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
  to {
    opacity: 0;
    transform: translateY(10px) scale(0.96);
  }
}

@media (max-width: 1120px) {
  :host(.has-floating-toc) {
    --m3-snackbar-bottom: 4.75rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .bar,
  .bar.is-closing,
  .action,
  .close {
    animation: none !important;
    transition: none !important;
  }

  .action:active,
  .close:active {
    transform: none;
  }
}
`;

let sharedSheet: CSSStyleSheet | null = null;

function getSharedSheet(): CSSStyleSheet | null {
  if (typeof CSSStyleSheet === 'undefined') return null;
  if (!sharedSheet) {
    sharedSheet = new CSSStyleSheet();
    sharedSheet.replaceSync(SNACKBAR_CSS);
  }
  return sharedSheet;
}

export class M3Snackbar extends HTMLElement {
  private barEl: HTMLDivElement | null = null;
  private kbdEl: HTMLElement | null = null;
  private msgEl: HTMLSpanElement | null = null;
  private actionBtn: HTMLButtonElement | null = null;
  private closeBtn: HTMLButtonElement | null = null;
  private dismissTimer: number | null = null;
  private closeAnimTimer: number | null = null;
  private currentId: string | undefined;
  private currentAction: SnackbarAction | undefined;
  private activeDuration = 2600;
  private hovered = false;

  connectedCallback(): void {
    this.setAttribute('hidden', '');
    if (this.shadowRoot) return;
    const root = this.attachShadow({ mode: 'open' });
    const sheet = getSharedSheet();
    if (sheet) {
      root.adoptedStyleSheets = [sheet];
    }

    const bar = document.createElement('div');
    bar.className = 'bar';
    bar.setAttribute('role', 'status');
    bar.setAttribute('aria-live', 'polite');
    bar.setAttribute('aria-atomic', 'true');

    const kbd = document.createElement('kbd');
    kbd.className = 'kbd';
    kbd.hidden = true;

    const msg = document.createElement('span');
    msg.className = 'msg';

    const action = document.createElement('button');
    action.type = 'button';
    action.className = 'action';
    action.hidden = true;
    action.addEventListener('click', () => {
      const cb = this.currentAction?.onClick;
      this.dismiss(undefined, true);
      cb?.();
    });

    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'close';
    close.hidden = true;
    close.innerHTML =
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.3 5.71a1 1 0 0 0-1.41 0L12 10.59 7.11 5.7A1 1 0 1 0 5.7 7.11L10.59 12 5.7 16.89a1 1 0 1 0 1.41 1.41L12 13.41l4.89 4.89a1 1 0 0 0 1.41-1.41L13.41 12l4.89-4.89a1 1 0 0 0 0-1.4Z"/></svg>';
    close.addEventListener('click', () => this.dismiss());

    bar.addEventListener('mouseenter', () => {
      this.hovered = true;
      this.clearDismissTimer();
    });
    bar.addEventListener('mouseleave', () => {
      this.hovered = false;
      this.scheduleDismiss();
    });
    bar.addEventListener('focusin', () => this.clearDismissTimer());
    bar.addEventListener('focusout', () => {
      if (!this.hovered) this.scheduleDismiss();
    });
    bar.addEventListener('animationend', (e) => {
      if (e.target === bar && bar.classList.contains('is-closing')) {
        this.finishClose();
      }
    });

    bar.append(kbd, msg, action, close);
    root.appendChild(bar);

    this.barEl = bar;
    this.kbdEl = kbd;
    this.msgEl = msg;
    this.actionBtn = action;
    this.closeBtn = close;
  }

  private clearDismissTimer(): void {
    if (this.dismissTimer !== null) {
      window.clearTimeout(this.dismissTimer);
      this.dismissTimer = null;
    }
  }

  private clearCloseAnim(): void {
    if (this.closeAnimTimer !== null) {
      window.clearTimeout(this.closeAnimTimer);
      this.closeAnimTimer = null;
    }
    this.barEl?.classList.remove('is-closing');
  }

  private finishClose(): void {
    this.clearCloseAnim();
    this.currentId = undefined;
    this.currentAction = undefined;
    this.setAttribute('hidden', '');
  }

  private scheduleDismiss(): void {
    this.clearDismissTimer();
    if (this.activeDuration <= 0 || this.hasAttribute('hidden')) return;
    this.dismissTimer = window.setTimeout(() => this.dismiss(), this.activeDuration);
  }

  show({
    message,
    kbd,
    duration = 2600,
    action,
    dismissible = false,
    id,
  }: SnackbarOptions): void {
    if (!this.barEl || !this.msgEl || !this.kbdEl || !this.actionBtn || !this.closeBtn) return;

    this.clearDismissTimer();
    this.clearCloseAnim();
    this.currentId = id;
    this.currentAction = action;
    this.activeDuration = duration;

    const hasFloatingToc = Boolean(document.querySelector('.m3-toc-float'));
    this.classList.toggle('has-floating-toc', hasFloatingToc);

    if (kbd) {
      this.kbdEl.textContent = kbd;
      this.kbdEl.hidden = false;
    } else {
      this.kbdEl.textContent = '';
      this.kbdEl.hidden = true;
    }

    this.msgEl.textContent = message;

    if (action) {
      this.actionBtn.textContent = action.label;
      this.actionBtn.hidden = false;
    } else {
      this.actionBtn.textContent = '';
      this.actionBtn.hidden = true;
    }

    this.closeBtn.hidden = !dismissible;
    if (dismissible) {
      this.closeBtn.setAttribute('aria-label', tt('snackbar.closeAria'));
    }

    this.barEl.classList.toggle('has-action', Boolean(action));
    this.barEl.classList.toggle('is-dismissible', dismissible);

    // Re-trigger entrance animation cleanly when replacing an open snackbar
    this.barEl.style.animation = 'none';
    this.removeAttribute('hidden');
    void this.barEl.offsetWidth;
    this.barEl.style.animation = '';

    this.scheduleDismiss();
  }

  dismiss(id?: string, immediate = false): void {
    if (id && this.currentId !== id) return;
    this.clearDismissTimer();
    if (this.hasAttribute('hidden') || !this.barEl) return;
    if (immediate || prefersReducedMotion()) {
      this.finishClose();
      return;
    }
    if (this.barEl.classList.contains('is-closing')) return;
    this.barEl.classList.add('is-closing');
    this.closeAnimTimer = window.setTimeout(() => this.finishClose(), 180);
  }
}

export function registerSnackbar(): void {
  if (typeof customElements === 'undefined') return;
  if (!customElements.get('m3-snackbar')) {
    customElements.define('m3-snackbar', M3Snackbar);
  }
}

function getSnackbarHost(): M3Snackbar | null {
  if (typeof document === 'undefined') return null;
  registerSnackbar();
  let host = document.getElementById('m3-snackbar') as M3Snackbar | null;
  if (!host) {
    host = document.createElement('m3-snackbar') as M3Snackbar;
    host.id = 'm3-snackbar';
    document.body.appendChild(host);
  }
  return host;
}

export function showSnackbar(options: SnackbarOptions): void {
  getSnackbarHost()?.show(options);
}

export function dismissSnackbar(id?: string, immediate = false): void {
  const host = document.getElementById('m3-snackbar') as M3Snackbar | null;
  host?.dismiss(id, immediate);
}
