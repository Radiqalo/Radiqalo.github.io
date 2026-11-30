import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { SITE, SITE_URL } from '@/data/site';
import { getLocale } from '@/i18n';
import { getPublishedPosts } from '@/utils/posts';

export async function GET(context: APIContext) {
  const posts = await getPublishedPosts();
  return rss({
    title: SITE.title,
    description: SITE.description,
    site: context.site ?? SITE_URL,
    trailingSlash: false,
    items: posts.map((post) => ({
      title: post.data.title,
      pubDate: post.data.pubDate,
      description: post.data.description,
      link: `/blog/${post.id}`,
      categories: [post.data.category, ...post.data.tags],
    })),
    customData: `<language>${getLocale().toLowerCase()}</language>`,
  });
}
