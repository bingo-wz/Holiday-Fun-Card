import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Trophy } from 'lucide-react';
import { audio } from '../services/audio';

interface MiniGameProps {
  onClose: () => void;
}

interface GameItem {
  id: number;
  x: number;
  emoji: string;
  speed: number;
}

const GAME_EMOJIS = ['🎁', '🍬', '🎄', '⭐', '🔔'];

/**
 * 迷你游戏组件
 * 一个简单的“接礼物”游戏，物品从顶部掉落，玩家点击收集得分
 */
const MiniGame: React.FC<MiniGameProps> = ({ onClose }) => {
  const [score, setScore] = useState(0);
  const [items, setItems] = useState<GameItem[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const nextId = useRef(0);
  const animationFrameRef = useRef<number>(0);
  const lastSpawnTime = useRef(0);

  useEffect(() => {
    // 游戏主循环
    const loop = (timestamp: number) => {
      if (!lastSpawnTime.current) lastSpawnTime.current = timestamp;
      const deltaTime = timestamp - lastSpawnTime.current;

      // 每隔约 800ms 生成一个新的掉落物
      if (deltaTime > 800) {
        spawnItem();
        lastSpawnTime.current = timestamp;
      }

      animationFrameRef.current = requestAnimationFrame(loop);
    };

    animationFrameRef.current = requestAnimationFrame(loop);

    return () => {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, []);

  // 生成新物品
  const spawnItem = () => {
    if (!containerRef.current) return;
    const { clientWidth } = containerRef.current;
    
    const newItem: GameItem = {
      id: nextId.current++,
      // 随机X轴位置，确保不超出左右边界
      x: Math.random() * (clientWidth - 60) + 10,
      emoji: GAME_EMOJIS[Math.floor(Math.random() * GAME_EMOJIS.length)],
      speed: 2 + Math.random() * 3, // 随机下落速度
    };

    setItems(prev => [...prev, newItem]);
  };

  // 处理点击捕获
  const handleCatch = (id: number) => {
    audio.playScore();
    setScore(prev => prev + 1);
    // 从列表中移除被捕获的物品
    setItems(prev => prev.filter(item => item.id !== id));
  };

  // 处理动画结束（物品掉出屏幕）
  const handleAnimationComplete = (id: number) => {
     setItems(prev => prev.filter(item => item.id !== id));
  };

  return (
    <div ref={containerRef} className="absolute inset-0 z-40 overflow-hidden bg-black/40 backdrop-blur-[2px]">
      {/* 顶部 UI 层：分数和关闭按钮 */}
      <div className="absolute top-4 left-4 right-4 flex justify-between items-start pointer-events-none">
        <div className="bg-yellow-400 text-yellow-900 px-6 py-2 rounded-full font-bold text-xl shadow-lg border-2 border-yellow-200 flex items-center gap-2 animate-bounce">
          <Trophy size={24} />
          <span>Score: {score}</span>
        </div>
        
        <button 
          onClick={onClose}
          className="pointer-events-auto p-2 bg-white/20 hover:bg-white/40 rounded-full text-white transition-colors"
        >
          <X size={32} />
        </button>
      </div>

      <div className="absolute top-20 w-full text-center pointer-events-none opacity-50 text-white font-bold">
        点击掉落的礼物！Click the falling gifts!
      </div>

      {/* 游戏物品层 */}
      <AnimatePresence>
        {items.map(item => (
          <motion.button
            key={item.id}
            initial={{ y: -50, opacity: 1 }}
            // 动画目标：掉落到底部屏幕外
            animate={{ y: window.innerHeight + 50 }}
            // 退出动画：点击时放大消失
            exit={{ scale: 1.5, opacity: 0 }}
            // 根据速度动态计算持续时间
            transition={{ duration: 5 / item.speed, ease: "linear" }}
            onAnimationComplete={() => handleAnimationComplete(item.id)}
            onClick={(e) => {
                e.stopPropagation(); // 防止点击穿透到背景
                handleCatch(item.id);
            }}
            className="absolute text-5xl cursor-pointer hover:scale-110 active:scale-95 transition-transform"
            style={{ left: item.x }}
          >
            {item.emoji}
          </motion.button>
        ))}
      </AnimatePresence>
    </div>
  );
};

export default MiniGame;