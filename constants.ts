import { StickerConfig } from './types';

// 预设的贴纸列表
// 包含每个贴纸的类型、表情符号、中文标签和默认缩放比例
export const STICKERS: StickerConfig[] = [
  { type: 'santa', emoji: '🎅', label: '圣诞老人', initialScale: 1.2 },
  { type: 'reindeer', emoji: '🦌', label: '驯鹿', initialScale: 1.1 },
  { type: 'snowman', emoji: '⛄', label: '雪人', initialScale: 1.1 },
  { type: 'tree', emoji: '🎄', label: '圣诞树', initialScale: 1.5 },
  { type: 'gift', emoji: '🎁', label: '礼物', initialScale: 0.8 },
  { type: 'gingerbread', emoji: '🍪', label: '姜饼人', initialScale: 0.7 },
  { type: 'star', emoji: '⭐', label: '星星', initialScale: 0.6 },
  { type: 'snowflake', emoji: '❄️', label: '雪花', initialScale: 0.8 },
  { type: 'bell', emoji: '🔔', label: '铃铛', initialScale: 0.8 },
  { type: 'penguin', emoji: '🐧', label: '企鹅', initialScale: 0.9 },
];