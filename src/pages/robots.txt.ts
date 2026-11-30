import type { APIContext } from 'astro';
import { SITE_URL } from '@/data/site';

export function GET(context: APIContext) {
  const sitemapUrl = new URL('sitemap-index.xml', context.site ?? SITE_URL);
  return new Response(
    `User-agent: *\nAllow: /\n\nSitemap: ${sitemapUrl.href}\n`,
    {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
      },
    }
  );
}
