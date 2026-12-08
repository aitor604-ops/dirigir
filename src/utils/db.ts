import type {
  AnimatorProjectRecord,
  AudioCategory,
  AudioRecord,
  CustomEffectDef,
  IconRecord,
  ImportSummary,
  LoopProjectRecord,
  MapKind,
  MapRecord,
} from '../types';

const DB_NAME = 'niebla';
const DB_VERSION = 5;

let dbPromise: Promise<IDBDatabase> | null = null;

function getDB(): Promise<IDBDatabase> {
  if (!dbPromise) {
    dbPromise = new Promise((res, rej) => {
      try {
        const req = indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = () => {
          const d = req.result;
          if (!d.objectStoreNames.contains('maps')) {
            d.createObjectStore('maps', { keyPath: 'id' });
          }
          if (!d.objectStoreNames.contains('icons')) {
            d.createObjectStore('icons', { keyPath: 'id' });
          }
          if (!d.objectStoreNames.contains('loops')) {
            d.createObjectStore('loops', { keyPath: 'id' });
          }
          if (!d.objectStoreNames.contains('animators')) {
            d.createObjectStore('animators', { keyPath: 'id' });
          }
          if (!d.objectStoreNames.contains('customFx')) {
            d.createObjectStore('customFx', { keyPath: 'id' });
          }
          if (!d.objectStoreNames.contains('audios')) {
            d.createObjectStore('audios', { keyPath: 'id' });
          }
        };
        req.onsuccess = () => res(req.result);
        req.onerror = () => rej(req.error);
      } catch (e) {
        rej(e);
      }
    });
  }
  return dbPromise;
}

async function tx<T>(
  mode: IDBTransactionMode,
  fn: (store: IDBObjectStore) => IDBRequest<T>,
  storeName: 'maps' | 'icons' | 'loops' | 'animators' | 'customFx' | 'audios' = 'maps'
): Promise<T> {
  const db = await getDB();
  return new Promise((res, rej) => {
    const t = db.transaction(storeName, mode);
    const req = fn(t.objectStore(storeName));
    t.oncomplete = () => res(req.result);
    t.onerror = () => rej(t.error);
  });
}

// Maps
export const dbPutMap = (r: MapRecord) => tx('readwrite', (s) => s.put(r), 'maps');
export const dbGetMap = (id: string) => tx<MapRecord | undefined>('readonly', (s) => s.get(id), 'maps');
export const dbAllMaps = () => tx<MapRecord[]>('readonly', (s) => s.getAll(), 'maps');
export const dbDelMap = (id: string) => tx('readwrite', (s) => s.delete(id), 'maps');

// Icons
export const dbPutIcon = (r: IconRecord) => tx('readwrite', (s) => s.put(r), 'icons');
export const dbAllIcons = () => tx<IconRecord[]>('readonly', (s) => s.getAll(), 'icons');
export const dbDelIcon = (id: string) => tx('readwrite', (s) => s.delete(id), 'icons');

// Loop Projects
export const dbPutLoop = (r: LoopProjectRecord) => tx('readwrite', (s) => s.put(r), 'loops');
export const dbGetLoop = (id: string) => tx<LoopProjectRecord | undefined>('readonly', (s) => s.get(id), 'loops');
export const dbAllLoops = () => tx<LoopProjectRecord[]>('readonly', (s) => s.getAll(), 'loops');
export const dbDelLoop = (id: string) => tx('readwrite', (s) => s.delete(id), 'loops');

// Animator Projects
export const dbPutAnimator = (r: AnimatorProjectRecord) =>
  tx('readwrite', (s) => s.put(r), 'animators');
export const dbGetAnimator = (id: string) =>
  tx<AnimatorProjectRecord | undefined>('readonly', (s) => s.get(id), 'animators');
export const dbAllAnimators = () =>
  tx<AnimatorProjectRecord[]>('readonly', (s) => s.getAll(), 'animators');
export const dbDelAnimator = (id: string) =>
  tx('readwrite', (s) => s.delete(id), 'animators');

// Custom Effects for Animador de Mapas & Niebla
export const dbPutCustomFx = (r: CustomEffectDef) =>
  tx('readwrite', (s) => s.put(r), 'customFx');
export const dbAllCustomFx = () =>
  tx<CustomEffectDef[]>('readonly', (s) => s.getAll(), 'customFx');
export const dbDelCustomFx = (id: string) =>
  tx('readwrite', (s) => s.delete(id), 'customFx');

// Audios (music, ambient, SFX)
export const dbPutAudio = (r: AudioRecord) =>
  tx('readwrite', (s) => s.put(r), 'audios');
export const dbGetAudio = (id: string) =>
  tx<AudioRecord | undefined>('readonly', (s) => s.get(id), 'audios');
