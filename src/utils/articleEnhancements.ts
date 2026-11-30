import checkIcon from '@material-symbols/svg-400/rounded/check.svg?raw';
import contentCopyIcon from '@material-symbols/svg-400/rounded/content_copy.svg?raw';
import errorIcon from '@material-symbols/svg-400/rounded/error.svg?raw';
import keyboardArrowDownIcon from '@material-symbols/svg-400/rounded/keyboard_arrow_down.svg?raw';
import wrapTextIcon from '@material-symbols/svg-400/rounded/wrap_text.svg?raw';
import { tt } from '@/i18n';
import { copyToClipboard } from '@/utils/clipboard';
import { setupMenuPopover } from '@/utils/menuPopover';
import { showSnackbar } from '@/utils/snackbar';

const MAX_WAVE_AMP = 3.5;
const COLLAPSE_LINE_THRESHOLD = 18;

function formatActionIcon(rawSvg: string, size = 17): string {
  return rawSvg.replace(
    '<svg ',
    `<svg width="${size}" height="${size}" fill="currentColor" aria-hidden="true" `
  );
}

const WRAP_ICON_HTML = formatActionIcon(wrapTextIcon);
const COPY_ICON_HTML = formatActionIcon(contentCopyIcon);
const CHECK_ICON_HTML = formatActionIcon(checkIcon);
const ERROR_ICON_HTML = formatActionIcon(errorIcon);
const CHEVRON_DOWN_ICON_HTML = formatActionIcon(keyboardArrowDownIcon, 18);

function buildWavePath(amp: number, maxX: number): string {
  if (amp <= 0.01) {
    return `M -24 4 L ${maxX} 4`;
  }
  const cy = (4 + amp).toFixed(2);
  const parts = [`M -24 4 Q -18 ${cy}, -12 4`];
  for (let x = 0; x <= maxX; x += 12) {
    parts.push(`T ${x} 4`);
  }
  return parts.join(' ');
}

function initReadingProgress(article: HTMLElement, signal: AbortSignal): void {
  const progress = document.getElementById('m3-reading-progress');
  const wavePath = document.getElementById('m3-progress-wave-path');
  const pctEls = Array.from(document.querySelectorAll<HTMLElement>('[data-reading-pct]'));
  if (!progress && pctEls.length === 0) return;

  let currentAmp = MAX_WAVE_AMP;
  let targetAmp = MAX_WAVE_AMP;
  let ampRaf = 0;
  let ticking = false;
  let maxWaveX = Math.max(2400, Math.ceil((window.innerWidth + 48) / 24) * 24);

  const setWaveAmp = (amp: number) => {
    currentAmp = amp;
    wavePath?.setAttribute('d', buildWavePath(amp, maxWaveX));
  };

  const animateWaveAmp = (nextTarget: number) => {
    if (!progress || nextTarget === targetAmp) return;
    targetAmp = nextTarget;
    if (ampRaf) cancelAnimationFrame(ampRaf);

    if (nextTarget > 0) {
      progress.classList.remove('is-complete');
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setWaveAmp(nextTarget);
      progress.classList.toggle('is-complete', nextTarget === 0);
      return;
    }

    const startAmp = currentAmp;
    const startTime = performance.now();
    const duration = 340;

    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setWaveAmp(startAmp + (nextTarget - startAmp) * eased);
      if (t < 1) {
        ampRaf = requestAnimationFrame(step);
      } else {
        ampRaf = 0;
        setWaveAmp(nextTarget);
        if (nextTarget === 0) {
          progress.classList.add('is-complete');
        }
      }
    };
    ampRaf = requestAnimationFrame(step);
  };

  const syncReadingBodyState = (isReading: boolean) => {
    if (isReading) {
      document.documentElement.setAttribute('data-reading-body', 'true');
    } else {
      document.documentElement.removeAttribute('data-reading-body');
    }
  };

  signal.addEventListener(
    'abort',
    () => {
      if (ampRaf) cancelAnimationFrame(ampRaf);
      syncReadingBodyState(false);
    },
    { once: true }
  );

  const titleEl =
    document.querySelector<HTMLElement>('.m3-article-hero__title') ??
    document.querySelector<HTMLElement>('.m3-article-hero') ??
    article;

  const updateProgress = () => {
    const rect = article.getBoundingClientRect();
    const titleRect = titleEl.getBoundingClientRect();
    const total = article.offsetHeight - window.innerHeight * 0.6;
    const scrolled = Math.max(0, -rect.top + window.innerHeight * 0.2);
    const atPageBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    const rawPct = total > 0 ? (scrolled / total) * 100 : atPageBottom ? 100 : 0;
    const pct = atPageBottom || rawPct >= 99.5 ? 100 : Math.max(0, Math.min(100, rawPct));

    if (progress) {
      progress.style.width = `${pct}%`;
      animateWaveAmp(pct >= 100 ? 0 : MAX_WAVE_AMP);
    }
    const pctText = `${Math.round(pct)}%`;
    pctEls.forEach((el) => {
      if (el.textContent !== pctText) el.textContent = pctText;
    });
    syncReadingBodyState(titleRect.top <= 88 && rect.bottom > 180);
    ticking = false;
  };

  const onScrollOrResize = () => {
    const nextMaxX = Math.max(2400, Math.ceil((window.innerWidth + 48) / 24) * 24);
    if (nextMaxX !== maxWaveX) {
      maxWaveX = nextMaxX;
      setWaveAmp(currentAmp);
    }
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(updateProgress);
    }
  };

  window.addEventListener('scroll', onScrollOrResize, { passive: true, signal });
  window.addEventListener('resize', onScrollOrResize, { passive: true, signal });
  updateProgress();
}

