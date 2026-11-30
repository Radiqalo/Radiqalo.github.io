import type { ImageMetadata } from 'astro';

export type AssetSource = ImageMetadata | string;

/** Resolve a string URL/path or static Astro ImageMetadata import to a browser-usable src string. */
export function resolveAssetSrc(asset?: AssetSource): string | undefined {
  if (!asset) return undefined;
  return typeof asset === 'string' ? asset : asset.src;
}

/** Resolve a site-relative or absolute asset into a full public URL for sharing/metadata. */
export function resolvePublicAssetUrl(
  asset: AssetSource | undefined,
  baseUrl: string
): string | undefined {
  const src = resolveAssetSrc(asset);
  if (!src) return undefined;
  try {
    return new URL(src, baseUrl).toString();
  } catch {
    return src;
  }
}
