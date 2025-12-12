// 定义所有支持的贴纸类型字面量联合类型
export type StickerType = 
  | 'santa'        // 圣诞老人
  | 'reindeer'     // 驯鹿
  | 'snowman'      // 雪人
  | 'tree'         // 圣诞树
  | 'gift'         // 礼物
  | 'star'         // 星星
  | 'snowflake'    // 雪花
  | 'gingerbread'  // 姜饼人
  | 'bell'         // 铃铛
  | 'penguin'      // 企鹅
  | 'text';        // 自定义文字类型

// 贴纸的基础配置接口，用于定义工具栏中的预设
export interface StickerConfig {
  type: StickerType;
  emoji: string;     // 显示的表情符号
  label: string;     // 中文标签
  initialScale: number; // 初始缩放大小
}

// 文字贴纸特有的配置接口
export interface TextConfig {
  content: string;   // 文字内容
  color: string;     // 文字颜色
  fontSize: number;  // 字体大小 (rem)
  fontFamily: string;// 字体族
}

// 放置在画布上的贴纸实例接口
export interface PlacedSticker {
  id: string;        // 唯一标识符
  type: StickerType; // 类型
  x: number;         // X轴坐标
  y: number;         // Y轴坐标
  rotation: number;  // 旋转角度
  scale: number;     // 当前缩放比例
  textConfig?: TextConfig; // 如果是文字类型，包含文字配置
}