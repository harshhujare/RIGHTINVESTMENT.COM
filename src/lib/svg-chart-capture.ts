'use client';

import type { ChartImageData } from './calculator-pdf-types';

const assetBase64Cache = new Map<string, Promise<string>>();

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 8192;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

/**
 * Fetches a public asset (e.g., /fonts/*.ttf or /logo.png) and returns its
 * raw base64 string, cached in memory for subsequent PDF generations.
 */
export function loadPublicAssetBase64(url: string): Promise<string> {
  const existing = assetBase64Cache.get(url);
  if (existing) return existing;

  const promise = fetch(url)
    .then(async (res) => {
      if (!res.ok) {
        throw new Error(`Failed to load asset ${url}: ${res.status}`);
      }
      const buffer = await res.arrayBuffer();
      return arrayBufferToBase64(buffer);
    })
    .catch((err) => {
      assetBase64Cache.delete(url);
      throw err;
    });

  assetBase64Cache.set(url, promise);
  return promise;
}

/**
 * Captures the live Recharts SVG surface inside a container as a crisp 3x PNG.
 */
export async function captureChartSvgAsPng(
  containerEl: HTMLElement | null,
): Promise<ChartImageData | null> {
  if (!containerEl) return null;

  const svg =
    containerEl.querySelector<SVGSVGElement>('svg.recharts-surface') ??
    containerEl.querySelector<SVGSVGElement>('svg');
  if (!svg) return null;

  const rect = svg.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return null;

  const clonedSvg = svg.cloneNode(true) as SVGSVGElement;
  clonedSvg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clonedSvg.setAttribute('width', String(rect.width));
  clonedSvg.setAttribute('height', String(rect.height));
  if (!clonedSvg.getAttribute('viewBox')) {
    clonedSvg.setAttribute('viewBox', `0 0 ${rect.width} ${rect.height}`);
  }

  clonedSvg.querySelectorAll<SVGElement>('text, tspan').forEach((node) => {
    node.style.fontFamily =
      '"IBM Plex Sans", system-ui, -apple-system, sans-serif';
  });

  const serialized = new XMLSerializer().serializeToString(clonedSvg);
  const svgDataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(serialized)}`;

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const scale = 3;
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(rect.width * scale);
      canvas.height = Math.round(rect.height * scale);

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(null);
        return;
      }

      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.scale(scale, scale);
      ctx.drawImage(img, 0, 0, rect.width, rect.height);

      try {
        resolve({
          dataUrl: canvas.toDataURL('image/png', 1.0),
          width: rect.width,
          height: rect.height,
        });
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = svgDataUrl;
  });
}

/**
 * Detects scripts outside Latin + general punctuation/currency symbols
 * (e.g., Devanagari / Marathi names) so they can be shaped via Canvas.
 */
export function hasNonLatinScript(text: string): boolean {
  return /[^\u0000-\u024F\u1E00-\u1EFF\u2000-\u20CF]/.test(text);
}

/**
 * Renders non-Latin (e.g., Devanagari) client names onto a 3x transparent Canvas
 * using the browser's native HarfBuzz text shaper for crisp PDF embedding.
 */
export function renderTextBadgeAsPng(
  text: string,
  options: {
    fontSizePx: number;
    fontWeight: string;
    color: string;
    maxWidthPx: number;
  },
): { dataUrl: string; widthMm: number; heightMm: number } {
  const scale = 3;
  const paddingX = 2;
  const paddingY = 4;
  const fontSpec = `${options.fontWeight} ${options.fontSizePx}px "Noto Sans Devanagari", "IBM Plex Sans", system-ui, sans-serif`;

  const measureCanvas = document.createElement('canvas');
  const measureCtx = measureCanvas.getContext('2d');
  let measuredWidth = options.maxWidthPx;
  if (measureCtx) {
    measureCtx.font = fontSpec;
    measuredWidth = Math.min(
      options.maxWidthPx,
      Math.ceil(measureCtx.measureText(text).width) + paddingX * 2,
    );
  }

  const logicalHeight = Math.ceil(options.fontSizePx * 1.45) + paddingY;
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(10, measuredWidth * scale);
  canvas.height = Math.max(10, logicalHeight * scale);

  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.scale(scale, scale);
    ctx.font = fontSpec;
    ctx.fillStyle = options.color;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'right';
    ctx.fillText(text, measuredWidth - paddingX, logicalHeight / 2, options.maxWidthPx);
  }

  const pxToMm = 25.4 / 96;
  return {
    dataUrl: canvas.toDataURL('image/png', 1.0),
    widthMm: measuredWidth * pxToMm,
    heightMm: logicalHeight * pxToMm,
  };
}
