const WHITE_POINT_D65 = [95.047, 100.0, 108.883] as const;

const SRGB_TO_XYZ = [
  [0.41233895, 0.35762064, 0.18051042],
  [0.2126, 0.7152, 0.0722],
  [0.01932141, 0.11916382, 0.95034478],
] as const;

const XYZ_TO_SRGB = [
  [3.2413774792388685, -1.5376652402851851, -0.49885366846268053],
  [-0.9691452513005321, 1.8758853451067872, 0.04156585616912061],
  [0.05562093689691305, -0.20395524564742123, 1.0571799111220335],
] as const;

const XYZ_TO_CAM16RGB = [
  [0.401288, 0.650173, -0.051461],
  [-0.250268, 1.204414, 0.045854],
  [-0.002079, 0.048952, 0.953127],
] as const;

const CAM16RGB_TO_XYZ = [
  [1.8620678, -1.0112547, 0.14918678],
  [0.38752654, 0.62144744, -0.00897398],
  [-0.0158415, -0.03412294, 1.0499644],
] as const;

function clampInt(min: number, max: number, input: number): number {
  return input < min ? min : input > max ? max : Math.round(input);
}

function sanitizeDegrees(degrees: number): number {
  const modded = degrees % 360.0;
  return modded < 0 ? modded + 360.0 : modded;
}

function linearized(rgbComponent: number): number {
  const normalized = rgbComponent / 255.0;
  return normalized <= 0.040449936
    ? (normalized / 12.92) * 100.0
    : Math.pow((normalized + 0.055) / 1.055, 2.4) * 100.0;
}

function delinearized(rgbComponent: number): number {
  const normalized = rgbComponent / 100.0;
  const companded =
    normalized <= 0.0031308
      ? normalized * 12.92
      : 1.055 * Math.pow(Math.max(0, normalized), 1.0 / 2.4) - 0.055;
  return clampInt(0, 255, Math.round(companded * 255.0));
}

function labF(t: number): number {
  const e = 216.0 / 24389.0;
  const kappa = 24389.0 / 27.0;
  return t > e ? Math.cbrt(t) : (kappa * t + 16.0) / 116.0;
}

export function yFromLstar(lstar: number): number {
  return lstar > 8.0
    ? 100.0 * Math.pow((lstar + 16.0) / 116.0, 3.0)
    : (lstar / (24389.0 / 27.0)) * 100.0;
}

export function lstarFromArgb(argb: number): number {
  const r = linearized((argb >> 16) & 255);
  const g = linearized((argb >> 8) & 255);
  const b = linearized(argb & 255);
  const y = SRGB_TO_XYZ[1][0] * r + SRGB_TO_XYZ[1][1] * g + SRGB_TO_XYZ[1][2] * b;
  return 116.0 * labF(y / 100.0) - 16.0;
}

export function argbFromRgb(red: number, green: number, blue: number): number {
  return ((255 << 24) | ((red & 255) << 16) | ((green & 255) << 8) | (blue & 255)) >>> 0;
}

export function hexFromArgb(argb: number): string {
  const r = ((argb >> 16) & 255).toString(16).padStart(2, '0');
  const g = ((argb >> 8) & 255).toString(16).padStart(2, '0');
  const b = (argb & 255).toString(16).padStart(2, '0');
  return `#${r}${g}${b}`.toUpperCase();
}

