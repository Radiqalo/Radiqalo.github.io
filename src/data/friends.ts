import { SITE, SITE_URL } from './site';
import userFriendsConfig from '@/user/friends';
import type { FriendExchangeConfig, FriendGroupMeta, FriendLink } from './friends.types';

export type {
  FriendExchangeConfig,
  FriendGroupId,
  FriendGroupMeta,
  FriendLink,
  FriendsConfigOverrides,
} from './friends.types';
export { defineFriendsConfig } from './friends.types';

export const DEFAULT_FRIEND_GROUPS: FriendGroupMeta[] = [
  { id: 'friends', labelKey: 'friends.group.friends', tone: 'primary' },
  { id: 'design', labelKey: 'friends.group.design', tone: 'primary' },
  { id: 'engineering', labelKey: 'friends.group.engineering', tone: 'secondary' },
  { id: 'community', labelKey: 'friends.group.community', tone: 'tertiary' },
];

export const DEFAULT_FRIEND_LINKS: FriendLink[] = [
  {
    name: 'Material Design 3',
    url: 'https://m3.material.io',
    description: 'Google 官方 Material 3 Expressive 设计规范、动态色彩与组件指南。',
    descriptionEn: 'Official Google Material 3 Expressive design guidelines, dynamic color, and components.',
    group: 'design',
    avatar: '/avatars/m3.svg',
    badge: 'Spec',
    tags: ['Design System', 'Tokens'],
    pinned: true,
    tone: 'primary',
  },
  {
    name: 'Astro Documentation',
    url: 'https://docs.astro.build',
    description: '内容驱动的现代 Web 框架，支持 Islands 架构与零 JS 静态输出。',
    descriptionEn: 'Modern content-driven web framework with Islands architecture and zero-JS static output.',
    group: 'engineering',
    avatar: '/avatars/astro.svg',
    badge: 'Core',
    rss: 'https://astro.build/rss.xml',
    tags: ['Astro', 'Performance'],
    pinned: true,
    tone: 'secondary',
  },
  {
    name: 'Motion Craft Lab',
    url: 'https://motion.dev',
    description: '聚焦 Web 弹簧物理动画、手势交互与流畅过渡的动效实验站。',
    descriptionEn: 'Web spring physics animations, gesture interactions, and smooth transition lab.',
    group: 'design',
    avatar: '/avatars/motion.svg',
    tags: ['Motion', 'Physics'],
    tone: 'tertiary',
  },
  {
    name: 'Shirone Theme',
    url: 'https://github.com/LyraVoid/Shirone',
    description: '基于 Astro + Svelte 5 + M3E 构建的高完成度二次元表达型博客主题。',
    descriptionEn: 'Expressive anime-inspired blog theme built with Astro, Svelte 5, and Material 3 Expressive.',
    group: 'community',
    avatar: '/avatars/shirone.svg',
    tags: ['Astro', 'M3E', 'Theme'],
    tone: 'primary',
  },
  {
    name: 'MDN Web Docs',
    url: 'https://developer.mozilla.org',
    description: '开放 Web 标准权威参考手册，涵盖 CSS 布局、View Transitions 与 DOM API。',
    descriptionEn: 'Authoritative reference for open web standards, CSS layouts, View Transitions, and DOM APIs.',
    group: 'engineering',
    avatar: '/avatars/mdn.svg',
    tags: ['Web Standards', 'CSS'],
    tone: 'secondary',
  },
  {
    name: 'Web.dev',
    url: 'https://web.dev',
    description: 'Chrome 团队维护的现代 Web 性能、可访问性与核心指标最佳实践。',
    descriptionEn: 'Modern web performance, accessibility, and Core Web Vitals guidance by the Chrome team.',
    group: 'community',
    avatar: '/avatars/webdev.svg',
    rss: 'https://web.dev/feed.xml',
    tags: ['CWV', 'A11y'],
    tone: 'tertiary',
  },
];

export const DEFAULT_FRIEND_EXCHANGE: FriendExchangeConfig = {
  siteName: SITE.title,
  description: 'Material 3 Expressive 风格设计与前端工程博客。',
  descriptionEn: 'A Material 3 Expressive design & engineering blog.',
  url: SITE_URL,
  avatar: SITE.author.avatarSrc ?? '/avatar.svg',
};

function mergeExchange(
  base: FriendExchangeConfig,
  override?: Partial<FriendExchangeConfig>
): FriendExchangeConfig {
  if (!override) return base;
  return {
    siteName: override.siteName ?? base.siteName,
    description: override.description ?? base.description,
    descriptionEn: override.descriptionEn ?? base.descriptionEn,
    url: override.url ?? base.url,
    avatar: override.avatar ?? base.avatar,
  };
}

export const FRIEND_GROUPS: FriendGroupMeta[] =
  userFriendsConfig.groups ?? DEFAULT_FRIEND_GROUPS;

export const FRIEND_LINKS: FriendLink[] =
  userFriendsConfig.links ?? DEFAULT_FRIEND_LINKS;

export const FRIEND_EXCHANGE: FriendExchangeConfig = mergeExchange(
  DEFAULT_FRIEND_EXCHANGE,
  userFriendsConfig.exchange
);