function initHeadingAnchors(article: HTMLElement, signal: AbortSignal): void {
  article
    .querySelectorAll<HTMLHeadingElement>('h2[id]:not(#footnote-label), h3[id], h4[id]')
    .forEach((heading) => {
      if (heading.querySelector('.m3-heading-anchor')) return;
      const anchor = document.createElement('a');
      anchor.className = 'm3-heading-anchor';
      anchor.href = `#${heading.id}`;
      anchor.setAttribute('aria-label', tt('post.headingLinkAria', { heading: heading.textContent ?? '' }));
      anchor.textContent = '#';
      anchor.addEventListener(
        'click',
        (e) => {
          e.preventDefault();
          const url = new URL(window.location.href);
          url.hash = heading.id;
          window.history.replaceState(window.history.state, '', url);
          heading.scrollIntoView({ behavior: 'smooth', block: 'start' });
          void copyToClipboard(url.toString()).then((ok) => {
            if (ok) showSnackbar({ message: tt('snackbar.anchorCopied') });
          });
          anchor.classList.add('is-copied');
          window.setTimeout(() => anchor.classList.remove('is-copied'), 1200);
        },
        { signal }
      );
      heading.appendChild(anchor);
    });
}

interface PreTransitionState {
  timer?: number;
  onEnd?: (event: TransitionEvent) => void;
}

function setWrapButtonState(btn: HTMLButtonElement, wrapped: boolean): void {
  const label = wrapped ? tt('code.wrapDisable') : tt('code.wrapEnable');
  btn.setAttribute('aria-pressed', String(wrapped));
  btn.setAttribute('aria-label', label);
  btn.setAttribute('title', label);
  btn.classList.toggle('is-active', wrapped);
}

