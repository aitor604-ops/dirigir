import type { AnimatorIconSerialized, QuadPoints } from '../types';
import { canvasToPngBlob } from './animatorToNiebla';

export interface AnimatorIconRuntime extends AnimatorIconSerialized {
  img: HTMLImageElement | null;
  loadedUrl: string;
  loading: boolean;
}

export function cloneQuad(q: QuadPoints): QuadPoints {
  return [
    [q[0][0], q[0][1]],
    [q[1][0], q[1][1]],
    [q[2][0], q[2][1]],
    [q[3][0], q[3][1]],
  ];
}

export function serializeIcon(ic: AnimatorIconRuntime): AnimatorIconSerialized {
  return {
    id: ic.id,
    name: ic.name,
    imgDataUrl: ic.imgDataUrl,
    origDataUrl: ic.origDataUrl,
    quad: cloneQuad(ic.quad),
    opacity: ic.opacity,
    flipX: !!ic.flipX,
    flipY: !!ic.flipY,
    visible: ic.visible,
  };
}

export function deserializeIcon(raw: AnimatorIconSerialized): AnimatorIconRuntime {
  const validQuad: QuadPoints =
    Array.isArray(raw.quad) && raw.quad.length === 4
      ? [
          [Number(raw.quad[0][0]) || 0, Number(raw.quad[0][1]) || 0],
          [Number(raw.quad[1][0]) || 100, Number(raw.quad[1][1]) || 0],
          [Number(raw.quad[2][0]) || 100, Number(raw.quad[2][1]) || 100],
          [Number(raw.quad[3][0]) || 0, Number(raw.quad[3][1]) || 100],
        ]
      : [
          [50, 50],
          [150, 50],
          [150, 150],
          [50, 150],
        ];
  return {
    id: String(raw.id || `ic_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`),
    name: String(raw.name || 'Icono').slice(0, 50),
    imgDataUrl: String(raw.imgDataUrl || ''),
    origDataUrl: raw.origDataUrl ? String(raw.origDataUrl) : undefined,
    quad: validQuad,
    opacity: typeof raw.opacity === 'number' ? Math.max(0, Math.min(1, raw.opacity)) : 1,
    flipX: !!raw.flipX,
    flipY: !!raw.flipY,
    visible: raw.visible !== false,
    img: null,
    loadedUrl: '',
    loading: false,
  };
}

export function ensureIconImage(
  ic: AnimatorIconRuntime,
  onLoad?: () => void
): HTMLImageElement | null {
  if (!ic.imgDataUrl) return null;
  if (ic.img && ic.loadedUrl === ic.imgDataUrl && ic.img.complete && ic.img.naturalWidth > 0) {
    return ic.img;
  }
  if (ic.loading && ic.loadedUrl === ic.imgDataUrl) {
    return ic.img && ic.img.complete && ic.img.naturalWidth > 0 ? ic.img : null;
  }
  ic.loading = true;
  ic.loadedUrl = ic.imgDataUrl;
  const im = new Image();
  im.onload = () => {
    if (ic.loadedUrl === ic.imgDataUrl) {
      ic.img = im;
      ic.loading = false;
      onLoad?.();
    }
  };
  im.onerror = () => {
    if (ic.loadedUrl === ic.imgDataUrl) {
      ic.loading = false;
    }
  };
  im.src = ic.imgDataUrl;
  return ic.img && ic.img.complete && ic.img.naturalWidth > 0 ? ic.img : null;
}

export function loadIconImageAsync(dataUrl: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    if (!dataUrl) {
      resolve(null);
      return;
    }
    const im = new Image();
    im.onload = () => resolve(im.naturalWidth > 0 ? im : null);
    im.onerror = () => resolve(null);
    im.src = dataUrl;
  });
}

export function quadCenter(q: QuadPoints): [number, number] {
  return [
    (q[0][0] + q[1][0] + q[2][0] + q[3][0]) / 4,
    (q[0][1] + q[1][1] + q[2][1] + q[3][1]) / 4,
  ];
}

export function quadBounds(q: QuadPoints) {
  const xs = [q[0][0], q[1][0], q[2][0], q[3][0]];
  const ys = [q[0][1], q[1][1], q[2][1], q[3][1]];
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  return {
    minX,
    minY,
    maxX,
    maxY,
    w: maxX - minX,
    h: maxY - minY,
  };
}

export function shiftQuad(q: QuadPoints, dx: number, dy: number): QuadPoints {
  return [
    [q[0][0] + dx, q[0][1] + dy],
    [q[1][0] + dx, q[1][1] + dy],
    [q[2][0] + dx, q[2][1] + dy],
    [q[3][0] + dx, q[3][1] + dy],
  ];
}

