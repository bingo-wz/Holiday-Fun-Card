import React, { useRef } from 'react';
import { motion, useMotionValue } from 'framer-motion';
import { Trash2, ZoomIn, ZoomOut, RotateCcw, RotateCw } from 'lucide-react';
import { PlacedSticker, StickerConfig } from '../types';
import { audio } from '../services/audio';

interface StickerProps {
  data: PlacedSticker;
  config?: StickerConfig;
  onRemove: (id: string) => void;
  onUpdate: (id: string, updates: Partial<PlacedSticker>) => void;
  onSelect: (id: string) => void;
  isSelected: boolean;
  containerRef: React.RefObject<HTMLDivElement>;
}

// 独立的贴纸组件
// 处理拖拽、选中、缩放、旋转和删除逻辑
const Sticker: React.FC<StickerProps> = ({ 
  data, 
  config, 
  onRemove, 
  onUpdate,
  onSelect,
  isSelected,
  containerRef 
}) => {
  const isDragging = useRef(false);

  // 使用 Framer Motion 的 useMotionValue 独立管理拖拽时的位移
  // 这样做的好处是拖拽过程中不会频繁触发 React 组件的重新渲染，提高性能
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  // 处理点击/按下事件
  const handlePointerDown = (e: React.PointerEvent) => {
    e.stopPropagation(); // 防止事件冒泡到背景（背景点击会取消选中）
    isDragging.current = false;
    onSelect(data.id);
    // 播放该贴纸类型的特定音效
    audio.playStickerSound(data.type);
  };

  const handleDragStart = () => {
    isDragging.current = true;
  };

  // 拖拽结束处理
  const handleDragEnd = () => {
    isDragging.current = false;
    
    // 获取拖拽产生的偏移量
    const dragX = x.get();
    const dragY = y.get();

    // 如果发生了位移，更新父组件的状态
    if (dragX !== 0 || dragY !== 0) {
      onUpdate(data.id, {
        x: data.x + dragX,
        y: data.y + dragY
      });
      
      // 立即重置 motion value，因为新的基准坐标已经保存到 data.x/y 中
      // 下次拖拽将从新的 0 偏移开始
      x.set(0);
      y.set(0);
    }
  };

  // --- 按钮操作处理 ---

  // 缩放处理
  const handleScale = (e: React.MouseEvent, delta: number) => {
    e.stopPropagation();
    // 限制最小和最大缩放比例
    const newScale = Math.max(0.3, Math.min(5, data.scale + delta));
    onUpdate(data.id, { scale: newScale });
    // 放大音调高，缩小音调低
    audio.playPop(delta > 0 ? 1.2 : 0.8);
  };

  // 旋转处理
  const handleRotate = (e: React.MouseEvent, degree: number) => {
    e.stopPropagation();
    onUpdate(data.id, { rotation: data.rotation + degree });
    audio.playPop(1.0);
  };

  // 删除处理
  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    onRemove(data.id);
    audio.playPlop();
  };

  // 渲染贴纸内容（区分普通Emoji和自定义文字）
  const renderContent = () => {
    if (data.type === 'text' && data.textConfig) {
      return (
        <div 
          style={{
            color: data.textConfig.color,
            fontSize: `${data.textConfig.fontSize}rem`,
            fontFamily: data.textConfig.fontFamily,
            textShadow: '0 2px 4px rgba(0,0,0,0.3)',
            whiteSpace: 'nowrap',
            fontWeight: 'bold',
            lineHeight: 1,
          }}
        >
          {data.textConfig.content}
        </div>
      );
    }
    return config?.emoji;
  };

  return (
    <motion.div
      drag
      dragConstraints={containerRef} // 限制拖拽范围
      dragMomentum={false} // 禁用惯性，使拖拽更跟手，放置更精准
      style={{
        position: 'absolute',
        left: data.x,
        top: data.y,
        x, // 绑定 motion value
        y, // 绑定 motion value
        translateX: '-50%', // 确保坐标点位于元素中心
        translateY: '-50%',
        zIndex: isSelected || isDragging.current ? 50 : 10, // 选中或拖拽时层级最高
        fontSize: '4rem',
        cursor: isSelected ? 'move' : 'pointer',
      }}
      // 使用 animate 属性平滑过渡缩放和旋转变化
      animate={{ 
        scale: data.scale, 
        rotate: data.rotation, 
        opacity: 1 
      }}
      initial={{ scale: 0, opacity: 0 }} // 入场动画
      onPointerDown={handlePointerDown}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      className="select-none touch-none"
    >
      <div className={`relative group ${isSelected ? 'ring-2 ring-white/50 rounded-lg bg-white/10' : ''}`}>
        
        {/* 贴纸内容 */}
        <div className="filter drop-shadow-xl p-2 transition-transform">
           {renderContent()}
        </div>

        {/* 浮动工具栏 - 仅在选中时显示 */}
        {isSelected && (
          <div className="absolute -top-16 left-1/2 -translate-x-1/2 flex items-center gap-1 bg-white/90 backdrop-blur-sm rounded-xl p-1 shadow-xl border border-white/20">
             {/* 放大 */}
             <button 
               onPointerDown={(e) => handleScale(e, 0.2)}
               className="p-2 hover:bg-blue-100 rounded-lg text-blue-600 active:scale-95 transition-colors"
               title="Zoom In"
             >
               <ZoomIn size={20} />
             </button>
             {/* 缩小 */}
             <button 
               onPointerDown={(e) => handleScale(e, -0.2)}
               className="p-2 hover:bg-blue-100 rounded-lg text-blue-600 active:scale-95 transition-colors"
               title="Zoom Out"
             >
               <ZoomOut size={20} />
             </button>
             
             <div className="w-px h-6 bg-gray-300 mx-1" />
             
             {/* 左旋转 */}
             <button 
               onPointerDown={(e) => handleRotate(e, -45)}
               className="p-2 hover:bg-purple-100 rounded-lg text-purple-600 active:scale-95 transition-colors"
               title="Rotate Left"
             >
               <RotateCcw size={20} />
             </button>
             {/* 右旋转 */}
             <button 
               onPointerDown={(e) => handleRotate(e, 45)}
               className="p-2 hover:bg-purple-100 rounded-lg text-purple-600 active:scale-95 transition-colors"
               title="Rotate Right"
             >
               <RotateCw size={20} />
             </button>
             
             <div className="w-px h-6 bg-gray-300 mx-1" />
             
             {/* 删除 */}
             <button 
               onPointerDown={handleDelete}
               className="p-2 hover:bg-red-100 rounded-lg text-red-500 active:scale-95 transition-colors"
               title="Delete"
             >
               <Trash2 size={20} />
             </button>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default Sticker;