function runPreHeightTransition(
  wrapper: HTMLElement,
  pre: HTMLPreElement,
  state: PreTransitionState,
  options: {
    settleText?: boolean;
    applyState: () => void;
  }
): void {
  if (state.timer !== undefined) {
    window.clearTimeout(state.timer);
    state.timer = undefined;
  }
  if (state.onEnd) {
    pre.removeEventListener('transitionend', state.onEnd);
    state.onEnd = undefined;
  }

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion) {
    options.applyState();
    return;
  }

  const startHeight = pre.getBoundingClientRect().height;

  // Measure target height in the updated state without any active transition or height clamp.
  wrapper.classList.remove('is-height-animating', 'is-wrap-settling');
  pre.style.transition = 'none';
  pre.style.maxHeight = '';
  pre.style.height = 'auto';

  options.applyState();

  const endHeight = pre.getBoundingClientRect().height;
  const finish = () => {
    if (state.timer !== undefined) {
      window.clearTimeout(state.timer);
      state.timer = undefined;
    }
    if (state.onEnd) {
      pre.removeEventListener('transitionend', state.onEnd);
      state.onEnd = undefined;
    }
    wrapper.classList.remove('is-height-animating', 'is-wrap-settling');
    pre.style.height = '';
    pre.style.maxHeight = '';
    pre.style.overflowY = '';
    pre.style.transition = '';
  };

  if (Math.abs(endHeight - startHeight) < 1) {
    pre.style.height = '';
    pre.style.transition = '';
    if (options.settleText) {
      void pre.offsetHeight;
      wrapper.classList.add('is-wrap-settling');
      state.timer = window.setTimeout(finish, 250);
    }
    return;
  }

  // Temporarily lift CSS max-height so explicit start/end pixel heights animate smoothly.
  pre.style.maxHeight = 'none';
  pre.style.height = `${startHeight}px`;
  pre.style.overflowY = 'hidden';
  void pre.offsetHeight;

  pre.style.transition = '';
  wrapper.classList.add('is-height-animating');
  if (options.settleText) {
    wrapper.classList.add('is-wrap-settling');
  }
  pre.style.height = `${endHeight}px`;

  state.onEnd = (event: TransitionEvent) => {
    if (event.target === pre && event.propertyName === 'height') {
      finish();
    }
  };
  pre.addEventListener('transitionend', state.onEnd);
  state.timer = window.setTimeout(finish, 380);
}

function setExpandButtonState(
  btn: HTMLButtonElement,
  labelEl: HTMLElement,
  collapsed: boolean,
  lineCount: number
): void {
  const label = collapsed ? tt('code.expandAll', { count: lineCount }) : tt('code.collapse');
  btn.setAttribute('aria-expanded', String(!collapsed));
  labelEl.textContent = label;
}

