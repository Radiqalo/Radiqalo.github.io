import { tt } from '@/i18n';
import { bindShapeLoader, createShapeLoaderElement } from '@/utils/morph';

let renderEpoch = 0;

function readThemeVariables() {
  const styles = getComputedStyle(document.documentElement);
  const get = (name: string, fallback: string) => styles.getPropertyValue(name).trim() || fallback;
  const isDark = document.documentElement.getAttribute('data-mode') === 'dark';

  const primary = get('--md-sys-color-primary', isDark ? '#F5B2F8' : '#86468C');
  const primaryContainer = get('--md-sys-color-primary-container', isDark ? '#6B2D72' : '#FFD6FE');
  const onPrimaryContainer = get('--md-sys-color-on-primary-container', isDark ? '#FFD6FE' : '#35003F');
  const secondaryContainer = get('--md-sys-color-secondary-container', isDark ? '#554153' : '#F7DAF2');
  const onSecondaryContainer = get('--md-sys-color-on-secondary-container', isDark ? '#F7DAF2' : '#261626');
  const tertiaryContainer = get('--md-sys-color-tertiary-container', isDark ? '#7E2B1D' : '#FFDAD4');
  const surface = get('--md-sys-color-surface', isDark ? '#0B090B' : '#FFF7FA');
  const surfaceContainer = get('--md-sys-color-surface-container', isDark ? '#161216' : '#F6EAF0');
  const surfaceHigh = get('--md-sys-color-surface-container-high', isDark ? '#1E191E' : '#F0E4EB');
  const onSurface = get('--md-sys-color-on-surface', isDark ? '#F4EAF0' : '#201A1F');
  const onSurfaceVariant = get('--md-sys-color-on-surface-variant', isDark ? '#CABAC4' : '#4E444B');
  const outline = get('--md-sys-color-outline', isDark ? '#8C7E87' : '#80747B');
  const outlineVariant = get('--md-sys-color-outline-variant', isDark ? '#352D33' : '#D2C2CC');
  const fontFamily = get('--md-sys-typescale-body-font', 'sans-serif');

  return {
    darkMode: isDark,
    theme: 'base' as const,
    themeVariables: {
      darkMode: isDark,
      background: surfaceContainer,
      fontFamily,
      fontSize: '14px',
      primaryColor: primaryContainer,
      primaryTextColor: onPrimaryContainer,
      primaryBorderColor: primary,
      secondaryColor: secondaryContainer,
      secondaryTextColor: onSecondaryContainer,
      secondaryBorderColor: outline,
      tertiaryColor: tertiaryContainer,
      tertiaryTextColor: onSurface,
      tertiaryBorderColor: outlineVariant,
      lineColor: outline,
      textColor: onSurface,
      mainBkg: primaryContainer,
      nodeBkg: primaryContainer,
      nodeBorder: primary,
      clusterBkg: surfaceHigh,
      clusterBorder: outlineVariant,
      defaultLinkColor: primary,
      edgeLabelBackground: surface,
      titleColor: onSurface,
      actorBkg: primaryContainer,
      actorBorder: primary,
      actorTextColor: onPrimaryContainer,
      actorLineColor: outlineVariant,
      signalColor: onSurface,
      signalTextColor: onSurface,
      labelBoxBkgColor: surfaceHigh,
      labelBoxBorderColor: outlineVariant,
      labelTextColor: onSurface,
      noteBkgColor: secondaryContainer,
      noteTextColor: onSecondaryContainer,
      noteBorderColor: outline,
      activationBkgColor: surfaceHigh,
      activationBorderColor: primary,
      sectionBkgColor: surfaceContainer,
      altSectionBkgColor: surfaceHigh,
      gridColor: outlineVariant,
      todayLineColor: primary,
      pieTitleTextColor: onSurface,
      pieLegendTextColor: onSurfaceVariant,
      pieStrokeColor: surface,
    },
  };
}

