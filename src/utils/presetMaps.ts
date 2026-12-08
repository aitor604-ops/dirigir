import type {
  AnimatorLayerSerialized,
  AnimatorPathData,
  AnimatorProjectRecord,
  MapEffectRecord,
  MapRecord,
} from '../types';
import { BASE_PARAMS, BUILTIN_TYPES, clamp, genPts } from './animatorEngine';
import { BUILTIN_CAMPFIRE_AUDIO_ID } from './campfireAudio';
import { dbGetAnimator, dbGetMap, dbPutAnimator, dbPutMap } from './db';

export const PRESET_VOLCANIC_ID = 'preset_volcanic_dragons_v1';
export const PRESET_VOLCANIC_ANIM_ID = 'anim_preset_volcanic_dragons_v1';
export const PRESET_VOLCANIC_NAME = 'Río de lava y dragones';
export const PRESET_VOLCANIC_IMG_URL = '/assets/aistudio/1796379965371_f82906dd.jpg';

const SEED_FLAG_KEY = 'niebla.preset.volcanicDragons.v1';
const NIEBLA_LAST_KEY = 'niebla.last';
const ANIMATOR_LAST_KEY = 'animador-active-id';

function makeClosedPolyPath(
  absPts: Array<[number, number]>,
  strokeR = 4
): { x: number; y: number; w: number; h: number; path: AnimatorPathData } {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const [px, py] of absPts) {
    if (px < x0) x0 = px;
    if (py < y0) y0 = py;
    if (px > x1) x1 = px;
    if (py > y1) y1 = py;
  }
  const pad = Math.max(2, Math.ceil(strokeR));
  const x = Math.max(0, Math.floor(x0 - pad));
  const y = Math.max(0, Math.floor(y0 - pad));
  const w = Math.max(12, Math.ceil(x1 + pad) - x);
  const h = Math.max(12, Math.ceil(y1 + pad) - y);
  const relPts: Array<[number, number]> = absPts.map(([px, py]) => [
    Math.round((px - x) * 10) / 10,
    Math.round((py - y) * 10) / 10,
  ]);
  return {
    x,
    y,
    w,
    h,
    path: {
      w0: w,
      h0: h,
      strokes: [{ pts: relPts, r: strokeR, closed: true }],
    },
  };
}

function makeLayer(
  type: string,
  name: string,
  x: number,
  y: number,
  w: number,
  h: number,
  opts?: {
    shape?: 'ellipse' | 'rect';
    color?: string;
    blend?: 'lighter' | 'screen' | 'source-over';
    soft?: number;
    seed?: number;
    path?: AnimatorPathData;
    p?: Partial<AnimatorLayerSerialized['p']>;
  }
): AnimatorLayerSerialized {
  const T = BUILTIN_TYPES[type] || BUILTIN_TYPES.glow;
  const shape = opts?.shape ?? (opts?.path ? 'rect' : T.shape);
  const path = opts?.path;
  return {
    type,
    name,
    x,
    y,
    w,
    h,
    shape,
    color: opts?.color ?? T.color,
    blend: opts?.blend ?? T.blend,
    soft: clamp(opts?.soft ?? T.soft, 0, 1),
    p: { ...BASE_PARAMS, ...T.p, ...(opts?.p || {}) },
    visible: true,
    seed: opts?.seed ?? 1001,
    path,
    pts: path ? undefined : genPts(shape, x, y, w, h),
    smooth: shape !== 'rect',
  };
}

