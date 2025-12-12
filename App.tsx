import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, VolumeX, Trash2, Gamepad2, Type } from 'lucide-react';
import Snowfall from './components/Snowfall';
import Fireworks, { FireworksHandle } from './components/Fireworks';
import Sticker from './components/Sticker';
import TextEditor from './components/TextEditor';
import MiniGame from './components/MiniGame';
import { STICKERS } from './constants';
import { PlacedSticker, StickerType, TextConfig } from './types';
import { audio } from './services/audio';

// 辅助函数：生成唯一的随机ID
const generateId = () => Math.random().toString(36).substr(2, 9);

function App() {
  const containerRef = useRef<HTMLDivElement>(null);
  const fireworksRef = useRef<FireworksHandle>(null);

  // 应用状态
  const [stickers, setStickers] = useState<PlacedSticker[]>([]); // 画布上的贴纸列表
  const [selectedStickerId, setSelectedStickerId] = useState<string | null>(null); // 当前选中的贴纸ID
  const [isMuted, setIsMuted] = useState(false); // 静音状态
  const [showWelcome, setShowWelcome] = useState(true); // 是否显示欢迎标语
  
  // 拖拽创建相关的状态
  // draggingType: 当前正从工具栏拖拽出来的贴纸类型
  // dragPosition: 拖拽时的鼠标/手指位置，用于渲染跟随的代理元素
  const [draggingType, setDraggingType] = useState<StickerType | null>(null);
  const [dragPosition, setDragPosition] = useState<{x: number, y: number} | null>(null);
  
  // 弹窗状态
  const [showTextEditor, setShowTextEditor] = useState(false);
  const [gameActive, setGameActive] = useState(false);

  // 初始化：组件挂载后添加一些默认的装饰元素
  useEffect(() => {
    if (containerRef.current) {
      const { clientWidth, clientHeight } = containerRef.current;
      const initialStickers: PlacedSticker[] = [
        {
          id: generateId(),
          type: 'tree',
          x: clientWidth * 0.2,
          y: clientHeight * 0.6,
          rotation: -5,
          scale: 1.5
        },
        {
          id: generateId(),
          type: 'snowman',
          x: clientWidth * 0.8,
          y: clientHeight * 0.7,
          rotation: 5,
          scale: 1.2
        },
        {
          id: generateId(),
          type: 'santa',
          x: clientWidth * 0.5,
          y: clientHeight * 0.5,
          rotation: 0,
          scale: 1.2
        }
      ];
      setStickers(initialStickers);
    }
  }, []);

  // 在指定坐标添加新贴纸（用于拖放生成的逻辑）
  const addStickerAt = (type: StickerType, clientX: number, clientY: number) => {
    if (!containerRef.current) return;
    
    // 将屏幕坐标转换为容器相对坐标
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    audio.playMagic();
    
    const config = STICKERS.find(s => s.type === type)!;
    const id = generateId();

    const newSticker: PlacedSticker = {
      id,
      type,
      x,
      y,
      rotation: (Math.random() - 0.5) * 10, // 随机一点点倾斜，更自然
      scale: config.initialScale,
    };

    setStickers(prev => [...prev, newSticker]);
    setSelectedStickerId(id);
    setShowWelcome(false); // 用户开始互动后隐藏欢迎语
  };

  // 添加文字贴纸
  const addTextSticker = (textConfig: TextConfig) => {
    if (!containerRef.current) return;
    audio.playMagic();

    const { clientWidth, clientHeight } = containerRef.current;
    const id = generateId();
    // 文字贴纸默认放在屏幕中心
    const newSticker: PlacedSticker = {
      id,
      type: 'text',
      x: clientWidth / 2,
      y: clientHeight / 2,
      rotation: 0,
      scale: 1,
      textConfig
    };
    
    setStickers(prev => [...prev, newSticker]);
    setSelectedStickerId(id);
    setShowTextEditor(false);
    setShowWelcome(false);
  };

  // 移除贴纸
  const removeSticker = (id: string) => {
    setStickers(prev => prev.filter(s => s.id !== id));
    if (selectedStickerId === id) setSelectedStickerId(null);
  };

  // 更新贴纸属性（位置、旋转、缩放）
  const updateSticker = (id: string, updates: Partial<PlacedSticker>) => {
    setStickers(prev => prev.map(s => s.id === id ? { ...s, ...updates } : s));
  };

  // 清空所有贴纸
  const clearAll = () => {
    audio.playPlop();
    setStickers([]);
    setSelectedStickerId(null);
  };

  // 切换静音
  const toggleMute = () => {
    const newVal = !isMuted;
    setIsMuted(newVal);
    audio.toggleMute(newVal);
  };

  // 处理背景点击：取消选中，并播放烟花效果
  const handleBackgroundClick = (e: React.MouseEvent | React.TouchEvent) => {
    setSelectedStickerId(null);
    
    // 兼容鼠标和触摸事件获取坐标
    let clientX, clientY;
    if ('touches' in e) {
       clientX = e.changedTouches[0].clientX;
       clientY = e.changedTouches[0].clientY;
    } else {
       clientX = (e as React.MouseEvent).clientX;
       clientY = (e as React.MouseEvent).clientY;
    }
    
    fireworksRef.current?.explode(clientX, clientY);
    audio.playFirework();
  };

  // --- 拖拽创建逻辑 ---
  // 当用户在底部工具栏按下某个贴纸时触发
  const handlePaletteItemPointerDown = (e: React.PointerEvent, type: StickerType) => {
    e.preventDefault(); // 防止默认滚动行为
    setDraggingType(type);
    setDragPosition({ x: e.clientX, y: e.clientY });
  };

  // 全局指针移动：更新拖拽代理元素的位置
  const handleGlobalPointerMove = (e: PointerEvent) => {
    if (draggingType) {
      setDragPosition({ x: e.clientX, y: e.clientY });
    }
  };

  // 全局指针抬起：判断是否放置贴纸
  const handleGlobalPointerUp = (e: PointerEvent) => {
    if (draggingType && dragPosition) {
      // 简单的放置区域检查：如果 Y 坐标不在底部工具栏区域内（工具栏约120px-150px高）
      if (e.clientY < window.innerHeight - 120) {
        addStickerAt(draggingType, e.clientX, e.clientY);
      }
      // 重置拖拽状态
      setDraggingType(null);
      setDragPosition(null);
    }
  };

  // 绑定和解绑全局事件监听器
  useEffect(() => {
    window.addEventListener('pointermove', handleGlobalPointerMove);
    window.addEventListener('pointerup', handleGlobalPointerUp);
    return () => {
      window.removeEventListener('pointermove', handleGlobalPointerMove);
      window.removeEventListener('pointerup', handleGlobalPointerUp);
    };
  }, [draggingType, dragPosition]);

  return (
    <div className="relative w-full h-screen overflow-hidden flex flex-col bg-gradient-to-b from-[#1a2a6c] via-[#b21f1f] to-[#fdbb2d]">
      {/* 背景装饰层 */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-10 right-10 w-24 h-24 bg-yellow-100 rounded-full blur-md opacity-80 animate-pulse" />
        <div className="absolute -bottom-20 left-0 w-[120%] -ml-[10%] h-64 bg-white rounded-[100%] blur-sm opacity-90" />
        <div className="absolute bottom-0 left-0 w-full h-32 bg-gradient-to-t from-white to-transparent opacity-80" />
      </div>

      {/* 特效层 */}
      <Snowfall />
      <Fireworks ref={fireworksRef} />

      {/* 顶部工具栏 */}
      <header className="relative z-20 flex justify-between items-center p-4 text-white">
        <div className="bg-black/20 backdrop-blur-md rounded-full px-4 py-2 border border-white/10 shadow-lg">
          <h1 className="text-xl md:text-2xl font-bold tracking-wider drop-shadow-md text-yellow-300">
            🎄 节日工坊
          </h1>
        </div>
        
        <div className="flex gap-2">
          {/* 小游戏按钮 */}
          <button 
             onClick={() => setGameActive(true)}
             className="p-3 bg-yellow-500/80 hover:bg-yellow-500 backdrop-blur-md rounded-full transition-all active:scale-95 shadow-lg border border-white/10"
             title="Play Game"
           >
             <Gamepad2 size={24} />
           </button>
           
           {/* 添加文字按钮 */}
           <button 
             onClick={() => setShowTextEditor(true)}
             className="p-3 bg-indigo-500/80 hover:bg-indigo-500 backdrop-blur-md rounded-full transition-all active:scale-95 shadow-lg border border-white/10"
             title="Add Text"
           >
             <Type size={24} />
           </button>

           {/* 静音按钮 */}
           <button 
            onClick={toggleMute}
            className="p-3 bg-white/20 hover:bg-white/30 backdrop-blur-md rounded-full transition-all active:scale-95 shadow-lg border border-white/10"
            title={isMuted ? "Unmute" : "Mute"}
          >
            {isMuted ? <VolumeX size={24} /> : <Volume2 size={24} />}
          </button>
          
          {/* 清空按钮 */}
          <button 
            onClick={clearAll}
            className="p-3 bg-red-500/80 hover:bg-red-500 backdrop-blur-md rounded-full transition-all active:scale-95 shadow-lg border border-white/10"
            title="Clear All"
          >
            <Trash2 size={24} />
          </button>
        </div>
      </header>

      {/* 小游戏遮罩层 */}
      <AnimatePresence>
        {gameActive && <MiniGame onClose={() => setGameActive(false)} />}
      </AnimatePresence>

      {/* 文字编辑器遮罩层 */}
      <AnimatePresence>
        {showTextEditor && (
          <TextEditor 
            onSave={addTextSticker} 
            onCancel={() => setShowTextEditor(false)} 
          />
        )}
      </AnimatePresence>

      {/* 主画布区域 */}
      <main 
        ref={containerRef}
        className="flex-grow relative z-10 overflow-hidden touch-none"
        onPointerDown={handleBackgroundClick}
      >
        <AnimatePresence>
          {!gameActive && stickers.map(sticker => {
            const config = STICKERS.find(s => s.type === sticker.type);
            
            return (
              <Sticker 
                key={sticker.id} 
                data={sticker} 
                config={config} 
                onRemove={removeSticker}
                onUpdate={updateSticker}
                onSelect={setSelectedStickerId}
                isSelected={selectedStickerId === sticker.id}
                containerRef={containerRef}
              />
            );
          })}
        </AnimatePresence>
        
        {/* 欢迎语浮层 */}
        <AnimatePresence>
          {showWelcome && stickers.length < 5 && !gameActive && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="absolute top-1/4 left-0 w-full text-center pointer-events-none"
            >
              <h2 className="text-4xl md:text-6xl font-bold text-white drop-shadow-[0_4px_4px_rgba(0,0,0,0.5)] transform -rotate-2">
                Merry Christmas!
              </h2>
              <p className="mt-4 text-lg md:text-xl text-yellow-200 font-semibold drop-shadow-md">
                点击空白处放烟花，拖拽装饰你的卡片！
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* 全局拖拽代理层 - 显示跟随鼠标的图标 */}
      {draggingType && dragPosition && (
        <div 
          className="fixed pointer-events-none z-50 text-6xl filter drop-shadow-2xl"
          style={{ 
            left: dragPosition.x, 
            top: dragPosition.y,
            transform: 'translate(-50%, -50%)' 
          }}
        >
          {STICKERS.find(s => s.type === draggingType)?.emoji}
        </div>
      )}

      {/* 底部贴纸选择栏 */}
      <footer className={`relative z-30 pb-safe transition-transform duration-300 ${gameActive ? 'translate-y-full' : ''}`}>
        <div className="bg-white/90 backdrop-blur-xl border-t-4 border-red-500/50 rounded-t-3xl shadow-[0_-10px_40px_rgba(0,0,0,0.2)]">
          
          <div className="p-2 overflow-x-auto touch-pan-x">
            <div className="flex justify-start md:justify-center gap-2 min-w-max px-4 py-2">
              {STICKERS.map((sticker) => (
                <div
                  key={sticker.type}
                  onPointerDown={(e) => handlePaletteItemPointerDown(e, sticker.type)}
                  className={`flex flex-col items-center justify-center w-16 h-20 md:w-20 md:h-24 bg-blue-50 hover:bg-blue-100 rounded-2xl border-2 border-blue-200 shadow-sm transition-colors cursor-grab active:cursor-grabbing ${draggingType === sticker.type ? 'opacity-50' : ''}`}
                >
                  <span className="text-3xl md:text-4xl mb-1 filter drop-shadow-sm select-none">
                    {sticker.emoji}
                  </span>
                  <span className="text-[10px] md:text-xs font-bold text-slate-600 select-none">
                    {sticker.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
          
          {/* iOS 底部 Home Indicator 占位符装饰 */}
          <div className="w-full h-4 bg-red-500/10 flex justify-center items-center">
             <div className="w-16 h-1 bg-gray-300 rounded-full opacity-50" />
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;