import type { ImageMetadata } from 'astro';
import type { I18nKey, Locale } from '@/i18n';
import type { HomeBlockConfig, HomeLayoutId } from '@/components/home/types';
import type { ExpressiveShapeInput } from '@/utils/morph';

export type { HomeBlockConfig, HomeLayoutId };

export interface NavFlatLink {
  label: string;
  i18nKey: I18nKey;
  href: string;
  icon: 'home' | 'article' | 'sell' | 'group' | 'info' | 'history' | 'widgets';
}

export interface NavChildLink {
  label: string;
  i18nKey: I18nKey;
  href: string;
  icon: 'group' | 'info' | 'history' | 'widgets';
}

export interface NavLink {
  label: string;
  i18nKey: I18nKey;
  href?: string;
  icon: 'home' | 'article' | 'sell' | 'group' | 'info' | 'keyboard_arrow_down';
  children?: NavChildLink[];
}

export const SOCIAL_BRAND_ICONS = [
  'github',
  'bilibili',
  'x',
  'youtube',
  'telegram',
  'discord',
  'bluesky',
  'mastodon',
  'zhihu',
  'weibo',
  'xiaohongshu',
  'qq',
  'wechat',
  'juejin',
  'douban',
  'neteasecloudmusic',
  'gitee',
  'huggingface',
  'googlescholar',
  'orcid',
  'steam',
  'instagram',
  'reddit',
] as const;

export type SocialBrandIconName = (typeof SOCIAL_BRAND_ICONS)[number];

export type SocialIconName = SocialBrandIconName | 'rss' | 'mail' | 'website';

const SOCIAL_BRAND_ICON_SET = new Set<string>(SOCIAL_BRAND_ICONS);
const SOCIAL_ICON_SET = new Set<string>([...SOCIAL_BRAND_ICONS, 'rss', 'mail', 'website']);

export function isSocialBrandIcon(icon: string): icon is SocialBrandIconName {
  return SOCIAL_BRAND_ICON_SET.has(icon);
}

export function isSocialIcon(icon: string): icon is SocialIconName {
  return SOCIAL_ICON_SET.has(icon);
}

export interface SocialLink {
  label: string;
  href: string;
  icon: SocialIconName;
}

export interface ThemePreset {
  id: 'berry' | 'ocean' | 'terracotta' | 'forest' | 'indigo';
  label: string;
  swatch: string;
}

export interface HomeLayoutPreset {
  id: HomeLayoutId;
  label: string;
  labelKey: I18nKey;
  icon: 'dashboard' | 'newspaper' | 'grid_view' | 'view_agenda' | 'view_carousel' | 'photo_library';
  description: string;
  descKey: I18nKey;
}

export interface GallerySlide {
  src: ImageMetadata | string;
  alt?: string;
  caption?: string;
  tag?: string;
}

export interface HeroSlide {
  badge: string;
  title: string;
  subtitle: string;
  href: string;
  ctaLabel?: string;
  image: ImageMetadata | string;
  imageAlt: string;
  tone?: 'primary' | 'secondary' | 'tertiary';
}

export interface BlogConfig {
  /** `/blog` 文章列表每页显示篇数；设为 `0` 关闭分页（默认 8） */
  pageSize: number;
}

export interface PostPageConfig {
  /** 在正文结束处显示作者名片（默认 false） */
  showAuthorCard: boolean;
  /** 在正文结束处显示相关文章推荐（默认 false） */
  showRelatedPosts: boolean;
  /** 相关文章推荐数量 */
  relatedLimit: number;
  /** 在正文结束处显示「复制本文链接」分享栏（默认 false） */
  showShareBar: boolean;
  /** 文章超过指定天数时在正文顶部显示时效提示；设为 false 关闭（默认 false） */
  outdatedDays: number | false;
}

export interface GiscusConfig {
  /** 是否在文章详情页显示 Giscus 评论区 */
  enabled: boolean;
  /** GitHub 仓库，格式 `owner/repo`（如 `radiqal/m3e-blog`） */
  repo: `${string}/${string}` | '';
  /** GitHub 仓库 ID（在 https://giscus.app 获取） */
  repoId: string;
  /** Discussions 分类名称（如 `Announcements`） */
  category: string;
  /** Discussions 分类 ID */
  categoryId: string;
  mapping: 'pathname' | 'url' | 'title' | 'og:title' | 'specific' | 'number';
  strict?: '0' | '1';
  reactionsEnabled?: '0' | '1';
  emitMetadata?: '0' | '1';
  inputPosition?: 'top' | 'bottom';
  /** 浅色模式 Giscus 主题：默认 `'m3e'` 自动跟随当前 M3 主题色板；也可填写官方主题名或自定义 CSS URL */
  themeLight?: string;
  /** 深色模式 Giscus 主题：默认 `'m3e'` 自动跟随当前 M3 主题色板；也可填写官方主题名或自定义 CSS URL */
  themeDark?: string;
  lang?: string;
  loading?: 'lazy' | 'eager';
}