function buildVolcanicPresetEffects(): MapEffectRecord[] {
  const lavaNorth = makeClosedPolyPath(
    [
      [234, 0],
      [272, 0],
      [272, 40],
      [262, 82],
      [238, 118],
      [210, 116],
      [220, 74],
      [230, 32],
    ],
    4
  );
  const lavaSouth = makeClosedPolyPath(
    [
      [206, 184],
      [248, 186],
      [234, 214],
      [202, 248],
      [178, 286],
      [124, 286],
      [156, 246],
      [184, 212],
    ],
    4
  );
  const lavaWest = makeClosedPolyPath(
    [
      [0, 174],
      [84, 172],
      [86, 200],
      [32, 212],
      [0, 208],
    ],
    4
  );
  const lavaEast = makeClosedPolyPath(
    [
      [272, 154],
      [360, 150],
      [452, 154],
      [512, 154],
      [512, 186],
      [440, 196],
      [344, 196],
      [272, 188],
    ],
    4
  );

  const raw: Array<{
    id: string;
    layer: AnimatorLayerSerialized;
    audioId?: string;
    audioEnabled?: boolean;
  }> = [
    {
      id: 'vd_lava_north',
      layer: makeLayer(
        'lava',
        'Río de lava norte',
        lavaNorth.x,
        lavaNorth.y,
        lavaNorth.w,
        lavaNorth.h,
        {
          soft: 0.25,
          seed: 101,
          path: lavaNorth.path,
          p: { speed: 1.0, direction: 120, size: 0.9, strength: 1.25, density: 1.1, flicker: 0.65 },
        }
      ),
    },
    {
      id: 'vd_lava_south',
      layer: makeLayer(
        'lava',
        'Río de lava sur',
        lavaSouth.x,
        lavaSouth.y,
        lavaSouth.w,
        lavaSouth.h,
        {
          soft: 0.25,
          seed: 102,
          path: lavaSouth.path,
          p: { speed: 1.0, direction: 125, size: 0.9, strength: 1.3, density: 1.15, flicker: 0.65 },
        }
      ),
    },
    {
      id: 'vd_lava_west',
      layer: makeLayer(
        'lava',
        'Río de lava oeste',
        lavaWest.x,
        lavaWest.y,
        lavaWest.w,
        lavaWest.h,
        {
          soft: 0.25,
          seed: 103,
          path: lavaWest.path,
          p: { speed: 0.95, direction: 175, size: 0.85, strength: 1.2, density: 1.05, flicker: 0.6 },
        }
      ),
    },
    {
      id: 'vd_lava_east',
      layer: makeLayer(
        'lava',
        'Río de lava este',
        lavaEast.x,
        lavaEast.y,
        lavaEast.w,
        lavaEast.h,
        {
          soft: 0.25,
          seed: 104,
          path: lavaEast.path,
          p: { speed: 1.0, direction: 5, size: 0.95, strength: 1.3, density: 1.15, flicker: 0.65 },
        }
      ),
    },
    {
      id: 'vd_lava_crack',
      layer: makeLayer('lava', 'Grieta de magma', 286, 102, 66, 36, {
        shape: 'ellipse',
        soft: 0.35,
        seed: 105,
        p: { speed: 0.9, direction: 25, size: 0.75, strength: 1.0, density: 0.9, flicker: 0.6 },
      }),
    },
    {
      id: 'vd_fire_sw',
      layer: makeLayer('flame', 'Fuego suroeste', 12, 224, 48, 48, {
        seed: 201,
        p: { speed: 1.1, size: 1.05, density: 1.3, flicker: 0.65, halo: 2.3, glowAmt: 1.0, intensity: 1.1 },
      }),
      audioId: BUILTIN_CAMPFIRE_AUDIO_ID,
      audioEnabled: true,
    },
    {
      id: 'vd_fire_center',
      layer: makeLayer('flame', 'Fuego centro', 136, 154, 40, 38, {
        seed: 202,
        p: { speed: 1.05, size: 0.95, density: 1.15, flicker: 0.6, halo: 1.7, glowAmt: 0.9 },
      }),
    },
    {
      id: 'vd_fire_west',
      layer: makeLayer('flame', 'Fuego oeste', 48, 126, 32, 32, {
        seed: 203,
        p: { speed: 1.0, size: 0.9, density: 1.05, flicker: 0.55, halo: 1.5, glowAmt: 0.85 },
      }),
    },
    {
      id: 'vd_fire_nw',
      layer: makeLayer('flame', 'Fuego ruinas noroeste', 80, 16, 32, 32, {
        seed: 204,
        p: { speed: 1.05, size: 0.9, density: 1.05, flicker: 0.6, halo: 1.5, glowAmt: 0.85 },
      }),
    },
    {
      id: 'vd_fire_north',
      layer: makeLayer('flame', 'Fuego claro norte', 174, 20, 36, 36, {
        seed: 205,
        p: { speed: 1.05, size: 0.95, density: 1.15, flicker: 0.6, halo: 1.6, glowAmt: 0.9 },
      }),
    },
    {
      id: 'vd_fire_farleft',
      layer: makeLayer('flame', 'Fuego borde oeste', 14, 62, 28, 28, {
        seed: 206,
        p: { speed: 1.0, size: 0.85, density: 1.0, flicker: 0.55, halo: 1.3, glowAmt: 0.8 },
      }),
    },
    {
      id: 'vd_smoke_sw',
      layer: makeLayer('smoke', 'Humo suroeste', 36, 176, 84, 78, {
        color: '#6b5a73',
        soft: 0.55,
        seed: 301,
        p: { speed: 0.9, size: 0.95, density: 0.85, wind: 0.45, intensity: 0.65 },
      }),
    },
    {
      id: 'vd_smoke_north',
      layer: makeLayer('smoke', 'Humo ruinas norte', 146, 42, 88, 78, {
        color: '#6b5a73',
        soft: 0.55,
        seed: 302,
        p: { speed: 0.85, size: 0.95, density: 0.8, wind: 0.4, intensity: 0.55 },
      }),
    },
    {
      id: 'vd_dragons_embers',
      layer: makeLayer('embers', 'Chispas de dragones', 348, 2, 162, 112, {
        color: '#ff6f24',
        soft: 0.4,
        seed: 401,
        p: { speed: 1.2, size: 0.85, density: 1.5, intensity: 1.05 },
      }),
    },
    {
      id: 'vd_volcanic_ash',
      layer: makeLayer('dust', 'Cenizas y brasas', 0, 0, 512, 286, {
        shape: 'rect',
        color: '#ffae70',
        soft: 0.15,
        seed: 402,
        p: { speed: 0.95, size: 0.65, density: 0.45, direction: 325, intensity: 0.45 },
      }),
    },
  ];

  return raw.map((item) => ({
    ...item.layer,
    id: item.id,
    screen: 'both',
    audioId: item.audioId,
    audioEnabled: item.audioEnabled ?? false,
  }));
}

