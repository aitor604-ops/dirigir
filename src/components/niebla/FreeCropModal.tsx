import { useEffect, useRef, useState } from 'react';
import { ArrowLeftRight, ChevronLeft, ChevronRight, PenTool, X } from 'lucide-react';
import type {
  CropRect,
  GridConfig,
  MapEffectRecord,
  MapKind,
  MapRecord,
  TokenRecord,
  TrapRecord,
} from '../../types';
import { dbPutMap } from '../../utils/db';

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const modN = (a: number, n: number) => ((a % n) + n) % n;
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
const toBlobP = (c: HTMLCanvasElement, type = 'image/png') =>
  new Promise<Blob | null>((res) => c.toBlob(res, type));

type Pt = [number, number];

interface CutStroke {
  pts: Pt[];
  closed: boolean;
}

interface PartitionRegion {
  id: number;
  layer: number;
  area: number;
  minGx: number;
  minGy: number;
  maxGx: number;
  maxGy: number;
  labelGx: number;
  labelGy: number;
  bx: number;
  by: number;
  bw: number;
  bh: number;
}

const LAYER_TINTS: Array<[number, number, number]> = [
  [242, 184, 75], // amber
  [76, 175, 224], // cyan
  [92, 198, 128], // emerald
  [189, 125, 232], // violet
  [235, 108, 118], // coral
  [235, 152, 78], // orange
  [120, 208, 194], // teal
  [226, 198, 92], // gold
];

function segCrossDetail(
  a: Pt,
  b: Pt,
  c: Pt,
  d: Pt
): { pt: Pt; t: number; u: number } | null {
  const abx = b[0] - a[0];
  const aby = b[1] - a[1];
  const cdx = d[0] - c[0];
  const cdy = d[1] - c[1];
  const den = abx * cdy - aby * cdx;
  if (Math.abs(den) < 1e-6) return null;
  const acx = c[0] - a[0];
  const acy = c[1] - a[1];
  const t = (acx * cdy - acy * cdx) / den;
  const u = (acx * aby - acy * abx) / den;
  if (t < 0 || t > 1 || u < 0 || u > 1) return null;
  return { pt: [a[0] + t * abx, a[1] + t * aby], t, u };
}

function closestPointOnSeg(p: Pt, a: Pt, b: Pt): { pt: Pt; dist: number } {
  const abx = b[0] - a[0];
  const aby = b[1] - a[1];
  const len2 = abx * abx + aby * aby;
  if (len2 < 1e-8) return { pt: [a[0], a[1]], dist: Math.hypot(p[0] - a[0], p[1] - a[1]) };
  const t = clamp(((p[0] - a[0]) * abx + (p[1] - a[1]) * aby) / len2, 0, 1);
  const cx = a[0] + t * abx;
  const cy = a[1] + t * aby;
  return { pt: [cx, cy], dist: Math.hypot(p[0] - cx, p[1] - cy) };
}

function distToStroke(p: Pt, st: CutStroke): { pt: Pt; dist: number } {
  let best = { pt: p, dist: Infinity };
  const n = st.pts.length;
  const limit = st.closed ? n : n - 1;
  for (let i = 0; i < limit; i++) {
    const a = st.pts[i];
    const b = st.pts[(i + 1) % n];
    const res = closestPointOnSeg(p, a, b);
    if (res.dist < best.dist) best = res;
  }
  return best;
}

function snapToExisting(
  p: Pt,
  strokes: CutStroke[],
  tol: number
): { pt: Pt; snapped: boolean } {
  let bestDist = tol;
  let bestPt = p;
  let snapped = false;
  for (const st of strokes) {
    const res = distToStroke(p, st);
    if (res.dist <= bestDist) {
      bestDist = res.dist;
      bestPt = res.pt;
      snapped = true;
    }
  }
  return { pt: bestPt, snapped };
}

function strokeLength(pts: Pt[]): number {
  let len = 0;
  for (let i = 1; i < pts.length; i++) {
    len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  }
  return len;
}

function findCrossingAgainstExisting(
  a: Pt,
  b: Pt,
  existing: CutStroke[],
  ignoreStartOnExisting: boolean
): { pt: Pt; t: number } | null {
  let earliest: { pt: Pt; t: number } | null = null;
  for (const st of existing) {
    const n = st.pts.length;
    const limit = st.closed ? n : n - 1;
    for (let i = 0; i < limit; i++) {
      const c = st.pts[i];
      const d = st.pts[(i + 1) % n];
      const hit = segCrossDetail(a, b, c, d);
      if (!hit) continue;
      if (ignoreStartOnExisting && hit.t <= 0.02) continue;
      if (!earliest || hit.t < earliest.t) {
        earliest = { pt: hit.pt, t: hit.t };
      }
    }
  }
  return earliest;
}

function findSelfCrossing(
  cur: Pt[],
  next: Pt,
  closeTolImg: number,
  minLoopArcImg: number
): { kind: 'close'; pt: Pt } | { kind: 'cross'; pt: Pt } | null {
  const n = cur.length;
  if (n < 3) return null;
  const last = cur[n - 1];
  let earliest: { pt: Pt; t: number; idx: number } | null = null;
  // Skip the immediately preceding segments (n-2 and n-3) to avoid vertex false positives
  for (let i = 0; i <= n - 4; i++) {
    const hit = segCrossDetail(last, next, cur[i], cur[i + 1]);
    if (!hit) continue;
    if (!earliest || hit.t < earliest.t) {
      earliest = { pt: hit.pt, t: hit.t, idx: i };
    }
  }
  if (!earliest) return null;
  if (
    earliest.idx <= 1 &&
    Math.hypot(earliest.pt[0] - cur[0][0], earliest.pt[1] - cur[0][1]) <= closeTolImg * 1.3 &&
    strokeLength(cur) >= minLoopArcImg
  ) {
    return { kind: 'close', pt: [cur[0][0], cur[0][1]] };
  }
  return { kind: 'cross', pt: earliest.pt };
}

function nearestBorderPoint(p: Pt, iw: number, ih: number): Pt {
  const candidates: Array<{ d: number; pt: Pt }> = [
    { d: Math.abs(p[0]), pt: [0, clamp(p[1], 0, ih)] },
    { d: Math.abs(iw - p[0]), pt: [iw, clamp(p[1], 0, ih)] },
    { d: Math.abs(p[1]), pt: [clamp(p[0], 0, iw), 0] },
    { d: Math.abs(ih - p[1]), pt: [clamp(p[0], 0, iw), ih] },
  ];
  candidates.sort((a, b) => a.d - b.d);
  return candidates[0].pt;
}

