import { useState } from 'react';
import { Copy, Download, Check } from 'lucide-react';
import { useAsciiStore } from '@/store/useAsciiStore';
import { exportAsciiAsImage } from '@/utils/asciiUtils';

export default function ActionButtons() {
  const asciiText = useAsciiStore((state) => state.asciiText);
  const fontSize = useAsciiStore((state) => state.fontSize);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!asciiText) return;

    try {
      await navigator.clipboard.writeText(asciiText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('复制失败:', err);
    }
  };

  const handleExport = () => {
    if (!asciiText) return;

    const dataUrl = exportAsciiAsImage(asciiText, fontSize);
    const link = document.createElement('a');
    link.download = 'ascii-art.png';
    link.href = dataUrl;
    link.click();
  };

  const disabled = !asciiText;

  return (
    <div className="flex gap-3">
      <button
        onClick={handleCopy}
        disabled={disabled}
        className={`
          flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl
          font-medium text-sm transition-all duration-200
          ${disabled
            ? 'bg-gray-800 text-gray-600 cursor-not-allowed border border-gray-700'
            : 'bg-gray-800 text-gray-200 hover:bg-gray-700 border border-gray-600 hover:border-gray-500 active:scale-[0.98]'
          }
        `}
      >
        {copied ? (
          <>
            <Check className="w-4 h-4 text-emerald-400" />
            已复制
          </>
        ) : (
          <>
            <Copy className="w-4 h-4" />
            复制文本
          </>
        )}
      </button>

      <button
        onClick={handleExport}
        disabled={disabled}
        className={`
          flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl
          font-medium text-sm transition-all duration-200
          ${disabled
            ? 'bg-gray-800 text-gray-600 cursor-not-allowed border border-gray-700'
            : 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 border border-emerald-500/50 hover:border-emerald-400/70 active:scale-[0.98] shadow-lg shadow-emerald-500/10'
          }
        `}
      >
        <Download className="w-4 h-4" />
        导出图片
      </button>
    </div>
  );
}