export function parseHexArgb(hex: string): number | null {
  const cleaned = hex.trim().replace(/^#/, '');
  if (cleaned.length === 3 || cleaned.length === 4) {
    const r = parseInt(cleaned[0] + cleaned[0], 16);
    const g = parseInt(cleaned[1] + cleaned[1], 16);
    const b = parseInt(cleaned[2] + cleaned[2], 16);
    const a = cleaned.length === 4 ? parseInt(cleaned[3] + cleaned[3], 16) : 255;
    if ([r, g, b, a].some(Number.isNaN) || a < 64) return null;
    return argbFromRgb(r, g, b);
  }
  if (cleaned.length === 6 || cleaned.length === 8) {
    const r = parseInt(cleaned.slice(0, 2), 16);
    const g = parseInt(cleaned.slice(2, 4), 16);
    const b = parseInt(cleaned.slice(4, 6), 16);
    const a = cleaned.length === 8 ? parseInt(cleaned.slice(6, 8), 16) : 255;
    if ([r, g, b, a].some(Number.isNaN) || a < 64) return null;
    return argbFromRgb(r, g, b);
  }
  return null;
}

interface ViewingConditions {
  n: number;
  aw: number;
  nbb: number;
  ncb: number;
  c: number;
  nc: number;
  rgbD: [number, number, number];
  fl: number;
  z: number;
}

const DEFAULT_VC: ViewingConditions = (() => {
  const adaptingLuminance = (200.0 / Math.PI) * (yFromLstar(50.0) / 100.0);
  const surround = 2.0;
  const f = 0.8 + surround / 10.0;
  const c = 0.69;
  const nc = f;
  const rW =
    XYZ_TO_CAM16RGB[0][0] * WHITE_POINT_D65[0] +
    XYZ_TO_CAM16RGB[0][1] * WHITE_POINT_D65[1] +
    XYZ_TO_CAM16RGB[0][2] * WHITE_POINT_D65[2];
  const gW =
    XYZ_TO_CAM16RGB[1][0] * WHITE_POINT_D65[0] +
    XYZ_TO_CAM16RGB[1][1] * WHITE_POINT_D65[1] +
    XYZ_TO_CAM16RGB[1][2] * WHITE_POINT_D65[2];
  const bW =
    XYZ_TO_CAM16RGB[2][0] * WHITE_POINT_D65[0] +
    XYZ_TO_CAM16RGB[2][1] * WHITE_POINT_D65[1] +
    XYZ_TO_CAM16RGB[2][2] * WHITE_POINT_D65[2];

  const d = Math.max(0, Math.min(1, f * (1.0 - (1.0 / 3.6) * Math.exp((-adaptingLuminance - 42.0) / 92.0))));
  const rgbD: [number, number, number] = [
    d * (100.0 / rW) + 1.0 - d,
    d * (100.0 / gW) + 1.0 - d,
    d * (100.0 / bW) + 1.0 - d,
  ];
  const k = 1.0 / (5.0 * adaptingLuminance + 1.0);
  const k4 = k * k * k * k;
  const k4F = 1.0 - k4;
  const fl = k4 * adaptingLuminance + 0.1 * k4F * k4F * Math.cbrt(5.0 * adaptingLuminance);
  const n = yFromLstar(50.0) / WHITE_POINT_D65[1];
  const z = 1.48 + Math.sqrt(n);
  const nbb = 0.725 * Math.pow(1.0 / n, 0.2);
  const ncb = nbb;

  const rAF = Math.pow((fl * rgbD[0] * rW) / 100.0, 0.42);
  const gAF = Math.pow((fl * rgbD[1] * gW) / 100.0, 0.42);
  const bAF = Math.pow((fl * rgbD[2] * bW) / 100.0, 0.42);
  const rA = (400.0 * rAF) / (rAF + 27.13);
  const gA = (400.0 * gAF) / (gAF + 27.13);
  const bA = (400.0 * bAF) / (bAF + 27.13);
  const aw = (2.0 * rA + gA + 0.05 * bA - 0.305) * nbb;

  return { n, aw, nbb, ncb, c, nc, rgbD, fl, z };
})();

export interface HctColor {
  hue: number;
  chroma: number;
  tone: number;
}

export function cam16FromInt(argb: number): { hue: number; chroma: number; j: number } {
  const linR = linearized((argb >> 16) & 255);
  const linG = linearized((argb >> 8) & 255);
  const linB = linearized(argb & 255);

  const x = SRGB_TO_XYZ[0][0] * linR + SRGB_TO_XYZ[0][1] * linG + SRGB_TO_XYZ[0][2] * linB;
  const y = SRGB_TO_XYZ[1][0] * linR + SRGB_TO_XYZ[1][1] * linG + SRGB_TO_XYZ[1][2] * linB;
  const z = SRGB_TO_XYZ[2][0] * linR + SRGB_TO_XYZ[2][1] * linG + SRGB_TO_XYZ[2][2] * linB;

  const rT = XYZ_TO_CAM16RGB[0][0] * x + XYZ_TO_CAM16RGB[0][1] * y + XYZ_TO_CAM16RGB[0][2] * z;
  const gT = XYZ_TO_CAM16RGB[1][0] * x + XYZ_TO_CAM16RGB[1][1] * y + XYZ_TO_CAM16RGB[1][2] * z;
  const bT = XYZ_TO_CAM16RGB[2][0] * x + XYZ_TO_CAM16RGB[2][1] * y + XYZ_TO_CAM16RGB[2][2] * z;

  const rD = DEFAULT_VC.rgbD[0] * rT;
  const gD = DEFAULT_VC.rgbD[1] * gT;
  const bD = DEFAULT_VC.rgbD[2] * bT;

  const rAF = Math.pow((DEFAULT_VC.fl * Math.abs(rD)) / 100.0, 0.42);
  const gAF = Math.pow((DEFAULT_VC.fl * Math.abs(gD)) / 100.0, 0.42);
  const bAF = Math.pow((DEFAULT_VC.fl * Math.abs(bD)) / 100.0, 0.42);

  const rA = (Math.sign(rD) * 400.0 * rAF) / (rAF + 27.13);
  const gA = (Math.sign(gD) * 400.0 * gAF) / (gAF + 27.13);
  const bA = (Math.sign(bD) * 400.0 * bAF) / (bAF + 27.13);

  const a = (11.0 * rA + -12.0 * gA + bA) / 11.0;
  const b = (rA + gA - 2.0 * bA) / 9.0;
  const u = (20.0 * rA + 20.0 * gA + 21.0 * bA) / 20.0;
  const p2 = (40.0 * rA + 20.0 * gA + bA) / 20.0;

  const hue = sanitizeDegrees((Math.atan2(b, a) * 180.0) / Math.PI);
  const ac = p2 * DEFAULT_VC.nbb;
  const j = 100.0 * Math.pow(Math.max(0, ac / DEFAULT_VC.aw), DEFAULT_VC.c * DEFAULT_VC.z);

  const huePrime = hue < 20.14 ? hue + 360.0 : hue;
  const eHue = 0.25 * (Math.cos((huePrime * Math.PI) / 180.0 + 2.0) + 3.8);
  const p1 = (50000.0 / 13.0) * eHue * DEFAULT_VC.nc * DEFAULT_VC.ncb;
  const t = (p1 * Math.hypot(a, b)) / (u + 0.305);
  const alpha = Math.pow(Math.max(0, t), 0.9) * Math.pow(1.64 - Math.pow(0.29, DEFAULT_VC.n), 0.73);
  const chroma = alpha * Math.sqrt(Math.max(0, j) / 100.0);

  return { hue, chroma, j };
}

export function hctFromInt(argb: number): HctColor {
  const { hue, chroma } = cam16FromInt(argb);
  return { hue, chroma, tone: lstarFromArgb(argb) };
}

function cam16JchToLinearRgb(
  j: number,
  chroma: number,
  hueDegrees: number
): { linR: number; linG: number; linB: number; y: number } {
  const alpha = chroma === 0 || j === 0 ? 0.0 : chroma / Math.sqrt(j / 100.0);
  const t = Math.pow(
    alpha / Math.pow(1.64 - Math.pow(0.29, DEFAULT_VC.n), 0.73),
    1.0 / 0.9
  );
  const hRad = (hueDegrees * Math.PI) / 180.0;
  const eHue = 0.25 * (Math.cos(hRad + 2.0) + 3.8);
  const ac = DEFAULT_VC.aw * Math.pow(Math.max(0, j) / 100.0, 1.0 / (DEFAULT_VC.c * DEFAULT_VC.z));
  const p1 = eHue * (50000.0 / 13.0) * DEFAULT_VC.nc * DEFAULT_VC.ncb;
  const p2 = ac / DEFAULT_VC.nbb;

  const hSin = Math.sin(hRad);
  const hCos = Math.cos(hRad);
  const gamma =
    (23.0 * (p2 + 0.305) * t) /
    (23.0 * p1 + 11.0 * t * hCos + 108.0 * t * hSin);
  const a = gamma * hCos;
  const b = gamma * hSin;

  const rA = (460.0 * p2 + 451.0 * a + 288.0 * b) / 1403.0;
  const gA = (460.0 * p2 - 891.0 * a - 261.0 * b) / 1403.0;
  const bA = (460.0 * p2 - 220.0 * a - 6300.0 * b) / 1403.0;

  const inverseComp = (v: number): number => {
    const absV = Math.min(399.9999, Math.abs(v));
    const cBase = Math.max(0, (27.13 * absV) / (400.0 - absV));
    return Math.sign(v) * (100.0 / DEFAULT_VC.fl) * Math.pow(cBase, 1.0 / 0.42);
  };

  const rF = inverseComp(rA) / DEFAULT_VC.rgbD[0];
  const gF = inverseComp(gA) / DEFAULT_VC.rgbD[1];
  const bF = inverseComp(bA) / DEFAULT_VC.rgbD[2];

  const x = CAM16RGB_TO_XYZ[0][0] * rF + CAM16RGB_TO_XYZ[0][1] * gF + CAM16RGB_TO_XYZ[0][2] * bF;
  const y = CAM16RGB_TO_XYZ[1][0] * rF + CAM16RGB_TO_XYZ[1][1] * gF + CAM16RGB_TO_XYZ[1][2] * bF;
  const z = CAM16RGB_TO_XYZ[2][0] * rF + CAM16RGB_TO_XYZ[2][1] * gF + CAM16RGB_TO_XYZ[2][2] * bF;

  const linR = XYZ_TO_SRGB[0][0] * x + XYZ_TO_SRGB[0][1] * y + XYZ_TO_SRGB[0][2] * z;
  const linG = XYZ_TO_SRGB[1][0] * x + XYZ_TO_SRGB[1][1] * y + XYZ_TO_SRGB[1][2] * z;
  const linB = XYZ_TO_SRGB[2][0] * x + XYZ_TO_SRGB[2][1] * y + XYZ_TO_SRGB[2][2] * z;

  return { linR, linG, linB, y };
}

function findInGamutAtChroma(
  hue: number,
  chroma: number,
  targetY: number
): { linR: number; linG: number; linB: number } | null {
  let low = 0.0;
  let high = 100.0;
  for (let i = 0; i < 24; i++) {
    const mid = (low + high) * 0.5;
    const { y } = cam16JchToLinearRgb(mid, chroma, hue);
    if (y < targetY) {
      low = mid;
    } else {
      high = mid;
    }
  }
  const jSolved = (low + high) * 0.5;
  const candidate = cam16JchToLinearRgb(jSolved, chroma, hue);
  const eps = 0.02;
  if (
    candidate.linR >= -eps &&
    candidate.linR <= 100.0 + eps &&
    candidate.linG >= -eps &&
    candidate.linG <= 100.0 + eps &&
    candidate.linB >= -eps &&
    candidate.linB <= 100.0 + eps
  ) {
    return candidate;
  }
  return null;
}

/**
 * Solves Google HCT `(hue, chroma, tone)` into the closest in-gamut sRGB ARGB color
 * preserving perceptual lightness `tone` while maximizing chroma up to the target.
 */
export function solveHctToInt(hueDegrees: number, chroma: number, tone: number): number {
  if (tone <= 0.0001) return 0xff000000;
  if (tone >= 99.9999) return 0xffffffff;

  const hue = sanitizeDegrees(hueDegrees);
  const targetY = yFromLstar(tone);

  const full = findInGamutAtChroma(hue, Math.max(0, chroma), targetY);
  if (full) {
    return argbFromRgb(
      delinearized(full.linR),
      delinearized(full.linG),
      delinearized(full.linB)
    );
  }

  let lowC = 0.0;
  let highC = Math.max(0, chroma);
  let best = findInGamutAtChroma(hue, 0, targetY) ?? { linR: targetY, linG: targetY, linB: targetY };

  for (let i = 0; i < 20; i++) {
    const midC = (lowC + highC) * 0.5;
    const sample = findInGamutAtChroma(hue, midC, targetY);
    if (sample) {
      best = sample;
      lowC = midC;
    } else {
      highC = midC;
    }
  }

  return argbFromRgb(
    delinearized(best.linR),
    delinearized(best.linG),
    delinearized(best.linB)
  );
}

class TonalPalette {
  private cache = new Map<number, string>();
  readonly hue: number;
  readonly chroma: number;

  constructor(hue: number, chroma: number) {
    this.hue = hue;
    this.chroma = chroma;
  }

  tone(toneValue: number): string {
    let hex = this.cache.get(toneValue);
    if (!hex) {
      hex = hexFromArgb(solveHctToInt(this.hue, this.chroma, toneValue));
      this.cache.set(toneValue, hex);
    }
    return hex;
  }
}

export const DEFAULT_CUSTOM_HUE = 329;

/**
 * HCT chroma curve calibrated directly to the 5 built-in presets in `themes.css`:
 * Terracotta (37° -> 51), Forest (158° -> 36), Ocean (210° -> 36),
 * Indigo (279° -> 56), and Berry (329° -> 48).
 */
const PRESET_HCT_CHROMA_ANCHORS: ReadonlyArray<readonly [hue: number, chroma: number]> = [
  [0, 49],
  [37, 51],
  [95, 32],
  [158, 36],
  [210, 36],
  [279, 56],
  [329, 48],
  [360, 49],
];

export function getPresetAlignedChroma(hueDegrees: number): number {
  const h = ((hueDegrees % 360) + 360) % 360;
  for (let i = 0; i < PRESET_HCT_CHROMA_ANCHORS.length - 1; i++) {
    const [h0, c0] = PRESET_HCT_CHROMA_ANCHORS[i];
    const [h1, c1] = PRESET_HCT_CHROMA_ANCHORS[i + 1];
    if (h >= h0 && h <= h1) {
      const span = h1 - h0 || 1;
      const t = (h - h0) / span;
      const eased = t * t * (3 - 2 * t);
      return c0 + (c1 - c0) * eased;
    }
  }
  return 48;
}

export function normalizeHue(hueDegrees: number): number {
  const rounded = ((Math.round(hueDegrees) % 360) + 360) % 360;
  return rounded === 0 && hueDegrees >= 360 ? 360 : rounded;
}

export function seedHexFromHue(hueDegrees: number): string {
  const hue = sanitizeDegrees(hueDegrees);
  return hexFromArgb(solveHctToInt(hue, getPresetAlignedChroma(hue), 40));
}

export const DEFAULT_CUSTOM_SEED = seedHexFromHue(DEFAULT_CUSTOM_HUE);

export function normalizeSeedHex(
  input: string | null | undefined,
  fallback = DEFAULT_CUSTOM_SEED
): string {
  const argb = input ? parseHexArgb(input) : null;
  if (argb !== null) return hexFromArgb(argb);
  const fallbackArgb = parseHexArgb(fallback) ?? 0xff6750a4;
  return hexFromArgb(fallbackArgb);
}

export interface CustomHctTheme {
  seedHex: string;
  swatchHex: string;
  hue: number;
  chroma: number;
  cssText: string;
}

/**
 * Derives complete Light and Dark Material Design 3 surface & accent tokens
 * from a Seed hex color (or explicit HCT Hue) calibrated to the preset tonal palettes.
 */
export function buildCustomHctTheme(seedInput?: string | null, explicitHue?: number): CustomHctTheme {
  const seedHex = normalizeSeedHex(seedInput);
  const seedArgb = parseHexArgb(seedHex) ?? 0xff86468c;
  const seedHct = hctFromInt(seedArgb);
  const hue = explicitHue !== undefined ? sanitizeDegrees(explicitHue) : seedHct.hue;
  const primaryChroma = getPresetAlignedChroma(hue);

  const primary = new TonalPalette(hue, primaryChroma);
  const secondary = new TonalPalette(hue, 16);
  const tertiary = new TonalPalette(sanitizeDegrees(hue + 60), 26);
  const error = new TonalPalette(25, 84);
  const neutral = new TonalPalette(hue, 6);
  const neutralVariant = new TonalPalette(hue, 8);

  const swatchHex = primary.tone(40);

  const lightVars = [
    `--md-sys-color-primary:${primary.tone(40)}`,
    `--md-sys-color-on-primary:${primary.tone(100)}`,
    `--md-sys-color-primary-container:${primary.tone(90)}`,
    `--md-sys-color-on-primary-container:${primary.tone(10)}`,
    `--md-sys-color-secondary:${secondary.tone(40)}`,
    `--md-sys-color-on-secondary:${secondary.tone(100)}`,
    `--md-sys-color-secondary-container:${secondary.tone(90)}`,
    `--md-sys-color-on-secondary-container:${secondary.tone(10)}`,
    `--md-sys-color-tertiary:${tertiary.tone(40)}`,
    `--md-sys-color-on-tertiary:${tertiary.tone(100)}`,
    `--md-sys-color-tertiary-container:${tertiary.tone(90)}`,
    `--md-sys-color-on-tertiary-container:${tertiary.tone(10)}`,
    `--md-sys-color-error:${error.tone(40)}`,
    `--md-sys-color-on-error:${error.tone(100)}`,
    `--md-sys-color-error-container:${error.tone(90)}`,
    `--md-sys-color-on-error-container:${error.tone(10)}`,
    `--md-sys-color-surface:${neutral.tone(98)}`,
    `--md-sys-color-surface-dim:${neutral.tone(87)}`,
    `--md-sys-color-surface-bright:${neutral.tone(98)}`,
    `--md-sys-color-surface-container-lowest:${neutral.tone(100)}`,
    `--md-sys-color-surface-container-low:${neutral.tone(96)}`,
    `--md-sys-color-surface-container:${neutral.tone(94)}`,
    `--md-sys-color-surface-container-high:${neutral.tone(92)}`,
    `--md-sys-color-surface-container-highest:${neutral.tone(90)}`,
    `--md-sys-color-on-surface:${neutral.tone(10)}`,
    `--md-sys-color-on-surface-variant:${neutralVariant.tone(30)}`,
    `--md-sys-color-outline:${neutralVariant.tone(50)}`,
    `--md-sys-color-outline-variant:${neutralVariant.tone(80)}`,
    `--md-sys-color-inverse-surface:${neutral.tone(20)}`,
    `--md-sys-color-inverse-on-surface:${neutral.tone(95)}`,
    `--md-sys-color-inverse-primary:${primary.tone(80)}`,
  ].join(';');

  const darkVars = [
    `--md-sys-color-primary:${primary.tone(80)}`,
    `--md-sys-color-on-primary:${primary.tone(20)}`,
    `--md-sys-color-primary-container:${primary.tone(30)}`,
    `--md-sys-color-on-primary-container:${primary.tone(90)}`,
    `--md-sys-color-secondary:${secondary.tone(80)}`,
    `--md-sys-color-on-secondary:${secondary.tone(20)}`,
    `--md-sys-color-secondary-container:${secondary.tone(30)}`,
    `--md-sys-color-on-secondary-container:${secondary.tone(90)}`,
    `--md-sys-color-tertiary:${tertiary.tone(80)}`,
    `--md-sys-color-on-tertiary:${tertiary.tone(20)}`,
    `--md-sys-color-tertiary-container:${tertiary.tone(30)}`,
    `--md-sys-color-on-tertiary-container:${tertiary.tone(90)}`,
    `--md-sys-color-error:${error.tone(80)}`,
    `--md-sys-color-on-error:${error.tone(20)}`,
    `--md-sys-color-error-container:${error.tone(30)}`,
    `--md-sys-color-on-error-container:${error.tone(90)}`,
    `--md-sys-color-surface:${neutral.tone(2.5)}`,
    `--md-sys-color-surface-dim:${neutral.tone(2.5)}`,
    `--md-sys-color-surface-bright:${neutral.tone(16.5)}`,
    `--md-sys-color-surface-container-lowest:${neutral.tone(1.2)}`,
    `--md-sys-color-surface-container-low:${neutral.tone(4.5)}`,
    `--md-sys-color-surface-container:${neutral.tone(6.2)}`,
    `--md-sys-color-surface-container-high:${neutral.tone(9.8)}`,
    `--md-sys-color-surface-container-highest:${neutral.tone(14.2)}`,
    `--md-sys-color-on-surface:${neutral.tone(93)}`,
    `--md-sys-color-on-surface-variant:${neutralVariant.tone(77)}`,
    `--md-sys-color-outline:${neutralVariant.tone(55)}`,
    `--md-sys-color-outline-variant:${neutralVariant.tone(20)}`,
    `--md-sys-color-inverse-surface:${neutral.tone(93)}`,
    `--md-sys-color-inverse-on-surface:${neutral.tone(10)}`,
    `--md-sys-color-inverse-primary:${primary.tone(40)}`,
  ].join(';');

  const cssText =
    `html[data-theme='custom']:not([data-mode='dark']){${lightVars}}` +
    `html[data-theme='custom'][data-mode='dark']{${darkVars}}`;

  return {
    seedHex,
    swatchHex,
    hue: Math.round(hue) % 360,
    chroma: primaryChroma,
    cssText,
  };
}