function outwardDir(pts: Pt[], atStart: boolean, lookBackImg: number): Pt | null {
  const n = pts.length;
  if (n < 2) return null;
  const end = atStart ? pts[0] : pts[n - 1];
  let ref = atStart ? pts[1] : pts[n - 2];
  let acc = 0;
  if (atStart) {
    for (let i = 1; i < n; i++) {
      acc += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      ref = pts[i];
      if (acc >= lookBackImg) break;
    }
  } else {
    for (let i = n - 2; i >= 0; i--) {
      acc += Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
      ref = pts[i];
      if (acc >= lookBackImg) break;
    }
  }
  const dx = end[0] - ref[0];
  const dy = end[1] - ref[1];
  const len = Math.hypot(dx, dy);
  if (len < 1e-4) {
    const fb = atStart ? pts[1] : pts[n - 2];
    const fdx = end[0] - fb[0];
    const fdy = end[1] - fb[1];
    const fl = Math.hypot(fdx, fdy);
    if (fl < 1e-4) return null;
    return [fdx / fl, fdy / fl];
  }
  return [dx / len, dy / len];
}

function raycastToBarrier(
  origin: Pt,
  dir: Pt,
  existing: CutStroke[],
  ownPts: Pt[],
  atStart: boolean,
  iw: number,
  ih: number
): Pt | null {
  const rayLen = (iw + ih) * 2 + 100;
  const startPt: Pt = [origin[0] + dir[0] * 0.25, origin[1] + dir[1] * 0.25];
  const endPt: Pt = [origin[0] + dir[0] * rayLen, origin[1] + dir[1] * rayLen];

  let bestT = Infinity;
  let bestPt: Pt | null = null;

  const borders: Array<[Pt, Pt]> = [
    [
      [0, 0],
      [iw, 0],
    ],
    [
      [iw, 0],
      [iw, ih],
    ],
    [
      [iw, ih],
      [0, ih],
    ],
    [
      [0, ih],
      [0, 0],
    ],
  ];
  for (const [c, d] of borders) {
    const hit = segCrossDetail(startPt, endPt, c, d);
    if (hit && hit.t < bestT) {
      bestT = hit.t;
      bestPt = hit.pt;
    }
  }

  for (const st of existing) {
    const n = st.pts.length;
    const limit = st.closed ? n : n - 1;
    for (let i = 0; i < limit; i++) {
      const hit = segCrossDetail(startPt, endPt, st.pts[i], st.pts[(i + 1) % n]);
      if (hit && hit.t < bestT) {
        bestT = hit.t;
        bestPt = hit.pt;
      }
    }
  }

  // Also stop before crossing own stroke body if curving sharply
  const skipFrom = atStart ? 3 : 0;
  const skipTo = atStart ? ownPts.length - 1 : Math.max(0, ownPts.length - 4);
  for (let i = skipFrom; i < skipTo; i++) {
    const hit = segCrossDetail(startPt, endPt, ownPts[i], ownPts[i + 1]);
    if (hit && hit.t < bestT) {
      bestT = hit.t;
      bestPt = hit.pt;
    }
  }

  if (!bestPt) return null;
  return [clamp(bestPt[0], 0, iw), clamp(bestPt[1], 0, ih)];
}

function finalizeOpenStrokeEnds(
  pts: Pt[],
  startPinned: boolean,
  endPinned: boolean,
  existing: CutStroke[],
  iw: number,
  ih: number,
  sc: number
): Pt[] {
  let out = pts.map((p) => [p[0], p[1]] as Pt);
  const edgeSnapTol = Math.max(2, 4 / sc);
  const lookBack = Math.max(8, 28 / sc);

  const isOnBorderOrBarrier = (p: Pt, pinned: boolean) => {
    if (pinned) return true;
    if (
      p[0] <= edgeSnapTol ||
      p[0] >= iw - edgeSnapTol ||
      p[1] <= edgeSnapTol ||
      p[1] >= ih - edgeSnapTol
    ) {
      return true;
    }
    return snapToExisting(p, existing, edgeSnapTol).snapped;
  };

  const snapIfBorderClose = (p: Pt): Pt => {
    let x = p[0];
    let y = p[1];
    if (x <= edgeSnapTol) x = 0;
    else if (x >= iw - edgeSnapTol) x = iw;
    if (y <= edgeSnapTol) y = 0;
    else if (y >= ih - edgeSnapTol) y = ih;
    return [x, y];
  };

  if (isOnBorderOrBarrier(out[0], startPinned)) {
    out[0] = snapIfBorderClose(out[0]);
  } else {
    const dirStart = outwardDir(out, true, lookBack);
    const hitStart = dirStart
      ? raycastToBarrier(out[0], dirStart, existing, out, true, iw, ih)
      : null;
    out.unshift(hitStart || nearestBorderPoint(out[0], iw, ih));
  }

  const lastIdx = out.length - 1;
  if (isOnBorderOrBarrier(out[lastIdx], endPinned)) {
    out[lastIdx] = snapIfBorderClose(out[lastIdx]);
  } else {
    const dirEnd = outwardDir(out, false, lookBack);
    const hitEnd = dirEnd
      ? raycastToBarrier(out[lastIdx], dirEnd, existing, out, false, iw, ih)
      : null;
    out.push(hitEnd || nearestBorderPoint(out[lastIdx], iw, ih));
  }

  return out;
}

function drawFourConnectedWall(
  grid: Int32Array,
  gridW: number,
  gridH: number,
  x0: number,
  y0: number,
  x1: number,
  y1: number
) {
  let cx = clamp(x0, 0, gridW - 1);
  let cy = clamp(y0, 0, gridH - 1);
  const tx = clamp(x1, 0, gridW - 1);
  const ty = clamp(y1, 0, gridH - 1);
  const dx = Math.abs(tx - cx);
  const dy = Math.abs(ty - cy);
  const sx = cx < tx ? 1 : -1;
  const sy = cy < ty ? 1 : -1;
  let err = dx - dy;

  grid[cy * gridW + cx] = -1;
  while (cx !== tx || cy !== ty) {
    const e2 = 2 * err;
    const stepX = e2 > -dy;
    const stepY = e2 < dx;
    if (stepX) {
      err -= dy;
      cx += sx;
      grid[cy * gridW + cx] = -1;
    }
    if (stepY) {
      err += dx;
      cy += sy;
      grid[cy * gridW + cx] = -1;
    }
  }
}