export const dbAllAudios = () =>
  tx<AudioRecord[]>('readonly', (s) => s.getAll(), 'audios');
export const dbDelAudio = (id: string) =>
  tx('readwrite', (s) => s.delete(id), 'audios');

// Binary .niebla bundle builder & parser (100% compatible with original format + loops + animators + customFx + audios)
const MAGIC = 'NIEBLA';

interface BlobRef {
  o: number;
  l: number;
  t: string;
}

interface BundleHeader {
  v: number;
  created: number;
  maps: Array<Record<string, unknown>>;
  icons: Array<Record<string, unknown>>;
  loops?: Array<Record<string, unknown>>;
  animators?: Array<Record<string, unknown>>;
  customFx?: CustomEffectDef[];
  audios?: Array<Record<string, unknown>>;
}

export function formatBytes(n: number): string {
  return n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB';
}

export function buildNieblaBundle(
  maps: MapRecord[],
  icons: IconRecord[],
  loops: LoopProjectRecord[] = [],
  animators: AnimatorProjectRecord[] = [],
  customFx: CustomEffectDef[] = [],
  audios: AudioRecord[] = []
): Blob {
  const enc = new TextEncoder();
  const parts: Blob[] = [];
  let off = 0;
  const add = (b: Blob | null | undefined): BlobRef | null => {
    if (!b) return null;
    const e: BlobRef = { o: off, l: b.size, t: b.type || '' };
    parts.push(b);
    off += b.size;
    return e;
  };

  const hdr: BundleHeader = { v: 1, created: Date.now(), maps: [], icons: [] };
  const shared: Record<string, BlobRef | null> = {};

  for (const r of maps) {
    const isAnimSet = !!(r.setId && r.kind && r.kind !== 'img');
    const blobRef = isAnimSet
      ? (shared[r.setId!] = shared[r.setId!] || add(r.blob))
      : add(r.blob);

    hdr.maps.push({
      id: r.id,
      name: r.name,
      setId: r.setId || null,
      setName: r.setName || null,
      cropSetId: r.cropSetId || null,
      layer: r.layer || 0,
      tile: r.tile || null,
      updated: r.updated || 0,
      rot: r.rot || 0,
      kind: r.kind || 'img',
      pp: !!r.pp,
      crop: r.crop || null,
      mask: add(r.mask),
      grid: r.grid || null,
      traps: r.traps || [],
      tokens: r.tokens || [],
      effects: r.effects || [],
      blob: blobRef,
      fog: add(r.fog),
    });
  }

  for (const r of icons) {
    hdr.icons.push({
      id: r.id,
      name: r.name,
      cat: r.cat,
      added: r.added || 0,
      blob: add(r.blob),
    });
  }

  if (loops.length > 0) {
    hdr.loops = loops.map((lp) => ({
      id: lp.id,
      name: lp.name,
      settings: lp.settings,
      updated: lp.updated || 0,
      frames: lp.frames.map((f) => ({
        name: f.name,
        dur: f.dur,
        fade: f.fade ?? null,
        isVideo: !!f.isVideo,
        blob: add(f.blob),
      })),
    }));
  }

  if (animators.length > 0) {
    hdr.animators = animators.map((an) => ({
      id: an.id,
      name: an.name,
      gspeed: an.gspeed,
      layers: an.layers,
      icons: an.icons || [],
      efectos: an.efectos || [],
      updated: an.updated || 0,
      imgBlob: add(an.imgBlob),
    }));
  }

  if (customFx.length > 0) {
    hdr.customFx = customFx;
  }

  if (audios.length > 0) {
    hdr.audios = audios.map((au) => ({
      id: au.id,
      name: au.name,
      cat: au.cat,
      loop: !!au.loop,
      volume: au.volume ?? 0.8,
      added: au.added || 0,
      blob: add(au.blob),
    }));
  }

  const hb = enc.encode(JSON.stringify(hdr));
  const len = new Uint8Array(4);
  new DataView(len.buffer).setUint32(0, hb.length, true);
  return new Blob([enc.encode(MAGIC + '\u0001\n'), len, hb, ...parts], {
    type: 'application/octet-stream',
  });
}

