import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

export interface GitHubRepoData {
  fullName: string;
  description?: string;
  stars: number;
  forks: number;
  language?: string;
  languageColor?: string;
  license?: string;
  topics: string[];
  url: string;
  homepage?: string;
  archived?: boolean;
}

interface CacheEntry {
  fetchedAt: number;
  data: GitHubRepoData;
}

const CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const REQUEST_TIMEOUT_MS = 3500;
const CACHE_PATH = path.resolve(process.cwd(), 'node_modules/.cache/m3e-github-repos.json');

const memoryCache = new Map<string, GitHubRepoData | null>();
let diskCachePromise: Promise<Record<string, CacheEntry>> | null = null;
let writeQueue: Promise<void> = Promise.resolve();

export const GITHUB_LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: '#3178c6',
  JavaScript: '#f1e05a',
  Astro: '#ff5a03',
  CSS: '#663399',
  SCSS: '#c6538c',
  HTML: '#e34c26',
  Python: '#3572a5',
  Rust: '#dea584',
  Go: '#00add8',
  Java: '#b07219',
  Kotlin: '#a97bff',
  Swift: '#f05138',
  'C++': '#f34b7d',
  C: '#555555',
  'C#': '#178600',
  Vue: '#41b883',
  Svelte: '#ff3e00',
  Shell: '#89e051',
  Dart: '#00b4ab',
  Ruby: '#701516',
  PHP: '#4f5d95',
  MDX: '#fcb32c',
  Markdown: '#083fa1',
};

export function getLanguageColor(language?: string, fallback?: string): string | undefined {
  if (fallback) return fallback;
  if (!language) return undefined;
  return GITHUB_LANGUAGE_COLORS[language] ?? '#8b949e';
}

export function formatRepoCount(value?: number): string | undefined {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) return undefined;
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1).replace(/\.0$/, '')}m`;
  if (value >= 1000) return `${(value / 1000).toFixed(value >= 100_000 ? 0 : 1).replace(/\.0$/, '')}k`;
  return String(Math.round(value));
}

async function loadDiskCache(): Promise<Record<string, CacheEntry>> {
  if (!diskCachePromise) {
    diskCachePromise = readFile(CACHE_PATH, 'utf8')
      .then((raw) => JSON.parse(raw) as Record<string, CacheEntry>)
      .catch(() => ({}));
  }
  return diskCachePromise;
}

function persistDiskCache(cache: Record<string, CacheEntry>): void {
  writeQueue = writeQueue
    .then(async () => {
      await mkdir(path.dirname(CACHE_PATH), { recursive: true });
      await writeFile(CACHE_PATH, JSON.stringify(cache, null, 2), 'utf8');
    })
    .catch(() => {});
}

export async function fetchGitHubRepo(
  repo: string,
  options: { fetch?: boolean } = {}
): Promise<GitHubRepoData | null> {
  const normalized = repo.trim().replace(/^https?:\/\/github\.com\//i, '').replace(/\/+$/, '');
  if (!/^[^/\s]+\/[^/\s]+$/.test(normalized)) return null;

  if (memoryCache.has(normalized)) {
    return memoryCache.get(normalized) ?? null;
  }

  const diskCache = await loadDiskCache();
  const cached = diskCache[normalized];
  if (cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
    memoryCache.set(normalized, cached.data);
    return cached.data;
  }

  if (options.fetch === false) {
    const stale = cached?.data ?? null;
    memoryCache.set(normalized, stale);
    return stale;
  }

  try {
    const token = process.env.GITHUB_TOKEN;
    const headers: Record<string, string> = {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'm3e-blog-repocard',
    };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const res = await fetch(`https://api.github.com/repos/${normalized}`, {
      headers,
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });

    if (!res.ok) {
      const stale = cached?.data ?? null;
      memoryCache.set(normalized, stale);
      return stale;
    }

    const raw = (await res.json()) as {
      full_name?: string;
      description?: string | null;
      stargazers_count?: number;
      forks_count?: number;
      language?: string | null;
      license?: { spdx_id?: string | null; name?: string | null } | null;
      topics?: string[];
      html_url?: string;
      homepage?: string | null;
      archived?: boolean;
    };

    const data: GitHubRepoData = {
      fullName: raw.full_name || normalized,
      description: raw.description ?? undefined,
      stars: typeof raw.stargazers_count === 'number' ? raw.stargazers_count : 0,
      forks: typeof raw.forks_count === 'number' ? raw.forks_count : 0,
      language: raw.language ?? undefined,
      languageColor: getLanguageColor(raw.language ?? undefined),
      license:
        raw.license?.spdx_id && raw.license.spdx_id !== 'NOASSERTION'
          ? raw.license.spdx_id
          : undefined,
      topics: Array.isArray(raw.topics) ? raw.topics : [],
      url: raw.html_url || `https://github.com/${normalized}`,
      homepage: raw.homepage || undefined,
      archived: Boolean(raw.archived),
    };

    memoryCache.set(normalized, data);
    diskCache[normalized] = { fetchedAt: Date.now(), data };
    persistDiskCache(diskCache);
    return data;
  } catch {
    const stale = cached?.data ?? null;
    memoryCache.set(normalized, stale);
    return stale;
  }
}
