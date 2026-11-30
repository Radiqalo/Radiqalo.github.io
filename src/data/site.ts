import type { ImageMetadata } from 'astro';
import demoShapes from '@/assets/demo-shapes.svg';
import demoSurfaces from '@/assets/demo-surfaces.svg';
import demoMotion from '@/assets/demo-motion.svg';
import demoType from '@/assets/demo-type.svg';
import demoTokens from '@/assets/demo-tokens.svg';
import siteMeta from '../../site.config.json';
import userSiteConfig from '@/user/site';
import type {
  AboutConfig,
  AboutConfigOverrides,
  GallerySlide,
  HeroSlide,
  HomeBlockConfig,
  HomeLayoutPreset,
  NavFlatLink,
  NavLink,
  SiteConfig,
  SiteConfigOverrides,
  SocialLink,
  ThemePreset,
} from './site.types';

export type {
  AboutActionIcon,
  AboutActionLink,
  AboutConfig,
  AboutConfigOverrides,
  AboutIntroCardConfig,
  AboutMaterialIcon,
  AboutStackCardConfig,
  AuthorConfig,
  BannerConfig,
  BlogConfig,
  BrandConfig,
  FooterConfig,
  GallerySlide,
  GiscusConfig,
  HeroSlide,
  HomeBlockConfig,
  HomeLayoutId,
  HomeLayoutPreset,
  NavChildLink,
  NavFlatLink,
  NavLink,
  PostPageConfig,
  SiteConfig,
  SiteConfigOverrides,
  SiteI18nConfig,
  SocialBrandIconName,
  SocialIconName,
  SocialLink,
  ThemePreset,
} from './site.types';
export {
  SOCIAL_BRAND_ICONS,
  defineSiteConfig,
  isSocialBrandIcon,
  isSocialIcon,
} from './site.types';

export const SITE_URL: string = siteMeta.site?.trim() || 'https://m3e-blog.example.com';

export function getDefaultBrandMark(title: string = SITE.title): string {
  const first = Array.from(title.trim())[0];
  return first ? first.toUpperCase() : 'B';
}

export function getFlatNavLinks(items: NavLink[] = SITE.nav): NavFlatLink[] {
  const result: NavFlatLink[] = [];
  for (const item of items) {
    if (item.children && item.children.length > 0) {
      result.push(...item.children);
    } else if (item.href) {
      result.push({
        label: item.label,
        i18nKey: item.i18nKey,
        href: item.href,
        icon: item.icon === 'keyboard_arrow_down' ? 'home' : item.icon,
      });
    }
  }
  return result;
}

