import { useEffect, useMemo } from 'react';
import { useAsciiStore } from '@/store/useAsciiStore';
import { imageToAscii, imageToAsciiEnhanced, CHAR_SETS } from '@/utils/asciiUtils';
import { ImageOff } from 'lucide-react';
import DetailBrush from './DetailBrush';

export default function AsciiPreview() {
  const image = useAsciiStore((state) => state.image);
  const imageUrl = useAsciiStore((state) => state.imageUrl);
  const asciiText = useAsciiStore((state) => state.asciiText);
  const density = useAsciiStore((state) => state.density);
  const charSetKey = useAsciiStore((state) => state.charSetKey);
  const invert = useAsciiStore((state) => state.invert);
  const fontSize = useAsciiStore((state) => state.fontSize);
  const setAsciiText = useAsciiStore((state) => state.setAsciiText);
  const brushMode = useAsciiStore((state) => state.brushMode);
  const blendMode = useAsciiStore((state) => state.blendMode);
  const detailMask = useAsciiStore((state) => state.detailMask);
  const maskCols = useAsciiStore((state) => state.maskCols);
  const maskRows = useAsciiStore((state) => state.maskRows);
  const maskVersion = useAsciiStore((state) => state.maskVersion);

  const hasMask = useMemo(() => {
    return detailMask.some((v) => v > 0);
  }, [detailMask, maskVersion]);

  useEffect(() => {
    if (!image) return;

    const charSet = CHAR_SETS[charSetKey] || CHAR_SETS.standard;

    if (hasMask || blendMode) {
      const text = imageToAsciiEnhanced(
        image,
        density,
        charSet,
        invert,
        detailMask,
        maskCols,
        maskRows,
        blendMode
      );
      setAsciiText(text);
    } else {
      const text = imageToAscii(image, density, charSet, invert);
      setAsciiText(text);
    }
  }, [image, density, charSetKey, invert, hasMask, blendMode, maskVersion, maskCols, maskRows, setAsciiText]);

  if (!image || !imageUrl) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-gray-500">
        <ImageOff className="w-16 h-16 mb-4 opacity-50" />
        <p className="text-lg">请上传一张图片开始体验</p>
        <p className="text-sm mt-2">支持拖拽上传或点击选择文件</p>
      </div>
    );
  }

  if (brushMode !== 'none') {
    return (
      <div className="h-full">
        <DetailBrush imageUrl={imageUrl} image={image} />
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      <div className="flex-1 overflow-auto bg-[#0a0a0f] rounded-lg p-4 border border-gray-800">
        <pre
          className="font-mono whitespace-pre leading-[1.2] select-all"
          style={{
            fontSize: `${fontSize}px`,
            color: '#00ff88',
            textShadow: '0 0 5px rgba(0, 255, 136, 0.5)',
          }}
        >
          {asciiText}
        </pre>
      </div>
      <div className="mt-2 text-xs text-gray-500 flex justify-between">
        <span>字符数: {asciiText.replace(/\n/g, '').length}</span>
        <span>
          行数: {asciiText.split('\n').length - 1}
          {(hasMask || blendMode) && (
            <span className="ml-2 text-emerald-400">
              · {(hasMask ? '画笔' : '') + (blendMode ? ' 混合' : '')}
            </span>
          )}
        </span>
      </div>
    </div>
  );
}
