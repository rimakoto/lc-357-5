import { useCallback, useEffect, useRef, useState } from 'react';
import { useAsciiStore, MASK_COLS, MASK_ROWS } from '@/store/useAsciiStore';

interface DetailBrushProps {
  imageUrl: string;
  image: HTMLImageElement;
}

export default function DetailBrush({ imageUrl, image }: DetailBrushProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const maskRef = useRef<number[]>([]);
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number } | null>(null);
  const isPaintingRef = useRef(false);

  const brushMode = useAsciiStore((s) => s.brushMode);
  const brushSize = useAsciiStore((s) => s.brushSize);
  const detailMask = useAsciiStore((s) => s.detailMask);
  const maskCols = useAsciiStore((s) => s.maskCols);
  const maskRows = useAsciiStore((s) => s.maskRows);
  const setDetailMask = useAsciiStore((s) => s.setDetailMask);
  const initMask = useAsciiStore((s) => s.initMask);

  useEffect(() => {
    if (detailMask.length === 0) {
      const aspectRatio = image.height / image.width;
      const mc = MASK_COLS;
      const mr = Math.max(1, Math.floor(mc * aspectRatio));
      initMask(mc, mr);
      maskRef.current = new Array(mc * mr).fill(0);
    } else {
      maskRef.current = [...detailMask];
    }
  }, [image]);

  useEffect(() => {
    maskRef.current = [...detailMask];
  }, [detailMask]);

  const getMaskCoords = useCallback(
    (clientX: number, clientY: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return null;
      const rect = canvas.getBoundingClientRect();
      const rx = (clientX - rect.left) / rect.width;
      const ry = (clientY - rect.top) / rect.height;
      return {
        mx: Math.floor(rx * maskCols),
        my: Math.floor(ry * maskRows),
      };
    },
    [maskCols, maskRows]
  );

  const paintAt = useCallback(
    (mx: number, my: number) => {
      const mask = maskRef.current;
      const radius = Math.max(1, Math.floor((brushSize / 100) * maskCols * 0.15));
      const value = brushMode === 'eraser' ? 0 : 1;

      let changed = false;
      for (let dy = -radius; dy <= radius; dy++) {
        for (let dx = -radius; dx <= radius; dx++) {
          if (dx * dx + dy * dy > radius * radius) continue;
          const px = mx + dx;
          const py = my + dy;
          if (px < 0 || px >= maskCols || py < 0 || py >= maskRows) continue;
          const idx = py * maskCols + px;
          if (mask[idx] !== value) {
            mask[idx] = value;
            changed = true;
          }
        }
      }
      return changed;
    },
    [brushMode, brushSize, maskCols, maskRows]
  );

  const renderOverlay = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = container.clientWidth;
    canvas.height = container.clientHeight;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const mask = maskRef.current;
    const cellW = canvas.width / maskCols;
    const cellH = canvas.height / maskRows;

    ctx.fillStyle = 'rgba(0, 255, 136, 0.25)';
    for (let y = 0; y < maskRows; y++) {
      for (let x = 0; x < maskCols; x++) {
        if (mask[y * maskCols + x] > 0) {
          ctx.fillRect(x * cellW, y * cellH, Math.ceil(cellW), Math.ceil(cellH));
        }
      }
    }

    if (cursorPos) {
      const cx = (cursorPos.x / maskCols) * canvas.width;
      const cy = (cursorPos.y / maskRows) * canvas.height;
      const r = ((brushSize / 100) * maskCols * 0.15 / maskCols) * canvas.width;

      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = brushMode === 'eraser' ? 'rgba(255, 100, 100, 0.8)' : 'rgba(0, 255, 136, 0.8)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }, [cursorPos, brushMode, brushSize, maskCols, maskRows]);

  useEffect(() => {
    renderOverlay();
  }, [renderOverlay, detailMask]);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent) => {
      e.preventDefault();
      isPaintingRef.current = true;
      const coords = getMaskCoords(e.clientX, e.clientY);
      if (coords) {
        paintAt(coords.mx, coords.my);
        setDetailMask([...maskRef.current]);
        renderOverlay();
      }
    },
    [getMaskCoords, paintAt, setDetailMask, renderOverlay]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      const coords = getMaskCoords(e.clientX, e.clientY);
      if (coords) {
        setCursorPos({ x: coords.mx, y: coords.my });
      }
      if (!isPaintingRef.current) return;
      if (coords) {
        paintAt(coords.mx, coords.my);
      }
    },
    [getMaskCoords, paintAt]
  );

  const handlePointerUp = useCallback(() => {
    if (isPaintingRef.current) {
      isPaintingRef.current = false;
      setDetailMask([...maskRef.current]);
      renderOverlay();
    }
  }, [setDetailMask, renderOverlay]);

  useEffect(() => {
    const onUp = () => {
      if (isPaintingRef.current) {
        isPaintingRef.current = false;
        setDetailMask([...maskRef.current]);
        renderOverlay();
      }
    };
    window.addEventListener('pointerup', onUp);
    return () => window.removeEventListener('pointerup', onUp);
  }, [setDetailMask, renderOverlay]);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full cursor-crosshair select-none"
      style={{ minHeight: 300 }}
    >
      <img
        src={imageUrl}
        alt="brush target"
        className="w-full h-full object-contain pointer-events-none"
        draggable={false}
      />
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        style={{ touchAction: 'none' }}
      />
      <div className="absolute top-2 left-2 px-2 py-1 rounded bg-black/70 text-xs text-emerald-400 pointer-events-none">
        {brushMode === 'eraser' ? '🧹 擦除模式 — 涂抹还原' : '🖌️ 增强模式 — 涂抹增强细节'}
      </div>
    </div>
  );
}