function initCodeBlocks(signal: AbortSignal): void {
  document.querySelectorAll<HTMLPreElement>('pre.astro-code').forEach((pre) => {
    if (pre.closest('.m3-code-wrapper')) return;
    const wrapper = document.createElement('div');
    wrapper.className = 'm3-code-wrapper';
    pre.parentNode?.insertBefore(wrapper, pre);

    const header = document.createElement('div');
    header.className = 'm3-code-header';

    const lang = pre.getAttribute('data-language');
    const title = pre.getAttribute('data-title');
    const langSlot = document.createElement('div');
    langSlot.className = 'm3-code-header__left';
    if (lang && lang !== 'plaintext' && lang !== 'text') {
      const label = document.createElement('span');
      label.className = 'm3-code-lang';
      label.textContent = lang;
      langSlot.appendChild(label);
    }
    if (title) {
      const titleSpan = document.createElement('span');
      titleSpan.className = 'm3-code-title';
      titleSpan.textContent = title;
      titleSpan.title = title;
      langSlot.appendChild(titleSpan);
    }

    const actions = document.createElement('div');
    actions.className = 'm3-code-header__actions m3-connected-group m3-connected-group--icons';

    const preState: PreTransitionState = {};

    const wrapBtn = document.createElement('button');
    wrapBtn.type = 'button';
    wrapBtn.className = 'm3-code-action-btn m3-wrap-btn m3-cg-item m3-cg-item--icon';
    wrapBtn.innerHTML = WRAP_ICON_HTML;
    setWrapButtonState(wrapBtn, false);
    wrapBtn.addEventListener(
      'click',
      () =>
        runPreHeightTransition(wrapper, pre, preState, {
          settleText: true,
          applyState: () => {
            const wrapped = wrapper.classList.toggle('is-wrapped');
            setWrapButtonState(wrapBtn, wrapped);
            if (wrapped && pre.scrollLeft > 0) {
              pre.scrollLeft = 0;
            }
          },
        }),
      { signal }
    );

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'm3-code-action-btn m3-copy-btn m3-cg-item m3-cg-item--icon';
    copyBtn.innerHTML = COPY_ICON_HTML;
    const copyLabel = tt('code.copy');
    const copiedLabel = tt('code.copied');
    const copiedAria = tt('code.copiedAria');
    const copyErrorLabel = tt('code.copyError');
    const copyErrorAria = tt('code.copyErrorAria');
    copyBtn.setAttribute('aria-label', copyLabel);
    copyBtn.setAttribute('title', copyLabel);
    let resetTimer: number | undefined;
    copyBtn.addEventListener(
      'click',
      async () => {
        const code = pre.querySelector('code')?.textContent ?? pre.textContent ?? '';
        const ok = await copyToClipboard(code);
        if (ok) {
          copyBtn.innerHTML = CHECK_ICON_HTML;
          copyBtn.classList.add('is-copied');
          copyBtn.classList.remove('is-error');
          copyBtn.setAttribute('aria-label', copiedAria);
          copyBtn.setAttribute('title', copiedLabel);
          showSnackbar({ message: copiedAria });
        } else {
          copyBtn.innerHTML = ERROR_ICON_HTML;
          copyBtn.classList.add('is-error');
          copyBtn.classList.remove('is-copied');
          copyBtn.setAttribute('aria-label', copyErrorAria);
          copyBtn.setAttribute('title', copyErrorLabel);
          showSnackbar({ message: copyErrorAria });
        }
        window.clearTimeout(resetTimer);
        resetTimer = window.setTimeout(() => {
          copyBtn.innerHTML = COPY_ICON_HTML;
          copyBtn.classList.remove('is-copied', 'is-error');
          copyBtn.setAttribute('aria-label', copyLabel);
          copyBtn.setAttribute('title', copyLabel);
        }, 1600);
      },
      { signal }
    );

    actions.append(wrapBtn, copyBtn);
    header.append(langSlot, actions);

    const body = document.createElement('div');
    body.className = 'm3-code-body';
    body.appendChild(pre);

    wrapper.append(header, body);

    const lineCount = pre.querySelectorAll('.line').length;
    const collapseHint = pre.getAttribute('data-collapse');
    const shouldCollapse =
      collapseHint === 'true' ||
      (collapseHint !== 'false' && lineCount >= COLLAPSE_LINE_THRESHOLD);

    if (shouldCollapse) {
      wrapper.classList.add('is-collapsible', 'is-collapsed');

      const fade = document.createElement('div');
      fade.className = 'm3-code-fade';
      fade.setAttribute('aria-hidden', 'true');
      body.appendChild(fade);

      const footer = document.createElement('div');
      footer.className = 'm3-code-footer';

      const expandBtn = document.createElement('button');
      expandBtn.type = 'button';
      expandBtn.className = 'm3-code-expand-btn';
      expandBtn.innerHTML = `<span class="m3-code-expand-btn__icon" aria-hidden="true">${CHEVRON_DOWN_ICON_HTML}</span>`;
      const expandLabel = document.createElement('span');
      expandBtn.appendChild(expandLabel);
      setExpandButtonState(expandBtn, expandLabel, true, lineCount);

      expandBtn.addEventListener(
        'click',
        () => {
          const willCollapse = !wrapper.classList.contains('is-collapsed');
          runPreHeightTransition(wrapper, pre, preState, {
            applyState: () => {
              const collapsed = wrapper.classList.toggle('is-collapsed');
              setExpandButtonState(expandBtn, expandLabel, collapsed, lineCount);
            },
          });
          if (willCollapse && wrapper.getBoundingClientRect().top < 0) {
            const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            wrapper.scrollIntoView({
              block: 'nearest',
              behavior: reduced ? 'auto' : 'smooth',
            });
          }
        },
        { signal }
      );

      footer.appendChild(expandBtn);
      wrapper.appendChild(footer);
    }

    signal.addEventListener(
      'abort',
      () => {
        window.clearTimeout(resetTimer);
        window.clearTimeout(preState.timer);
        if (preState.onEnd) {
          pre.removeEventListener('transitionend', preState.onEnd);
        }
      },
      { once: true }
    );
  });
}

