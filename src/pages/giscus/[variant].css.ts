import type { APIRoute } from 'astro';

type ThemeId = 'berry' | 'ocean' | 'terracotta' | 'forest' | 'indigo';
type ThemeMode = 'light' | 'dark';

interface M3Palette {
  primary: string;
  onPrimary: string;
  primaryContainer: string;
  onPrimaryContainer: string;
  secondary: string;
  secondaryContainer: string;
  onSecondaryContainer: string;
  tertiary: string;
  tertiaryContainer: string;
  onTertiaryContainer: string;
  error: string;
  errorContainer: string;
  surface: string;
  surfaceContainerLowest: string;
  surfaceContainerLow: string;
  surfaceContainer: string;
  surfaceContainerHigh: string;
  surfaceContainerHighest: string;
  onSurface: string;
  onSurfaceVariant: string;
  outline: string;
  outlineVariant: string;
}

const PALETTES: Record<ThemeId, Record<ThemeMode, M3Palette>> = {
  berry: {
    light: {
      primary: '#86468C',
      onPrimary: '#FFFFFF',
      primaryContainer: '#FFD6FE',
      onPrimaryContainer: '#36003E',
      secondary: '#6E586B',
      secondaryContainer: '#F7DAF2',
      onSecondaryContainer: '#271626',
      tertiary: '#9E4332',
      tertiaryContainer: '#FFDAD4',
      onTertiaryContainer: '#3F0A03',
      error: '#BA1A1A',
      errorContainer: '#FFDAD6',
      surface: '#FFF7FA',
      surfaceContainerLowest: '#FFFFFF',
      surfaceContainerLow: '#FCF0F6',
      surfaceContainer: '#F6EAF0',
      surfaceContainerHigh: '#F0E4EB',
      surfaceContainerHighest: '#EADEE5',
      onSurface: '#201A1F',
      onSurfaceVariant: '#4E444B',
      outline: '#80737C',
      outlineVariant: '#D2C2CC',
    },
    dark: {
      primary: '#F5B2F8',
      onPrimary: '#51145A',
      primaryContainer: '#6B2D72',
      onPrimaryContainer: '#FFD6FE',
      secondary: '#DABFD6',
      secondaryContainer: '#554153',
      onSecondaryContainer: '#F7DAF2',
      tertiary: '#FFB4A7',
      tertiaryContainer: '#7E2B1D',
      onTertiaryContainer: '#FFDAD4',
      error: '#FFB4AB',
      errorContainer: '#93000A',
      surface: '#0B090B',
      surfaceContainerLowest: '#050405',
      surfaceContainerLow: '#120E12',
      surfaceContainer: '#161216',
      surfaceContainerHigh: '#1E191E',
      surfaceContainerHighest: '#282228',
      onSurface: '#F4EAF0',
      onSurfaceVariant: '#CABAC4',
      outline: '#8C7E87',
      outlineVariant: '#352D33',
    },
  },
  ocean: {
    light: {
      primary: '#006874',
      onPrimary: '#FFFFFF',
      primaryContainer: '#9EEFFD',
      onPrimaryContainer: '#001F24',
      secondary: '#4A6267',
      secondaryContainer: '#CDE7EC',
      onSecondaryContainer: '#051F23',
      tertiary: '#8B4A60',
      tertiaryContainer: '#FFD9E2',
      onTertiaryContainer: '#39071C',
      error: '#BA1A1A',
      errorContainer: '#FFDAD6',
      surface: '#F5FAFB',
      surfaceContainerLowest: '#FFFFFF',
      surfaceContainerLow: '#EFF5F6',
      surfaceContainer: '#E9EFF0',
      surfaceContainerHigh: '#E3E9EA',
      surfaceContainerHighest: '#DEE3E5',
      onSurface: '#171D1E',
      onSurfaceVariant: '#3F484A',
      outline: '#6F797A',
      outlineVariant: '#BFC8CA',
    },
    dark: {
      primary: '#82D3E0',
      onPrimary: '#00363D',
      primaryContainer: '#004F58',
      onPrimaryContainer: '#9EEFFD',
      secondary: '#B1CBD0',
      secondaryContainer: '#334B4F',
      onSecondaryContainer: '#CDE7EC',
      tertiary: '#FFB1C8',
      tertiaryContainer: '#6F3348',
      onTertiaryContainer: '#FFD9E2',
      error: '#FFB4AB',
      errorContainer: '#93000A',
      surface: '#070B0C',
      surfaceContainerLowest: '#030506',
      surfaceContainerLow: '#0D1314',
      surfaceContainer: '#111718',
      surfaceContainerHigh: '#181F21',
      surfaceContainerHighest: '#21292B',
      onSurface: '#E7EDF0',
      onSurfaceVariant: '#B6C2C5',
      outline: '#7E888B',
      outlineVariant: '#2A3336',
    },
  },
  terracotta: {
    light: {
      primary: '#9C4221',
      onPrimary: '#FFFFFF',
      primaryContainer: '#FFDBD0',
      onPrimaryContainer: '#390C00',
      secondary: '#77574D',
      secondaryContainer: '#FFDBD0',
      onSecondaryContainer: '#2C160E',
      tertiary: '#6C5D2F',
      tertiaryContainer: '#F5E1A7',
      onTertiaryContainer: '#231B00',
      error: '#BA1A1A',
      errorContainer: '#FFDAD6',
      surface: '#FFF8F6',
      surfaceContainerLowest: '#FFFFFF',
      surfaceContainerLow: '#FFF0EB',
      surfaceContainer: '#FCEAE4',
      surfaceContainerHigh: '#F6E4DF',
      surfaceContainerHighest: '#F0DFD9',
      onSurface: '#231917',
      onSurfaceVariant: '#53433F',
      outline: '#85736E',
      outlineVariant: '#D8C2BC',
    },
    dark: {
      primary: '#FFB59E',
      onPrimary: '#5D1900',
      primaryContainer: '#7D2C0D',
      onPrimaryContainer: '#FFDBD0',
      secondary: '#E7BDB1',
      secondaryContainer: '#5D4037',
      onSecondaryContainer: '#FFDBD0',
      tertiary: '#D8C58D',
      tertiaryContainer: '#534519',
      onTertiaryContainer: '#F5E1A7',
      error: '#FFB4AB',
      errorContainer: '#93000A',
      surface: '#0C0807',
      surfaceContainerLowest: '#060403',
      surfaceContainerLow: '#140E0C',
      surfaceContainer: '#18110F',
      surfaceContainerHigh: '#211815',
      surfaceContainerHighest: '#2B201C',
      onSurface: '#F6E8E3',
      onSurfaceVariant: '#CDB8B1',
      outline: '#8F7C76',
      outlineVariant: '#382B27',
    },
  },
  forest: {
    light: {
      primary: '#2B6A46',
      onPrimary: '#FFFFFF',
      primaryContainer: '#B0F1C4',
      onPrimaryContainer: '#002110',
      secondary: '#4F6354',
      secondaryContainer: '#D1E8D5',
      onSecondaryContainer: '#0C1F13',
      tertiary: '#3A6470',
      tertiaryContainer: '#BEEAF7',
      onTertiaryContainer: '#001F27',
      error: '#BA1A1A',
      errorContainer: '#FFDAD6',
      surface: '#F6FBF5',
      surfaceContainerLowest: '#FFFFFF',
      surfaceContainerLow: '#F0F5EF',
      surfaceContainer: '#EAEFE9',
      surfaceContainerHigh: '#E4EAE4',
      surfaceContainerHighest: '#DFE4DE',
      onSurface: '#171D19',
      onSurfaceVariant: '#414942',
      outline: '#717972',
      outlineVariant: '#C0C9C0',
    },
    dark: {
      primary: '#95D5A9',
      onPrimary: '#00391D',
      primaryContainer: '#0D512F',
      onPrimaryContainer: '#B0F1C4',
      secondary: '#B5CCB9',
      secondaryContainer: '#384B3D',
      onSecondaryContainer: '#D1E8D5',
      tertiary: '#A2CDDA',
      tertiaryContainer: '#214C57',
      onTertiaryContainer: '#BEEAF7',
      error: '#FFB4AB',
      errorContainer: '#93000A',
      surface: '#070B08',
      surfaceContainerLowest: '#030604',
      surfaceContainerLow: '#0E130F',
      surfaceContainer: '#121813',
      surfaceContainerHigh: '#1A211B',
      surfaceContainerHighest: '#222B24',
      onSurface: '#E8EDE7',
      onSurfaceVariant: '#B8C3B9',
      outline: '#7F8A80',
      outlineVariant: '#2B342D',
    },
  },
  indigo: {
    light: {
      primary: '#4355B9',
      onPrimary: '#FFFFFF',
      primaryContainer: '#DEE0FF',
      onPrimaryContainer: '#000D5F',
      secondary: '#5B5D72',
      secondaryContainer: '#E0E1F9',
      onSecondaryContainer: '#181A2C',
      tertiary: '#77536D',
      tertiaryContainer: '#FFD7F1',
      onTertiaryContainer: '#2D1227',
      error: '#BA1A1A',
      errorContainer: '#FFDAD6',
      surface: '#FBF8FF',
      surfaceContainerLowest: '#FFFFFF',
      surfaceContainerLow: '#F5F2FA',
      surfaceContainer: '#EFECF5',
      surfaceContainerHigh: '#E9E7EF',
      surfaceContainerHighest: '#E3E1E9',
      onSurface: '#1B1B21',
      onSurfaceVariant: '#46464F',
      outline: '#767680',
      outlineVariant: '#C6C5D0',
    },
    dark: {
      primary: '#BAC3FF',
      onPrimary: '#092289',
      primaryContainer: '#293CA0',
      onPrimaryContainer: '#DEE0FF',
      secondary: '#C4C5DD',
      secondaryContainer: '#434559',
      onSecondaryContainer: '#E0E1F9',
      tertiary: '#E6BAD8',
      tertiaryContainer: '#5E3C55',
      onTertiaryContainer: '#FFD7F1',
      error: '#FFB4AB',
      errorContainer: '#93000A',
      surface: '#090A0E',
      surfaceContainerLowest: '#040507',
      surfaceContainerLow: '#101117',
      surfaceContainer: '#14151C',
      surfaceContainerHigh: '#1C1D26',
      surfaceContainerHighest: '#252732',
      onSurface: '#ECEAF2',
      onSurfaceVariant: '#BEBECD',
      outline: '#858593',
      outlineVariant: '#30313D',
    },
  },
};

