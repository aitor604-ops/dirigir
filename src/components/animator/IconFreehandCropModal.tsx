import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  Eraser,
  Lasso,
  RotateCcw,
  Scissors,
  Undo2,
  X,
} from 'lucide-react';

interface IconFreehandCropModalProps {
  isOpen: boolean;
  iconName: string;
  imgDataUrl: string;
  origDataUrl?: string;
  onClose: () => void;
  onApply: (
    newDataUrl: string,
    trimmedBounds?: { uMin: number; vMin: number; uMax: number; vMax: number }
  ) => void;
}

type CropTool = 'lasso' | 'eraser';

export function IconFreehandCropModal({
  isOpen,
  iconName,
  imgDataUrl,
  origDataUrl,
  onClose,
  onApply,
}: IconFreehandCropModalProps) {
  const viewCanvasRef = useRef<HTMLCanvasElement>(null);
  const workCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const undoStackRef = useRef<ImageData[]>([]);
  const strokePtsRef = useRef<Array<[number, number]>>([]);
  const drawingRef = useRef(false);
  const hoverPtRef = useRef<[number, number] | null>(null);

  const [tool, setTool] = useState<CropTool>('lasso');
  const [invertLasso, setInvertLasso] = useState(false);
  const [brushSize, setBrushSize] = useState(18);
  const [featherPx, setFeatherPx] = useState(1.5);
  const [autoTrim, setAutoTrim] = useState(true);
  const [undoCount, setUndoCount] = useState(0);
  const [imgSize, setImgSize] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const [loading, setLoading] = useState(true);

  const renderViewport = useCallback(() => {
    const vc = viewCanvasRef.current;
    const wc = workCanvasRef.current;
    if (!vc || !wc) return;
    const ctx = vc.getContext('2d');
    if (!ctx) return;

    const cw = vc.width;
    const ch = vc.height;
    ctx.clearRect(0, 0, cw, ch);

    // Subtle checkerboard pattern
    const sq = 14;
    for (let y = 0; y < ch; y += sq) {
      for (let x = 0; x < cw; x += sq) {
        ctx.fillStyle = ((x / sq + y / sq) & 1) === 0 ? '#181c26' : '#11141c';
        ctx.fillRect(x, y, sq, sq);
      }
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(wc, 0, 0, cw, ch);

    const pts = strokePtsRef.current;
    if (drawingRef.current && tool === 'lasso' && pts.length > 1) {
      ctx.save();
      ctx.beginPath();
      pts.forEach(([px, py], idx) => {
        const vx = (px / wc.width) * cw;
        const vy = (py / wc.height) * ch;
        if (idx === 0) ctx.moveTo(vx, vy);
        else ctx.lineTo(vx, vy);
      });
      ctx.closePath();
      ctx.fillStyle = invertLasso
        ? 'rgba(238, 90, 79, 0.22)'
        : 'rgba(242, 184, 75, 0.18)';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(0,0,0,0.65)';
      ctx.stroke();
      ctx.setLineDash([6, 4]);
      ctx.lineWidth = 1.75;
      ctx.strokeStyle = invertLasso ? '#ff8b82' : '#f2b84b';
      ctx.stroke();
      ctx.restore();
    }

    if (tool === 'eraser' && hoverPtRef.current) {
      const [hx, hy] = hoverPtRef.current;
      const vx = (hx / wc.width) * cw;
      const vy = (hy / wc.height) * ch;
      const r = Math.max(2, ((brushSize / 2) / wc.width) * cw);
      ctx.save();
      ctx.beginPath();
      ctx.arc(vx, vy, r, 0, Math.PI * 2);
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = 'rgba(0,0,0,0.7)';
      ctx.stroke();
      ctx.lineWidth = 1.25;
      ctx.strokeStyle = '#ffd984';
      ctx.stroke();
      ctx.restore();
    }
  }, [brushSize, invertLasso, tool]);

  const loadIntoWorkCanvas = useCallback(
    (srcUrl: string, resetUndo: boolean) => {
      setLoading(true);
      const im = new Image();
      im.onload = () => {
        const nw = im.naturalWidth || im.width;
        const nh = im.naturalHeight || im.height;
        if (!nw || !nh) {
          setLoading(false);
          return;
        }
        const wc = document.createElement('canvas');
        wc.width = nw;
        wc.height = nh;
        const wctx = wc.getContext('2d');
        if (!wctx) {
          setLoading(false);
          return;
        }
        wctx.clearRect(0, 0, nw, nh);
        wctx.drawImage(im, 0, 0, nw, nh);

        if (!resetUndo && workCanvasRef.current) {
          const prevCtx = workCanvasRef.current.getContext('2d');
          if (prevCtx) {
            undoStackRef.current.push(
              prevCtx.getImageData(
                0,
                0,
                workCanvasRef.current.width,
                workCanvasRef.current.height
              )
            );
            if (undoStackRef.current.length > 20) undoStackRef.current.shift();
          }
        } else {
          undoStackRef.current = [];
        }

        workCanvasRef.current = wc;
        setImgSize({ w: nw, h: nh });
        setUndoCount(undoStackRef.current.length);
        setLoading(false);

        const vc = viewCanvasRef.current;
        if (vc) {
          const maxSide = 680;
          const sc = maxSide / Math.max(nw, nh);
          vc.width = Math.max(120, Math.round(nw * sc));
          vc.height = Math.max(120, Math.round(nh * sc));
        }
        requestAnimationFrame(() => renderViewport());
      };
      im.onerror = () => setLoading(false);
      im.src = srcUrl;
    },
    [renderViewport]
  );

  useEffect(() => {
    if (!isOpen) return;
    drawingRef.current = false;
    strokePtsRef.current = [];
    hoverPtRef.current = null;
    loadIntoWorkCanvas(imgDataUrl, true);
  }, [imgDataUrl, isOpen, loadIntoWorkCanvas]);

  useEffect(() => {
    if (isOpen && !loading) renderViewport();
  }, [isOpen, loading, renderViewport]);

  if (!isOpen) return null;

  const pushUndoSnapshot = () => {
    const wc = workCanvasRef.current;
    if (!wc) return;
    const ctx = wc.getContext('2d');
    if (!ctx) return;
    undoStackRef.current.push(ctx.getImageData(0, 0, wc.width, wc.height));
    if (undoStackRef.current.length > 20) undoStackRef.current.shift();
    setUndoCount(undoStackRef.current.length);
  };

  const handleUndo = () => {
    const wc = workCanvasRef.current;
    const snap = undoStackRef.current.pop();
    if (!wc || !snap) return;
    wc.width = snap.width;
    wc.height = snap.height;
    wc.getContext('2d')?.putImageData(snap, 0, 0);
    setImgSize({ w: snap.width, h: snap.height });
    setUndoCount(undoStackRef.current.length);
    renderViewport();
  };

  const toWorkCoords = (e: React.PointerEvent<HTMLCanvasElement>): [number, number] => {
    const vc = viewCanvasRef.current!;
    const wc = workCanvasRef.current!;
    const r = vc.getBoundingClientRect();
    const nx = (e.clientX - r.left) / Math.max(1, r.width);
    const ny = (e.clientY - r.top) / Math.max(1, r.height);
    return [
      Math.max(0, Math.min(wc.width, nx * wc.width)),
      Math.max(0, Math.min(wc.height, ny * wc.height)),
    ];
  };

  const eraseSegment = (
    p0: [number, number],
    p1: [number, number]
  ) => {
    const wc = workCanvasRef.current;
    if (!wc) return;
    const ctx = wc.getContext('2d');
    if (!ctx) return;
    const r = Math.max(1, (brushSize / 2) * (Math.max(wc.width, wc.height) / 512));
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (featherPx > 0) {
      ctx.shadowColor = '#000';
      ctx.shadowBlur = featherPx * (Math.max(wc.width, wc.height) / 512);
    }
    ctx.beginPath();
    ctx.moveTo(p0[0], p0[1]);
    ctx.lineTo(p1[0], p1[1]);
    ctx.lineWidth = r * 2;
    ctx.strokeStyle = '#000';
    ctx.stroke();
    ctx.restore();
  };

  const applyLassoMask = (pts: Array<[number, number]>) => {
    const wc = workCanvasRef.current;
    if (!wc || pts.length < 3) return;
    const w = wc.width;
    const h = wc.height;
    const ctx = wc.getContext('2d');
    if (!ctx) return;

    pushUndoSnapshot();

    const mask = document.createElement('canvas');
    mask.width = w;
    mask.height = h;
    const mctx = mask.getContext('2d');
    if (!mctx) return;

    const blur = featherPx * (Math.max(w, h) / 512);
    if (blur > 0) mctx.filter = `blur(${blur.toFixed(1)}px)`;
    mctx.beginPath();
    pts.forEach(([x, y], i) => (i === 0 ? mctx.moveTo(x, y) : mctx.lineTo(x, y)));
    mctx.closePath();
    mctx.fillStyle = '#fff';
    mctx.fill();
    mctx.filter = 'none';

    ctx.save();
    ctx.globalCompositeOperation = invertLasso ? 'destination-out' : 'destination-in';
    ctx.drawImage(mask, 0, 0);
    ctx.restore();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.button > 1 || !workCanvasRef.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = toWorkCoords(e);
    hoverPtRef.current = pt;
    drawingRef.current = true;
    strokePtsRef.current = [pt];

    if (tool === 'eraser') {
      pushUndoSnapshot();
      eraseSegment(pt, [pt[0] + 0.01, pt[1] + 0.01]);
    }
    renderViewport();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!workCanvasRef.current) return;
    const pt = toWorkCoords(e);
    hoverPtRef.current = pt;

    if (!drawingRef.current) {
      if (tool === 'eraser') renderViewport();
      return;
    }

    const pts = strokePtsRef.current;
    const prev = pts[pts.length - 1];
    if (Math.hypot(pt[0] - prev[0], pt[1] - prev[1]) >= 1.5) {
      if (tool === 'eraser') {
        eraseSegment(prev, pt);
      }
      pts.push(pt);
    }
    renderViewport();
  };

  const finishStroke = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    const pts = strokePtsRef.current;
    strokePtsRef.current = [];
    if (tool === 'lasso' && pts.length >= 3) {
      applyLassoMask(pts);
    }
    renderViewport();
  };

  const handleApply = () => {
    const wc = workCanvasRef.current;
    if (!wc) return;
    const w = wc.width;
    const h = wc.height;
    const ctx = wc.getContext('2d');
    if (!ctx) return;

    if (!autoTrim) {
      onApply(wc.toDataURL('image/png'));
      return;
    }

    const data = ctx.getImageData(0, 0, w, h).data;
    let minX = w;
    let minY = h;
    let maxX = -1;
    let maxY = -1;
    for (let y = 0; y < h; y++) {
      const row = y * w * 4;
      for (let x = 0; x < w; x++) {
        if (data[row + x * 4 + 3] > 6) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }

    if (maxX < minX || maxY < minY) {
      onApply(wc.toDataURL('image/png'));
      return;
    }

    const pad = 2;
    const x0 = Math.max(0, minX - pad);
    const y0 = Math.max(0, minY - pad);
    const x1 = Math.min(w, maxX + 1 + pad);
    const y1 = Math.min(h, maxY + 1 + pad);
    const tw = Math.max(1, x1 - x0);
    const th = Math.max(1, y1 - y0);

    const out = document.createElement('canvas');
    out.width = tw;
    out.height = th;
    out.getContext('2d')?.drawImage(wc, x0, y0, tw, th, 0, 0, tw, th);

    onApply(out.toDataURL('image/png'), {
      uMin: x0 / w,
      vMin: y0 / h,
      uMax: x1 / w,
      vMax: y1 / h,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-5 backdrop-blur-sm">
      <div className="w-full max-w-3xl max-h-[94vh] flex flex-col rounded-2xl border border-[#2b3140] bg-[#151821] text-[#ece5d3] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between gap-3 border-b border-[#2b3140] px-4 py-3">
          <div className="flex items-center gap-2 min-w-0">
            <Scissors className="w-4 h-4 text-[#f2b84b] shrink-0" />
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-semibold truncate">
                Recorte de trazo libre · {iconName}
              </h3>
              <p className="text-[11px] text-[#9c978b] truncate">
                Rodea el mueble u objeto para aislarlo o usa el borrador libre ({imgSize.w}×{imgSize.h} px)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-[#2b3140] bg-[#1f2430] text-[#9c978b] hover:text-white"
            aria-label="Cerrar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Controls Bar */}
        <div className="shrink-0 border-b border-[#2b3140] bg-[#0f1219] px-4 py-2.5 flex flex-wrap items-center gap-2.5 text-xs">
          <div className="inline-grid grid-cols-2 rounded-lg border border-[#2b3140] bg-[#0c0e13] p-0.5">
            <button
              type="button"
              onClick={() => setTool('lasso')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 font-semibold ${
                tool === 'lasso'
                  ? 'bg-[#f2b84b] text-[#231702]'
                  : 'text-[#9c978b] hover:text-[#ece5d3]'
              }`}
            >
              <Lasso className="w-3.5 h-3.5" />
              <span>Lazo libre</span>
            </button>
            <button
              type="button"
              onClick={() => setTool('eraser')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 font-semibold ${
                tool === 'eraser'
                  ? 'bg-[#f2b84b] text-[#231702]'
                  : 'text-[#9c978b] hover:text-[#ece5d3]'
              }`}
            >
              <Eraser className="w-3.5 h-3.5" />
              <span>Borrador</span>
            </button>
          </div>

          {tool === 'lasso' ? (
            <button
              type="button"
              onClick={() => setInvertLasso((v) => !v)}
              className={`rounded-lg border px-2.5 py-1.5 font-medium ${
                invertLasso
                  ? 'border-[#ee5a4f] bg-[#ee5a4f]/15 text-[#ffb3ad]'
                  : 'border-[#2b3140] bg-[#1a1f2b] text-[#ece5d3]'
              }`}
            >
              {invertLasso ? 'Modo: Borrar lo rodeado' : 'Modo: Conservar lo rodeado'}
            </button>
          ) : (
            <label className="flex items-center gap-2">
              <span className="text-[#9c978b]">Pincel</span>
              <input
                type="range"
                min={4}
                max={64}
                step={1}
                value={brushSize}
                onChange={(e) => setBrushSize(Number(e.target.value))}
                className="w-24 accent-[#f2b84b]"
              />
              <span className="tabular-nums w-8">{brushSize}</span>
            </label>
          )}

          <label className="flex items-center gap-2">
            <span className="text-[#9c978b]">Suavizado</span>
            <input
              type="range"
              min={0}
              max={6}
              step={0.5}
              value={featherPx}
              onChange={(e) => setFeatherPx(Number(e.target.value))}
              className="w-20 accent-[#f2b84b]"
            />
            <span className="tabular-nums w-8">{featherPx.toFixed(1)}</span>
          </label>

          <div className="flex items-center gap-1.5 ml-auto">
            <button
              type="button"
              disabled={!undoCount}
              onClick={handleUndo}
              className="inline-flex items-center gap-1 rounded-lg border border-[#2b3140] bg-[#1f2430] px-2.5 py-1.5 font-medium hover:bg-[#2a3142] disabled:opacity-40"
            >
              <Undo2 className="w-3.5 h-3.5" />
              <span>Deshacer ({undoCount})</span>
            </button>
            <button
              type="button"
              onClick={() => loadIntoWorkCanvas(origDataUrl || imgDataUrl, false)}
              className="inline-flex items-center gap-1 rounded-lg border border-[#2b3140] bg-[#1f2430] px-2.5 py-1.5 font-medium hover:bg-[#2a3142]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Original</span>
            </button>
          </div>
        </div>

        {/* Canvas Workspace */}
        <div className="flex-1 min-h-0 overflow-auto flex items-center justify-center bg-[#090b10] p-4">
          {loading ? (
            <div className="text-sm text-[#9c978b]">Cargando imagen…</div>
          ) : (
            <canvas
              ref={viewCanvasRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={finishStroke}
              onPointerCancel={finishStroke}
              onPointerLeave={() => {
                hoverPtRef.current = null;
                if (!drawingRef.current) renderViewport();
              }}
              className="max-w-full max-h-[56vh] w-auto h-auto rounded-xl border border-[#2b3140] shadow-lg touch-none cursor-crosshair block"
            />
          )}
        </div>

        {/* Footer */}
        <div className="shrink-0 border-t border-[#2b3140] bg-[#151821] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <label className="flex items-center gap-2 text-xs text-[#cfc8b6] cursor-pointer">
            <input
              type="checkbox"
              checked={autoTrim}
              onChange={(e) => setAutoTrim(e.target.checked)}
              className="h-4 w-4 accent-[#f2b84b]"
            />
            <span>Ajustar bordes transparentes al contenido recortado</span>
          </label>

          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] rounded-xl border border-[#2b3140] bg-[#1f2430] px-4 text-xs font-medium text-[#ece5d3] hover:bg-[#2a3142]"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleApply}
              className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl bg-[#f2b84b] px-4 text-xs sm:text-sm font-semibold text-[#231702] hover:bg-[#ffca68]"
            >
              <Check className="w-4 h-4" />
              <span>Aplicar recorte</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