export const DEFAULT_SITE: SiteConfig = {
  title: 'M3E.Journal',
  subtitle: 'Material 3 Expressive Blog',
  description:
    '一个基于 Astro 构建的 Material 3 Expressive 风格博客模板——充满表现力的色彩系统、弹性动效、有机几何与现代排版。',
  favicon: '/favicon.svg',
  brand: {
    shape: 'clover',
    footerShape: 'scallop',
  },
  /** 默认社交分享封面图（Open Graph / Twitter Card），当页面或文章未单独指定 cover 时生效；设为 `undefined` 可关闭 */
  defaultOgImage: demoShapes as ImageMetadata | string | undefined,
  author: {
    name: 'Radiqal',
    role: 'Design & Engineering',
    bio: '专注于设计系统、Web 动效与前端架构。此处可替换为你的个人简介与创作方向。',
    location: 'Your City',
    avatarShape: 'clover',
    /** 支持 `/avatar.svg` 等 public 路径、静态导入的 `ImageMetadata` 或外部图片 URL；设为 `undefined` 时自动回退为 `avatarShape` 图形徽章 */
    avatarSrc: '/avatar.svg',
    avatarAlt: 'Radiqal',
  },
  nav: [
    { label: '首页', i18nKey: 'nav.home', href: '/', icon: 'home' },
    { label: '文章', i18nKey: 'nav.blog', href: '/blog', icon: 'article' },
    { label: '标签', i18nKey: 'nav.tags', href: '/tags', icon: 'sell' },
    {
      label: '更多',
      i18nKey: 'nav.more',
      icon: 'keyboard_arrow_down',
      children: [
        { label: '友链', i18nKey: 'nav.friends', href: '/friends', icon: 'group' },
        { label: '关于', i18nKey: 'nav.about', href: '/about', icon: 'info' },
      ],
    },
  ] satisfies NavLink[],
  /** 站点界面语言（仅站长在构建期切换，不向访客提供切换入口） */
  i18n: {
    defaultLocale: 'zh-CN',
  },
  /** Giscus 评论配置（填入 repo / repoId / categoryId 后即自动挂载评论区） */
  giscus: {
    enabled: true,
    repo: '',
    repoId: '',
    category: 'Announcements',
    categoryId: '',
    mapping: 'pathname',
    strict: '0',
    reactionsEnabled: '1',
    emitMetadata: '0',
    inputPosition: 'top',
    themeLight: 'm3e',
    themeDark: 'm3e',
    lang: 'zh-CN',
    loading: 'lazy',
  },
  socials: [
    { label: 'GitHub', href: 'https://github.com', icon: 'github' },
    { label: 'Bilibili', href: 'https://www.bilibili.com', icon: 'bilibili' },
    { label: 'RSS', href: '/rss.xml', icon: 'rss' },
    { label: 'Email', href: 'mailto:hello@example.com', icon: 'mail' },
  ] satisfies SocialLink[],
  themes: [
    { id: 'berry', label: '浆果紫 Berry', swatch: '#86468C' },
    { id: 'ocean', label: '海盐青 Ocean', swatch: '#006874' },
    { id: 'terracotta', label: '赤陶橙 Terracotta', swatch: '#9C4221' },
    { id: 'forest', label: '森屿绿 Forest', swatch: '#2B6A46' },
    { id: 'indigo', label: '暮色靛 Indigo', swatch: '#4355B9' },
  ] satisfies ThemePreset[],
  defaultTheme: 'berry',
  homeLayouts: [
    {
      id: 'personal',
      label: '个人小站',
      labelKey: 'home.layout.personal.label',
      icon: 'photo_library',
      description: '宽幅头图、宽文章流与右侧个人栏',
      descKey: 'home.layout.personal.desc',
    },
    {
      id: 'bloom',
      label: '灵感花园',
      labelKey: 'home.layout.bloom.label',
      icon: 'dashboard',
      description: '风景插画与灵动色块，精选图文画廊',
      descKey: 'home.layout.bloom.desc',
    },
    {
      id: 'bento',
      label: 'Bento 看板',
      labelKey: 'home.layout.bento.label',
      icon: 'dashboard',
      description: '双栏表现力 Hero 与精选聚焦',
      descKey: 'home.layout.bento.desc',
    },
    {
      id: 'editorial',
      label: '杂志头条',
      labelKey: 'home.layout.editorial.label',
      icon: 'newspaper',
      description: '编辑部刊头、焦点封面与编号精选',
      descKey: 'home.layout.editorial.desc',
    },
    {
      id: 'grid',
      label: '卡片画廊',
      labelKey: 'home.layout.grid.label',
      icon: 'grid_view',
      description: '双栏网格图文卡片与专栏矩阵',
      descKey: 'home.layout.grid.desc',
    },
    {
      id: 'minimal',
      label: '极简阅读',
      labelKey: 'home.layout.minimal.label',
      icon: 'view_agenda',
      description: '窄栏纯排版时间线文章目录',
      descKey: 'home.layout.minimal.desc',
    },
    {
      id: 'carousel',
      label: '多头图轮播',
      labelKey: 'home.layout.carousel.label',
      icon: 'view_carousel',
      description: '多张焦点头图切换展示 + 缩略图导览',
      descKey: 'home.layout.carousel.desc',
    },
    {
      id: 'gallery',
      label: 'M3E 图片轮播',
      labelKey: 'home.layout.gallery.label',
      icon: 'photo_library',
      description: 'M3 Expressive 多比例弹性纯图轮播',
      descKey: 'home.layout.gallery.desc',
    },
  ] satisfies HomeLayoutPreset[],
  /**
   * 首页组装模式：
   * - `'presets'`: 从 8 套预设中选取首页排版，开关 `showHomeLayoutSwitcher` 控制是否提供预览链接
   * - `'custom'`: 按下方 `homeBlocks` 控件清单自由拼装首页
   */
  homeMode: 'presets',
  /** 自定义拼装首页时是否限制为窄栏单列居中（780px，适合阅读流） */
  homeNarrow: false,
  /**
   * 站长自由拼装的首页控件列表（`homeMode: 'custom'` 时生效）。
   * 可用控件 type 包括：
   * - 头部/展示类：`hero-bento`、`identity-banner`、`minimal-header`、`editorial-masthead`、`hero-carousel`、`gallery-carousel`
   * - 内容/文章类：`featured-post`、`post-list`、`post-grid`、`editorial-split`、`minimal-stream`
   * - 导航/装饰类：`category-matrix`、`topics-card`、`tag-strip`、`minimal-footer`、`wavy-divider`
   */
  homeBlocks: [
    { type: 'hero-bento' },
    { type: 'featured-post' },
    { type: 'post-list', limit: 4, excludeFeatured: true, moreHref: '/archive' },
    { type: 'wavy-divider', tone: 'primary' },
    { type: 'topics-card', variant: 'bento', limit: 10 },
  ] satisfies HomeBlockConfig[],
  defaultHomeLayout: 'personal',
  showHomeLayoutSwitcher: true,
  heroSlides: [
    {
      badge: '设计系统',
      title: 'Material 3 Expressive：动态色调与表面层级',
      subtitle: '拆解动态色彩映射、色调容器对比度与情感化几何表现力。',
      href: '/blog/material-3-expressive-design',
      ctaLabel: '阅读设计拆解',
      image: demoSurfaces,
      imageAlt: 'Material 3 Expressive 动态表面层级示例图',
      tone: 'primary',
    },
    {
      badge: '排版演示',
      title: 'Markdown 排版与语法全览：从标题到代码块',
      subtitle: '集中检阅多级标题、任务清单、表格、脚注与大图灯箱体验。',
      href: '/blog/markdown-showcase',
      ctaLabel: '查看排版演示',
      image: demoShapes,
      imageAlt: 'Material 3 Expressive 有机形状与色彩排版示例图',
      tone: 'secondary',
    },
    {
      badge: '动效交互',
      title: 'Web 弹簧物理动效与 View Transitions',
      subtitle: '用原生 cubic-bezier 与过渡动画打造轻盈有弹性的界面交互。',
      href: '/blog/spring-physics-on-the-web',
      ctaLabel: '探索交互细节',
      image: demoMotion,
      imageAlt: 'Material 3 弹簧物理曲线示例图',
      tone: 'tertiary',
    },
  ] satisfies HeroSlide[],
  gallerySlides: [
    {
      src: demoShapes,
      alt: 'Material 3 Expressive 有机几何与多边形构图',
    },
    {
      src: demoSurfaces,
      alt: 'Material 3 Surface Container 色阶层级网格展示',
    },
    {
      src: demoMotion,
      alt: '弹簧空间物理曲线与动效节奏示意',
    },
    {
      src: demoType,
      alt: 'Google Sans Flex 与中文字体光学字号排版实验',
    },
    {
      src: demoTokens,
      alt: 'Material 3 Semantic Color Token 角色矩阵',
    },
  ] satisfies GallerySlide[],
  /** 文章列表页配置 */
  blog: {
    pageSize: 8,
  },
  /** 文章详情页可选增强模块（均默认关闭，按需开启） */
  post: {
    showAuthorCard: false,
    showRelatedPosts: false,
    relatedLimit: 3,
    showShareBar: false,
    outdatedDays: false,
  },
  /** `/about` 关于页配置 */
  about: {
    showAuthorCard: true,
    introCard: {
      enabled: true,
    },
    stackCard: {
      enabled: true,
      chips: [
        'Astro 5',
        'Material 3 Expressive',
        'TypeScript',
        'MDX',
        'CSS Design Tokens',
        'View Transitions API',
      ],
      highlights: [
        '内置 5 套 M3 Expressive 动态主题色 + 明暗模式',
        '支持 Markdown 与 MDX（含 Callout、Tabs、Accordion 等可选组件）',
        '原生 View Transitions、站内搜索与可折叠移动端目录',
        '自动生成文章相关性推荐、RSS 订阅与 Sitemap',
      ],
    },
    showDesignShowcase: true,
    showComments: false,
  },
  /** 页脚版权与 RSS 链接配置 */
  footer: {
    poweredBy: 'Powered by Astro & M3E',
    showRss: true,
  },
};