const SYNTAX_LIGHT = `
  --color-prettylights-syntax-comment: #6e7781;
  --color-prettylights-syntax-constant: #0550ae;
  --color-prettylights-syntax-entity: #8250df;
  --color-prettylights-syntax-storage-modifier-import: #24292f;
  --color-prettylights-syntax-entity-tag: #116329;
  --color-prettylights-syntax-keyword: #cf222e;
  --color-prettylights-syntax-string: #0a3069;
  --color-prettylights-syntax-variable: #953800;
  --color-prettylights-syntax-brackethighlighter-unmatched: #82071e;
  --color-prettylights-syntax-invalid-illegal-text: #f6f8fa;
  --color-prettylights-syntax-invalid-illegal-bg: #82071e;
  --color-prettylights-syntax-carriage-return-text: #f6f8fa;
  --color-prettylights-syntax-carriage-return-bg: #cf222e;
  --color-prettylights-syntax-string-regexp: #116329;
  --color-prettylights-syntax-markup-list: #3b2300;
  --color-prettylights-syntax-markup-heading: #0550ae;
  --color-prettylights-syntax-markup-italic: #24292f;
  --color-prettylights-syntax-markup-bold: #24292f;
  --color-prettylights-syntax-markup-deleted-text: #82071e;
  --color-prettylights-syntax-markup-deleted-bg: #ffebe9;
  --color-prettylights-syntax-markup-inserted-text: #116329;
  --color-prettylights-syntax-markup-inserted-bg: #dafbe1;
  --color-prettylights-syntax-markup-changed-text: #953800;
  --color-prettylights-syntax-markup-changed-bg: #ffd8b5;
  --color-prettylights-syntax-markup-ignored-text: #eaeef2;
  --color-prettylights-syntax-markup-ignored-bg: #0550ae;
  --color-prettylights-syntax-meta-diff-range: #8250df;
  --color-prettylights-syntax-brackethighlighter-angle: #57606a;
  --color-prettylights-syntax-sublimelinter-gutter-mark: #8c959f;
  --color-prettylights-syntax-constant-other-reference-link: #0a3069;`;

