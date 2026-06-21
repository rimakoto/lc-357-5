export const CHAR_SETS: Record<string, string> = {
  simple: ' .:ioVM@',
  standard: " .'^\`,\":;Il!i><~+_-?][}{1)(|/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$",
  blocks: ' ░▒▓█',
  numbers: ' 0123456789',
  ascii: ' .:-=+*#%@',
};

export const CHAR_SET_NAMES: Record<string, string> = {
  simple: '简单',
  standard: '标准',
  blocks: '方块',
  numbers: '数字',
  ascii: 'ASCII',
};

export function imageToAscii(
  image: HTMLImageElement,
  density: number,
  charSet: string,
  invert: boolean = false
): string {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  if (!ctx) return '';

  const cols = Math.max(10, Math.floor(density * 2));
  const aspectRatio = image.height / image.width;
  const rows = Math.floor(cols * aspectRatio * 0.55);

  canvas.width = cols;
  canvas.height = rows;

  ctx.drawImage(image, 0, 0, cols, rows);

  const imageData = ctx.getImageData(0, 0, cols, rows);
  const pixels = imageData.data;

  let asciiText = '';

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const i = (y * cols + x) * 4;
      const r = pixels[i];
      const g = pixels[i + 1];
      const b = pixels[i + 2];

      const gray = 0.299 * r + 0.587 * g + 0.114 * b;

      let charIndex = Math.floor((gray / 255) * (charSet.length - 1));
      if (invert) {
        charIndex = charSet.length - 1 - charIndex;
      }
      charIndex = Math.max(0, Math.min(charSet.length - 1, charIndex));

      asciiText += charSet[charIndex];
    }
    asciiText += '\n';
  }

  return asciiText;
}

export function computeEdgeMap(
  image: HTMLImageElement,
  width: number,
  height: number
): Float32Array {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return new Float32Array(width * height);

  canvas.width = width;
  canvas.height = height;
  ctx.drawImage(image, 0, 0, width, height);

  const imageData = ctx.getImageData(0, 0, width, height);
  const pixels = imageData.data;

  const gray = new Float32Array(width * height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      gray[y * width + x] = 0.299 * pixels[i] + 0.587 * pixels[i + 1] + 0.114 * pixels[i + 2];
    }
  }

  const edgeMap = new Float32Array(width * height);
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const gx =
        -gray[(y - 1) * width + (x - 1)] + gray[(y - 1) * width + (x + 1)]
        - 2 * gray[y * width + (x - 1)] + 2 * gray[y * width + (x + 1)]
        - gray[(y + 1) * width + (x - 1)] + gray[(y + 1) * width + (x + 1)];
      const gy =
        -gray[(y - 1) * width + (x - 1)] - 2 * gray[(y - 1) * width + x] - gray[(y - 1) * width + (x + 1)]
        + gray[(y + 1) * width + (x - 1)] + 2 * gray[(y + 1) * width + x] + gray[(y + 1) * width + (x + 1)];
      edgeMap[y * width + x] = Math.sqrt(gx * gx + gy * gy);
    }
  }

  return edgeMap;
}

function sampleMask(
  detailMask: number[],
  maskCols: number,
  maskRows: number,
  asciiX: number,
  asciiY: number,
  asciiCols: number,
  asciiRows: number
): number {
  const mx = Math.floor((asciiX / Math.max(1, asciiCols - 1)) * (maskCols - 1));
  const my = Math.floor((asciiY / Math.max(1, asciiRows - 1)) * (maskRows - 1));
  const cx = Math.max(0, Math.min(maskCols - 1, mx));
  const cy = Math.max(0, Math.min(maskRows - 1, my));
  return detailMask[cy * maskCols + cx] || 0;
}

function sampleEdgeMap(
  edgeMap: Float32Array,
  edgeW: number,
  edgeH: number,
  asciiX: number,
  asciiY: number,
  asciiCols: number,
  asciiRows: number,
  threshold: number
): number {
  const ex = Math.floor((asciiX / Math.max(1, asciiCols - 1)) * (edgeW - 1));
  const ey = Math.floor((asciiY / Math.max(1, asciiRows - 1)) * (edgeH - 1));
  const cx = Math.max(0, Math.min(edgeW - 1, ex));
  const cy = Math.max(0, Math.min(edgeH - 1, ey));
  return edgeMap[cy * edgeW + cx] > threshold ? 1 : 0;
}

