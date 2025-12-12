import React, { useEffect, useRef, useImperativeHandle, forwardRef } from 'react';

// 对外暴露的烟花控制器接口
export interface FireworksHandle {
  explode: (x: number, y: number) => void;
}

// 烟花组件
// 使用 Canvas 绘制粒子爆炸效果
const Fireworks = forwardRef<FireworksHandle, {}>((props, ref) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particles = useRef<any[]>([]); // 存储所有活跃粒子的引用
  const animationFrameRef = useRef<number>(0);

  // 马卡龙色系配色，营造“可爱/Q版”的视觉风格
  const colors = [
    '#FF9AA2', // 浅红
    '#FFB7B2', // 鲑鱼色
    '#FFDAC1', // 桃色
    '#E2F0CB', // 青柠
    '#B5EAD7', // 薄荷绿
    '#C7CEEA', // 长春花蓝
    '#F0E68C', // 卡其
    '#FFD700', // 金色
  ];

  // 暴露 explode 方法给父组件调用
  useImperativeHandle(ref, () => ({
    explode: (x: number, y: number) => {
      createFirework(x, y);
    }
  }));

  // 创建一个新的烟花爆炸
  const createFirework = (x: number, y: number) => {
    const particleCount = 20; // 粒子数量较少，保持画面简洁
    const color = colors[Math.floor(Math.random() * colors.length)];
    
    for (let i = 0; i < particleCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 2 + 1; // 较慢的速度 (1-3)
      particles.current.push({
        x,
        y,
        vx: Math.cos(angle) * speed, // X轴速度
        vy: Math.sin(angle) * speed, // Y轴速度
        alpha: 1, // 透明度
        color,
        size: Math.random() * 4 + 3, // 较大的圆点粒子 (3-7px)
        decay: Math.random() * 0.01 + 0.005 // 较慢的衰减速度
      });
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 处理画布大小调整
    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    handleResize();
    window.addEventListener('resize', handleResize);

    // 动画循环
    const animate = () => {
      // 清空画布
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // 更新并绘制所有粒子
      for (let i = particles.current.length - 1; i >= 0; i--) {
        const p = particles.current[i];
        
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.05; // 模拟低重力效果
        p.alpha -= p.decay; // 逐渐消失

        if (p.alpha <= 0) {
          particles.current.splice(i, 1); // 移除消失的粒子
        } else {
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      
      animationFrameRef.current = requestAnimationFrame(animate);
    };
    
    animate();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameRef.current);
    };
  }, []);

  return (
    <canvas 
      ref={canvasRef} 
      className="absolute top-0 left-0 w-full h-full pointer-events-none z-20"
    />
  );
});

export default Fireworks;