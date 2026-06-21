import { create } from 'zustand';

const MASK_COLS = 200;
const MASK_ROWS = 200;

interface AsciiState {
  image: HTMLImageElement | null;
  imageUrl: string | null;
  asciiText: string;
  density: number;
  charSetKey: string;
  invert: boolean;
  fontSize: number;
  detailMask: number[];
  maskCols: number;
  maskRows: number;
  blendMode: boolean;
  brushMode: 'none' | 'brush' | 'eraser';
  brushSize: number;
  maskVersion: number;

  setImage: (image: HTMLImageElement | null, imageUrl: string | null) => void;
  setAsciiText: (text: string) => void;
  setDensity: (density: number) => void;
  setCharSetKey: (key: string) => void;
  setInvert: (invert: boolean) => void;
  setFontSize: (size: number) => void;
  setDetailMask: (mask: number[]) => void;
  setBlendMode: (blend: boolean) => void;
  setBrushMode: (mode: 'none' | 'brush' | 'eraser') => void;
  setBrushSize: (size: number) => void;
  bumpMaskVersion: () => void;
  clearDetailMask: () => void;
  initMask: (cols: number, rows: number) => void;
}

export { MASK_COLS, MASK_ROWS };

export const useAsciiStore = create<AsciiState>((set) => ({
  image: null,
  imageUrl: null,
  asciiText: '',
  density: 50,
  charSetKey: 'standard',
  invert: false,
  fontSize: 12,
  detailMask: [],
  maskCols: MASK_COLS,
  maskRows: MASK_ROWS,
  blendMode: false,
  brushMode: 'none',
  brushSize: 20,
  maskVersion: 0,

  setImage: (image, imageUrl) => set({ image, imageUrl }),
  setAsciiText: (text) => set({ asciiText: text }),
  setDensity: (density) => set({ density }),
  setCharSetKey: (key) => set({ charSetKey: key }),
  setInvert: (invert) => set({ invert }),
  setFontSize: (fontSize) => set({ fontSize }),
  setDetailMask: (mask) => set({ detailMask: mask, maskVersion: Date.now() }),
  setBlendMode: (blendMode) => set({ blendMode }),
  setBrushMode: (brushMode) => set({ brushMode }),
  setBrushSize: (brushSize) => set({ brushSize }),
  bumpMaskVersion: () => set({ maskVersion: Date.now() }),
  clearDetailMask: () => set((state) => ({
    detailMask: new Array(state.maskCols * state.maskRows).fill(0),
    maskVersion: Date.now(),
  })),
  initMask: (cols, rows) => set({
    maskCols: cols,
    maskRows: rows,
    detailMask: new Array(cols * rows).fill(0),
    maskVersion: Date.now(),
  }),
}));