export interface AuthorConfig {
  name: string;
  role: string;
  bio: string;
  location: string;
  avatarShape: ExpressiveShapeInput;
  /** 支持 `/avatar.svg` 等 public 路径、静态导入的 `ImageMetadata` 或外部图片 URL；设为 `undefined` 时自动回退为 `avatarShape` 图形徽章 */
  avatarSrc: ImageMetadata | string | undefined;
  avatarAlt: string;
}

export interface BannerConfig {
  src?: ImageMetadata | string;
  alt?: string;
  eyebrow?: string;
  title?: string;
}

export interface SiteI18nConfig {
  defaultLocale: Locale;
}

export type AboutMaterialIcon =
  | 'article'
  | 'group'
  | 'widgets'
  | 'history'
  | 'sell'
  | 'home'
  | 'info'
  | 'code'
  | 'mail'
  | 'rss_feed'
  | 'link'
  | 'open_in_new'
  | 'arrow_outward'
  | 'bookmark'
  | 'terminal'
  | 'layers'
  | 'bolt'
  | 'live_tv';

export type AboutActionIcon = AboutMaterialIcon | SocialIconName;

export interface AboutActionLink {
  label: string;
  href: string;
  /** 按钮样式：filled | tonal | outlined（默认 tonal） */
  variant?: 'filled' | 'tonal' | 'outlined';
  /** 可选 Material Symbols 图标名或社交平台品牌图标名（如 `'github'`、`'bilibili'`） */
  icon?: AboutActionIcon;
  /** 是否以新标签页打开（以 http(s):// 开头时默认自动新标签打开） */
  external?: boolean;
}

export interface AboutIntroCardConfig {
  /** 是否显示介绍卡片（默认 true） */
  enabled: boolean;
  /** 卡片标题（留空沿用多语言默认标题） */
  title?: string;
  /** 自定义介绍段落数组（留空沿用模板默认介绍） */
  paragraphs?: string[];
  /** 底部快捷操作按钮（留空沿用默认 5 个导航按钮；设为 [] 可隐藏按钮栏） */
  actions?: AboutActionLink[];
}

export interface AboutStackCardConfig {
  /** 是否显示技能/技术栈卡片（默认 true） */
  enabled: boolean;
  /** 卡片标题（留空沿用多语言默认标题） */
  title?: string;
  /** 标签芯片列表（如研究方向、技能栈、关键词；设为 [] 可隐藏） */
  chips: string[];
  /** 要点说明列表（设为 [] 可隐藏） */
  highlights: string[];
}

export interface AboutConfig {
  /** 页头英文小标（默认 'About'） */
  kicker?: string;
  /** 页头主标题（留空沿用 `src/user/about.{md,mdx}` frontmatter.title 或多语言默认标题） */
  title?: string;
  /** 页头简介（留空沿用 `src/user/about.{md,mdx}` frontmatter.description 或 `SITE.description`） */
  description?: string;
  /** 是否显示顶部作者大名片（默认 true） */
  showAuthorCard: boolean;
  /** 介绍卡片配置 */
  introCard: AboutIntroCardConfig;
  /** 技能/技术栈卡片配置 */
  stackCard: AboutStackCardConfig;
  /** 是否显示底部 M3 Expressive 设计语言实时展板（默认 true） */
  showDesignShowcase: boolean;
  /** 是否在关于页底部显示 Giscus 评论区（默认 false） */
  showComments: boolean;
}

export interface AboutConfigOverrides {
  /** 页头英文小标（默认 'About'） */
  kicker?: string;
  /** 页头主标题（留空沿用 `src/user/about.{md,mdx}` frontmatter.title 或多语言默认标题） */
  title?: string;
  /** 页头简介（留空沿用 `src/user/about.{md,mdx}` frontmatter.description 或 `SITE.description`） */
  description?: string;
  /** 是否显示顶部作者大名片（默认 true） */
  showAuthorCard?: boolean;
  /** 介绍卡片配置 */
  introCard?: Partial<AboutIntroCardConfig>;
  /** 技能/技术栈卡片配置 */
  stackCard?: Partial<AboutStackCardConfig>;
  /** 是否显示底部 M3 Expressive 设计语言实时展板（默认 true） */
  showDesignShowcase?: boolean;
  /** 是否在关于页底部显示 Giscus 评论区（默认 false） */
  showComments?: boolean;
}

export interface BrandConfig {
  /** 顶栏与移动端抽屉徽章文字（1–2 字符）；留空时自动取 `SITE.title` 首字符 */
  mark?: string;
  /** 页脚徽章文字（1–2 字符）；留空时自动回退为 `brand.mark` 或 `SITE.title` 首字符 */
  footerMark?: string;
  /** 自定义 Logo 图片（`public/user/` 路径、外部 URL 或静态导入 `ImageMetadata`）；填写后替代图形徽章 */
  logoSrc?: ImageMetadata | string;
  /** 顶栏与移动端抽屉徽章的有机几何形状（默认 `'clover'`） */
  shape: ExpressiveShapeInput;
  /** 页脚徽章的有机几何形状（默认 `'scallop'`） */
  footerShape: ExpressiveShapeInput;
}

