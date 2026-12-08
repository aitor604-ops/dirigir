import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Film,
  ImagePlus,
  Save,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import type { DeviceMode, LoopProjectRecord, LoopSettings, MapRecord } from '../types';
import { dbGetLoop, dbPutLoop, dbPutMap, formatBytes } from '../utils/db';
import { lzwEncode, quantizeRGBA } from '../utils/gifEncoder';
import { computeTargetBitrate, encodeDeterministicVideo } from '../utils/videoExport';

interface LoopItemInternal {
  id: string;
  img: CanvasImageSource;
  v?: HTMLVideoElement;
  blob: Blob;
  src?: string;
  name: string;
  dur: number;
  fade?: number;
}

interface LooperWorkspaceProps {
  deviceMode: DeviceMode;
  openLoopRequest: { id: string; seq: number } | null;
  onSendMapToNiebla: (mapId: string) => void;
  onDataChanged: () => void;
}

const DEFAULT_SETTINGS: LoopSettings = {
  sec: 2,
  tr: 'fade',
  fm: 800,
  w: 1280,
  fit: 'cover',
  rp: 3,
  vf: 12,
  pp: true,
  ez: true,
};

const iwOf = (m: CanvasImageSource): number =>
  (m as HTMLVideoElement).videoWidth || (m as HTMLImageElement).width || 1;
const ihOf = (m: CanvasImageSource): number =>
  (m as HTMLVideoElement).videoHeight || (m as HTMLImageElement).height || 1;

function drawScaled(
  c: CanvasRenderingContext2D,
  W: number,
  H: number,
  im: CanvasImageSource,
  al: number,
  fit: 'cover' | 'contain'
) {
  const mw = iwOf(im);
  const mh = ihOf(im);
  const s = (fit === 'cover' ? Math.max : Math.min)(W / mw, H / mh);
  const w = mw * s;
  const h = mh * s;
  c.imageSmoothingEnabled = true;
  c.imageSmoothingQuality = 'high';
  c.globalAlpha = al;
  c.drawImage(im, (W - w) / 2, (H - h) / 2, w, h);
  c.globalAlpha = 1;
}