function mergeSection<T extends object>(
  base: T,
  override?: Partial<T>,
  nullableKeys: readonly (keyof T)[] = []
): T {
  if (!override) return base;
  const result = { ...base };
  for (const key of Object.keys(override) as (keyof T)[]) {
    const value = override[key];
    if (value !== undefined || nullableKeys.includes(key)) {
      result[key] = value as T[keyof T];
    }
  }
  return result;
}

function mergeAboutConfig(
  base: AboutConfig,
  override?: AboutConfigOverrides
): AboutConfig {
  if (!override) return base;
  return {
    ...base,
    ...(override.kicker !== undefined ? { kicker: override.kicker } : {}),
    ...(override.title !== undefined ? { title: override.title } : {}),
    ...(override.description !== undefined ? { description: override.description } : {}),
    ...(override.showAuthorCard !== undefined ? { showAuthorCard: override.showAuthorCard } : {}),
    introCard: mergeSection(base.introCard, override.introCard),
    stackCard: mergeSection(base.stackCard, override.stackCard),
    ...(override.showDesignShowcase !== undefined
      ? { showDesignShowcase: override.showDesignShowcase }
      : {}),
    ...(override.showComments !== undefined ? { showComments: override.showComments } : {}),
  };
}

function mergeSiteConfig(base: SiteConfig, override: SiteConfigOverrides): SiteConfig {
  const mergedBanner = override.banner
    ? mergeSection(base.banner ?? {}, override.banner, ['src', 'alt', 'eyebrow', 'title'])
    : base.banner;

  return {
    ...base,
    ...(override.title !== undefined ? { title: override.title } : {}),
    ...(override.subtitle !== undefined ? { subtitle: override.subtitle } : {}),
    ...(override.description !== undefined ? { description: override.description } : {}),
    ...(override.favicon !== undefined ? { favicon: override.favicon } : {}),
    brand: mergeSection(base.brand, override.brand, ['mark', 'footerMark', 'logoSrc']),
    ...('defaultOgImage' in override ? { defaultOgImage: override.defaultOgImage } : {}),
    ...(mergedBanner !== undefined ? { banner: mergedBanner } : {}),
    author: mergeSection(base.author, override.author, ['avatarSrc']),
    ...(override.nav !== undefined ? { nav: override.nav } : {}),
    i18n: mergeSection(base.i18n, override.i18n),
    giscus: mergeSection(base.giscus, override.giscus),
    ...(override.socials !== undefined ? { socials: override.socials } : {}),
    ...(override.themes !== undefined ? { themes: override.themes } : {}),
    ...(override.defaultTheme !== undefined ? { defaultTheme: override.defaultTheme } : {}),
    ...(override.homeLayouts !== undefined ? { homeLayouts: override.homeLayouts } : {}),
    ...(override.homeMode !== undefined ? { homeMode: override.homeMode } : {}),
    ...(override.homeNarrow !== undefined ? { homeNarrow: override.homeNarrow } : {}),
    ...(override.homeBlocks !== undefined ? { homeBlocks: override.homeBlocks } : {}),
    ...(override.defaultHomeLayout !== undefined ? { defaultHomeLayout: override.defaultHomeLayout } : {}),
    ...(override.showHomeLayoutSwitcher !== undefined
      ? { showHomeLayoutSwitcher: override.showHomeLayoutSwitcher }
      : {}),
    ...(override.heroSlides !== undefined ? { heroSlides: override.heroSlides } : {}),
    ...(override.gallerySlides !== undefined ? { gallerySlides: override.gallerySlides } : {}),
    blog: mergeSection(base.blog, override.blog),
    post: mergeSection(base.post, override.post),
    about: mergeAboutConfig(base.about, override.about),
    footer: mergeSection(base.footer, override.footer, ['copyright', 'poweredBy']),
  };
}

export const SITE: SiteConfig = mergeSiteConfig(DEFAULT_SITE, userSiteConfig);