export interface QuadEdgeHandle {
  key: 't' | 'r' | 'b' | 'l';
  i0: number;
  i1: number;
  x: number;
  y: number;
}

export function edgeMidpointsOfQuad(q: QuadPoints): QuadEdgeHandle[] {
  return [
    { key: 't', i0: 0, i1: 1, x: (q[0][0] + q[1][0]) / 2, y: (q[0][1] + q[1][1]) / 2 },
    { key: 'r', i0: 1, i1: 2, x: (q[1][0] + q[2][0]) / 2, y: (q[1][1] + q[2][1]) / 2 },
    { key: 'b', i0: 2, i1: 3, x: (q[2][0] + q[3][0]) / 2, y: (q[2][1] + q[3][1]) / 2 },
    { key: 'l', i0: 3, i1: 0, x: (q[3][0] + q[0][0]) / 2, y: (q[3][1] + q[0][1]) / 2 },
  ];
}

function pointInTriangle(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number,
  cx: number,
  cy: number
): boolean {
  const v0x = cx - ax;
  const v0y = cy - ay;
  const v1x = bx - ax;
  const v1y = by - ay;
  const v2x = px - ax;
  const v2y = py - ay;

  const dot00 = v0x * v0x + v0y * v0y;
  const dot01 = v0x * v1x + v0y * v1y;
  const dot02 = v0x * v2x + v0y * v2y;
  const dot11 = v1x * v1x + v1y * v1y;
  const dot12 = v1x * v2x + v1y * v2y;

  const denom = dot00 * dot11 - dot01 * dot01;
  if (Math.abs(denom) < 1e-8) return false;
  const inv = 1 / denom;
  const u = (dot11 * dot02 - dot01 * dot12) * inv;
  const v = (dot00 * dot12 - dot01 * dot02) * inv;
  return u >= -0.001 && v >= -0.001 && u + v <= 1.001;
}

export function pointInQuad(pt: { x: number; y: number }, q: QuadPoints): boolean {
  return (
    pointInTriangle(pt.x, pt.y, q[0][0], q[0][1], q[1][0], q[1][1], q[2][0], q[2][1]) ||
    pointInTriangle(pt.x, pt.y, q[0][0], q[0][1], q[2][0], q[2][1], q[3][0], q[3][1])
  );
}

export function bilinearQuadPoint(q: QuadPoints, u: number, v: number): [number, number] {
  const [p0, p1, p2, p3] = q;
  const w0 = (1 - u) * (1 - v);
  const w1 = u * (1 - v);
  const w2 = u * v;
  const w3 = (1 - u) * v;
  return [
    p0[0] * w0 + p1[0] * w1 + p2[0] * w2 + p3[0] * w3,
    p0[1] * w0 + p1[1] * w1 + p2[1] * w2 + p3[1] * w3,
  ];
}

export function cropQuadSubRegion(
  q: QuadPoints,
  uMin: number,
  vMin: number,
  uMax: number,
  vMax: number
): QuadPoints {
  return [
    bilinearQuadPoint(q, uMin, vMin),
    bilinearQuadPoint(q, uMax, vMin),
    bilinearQuadPoint(q, uMax, vMax),
    bilinearQuadPoint(q, uMin, vMax),
  ];
}

export function rotateQuad90(q: QuadPoints, cw = true): QuadPoints {
  const [cx, cy] = quadCenter(q);
  const rot = ([x, y]: [number, number]): [number, number] => {
    const dx = x - cx;
    const dy = y - cy;
    return cw ? [cx - dy, cy + dx] : [cx + dy, cy - dx];
  };
  return [rot(q[0]), rot(q[1]), rot(q[2]), rot(q[3])];
}

export function resetQuadPreserveCenter(
  q: QuadPoints,
  natW: number,
  natH: number
): QuadPoints {
  const [cx, cy] = quadCenter(q);
  const b = quadBounds(q);
  const curDiag = Math.max(24, Math.hypot(b.w, b.h));
  const safeW = Math.max(1, natW);
  const safeH = Math.max(1, natH);
  const natDiag = Math.hypot(safeW, safeH);
  const k = curDiag / natDiag;
  const hw = (safeW * k) / 2;
  const hh = (safeH * k) / 2;
  return [
    [cx - hw, cy - hh],
    [cx + hw, cy - hh],
    [cx + hw, cy + hh],
    [cx - hw, cy + hh],
  ];
}

