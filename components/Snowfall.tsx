import React, { useEffect, useRef } from 'react';

// 雪花特效组件
// 使用 HTML5 Canvas 实现高性能的粒子动画
const Snowfall: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 初始化画布尺寸
    let width = window.innerWidth;
    let height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    // 定义雪花粒子数组
    const snowflakes: { x: number; y: number; r: number; d: number }[] = [];
    const maxFlakes = 100; // 屏幕上最大雪花数量

    // 初始化雪花粒子
    for (let i = 0; i < maxFlakes; i++) {
      snowflakes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 3 + 1, // 半径 (1-4px)
        d: Math.random() * maxFlakes, // 密度因子，用于产生差异化的摆动
      });
    }

    let angle = 0; // 全局角度，用于控制左右摆动
    let animationFrameId: number;

    // 动画循环函数
    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)'; // 半透明白色
      ctx.beginPath();
      
      angle += 0.01;

      for (let i = 0; i < maxFlakes; i++) {
        const p = snowflakes[i];
        
        // 更新坐标
        // y: 垂直下落，加上粒子半径影响速度（大的落得快）
        // x: 正弦波模拟风吹过的左右摇摆效果
        p.y += Math.cos(angle + p.d) + 1 + p.r / 2;
        p.x += Math.sin(angle) * 2;

        // 边界检查：如果雪花飞出屏幕（底部、左侧或右侧）
        if (p.x > width + 5 || p.x < -5 || p.y > height) {
          if (i % 3 > 0) { // 66.67% 的雪花从顶部重新出现
            snowflakes[i] = { x: Math.random() * width, y: -10, r: p.r, d: p.d };
          } else {
            // 剩余的雪花从侧面进入，保持连续感
            if (Math.sin(angle) > 0) {
              snowflakes[i] = { x: -5, y: Math.random() * height, r: p.r, d: p.d };
            } else {
              snowflakes[i] = { x: width + 5, y: Math.random() * height, r: p.r, d: p.d };
            }
          }
        }

        ctx.moveTo(p.x, p.y);
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2, true);
      }
      ctx.fill();
      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    // 处理窗口大小改变
    const handleResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <canvas 
      ref={canvasRef} 
      className="absolute top-0 left-0 w-full h-full pointer-events-none z-10"
    />
  );
};

export default Snowfall;