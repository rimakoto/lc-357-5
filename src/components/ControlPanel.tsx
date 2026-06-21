import { useAsciiStore } from '@/store/useAsciiStore';
import { CHAR_SETS, CHAR_SET_NAMES } from '@/utils/asciiUtils';
import { GripVertical, FlipVertical2, Paintbrush, Eraser, Layers, Trash2 } from 'lucide-react';

export default function ControlPanel() {
  const density = useAsciiStore((state) => state.density);
  const charSetKey = useAsciiStore((state) => state.charSetKey);
  const invert = useAsciiStore((state) => state.invert);
  const brushMode = useAsciiStore((state) => state.brushMode);
  const brushSize = useAsciiStore((state) => state.brushSize);
  const blendMode = useAsciiStore((state) => state.blendMode);
  const setDensity = useAsciiStore((state) => state.setDensity);
  const setCharSetKey = useAsciiStore((state) => state.setCharSetKey);
  const setInvert = useAsciiStore((state) => state.setInvert);
  const setBrushMode = useAsciiStore((state) => state.setBrushMode);
  const setBrushSize = useAsciiStore((state) => state.setBrushSize);
  const setBlendMode = useAsciiStore((state) => state.setBlendMode);
  const clearDetailMask = useAsciiStore((state) => state.clearDetailMask);

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
            <GripVertical className="w-4 h-4 text-emerald-400" />
            字符密度
          </label>
          <span className="text-sm text-emerald-400 font-mono font-bold">
            {density}
          </span>
        </div>
        <input
          type="range"
          min="10"
          max="200"
          value={density}
          onChange={(e) => setDensity(Number(e.target.value))}
          className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
        />
        <div className="flex justify-between text-xs text-gray-500 mt-1">
          <span>粗糙</span>
          <span>细腻</span>
        </div>
      </div>

      <div>
        <label className="text-sm font-medium text-gray-300 mb-3 block">
          字符集
        </label>
        <div className="grid grid-cols-3 gap-2">
          {Object.keys(CHAR_SETS).map((key) => (
            <button
              key={key}
              onClick={() => setCharSetKey(key)}
              className={`
                py-2 px-3 rounded-lg text-sm font-medium
                transition-all duration-200
                ${charSetKey === key
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50 shadow-lg shadow-emerald-500/10'
                  : 'bg-gray-800 text-gray-400 border border-gray-700 hover:border-gray-600 hover:text-gray-300'
                }
              `}
            >
              {CHAR_SET_NAMES[key]}
            </button>
          ))}
        </div>
        <div className="mt-3 p-3 bg-gray-800/50 rounded-lg font-mono text-xs text-gray-400 overflow-x-auto whitespace-nowrap">
          {CHAR_SETS[charSetKey].trim() || '(空)'}
        </div>
      </div>

      <div>
        <label className="text-sm font-medium text-gray-300 mb-3 block">
          显示效果
        </label>
        <button
          onClick={() => setInvert(!invert)}
          className={`
            w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg
            transition-all duration-200 font-medium text-sm
            ${invert
              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50'
              : 'bg-gray-800 text-gray-400 border border-gray-700 hover:border-gray-600'
            }
          `}
        >
          <FlipVertical2 className="w-4 h-4" />
          {invert ? '反转：开' : '反转：关'}
        </button>
      </div>

      <div className="border-t border-gray-700 pt-5">
        <label className="text-sm font-medium text-gray-300 mb-3 block flex items-center gap-2">
          <Layers className="w-4 h-4 text-emerald-400" />
          局部增强
        </label>

        <div className="space-y-3">
          <div className="flex gap-2">
            <button
              onClick={() => setBrushMode(brushMode === 'brush' ? 'none' : 'brush')}
              className={`
                flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg
                transition-all duration-200 font-medium text-sm
                ${brushMode === 'brush'
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50 shadow-lg shadow-emerald-500/10'
                  : 'bg-gray-800 text-gray-400 border border-gray-700 hover:border-gray-600'
                }
              `}
            >
              <Paintbrush className="w-4 h-4" />
              画笔
            </button>
            <button
              onClick={() => setBrushMode(brushMode === 'eraser' ? 'none' : 'eraser')}
              className={`
                flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg
                transition-all duration-200 font-medium text-sm
                ${brushMode === 'eraser'
                  ? 'bg-red-500/20 text-red-400 border border-red-500/50 shadow-lg shadow-red-500/10'
                  : 'bg-gray-800 text-gray-400 border border-gray-700 hover:border-gray-600'
                }
              `}
            >
              <Eraser className="w-4 h-4" />
              擦除
            </button>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs text-gray-400">画笔大小</span>
              <span className="text-xs text-emerald-400 font-mono">{brushSize}</span>
            </div>
            <input
              type="range"
              min="5"
              max="80"
              value={brushSize}
              onChange={(e) => setBrushSize(Number(e.target.value))}
              className="w-full h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
            />
          </div>

          <button
            onClick={() => setBlendMode(!blendMode)}
            className={`
              w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg
              transition-all duration-200 font-medium text-sm
              ${blendMode
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50'
                : 'bg-gray-800 text-gray-400 border border-gray-700 hover:border-gray-600'
              }
            `}
          >
            <Layers className="w-4 h-4" />
            {blendMode ? '混合模式：开' : '混合模式：关'}
          </button>

          <p className="text-xs text-gray-500 leading-relaxed">
            <span className="text-gray-400">画笔</span>：涂抹区域字符密度翻倍，细节更丰富
            <br />
            <span className="text-gray-400">擦除</span>：还原增强区域
            <br />
            <span className="text-gray-400">混合模式</span>：边缘轮廓紧密，平坦区域稀疏
          </p>

          <button
            onClick={clearDetailMask}
            className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-lg
              bg-gray-800 text-gray-500 border border-gray-700 hover:border-red-500/30
              hover:text-red-400 transition-all duration-200 text-sm"
          >
            <Trash2 className="w-3.5 h-3.5" />
            清除所有增强
          </button>
        </div>
      </div>
    </div>
  );
}