function initExternalLinks(article: HTMLElement): void {
  const origin = window.location.origin;
  article.querySelectorAll<HTMLAnchorElement>('a[href]').forEach((link) => {
    if (
      link.classList.contains('m3-heading-anchor') ||
      link.hasAttribute('data-footnote-ref') ||
      link.classList.contains('data-footnote-backref')
    ) {
      return;
    }
    const rawHref = link.getAttribute('href') ?? '';
    if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('/')) return;

    try {
      const url = new URL(link.href, origin);
      if ((url.protocol === 'http:' || url.protocol === 'https:') && url.origin !== origin) {
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.classList.add('m3-external-link');
      }
    } catch {
      // Ignore malformed hrefs
    }
  });
}

function getDisplayUnits(text: string): number {
  let units = 0;
  for (const ch of text) {
    const code = ch.codePointAt(0) ?? 0;
    units += code > 0xff ? 2 : 1;
  }
  return units;
}

function initProseTables(article: HTMLElement, signal: AbortSignal): void {
  const tables = article.querySelectorAll<HTMLTableElement>('table');
  if (tables.length === 0) return;

  const resizeTargets: Array<{ scroll: HTMLElement; update: () => void }> = [];

  tables.forEach((table) => {
    if (table.closest('.m3-table-wrap')) return;
    const wrap = document.createElement('div');
    wrap.className = 'm3-table-wrap';
    const scroll = document.createElement('div');
    scroll.className = 'm3-table-scroll';
    table.parentNode?.insertBefore(wrap, table);
    scroll.appendChild(table);
    wrap.appendChild(scroll);

    table.querySelectorAll<HTMLTableCellElement>('td').forEach((td) => {
      if (td.querySelector('.m3-cell-wrap')) return;
      const text = (td.textContent ?? '').replace(/\s+/g, ' ').trim();
      const hasBlock = Boolean(td.querySelector('pre, ul, ol, blockquote, div, p'));
      if (!hasBlock && getDisplayUnits(text) <= 18) {
        td.classList.add('m3-td--compact');
        return;
      }
      const inner = document.createElement('div');
      inner.className = 'm3-cell-wrap';
      while (td.firstChild) {
        inner.appendChild(td.firstChild);
      }
      td.appendChild(inner);
    });

    const update = () => {
      const overflow = scroll.scrollWidth - scroll.clientWidth;
      if (overflow <= 2) {
        wrap.classList.remove('is-scrollable', 'can-scroll-left', 'can-scroll-right');
        return;
      }
      wrap.classList.add('is-scrollable');
      wrap.classList.toggle('can-scroll-left', scroll.scrollLeft > 4);
      wrap.classList.toggle('can-scroll-right', scroll.scrollLeft < overflow - 4);
    };

    scroll.addEventListener('scroll', update, { passive: true, signal });
    resizeTargets.push({ scroll, update });
  });

  if (resizeTargets.length === 0) return;

  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(() => {
      resizeTargets.forEach(({ update }) => update());
    });
    resizeTargets.forEach(({ scroll }) => ro.observe(scroll));
    signal.addEventListener('abort', () => ro.disconnect(), { once: true });
  } else {
    window.addEventListener(
      'resize',
      () => resizeTargets.forEach(({ update }) => update()),
      { passive: true, signal }
    );
  }

  requestAnimationFrame(() => {
    resizeTargets.forEach(({ update }) => update());
  });
}