export interface FooterConfig {
  /** 自定义版权文案（留空默认 `© <年份> <author.name>`） */
  copyright?: string;
  /** 版权右侧附加说明（默认 `'Powered by Astro & M3E'`；设为 `false` 可隐藏） */
  poweredBy?: string | false;
  /** 是否在页脚右侧显示 RSS 链接（默认 `true`） */
  showRss: boolean;
}

export interface SiteConfig {
  title: string;
  subtitle: string;
  description: string;
  favicon: string;
  brand: BrandConfig;
  defaultOgImage: ImageMetadata | string | undefined;
  banner?: BannerConfig;
  author: AuthorConfig;
  nav: NavLink[];
  i18n: SiteI18nConfig;
  giscus: GiscusConfig;
  socials: SocialLink[];
  themes: ThemePreset[];
  defaultTheme: ThemePreset['id'];
  homeLayouts: HomeLayoutPreset[];
  homeMode: 'presets' | 'custom';
  homeNarrow: boolean;
  homeBlocks: HomeBlockConfig[];
  defaultHomeLayout: HomeLayoutId;
  showHomeLayoutSwitcher: boolean;
  heroSlides: HeroSlide[];
  gallerySlides: GallerySlide[];
  blog: BlogConfig;
  post: PostPageConfig;
  about: AboutConfig;
  footer: FooterConfig;
}

export interface SiteConfigOverrides {
  /** 站点主标题 */
  title?: string;
  /** 站点副标题 */
  subtitle?: string;
  /** 站点简介与默认 SEO 描述 */
  description?: string;
  /** 站点图标路径（默认 `'/favicon.svg'`，可放于 `public/user/`） */
  favicon?: string;
  /** 顶栏、抽屉与页脚品牌徽章 / 自定义 Logo 配置 */
  brand?: Partial<BrandConfig>;
  /** 默认社交分享封面图（Open Graph / Twitter Card），设为 `undefined` 可关闭 */
  defaultOgImage?: ImageMetadata | string | undefined;
  /** 顶部宽幅头图配置（src / alt / eyebrow / title） */
  banner?: Partial<BannerConfig>;
  /** 作者名片与侧边栏个人信息 */
  author?: Partial<AuthorConfig>;
  /** 顶部导航栏菜单项 */
  nav?: NavLink[];
  /** 站点界面语言（构建期切换 `'zh-CN'` 或 `'en'`） */
  i18n?: Partial<SiteI18nConfig>;
  /** Giscus 评论配置（填写 repo / repoId / categoryId 后自动启用） */
  giscus?: Partial<GiscusConfig>;
  /** 社交链接列表 */
  socials?: SocialLink[];
  /** 调色盘主题列表 */
  themes?: ThemePreset[];
  /** 默认主题色（`'berry' | 'ocean' | 'terracotta' | 'forest' | 'indigo'`） */
  defaultTheme?: ThemePreset['id'];
  /** 首页布局预设元数据列表 */
  homeLayouts?: HomeLayoutPreset[];
  /** 首页模式：`'presets'`（8 套预设）或 `'custom'`（自由拼装 `homeBlocks`） */
  homeMode?: 'presets' | 'custom';
  /** `homeMode: 'custom'` 时是否限制为 780px 居中窄栏阅读流 */
  homeNarrow?: boolean;
  /** `homeMode: 'custom'` 时的首页控件列表 */
  homeBlocks?: HomeBlockConfig[];
  /** `homeMode: 'presets'` 时的默认首页预设 ID */
  defaultHomeLayout?: HomeLayoutId;
  /** 是否在首页显示预设切换条并生成 `/layouts/*` 预览页 */
  showHomeLayoutSwitcher?: boolean;
  /** `hero-carousel` 控件轮播幻灯片 */
  heroSlides?: HeroSlide[];
  /** `gallery-carousel` 控件纯图画廊幻灯片 */
  gallerySlides?: GallerySlide[];
  /** `/blog` 文章列表分页配置 */
  blog?: Partial<BlogConfig>;
  /** 文章详情页可选增强模块开关 */
  post?: Partial<PostPageConfig>;
  /** `/about` 关于页结构化卡片与模块显示开关 */
  about?: AboutConfigOverrides;
  /** 站点底部版权、附加文案与 RSS 链接开关 */
  footer?: Partial<FooterConfig>;
}

/** Define type-checked per-instance site configuration overrides in `src/user/site.ts`. */
export function defineSiteConfig(config: SiteConfigOverrides): SiteConfigOverrides {
  return config;
}