function attachLightboxData(container: HTMLElement): void {
  const svg = container.querySelector('svg');
  if (!svg) return;

  const clone = svg.cloneNode(true) as SVGSVGElement;
  clone.style.maxWidth = 'none';
  clone.style.padding = '16px';

  const vb = svg.viewBox?.baseVal;
  const rect = svg.getBoundingClientRect();
  const baseW = (vb && vb.width > 0 ? vb.width : rect.width) || 800;
  const baseH = (vb && vb.height > 0 ? vb.height : rect.height) || 480;
  const scale = baseW < 960 ? 960 / baseW : 1;

  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('width', String(Math.round(baseW * scale)));
  clone.setAttribute('height', String(Math.round(baseH * scale)));

  const serialized = new XMLSerializer().serializeToString(clone);
  container.dataset.lightboxSrc = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(serialized)}`;
  container.dataset.lightboxAlt = tt('mermaid.alt');
  container.dataset.lightboxCaption = tt('mermaid.caption');
  container.dataset.zoomHint = tt('mermaid.zoomHint');
  container.setAttribute('role', 'button');
  container.setAttribute('tabindex', '0');
  container.setAttribute('aria-label', tt('mermaid.zoomAria'));
}

/**
 * Lazily loads Mermaid when [data-mermaid] blocks are present and re-renders
 * diagrams automatically on theme/dark-mode changes.
 */
export async function initMermaid(signal?: AbortSignal): Promise<void> {
  const containers = Array.from(document.querySelectorAll<HTMLElement>('[data-mermaid]'));
  if (containers.length === 0) return;

  const loaderAbort = new AbortController();
  signal?.addEventListener('abort', () => loaderAbort.abort(), { once: true });

  containers.forEach((el) => {
    const source = el.dataset.mermaidCode ?? el.textContent?.trim() ?? '';
    if (source && !el.dataset.mermaidCode) {
      el.dataset.mermaidCode = source;
    }
    if (source && !el.classList.contains('is-rendered')) {
      const placeholder = document.createElement('div');
      placeholder.className = 'm3-mermaid__loading';
      const loader = createShapeLoaderElement({ size: 24, tone: 'primary', contained: true });
      const text = document.createElement('span');
      text.textContent = tt('mermaid.loading');
      placeholder.append(loader, text);
      el.replaceChildren(placeholder);
      bindShapeLoader(loader, loaderAbort.signal);
    }
  });

  const { default: mermaid } = await import('mermaid');
  loaderAbort.abort();

  containers.forEach((el) => {
    if (el.dataset.mermaidBound) return;
    el.dataset.mermaidBound = 'true';
    el.addEventListener(
      'keydown',
      (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          el.click();
        }
      },
      { signal }
    );
  });

  const renderAll = async () => {
    const epoch = ++renderEpoch;
    const config = readThemeVariables();
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'loose',
      ...config,
    });

    for (let i = 0; i < containers.length; i++) {
      if (signal?.aborted || epoch !== renderEpoch) return;
      const el = containers[i];
      const source = el.dataset.mermaidCode ?? el.textContent?.trim() ?? '';
      if (!source) continue;
      if (!el.dataset.mermaidCode) {
        el.dataset.mermaidCode = source;
      }

      try {
        const id = `m3-mermaid-${epoch}-${i}`;
        const { svg, bindFunctions } = await mermaid.render(id, source);
        if (signal?.aborted || epoch !== renderEpoch) return;
        el.innerHTML = svg;
        bindFunctions?.(el);
        attachLightboxData(el);
        el.classList.add('is-rendered');
        el.classList.remove('is-error');
      } catch {
        el.classList.add('is-error');
        if (!el.classList.contains('is-rendered')) {
          el.textContent = source;
        }
      }
    }
  };

  await renderAll();

  let pendingRender = false;
  const observer = new MutationObserver(() => {
    if (document.documentElement.hasAttribute('data-theme-transition')) {
      pendingRender = true;
      return;
    }
    void renderAll();
  });
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-mode', 'data-theme'],
  });

  window.addEventListener(
    'm3e:theme-transition-end',
    () => {
      if (!pendingRender) return;
      pendingRender = false;
      void renderAll();
    },
    { signal }
  );

  signal?.addEventListener('abort', () => observer.disconnect(), { once: true });
}