const SYNTAX_DARK = `
  --color-prettylights-syntax-comment: #768390;
  --color-prettylights-syntax-constant: #6cb6ff;
  --color-prettylights-syntax-entity: #dcbdfb;
  --color-prettylights-syntax-storage-modifier-import: #adbac7;
  --color-prettylights-syntax-entity-tag: #8ddb8c;
  --color-prettylights-syntax-keyword: #f47067;
  --color-prettylights-syntax-string: #96d0ff;
  --color-prettylights-syntax-variable: #f69d50;
  --color-prettylights-syntax-brackethighlighter-unmatched: #e5534b;
  --color-prettylights-syntax-invalid-illegal-text: #cdd9e5;
  --color-prettylights-syntax-invalid-illegal-bg: #922323;
  --color-prettylights-syntax-carriage-return-text: #cdd9e5;
  --color-prettylights-syntax-carriage-return-bg: #ad2e2c;
  --color-prettylights-syntax-string-regexp: #8ddb8c;
  --color-prettylights-syntax-markup-list: #eac55f;
  --color-prettylights-syntax-markup-heading: #316dca;
  --color-prettylights-syntax-markup-italic: #adbac7;
  --color-prettylights-syntax-markup-bold: #adbac7;
  --color-prettylights-syntax-markup-deleted-text: #ffd8d3;
  --color-prettylights-syntax-markup-deleted-bg: #78191b;
  --color-prettylights-syntax-markup-inserted-text: #b4f1b4;
  --color-prettylights-syntax-markup-inserted-bg: #1b4721;
  --color-prettylights-syntax-markup-changed-text: #ffddb0;
  --color-prettylights-syntax-markup-changed-bg: #682d0f;
  --color-prettylights-syntax-markup-ignored-text: #adbac7;
  --color-prettylights-syntax-markup-ignored-bg: #255ab2;
  --color-prettylights-syntax-meta-diff-range: #dcbdfb;
  --color-prettylights-syntax-brackethighlighter-angle: #768390;
  --color-prettylights-syntax-sublimelinter-gutter-mark: #545d68;
  --color-prettylights-syntax-constant-other-reference-link: #96d0ff;`;