function partitionRegions(
  strokes: CutStroke[],
  iw: number,
  ih: number,
  gridW: number,
  gridH: number
): { labels: Int32Array; regions: PartitionRegion[] } {
  const total = gridW * gridH;
  const labels = new Int32Array(total);
  if (!strokes.length || gridW < 2 || gridH < 2) {
    return { labels, regions: [] };
  }

  const kx = (gridW - 1) / Math.max(1, iw);
  const ky = (gridH - 1) / Math.max(1, ih);

  for (const st of strokes) {
    const n = st.pts.length;
    if (n < 2) continue;
    const limit = st.closed ? n : n - 1;
    for (let i = 0; i < limit; i++) {
      const a = st.pts[i];
      const b = st.pts[(i + 1) % n];
      drawFourConnectedWall(
        labels,
        gridW,
        gridH,
        Math.round(a[0] * kx),
        Math.round(a[1] * ky),
        Math.round(b[0] * kx),
        Math.round(b[1] * ky)
      );
    }
  }

  interface RawComp {
    id: number;
    area: number;
    minGx: number;
    minGy: number;
    maxGx: number;
    maxGy: number;
    sumGx: number;
    sumGy: number;
    edgesTouched: number;
  }

  const queue = new Int32Array(total);
  const rawComps: RawComp[] = [];
  let nextId = 1;

  for (let start = 0; start < total; start++) {
    if (labels[start] !== 0) continue;
    const id = nextId++;
    let head = 0;
    let tail = 0;
    queue[tail++] = start;
    labels[start] = id;

    let area = 0;
    let minGx = gridW;
    let minGy = gridH;
    let maxGx = 0;
    let maxGy = 0;
    let sumGx = 0;
    let sumGy = 0;
    let touchT = false;
    let touchB = false;
    let touchL = false;
    let touchR = false;

    while (head < tail) {
      const idx = queue[head++];
      const gx = idx % gridW;
      const gy = (idx - gx) / gridW;
      area++;
      if (gx < minGx) minGx = gx;
      if (gx > maxGx) maxGx = gx;
      if (gy < minGy) minGy = gy;
      if (gy > maxGy) maxGy = gy;
      sumGx += gx;
      sumGy += gy;
      if (gy === 0) touchT = true;
      if (gy === gridH - 1) touchB = true;
      if (gx === 0) touchL = true;
      if (gx === gridW - 1) touchR = true;

      if (gx > 0 && labels[idx - 1] === 0) {
        labels[idx - 1] = id;
        queue[tail++] = idx - 1;
      }
      if (gx + 1 < gridW && labels[idx + 1] === 0) {
        labels[idx + 1] = id;
        queue[tail++] = idx + 1;
      }
      if (gy > 0 && labels[idx - gridW] === 0) {
        labels[idx - gridW] = id;
        queue[tail++] = idx - gridW;
      }
      if (gy + 1 < gridH && labels[idx + gridW] === 0) {
        labels[idx + gridW] = id;
        queue[tail++] = idx + gridW;
      }
    }

    const edgesTouched =
      (touchT ? 1 : 0) + (touchB ? 1 : 0) + (touchL ? 1 : 0) + (touchR ? 1 : 0);
    rawComps.push({
      id,
      area,
      minGx,
      minGy,
      maxGx,
      maxGy,
      sumGx,
      sumGy,
      edgesTouched,
    });
  }

  const minAreaPx = Math.max(12, Math.round(total * 0.0012));
  const kept = rawComps.filter((c) => c.area >= minAreaPx);
  if (kept.length <= 1) {
    return { labels, regions: [] };
  }

  const validSet = new Set(kept.map((c) => c.id));
  for (let i = 0; i < total; i++) {
    if (labels[i] > 0 && !validSet.has(labels[i])) {
      labels[i] = -1;
    }
  }

  // Dilate valid regions into the 1-px barrier pixels so there are ZERO gaps/seams
  let dilTail = 0;
  for (let idx = 0; idx < total; idx++) {
    if (labels[idx] !== -1) continue;
    const gx = idx % gridW;
    const gy = (idx - gx) / gridW;
    let nId = 0;
    if (gx > 0 && labels[idx - 1] > 0) nId = labels[idx - 1];
    else if (gx + 1 < gridW && labels[idx + 1] > 0) nId = labels[idx + 1];
    else if (gy > 0 && labels[idx - gridW] > 0) nId = labels[idx - gridW];
    else if (gy + 1 < gridH && labels[idx + gridW] > 0) nId = labels[idx + gridW];
    if (nId > 0) {
      queue[dilTail++] = idx;
    }
  }

  let dilHead = 0;
  while (dilHead < dilTail) {
    const idx = queue[dilHead++];
    if (labels[idx] > 0) continue;
    const gx = idx % gridW;
    const gy = (idx - gx) / gridW;
    let nId = 0;
    if (gx > 0 && labels[idx - 1] > 0) nId = labels[idx - 1];
    else if (gx + 1 < gridW && labels[idx + 1] > 0) nId = labels[idx + 1];
    else if (gy > 0 && labels[idx - gridW] > 0) nId = labels[idx - gridW];
    else if (gy + 1 < gridH && labels[idx + gridW] > 0) nId = labels[idx + gridW];
    if (nId > 0) {
      labels[idx] = nId;
      if (gx > 0 && labels[idx - 1] === -1) queue[dilTail++] = idx - 1;
      if (gx + 1 < gridW && labels[idx + 1] === -1) queue[dilTail++] = idx + 1;
      if (gy > 0 && labels[idx - gridW] === -1) queue[dilTail++] = idx - gridW;
      if (gy + 1 < gridH && labels[idx + gridW] === -1) queue[dilTail++] = idx + gridW;
    }
  }

  // Sort: interior/enclosed shapes first (e.g. circle = Capa 1, outer remainder = Capa 2),
  // ties ordered top-left to bottom-right
  kept.sort((a, b) => {
    if (a.edgesTouched !== b.edgesTouched) return a.edgesTouched - b.edgesTouched;
    const aScore = a.sumGy / a.area / gridH + a.sumGx / a.area / gridW;
    const bScore = b.sumGy / b.area / gridH + b.sumGx / b.area / gridW;
    return aScore - bScore;
  });

  // Compute safe interior label spot (longest horizontal span near vertical centroid)
  const scaleToImgX = iw / Math.max(1, gridW - 1);
  const scaleToImgY = ih / Math.max(1, gridH - 1);

  const regions: PartitionRegion[] = kept.map((c, idx) => {
    const cy = c.sumGy / c.area;
    let bestSpanScore = -1;
    let labelGx = Math.round(c.sumGx / c.area);
    let labelGy = Math.round(cy);

    const rowStep = Math.max(1, Math.floor((c.maxGy - c.minGy) / 48));
    for (let gy = c.minGy; gy <= c.maxGy; gy += rowStep) {
      const rowOff = gy * gridW;
      let runStart = -1;
      for (let gx = c.minGx; gx <= c.maxGx + 1; gx++) {
        const inside = gx <= c.maxGx && labels[rowOff + gx] === c.id;
        if (inside && runStart === -1) {
          runStart = gx;
        } else if (!inside && runStart !== -1) {
          const runLen = gx - runStart;
          const distPenalty = 1 + Math.abs(gy - cy) / Math.max(1, c.maxGy - c.minGy);
          const score = runLen / distPenalty;
          if (score > bestSpanScore) {
            bestSpanScore = score;
            labelGx = Math.round((runStart + gx - 1) / 2);
            labelGy = gy;
          }
          runStart = -1;
        }
      }
    }

    const bx = clamp(Math.floor(c.minGx * scaleToImgX), 0, Math.max(0, iw - 1));
    const by = clamp(Math.floor(c.minGy * scaleToImgY), 0, Math.max(0, ih - 1));
    const bx2 = clamp(Math.ceil((c.maxGx + 1) * scaleToImgX), bx + 1, iw);
    const by2 = clamp(Math.ceil((c.maxGy + 1) * scaleToImgY), by + 1, ih);

    return {
      id: c.id,
      layer: idx + 1,
      area: c.area,
      minGx: c.minGx,
      minGy: c.minGy,
      maxGx: c.maxGx,
      maxGy: c.maxGy,
      labelGx,
      labelGy,
      bx,
      by,
      bw: bx2 - bx,
      bh: by2 - by,
    };
  });

  return { labels, regions };
}

