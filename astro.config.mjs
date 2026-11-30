// @ts-check
import { readFileSync } from 'node:fs';
import { defineConfig, passthroughImageService } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import remarkAlerts from './src/utils/remarkAlerts';
import remarkMermaid from './src/utils/remarkMermaid';
import shikiCodeEnhancements from './src/utils/shikiCodeEnhancements';

/** @type {{ site?: string; base?: string }} */
const siteConfig = JSON.parse(
  readFileSync(new URL('./site.config.json', import.meta.url), 'utf8')
);

const site = siteConfig.site?.trim() || 'https://m3e-blog.example.com';
const base = siteConfig.base?.trim() || undefined;

export default defineConfig({
  site,
  ...(base ? { base } : {}),
  integrations: [mdx(), sitemap({ filter: (page) => !new URL(page).pathname.startsWith('/layouts/') })],
  // Default to passthrough so astro:assets works without requiring native sharp binaries.
  // Remove this option and add `sharp` to dependencies if you want build-time raster transcoding.
  image: {
    service: passthroughImageService(),
  },
  markdown: {
    remarkPlugins: [remarkMath, remarkAlerts, remarkMermaid],
    rehypePlugins: [rehypeKatex],
    shikiConfig: {
      themes: {
        light: 'github-light',
        dark: 'github-dark',
      },
      // Preload embedded languages (e.g. YAML frontmatter inside Markdown code blocks).
      // @astrojs/markdown-remark's .d.ts narrows `langs` to `LanguageRegistration[]`, while runtime Shiki accepts built-in IDs.
      langs: /** @type {any} */ ([
        'yaml',
        'toml',
        'html',
        'css',
        'javascript',
        'typescript',
        'bash',
        'json',
        'diff',
      ]),
      transformers: [/** @type {any} */ (shikiCodeEnhancements())],
      wrap: false,
    },
  },
});