export function createDefaultQuadForImage(
  iw: number,
  ih: number,
  natW: number,
  natH: number,
  cx?: number,
  cy?: number
): QuadPoints {
  const safeW = Math.max(1, natW);
  const safeH = Math.max(1, natH);
  const targetMax = Math.max(48, Math.min(iw, ih) * 0.22);
  const sc = targetMax / Math.max(safeW, safeH);
  const w = safeW * sc;
  const h = safeH * sc;
  const xCenter = cx ?? iw / 2;
  const yCenter = cy ?? ih / 2;
  const hw = w / 2;
  const hh = h / 2;
  return [
    [xCenter - hw, yCenter - hh],
    [xCenter + hw, yCenter - hh],
    [xCenter + hw, yCenter + hh],
    [xCenter - hw, yCenter + hh],
  ];
}

function drawTexturedTriangle(
  ctx: CanvasRenderingContext2D,
  img: CanvasImageSource,
  u0: number,
  v0: number,
  u1: number,
  v1: number,
  u2: number,
  v2: number,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number
) {
  const du1 = u1 - u0;
  const dv1 = v1 - v0;
  const du2 = u2 - u0;
  const dv2 = v2 - v0;
  const det = du1 * dv2 - du2 * dv1;
  if (Math.abs(det) < 1e-5) return;

  const dx1 = x1 - x0;
  const dy1 = y1 - y0;
  const dx2 = x2 - x0;
  const dy2 = y2 - y0;
  if (Math.abs(dx1 * dy2 - dx2 * dy1) < 0.01) return;

  const inv = 1 / det;
  const a = (dx1 * dv2 - dx2 * dv1) * inv;
  const c = (du1 * dx2 - du2 * dx1) * inv;
  const e = x0 - a * u0 - c * v0;
  const b = (dy1 * dv2 - dy2 * dv1) * inv;
  const d = (du1 * dy2 - du2 * dy1) * inv;
  const f = y0 - b * u0 - d * v0;

  // Slightly expand clip triangle around centroid (~0.45px) to eliminate anti-alias seams
  const cx = (x0 + x1 + x2) / 3;
  const cy = (y0 + y1 + y2) / 3;
  const expand = (px: number, py: number): [number, number] => {
    const vx = px - cx;
    const vy = py - cy;
    const len = Math.hypot(vx, vy) || 1;
    const pad = 0.45;
    return [px + (vx / len) * pad, py + (vy / len) * pad];
  };
  const [cx0, cy0] = expand(x0, y0);
  const [cx1, cy1] = expand(x1, y1);
  const [cx2, cy2] = expand(x2, y2);

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx0, cy0);
  ctx.lineTo(cx1, cy1);
  ctx.lineTo(cx2, cy2);
  ctx.closePath();
  ctx.clip();
  ctx.transform(a, b, c, d, e, f);
  ctx.drawImage(img, 0, 0);
  ctx.restore();
}

export function drawWarpedQuadImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  quad: QuadPoints,
  opts?: {
    opacity?: number;
    flipX?: boolean;
    flipY?: boolean;
    subdiv?: number;
    scale?: number;
    offX?: number;
    offY?: number;
  }
) {
  const sw = img.naturalWidth || img.width;
  const sh = img.naturalHeight || img.height;
  if (!sw || !sh) return;

  const opacity = opts?.opacity ?? 1;
  if (opacity <= 0.001) return;

  const flipX = !!opts?.flipX;
  const flipY = !!opts?.flipY;
  const scale = opts?.scale ?? 1;
  const offX = opts?.offX ?? 0;
  const offY = opts?.offY ?? 0;
  const N = Math.max(2, Math.min(14, opts?.subdiv ?? 8));

  const mapU = (t: number) => (flipX ? (1 - t) * sw : t * sw);
  const mapV = (t: number) => (flipY ? (1 - t) * sh : t * sh);

  const gridX: number[][] = [];
  const gridY: number[][] = [];
  const gridU: number[][] = [];
  const gridV: number[][] = [];

  for (let row = 0; row <= N; row++) {
    const vNorm = row / N;
    const xr: number[] = [];
    const yr: number[] = [];
    const ur: number[] = [];
    const vr: number[] = [];
    for (let col = 0; col <= N; col++) {
      const uNorm = col / N;
      const [qx, qy] = bilinearQuadPoint(quad, uNorm, vNorm);
      xr.push(qx * scale + offX);
      yr.push(qy * scale + offY);
      ur.push(mapU(uNorm));
      vr.push(mapV(vNorm));
    }
    gridX.push(xr);
    gridY.push(yr);
    gridU.push(ur);
    gridV.push(vr);
  }

  ctx.save();
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = opacity;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  for (let row = 0; row < N; row++) {
    for (let col = 0; col < N; col++) {
      const u00 = gridU[row][col];
      const v00 = gridV[row][col];
      const u10 = gridU[row][col + 1];
      const v10 = gridV[row][col + 1];
      const u11 = gridU[row + 1][col + 1];
      const v11 = gridV[row + 1][col + 1];
      const u01 = gridU[row + 1][col];
      const v01 = gridV[row + 1][col];

      const x00 = gridX[row][col];
      const y00 = gridY[row][col];
      const x10 = gridX[row][col + 1];
      const y10 = gridY[row][col + 1];
      const x11 = gridX[row + 1][col + 1];
      const y11 = gridY[row + 1][col + 1];
      const x01 = gridX[row + 1][col];
      const y01 = gridY[row + 1][col];

      drawTexturedTriangle(
        ctx,
        img,
        u00,
        v00,
        u10,
        v10,
        u11,
        v11,
        x00,
        y00,
        x10,
        y10,
        x11,
        y11
      );
      drawTexturedTriangle(
        ctx,
        img,
        u00,
        v00,
        u11,
        v11,
        u01,
        v01,
        x00,
        y00,
        x11,
        y11,
        x01,
        y01
      );
    }
  }

  ctx.restore();
}

