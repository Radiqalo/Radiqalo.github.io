import type { HomeBlockConfig, HomeLayoutId } from './types';

/**
 * 8 套内置首页布局预设均由基础控件组合而成，站长也可直接复制或改写到 SITE.homeBlocks。
 */
export const HOME_PRESET_BLOCKS: Record<HomeLayoutId, HomeBlockConfig[]> = {
  bento: [
    { type: 'hero-bento', showAuthorCard: false },
    { type: 'featured-post', idPrefix: 'bento' },
    { type: 'post-list', limit: 4, excludeFeatured: true, moreHref: '/archive', idPrefix: 'bento' },
    { type: 'wavy-divider', tone: 'primary' },
    { type: 'topics-card', variant: 'bento', limit: 10 },
  ],
  personal: [{ type: 'personal-home' }],
  bloom: [
    { type: 'hero-bloom', showAuthorCard: false },
    { type: 'post-grid', limit: 4, includeFeatured: true, idPrefix: 'bloom' },
    { type: 'wavy-divider', tone: 'primary' },
    { type: 'topics-card', variant: 'bento', limit: 10 },
  ],
  editorial: [
    { type: 'editorial-masthead', showCategories: true },
    { type: 'editorial-split', limit: 4, excludeFeatured: true, idPrefix: 'editorial' },
    { type: 'topics-card', variant: 'editorial', limit: 12 },
  ],
  grid: [
    { type: 'identity-banner' },
    { type: 'post-grid', limit: 6, includeFeatured: true, idPrefix: 'grid' },
    { type: 'category-matrix' },
    { type: 'tag-strip', limit: 10 },
  ],
  minimal: [
    { type: 'minimal-header' },
    { type: 'minimal-stream', limit: 8 },
    { type: 'minimal-footer', tagLimit: 8 },
  ],
  carousel: [
    { type: 'hero-carousel', showSidebar: false },
    { type: 'post-list', limit: 4, excludeFeatured: false, moreHref: '/blog', idPrefix: 'carousel' },
    { type: 'wavy-divider', tone: 'tertiary' },
    { type: 'topics-card', variant: 'compact', limit: 10 },
  ],
  gallery: [
    { type: 'gallery-carousel' },
    { type: 'post-list', limit: 4, excludeFeatured: false, moreHref: '/blog', idPrefix: 'gallery' },
    { type: 'tag-strip', limit: 10 },
  ],
};