function initAbbrTooltips(article: HTMLElement, signal: AbortSignal): void {
  const abbrs = Array.from(
    article.querySelectorAll<HTMLElement>('abbr[title], abbr[data-abbr]')
  );
  if (abbrs.length === 0) return;

  const tooltip = document.createElement('span');
  tooltip.className = 'm3-abbr-tooltip';
  tooltip.setAttribute('role', 'tooltip');
  tooltip.hidden = true;
  document.body.appendChild(tooltip);

  let activeAbbr: HTMLElement | null = null;

  const hideTooltip = () => {
    if (!activeAbbr && tooltip.hidden) return;
    activeAbbr?.classList.remove('is-active');
    activeAbbr = null;
    tooltip.hidden = true;
  };

  const showTooltip = (el: HTMLElement) => {
    const text = el.dataset.abbr;
    if (!text) return;
    if (activeAbbr && activeAbbr !== el) {
      activeAbbr.classList.remove('is-active');
    }
    activeAbbr = el;
    el.classList.add('is-active');
    tooltip.textContent = text;
    tooltip.hidden = false;

    const rect = el.getBoundingClientRect();
    const tipRect = tooltip.getBoundingClientRect();
    const margin = 12;
    const centeredLeft = rect.left + rect.width / 2 - tipRect.width / 2;
    const left = Math.min(
      Math.max(margin, centeredLeft),
      Math.max(margin, window.innerWidth - tipRect.width - margin)
    );
    const showBelow = rect.top - tipRect.height - 10 < 72;
    const top = showBelow ? rect.bottom + 8 : rect.top - tipRect.height - 8;

    tooltip.style.left = `${left}px`;
    tooltip.style.top = `${top}px`;
  };

  abbrs.forEach((abbr) => {
    const titleText = abbr.getAttribute('title') ?? abbr.dataset.abbr;
    if (!titleText) return;
    abbr.dataset.abbr = titleText;
    abbr.removeAttribute('title');
    if (!abbr.getAttribute('aria-label')) {
      abbr.setAttribute('aria-label', `${abbr.textContent ?? ''}: ${titleText}`);
    }
    if (!abbr.closest('a, button') && !abbr.hasAttribute('tabindex')) {
      abbr.tabIndex = 0;
    }

    abbr.addEventListener(
      'mouseenter',
      () => {
        if (window.matchMedia('(hover: hover)').matches) {
          showTooltip(abbr);
        }
      },
      { signal }
    );
    abbr.addEventListener(
      'mouseleave',
      () => {
        if (window.matchMedia('(hover: hover)').matches && activeAbbr === abbr) {
          hideTooltip();
        }
      },
      { signal }
    );
    abbr.addEventListener('focus', () => showTooltip(abbr), { signal });
    abbr.addEventListener(
      'blur',
      () => {
        if (activeAbbr === abbr) hideTooltip();
      },
      { signal }
    );
    abbr.addEventListener(
      'click',
      (e) => {
        e.stopPropagation();
        if (activeAbbr === abbr && !tooltip.hidden) {
          hideTooltip();
        } else {
          showTooltip(abbr);
        }
      },
      { signal }
    );
  });

  document.addEventListener('click', hideTooltip, { signal });
  window.addEventListener('scroll', hideTooltip, { passive: true, signal });
  document.addEventListener(
    'keydown',
    (e) => {
      if (e.key === 'Escape') hideTooltip();
    },
    { signal }
  );
  signal.addEventListener('abort', () => tooltip.remove(), { once: true });
}

function initSharePostLink(signal: AbortSignal): void {
  const btn = document.querySelector<HTMLElement>('[data-copy-post-link]');
  if (!btn) return;
  const labelEl = btn.querySelector<HTMLElement>('[data-copy-post-text]');
  const defaultLabel = btn.dataset.copyLabel ?? tt('post.copyLink');
  const copiedLabel = btn.dataset.copiedLabel ?? tt('post.copiedLink');
  let timer: number | undefined;

  btn.addEventListener(
    'click',
    async () => {
      const ok = await copyToClipboard(window.location.href);
      if (!ok) return;
      showSnackbar({ message: tt('snackbar.linkCopied') });
      if (!labelEl) return;
      labelEl.textContent = copiedLabel;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        labelEl.textContent = defaultLabel;
      }, 1600);
    },
    { signal }
  );

  const closeMenu = setupMenuPopover('[data-share-split]', '[data-share-menu-btn]', '[data-share-menu]', {
    itemSelector: '[role="menuitem"]',
    closeAnimMs: 180,
    signal,
  });

  const mdBtn = document.querySelector<HTMLButtonElement>('[data-share-markdown]');
  mdBtn?.addEventListener(
    'click',
    async () => {
      const title = mdBtn.dataset.postTitle || document.title;
      closeMenu(false);
      const ok = await copyToClipboard(`[${title}](${window.location.href})`);
      if (ok) {
        showSnackbar({ message: tt('snackbar.markdownCopied') });
      }
    },
    { signal }
  );

  const nativeBtn = document.querySelector<HTMLButtonElement>('[data-share-native]');
  nativeBtn?.addEventListener(
    'click',
    async () => {
      const title = nativeBtn.dataset.postTitle || document.title;
      const text = nativeBtn.dataset.postDesc || '';
      const url = window.location.href;
      closeMenu(false);

      if (typeof navigator.share === 'function') {
        try {
          await navigator.share({ title, text, url });
          return;
        } catch (err) {
          if (err instanceof DOMException && err.name === 'AbortError') return;
        }
      }

      const ok = await copyToClipboard(`${title} — ${url}`);
      if (ok) {
        showSnackbar({ message: tt('snackbar.shareFallbackCopied') });
      }
    },
    { signal }
  );
}

