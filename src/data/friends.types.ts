import type { ImageMetadata } from 'astro';
import type { I18nKey } from '@/i18n';

export type FriendGroupId = 'friends' | 'design' | 'engineering' | 'community';

export interface FriendLink {
  name: string;
  url: string;
  description: string;
  descriptionEn?: string;
  group: FriendGroupId;
  /** 支持外部 URL、`public/` 路径或本地静态导入图片 (`ImageMetadata`)；缺省或加载失败时自动回退为首字母徽章 */
  avatar?: ImageMetadata | string;
  avatarAlt?: string;
  badge?: string;
  rss?: string;
  tags?: string[];
  pinned?: boolean;
  tone?: 'primary' | 'secondary' | 'tertiary';
}

export interface FriendGroupMeta {
  id: FriendGroupId;
  labelKey: I18nKey;
  tone: 'primary' | 'secondary' | 'tertiary';
}

export interface FriendExchangeConfig {
  siteName: string;
  description: string;
  descriptionEn: string;
  url: string;
  avatar: ImageMetadata | string;
}

export interface FriendsConfigOverrides {
  groups?: FriendGroupMeta[];
  links?: FriendLink[];
  exchange?: Partial<FriendExchangeConfig>;
}

/** Define type-checked per-instance friends overrides in `src/user/friends.ts`. */
export function defineFriendsConfig(config: FriendsConfigOverrides): FriendsConfigOverrides {
  return config;
}