function rotCanvas(src: CanvasImageSource, sw: number, sh: number, rot: number) {
  const c = document.createElement('canvas');
  const sw2 = rot === 90 || rot === 270;
  c.width = sw2 ? sh : sw;
  c.height = sw2 ? sw : sh;
  const g = c.getContext('2d')!;
  g.translate(c.width / 2, c.height / 2);
  g.rotate((rot * Math.PI) / 180);
  g.drawImage(src, -sw / 2, -sh / 2);
  return c;
}

export interface FreeCropSource {
  bmp: CanvasImageSource;
  iw: number;
  ih: number;
  curRec: MapRecord | null;
  curBlob: Blob;
  curKind: MapKind;
  mapRot: number;
  animCrop: CropRect | null;
  animMaskBmp: ImageBitmap | null;
  fc: HTMLCanvasElement;
  fs: number;
  grid: GridConfig;
  traps: TrapRecord[];
  tokens: TokenRecord[];
  effects: MapEffectRecord[];
}

interface FreeCropModalProps {
  open: boolean;
  getSource: () => FreeCropSource | null;
  onFlushCurrent: () => Promise<void>;
  onCreatedCrop: (newId: string, count: number) => Promise<void>;
  onClose: () => void;
}

export function FreeCropModal({
  open,
  getSource,
  onFlushCurrent,
  onCreatedCrop,
  onClose,
}: FreeCropModalProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const strokesRef = useRef<CutStroke[]>([]);
  const curRef = useRef<Pt[] | null>(null);
  const curMetaRef = useRef<{
    startPinned: boolean;
    endPinned: boolean;
    locked: boolean;
    closedSnap: boolean;
    nearStart: boolean;
  }>({
    startPinned: false,
    endPinned: false,
    locked: false,
    closedSnap: false,
    nearStart: false,
  });
  const scRef = useRef(1);
  const partCacheRef = useRef<{
    strokeKey: string;
    iw: number;
    ih: number;
    w: number;
    h: number;
    labels: Int32Array;
    regions: PartitionRegion[];
  } | null>(null);
  const orderedIdsRef = useRef<number[]>([]);
  const pointerModeRef = useRef<'draw' | 'reorder'>('draw');
  const swapPickIdRef = useRef<number | null>(null);

  const [strokeCount, setStrokeCount] = useState(0);
  const [regionCount, setRegionCount] = useState(0);
  const [orderedIds, setOrderedIds] = useState<number[]>([]);
  const [pointerMode, setPointerMode] = useState<'draw' | 'reorder'>('draw');
  const [swapPickId, setSwapPickId] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [hintMsg, setHintMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  pointerModeRef.current = pointerMode;
  swapPickIdRef.current = swapPickId;

  const setOrderList = (next: number[]) => {
    orderedIdsRef.current = next;
    setOrderedIds(next);
  };

  const swapOrderByIds = (idA: number, idB: number) => {
    if (idA === idB) return;
    const cur = orderedIdsRef.current.slice();
    const ia = cur.indexOf(idA);
    const ib = cur.indexOf(idB);
    if (ia < 0 || ib < 0) return;
    [cur[ia], cur[ib]] = [cur[ib], cur[ia]];
    setOrderList(cur);
    drawPreview();
  };

  const moveOrderAt = (idx: number, dir: -1 | 1) => {
    const nextIdx = idx + dir;
    const cur = orderedIdsRef.current.slice();
    if (nextIdx < 0 || nextIdx >= cur.length) return;
    [cur[idx], cur[nextIdx]] = [cur[nextIdx], cur[idx]];
    setOrderList(cur);
    drawPreview();
  };

  const drawPreview = () => {
    const src = getSource();
    const cp = canvasRef.current;
    if (!src || !cp) return;
    const maxW = Math.min(760, window.innerWidth - 64);
    const maxH = Math.max(160, Math.min(440, window.innerHeight * 0.5));
    const sc = Math.min(4, maxW / src.iw, maxH / src.ih);
    scRef.current = sc;
    cp.width = Math.max(40, Math.round(src.iw * sc));
    cp.height = Math.max(40, Math.round(src.ih * sc));
    const g = cp.getContext('2d');
    if (!g) return;
    g.drawImage(src.bmp, 0, 0, cp.width, cp.height);

    const finished = strokesRef.current;
    const strokeKey = finished
      .map((s) => `${s.closed ? 1 : 0}:${s.pts.length}:${s.pts[0]?.[0].toFixed(1)},${s.pts[0]?.[1].toFixed(1)}:${s.pts[s.pts.length - 1]?.[0].toFixed(1)},${s.pts[s.pts.length - 1]?.[1].toFixed(1)}`)
      .join('|');

    let part: { labels: Int32Array; regions: PartitionRegion[] };
    const cached = partCacheRef.current;
    if (
      cached &&
      cached.strokeKey === strokeKey &&
      cached.iw === src.iw &&
      cached.ih === src.ih &&
      cached.w === cp.width &&
      cached.h === cp.height
    ) {
      part = { labels: cached.labels, regions: cached.regions };
    } else {
      part = partitionRegions(finished, src.iw, src.ih, cp.width, cp.height);
      partCacheRef.current = {
        strokeKey,
        iw: src.iw,
        ih: src.ih,
        w: cp.width,
        h: cp.height,
        labels: part.labels,
        regions: part.regions,
      };
      const defaultOrder = part.regions.map((r) => r.id);
      setOrderList(defaultOrder);
      setRegionCount(part.regions.length);
      if (part.regions.length < 2 && pointerModeRef.current === 'reorder') {
        setPointerMode('draw');
      }
      setSwapPickId(null);
    }

    const orderIds =
      orderedIdsRef.current.length === part.regions.length
        ? orderedIdsRef.current
        : part.regions.map((r) => r.id);

    const regionById = new Map<number, PartitionRegion>();
    part.regions.forEach((r) => regionById.set(r.id, r));
    const displayPosById = new Map<number, number>();
    orderIds.forEach((id, pos) => displayPosById.set(id, pos));

    // Subtle colored tint per partitioned layer region
    if (part.regions.length >= 2) {
      const tintCanvas = document.createElement('canvas');
      tintCanvas.width = cp.width;
      tintCanvas.height = cp.height;
      const tg = tintCanvas.getContext('2d')!;
      const imgData = tg.createImageData(cp.width, cp.height);
      const data = imgData.data;
      const colorMap = new Map<number, [number, number, number]>();
      const alphaMap = new Map<number, number>();
      part.regions.forEach((reg) => {
        const pos = displayPosById.get(reg.id) ?? 0;
        colorMap.set(reg.id, LAYER_TINTS[pos % LAYER_TINTS.length]);
        alphaMap.set(reg.id, swapPickIdRef.current === reg.id ? 92 : 46);
      });

      const total = cp.width * cp.height;
      for (let i = 0; i < total; i++) {
        const rid = part.labels[i];
        const col = colorMap.get(rid);
        if (!col) continue;
        const p = i * 4;
        data[p] = col[0];
        data[p + 1] = col[1];
        data[p + 2] = col[2];
        data[p + 3] = alphaMap.get(rid) || 46;
      }
      tg.putImageData(imgData, 0, 0);
      g.drawImage(tintCanvas, 0, 0);
    }

    // Finished dividing strokes
    g.lineJoin = 'round';
    g.lineCap = 'round';
    for (const st of finished) {
      if (st.pts.length < 2) continue;
      g.beginPath();
      st.pts.forEach((p, i) => {
        if (i) g.lineTo(p[0] * sc, p[1] * sc);
        else g.moveTo(p[0] * sc, p[1] * sc);
      });
      if (st.closed) g.closePath();
      g.lineWidth = 4.5;
      g.strokeStyle = 'rgba(0,0,0,.85)';
      g.stroke();
      g.lineWidth = 2.2;
      g.strokeStyle = '#f2b84b';
      g.stroke();
    }

    // Layer labels inside each partitioned region
    for (let pos = 0; pos < orderIds.length; pos++) {
      const reg = regionById.get(orderIds[pos]);
      if (!reg) continue;
      const col = LAYER_TINTS[pos % LAYER_TINTS.length];
      const isPicked = swapPickIdRef.current === reg.id;
      const text = `Capa ${pos + 1}`;
      const cx = clamp(reg.labelGx, 36, Math.max(36, cp.width - 36));
      const cy = clamp(reg.labelGy, 18, Math.max(18, cp.height - 18));

      g.save();
      g.font = '700 13px system-ui,sans-serif';
      const tw = g.measureText(text).width;
      const pw = tw + 16;
      const ph = 24;
      g.fillStyle = isPicked ? '#f2b84b' : 'rgba(12,14,19,.88)';
      g.strokeStyle = isPicked ? '#ffffff' : `rgb(${col[0]},${col[1]},${col[2]})`;
      g.lineWidth = isPicked ? 2.5 : 1.5;
      g.beginPath();
      g.roundRect(cx - pw / 2, cy - ph / 2, pw, ph, 7);
      g.fill();
      g.stroke();

      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillStyle = isPicked ? '#231702' : '#ece5d3';
      g.fillText(text, cx, cy + 0.5);
      g.restore();
    }

    // Active stroke: single open line while drawing
    const cur = curRef.current;
    if (cur && cur.length > 0) {
      if (cur.length === 1) {
        g.beginPath();
        g.arc(cur[0][0] * sc, cur[0][1] * sc, 4.5, 0, Math.PI * 2);
        g.fillStyle = '#f2b84b';
        g.fill();
        g.lineWidth = 2;
        g.strokeStyle = 'rgba(0,0,0,.85)';
        g.stroke();
      } else {
        g.beginPath();
        cur.forEach((p, i) => {
          if (i) g.lineTo(p[0] * sc, p[1] * sc);
          else g.moveTo(p[0] * sc, p[1] * sc);
        });
        if (curMetaRef.current.closedSnap) g.closePath();
        g.lineWidth = 4.5;
        g.strokeStyle = 'rgba(0,0,0,.85)';
        g.stroke();
        g.lineWidth = 2.2;
        g.strokeStyle = curMetaRef.current.closedSnap ? '#5cc680' : '#ffd984';
        g.stroke();

        // Highlight start point when close enough to close loop
        if (curMetaRef.current.nearStart && !curMetaRef.current.closedSnap) {
          g.beginPath();
          g.arc(cur[0][0] * sc, cur[0][1] * sc, 8, 0, Math.PI * 2);
          g.fillStyle = 'rgba(92,198,128,.28)';
          g.fill();
          g.lineWidth = 2;
          g.strokeStyle = '#5cc680';
          g.stroke();
        }
      }
    }
  };

  useEffect(() => {
    if (!open) {
      strokesRef.current = [];
      curRef.current = null;
      partCacheRef.current = null;
      orderedIdsRef.current = [];
      return;
    }
    setStrokeCount(0);
    setRegionCount(0);
    setOrderedIds([]);
    orderedIdsRef.current = [];
    partCacheRef.current = null;
    setPointerMode('draw');
    setSwapPickId(null);
    setBusy(false);
    setHintMsg('');
    setErrorMsg('');
    strokesRef.current = [];
    curRef.current = null;
    curMetaRef.current = {
      startPinned: false,
      endPinned: false,
      locked: false,
      closedSnap: false,
      nearStart: false,
    };
    requestAnimationFrame(() => drawPreview());
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        strokesRef.current.pop();
        setStrokeCount(strokesRef.current.length);
        setHintMsg('');
        drawPreview();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>): Pt => {
    const cp = canvasRef.current!;
    const src = getSource()!;
    const r = cp.getBoundingClientRect();
    return [
      clamp(((e.clientX - r.left) * (cp.width / r.width)) / scRef.current, 0, src.iw),
      clamp(((e.clientY - r.top) * (cp.height / r.height)) / scRef.current, 0, src.ih),
    ];
  };

  const handleConfirm = async () => {
    const src = getSource();
    const strokes = strokesRef.current;
    if (!src || !strokes.length) return;
    setBusy(true);
    setErrorMsg('');
    try {
      await Promise.race([onFlushCurrent(), new Promise((r) => setTimeout(r, 4000))]);

      const maxSide = Math.max(src.iw, src.ih);
      const gridScale = maxSide > 2048 ? 2048 / maxSide : 1;
      const gridW = Math.max(2, Math.round(src.iw * gridScale));
      const gridH = Math.max(2, Math.round(src.ih * gridScale));
      const { labels, regions } = partitionRegions(strokes, src.iw, src.ih, gridW, gridH);

      if (regions.length < 2) {
        throw new Error('dibuja una línea que divida el mapa o un círculo cerrado para crear al menos 2 capas');
      }

      // Map the user's chosen preview order onto the full-resolution partitioned regions
      let finalRegions = regions;
      const previewCache = partCacheRef.current;
      const previewOrder = orderedIdsRef.current;
      if (
        previewCache &&
        previewCache.regions.length >= 2 &&
        previewOrder.length === previewCache.regions.length
      ) {
        const prevById = new Map(previewCache.regions.map((r) => [r.id, r]));
        const fullById = new Map(regions.map((r) => [r.id, r]));
        const usedFullIds = new Set<number>();
        const mapped: PartitionRegion[] = [];

        for (const pid of previewOrder) {
          const pReg = prevById.get(pid);
          if (!pReg) continue;
          const nx = pReg.labelGx / Math.max(1, previewCache.w - 1);
          const ny = pReg.labelGy / Math.max(1, previewCache.h - 1);
          const fgx = clamp(Math.round(nx * (gridW - 1)), 0, gridW - 1);
          const fgy = clamp(Math.round(ny * (gridH - 1)), 0, gridH - 1);
          let matchId = labels[fgy * gridW + fgx];

          if (!fullById.has(matchId) || usedFullIds.has(matchId)) {
            let bestDist = Infinity;
            let bestId = -1;
            for (const fr of regions) {
              if (usedFullIds.has(fr.id)) continue;
              const fnx = fr.labelGx / Math.max(1, gridW - 1);
              const fny = fr.labelGy / Math.max(1, gridH - 1);
              const d = Math.hypot(fnx - nx, fny - ny);
              if (d < bestDist) {
                bestDist = d;
                bestId = fr.id;
              }
            }
            matchId = bestId;
          }

          const matched = fullById.get(matchId);
          if (matched) {
            usedFullIds.add(matched.id);
            mapped.push({ ...matched, layer: mapped.length + 1 });
          }
        }
        for (const fr of regions) {
          if (!usedFullIds.has(fr.id)) {
            mapped.push({ ...fr, layer: mapped.length + 1 });
          }
        }
        if (mapped.length === regions.length) {
          finalRegions = mapped;
        }
      }

      const baseName = (src.curRec && (src.curRec.setName || src.curRec.name)) || 'Mapa';
      const targetSetId = newId();
      const kx = (gridW - 1) / Math.max(1, src.iw);
      const ky = (gridH - 1) / Math.max(1, src.ih);

      const isPtInRegion = (x: number, y: number, regId: number) => {
        const gx = clamp(Math.round(x * kx), 0, gridW - 1);
        const gy = clamp(Math.round(y * ky), 0, gridH - 1);
        return labels[gy * gridW + gx] === regId;
      };

      const recs: MapRecord[] = [];
      for (const reg of finalRegions) {
        const { bx, by, bw, bh } = reg;
        if (bw < 16 || bh < 16) continue;

        // Build crisp mask canvas for this partitioned region
        const rw = reg.maxGx - reg.minGx + 1;
        const rh = reg.maxGy - reg.minGy + 1;
        const gridMask = document.createElement('canvas');
        gridMask.width = rw;
        gridMask.height = rh;
        const gmg = gridMask.getContext('2d')!;
        const imgData = gmg.createImageData(rw, rh);
        const px = imgData.data;
        for (let gy = reg.minGy; gy <= reg.maxGy; gy++) {
          const rowOff = gy * gridW;
          const outOff = (gy - reg.minGy) * rw;
          for (let gx = reg.minGx; gx <= reg.maxGx; gx++) {
            if (labels[rowOff + gx] === reg.id) {
              const p = (outOff + (gx - reg.minGx)) * 4;
              px[p] = 255;
              px[p + 1] = 255;
              px[p + 2] = 255;
              px[p + 3] = 255;
            }
          }
        }
        gmg.putImageData(imgData, 0, 0);

        const mk = document.createElement('canvas');
        mk.width = bw;
        mk.height = bh;
        const mkg = mk.getContext('2d')!;
        if (gridScale === 1) {
          mkg.drawImage(gridMask, reg.minGx - bx, reg.minGy - by);
        } else {
          mkg.drawImage(
            gridMask,
            (reg.minGx / kx) - bx,
            (reg.minGy / ky) - by,
            rw / kx,
            rh / ky
          );
        }

        const fcv = document.createElement('canvas');
        fcv.width = Math.max(1, Math.round(bw * src.fs));
        fcv.height = Math.max(1, Math.round(bh * src.fs));
        fcv.getContext('2d')!.drawImage(src.fc, -bx * src.fs, -by * src.fs);
        const fog = await toBlobP(fcv);

        const inRegion = (o: { x: number; y: number }) => isPtInRegion(o.x, o.y, reg.id);
        const mv = <T extends { x: number; y: number }>(o: T): T => ({
          ...o,
          x: Math.round((o.x - bx) * 10) / 10,
          y: Math.round((o.y - by) * 10) / 10,
        });
        const movedEffects: MapEffectRecord[] = src.effects
          .filter((ef) => isPtInRegion(ef.x + ef.w / 2, ef.y + ef.h / 2, reg.id))
          .map((ef) => ({
            ...ef,
            x: Math.round((ef.x - bx) * 10) / 10,
            y: Math.round((ef.y - by) * 10) / 10,
            pts: ef.pts ? ef.pts.map(([px0, py0]) => [px0 - bx, py0 - by] as Pt) : undefined,
          }));

        const rec: MapRecord = {
          id: newId(),
          name: `${baseName} · capa ${reg.layer}`,
          setId: targetSetId,
          setName: baseName,
          layer: reg.layer,
          blob: src.curBlob,
          fog,
          grid: {
            ...src.grid,
            ox: modN(src.grid.ox - bx, src.grid.size),
            oy: modN(src.grid.oy - by, src.grid.size),
          },
          traps: src.traps.filter(inRegion).map(mv),
          tokens: src.tokens.filter(inRegion).map(mv),
          effects: movedEffects,
          updated: Date.now() + reg.layer,
        };

        if (src.curKind === 'img') {
          const cvs = document.createElement('canvas');
          cvs.width = bw;
          cvs.height = bh;
          const g = cvs.getContext('2d')!;
          g.drawImage(src.bmp, -bx, -by);
          g.globalCompositeOperation = 'destination-in';
          g.drawImage(mk, 0, 0);
          const blob = await toBlobP(cvs);
          if (!blob) throw new Error('No se pudo exportar una de las capas');
          rec.blob = blob;
          rec.rot = 0;
          rec.kind = 'img';
        } else if (src.animCrop) {
          const cw = src.animCrop.w;
          const ch = src.animCrop.h;
          const r =
            src.mapRot === 90
              ? { x: by, y: ch - (bx + bw), w: bh, h: bw }
              : src.mapRot === 180
                ? { x: cw - (bx + bw), y: ch - (by + bh), w: bw, h: bh }
                : src.mapRot === 270
                  ? { x: cw - (by + bh), y: bx, w: bh, h: bw }
                  : { x: bx, y: by, w: bw, h: bh };

          const mm = rotCanvas(mk, bw, bh, modN(-src.mapRot, 360));
          const mg = mm.getContext('2d')!;
          if (src.animMaskBmp) {
            mg.globalCompositeOperation = 'destination-in';
            mg.drawImage(src.animMaskBmp, -r.x, -r.y, cw, ch);
          }
          rec.blob = src.curBlob;
          rec.kind = src.curKind;
          rec.rot = src.mapRot;
          rec.mask = await toBlobP(mm);
          rec.crop = {
            x: src.animCrop.x + r.x,
            y: src.animCrop.y + r.y,
            w: r.w,
            h: r.h,
          };
        }

        recs.push(rec);
      }

      if (recs.length < 2) {
        throw new Error('las capas resultantes son demasiado pequeñas');
      }
      for (const r of recs) await dbPutMap(r);

      onClose();
      await onCreatedCrop(recs[0].id, recs.length);
    } catch (e) {
      setErrorMsg('No se pudo dividir: ' + (e instanceof Error ? e.message : String(e)));
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 sm:p-5 overflow-y-auto backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Dividir mapa en capas con trazo libre"
    >
      <div className="w-full max-w-3xl rounded-2xl border border-[#2b3140] bg-[#151821] p-4 sm:p-5 shadow-2xl space-y-3 max-h-[94vh] overflow-y-auto">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#ece5d3]">
            ✂ Cortar con trazo en capas
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#2b3140] bg-[#1f2430] text-[#ece5d3]"
            aria-label="Cerrar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs sm:text-sm text-[#9c978b] leading-relaxed">
          Dibuja una <strong className="text-[#ece5d3]">línea divisoria</strong> de lado a lado o un{' '}
          <strong className="text-[#ece5d3]">círculo cerrado</strong> (el círculo será la Capa 1 y todo lo restante la Capa 2). Las líneas no pueden atravesarse entre sí y no se pierde ninguna parte del mapa.
        </p>

        <canvas
          ref={canvasRef}
          onPointerDown={(e) => {
            const src = getSource();
            if (!src) return;
            e.preventDefault();
            if (pointerMode === 'reorder') {
              const cp = canvasRef.current;
              const cache = partCacheRef.current;
              if (!cp || !cache || cache.regions.length < 2) return;
              const r = cp.getBoundingClientRect();
              const gx = clamp(Math.round(((e.clientX - r.left) * cp.width) / r.width), 0, cp.width - 1);
              const gy = clamp(Math.round(((e.clientY - r.top) * cp.height) / r.height), 0, cp.height - 1);
              const hitId = cache.labels[gy * cache.w + gx];
              if (hitId <= 0) return;
              if (swapPickId === null) {
                setSwapPickId(hitId);
                swapPickIdRef.current = hitId;
                drawPreview();
              } else if (swapPickId === hitId) {
                setSwapPickId(null);
                swapPickIdRef.current = null;
                drawPreview();
              } else {
                const firstId = swapPickId;
                setSwapPickId(null);
                swapPickIdRef.current = null;
                swapOrderByIds(firstId, hitId);
              }
              return;
            }
            canvasRef.current?.setPointerCapture(e.pointerId);
            const raw = getPos(e);
            const snap = snapToExisting(raw, strokesRef.current, 7 / scRef.current);
            curRef.current = [snap.pt];
            curMetaRef.current = {
              startPinned: snap.snapped,
              endPinned: false,
              locked: false,
              closedSnap: false,
              nearStart: false,
            };
            setHintMsg('');
            setErrorMsg('');
            drawPreview();
          }}
          onPointerMove={(e) => {
            if (pointerMode === 'reorder') return;
            const src = getSource();
            const cur = curRef.current;
            if (!cur || !src || curMetaRef.current.locked) return;
            const p = getPos(e);
            const last = cur[cur.length - 1];
            const minStep = Math.max(1, 2.5 / scRef.current);
            if (Math.hypot(p[0] - last[0], p[1] - last[1]) < minStep) return;

            const closeTolImg = 22 / scRef.current;
            const minLoopArcImg = Math.max(44 / scRef.current, closeTolImg * 2.2);

            // Check crossing against already finished strokes
            const extHit = findCrossingAgainstExisting(
              last,
              p,
              strokesRef.current,
              curMetaRef.current.startPinned && cur.length === 1
            );
            if (extHit) {
              cur.push(extHit.pt);
              curMetaRef.current.endPinned = true;
              curMetaRef.current.locked = true;
              setHintMsg('Las líneas no pueden atravesarse entre sí (conectada al límite).');
              drawPreview();
              return;
            }

            // Check self-intersection (only allow snapping back to start point to close a circle)
            const selfHit = findSelfCrossing(cur, p, closeTolImg, minLoopArcImg);
            if (selfHit) {
              if (selfHit.kind === 'close') {
                cur.push(selfHit.pt);
                curMetaRef.current.closedSnap = true;
                curMetaRef.current.nearStart = true;
                curMetaRef.current.locked = true;
                setHintMsg('Círculo cerrado: listo para dividir en capas.');
                drawPreview();
              } else {
                setHintMsg('Una línea no puede cruzarse consigo misma.');
              }
              return;
            }

            cur.push(p);
            curMetaRef.current.nearStart =
              cur.length >= 5 &&
              strokeLength(cur) >= minLoopArcImg &&
              Math.hypot(p[0] - cur[0][0], p[1] - cur[0][1]) <= closeTolImg;
            drawPreview();
          }}
          onPointerUp={() => {
            if (pointerMode === 'reorder') return;
            const src = getSource();
            const cur = curRef.current;
            const meta = curMetaRef.current;
            curRef.current = null;
            if (!src || !cur) {
              drawPreview();
              return;
            }

            const totalLen = strokeLength(cur);
            if (cur.length < 2 || totalLen < 14 / scRef.current) {
              drawPreview();
              return;
            }

            const closeTolImg = 24 / scRef.current;
            const minLoopArcImg = Math.max(44 / scRef.current, closeTolImg * 2.2);
            const endDist = Math.hypot(
              cur[cur.length - 1][0] - cur[0][0],
              cur[cur.length - 1][1] - cur[0][1]
            );
            const wantsClose =
              meta.closedSnap || (cur.length >= 5 && totalLen >= minLoopArcImg && endDist <= closeTolImg);

            if (wantsClose) {
              // Ensure closing chord doesn't cross any existing stroke or own body
              const chordBlocked =
                !meta.closedSnap &&
                (findCrossingAgainstExisting(cur[cur.length - 1], cur[0], strokesRef.current, false) !==
                  null ||
                  findSelfCrossing(cur, cur[0], closeTolImg, minLoopArcImg)?.kind === 'cross');

              if (!chordBlocked) {
                if (meta.closedSnap && cur.length > 2) {
                  cur.pop();
                }
                strokesRef.current.push({ pts: cur, closed: true });
                setStrokeCount(strokesRef.current.length);
                setHintMsg('');
                drawPreview();
                return;
              }
            }

            const finalPts = finalizeOpenStrokeEnds(
              cur,
              meta.startPinned,
              meta.endPinned,
              strokesRef.current,
              src.iw,
              src.ih,
              scRef.current
            );
            strokesRef.current.push({ pts: finalPts, closed: false });
            setStrokeCount(strokesRef.current.length);
            setHintMsg('');
            drawPreview();
          }}
          onPointerCancel={() => {
            curRef.current = null;
            drawPreview();
          }}
          className={`mx-auto block max-w-full rounded-xl border border-[#2b3140] bg-black touch-none ${
            pointerMode === 'reorder' ? 'cursor-pointer' : 'cursor-crosshair'
          }`}
        />

        <p
          className={`text-sm font-medium ${
            errorMsg ? 'text-[#ffb3ad]' : 'text-[#ffd984]'
          }`}
        >
          {busy
            ? 'Generando capas sin huecos…'
            : errorMsg
              ? errorMsg
              : hintMsg
                ? hintMsg
                : pointerMode === 'reorder' && regionCount >= 2
                  ? swapPickId !== null
                    ? `Capa ${(orderedIds.indexOf(swapPickId) + 1) || ''} seleccionada: toca otra zona del mapa para intercambiar su número.`
                    : 'Toca dos zonas del mapa para intercambiar el orden de sus capas.'
                  : regionCount >= 2
                    ? `${regionCount} capas preparadas (${strokeCount} ${
                        strokeCount === 1 ? 'línea' : 'líneas'
                      }). Puedes añadir líneas o reorganizar el orden.`
                    : strokeCount > 0
                      ? 'Ese trazo no dividió el mapa. Traza de borde a borde o cierra un círculo.'
                      : 'Dibuja una línea divisoria o un círculo cerrado para dividir el mapa en capas.'}
        </p>

        {regionCount >= 2 && orderedIds.length >= 2 && (
          <div className="rounded-xl border border-[#2b3140] bg-[#0c0e13]/80 p-2.5 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#ece5d3]">
                Orden de las capas
              </span>
              <div className="inline-flex rounded-lg border border-[#2b3140] bg-[#151821] p-0.5">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    setPointerMode('draw');
                    setSwapPickId(null);
                    swapPickIdRef.current = null;
                    drawPreview();
                  }}
                  className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                    pointerMode === 'draw'
                      ? 'bg-[#f2b84b] text-[#231702]'
                      : 'text-[#9c978b] hover:text-[#ece5d3]'
                  }`}
                >
                  <PenTool className="w-3 h-3" />
                  <span>Dibujar</span>
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    setPointerMode('reorder');
                    setSwapPickId(null);
                    swapPickIdRef.current = null;
                    drawPreview();
                  }}
                  className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                    pointerMode === 'reorder'
                      ? 'bg-[#f2b84b] text-[#231702]'
                      : 'text-[#9c978b] hover:text-[#ece5d3]'
                  }`}
                >
                  <ArrowLeftRight className="w-3 h-3" />
                  <span>Tocar en mapa</span>
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {orderedIds.map((regId, idx) => {
                const col = LAYER_TINTS[idx % LAYER_TINTS.length];
                const isPicked = swapPickId === regId;
                return (
                  <div
                    key={regId}
                    className={`inline-flex items-center gap-1 rounded-lg border px-1.5 py-1 text-xs ${
                      isPicked
                        ? 'border-[#f2b84b] bg-[#f2b84b]/20 text-[#ffd984]'
                        : 'border-[#2b3140] bg-[#151821] text-[#ece5d3]'
                    }`}
                  >
                    <button
                      type="button"
                      disabled={busy || idx === 0}
                      onClick={() => moveOrderAt(idx, -1)}
                      title="Mover capa antes"
                      aria-label={`Mover Capa ${idx + 1} antes`}
                      className="flex h-6 w-6 items-center justify-center rounded-md text-[#9c978b] hover:bg-[#2a3142] hover:text-[#ece5d3] disabled:opacity-30"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => {
                        if (swapPickId === null) {
                          setSwapPickId(regId);
                          swapPickIdRef.current = regId;
                          drawPreview();
                        } else if (swapPickId === regId) {
                          setSwapPickId(null);
                          swapPickIdRef.current = null;
                          drawPreview();
                        } else {
                          const firstId = swapPickId;
                          setSwapPickId(null);
                          swapPickIdRef.current = null;
                          swapOrderByIds(firstId, regId);
                        }
                      }}
                      title="Toca dos capas para intercambiar su posición"
                      className="inline-flex items-center gap-1.5 px-1 font-semibold"
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: `rgb(${col[0]},${col[1]},${col[2]})` }}
                      />
                      <span>Capa {idx + 1}</span>
                    </button>
                    <button
                      type="button"
                      disabled={busy || idx === orderedIds.length - 1}
                      onClick={() => moveOrderAt(idx, 1)}
                      title="Mover capa después"
                      aria-label={`Mover Capa ${idx + 1} después`}
                      className="flex h-6 w-6 items-center justify-center rounded-md text-[#9c978b] hover:bg-[#2a3142] hover:text-[#ece5d3] disabled:opacity-30"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={!strokeCount || busy}
            onClick={() => {
              strokesRef.current.pop();
              setStrokeCount(strokesRef.current.length);
              setHintMsg('');
              setErrorMsg('');
              drawPreview();
            }}
            className="min-h-[42px] rounded-xl border border-[#2b3140] bg-[#1f2430] text-xs sm:text-sm text-[#ece5d3] hover:bg-[#2a3142] disabled:opacity-40"
          >
            ↩ Quitar última línea
          </button>
          <button
            type="button"
            disabled={!strokeCount || busy}
            onClick={() => {
              strokesRef.current = [];
              curRef.current = null;
              partCacheRef.current = null;
              setStrokeCount(0);
              setRegionCount(0);
              setOrderList([]);
              setPointerMode('draw');
              setSwapPickId(null);
              setHintMsg('');
              setErrorMsg('');
              drawPreview();
            }}
            className="min-h-[42px] rounded-xl border border-[#2b3140] bg-[#1f2430] text-xs sm:text-sm text-[#ece5d3] hover:bg-[#2a3142] disabled:opacity-40"
          >
            🗑 Borrar líneas
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#2b3140]">
          <button
            type="button"
            disabled={regionCount < 2 || busy}
            onClick={handleConfirm}
            className="min-h-[48px] rounded-xl bg-[#f2b84b] font-semibold text-[#231702] hover:bg-[#ffca68] disabled:opacity-40"
          >
            {regionCount >= 2 ? `✂ Guardar ${regionCount} capas` : '✂ Guardar capas'}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            className="min-h-[48px] rounded-xl border border-[#2b3140] bg-[#1f2430] font-medium text-[#ece5d3] hover:bg-[#2a3142]"
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
}