export function LooperWorkspace({
  deviceMode,
  openLoopRequest,
  onSendMapToNiebla,
  onDataChanged,
}: LooperWorkspaceProps) {
  const stageCvRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const itemsRef = useRef<LoopItemInternal[]>([]);

  const [items, setItems] = useState<LoopItemInternal[]>([]);
  const [settings, setSettings] = useState<LoopSettings>(DEFAULT_SETTINGS);
  const settingsRef = useRef<LoopSettings>(DEFAULT_SETTINGS);
  settingsRef.current = settings;

  const [projectName, setProjectName] = useState('Mapa animado');
  const [currentLoopId, setCurrentLoopId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  busyRef.current = busy;

  const [statusMsg, setStatusMsg] = useState('');
  const [dragOver, setDragOver] = useState(false);

  const mkVid = (src: string) => {
    const v = document.createElement('video');
    v.muted = true;
    v.playsInline = true;
    v.preload = 'auto';
    v.src = src;
    return v;
  };

  const loadVidFromBlob = (blob: Blob) =>
    new Promise<{ v: HTMLVideoElement; src: string }>((ok, no) => {
      const trySrc = (src: string, fb: (() => void) | null) => {
        const v = mkVid(src);
        v.onloadeddata = () => ok({ v, src });
        v.onerror = () => (fb ? fb() : no(new Error('video')));
      };
      trySrc(URL.createObjectURL(blob), () => {
        const r = new FileReader();
        r.onload = () => trySrc(String(r.result), null);
        r.onerror = no;
        r.readAsDataURL(blob);
      });
    });

  const loadImgFromBlob = (blob: Blob): Promise<CanvasImageSource> =>
    createImageBitmap(blob).catch(
      () =>
        new Promise<HTMLImageElement>((ok, no) => {
          const r = new FileReader();
          r.onload = () => {
            const im = new Image();
            im.onload = () => ok(im);
            im.onerror = no;
            im.src = String(r.result);
          };
          r.onerror = no;
          r.readAsDataURL(blob);
        })
    );

  // Sync ref
  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  // Open saved loop project from TransferHub
  useEffect(() => {
    if (!openLoopRequest) return;
    let cancelled = false;
    (async () => {
      const rec = await dbGetLoop(openLoopRequest.id);
      if (!rec || cancelled) return;
      setStatusMsg('Cargando proyecto guardado…');
      const loaded: LoopItemInternal[] = [];
      for (const f of rec.frames) {
        try {
          if (f.isVideo) {
            const { v, src } = await loadVidFromBlob(f.blob);
            loaded.push({
              id: Math.random().toString(36).slice(2),
              img: v,
              v,
              blob: f.blob,
              src,
              name: f.name,
              dur: f.dur,
              fade: f.fade,
            });
          } else {
            const img = await loadImgFromBlob(f.blob);
            loaded.push({
              id: Math.random().toString(36).slice(2),
              img,
              blob: f.blob,
              name: f.name,
              dur: f.dur,
              fade: f.fade,
            });
          }
        } catch {
          // skip
        }
      }
      if (!cancelled) {
        setItems(loaded);
        setSettings(rec.settings);
        setProjectName(rec.name);
        setCurrentLoopId(rec.id);
        setStatusMsg(`Proyecto «${rec.name}» cargado.`);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [openLoopRequest]);

  // Helper computation functions
  const getDims = useCallback((W: number, list: LoopItemInternal[]): [number, number] => {
    if (!list.length) return [W, Math.round((W * 9) / 16 / 2) * 2];
    const m = list[0].img;
    return [W, Math.max(2, Math.round(((W * ihOf(m)) / iwOf(m)) / 2) * 2)];
  }, []);

  const buildTimeline = (list: LoopItemInternal[], s: LoopSettings) => {
    const n = list.length;
    let seq = Array.from({ length: n }, (_, i) => i);
    if (s.pp && n > 2) seq = seq.concat(seq.slice(1, -1).reverse());
    const segs: Array<{ a: number; b?: number; dur: number }> = [];
    const on = s.tr === 'fade';
    const baseFade = on ? Math.max(20, s.fm || 800) : 0;
    seq.forEach((i, k) => {
      segs.push({ a: i, dur: list[i].dur });
      const fd = list[i].fade != null ? list[i].fade! : baseFade;
      if (on && fd > 0 && n > 1) {
        segs.push({ a: i, b: seq[(k + 1) % seq.length], dur: fd });
      }
    });
    return segs;
  };

  const easeVal = (x: number, useEase: boolean) => (useEase ? x * x * (3 - 2 * x) : x);

  const sampleAt = (
    segs: Array<{ a: number; b?: number; dur: number }>,
    list: LoopItemInternal[],
    t: number,
    useEase: boolean
  ): [number, number | null, number, number, number] => {
    let rem = t;
    for (const s of segs) {
      if (rem < s.dur) {
        return s.b == null
          ? [s.a, null, 0, rem, 0]
          : [s.a, s.b, easeVal(rem / s.dur, useEase), list[s.a].dur + rem, 0];
      }
      rem -= s.dur;
    }
    const last = segs[segs.length - 1];
    return [last.a, last.b ?? null, 0, 0, 0];
  };

  const vt = (it: LoopItemInternal, ms: number) =>
    it.v && it.v.duration ? (ms / 1000) % it.v.duration : 0;

  const setVidTime = (list: LoopItemInternal[], i: number, ms: number, frz: boolean) => {
    const it = list[i];
    if (!it?.v) return;
    const v = it.v;
    const tt = frz ? 0 : vt(it, ms);
    if (frz) {
      if (!v.paused) v.pause();
      if (Math.abs(v.currentTime - tt) > 0.05) v.currentTime = tt;
      return;
    }
    if (Math.abs(v.currentTime - tt) > 0.3) v.currentTime = tt;
    if (v.paused) v.play().catch(() => {});
  };

  const syncAllVideos = (
    list: LoopItemInternal[],
    a: number,
    ta: number,
    b: number | null,
    tb: number
  ) => {
    setVidTime(list, a, ta, false);
    if (b != null) setVidTime(list, b, tb, true);
    list.forEach((it, i) => {
      if (it.v && i !== a && i !== b && !it.v.paused) it.v.pause();
    });
  };

  const seekVid = (list: LoopItemInternal[], i: number, ms: number) => {
    const it = list[i];
    if (!it?.v) return Promise.resolve();
    const v = it.v;
    const tt = vt(it, ms);
    v.pause();
    if (Math.abs(v.currentTime - tt) < 0.002 && v.readyState >= 2) return Promise.resolve();
    return new Promise<void>((res) => {
      const done = () => {
        v.onseeked = null;
        res();
      };
      v.onseeked = done;
      window.setTimeout(done, 2000);
      v.currentTime = tt;
    });
  };

  const paintPair = (
    c: CanvasRenderingContext2D,
    list: LoopItemInternal[],
    W: number,
    H: number,
    a: number,
    b: number | null,
    al: number,
    fit: 'cover' | 'contain'
  ) => {
    c.fillStyle = '#000';
    c.fillRect(0, 0, W, H);
    drawScaled(c, W, H, list[a].img, 1, fit);
    if (b != null && al > 0) drawScaled(c, W, H, list[b].img, al, fit);
  };

  // Animation preview loop
  useEffect(() => {
    let rafId = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const list = itemsRef.current;
      const cv = stageCvRef.current;
      const s = settingsRef.current;
      if (list.length && cv && !busyRef.current) {
        const [W, H] = getDims(s.w, list);
        if (cv.width !== W || cv.height !== H) {
          cv.width = W;
          cv.height = H;
        }
        const segs = buildTimeline(list, s);
        const tot = segs.reduce((acc, x) => acc + x.dur, 0) || 1000;
        const [a, b, al, ta, tb] = sampleAt(segs, list, (now - t0) % tot, s.ez);
        syncAllVideos(list, a, ta, b, tb);
        const cx = cv.getContext('2d');
        if (cx) paintPair(cx, list, W, H, a, b, al, s.fit);
      } else if (cv && !list.length) {
        const [W, H] = getDims(s.w, []);
        if (cv.width !== W || cv.height !== H) {
          cv.width = W;
          cv.height = H;
        }
        const cx = cv.getContext('2d');
        if (cx) {
          cx.fillStyle = '#07080c';
          cx.fillRect(0, 0, W, H);
        }
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [getDims]);

  const triggerAddFiles = () => {
    const inp = fileInputRef.current;
    if (!inp) return;
    inp.value = '';
    inp.click();
  };

  const addFiles = async (fl: FileList | File[]) => {
    const vidRe = /\.(mp4|m4v|webm|mov|ogv|mkv)$/i;
    const imgRe = /\.(png|jpe?g|webp|gif|bmp|avif|svg|ico|tiff?|jfif|heic|heif)$/i;
    const isVidFile = (f: File) => (f.type || '').toLowerCase().startsWith('video/') || vidRe.test(f.name || '');
    const isMediaFile = (f: File) => {
      const t = (f.type || '').toLowerCase();
      return (
        isVidFile(f) ||
        t.startsWith('image/') ||
        imgRe.test(f.name || '') ||
        !t ||
        t === 'application/octet-stream' ||
        t === 'binary/octet-stream'
      );
    };
    const fs = Array.from(fl).filter(isMediaFile);
    if (!fs.length) {
      setStatusMsg('Ese archivo no parece una imagen o vídeo.');
      return;
    }
    setStatusMsg(`Cargando ${fs.length} archivo(s)…`);
    const next: LoopItemInternal[] = [];
    let bad = 0;
    for (const f of fs) {
      try {
        if (isVidFile(f)) {
          const { v, src } = await loadVidFromBlob(f);
          next.push({
            id: Math.random().toString(36).slice(2),
            img: v,
            v,
            blob: f,
            src,
            name: f.name,
            dur: Math.round(v.duration * 1000) || 2000,
          });
        } else {
          const img = await loadImgFromBlob(f);
          next.push({
            id: Math.random().toString(36).slice(2),
            img,
            blob: f,
            name: f.name,
            dur: Math.round(settings.sec * 1000) || 2000,
          });
        }
      } catch {
        bad++;
      }
    }
    setItems((prev) => [...prev, ...next]);
    setStatusMsg(bad ? `No pude leer ${bad} archivo(s). Prueba con PNG o JPG.` : '');
  };

  const generateGIFBlob = async (): Promise<Blob> => {
    const list = itemsRef.current;
    const s = settingsRef.current;
    const [W, H] = getDims(s.w, list);
    const segs = buildTimeline(list, s);
    const fr: Array<[number, number | null, number, number, number, number]> = [];
    for (const sg of segs) {
      if (sg.b == null) {
        if (list[sg.a].v) {
          const df = 1000 / Math.max(1, s.vf || 12);
          const nf = Math.max(1, Math.round(sg.dur / df));
          for (let j = 0; j < nf; j++) {
            fr.push([sg.a, null, 0, sg.dur / nf, (j * sg.dur) / nf, 0]);
          }
        } else {
          fr.push([sg.a, null, 0, sg.dur, 0, 0]);
        }
      } else {
        const steps = Math.max(1, Math.round(sg.dur / 40));
        for (let k = 1; k <= steps; k++) {
          fr.push([
            sg.a,
            sg.b,
            easeVal(k / (steps + 1), s.ez),
            sg.dur / steps,
            list[sg.a].dur + (k * sg.dur) / (steps + 1),
            0,
          ]);
        }
      }
    }
    const oc = document.createElement('canvas');
    oc.width = W;
    oc.height = H;
    const c = oc.getContext('2d', { willReadFrequently: true })!;
    const parts: BlobPart[] = [
      Uint8Array.from([
        71,
        73,
        70,
        56,
        57,
        97,
        W & 255,
        W >> 8,
        H & 255,
        H >> 8,
        0,
        0,
        0,
        33,
        255,
        11,
        ...[...'NETSCAPE2.0'].map((x) => x.charCodeAt(0)),
        3,
        1,
        0,
        0,
        0,
      ]),
    ];

    for (let i = 0; i < fr.length; i++) {
      const [a, b, al, ms, ta, tb] = fr[i];
      await seekVid(list, a, ta);
      if (b != null) await seekVid(list, b, tb);
      paintPair(c, list, W, H, a, b, al, s.fit);
      const { pal, idx } = quantizeRGBA(c.getImageData(0, 0, W, H).data, W * H);
      const dl = Math.max(2, Math.round(ms / 10));
      parts.push(
        Uint8Array.from([
          33,
          249,
          4,
          4,
          dl & 255,
          dl >> 8,
          0,
          0,
          44,
          0,
          0,
          0,
          0,
          W & 255,
          W >> 8,
          H & 255,
          H >> 8,
          0x87,
        ]),
        pal,
        lzwEncode(idx)
      );
      setStatusMsg(`Creando GIF… fotograma ${i + 1} de ${fr.length}`);
      await new Promise((r) => window.setTimeout(r));
    }
    parts.push(Uint8Array.from([59]));
    return new Blob(parts, { type: 'image/gif' });
  };

  const generateVideoBlob = async (): Promise<{ blob: Blob; ext: string }> => {
    const list = itemsRef.current;
    const s = settingsRef.current;
    const [rawW, rawH] = getDims(s.w, list);
    const W = Math.max(2, Math.round(rawW / 2) * 2);
    const H = Math.max(2, Math.round(rawH / 2) * 2);
    const segs = buildTimeline(list, s);
    const tot = Math.max(200, segs.reduce((acc, x) => acc + x.dur, 0));
    const reps = Math.max(1, s.rp || 1);
    const totalMs = tot * reps;
    const fps = 60;
    const bitrate = computeTargetBitrate(W, H, fps, 'high');

    const oc = document.createElement('canvas');
    oc.width = W;
    oc.height = H;
    const c = oc.getContext('2d', { alpha: false })!;
    paintPair(c, list, W, H, 0, null, 0, s.fit);

    setStatusMsg(`Renderizando vídeo ${fps} FPS…`);
    const res = await encodeDeterministicVideo({
      canvas: oc,
      fps,
      durationSec: totalMs / 1000,
      bitrate,
      onProgress: (pct) => {
        setStatusMsg(`Generando vídeo ${fps} FPS… ${Math.round(pct)}%`);
      },
      renderFrame: async (_frameIdx, _totalFrames, timeSec) => {
        const tMs = Math.min(totalMs - 0.01, timeSec * 1000);
        const [a, b, al, ta, tb] = sampleAt(segs, list, tMs % tot, s.ez);
        if (list[a]?.v) await seekVid(list, a, ta);
        if (b != null && list[b]?.v) await seekVid(list, b, tb);
        paintPair(c, list, W, H, a, b, al, s.fit);
      },
    });
    return { blob: res.blob, ext: res.ext };
  };

  const triggerDownload = (blob: Blob, name: string) => {
    const u = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = u;
    a.download = name;
    document.body.append(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(u), 60000);
    setStatusMsg(`Descargado ${name} (${formatBytes(blob.size)}).`);
  };

  const handleRunExport = async (kind: 'gif' | 'vid' | 'send-niebla') => {
    if (busy || !items.length) return;
    setBusy(true);
    try {
      if (items.length < 2) setStatusMsg('Con una sola imagen saldrá un mapa fijo.');
      if (kind === 'gif') {
        const b = await generateGIFBlob();
        triggerDownload(b, 'mapa-animado.gif');
      } else if (kind === 'vid') {
        const v = await generateVideoBlob();
        triggerDownload(v.blob, `mapa-animado.${v.ext}`);
      } else {
        const b = await generateGIFBlob();
        const rec: MapRecord = {
          id: Date.now().toString(36),
          name: projectName.trim() || 'Mapa en bucle',
          blob: b,
          fog: null,
          kind: 'gif',
          updated: Date.now(),
        };
        await dbPutMap(rec);
        try {
          localStorage.setItem('niebla.last', rec.id);
        } catch {
          // ignore
        }
        onDataChanged();
        setStatusMsg('Enviado a Niebla de Guerra.');
        onSendMapToNiebla(rec.id);
      }
    } catch (e) {
      setStatusMsg('Error: ' + (e instanceof Error ? e.message : String(e)));
    } finally {
      setBusy(false);
    }
  };

  const handleSaveProject = async () => {
    if (!items.length || busy) return;
    const id = currentLoopId || Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    const rec: LoopProjectRecord = {
      id,
      name: projectName.trim() || 'Mapa en bucle',
      frames: items.map((it) => ({
        name: it.name,
        dur: it.dur,
        fade: it.fade,
        isVideo: !!it.v,
        blob: it.blob,
      })),
      settings: { ...settings },
      updated: Date.now(),
    };
    await dbPutLoop(rec);
    setCurrentLoopId(id);
    onDataChanged();
    setStatusMsg(`Proyecto «${rec.name}» guardado (listo para exportar Móvil ⇄ PC).`);
  };

  const moveItem = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    setItems(next);
  };

  return (
    <div className="flex-1 overflow-y-auto bg-[#0c0e13] text-[#ece5d3]">
      <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6 pb-20">
        {/* Header strip */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#2b3140]">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#ece5d3]">
              Mapas en bucle
            </h1>
            <p className="text-sm text-[#9c978b]">
              Sube tus mapas o escenas y conviértelos en GIF infinito, vídeo en bucle o mándalos directo a Niebla de Guerra.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              placeholder="Nombre del proyecto"
              aria-label="Nombre del proyecto"
              className="rounded-xl border border-[#2b3140] bg-[#151821] px-3 py-2 text-sm text-[#ece5d3] min-h-[44px] w-44 sm:w-52"
            />
            <button
              type="button"
              disabled={!items.length || busy}
              onClick={handleSaveProject}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#2b3140] bg-[#151821] px-3.5 py-2 text-sm font-medium text-[#ece5d3] hover:bg-[#1f2430] disabled:opacity-40 min-h-[44px] whitespace-nowrap"
              title="Guardar proyecto para llevarlo entre Móvil y PC"
            >
              <Save className="w-4 h-4 text-[#f2b84b]" />
              <span>Guardar</span>
            </button>
          </div>
        </div>

        <div
          className={`mt-5 grid gap-6 ${
            deviceMode === 'pc' ? 'lg:grid-cols-[1.1fr_0.9fr] items-start' : 'grid-cols-1'
          }`}
        >
          {/* Left column on PC / Bottom on Mobile? Let's put Preview FIRST on mobile so thumb controls stay natural */}
          <div className={deviceMode === 'pc' ? 'order-2 space-y-4 lg:sticky lg:top-4' : 'order-1 space-y-4'}>
            <div className="overflow-hidden rounded-2xl border border-[#2b3140] bg-black shadow-xl">
              <canvas ref={stageCvRef} width={720} height={405} className="block w-full h-auto" />
            </div>

            {statusMsg && (
              <div className="rounded-xl border border-[#2b3140] bg-[#151821] px-4 py-2.5 text-sm text-[#ffd984]">
                {statusMsg}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={!items.length || busy}
                onClick={() => handleRunExport('gif')}
                className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#f2b84b] px-4 font-semibold text-[#231702] hover:bg-[#ffca68] disabled:opacity-45"
              >
                <Download className="w-4 h-4" />
                <span>Exportar GIF infinito</span>
              </button>
              <button
                type="button"
                disabled={!items.length || busy}
                onClick={() => handleRunExport('vid')}
                className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#f2b84b] px-4 font-semibold text-[#231702] hover:bg-[#ffca68] disabled:opacity-45"
              >
                <Film className="w-4 h-4" />
                <span>Exportar vídeo bucle</span>
              </button>
              <button
                type="button"
                disabled={!items.length || busy}
                onClick={() => handleRunExport('send-niebla')}
                className="sm:col-span-2 min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#f2b84b]/50 bg-[#f2b84b]/15 px-4 font-semibold text-[#ffd984] hover:bg-[#f2b84b]/25 disabled:opacity-45"
              >
                <Send className="w-4 h-4" />
                <span>Generar y abrir directo en Niebla de Guerra</span>
              </button>
              <button
                type="button"
                disabled={!items.length || busy}
                onClick={() => {
                  setItems([]);
                  setCurrentLoopId(null);
                  setStatusMsg('');
                }}
                className="sm:col-span-2 min-h-[42px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#2b3140] bg-[#151821] px-4 text-sm text-[#9c978b] hover:text-[#ece5d3] disabled:opacity-40"
              >
                <Trash2 className="w-4 h-4" />
                <span>Vaciar lista</span>
              </button>
            </div>
          </div>

          {/* Dropzone, Strip & Settings */}
          <div className={deviceMode === 'pc' ? 'order-1 space-y-5' : 'order-2 space-y-5'}>
            <div
              onClick={triggerAddFiles}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                addFiles(e.dataTransfer.files);
              }}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  triggerAddFiles();
                }
              }}
              className={`cursor-pointer rounded-2xl border-2 border-dashed p-6 text-center transition ${
                dragOver
                  ? 'border-[#f2b84b] bg-[#f2b84b]/10'
                  : 'border-[#2b3140] bg-[#151821] hover:border-[#f2b84b]/60'
              }`}
            >
              <ImagePlus className="mx-auto w-8 h-8 text-[#f2b84b] mb-2" />
              <div className="font-semibold text-[#ffd984]">
                Toca o arrastra tus imágenes o vídeos aquí
              </div>
              <div className="mt-1 text-xs text-[#9c978b]">
                PNG, JPG, WebP o vídeos MP4… en el orden que prefieras
              </div>
            </div>

            {/* Frame cards strip */}
            {!items.length ? (
              <div className="rounded-xl border border-[#2b3140] bg-[#151821]/50 px-4 py-6 text-center text-sm text-[#9c978b]">
                Aún no hay escenas. Sube dos o más imágenes para crear una animación en bucle.
              </div>
            ) : (
              <div className="flex gap-3 overflow-x-auto pb-2">
                {items.map((it, idx) => (
                  <LoopCard
                    key={it.id}
                    item={it}
                    index={idx}
                    defaultFade={settings.fm}
                    onMoveLeft={() => moveItem(idx, -1)}
                    onMoveRight={() => moveItem(idx, 1)}
                    onDuplicate={async () => {
                      if (it.v && it.src) {
                        const v2 = mkVid(it.src);
                        const copy: LoopItemInternal = {
                          ...it,
                          id: Math.random().toString(36).slice(2),
                          v: v2,
                          img: v2,
                        };
                        const next = [...items];
                        next.splice(idx + 1, 0, copy);
                        setItems(next);
                      } else {
                        const copy: LoopItemInternal = {
                          ...it,
                          id: Math.random().toString(36).slice(2),
                        };
                        const next = [...items];
                        next.splice(idx + 1, 0, copy);
                        setItems(next);
                      }
                    }}
                    onDelete={() => setItems((prev) => prev.filter((x) => x.id !== it.id))}
                    onChangeDur={(dur) =>
                      setItems((prev) => prev.map((x) => (x.id === it.id ? { ...x, dur } : x)))
                    }
                    onChangeFade={(fade) =>
                      setItems((prev) => prev.map((x) => (x.id === it.id ? { ...x, fade } : x)))
                    }
                  />
                ))}
              </div>
            )}

            {/* Settings grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 rounded-2xl border border-[#2b3140] bg-[#151821] p-4">
              <label className="text-xs text-[#9c978b] flex flex-col gap-1">
                Segundos por imagen
                <input
                  type="number"
                  min={0.05}
                  max={30}
                  step={0.05}
                  value={settings.sec}
                  onChange={(e) => {
                    const sec = Number(e.target.value) || 2;
                    setSettings((s) => ({ ...s, sec }));
                    const ms = Math.round(sec * 1000);
                    if (ms >= 50) {
                      setItems((prev) => prev.map((it) => (!it.v ? { ...it, dur: ms } : it)));
                    }
                  }}
                  className="min-h-[42px] rounded-xl border border-[#2b3140] bg-[#0c0e13] px-3 text-sm font-mono text-[#ece5d3]"
                />
              </label>

              <label className="text-xs text-[#9c978b] flex flex-col gap-1">
                Transición
                <select
                  value={settings.tr}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, tr: e.target.value as 'fade' | 'cut' }))
                  }
                  className="min-h-[42px] rounded-xl border border-[#2b3140] bg-[#0c0e13] px-2.5 text-sm text-[#ece5d3]"
                >
                  <option value="fade">Fundido suave</option>
                  <option value="cut">Corte seco</option>
                </select>
              </label>

              <label className="text-xs text-[#9c978b] flex flex-col gap-1">
                Fundido (ms)
                <input
                  type="number"
                  min={20}
                  max={3000}
                  step={10}
                  value={settings.fm}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, fm: Number(e.target.value) || 800 }))
                  }
                  className="min-h-[42px] rounded-xl border border-[#2b3140] bg-[#0c0e13] px-3 text-sm font-mono text-[#ece5d3]"
                />
              </label>

              <label className="text-xs text-[#9c978b] flex flex-col gap-1">
                Ancho de salida
                <select
                  value={settings.w}
                  onChange={(e) => setSettings((s) => ({ ...s, w: Number(e.target.value) }))}
                  className="min-h-[42px] rounded-xl border border-[#2b3140] bg-[#0c0e13] px-2.5 text-sm font-mono text-[#ece5d3]"
                >
                  <option value={480}>480 px</option>
                  <option value={720}>720 px</option>
                  <option value={960}>960 px</option>
                  <option value={1280}>1280 px</option>
                  <option value={1920}>1920 px (Full HD)</option>
                </select>
              </label>

              <label className="text-xs text-[#9c978b] flex flex-col gap-1">
                Encaje
                <select
                  value={settings.fit}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, fit: e.target.value as 'cover' | 'contain' }))
                  }
                  className="min-h-[42px] rounded-xl border border-[#2b3140] bg-[#0c0e13] px-2.5 text-sm text-[#ece5d3]"
                >
                  <option value="cover">Rellenar (recorta)</option>
                  <option value="contain">Ajustar (barras)</option>
                </select>
              </label>

              <label className="text-xs text-[#9c978b] flex flex-col gap-1">
                Repeticiones vídeo
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={settings.rp}
                  onChange={(e) => setSettings((s) => ({ ...s, rp: Number(e.target.value) || 1 }))}
                  className="min-h-[42px] rounded-xl border border-[#2b3140] bg-[#0c0e13] px-3 text-sm font-mono text-[#ece5d3]"
                />
              </label>

              <label className="text-xs text-[#9c978b] flex flex-col gap-1">
                FPS vídeos en GIF
                <input
                  type="number"
                  min={4}
                  max={25}
                  value={settings.vf}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, vf: Number(e.target.value) || 12 }))
                  }
                  className="min-h-[42px] rounded-xl border border-[#2b3140] bg-[#0c0e13] px-3 text-sm font-mono text-[#ece5d3]"
                />
              </label>

              <label className="col-span-2 sm:col-span-3 flex items-center gap-2.5 text-sm text-[#ece5d3] cursor-pointer min-h-[40px] pt-1">
                <input
                  type="checkbox"
                  checked={settings.pp}
                  onChange={(e) => setSettings((s) => ({ ...s, pp: e.target.checked }))}
                  className="h-5 w-5 accent-[#f2b84b]"
                />
                <span>Ida y vuelta (sin corte al reiniciar)</span>
              </label>

              <label className="col-span-2 sm:col-span-3 flex items-center gap-2.5 text-sm text-[#ece5d3] cursor-pointer min-h-[40px]">
                <input
                  type="checkbox"
                  checked={settings.ez}
                  onChange={(e) => setSettings((s) => ({ ...s, ez: e.target.checked }))}
                  className="h-5 w-5 accent-[#f2b84b]"
                />
                <span>Suavizar fundidos (ease)</span>
              </label>
            </div>
          </div>
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,video/*"
        multiple
        tabIndex={-1}
        aria-hidden="true"
        className="fixed -left-[9999px] top-0 h-px w-px opacity-0 pointer-events-none"
        onChange={(e) => {
          const fl = e.target.files ? Array.from(e.target.files) : [];
          if (fl.length) addFiles(fl);
          e.target.value = '';
        }}
      />
    </div>
  );
}

interface LoopCardProps {
  item: LoopItemInternal;
  index: number;
  defaultFade: number;
  onMoveLeft: () => void;
  onMoveRight: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onChangeDur: (dur: number) => void;
  onChangeFade: (fade?: number) => void;
}

function LoopCard({
  item,
  index,
  defaultFade,
  onMoveLeft,
  onMoveRight,
  onDuplicate,
  onDelete,
  onChangeDur,
  onChangeFade,
}: LoopCardProps) {
  const thumbRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = thumbRef.current;
    if (!cv) return;
    const x = cv.getContext('2d');
    if (!x) return;
    try {
      drawScaled(x, 128, 74, item.img, 1, 'cover');
    } catch {
      // ignore
    }
  }, [item.img]);

  return (
    <div className="w-[148px] shrink-0 rounded-xl border border-[#2b3140] bg-[#151821] p-2.5 space-y-2">
      <canvas ref={thumbRef} width={128} height={74} className="w-full rounded-lg bg-black" />
      <div className="truncate text-xs text-[#9c978b]" title={item.name}>
        {index + 1}. {item.v ? '🎬 ' : ''}
        {item.name}
      </div>

      <div className="grid grid-cols-4 gap-1">
        <button
          type="button"
          onClick={onMoveLeft}
          aria-label="Mover a la izquierda"
          className="flex h-8 items-center justify-center rounded-lg border border-[#2b3140] bg-[#1f2430] text-[#ece5d3] hover:bg-[#2a3142]"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={onMoveRight}
          aria-label="Mover a la derecha"
          className="flex h-8 items-center justify-center rounded-lg border border-[#2b3140] bg-[#1f2430] text-[#ece5d3] hover:bg-[#2a3142]"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={onDuplicate}
          aria-label="Duplicar"
          title="Duplicar"
          className="flex h-8 items-center justify-center rounded-lg border border-[#2b3140] bg-[#1f2430] text-[#ece5d3] hover:bg-[#2a3142]"
        >
          <Copy className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={onDelete}
          aria-label="Quitar"
          className="flex h-8 items-center justify-center rounded-lg border border-[#2b3140] bg-[#1f2430] text-[#ffb3ad] hover:bg-[#8d2b2b]"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="flex items-center justify-between gap-1 text-[11px] text-[#9c978b]">
        <input
          type="number"
          min={50}
          step={50}
          value={item.dur}
          onChange={(e) => onChangeDur(Math.max(50, Number(e.target.value) || 2000))}
          className="w-16 rounded-md border border-[#2b3140] bg-[#0c0e13] px-1.5 py-1 font-mono text-xs text-[#ece5d3]"
        />
        <span>ms img</span>
      </div>

      <div className="flex items-center justify-between gap-1 text-[11px] text-[#9c978b]">
        <input
          type="number"
          min={0}
          step={10}
          placeholder={String(defaultFade)}
          value={item.fade != null ? item.fade : ''}
          onChange={(e) =>
            onChangeFade(e.target.value === '' ? undefined : Math.max(0, Number(e.target.value) || 0))
          }
          className="w-16 rounded-md border border-[#2b3140] bg-[#0c0e13] px-1.5 py-1 font-mono text-xs text-[#ece5d3]"
        />
        <span>ms fund.</span>
      </div>
    </div>
  );
}
