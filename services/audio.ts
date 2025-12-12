import { StickerType } from '../types';

/**
 * 音频服务类
 * 使用 Web Audio API 生成程序化的音效，无需加载外部音频文件。
 */
class AudioService {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false; // 静音状态

  /**
   * 获取或初始化 AudioContext
   * 浏览器策略通常要求用户产生交互（点击）后才能恢复 AudioContext
   */
  private getContext(): AudioContext | null {
    if (this.isMuted) return null;
    if (!this.ctx) {
      // 兼容 WebKit 浏览器
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    // 如果上下文被挂起（通常是因为自动播放策略），尝试恢复
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  // 切换静音状态
  public toggleMute(muted: boolean) {
    this.isMuted = muted;
    if (muted && this.ctx) {
      this.ctx.close(); // 释放资源
      this.ctx = null;
    }
  }

  // --- 通用 UI 音效 ---

  /**
   * 播放清脆的“啵”声，用于按钮点击或生成物体
   * @param pitch 音调倍率，用于产生变化
   */
  public playPop(pitch: number = 1.0) {
    const ctx = this.getContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    // 使用正弦波产生纯净的声音
    osc.type = 'sine';
    // 频率包络：短时间内频率快速上升，产生类似气泡破裂的声音
    osc.frequency.setValueAtTime(400 * pitch, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(800 * pitch, ctx.currentTime + 0.1);
    
    // 音量包络：快速衰减
    gain.gain.setValueAtTime(0.5, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.start();
    osc.stop(ctx.currentTime + 0.15);
  }

  /**
   * 播放低沉的“扑通”声，用于删除或放置
   */
  public playPlop() {
    const ctx = this.getContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    // 三角波声音稍显沉闷
    osc.type = 'triangle';
    // 频率快速下降
    osc.frequency.setValueAtTime(300, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(50, ctx.currentTime + 0.2);
    
    gain.gain.setValueAtTime(0.4, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.start();
    osc.stop(ctx.currentTime + 0.25);
  }

  /**
   * 播放“魔法”音效，用于生成新物品
   * 通过组合多个高频正弦波实现
   */
  public playMagic() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    // 连续播放4个音，形成快速的琶音效果
    [0, 1, 2, 3].forEach(i => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(800 + (i * 200), now + (i * 0.05));
      
      // 每个音都有淡入淡出
      gain.gain.setValueAtTime(0, now + (i * 0.05));
      gain.gain.linearRampToValueAtTime(0.1, now + (i * 0.05) + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + (i * 0.05) + 0.3);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + (i * 0.05));
      osc.stop(now + (i * 0.05) + 0.4);
    });
  }

  /**
   * 播放得分音效，用于小游戏
   */
  public playScore() {
    const ctx = this.getContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    // 简单的上升音调
    osc.frequency.setValueAtTime(1200, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1800, ctx.currentTime + 0.1);
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.15);
  }

  /**
   * 播放卡通烟花音效
   * 包含“咻”（升调口哨）和“嘭”（爆炸）两部分
   */
  public playFirework() {
    const ctx = this.getContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    
    // 第一部分：升空哨音 (正弦波升调)
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(300, t);
    osc1.frequency.linearRampToValueAtTime(600, t + 0.15);
    gain1.gain.setValueAtTime(0.2, t);
    gain1.gain.exponentialRampToValueAtTime(0.01, t + 0.2);
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(t);
    osc1.stop(t + 0.25);
    
    // 第二部分：爆炸声 (三角波模拟柔和的爆炸)
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(200, t + 0.15);
    osc2.frequency.exponentialRampToValueAtTime(40, t + 0.5);
    gain2.gain.setValueAtTime(0, t + 0.15);
    gain2.gain.setValueAtTime(0.3, t + 0.16);
    gain2.gain.exponentialRampToValueAtTime(0.001, t + 0.6);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(t + 0.15);
    osc2.stop(t + 0.6);
  }

  // --- 特定贴纸的专属音效 ---

  public playStickerSound(type: StickerType) {
    const ctx = this.getContext();
    if (!ctx) return;

    switch (type) {
      case 'santa': // 圣诞老人：低沉的 "Ho Ho Ho" 脉冲
        this.playPulses(ctx, 3, 150, 'triangle', 0.15);
        break;
      case 'reindeer': // 驯鹿：高频铃铛声
        this.playBells(ctx);
        break;
      case 'snowman': // 雪人/姜饼人：类似咀嚼或踩雪的噪音
      case 'gingerbread':
        this.playCrunch(ctx);
        break;
      case 'tree': // 圣诞树/星星：闪烁的魔法琶音
      case 'star':
      case 'snowflake':
        this.playTwinkle(ctx);
        break;
      case 'gift': // 礼物：Ta-da! (大三度上行)
        this.playTada(ctx);
        break;
      case 'bell': // 铃铛：FM 合成模拟金属钟声
        this.playFMBell(ctx);
        break;
      case 'penguin': // 企鹅：短促的吱吱声
        this.playSqueak(ctx);
        break;
      case 'text':
      default:
        this.playPop(1.5);
        break;
    }
  }

  // 辅助方法：播放一系列脉冲 (模拟人声笑声节奏)
  private playPulses(ctx: AudioContext, count: number, freq: number, type: OscillatorType, spacing: number) {
    const now = ctx.currentTime;
    for (let i = 0; i < count; i++) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now + i * spacing);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.8, now + i * spacing + 0.1);
      
      gain.gain.setValueAtTime(0.5, now + i * spacing);
      gain.gain.exponentialRampToValueAtTime(0.01, now + i * spacing + 0.12);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * spacing);
      osc.stop(now + i * spacing + 0.15);
    }
  }

  // 辅助方法：模拟铃铛 (非整数倍谐波)
  private playBells(ctx: AudioContext) {
    const now = ctx.currentTime;
    [0, 1, 2, 3].forEach(i => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      // 随机高频，模拟铃铛的不规则共振
      osc.frequency.setValueAtTime(2000 + Math.random() * 1000, now + i * 0.03);
      
      gain.gain.setValueAtTime(0.3, now + i * 0.03);
      gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.03 + 0.1);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.03);
      osc.stop(now + i * 0.03 + 0.15);
    });
  }

  // 辅助方法：模拟碎裂/咀嚼声 (过滤后的白噪声)
  private playCrunch(ctx: AudioContext) {
    const bufferSize = ctx.sampleRate * 0.2; // 0.2秒的噪声
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    // 生成白噪声
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    
    // 使用低通滤波器使其听起来不那么刺耳
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1000;
    
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.5, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
    
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();
  }

  // 辅助方法：闪烁效果 (C大调和弦琶音)
  private playTwinkle(ctx: AudioContext) {
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.50].forEach((freq, i) => { // C, E, G, C
       const osc = ctx.createOscillator();
       const gain = ctx.createGain();
       osc.type = 'sine';
       osc.frequency.value = freq;
       
       gain.gain.setValueAtTime(0, now + i * 0.05);
       gain.gain.linearRampToValueAtTime(0.2, now + i * 0.05 + 0.02);
       gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.05 + 0.3);
       
       osc.connect(gain);
       gain.connect(ctx.destination);
       osc.start(now + i * 0.05);
       osc.stop(now + i * 0.05 + 0.4);
    });
  }

  // 辅助方法：展示音效 (滑音)
  private playTada(ctx: AudioContext) {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.frequency.setValueAtTime(400, now);
    osc.frequency.linearRampToValueAtTime(600, now + 0.1); // 频率上滑
    
    gain.gain.setValueAtTime(0.3, now);
    gain.gain.linearRampToValueAtTime(0, now + 0.4);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.4);
  }

  // 辅助方法：FM 合成铃声 (频率调制)
  private playFMBell(ctx: AudioContext) {
     const now = ctx.currentTime;
     const carrier = ctx.createOscillator(); // 载波
     const modulator = ctx.createOscillator(); // 调制波
     const modGain = ctx.createGain(); // 调制强度
     const masterGain = ctx.createGain();

     carrier.frequency.value = 880;
     modulator.frequency.value = 440; // 谐波比率 2:1
     modGain.gain.value = 1000; // 调制指数

     modulator.connect(modGain);
     modGain.connect(carrier.frequency); // 调制载波频率
     carrier.connect(masterGain);
     masterGain.connect(ctx.destination);

     masterGain.gain.setValueAtTime(0.5, now);
     masterGain.gain.exponentialRampToValueAtTime(0.001, now + 0.5); // 长尾音

     carrier.start(now);
     modulator.start(now);
     carrier.stop(now + 0.5);
     modulator.stop(now + 0.5);
  }

  // 辅助方法：吱吱声 (锯齿波快速扫频)
  private playSqueak(ctx: AudioContext) {
     const now = ctx.currentTime;
     const osc = ctx.createOscillator();
     const gain = ctx.createGain();
     osc.type = 'sawtooth';
     osc.frequency.setValueAtTime(800, now);
     osc.frequency.exponentialRampToValueAtTime(400, now + 0.1);
     
     gain.gain.setValueAtTime(0.3, now);
     gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
     
     osc.connect(gain);
     gain.connect(ctx.destination);
     osc.start(now);
     osc.stop(now + 0.1);
  }
}

export const audio = new AudioService();