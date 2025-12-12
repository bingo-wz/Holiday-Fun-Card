import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X, Check } from 'lucide-react';
import { TextConfig } from '../types';

interface TextEditorProps {
  onSave: (config: TextConfig) => void;
  onCancel: () => void;
}

// 预设颜色选项
const COLORS = [
  { label: '红色', value: '#ef4444' }, // red-500
  { label: '绿色', value: '#22c55e' }, // green-500
  { label: '金色', value: '#fbbf24' }, // amber-400
  { label: '白色', value: '#ffffff' }, 
  { label: '蓝色', value: '#3b82f6' }, // blue-500
  { label: '紫色', value: '#a855f7' }, // purple-500
];

// 预设字体选项
const FONTS = [
  { label: '圆体 (Cute)', value: "'Fredoka', sans-serif" },
  { label: '衬线 (Classic)', value: "Georgia, serif" },
  { label: '打字机 (Retro)', value: "'Courier New', monospace" },
];

/**
 * 文字编辑器模态框组件
 * 允许用户输入文字并选择颜色、大小和字体
 */
const TextEditor: React.FC<TextEditorProps> = ({ onSave, onCancel }) => {
  const [text, setText] = useState('');
  const [color, setColor] = useState(COLORS[3].value); // 默认白色
  const [fontSize, setFontSize] = useState(2); // rem
  const [fontFamily, setFontFamily] = useState(FONTS[0].value);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    onSave({ content: text, color, fontSize, fontFamily });
  };

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
      >
        <div className="bg-gradient-to-r from-red-500 to-green-600 p-4 flex justify-between items-center">
          <h2 className="text-white font-bold text-lg">添加祝福语</h2>
          <button onClick={onCancel} className="text-white/80 hover:text-white">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* 文本输入框 */}
          <div>
            <input
              type="text"
              autoFocus
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="在这里输入文字..."
              maxLength={20}
              className="w-full text-center text-2xl p-2 border-b-2 border-gray-200 focus:border-red-500 outline-none transition-colors bg-transparent text-gray-800"
            />
          </div>

          {/* 颜色选择器 */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-500">颜色</label>
            <div className="flex gap-2 justify-center flex-wrap">
              {COLORS.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => setColor(c.value)}
                  className={`w-8 h-8 rounded-full border-2 transition-transform hover:scale-110 ${color === c.value ? 'border-gray-600 scale-110 shadow-md' : 'border-transparent'}`}
                  style={{ backgroundColor: c.value }}
                  title={c.label}
                />
              ))}
            </div>
          </div>

          {/* 大小滑块 */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-500">大小</label>
            <input
              type="range"
              min="1"
              max="5"
              step="0.5"
              value={fontSize}
              onChange={(e) => setFontSize(parseFloat(e.target.value))}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-red-500"
            />
          </div>

          {/* 字体选择 */}
          <div className="space-y-2">
             <label className="text-sm font-semibold text-gray-500">字体</label>
             <div className="grid grid-cols-3 gap-2">
               {FONTS.map(f => (
                 <button
                  key={f.value}
                  type="button"
                  onClick={() => setFontFamily(f.value)}
                  className={`px-2 py-1 text-xs border rounded transition-colors ${fontFamily === f.value ? 'bg-red-50 text-red-600 border-red-200' : 'bg-white text-gray-600 border-gray-200'}`}
                  style={{ fontFamily: f.value }}
                 >
                   {f.label}
                 </button>
               ))}
             </div>
          </div>

          {/* 实时预览区 */}
          <div className="h-20 flex items-center justify-center bg-gray-50 rounded-lg border border-gray-100 overflow-hidden">
             <span style={{ color, fontSize: `${fontSize}rem`, fontFamily }}>
               {text || '预览 Preview'}
             </span>
          </div>

          <button
            type="submit"
            disabled={!text.trim()}
            className="w-full py-3 bg-red-500 hover:bg-red-600 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl font-bold shadow-lg transform transition active:scale-95 flex items-center justify-center gap-2"
          >
            <Check size={20} />
            添加到贺卡
          </button>
        </form>
      </motion.div>
    </div>
  );
};

export default TextEditor;