export function renderIconsToContext(
  ctx: CanvasRenderingContext2D,
  icons: AnimatorIconRuntime[],
  opts: {
    scale: number;
    offX: number;
    offY: number;
    subdiv?: number;
    onIconLoad?: () => void;
  }
) {
  for (const ic of icons) {
    if (!ic.visible) continue;
    const im = ensureIconImage(ic, opts.onIconLoad);
    if (!im) continue;
    drawWarpedQuadImage(ctx, im, ic.quad, {
      opacity: ic.opacity,
      flipX: ic.flipX,
      flipY: ic.flipY,
      subdiv: opts.subdiv ?? 8,
      scale: opts.scale,
      offX: opts.offX,
      offY: opts.offY,
    });
  }
}

export function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onload = () => resolve(String(fr.result || ''));
    fr.onerror = () => reject(fr.error || new Error('No se pudo leer la imagen.'));
    fr.readAsDataURL(blob);
  });
}

export async function fileToIconDataUrl(
  file: File | Blob,
  maxDim = 1024
): Promise<{ dataUrl: string; width: number; height: number }> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const im = new Image();
      im.onload = () => resolve(im);
      im.onerror = () => reject(new Error('No se pudo cargar esa imagen.'));
      im.src = url;
    });
    const nw = img.naturalWidth || img.width;
    const nh = img.naturalHeight || img.height;
    if (!nw || !nh) throw new Error('Imagen vacía.');
    const scale = Math.max(nw, nh) > maxDim ? maxDim / Math.max(nw, nh) : 1;
    const w = Math.max(1, Math.round(nw * scale));
    const h = Math.max(1, Math.round(nh * scale));
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    if (!ctx) throw new Error('No se pudo procesar la imagen.');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, w, h);
    return {
      dataUrl: c.toDataURL('image/png'),
      width: w,
      height: h,
    };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function buildCompositeMapBlob(
  baseImg: CanvasImageSource,
  icons: AnimatorIconRuntime[],
  iw: number,
  ih: number
): Promise<Blob> {
  const visibleIcons = icons.filter((ic) => ic.visible);
  const loadedImgs = await Promise.all(
    visibleIcons.map(async (ic) => {
      if (ic.img && ic.loadedUrl === ic.imgDataUrl && ic.img.complete && ic.img.naturalWidth > 0) {
        return ic.img;
      }
      return loadIconImageAsync(ic.imgDataUrl);
    })
  );

  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(iw));
  c.height = Math.max(1, Math.round(ih));
  const ctx = c.getContext('2d');
  if (!ctx) throw new Error('No se pudo generar el mapa compuesto.');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(baseImg, 0, 0, c.width, c.height);

  visibleIcons.forEach((ic, idx) => {
    const im = loadedImgs[idx];
    if (!im) return;
    drawWarpedQuadImage(ctx, im, ic.quad, {
      opacity: ic.opacity,
      flipX: ic.flipX,
      flipY: ic.flipY,
      subdiv: 10,
      scale: 1,
      offX: 0,
      offY: 0,
    });
  });

  return canvasToPngBlob(c);
}
