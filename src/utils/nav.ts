import { SITE, type NavLink } from '@/data/site';

/**
 * Checks whether a target path matches the current route, mapping `/archive`
 * under `/blog` so archive pages keep the Blog navigation item highlighted.
 */
export function isNavPathActive(pathname: string, href: string): boolean {
  if (href === '/') return pathname === '/' || pathname.startsWith('/layouts/');
  return pathname.startsWith(href) || (href === '/blog' && pathname.startsWith('/archive'));
}

/**
 * Checks whether a navigation entry or any of its nested submenu children is active.
 */
export function isNavItemActive(
  pathname: string,
  item: NavLink | (typeof SITE.nav)[number]
): boolean {
  if (item.href) return isNavPathActive(pathname, item.href);
  return Boolean(item.children?.some((child) => isNavPathActive(pathname, child.href)));
}