export async function importNieblaBundle(file: File): Promise<ImportSummary> {
  const m = new Uint8Array(await file.slice(0, 8).arrayBuffer());
  const okMagic = MAGIC.split('').every((c, i) => m[i] === c.charCodeAt(0)) && m[6] === 1;
  if (!okMagic) {
    throw new Error('Ese archivo no es de esta app. Elige un archivo .niebla creado con Exportar.');
  }
  const hl = new DataView(await file.slice(8, 12).arrayBuffer()).getUint32(0, true);
  if (hl > 60e6 || 12 + hl > file.size) {
    throw new Error('La cabecera del archivo .niebla está dañada.');
  }
  const hdr = JSON.parse(
    new TextDecoder().decode(await file.slice(12, 12 + hl).arrayBuffer())
  ) as BundleHeader;
  const base = 12 + hl;

  const take = async (e: unknown): Promise<Blob | null> => {
    if (!e || typeof e !== 'object') return null;
    const ref = e as Partial<BlobRef>;
    if (
      typeof ref.o !== 'number' ||
      typeof ref.l !== 'number' ||
      ref.o < 0 ||
      ref.l < 0 ||
      base + ref.o + ref.l > file.size
    ) {
      return null;
    }
    const type =
      typeof ref.t === 'string' && /^(image|video|audio)\/[\w.+-]+$/.test(ref.t) ? ref.t : '';
    return new Blob([await file.slice(base + ref.o, base + ref.o + ref.l).arrayBuffer()], {
      type,
    });
  };

  let newIcons = 0;
  let newMaps = 0;
  let updatedMaps = 0;
  let newLoops = 0;
  let updatedLoops = 0;
  let newAnimators = 0;
  let updatedAnimators = 0;
  let newCustomFx = 0;
  let newAudios = 0;
  let skipped = 0;

  // Icons
  const existingIcons = new Set((await dbAllIcons()).map((i) => i.id));
  for (const ic of hdr.icons || []) {
    if (!ic || typeof ic.id !== 'string' || existingIcons.has(ic.id)) continue;
    const blob = await take(ic.blob);
    if (!blob) continue;
    const rec: IconRecord = {
      id: ic.id,
      name: String(ic.name || 'icono').slice(0, 60),
      cat: String(ic.cat || 'otros').slice(0, 30),
      blob,
      added: Number(ic.added) || Date.now(),
    };
    await dbPutIcon(rec);
    existingIcons.add(rec.id);
    newIcons++;
  }

  // Maps
  const haveMaps = new Map<string, MapRecord>();
  (await dbAllMaps()).forEach((r) => haveMaps.set(r.id, r));
  for (const mp of hdr.maps || []) {
    if (!mp || typeof mp.id !== 'string') continue;
    const old = haveMaps.get(mp.id);
    if (old && (old.updated || 0) >= (Number(mp.updated) || 0)) {
      skipped++;
      continue;
    }
    const blob = await take(mp.blob);
    if (!blob) continue;
    const fog = await take(mp.fog);
    const mask = await take(mp.mask);

    const rotVal = Number(mp.rot);
    const rec: MapRecord = {
      id: mp.id,
      name: String(mp.name || 'Mapa').slice(0, 80),
      blob,
      fog,
      rot: [0, 90, 180, 270].includes(rotVal) ? rotVal : 0,
      grid: mp.grid && typeof mp.grid === 'object' ? (mp.grid as MapRecord['grid']) : undefined,
      traps: Array.isArray(mp.traps) ? (mp.traps as MapRecord['traps']) : [],
      tokens: Array.isArray(mp.tokens) ? (mp.tokens as MapRecord['tokens']) : [],
      effects: Array.isArray(mp.effects) ? (mp.effects as MapRecord['effects']) : [],
      updated: Number(mp.updated) || Date.now(),
    };
    if (mp.kind === 'img' || mp.kind === 'video' || mp.kind === 'gif') {
      rec.kind = mp.kind as MapKind;
    }
    const crop = mp.crop as Partial<{ x: number; y: number; w: number; h: number }> | null;
    if (crop && typeof crop === 'object' && Number(crop.w) > 0 && Number(crop.h) > 0) {
      rec.crop = { x: Number(crop.x) || 0, y: Number(crop.y) || 0, w: Number(crop.w), h: Number(crop.h) };
    }
    if (mask) rec.mask = mask;
    if (mp.pp === true) rec.pp = true;
    if (typeof mp.cropSetId === 'string' && mp.cropSetId) {
      rec.cropSetId = mp.cropSetId.slice(0, 60);
    }
    if (typeof mp.setId === 'string' && mp.setId) {
      rec.setId = mp.setId.slice(0, 60);
      rec.setName = String(mp.setName || rec.name).slice(0, 80);
      rec.layer = Math.max(1, Math.round(Number(mp.layer) || 1));
      if (mp.tile && typeof mp.tile === 'object') {
        const tl = mp.tile as Record<string, unknown>;
        rec.tile = {
          c: Number(tl.c) || 1,
          r: Number(tl.r) || 1,
          cols: Number(tl.cols) || 1,
          rows: Number(tl.rows) || 1,
          x: Number(tl.x) || 0,
          y: Number(tl.y) || 0,
          w: Number(tl.w) || 0,
          h: Number(tl.h) || 0,
        };
      }
    }
    await dbPutMap(rec);
    if (old) updatedMaps++;
    else newMaps++;
  }

  // Loop projects
  const haveLoops = new Map<string, LoopProjectRecord>();
  (await dbAllLoops()).forEach((r) => haveLoops.set(r.id, r));
  for (const lp of hdr.loops || []) {
    if (!lp || typeof lp.id !== 'string' || !Array.isArray(lp.frames)) continue;
    const old = haveLoops.get(lp.id);
    if (old && (old.updated || 0) >= (Number(lp.updated) || 0)) {
      skipped++;
      continue;
    }
    const frames: LoopProjectRecord['frames'] = [];
    for (const f of lp.frames as Array<Record<string, unknown>>) {
      const b = await take(f.blob);
      if (!b) continue;
      frames.push({
        name: String(f.name || 'fotograma'),
        dur: Math.max(50, Number(f.dur) || 2000),
        fade: f.fade != null ? Number(f.fade) : undefined,
        isVideo: !!f.isVideo,
        blob: b,
      });
    }
    if (!frames.length) continue;
    const s = (lp.settings || {}) as Partial<LoopProjectRecord['settings']>;
    const loopRec: LoopProjectRecord = {
      id: lp.id,
      name: String(lp.name || 'Proyecto en bucle').slice(0, 80),
      frames,
      settings: {
        sec: Number(s.sec) || 2,
        tr: s.tr === 'cut' ? 'cut' : 'fade',
        fm: Number(s.fm) || 800,
        w: Number(s.w) || 720,
        fit: s.fit === 'contain' ? 'contain' : 'cover',
        rp: Number(s.rp) || 3,
        vf: Number(s.vf) || 12,
        pp: s.pp !== false,
        ez: s.ez !== false,
      },
      updated: Number(lp.updated) || Date.now(),
    };
    await dbPutLoop(loopRec);
    if (old) updatedLoops++;
    else newLoops++;
  }

  // Custom FX
  const existingFxIds = new Set((await dbAllCustomFx()).map((f) => f.id));
  for (const fx of hdr.customFx || []) {
    if (!fx || typeof fx.id !== 'string' || existingFxIds.has(fx.id)) continue;
    await dbPutCustomFx(fx);
    existingFxIds.add(fx.id);
    newCustomFx++;
  }

  // Animator projects
  const haveAnimators = new Map<string, AnimatorProjectRecord>();
  (await dbAllAnimators()).forEach((r) => haveAnimators.set(r.id, r));
  for (const an of hdr.animators || []) {
    if (!an || typeof an.id !== 'string' || !Array.isArray(an.layers)) continue;
    const old = haveAnimators.get(an.id);
    if (old && (old.updated || 0) >= (Number(an.updated) || 0)) {
      skipped++;
      continue;
    }
    const imgBlob = await take(an.imgBlob);
    if (!imgBlob) continue;
    const animRec: AnimatorProjectRecord = {
      id: an.id,
      name: String(an.name || 'Mapa animado').slice(0, 80),
      gspeed: Number(an.gspeed) || 1,
      imgBlob,
      layers: an.layers as AnimatorProjectRecord['layers'],
      icons: Array.isArray(an.icons) ? (an.icons as AnimatorProjectRecord['icons']) : undefined,
      efectos: Array.isArray(an.efectos) ? (an.efectos as CustomEffectDef[]) : undefined,
      updated: Number(an.updated) || Date.now(),
    };
    await dbPutAnimator(animRec);
    if (old) updatedAnimators++;
    else newAnimators++;
  }

  // Audios
  const existingAudios = new Set((await dbAllAudios()).map((a) => a.id));
  for (const au of hdr.audios || []) {
    if (!au || typeof au.id !== 'string' || existingAudios.has(au.id)) continue;
    const blob = await take(au.blob);
    if (!blob) continue;
    const cat: AudioCategory =
      au.cat === 'ambient' || au.cat === 'sfx' ? au.cat : 'music';
    const rec: AudioRecord = {
      id: au.id,
      name: String(au.name || 'Audio').slice(0, 80),
      cat,
      blob,
      loop: au.loop !== false,
      volume: typeof au.volume === 'number' ? Math.max(0, Math.min(1, au.volume)) : 0.8,
      added: Number(au.added) || Date.now(),
    };
    await dbPutAudio(rec);
    existingAudios.add(rec.id);
    newAudios++;
  }

  return {
    newMaps,
    updatedMaps,
    newIcons,
    newLoops,
    updatedLoops,
    newAnimators,
    updatedAnimators,
    newCustomFx,
    newAudios,
    skipped,
  };
}
