import { getCollection, type CollectionEntry } from 'astro:content';
import { getLocale, tt } from '@/i18n';

export type BlogPost = CollectionEntry<'blog'>;

export async function getPublishedPosts(): Promise<BlogPost[]> {
  const posts = await getCollection('blog', ({ data }) => !data.draft);
  return posts.sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf()
  );
}

export function formatDate(date: Date): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}/${month}/${day}`;
}

export interface PostStats {
  wordCount: number;
  wordCountText: string;
  minutes: number;
  readingTime: string;
}

export function getPostStats(body: string | undefined): PostStats {
  const locale = getLocale();
  if (!body) {
    return {
      wordCount: 0,
      wordCountText: tt('post.wordCount', { count: 0 }),
      minutes: 3,
      readingTime: tt('post.minRead', { min: 3 }),
    };
  }
  const clean = body.replace(/```[\s\S]*?```/g, '').replace(/[#*`>\-\[\]()]/g, '');
  const cjkChars = (clean.match(/[\u4e00-\u9fa5]/g) || []).length;
  const words = clean
    .replace(/[\u4e00-\u9fa5]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  const wordCount = cjkChars + words;
  const minutes = Math.max(1, Math.ceil(cjkChars / 320 + words / 200));
  return {
    wordCount,
    wordCountText: tt('post.wordCount', { count: wordCount.toLocaleString(locale) }),
    minutes,
    readingTime: tt('post.minRead', { min: minutes }),
  };
}

export function estimateReadingTime(body: string | undefined): string {
  return getPostStats(body).readingTime;
}

export function getAllTags(posts: BlogPost[]): { tag: string; count: number }[] {
  const locale = getLocale();
  const map = new Map<string, number>();
  for (const post of posts) {
    for (const tag of post.data.tags) {
      map.set(tag, (map.get(tag) ?? 0) + 1);
    }
  }
  return Array.from(map.entries())
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag, locale));
}

/**
 * Score other posts by shared tags (weight 2) and same category (weight 1),
 * falling back to the most recent posts when nothing overlaps.
 */
export function getRelatedPosts(
  current: BlogPost,
  posts: BlogPost[],
  limit = 3
): BlogPost[] {
  const currentTags = new Set(current.data.tags);
  const scored = posts
    .filter((p) => p.id !== current.id)
    .map((p) => {
      const shared = p.data.tags.filter((t) => currentTags.has(t)).length;
      const sameCat = p.data.category === current.data.category ? 1 : 0;
      return { post: p, score: shared * 2 + sameCat };
    });

  const related = scored
    .filter((s) => s.score > 0)
    .sort(
      (a, b) =>
        b.score - a.score || b.post.data.pubDate.valueOf() - a.post.data.pubDate.valueOf()
    )
    .map((s) => s.post);

  if (related.length < limit) {
    for (const s of scored) {
      if (related.length >= limit) break;
      if (!related.includes(s.post)) related.push(s.post);
    }
  }
  return related.slice(0, limit);
}

export interface YearGroup {
  year: number;
  posts: BlogPost[];
}

/** Group (already sorted) posts by publication year (UTC), newest first. */
export function groupPostsByYear(posts: BlogPost[]): YearGroup[] {
  const map = new Map<number, BlogPost[]>();
  for (const post of posts) {
    const year = post.data.pubDate.getUTCFullYear();
    if (!map.has(year)) map.set(year, []);
    map.get(year)!.push(post);
  }
  return Array.from(map.entries())
    .sort((a, b) => b[0] - a[0])
    .map(([year, list]) => ({ year, posts: list }));
}

export function formatMonthDay(date: Date): string {
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${month}/${day}`;
}

export function getAllCategories(
  posts: BlogPost[]
): { category: string; count: number }[] {
  const map = new Map<string, number>();
  for (const post of posts) {
    const cat = post.data.category;
    map.set(cat, (map.get(cat) ?? 0) + 1);
  }
  return Array.from(map.entries())
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count);
}