function initReadingResume(article: HTMLElement, signal: AbortSignal): void {
  const storageKey = `m3e-read:${window.location.pathname}`;
  let saveTimer: number | undefined;

  const savePosition = () => {
    try {
      const rect = article.getBoundingClientRect();
      const scrollable = Math.max(0, article.offsetHeight - window.innerHeight * 0.6);
      if (scrollable < 320) return;
      const pct = Math.min(100, Math.max(0, ((-rect.top + window.innerHeight * 0.2) / scrollable) * 100));
      if (pct >= 94 || window.scrollY < 320) {
        sessionStorage.removeItem(storageKey);
      } else {
        sessionStorage.setItem(storageKey, JSON.stringify({ y: Math.round(window.scrollY) }));
      }
    } catch {
      // Ignore storage access restrictions
    }
  };

  try {
    const raw = sessionStorage.getItem(storageKey);
    if (raw && !window.location.hash && window.scrollY < 100) {
      const parsed = JSON.parse(raw) as { y?: number };
      const savedY = typeof parsed?.y === 'number' ? parsed.y : 0;
      if (savedY > 420 && savedY < document.documentElement.scrollHeight - 240) {
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        showSnackbar({
          id: 'resume-reading',
          message: tt('snackbar.resumeReading'),
          duration: 5500,
          dismissible: true,
          action: {
            label: tt('snackbar.resumeAction'),
            onClick: () =>
              window.scrollTo({
                top: savedY,
                behavior: reduced ? 'auto' : 'smooth',
              }),
          },
        });
      }
    }
  } catch {
    // Ignore storage parse/access errors
  }

  window.addEventListener(
    'scroll',
    () => {
      window.clearTimeout(saveTimer);
      saveTimer = window.setTimeout(savePosition, 240);
    },
    { passive: true, signal }
  );
  signal.addEventListener('abort', () => window.clearTimeout(saveTimer), { once: true });
}

/**
 * Enhances non-article prose containers (e.g. custom `/about` MDX content) with heading
 * anchors, external link cues, table styling, abbr tooltips, and code-block controls.
 */
export function initProseEnhancements(
  container: HTMLElement | null,
  signal: AbortSignal
): void {
  if (container) {
    initHeadingAnchors(container, signal);
    initExternalLinks(container);
    initProseTables(container, signal);
    initAbbrTooltips(container, signal);
  }
  initCodeBlocks(signal);
}

/**
 * Enhances rendered article bodies with wavy reading progress tracking,
 * clickable heading permalink anchors, external link cues, and code-block controls.
 */
export function initArticleEnhancements(signal: AbortSignal): void {
  const article = document.getElementById('m3-article-body');
  if (article) {
    initReadingProgress(article, signal);
    initHeadingAnchors(article, signal);
    initExternalLinks(article);
    initProseTables(article, signal);
    initAbbrTooltips(article, signal);
    initReadingResume(article, signal);
  }
  initCodeBlocks(signal);
  initSharePostLink(signal);
}
