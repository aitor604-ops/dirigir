import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import type { CropRect, GridConfig, MapKind, MapRecord, TokenRecord, TrapRecord } from '../../types';
import { dbPutMap } from '../../utils/db';

const MAX_TILES = 36;
const MIN_GAP = 32;
const GRAB = 10;

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const modN = (a: number, n: number) => ((a % n) + n) % n;
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5);

interface CutPlan {
  rx: number;
  ry: number;
  tw: number;
  th: number;
  cx: number;
  cy: number;
  tooMany: boolean;
}

interface CutState {
  rx: number;
  ry: number;
  tw: number;
  th: number;
  cx: number;
  cy: number;
  xs: number[];
  ys: number[];
  num: number[];
  sel: number;
  equal: boolean;
  active: { o: 'v' | 'h'; i: number } | null;
  drag: { o: 'v' | 'h'; i: number } | null;
  tooMany: boolean;
  sc: number;
}

export interface CutLayersSource {
  bmp: CanvasImageSource;
  iw: number;
  ih: number;
  W: number;
  H: number;
  view: { x: number; y: number; s: number };
  tvSize: { w: number; h: number } | null;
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
}

interface CutLayersModalProps {
  open: boolean;
  getSource: () => CutLayersSource | null;
  onFlushCurrent: () => Promise<void>;
  onCreatedLayers: (firstLayerId: string, count: number) => Promise<void>;
  onToast: (msg: string) => void;
  onClose: () => void;
}

function autoLines(r0: number, step: number, len: number): number[] {
  const a: number[] = [];
  for (let k = Math.floor(-r0 / step); ; k++) {
    const x = r0 + k * step;
    if (x > len - 16) break;
    if (x >= 16) a.push(Math.round(x));
  }
  return a;
}

function cutEdges(S: CutState, iw: number, ih: number) {
  return { xb: [0, ...S.xs, iw], yb: [0, ...S.ys, ih] };
}

function cellAt(S: CutState, ix: number, iy: number, iw: number, ih: number): number {
  const { xb, yb } = cutEdges(S, iw, ih);
  let c = xb.findIndex((v, i) => i < xb.length - 1 && ix >= v && ix < xb[i + 1]);
  if (c < 0) c = xb.length - 2;
  let r = yb.findIndex((v, i) => i < yb.length - 1 && iy >= v && iy < yb[i + 1]);
  if (r < 0) r = yb.length - 2;
  return r * (xb.length - 1) + c;
}

function numberReading(S: CutState, iw: number, ih: number) {
  const cols = S.xs.length + 1;
  const n = cols * (S.ys.length + 1);
  const first = cellAt(S, S.cx, S.cy, iw, ih);
  S.num = new Array(n);
  let k = 2;
  for (let i = 0; i < n; i++) S.num[i] = i === first ? 1 : k++;
  S.sel = -1;
}

function numberColumns(S: CutState, iw: number, ih: number) {
  const cols = S.xs.length + 1;
  const rows = S.ys.length + 1;
  const first = cellAt(S, S.cx, S.cy, iw, ih);
  S.num = new Array(cols * rows);
  let k = 2;
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      const i = r * cols + c;
      S.num[i] = i === first ? 1 : k++;
    }
  }
  S.sel = -1;
}