function buildGiscusCss(theme: ThemeId, mode: ThemeMode): string {
  const p = PALETTES[theme][mode];
  const isDark = mode === 'dark';
  const cardBg = isDark ? p.surfaceContainerHigh : p.surfaceContainerLow;
  const chromeBg = isDark ? p.surfaceContainerHighest : p.surfaceContainerHigh;
  const editorBg = isDark ? p.surfaceContainer : p.surfaceContainerLowest;
  const menuBg = isDark
    ? `color-mix(in srgb, ${p.surfaceContainerHigh} 90%, transparent)`
    : `color-mix(in srgb, ${p.surfaceContainerHigh} 88%, transparent)`;
  const menuBorder = isDark
    ? 'rgb(255 255 255 / 0.1)'
    : `color-mix(in srgb, ${p.outlineVariant} 48%, rgb(255 255 255 / 0.4))`;
  const menuShadow = isDark
    ? 'inset 0 0 0 1px rgb(255 255 255 / 0.05), 0 14px 34px -6px rgb(0 0 0 / 0.46)'
    : 'inset 0 0 0 1px rgb(255 255 255 / 0.28), 0 12px 30px -8px rgb(0 0 0 / 0.14)';
  const menuTileBg = isDark
    ? `color-mix(in srgb, ${p.surfaceContainer} 76%, transparent)`
    : `color-mix(in srgb, ${p.surfaceContainerLowest} 74%, transparent)`;
  const syntax = isDark ? SYNTAX_DARK : SYNTAX_LIGHT;
  const loaderUrl = isDark
    ? 'https://github.com/images/modules/pulls/progressive-disclosure-line-dark.svg'
    : 'https://github.com/images/modules/pulls/progressive-disclosure-line.svg';
  const loadingGif = isDark
    ? 'https://github.githubassets.com/images/mona-loading-dimmed.gif'
    : 'https://github.githubassets.com/images/mona-loading-default.gif';

  return `/*! Material 3 Expressive Giscus Theme (${theme}-${mode}) */
main,
#__next main[data-theme] {
  color-scheme: ${mode};
  font-family: system-ui, -apple-system, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
  --m3-spring-spatial: cubic-bezier(0.34, 1.56, 0.64, 1);
  --m3-spring-expressive: cubic-bezier(0.38, 1.21, 0.22, 1);
  --m3-spring-fast: cubic-bezier(0.2, 1.4, 0.4, 1);
  --m3-emphasized: cubic-bezier(0.2, 0, 0, 1);
${syntax}
  --color-btn-text: ${p.onSurface};
  --color-btn-bg: ${p.surfaceContainerHigh};
  --color-btn-border: color-mix(in srgb, ${p.outlineVariant} 65%, transparent);
  --color-btn-shadow: none;
  --color-btn-inset-shadow: none;
  --color-btn-hover-bg: ${p.surfaceContainerHighest};
  --color-btn-hover-border: ${p.outline};
  --color-btn-active-bg: ${p.secondaryContainer};
  --color-btn-active-border: ${p.outline};
  --color-btn-selected-bg: ${p.secondaryContainer};

  --color-btn-primary-text: ${p.onPrimary};
  --color-btn-primary-bg: ${p.primary};
  --color-btn-primary-border: ${p.primary};
  --color-btn-primary-shadow: none;
  --color-btn-primary-inset-shadow: none;
  --color-btn-primary-hover-bg: color-mix(in srgb, ${p.primary} 90%, ${p.onPrimary});
  --color-btn-primary-hover-border: ${p.primary};
  --color-btn-primary-selected-bg: ${p.primary};
  --color-btn-primary-selected-shadow: none;
  --color-btn-primary-disabled-text: color-mix(in srgb, ${p.onSurface} 38%, transparent);
  --color-btn-primary-disabled-bg: color-mix(in srgb, ${p.onSurface} 12%, transparent);
  --color-btn-primary-disabled-border: transparent;

  --color-action-list-item-default-hover-bg: color-mix(in srgb, ${p.primary} 10%, transparent);
  --color-segmented-control-bg: ${p.surfaceContainerHigh};
  --color-segmented-control-button-bg: ${p.surfaceContainerLowest};
  --color-segmented-control-button-selected-border: ${p.outlineVariant};

  --color-fg-default: ${p.onSurface};
  --color-fg-muted: ${p.onSurfaceVariant};
  --color-fg-subtle: ${p.outline};
  --color-canvas-default: transparent;
  --color-canvas-overlay: ${p.surfaceContainerHigh};
  --color-canvas-inset: ${editorBg};
  --color-canvas-subtle: ${cardBg};
  --color-border-default: ${p.outlineVariant};
  --color-border-muted: color-mix(in srgb, ${p.outlineVariant} 65%, transparent);
  --color-neutral-muted: color-mix(in srgb, ${p.outline} 20%, transparent);

  --color-accent-fg: ${p.primary};
  --color-accent-emphasis: ${p.primary};
  --color-accent-muted: color-mix(in srgb, ${p.primary} 42%, transparent);
  --color-accent-subtle: ${p.primaryContainer};

  --color-success-fg: ${isDark ? '#8ddb8c' : '#1a7f37'};
  --color-attention-fg: ${isDark ? '#e3b341' : '#9a6700'};
  --color-attention-muted: ${isDark ? 'rgba(227, 179, 65, 0.4)' : 'rgba(212, 167, 44, 0.4)'};
  --color-attention-subtle: ${isDark ? 'rgba(227, 179, 65, 0.14)' : '#fff8c5'};
  --color-danger-fg: ${p.error};
  --color-danger-muted: color-mix(in srgb, ${p.error} 45%, transparent);
  --color-danger-subtle: ${p.errorContainer};
  --color-primer-shadow-inset: none;
  --color-scale-gray-1: ${p.surfaceContainerHighest};
  --color-scale-gray-7: ${p.surfaceContainerHighest};
  --color-scale-blue-1: ${p.primaryContainer};
  --color-scale-blue-8: ${p.primaryContainer};
  --color-social-reaction-bg-hover: ${p.surfaceContainerHighest};
  --color-social-reaction-bg-reacted-hover: ${p.primaryContainer};
}

#__next main[data-theme] .pagination-loader-container {
  background-image: url(${loaderUrl});
}

#__next main[data-theme] .gsc-loading-image {
  background-image: url(${loadingGif});
}

/* Overall rhythm & headings */
#__next main[data-theme] .gsc-main {
  gap: 1.25rem;
}

#__next main[data-theme] .gsc-comments {
  gap: 1rem;
}

#__next main[data-theme] .gsc-header {
  padding: 0 0.25rem;
}

#__next main[data-theme] .gsc-comments-count,
#__next main[data-theme] .gsc-reactions-count {
  font-weight: 700;
  letter-spacing: -0.01em;
}

#__next main[data-theme] .gsc-timeline {
  gap: 0.5rem;
}

/* M3 Expressive Connected Button Group: Sort Control (Oldest / Newest) */
#__next main[data-theme] .BtnGroup {
  --_cg-gap: 2px;
  --_cg-outer: 20px;
  --_cg-inner: 8px;
  --_cg-hover: 12px;
  --_cg-active: 4px;
  --_cg-px: 14px;
  --_cg-nudge: 3px;
  display: inline-flex;
  align-items: center;
  gap: var(--_cg-gap);
  padding: 0;
  border: none;
  border-radius: 0;
  background-color: transparent;
}

#__next main[data-theme] .BtnGroup .BtnGroup-item {
  --_cg-ss: var(--_cg-inner);
  --_cg-se: var(--_cg-inner);
  --_cg-ee: var(--_cg-inner);
  --_cg-es: var(--_cg-inner);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 2rem;
  padding: 0 var(--_cg-px);
  border: none;
  border-radius: 0;
  border-start-start-radius: var(--_cg-ss);
  border-start-end-radius: var(--_cg-se);
  border-end-end-radius: var(--_cg-ee);
  border-end-start-radius: var(--_cg-es);
  font-size: 0.78rem;
  font-weight: 600;
  color: ${p.onSurfaceVariant};
  background-color: ${chromeBg};
  transition:
    border-radius 220ms var(--m3-spring-fast),
    padding-inline 260ms var(--m3-spring-spatial),
    background-color 160ms ease,
    color 160ms ease,
    transform 260ms var(--m3-spring-spatial);
}

#__next main[data-theme] .BtnGroup .BtnGroup-item .btn {
  padding: 0;
  border: none;
  border-radius: inherit;
  background-color: transparent;
  color: inherit;
  box-shadow: none;
  transform: none;
  line-height: 1;
  font-size: inherit;
  font-weight: inherit;
}

#__next main[data-theme] .BtnGroup .BtnGroup-item .btn:hover:not(:disabled),
#__next main[data-theme] .BtnGroup .BtnGroup-item .btn:active:not(:disabled) {
  background-color: transparent;
  box-shadow: none;
  transform: none;
  border-radius: inherit;
}

@media (hover: hover) {
  #__next main[data-theme] .BtnGroup .BtnGroup-item:hover {
    --_cg-ss: var(--_cg-hover);
    --_cg-se: var(--_cg-hover);
    --_cg-ee: var(--_cg-hover);
    --_cg-es: var(--_cg-hover);
    padding-inline: calc(var(--_cg-px) + var(--_cg-nudge) * 0.5);
  }

  #__next main[data-theme] .BtnGroup .BtnGroup-item:hover:not(.BtnGroup-item--selected) {
    color: ${p.onSurface};
    background-color: ${p.surfaceContainerHighest};
  }

  #__next main[data-theme] .BtnGroup .BtnGroup-item:has(+ .BtnGroup-item:hover) {
    padding-inline-end: calc(var(--_cg-px) - var(--_cg-nudge));
  }

  #__next main[data-theme] .BtnGroup .BtnGroup-item:hover + .BtnGroup-item {
    padding-inline-start: calc(var(--_cg-px) - var(--_cg-nudge));
  }
}

#__next main[data-theme] .BtnGroup .BtnGroup-item:active {
  --_cg-ss: var(--_cg-active);
  --_cg-se: var(--_cg-active);
  --_cg-ee: var(--_cg-active);
  --_cg-es: var(--_cg-active);
  padding-inline: calc(var(--_cg-px) + var(--_cg-nudge) * 0.5);
  transform: scale(0.965);
}

#__next main[data-theme] .BtnGroup .BtnGroup-item:has(+ .BtnGroup-item:active) {
  padding-inline-end: calc(var(--_cg-px) - var(--_cg-nudge));
}

#__next main[data-theme] .BtnGroup .BtnGroup-item:active + .BtnGroup-item {
  padding-inline-start: calc(var(--_cg-px) - var(--_cg-nudge));
}

#__next main[data-theme] .BtnGroup .BtnGroup-item.BtnGroup-item--selected {
  --_cg-ss: var(--_cg-outer);
  --_cg-se: var(--_cg-outer);
  --_cg-ee: var(--_cg-outer);
  --_cg-es: var(--_cg-outer);
  color: ${p.onSecondaryContainer};
  background-color: ${p.secondaryContainer};
  font-weight: 700;
}

#__next main[data-theme] .BtnGroup .BtnGroup-item:first-child {
  --_cg-ss: var(--_cg-outer);
  --_cg-es: var(--_cg-outer);
}

#__next main[data-theme] .BtnGroup .BtnGroup-item:last-child {
  --_cg-se: var(--_cg-outer);
  --_cg-ee: var(--_cg-outer);
}

/* Main comment composer container */
#__next main[data-theme] .gsc-comment-box:not(.gsc-comment-box-is-reply) {
  border-radius: 24px;
  border: 1px solid color-mix(in srgb, ${p.outlineVariant} 65%, transparent);
  background-color: ${cardBg};
  overflow: visible;
  transition:
    border-color 220ms var(--m3-emphasized),
    box-shadow 260ms var(--m3-emphasized),
    background-color 220ms var(--m3-emphasized);
}

#__next main[data-theme] .gsc-comment-box:not(.gsc-comment-box-is-reply):focus-within {
  border-color: color-mix(in srgb, ${p.primary} 60%, transparent);
  box-shadow: 0 4px 18px color-mix(in srgb, ${p.primary} 12%, transparent);
}

/* M3 Expressive Connected Button Group: Composer Tabs (Write / Preview) + Toolbar */
#__next main[data-theme] .gsc-comment-box-tabs {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  min-height: 3.35rem;
  box-sizing: border-box;
  padding: 0.55rem 0.75rem;
  border-top: none;
  border-top-left-radius: 23px;
  border-top-right-radius: 23px;
  border-start-start-radius: 23px;
  border-start-end-radius: 23px;
  border-end-start-radius: 0;
  border-end-end-radius: 0;
  background-color: ${chromeBg};
  border-bottom: 1px solid color-mix(in srgb, ${p.outlineVariant} 50%, transparent);
}

#__next main[data-theme] .gsc-comment-box-tabs > div:first-child {
  --_cg-gap: 2px;
  --_cg-outer: 20px;
  --_cg-inner: 8px;
  --_cg-hover: 12px;
  --_cg-active: 4px;
  --_cg-px: 15px;
  --_cg-nudge: 3px;
  display: inline-flex;
  align-items: center;
  gap: var(--_cg-gap);
  margin: 0;
  padding: 0;
  border: none;
  border-radius: 0;
  background-color: transparent;
}

#__next main[data-theme] .gsc-comment-box-tabs > div:first-child button {
  --_cg-ss: var(--_cg-inner);
  --_cg-se: var(--_cg-inner);
  --_cg-ee: var(--_cg-inner);
  --_cg-es: var(--_cg-inner);
  margin: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 2.125rem;
  padding: 0 var(--_cg-px);
  border: none;
  border-radius: 0;
  border-start-start-radius: var(--_cg-ss);
  border-start-end-radius: var(--_cg-se);
  border-end-end-radius: var(--_cg-ee);
  border-end-start-radius: var(--_cg-es);
  line-height: 1;
  font-size: 0.8125rem;
  font-weight: 600;
  color: ${p.onSurfaceVariant};
  background-color: ${cardBg};
  transition:
    border-radius 220ms var(--m3-spring-fast),
    padding-inline 260ms var(--m3-spring-spatial),
    background-color 180ms var(--m3-emphasized),
    color 180ms var(--m3-emphasized),
    transform 260ms var(--m3-spring-spatial);
}

@media (hover: hover) {
  #__next main[data-theme] .gsc-comment-box-tabs > div:first-child button:hover {
    --_cg-ss: var(--_cg-hover);
    --_cg-se: var(--_cg-hover);
    --_cg-ee: var(--_cg-hover);
    --_cg-es: var(--_cg-hover);
    padding-inline: calc(var(--_cg-px) + var(--_cg-nudge) * 0.5);
  }

  #__next main[data-theme] .gsc-comment-box-tabs > div:first-child button:hover:not(.color-bg-canvas) {
    color: ${p.onSurface};
    background-color: ${p.surfaceContainerHighest};
  }

  #__next main[data-theme] .gsc-comment-box-tabs > div:first-child button:has(+ button:hover) {
    padding-inline-end: calc(var(--_cg-px) - var(--_cg-nudge));
  }

  #__next main[data-theme] .gsc-comment-box-tabs > div:first-child button:hover + button {
    padding-inline-start: calc(var(--_cg-px) - var(--_cg-nudge));
  }
}

#__next main[data-theme] .gsc-comment-box-tabs > div:first-child button:active {
  --_cg-ss: var(--_cg-active);
  --_cg-se: var(--_cg-active);
  --_cg-ee: var(--_cg-active);
  --_cg-es: var(--_cg-active);
  padding-inline: calc(var(--_cg-px) + var(--_cg-nudge) * 0.5);
  transform: scale(0.965);
}

#__next main[data-theme] .gsc-comment-box-tabs > div:first-child button:has(+ button:active) {
  padding-inline-end: calc(var(--_cg-px) - var(--_cg-nudge));
}

#__next main[data-theme] .gsc-comment-box-tabs > div:first-child button:active + button {
  padding-inline-start: calc(var(--_cg-px) - var(--_cg-nudge));
}

#__next main[data-theme] .gsc-comment-box-tabs > div:first-child button.color-bg-canvas {
  --_cg-ss: var(--_cg-outer);
  --_cg-se: var(--_cg-outer);
  --_cg-ee: var(--_cg-outer);
  --_cg-es: var(--_cg-outer);
  background-color: ${p.primaryContainer};
  color: ${p.onPrimaryContainer};
  font-weight: 700;
}

#__next main[data-theme] .gsc-comment-box-tabs > div:first-child button:first-child {
  --_cg-ss: var(--_cg-outer);
  --_cg-es: var(--_cg-outer);
}

#__next main[data-theme] .gsc-comment-box-tabs > div:first-child button:last-child {
  --_cg-se: var(--_cg-outer);
  --_cg-ee: var(--_cg-outer);
}

/* Markdown formatting toolbar buttons */
#__next main[data-theme] .gsc-comment-box-md-toolbar {
  margin: 0;
  gap: 2px;
  animation: m3-toolbar-in 200ms var(--m3-emphasized) both;
}

@keyframes m3-toolbar-in {
  from {
    opacity: 0;
    transform: scale(0.9);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

#__next main[data-theme] .gsc-toolbar-item {
  width: 2rem;
  height: 2rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 16px;
  color: ${p.onSurfaceVariant};
  transition:
    background-color 180ms var(--m3-emphasized),
    color 180ms var(--m3-emphasized),
    border-radius 240ms var(--m3-spring-spatial),
    transform 240ms var(--m3-spring-spatial);
}

#__next main[data-theme] .gsc-toolbar-item:hover {
  background-color: ${p.surfaceContainerHighest};
  color: ${p.primary};
  transform: translateY(-1px);
}

#__next main[data-theme] .gsc-toolbar-item:active {
  border-radius: 10px;
  background-color: ${p.secondaryContainer};
  color: ${p.onSecondaryContainer};
  transform: scale(0.92);
}

/* Editor body, focus expansion & smooth Write <-> Preview transition */
#__next main[data-theme] .gsc-comment-box-main {
  margin: 0.75rem 0.75rem 0.5rem;
}

#__next main[data-theme] .gsc-comment-box-write {
  border-radius: 16px;
  border: 1px solid color-mix(in srgb, ${p.outlineVariant} 70%, transparent);
  background-color: ${editorBg};
  overflow: hidden;
  animation: m3-panel-in 220ms var(--m3-emphasized) both;
  transition:
    border-color 200ms var(--m3-emphasized),
    box-shadow 220ms var(--m3-emphasized);
}

#__next main[data-theme] .gsc-comment-box-write:focus-within {
  border-color: ${p.primary};
  box-shadow: 0 0 0 2px color-mix(in srgb, ${p.primary} 24%, transparent);
}

#__next main[data-theme] .gsc-comment-box-textarea {
  display: block;
  min-height: 114px;
  padding: 0.85rem 1rem;
  border: none;
  border-radius: 0;
  border-start-start-radius: 0;
  border-start-end-radius: 0;
  border-end-start-radius: 0;
  border-end-end-radius: 0;
  background-color: transparent;
  line-height: 1.65;
  transition: min-height 280ms var(--m3-spring-expressive);
}

#__next main[data-theme] .gsc-comment-box-textarea:focus {
  outline: none;
  min-height: 144px;
  background-color: transparent;
  box-shadow: none;
}

#__next main[data-theme] .gsc-comment-box-textarea-extras {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  min-height: 34px;
  box-sizing: border-box;
  border: none;
  border-top: 1px dashed color-mix(in srgb, ${p.outlineVariant} 55%, transparent);
  border-radius: 0;
  border-end-start-radius: 0;
  border-end-end-radius: 0;
  background-color: color-mix(in srgb, ${cardBg} 70%, transparent);
  padding: 0 0.85rem;
  font-size: 0.75rem;
}

#__next main[data-theme] .gsc-comment-box-preview {
  min-height: 150px;
  box-sizing: border-box;
  padding: 0.85rem 1rem;
  border-radius: 16px;
  border: 1px solid color-mix(in srgb, ${p.outlineVariant} 65%, transparent);
  background-color: ${editorBg};
  animation: m3-panel-in 220ms var(--m3-emphasized) both;
}

@keyframes m3-panel-in {
  from {
    opacity: 0;
    transform: translateY(4px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

#__next main[data-theme] .gsc-comment-box-bottom {
  padding: 0.25rem 0.75rem 0.75rem;
  margin: 0;
  gap: 0.75rem;
}

#__next main[data-theme] .gsc-comment-box-buttons {
  gap: 0.5rem;
}

/* Expressive Pill -> Squircle Morph Buttons */
#__next main[data-theme] .btn,
#__next main[data-theme] .gsc-direct-reaction-button,
#__next main[data-theme] .gsc-social-reaction-summary-item,
#__next main[data-theme] .gsc-upvote-button {
  border-radius: 20px;
  font-weight: 600;
  transition:
    background-color 200ms var(--m3-emphasized),
    border-color 200ms var(--m3-emphasized),
    color 200ms var(--m3-emphasized),
    box-shadow 220ms var(--m3-emphasized),
    border-radius 280ms var(--m3-spring-spatial),
    transform 260ms var(--m3-spring-spatial);
}

#__next main[data-theme] .btn {
  padding: 0.45rem 1.15rem;
  box-shadow: none;
}

#__next main[data-theme] .btn:disabled,
#__next main[data-theme] .btn.btn-primary:disabled {
  box-shadow: none;
  transform: none;
  cursor: not-allowed;
}

#__next main[data-theme] .btn:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 2px 8px color-mix(in srgb, ${p.onSurface} 10%, transparent);
}

#__next main[data-theme] .btn:active:not(:disabled) {
  border-radius: 12px;
  box-shadow: none;
  transform: scale(0.96);
}

#__next main[data-theme] .btn.btn-primary {
  padding: 0.48rem 1.3rem;
  box-shadow: none;
}

#__next main[data-theme] .btn.btn-primary:hover:not(:disabled) {
  box-shadow: 0 2px 8px color-mix(in srgb, ${p.primary} 28%, transparent);
  transform: translateY(-1px);
}

#__next main[data-theme] .btn.btn-primary:active:not(:disabled) {
  border-radius: 12px;
  box-shadow: none;
  transform: scale(0.96);
}

/* Centered Reaction Chips & Frosted M3 Dropdown Menu */
#__next main[data-theme] .gsc-reactions {
  gap: 0.4rem;
}

#__next main[data-theme] .gsc-direct-reaction-buttons {
  align-items: center;
}

#__next main[data-theme] .gsc-direct-reaction-button,
#__next main[data-theme] .gsc-social-reaction-summary-item,
#__next main[data-theme] .gsc-upvote-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.28rem;
  height: 28px;
  min-height: 28px;
  padding: 0 0.65rem;
  line-height: 1;
  vertical-align: middle;
  border-radius: 14px;
  border: 1px solid color-mix(in srgb, ${p.outlineVariant} 65%, transparent);
}

#__next main[data-theme] .gsc-direct-reaction-button-emoji {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: auto;
  height: auto;
  font-size: 0.9rem;
  line-height: 1;
}

#__next main[data-theme] .gsc-social-reaction-summary-item-count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-inline-start: 0;
  padding: 0;
  font-size: 0.78rem;
  line-height: 1;
}

#__next main[data-theme] .gsc-direct-reaction-button:hover:not(:disabled),
#__next main[data-theme] .gsc-social-reaction-summary-item:hover:not(:disabled),
#__next main[data-theme] .gsc-upvote-button:hover:not(:disabled) {
  transform: translateY(-1px);
  border-color: ${p.outline};
}

#__next main[data-theme] .gsc-direct-reaction-button:active:not(:disabled),
#__next main[data-theme] .gsc-social-reaction-summary-item:active:not(:disabled),
#__next main[data-theme] .gsc-upvote-button:active:not(:disabled) {
  border-radius: 10px;
  transform: scale(0.92);
}

#__next main[data-theme] .gsc-social-reaction-summary-item.has-reacted,
#__next main[data-theme] .gsc-upvote-button.has-upvoted {
  border-radius: 10px;
  background-color: ${p.primaryContainer};
  border-color: color-mix(in srgb, ${p.primary} 50%, transparent);
  color: ${p.onPrimaryContainer};
}

#__next main[data-theme] .gsc-reactions-button {
  width: 28px;
  height: 28px;
  min-height: 28px;
  padding: 0;
  gap: 0;
  border-radius: 14px;
  border: 1px solid color-mix(in srgb, ${p.outlineVariant} 60%, transparent);
  background-color: ${chromeBg};
  transition:
    background-color 180ms var(--m3-emphasized),
    border-radius 240ms var(--m3-spring-spatial),
    transform 240ms var(--m3-spring-spatial);
}

#__next main[data-theme] .gsc-reactions-button:hover {
  background-color: ${p.surfaceContainerHighest};
  transform: scale(1.06);
}

#__next main[data-theme] .gsc-reactions-button:active {
  border-radius: 10px;
  transform: scale(0.94);
}

#__next main[data-theme] .gsc-reactions-popover {
  width: 204px;
  padding: 0.45rem;
  margin-top: 0;
  border-radius: 20px;
  border: 1px solid ${menuBorder};
  background-color: ${menuBg};
  backdrop-filter: blur(24px) saturate(1.25);
  -webkit-backdrop-filter: blur(24px) saturate(1.25);
  box-shadow: ${menuShadow};
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition:
    opacity 180ms var(--m3-emphasized),
    transform 240ms var(--m3-spring-spatial),
    visibility 0s linear 180ms;
}

#__next main[data-theme] .gsc-reactions-popover.bottom {
  top: calc(100% + 0.5rem);
  bottom: auto;
  inset-inline-start: 0;
  transform-origin: top left;
  transform: translateY(-6px) scale(0.94);
}

#__next main[data-theme] .gsc-reactions-popover.bottom.right {
  inset-inline-start: auto;
  inset-inline-end: 0;
  transform-origin: top right;
}

#__next main[data-theme] .gsc-reactions-popover.top {
  bottom: calc(100% + 0.5rem);
  top: auto;
  inset-inline-start: 0;
  transform-origin: bottom left;
  transform: translateY(6px) scale(0.94);
}

#__next main[data-theme] .gsc-reactions-popover.top.right {
  inset-inline-start: auto;
  inset-inline-end: 0;
  transform-origin: bottom right;
}

#__next main[data-theme] .gsc-reactions-popover:before,
#__next main[data-theme] .gsc-reactions-popover:after,
#__next main[data-theme] .gsc-reactions-popover.open:before,
#__next main[data-theme] .gsc-reactions-popover.open:after {
  display: none;
}

#__next main[data-theme] .gsc-reactions-popover.open {
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
  transform: translateY(0) scale(1);
  transition:
    opacity 180ms var(--m3-emphasized),
    transform 240ms var(--m3-spring-spatial),
    visibility 0s linear 0s;
}

#__next main[data-theme] .gsc-reactions-popover > p {
  margin: 0.15rem 0.35rem 0.35rem;
  font-size: 0.75rem;
  font-weight: 600;
  color: ${p.onSurfaceVariant};
}

#__next main[data-theme] .gsc-reactions-popover > .border-t {
  margin: 0.25rem 0.2rem 0.4rem;
  border-top: 1px solid color-mix(in srgb, ${p.outlineVariant} 50%, transparent);
}

#__next main[data-theme] .gsc-reactions-popover > .m-2 {
  margin: 0;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 4px;
}

#__next main[data-theme] .gsc-emoji-button {
  width: 100%;
  height: 2.35rem;
  margin: 0;
  padding: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 14px;
  background-color: ${menuTileBg};
  transition:
    background-color 150ms ease,
    border-radius 220ms var(--m3-spring-fast),
    transform 220ms var(--m3-spring-spatial);
}

#__next main[data-theme] .gsc-emoji-button:hover {
  background-color: ${p.surfaceContainerHighest};
  border-radius: 18px;
  transform: scale(1.06);
}

#__next main[data-theme] .gsc-emoji-button:active {
  border-radius: 8px;
  transform: scale(0.92);
}

#__next main[data-theme] .gsc-emoji-button.has-reacted {
  border-radius: 12px;
  background-color: ${p.primaryContainer};
  color: ${p.onPrimaryContainer};
}

#__next main[data-theme] .gsc-emoji-button .gsc-emoji {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
  font-size: 1.05rem;
  transition: transform 200ms var(--m3-spring-spatial);
}

#__next main[data-theme] .gsc-emoji-button:hover .gsc-emoji,
#__next main[data-theme] .gsc-emoji-button:focus .gsc-emoji {
  transform: scale(1.15);
}

/* M3 Expressive Segmented Comment List Cards */
#__next main[data-theme] .gsc-comment > div {
  border-radius: 12px;
  border: 1px solid color-mix(in srgb, ${p.outlineVariant} 60%, transparent);
  background-color: ${cardBg};
  transition:
    border-color 220ms var(--m3-emphasized),
    box-shadow 240ms var(--m3-emphasized),
    transform 260ms var(--m3-spring-expressive);
}

#__next main[data-theme] .gsc-timeline > .gsc-comment:first-child > div {
  border-top-left-radius: 24px;
  border-top-right-radius: 24px;
  border-start-start-radius: 24px;
  border-start-end-radius: 24px;
}

#__next main[data-theme] .gsc-timeline > .gsc-comment:last-child > div {
  border-bottom-left-radius: 24px;
  border-bottom-right-radius: 24px;
  border-end-start-radius: 24px;
  border-end-end-radius: 24px;
}

#__next main[data-theme] .gsc-comment > div:hover {
  border-color: color-mix(in srgb, ${p.outline} 70%, transparent);
  box-shadow: 0 4px 14px color-mix(in srgb, ${p.onSurface} 7%, transparent);
}

#__next main[data-theme] .gsc-comment-header {
  padding: 0.9rem 1.1rem 0.5rem;
}

#__next main[data-theme] .gsc-comment-author-avatar img {
  border-radius: 9999px;
  border: 2px solid color-mix(in srgb, ${p.primary} 28%, transparent);
  transition: transform 280ms var(--m3-spring-spatial);
}

#__next main[data-theme] .gsc-comment > div:hover .gsc-comment-author-avatar img {
  transform: scale(1.06);
}

#__next main[data-theme] .gsc-comment-content {
  padding: 0.35rem 1.1rem 0.9rem;
  line-height: 1.7;
}

#__next main[data-theme] .gsc-comment-footer {
  padding: 0 1.1rem 0.85rem;
}

/* Nested Replies & Inline Reply Box */
#__next main[data-theme] .gsc-comment:not(.gsc-reply-box) .gsc-replies {
  border-bottom-left-radius: inherit;
  border-bottom-right-radius: inherit;
  border-end-start-radius: inherit;
  border-end-end-radius: inherit;
  background-color: ${chromeBg};
  border-top: 1px solid color-mix(in srgb, ${p.outlineVariant} 50%, transparent);
  padding: 0.45rem 0;
}

#__next main[data-theme] .gsc-reply-box {
  background-color: ${chromeBg};
  border-top: 1px solid color-mix(in srgb, ${p.outlineVariant} 50%, transparent);
  border-bottom-left-radius: inherit;
  border-bottom-right-radius: inherit;
  border-end-start-radius: inherit;
  border-end-end-radius: inherit;
  padding: 0.75rem 1rem;
}

#__next main[data-theme] .gsc-reply-box button,
#__next main[data-theme] .gsc-reply-box input {
  border-radius: 9999px;
  border-start-start-radius: 9999px;
  border-start-end-radius: 9999px;
  border-end-start-radius: 9999px;
  border-end-end-radius: 9999px;
  padding: 0.5rem 1.05rem;
  border: 1px solid color-mix(in srgb, ${p.outlineVariant} 70%, transparent);
  background-color: ${editorBg};
  color: ${p.onSurfaceVariant};
  transition:
    background-color 180ms var(--m3-emphasized),
    border-color 180ms var(--m3-emphasized),
    color 180ms var(--m3-emphasized),
    box-shadow 180ms var(--m3-emphasized),
    border-radius 240ms var(--m3-spring-spatial),
    transform 220ms var(--m3-spring-spatial);
}

#__next main[data-theme] .gsc-reply-box button:hover,
#__next main[data-theme] .gsc-reply-box input:hover {
  border-color: ${p.outline};
  background-color: ${cardBg};
  color: ${p.onSurface};
}

#__next main[data-theme] .gsc-reply-box button:active {
  border-radius: 14px;
  border-start-start-radius: 14px;
  border-start-end-radius: 14px;
  border-end-start-radius: 14px;
  border-end-end-radius: 14px;
  transform: scale(0.99);
}

#__next main[data-theme] .gsc-reply-box button:focus,
#__next main[data-theme] .gsc-reply-box input:focus {
  outline: none;
  border-color: ${p.primary};
  box-shadow: 0 0 0 2px color-mix(in srgb, ${p.primary} 24%, transparent);
}

/* Pagination & Inline Markdown Code */
#__next main[data-theme] .gsc-pagination-button {
  border-radius: 9999px;
  padding: 0.45rem 1.15rem;
}

#__next main[data-theme] .markdown pre {
  border-radius: 16px;
  border: 1px solid color-mix(in srgb, ${p.outlineVariant} 55%, transparent);
}

#__next main[data-theme] .markdown :not(pre) > code {
  border-radius: 6px;
  padding: 0.15em 0.4em;
}

@media (prefers-reduced-motion: reduce) {
  #__next main[data-theme] .BtnGroup,
  #__next main[data-theme] .gsc-comment-box-tabs > div:first-child {
    --_cg-nudge: 0px;
  }

  #__next main[data-theme] *,
  #__next main[data-theme] *::before,
  #__next main[data-theme] *::after {
    transition: none !important;
    animation: none !important;
  }

  #__next main[data-theme] .BtnGroup .BtnGroup-item:active,
  #__next main[data-theme] .gsc-comment-box-tabs > div:first-child button:active,
  #__next main[data-theme] .gsc-toolbar-item:hover,
  #__next main[data-theme] .gsc-toolbar-item:active,
  #__next main[data-theme] .btn:hover,
  #__next main[data-theme] .btn:active,
  #__next main[data-theme] .gsc-direct-reaction-button:hover,
  #__next main[data-theme] .gsc-direct-reaction-button:active,
  #__next main[data-theme] .gsc-social-reaction-summary-item:hover,
  #__next main[data-theme] .gsc-social-reaction-summary-item:active,
  #__next main[data-theme] .gsc-upvote-button:hover,
  #__next main[data-theme] .gsc-upvote-button:active,
  #__next main[data-theme] .gsc-reactions-button:hover,
  #__next main[data-theme] .gsc-reactions-button:active,
  #__next main[data-theme] .gsc-emoji-button:hover,
  #__next main[data-theme] .gsc-emoji-button:hover .gsc-emoji,
  #__next main[data-theme] .gsc-emoji-button:focus .gsc-emoji,
  #__next main[data-theme] .gsc-reply-box button:active,
  #__next main[data-theme] .gsc-comment > div:hover .gsc-comment-author-avatar img {
    transform: none !important;
  }
}
`;
}

const VARIANT_ENTRIES = (Object.keys(PALETTES) as ThemeId[]).flatMap((theme) =>
  (['light', 'dark'] as const).map((mode) => ({
    variant: `${theme}-${mode}`,
    theme,
    mode,
  }))
);

const VARIANT_MAP = new Map(VARIANT_ENTRIES.map((entry) => [entry.variant, entry]));

export function getStaticPaths() {
  return VARIANT_ENTRIES.map(({ variant }) => ({
    params: { variant },
  }));
}

export const GET: APIRoute = ({ params }) => {
  const entry = params.variant ? VARIANT_MAP.get(params.variant) : undefined;
  if (!entry) {
    return new Response('Not found', { status: 404 });
  }

  return new Response(buildGiscusCss(entry.theme, entry.mode), {
    headers: {
      'Content-Type': 'text/css; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': 'public, max-age=300, must-revalidate',
    },
  });
};
