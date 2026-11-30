import type { BlogPost } from '@/utils/posts';

export type HomeLayoutId = 'bento' | 'editorial' | 'grid' | 'minimal' | 'carousel' | 'gallery' | 'bloom' | 'personal';

export interface HomeTemplateProps {
  posts: BlogPost[];
  featuredPost?: BlogPost;
  categories: { category: string; count: number }[];
  allTags: { tag: string; count: number }[];
  enableTransition?: boolean;
}

export type HomeBlockDividerTone = 'outline' | 'primary' | 'tertiary';
export type HomeTopicsCardVariant = 'bento' | 'editorial' | 'compact';

export interface HeroBentoBlockConfig {
  type: 'hero-bento';
  badge?: string;
  showAuthorCard?: boolean;
  showStatsCard?: boolean;
}

export interface HeroBloomBlockConfig extends Omit<HeroBentoBlockConfig, 'type'> {
  type: 'hero-bloom';
}

export interface IdentityBannerBlockConfig {
  type: 'identity-banner';
  showPalette?: boolean;
  showStat?: boolean;
  ctaHref?: string;
  ctaLabel?: string;
}

export interface MinimalHeaderBlockConfig {
  type: 'minimal-header';
  showQuickLinks?: boolean;
}

export interface EditorialMastheadBlockConfig {
  type: 'editorial-masthead';
  showCategories?: boolean;
}

export interface HeroCarouselBlockConfig {
  type: 'hero-carousel';
  showSidebar?: boolean;
}

export interface GalleryCarouselBlockConfig {
  type: 'gallery-carousel';
}

export interface FeaturedPostBlockConfig {
  type: 'featured-post';
  title?: string;
  moreHref?: string;
  moreLabel?: string;
  idPrefix?: string;
}

export interface PostListBlockConfig {
  type: 'post-list';
  title?: string;
  moreHref?: string;
  moreLabel?: string;
  limit?: number;
  excludeFeatured?: boolean;
  category?: string;
  idPrefix?: string;
}

export interface PostGridBlockConfig {
  type: 'post-grid';
  title?: string;
  moreHref?: string;
  moreLabel?: string;
  limit?: number;
  includeFeatured?: boolean;
  category?: string;
  idPrefix?: string;
}

export interface EditorialSplitBlockConfig {
  type: 'editorial-split';
  picksTitle?: string;
  moreHref?: string;
  moreLabel?: string;
  limit?: number;
  excludeFeatured?: boolean;
  idPrefix?: string;
}

export interface MinimalStreamBlockConfig {
  type: 'minimal-stream';
  title?: string;
  limit?: number;
  category?: string;
  showTotalCount?: boolean;
}

export interface CategoryMatrixBlockConfig {
  type: 'category-matrix';
  title?: string;
  moreHref?: string;
  moreLabel?: string;
  limit?: number;
}

export interface TopicsCardBlockConfig {
  type: 'topics-card';
  title?: string;
  subtitle?: string;
  limit?: number;
  variant?: HomeTopicsCardVariant;
  showAllButton?: boolean;
}

export interface TagStripBlockConfig {
  type: 'tag-strip';
  limit?: number;
  elevated?: boolean;
  ariaLabel?: string;
}

export interface MinimalFooterBlockConfig {
  type: 'minimal-footer';
  tagLimit?: number;
  moreHref?: string;
  moreLabel?: string;
}

export interface DividerBlockConfig {
  type: 'wavy-divider';
  tone?: HomeBlockDividerTone;
}

export interface PersonalHomeBlockConfig {
  type: 'personal-home';
}

export type HomeBlockConfig =
  | PersonalHomeBlockConfig
  | HeroBentoBlockConfig
  | HeroBloomBlockConfig
  | IdentityBannerBlockConfig
  | MinimalHeaderBlockConfig
  | EditorialMastheadBlockConfig
  | HeroCarouselBlockConfig
  | GalleryCarouselBlockConfig
  | FeaturedPostBlockConfig
  | PostListBlockConfig
  | PostGridBlockConfig
  | EditorialSplitBlockConfig
  | MinimalStreamBlockConfig
  | CategoryMatrixBlockConfig
  | TopicsCardBlockConfig
  | TagStripBlockConfig
  | MinimalFooterBlockConfig
  | DividerBlockConfig;

export type HomeBlockType = HomeBlockConfig['type'];

/** 渲染可见主标题 (h1) 的控件类型集合，用于无障碍标题层级回退判断 */
export const HOME_H1_BLOCK_TYPES = new Set<HomeBlockType>([
  'hero-bento',
  'hero-bloom',
  'personal-home',
  'identity-banner',
  'minimal-header',
  'editorial-masthead',
  'hero-carousel',
]);