export function CutLayersModal({
  open,
  getSource,
  onFlushCurrent,
  onCreatedLayers,
  onToast,
  onClose,
}: CutLayersModalProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef<CutState | null>(null);
  const [, setTick] = useState(0);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [eqChecked, setEqChecked] = useState(false);
  const [hasTvSize, setHasTvSize] = useState(false);

  const rerender = () => setTick((t) => t + 1);

  const buildPlan = (src: CutLayersSource): CutPlan => {
    const asp =
      src.tvSize && src.tvSize.w > 0 && src.tvSize.h > 0 ? src.tvSize.w / src.tvSize.h : 16 / 9;
    const vw = src.W / src.view.s;
    const vh = src.H / src.view.s;
    const cx = (src.W / 2 - src.view.x) / src.view.s;
    const cy = (src.H / 2 - src.view.y) / src.view.s;
    const visW = Math.max(vw, vh * asp);
    const tw = Math.max(64, Math.round(visW));
    const th = Math.max(64, Math.round(visW / asp));
    const rx = Math.round(cx - tw / 2);
    const ry = Math.round(cy - th / 2);
    const est =
      (Math.ceil((src.iw - rx) / tw) - Math.floor(-rx / tw)) *
      (Math.ceil((src.ih - ry) / th) - Math.floor(-ry / th));
    return { rx, ry, tw, th, cx, cy, tooMany: est > 400 };
  };

  const makeCutState = (src: CutLayersSource): CutState => {
    const pl = buildPlan(src);
    const S: CutState = {
      rx: pl.rx,
      ry: pl.ry,
      tw: pl.tw,
      th: pl.th,
      cx: clamp(pl.cx, 0, src.iw - 1),
      cy: clamp(pl.cy, 0, src.ih - 1),
      xs: [],
      ys: [],
      num: [],
      sel: -1,
      equal: false,
      active: null,
      drag: null,
      tooMany: pl.tooMany,
      sc: 1,
    };
    if (!pl.tooMany) {
      S.xs = autoLines(S.rx, S.tw, src.iw);
      S.ys = autoLines(S.ry, S.th, src.ih);
    }
    numberReading(S, src.iw, src.ih);
    return S;
  };

  const drawPreview = () => {
    const src = getSource();
    const S = stateRef.current;
    const cp = canvasRef.current;
    if (!src || !S || !cp) return;
    const maxW = Math.min(700, window.innerWidth - 64);
    const maxH = Math.max(140, Math.min(340, window.innerHeight * 0.34));
    const sc = Math.min(1, maxW / src.iw, maxH / src.ih);
    S.sc = sc;
    cp.width = Math.max(40, Math.round(src.iw * sc));
    cp.height = Math.max(40, Math.round(src.ih * sc));
    const g = cp.getContext('2d');
    if (!g) return;
    g.drawImage(src.bmp, 0, 0, cp.width, cp.height);
    const { xb, yb } = cutEdges(S, src.iw, src.ih);
    const cols = xb.length - 1;
    const rows = yb.length - 1;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const idx = r * cols + c;
        const x = xb[c] * sc;
        const y = yb[r] * sc;
        const w = (xb[c + 1] - xb[c]) * sc;
        const h = (yb[r + 1] - yb[r]) * sc;
        if (idx === S.sel) {
          g.fillStyle = 'rgba(242,184,75,.42)';
          g.fillRect(x, y, w, h);
        } else if (S.num[idx] === 1) {
          g.fillStyle = 'rgba(242,184,75,.16)';
          g.fillRect(x, y, w, h);
        }
        g.font = `700 ${Math.max(12, Math.min(34, Math.round(Math.min(w, h) * 0.38)))}px system-ui,sans-serif`;
        g.lineWidth = 4;
        g.strokeStyle = 'rgba(0,0,0,.85)';
        g.strokeText(String(S.num[idx]), x + w / 2, y + h / 2);
        g.fillStyle = '#fff';
        g.fillText(String(S.num[idx]), x + w / 2, y + h / 2);
      }
    }
    const drawLine = (o: 'v' | 'h', i: number) => {
      const act = S.active && S.active.o === o && S.active.i === i;
      g.lineWidth = act ? 4 : 2.5;
      g.strokeStyle = act ? '#ffffff' : '#f2b84b';
      g.fillStyle = g.strokeStyle;
      g.beginPath();
      if (o === 'v') {
        const x = S.xs[i] * sc;
        g.moveTo(x, 0);
        g.lineTo(x, cp.height);
        g.stroke();
        g.fillRect(x - 5, cp.height / 2 - 12, 10, 24);
      } else {
        const y = S.ys[i] * sc;
        g.moveTo(0, y);
        g.lineTo(cp.width, y);
        g.stroke();
        g.fillRect(cp.width / 2 - 12, y - 5, 24, 10);
      }
    };
    S.xs.forEach((_, i) => drawLine('v', i));
    S.ys.forEach((_, i) => drawLine('h', i));
  };

  useEffect(() => {
    if (!open) {
      stateRef.current = null;
      return;
    }
    const src = getSource();
    if (!src) return;
    setErrorMsg('');
    setBusy(false);
    setEqChecked(false);
    setHasTvSize(!!src.tvSize);
    stateRef.current = makeCutState(src);
    requestAnimationFrame(() => {
      drawPreview();
      rerender();
    });
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return;
      const S = stateRef.current;
      const src = getSource();
      if (!S || !src || !S.active) return;
      const step = e.shiftKey ? 10 : 1;
      let d = 0;
      if (S.active.o === 'v') {
        if (e.key === 'ArrowLeft') d = -step;
        else if (e.key === 'ArrowRight') d = step;
      } else {
        if (e.key === 'ArrowUp') d = -step;
        else if (e.key === 'ArrowDown') d = step;
      }
      if (!d) return;
      e.preventDefault();
      const arr = S.active.o === 'v' ? S.xs : S.ys;
      moveLine(S, S.active, arr[S.active.i] + d, src.iw, src.ih);
      drawPreview();
      rerender();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const moveLine = (
    S: CutState,
    ln: { o: 'v' | 'h'; i: number },
    pos: number,
    iw: number,
    ih: number
  ) => {
    const arr = ln.o === 'v' ? S.xs : S.ys;
    const len = ln.o === 'v' ? iw : ih;
    const i = ln.i;
    const rPos = Math.round(pos);
    if (S.equal) {
      const delta = rPos - arr[i];
      if (ln.o === 'v') {
        S.rx += delta;
        S.xs = autoLines(S.rx, S.tw, iw);
      } else {
        S.ry += delta;
        S.ys = autoLines(S.ry, S.th, ih);
      }
      const na = ln.o === 'v' ? S.xs : S.ys;
      let bi = -1;
      let bd = 1e9;
      na.forEach((v, k) => {
        const d = Math.abs(v - rPos);
        if (d < bd) {
          bd = d;
          bi = k;
        }
      });
      if (bi < 0) {
        S.drag = null;
        S.active = null;
      } else {
        ln.i = bi;
      }
      numberReading(S, iw, ih);
    } else {
      const lo = (i === 0 ? 0 : arr[i - 1]) + MIN_GAP;
      const hi = (i === arr.length - 1 ? len : arr[i + 1]) - MIN_GAP;
      arr[i] = Math.round(clamp(rPos, lo, Math.max(lo, hi)));
    }
  };

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const cp = canvasRef.current!;
    const r = cp.getBoundingClientRect();
    return {
      px: (e.clientX - r.left) * (cp.width / r.width),
      py: (e.clientY - r.top) * (cp.height / r.height),
    };
  };

  const hitLine = (
    S: CutState,
    px: number,
    py: number
  ): { o: 'v' | 'h'; i: number } | null => {
    let best: { o: 'v' | 'h'; i: number } | null = null;
    let bd = GRAB;
    S.xs.forEach((x, i) => {
      const d = Math.abs(x * S.sc - px);
      if (d <= bd) {
        bd = d;
        best = { o: 'v', i };
      }
    });
    S.ys.forEach((y, i) => {
      const d = Math.abs(y * S.sc - py);
      if (d <= bd) {
        bd = d;
        best = { o: 'h', i };
      }
    });
    return best;
  };

  const addCutLine = (o: 'v' | 'h') => {
    const S = stateRef.current;
    const src = getSource();
    if (!S || !src || S.equal) return;
    const arr = o === 'v' ? S.xs : S.ys;
    const len = o === 'v' ? src.iw : src.ih;
    const b = [0, ...arr, len];
    let bi = 0;
    let bg = -1;
    for (let i = 0; i < b.length - 1; i++) {
      if (b[i + 1] - b[i] > bg) {
        bg = b[i + 1] - b[i];
        bi = i;
      }
    }
    if (bg < MIN_GAP * 2) {
      onToast('No hay sitio para otra línea');
      return;
    }
    const mid = Math.round(b[bi] + bg / 2);
    arr.splice(bi, 0, mid);
    arr.sort((x, y) => x - y);
    S.active = { o, i: arr.indexOf(mid) };
    numberReading(S, src.iw, src.ih);
    drawPreview();
    rerender();
  };

  const handleCutConfirm = async () => {
    const S = stateRef.current;
    const src = getSource();
    if (!S || !src) return;
    const cols = S.xs.length + 1;
    const rows = S.ys.length + 1;
    const n = cols * rows;
    if (n < 2 || n > MAX_TILES) return;

    setBusy(true);
    setErrorMsg('');
    try {
      await Promise.race([onFlushCurrent(), new Promise((r) => setTimeout(r, 4000))]);
      const baseName = (src.curRec && (src.curRec.setName || src.curRec.name)) || 'Mapa';
      const setId = newId();
      const isJpeg = src.curBlob.type === 'image/jpeg';
      const { xb, yb } = cutEdges(S, src.iw, src.ih);

      const cells: Array<{
        c: number;
        r: number;
        x0: number;
        x1: number;
        y0: number;
        y1: number;
        num: number;
      }> = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          cells.push({
            c: c + 1,
            r: r + 1,
            x0: xb[c],
            x1: xb[c + 1],
            y0: yb[r],
            y1: yb[r + 1],
            num: S.num[r * cols + c],
          });
        }
      }
      cells.sort((a, b) => a.num - b.num);

      const invRect = (bx: number, by: number, bw: number, bh: number) => {
        const cw = src.animCrop ? src.animCrop.w : src.iw;
        const ch = src.animCrop ? src.animCrop.h : src.ih;
        if (src.mapRot === 90) return { x: by, y: ch - (bx + bw), w: bh, h: bw };
        if (src.mapRot === 180) return { x: cw - (bx + bw), y: ch - (by + bh), w: bw, h: bh };
        if (src.mapRot === 270) return { x: cw - (by + bh), y: bx, w: bh, h: bw };
        return { x: bx, y: by, w: bw, h: bh };
      };

      const recs: MapRecord[] = [];
      for (const t of cells) {
        const tw = t.x1 - t.x0;
        const th = t.y1 - t.y0;
        let blob: Blob = src.curBlob;
        let extra: Partial<MapRecord> = {};

        if (src.curKind === 'img') {
          const cvs = document.createElement('canvas');
          cvs.width = tw;
          cvs.height = th;
          cvs.getContext('2d')!.drawImage(src.bmp, -t.x0, -t.y0);
          blob = await new Promise<Blob>((res, rej) =>
            cvs.toBlob(
              (b) => (b ? res(b) : rej(new Error('toBlob'))),
              isJpeg ? 'image/jpeg' : 'image/png',
              0.92
            )
          );
        } else if (src.animCrop) {
          const r = invRect(t.x0, t.y0, tw, th);
          let mask: Blob | null = null;
          if (src.animMaskBmp) {
            const mcv = document.createElement('canvas');
            mcv.width = r.w;
            mcv.height = r.h;
            mcv
              .getContext('2d')!
              .drawImage(src.animMaskBmp, -r.x, -r.y, src.animCrop.w, src.animCrop.h);
            mask = await new Promise<Blob | null>((res) => mcv.toBlob(res, 'image/png'));
          }
          extra = {
            kind: src.curKind,
            rot: src.mapRot,
            mask,
            crop: {
              x: src.animCrop.x + r.x,
              y: src.animCrop.y + r.y,
              w: r.w,
              h: r.h,
            },
          };
        }

        const fw = Math.max(1, Math.round(tw * src.fs));
        const fh = Math.max(1, Math.round(th * src.fs));
        const fcv = document.createElement('canvas');
        fcv.width = fw;
        fcv.height = fh;
        fcv.getContext('2d')!.drawImage(src.fc, -t.x0 * src.fs, -t.y0 * src.fs);
        const fog = await new Promise<Blob | null>((res) => fcv.toBlob(res, 'image/png'));

        const inTile = (o: { x: number; y: number }) =>
          o.x >= t.x0 &&
          (o.x < t.x1 || (t.c === cols && o.x <= src.iw)) &&
          o.y >= t.y0 &&
          (o.y < t.y1 || (t.r === rows && o.y <= src.ih));
        const moveObj = <T extends { x: number; y: number }>(o: T): T => ({
          ...o,
          x: Math.round((o.x - t.x0) * 10) / 10,
          y: Math.round((o.y - t.y0) * 10) / 10,
        });
        const g2: GridConfig = {
          ...src.grid,
          ox: modN(src.grid.ox - t.x0, src.grid.size),
          oy: modN(src.grid.oy - t.y0, src.grid.size),
        };

        recs.push({
          id: newId(),
          name: `${baseName} · capa ${t.num}`,
          setId,
          setName: baseName,
          layer: t.num,
          tile: { c: t.c, r: t.r, cols, rows, x: t.x0, y: t.y0, w: tw, h: th },
          blob,
          fog,
          rot: 0,
          grid: g2,
          traps: src.traps.filter(inTile).map(moveObj),
          tokens: src.tokens.filter(inTile).map(moveObj),
          updated: Date.now() + t.num,
          ...extra,
        });
      }

      for (const r of recs) await dbPutMap(r);
      onClose();
      await onCreatedLayers(recs[0].id, recs.length);
    } catch (e) {
      setErrorMsg('No se pudo cortar: ' + (e instanceof Error ? e.message : String(e)));
      setBusy(false);
    }
  };

  const S = stateRef.current;
  const src = getSource();
  const cols = S ? S.xs.length + 1 : 1;
  const rows = S ? S.ys.length + 1 : 1;
  const nLayers = cols * rows;

  let statusText = `${nLayers} ${nLayers === 1 ? 'capa' : 'capas'} (${cols} columnas × ${rows} filas).`;
  let canCut = true;
  if (S?.tooMany && nLayers < 2) {
    statusText = 'Saldrían demasiadas capas. Aleja el zoom para que cada pieza sea mayor.';
    canCut = false;
  } else if (nLayers < 2) {
    statusText = 'No hay líneas todavía. Añade una línea o acerca el zoom antes de cortar.';
    canCut = false;
  } else if (nLayers > MAX_TILES) {
    statusText = `Hay ${nLayers} capas y el máximo es ${MAX_TILES}. Quita líneas o aleja el zoom.`;
    canCut = false;
  }
  if (busy) statusText = 'Cortando el mapa en capas…';
  if (errorMsg) statusText = errorMsg;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 sm:p-5 overflow-y-auto backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Cortar el mapa en capas"
    >
      <div className="w-full max-w-3xl rounded-2xl border border-[#2b3140] bg-[#151821] p-4 sm:p-5 shadow-2xl space-y-3 max-h-[94vh] overflow-y-auto">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#ece5d3]">
            ✂ Cortar en capas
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

        <p className="text-xs sm:text-sm text-[#9c978b]">
          Formato basado en{' '}
          <strong className="text-[#ece5d3]">{hasTvSize ? 'tu tele conectada' : '16:9'}</strong>. La
          capa 1 es lo que ves ahora. Mueve las líneas doradas o toca dos piezas para intercambiar su
          número.
        </p>

        <canvas
          ref={canvasRef}
          onPointerDown={(e) => {
            const st = stateRef.current;
            const s = getSource();
            if (!st || !s) return;
            const cp = canvasRef.current!;
            cp.setPointerCapture(e.pointerId);
            const { px, py } = getPos(e);
            const h = hitLine(st, px, py);
            if (h) {
              st.drag = h;
              st.active = h;
              st.sel = -1;
              drawPreview();
              rerender();
              return;
            }
            const idx = cellAt(st, px / st.sc, py / st.sc, s.iw, s.ih);
            if (st.sel < 0) st.sel = idx;
            else if (st.sel === idx) st.sel = -1;
            else {
              const tmp = st.num[st.sel];
              st.num[st.sel] = st.num[idx];
              st.num[idx] = tmp;
              st.sel = -1;
            }
            st.active = null;
            drawPreview();
            rerender();
          }}
          onPointerMove={(e) => {
            const st = stateRef.current;
            const s = getSource();
            if (!st || !s) return;
            const { px, py } = getPos(e);
            if (st.drag) {
              moveLine(st, st.drag, st.drag.o === 'v' ? px / st.sc : py / st.sc, s.iw, s.ih);
              drawPreview();
              rerender();
              return;
            }
            const h = hitLine(st, px, py);
            if (canvasRef.current) {
              canvasRef.current.style.cursor = h
                ? h.o === 'v'
                  ? 'ew-resize'
                  : 'ns-resize'
                : 'pointer';
            }
          }}
          onPointerUp={() => {
            if (stateRef.current) stateRef.current.drag = null;
          }}
          onPointerCancel={() => {
            if (stateRef.current) stateRef.current.drag = null;
          }}
          className="mx-auto block max-w-full rounded-xl border border-[#2b3140] bg-black touch-none"
        />

        <p className="text-sm font-medium text-[#ffd984]">{statusText}</p>

        <div className="flex flex-wrap items-center gap-2">
          <label className="text-xs sm:text-sm text-[#ece5d3] flex items-center gap-2">
            <span>Pieza seleccionada: capa</span>
            <input
              type="number"
              min={1}
              max={nLayers}
              disabled={!S || S.sel < 0}
              value={S && S.sel >= 0 ? S.num[S.sel] : ''}
              onChange={(e) => {
                if (!S || S.sel < 0) return;
                const val = clamp(Math.round(Number(e.target.value) || 1), 1, S.num.length);
                const other = S.num.indexOf(val);
                if (other >= 0 && other !== S.sel) {
                  S.num[other] = S.num[S.sel];
                  S.num[S.sel] = val;
                }
                drawPreview();
                rerender();
              }}
              className="w-20 rounded-lg border border-[#2b3140] bg-[#0c0e13] px-2.5 py-1.5 text-sm font-mono text-[#ece5d3] disabled:opacity-40"
            />
          </label>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              if (!S || !src) return;
              numberReading(S, src.iw, src.ih);
              drawPreview();
              rerender();
            }}
            className="min-h-[42px] rounded-xl border border-[#2b3140] bg-[#1f2430] px-3 text-xs sm:text-sm text-[#ece5d3] hover:bg-[#2a3142]"
          >
            Numerar por filas
          </button>
          <button
            type="button"
            onClick={() => {
              if (!S || !src) return;
              numberColumns(S, src.iw, src.ih);
              drawPreview();
              rerender();
            }}
            className="min-h-[42px] rounded-xl border border-[#2b3140] bg-[#1f2430] px-3 text-xs sm:text-sm text-[#ece5d3] hover:bg-[#2a3142]"
          >
            Numerar por columnas
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            disabled={!!S?.equal}
            onClick={() => addCutLine('v')}
            className="min-h-[42px] rounded-xl border border-[#2b3140] bg-[#1f2430] px-2 text-xs sm:text-sm text-[#ece5d3] hover:bg-[#2a3142] disabled:opacity-40"
          >
            ➕ Vertical
          </button>
          <button
            type="button"
            disabled={!!S?.equal}
            onClick={() => addCutLine('h')}
            className="min-h-[42px] rounded-xl border border-[#2b3140] bg-[#1f2430] px-2 text-xs sm:text-sm text-[#ece5d3] hover:bg-[#2a3142] disabled:opacity-40"
          >
            ➕ Horizontal
          </button>
          <button
            type="button"
            disabled={!S?.active || !!S?.equal}
            onClick={() => {
              if (!S || !src || !S.active || S.equal) return;
              (S.active.o === 'v' ? S.xs : S.ys).splice(S.active.i, 1);
              S.active = null;
              numberReading(S, src.iw, src.ih);
              drawPreview();
              rerender();
            }}
            className="min-h-[42px] rounded-xl border border-[#2b3140] bg-[#1f2430] px-2 text-xs sm:text-sm text-[#ece5d3] hover:bg-[#2a3142] disabled:opacity-40"
          >
            🗑 Quitar línea
          </button>
        </div>

        <label className="flex items-center gap-2.5 text-sm text-[#ece5d3] cursor-pointer min-h-[38px]">
          <input
            type="checkbox"
            checked={eqChecked}
            onChange={(e) => {
              const checked = e.target.checked;
              setEqChecked(checked);
              if (!S || !src) return;
              S.equal = checked;
              S.active = null;
              S.drag = null;
              if (S.equal && !S.tooMany) {
                S.xs = autoLines(S.rx, S.tw, src.iw);
                S.ys = autoLines(S.ry, S.th, src.ih);
                numberReading(S, src.iw, src.ih);
              }
              drawPreview();
              rerender();
            }}
            className="h-5 w-5 accent-[#f2b84b]"
          />
          <span>Mover todas las líneas juntas (piezas iguales)</span>
        </label>

        <button
          type="button"
          onClick={() => {
            if (!src) return;
            setEqChecked(false);
            stateRef.current = makeCutState(src);
            drawPreview();
            rerender();
          }}
          className="w-full min-h-[42px] rounded-xl border border-[#2b3140] bg-[#1f2430] text-sm text-[#ece5d3] hover:bg-[#2a3142]"
        >
          ↺ Volver al corte automático
        </button>

        <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#2b3140]">
          <button
            type="button"
            disabled={!canCut || busy}
            onClick={handleCutConfirm}
            className="min-h-[48px] rounded-xl bg-[#f2b84b] font-semibold text-[#231702] hover:bg-[#ffca68] disabled:opacity-40"
          >
            ✂ Cortar
          </button>
          <button
            type="button"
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