function createTransparentFogBlob(): Promise<Blob | null> {
  return new Promise((resolve) => {
    try {
      const c = document.createElement('canvas');
      c.width = 4;
      c.height = 4;
      c.toBlob((b) => resolve(b), 'image/png');
    } catch {
      resolve(null);
    }
  });
}

let seedPromise: Promise<{ mapId: string; animId: string; freshlySeeded: boolean }> | null = null;

export function ensureVolcanicDragonsPreset(): Promise<{
  mapId: string;
  animId: string;
  freshlySeeded: boolean;
}> {
  if (seedPromise) return seedPromise;
  seedPromise = (async () => {
    try {
      const alreadyFlagged =
        typeof localStorage !== 'undefined' && localStorage.getItem(SEED_FLAG_KEY) === '1';
      const [existingMap, existingAnim] = await Promise.all([
        dbGetMap(PRESET_VOLCANIC_ID).catch(() => undefined),
        dbGetAnimator(PRESET_VOLCANIC_ANIM_ID).catch(() => undefined),
      ]);

      if (alreadyFlagged && existingMap && existingAnim) {
        return {
          mapId: PRESET_VOLCANIC_ID,
          animId: PRESET_VOLCANIC_ANIM_ID,
          freshlySeeded: false,
        };
      }

      const res = await fetch(PRESET_VOLCANIC_IMG_URL);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const imgBlob = await res.blob();
      const fogBlob = await createTransparentFogBlob();
      const effects = buildVolcanicPresetEffects();
      const now = Date.now();

      if (!existingMap) {
        const mapRec: MapRecord = {
          id: PRESET_VOLCANIC_ID,
          name: PRESET_VOLCANIC_NAME,
          blob: imgBlob,
          fog: fogBlob,
          kind: 'img',
          effects,
          updated: now,
        };
        await dbPutMap(mapRec);
      }

      if (!existingAnim) {
        const layers: AnimatorLayerSerialized[] = effects.map((ef) => ({
          type: ef.type,
          name: ef.name,
          x: ef.x,
          y: ef.y,
          w: ef.w,
          h: ef.h,
          shape: ef.shape,
          color: ef.color,
          blend: ef.blend,
          soft: ef.soft,
          p: { ...ef.p },
          visible: ef.visible,
          seed: ef.seed,
          path: ef.path ? structuredClone(ef.path) : undefined,
          pts: ef.pts ? ef.pts.map((pt) => [pt[0], pt[1]]) : undefined,
          smooth: ef.smooth,
        }));
        const animRec: AnimatorProjectRecord = {
          id: PRESET_VOLCANIC_ANIM_ID,
          name: PRESET_VOLCANIC_NAME,
          gspeed: 1,
          imgBlob,
          layers,
          updated: now,
        };
        await dbPutAnimator(animRec);
      }

      if (!alreadyFlagged && typeof localStorage !== 'undefined') {
        localStorage.setItem(SEED_FLAG_KEY, '1');
        localStorage.setItem(NIEBLA_LAST_KEY, PRESET_VOLCANIC_ID);
        localStorage.setItem(ANIMATOR_LAST_KEY, PRESET_VOLCANIC_ANIM_ID);
      }

      return {
        mapId: PRESET_VOLCANIC_ID,
        animId: PRESET_VOLCANIC_ANIM_ID,
        freshlySeeded: !alreadyFlagged,
      };
    } catch {
      return {
        mapId: PRESET_VOLCANIC_ID,
        animId: PRESET_VOLCANIC_ANIM_ID,
        freshlySeeded: false,
      };
    }
  })();
  return seedPromise;
}