export function imageToAsciiEnhanced(
  image: HTMLImageElement,
  density: number,
  charSet: string,
  invert: boolean,
  detailMask: number[],
  maskCols: number,
  maskRows: number,
  blendMode: boolean
): string {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const baseCols = Math.max(10, Math.floor(density * 2));
  const aspectRatio = image.height / image.width;
  const baseRows = Math.floor(baseCols * aspectRatio * 0.55);

  const hiCols = baseCols * 2;
  const hiRows = baseRows * 2;

  canvas.width = hiCols;
  canvas.height = hiRows;
  ctx.drawImage(image, 0, 0, hiCols, hiRows);

  const imageData = ctx.getImageData(0, 0, hiCols, hiRows);
  const pixels = imageData.data;

  let edgeMap: Float32Array | null = null;
  let edgeW = 0;
  let edgeH = 0;
  if (blendMode) {
    edgeW = Math.min(image.width, 400);
    edgeH = Math.min(image.height, 400);
    edgeMap = computeEdgeMap(image, edgeW, edgeH);
  }

  const edgeThreshold = 40;

  const isEnhanced = (hx: number, hy: number): boolean => {
    const fromBrush = sampleMask(detailMask, maskCols, maskRows, hx, hy, hiCols, hiRows) > 0;
    if (fromBrush) return true;
    if (blendMode && edgeMap) {
      return sampleEdgeMap(edgeMap, edgeW, edgeH, hx, hy, hiCols, hiRows, edgeThreshold) > 0;
    }
    return false;
  };

  let asciiText = '';
  for (let y = 0; y < hiRows; y++) {
    let line = '';
    for (let x = 0; x < hiCols; x++) {
      if (isEnhanced(x, y)) {
        const i = (y * hiCols + x) * 4;
        const r = pixels[i];
        const g = pixels[i + 1];
        const b = pixels[i + 2];
        const gray = 0.299 * r + 0.587 * g + 0.114 * b;
        let charIndex = Math.floor((gray / 255) * (charSet.length - 1));
        if (invert) charIndex = charSet.length - 1 - charIndex;
        charIndex = Math.max(0, Math.min(charSet.length - 1, charIndex));
        line += charSet[charIndex];
      } else {
        const bx = Math.floor(x / 2);
        const by = Math.floor(y / 2);
        if (x % 2 === 0 && y % 2 === 0) {
          const cx1 = bx * 2;
          const cy1 = by * 2;
          let totalGray = 0;
          let count = 0;
          for (let dy = 0; dy < 2 && cy1 + dy < hiRows; dy++) {
            for (let dx = 0; dx < 2 && cx1 + dx < hiCols; dx++) {
              const idx = ((cy1 + dy) * hiCols + (cx1 + dx)) * 4;
              totalGray += 0.299 * pixels[idx] + 0.587 * pixels[idx + 1] + 0.114 * pixels[idx + 2];
              count++;
            }
          }
          const avgGray = totalGray / count;
          let charIndex = Math.floor((avgGray / 255) * (charSet.length - 1));
          if (invert) charIndex = charSet.length - 1 - charIndex;
          charIndex = Math.max(0, Math.min(charSet.length - 1, charIndex));
          line += charSet[charIndex];
        } else {
          line += ' ';
        }
      }
    }
    asciiText += line + '\n';
  }

  return asciiText;
}

export function exportAsciiAsImage(
  asciiText: string,
  fontSize: number = 12,
  bgColor: string = '#0a0a0f',
  textColor: string = '#00ff88'
): string {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  if (!ctx) return '';

  const lines = asciiText.split('\n');
  const maxLineLength = Math.max(...lines.map(line => line.length));

  ctx.font = `${fontSize}px monospace`;
  const charWidth = ctx.measureText('M').width;
  const lineHeight = fontSize * 1.2;

  canvas.width = maxLineLength * charWidth + 20;
  canvas.height = lines.length * lineHeight + 20;

  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.font = `${fontSize}px monospace`;
  ctx.fillStyle = textColor;
  ctx.textBaseline = 'top';

  lines.forEach((line, index) => {
    ctx.fillText(line, 10, 10 + index * lineHeight);
  });

  return canvas.toDataURL('image/png');
}
