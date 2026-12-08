import type {
  AnimatorLayerSerialized,
  CustomEffectDef,
  MapEffectRecord,
  MapRecord,
} from '../types';
import { SLIDERS, clamp } from './animatorEngine';
import { BUILTIN_BOLT_AUDIO_ID } from './boltAudio';
import { BUILTIN_CAMPFIRE_AUDIO_ID } from './campfireAudio';
import { dbPutCustomFx, dbPutMap } from './db';

export function canvasToPngBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('No se pudo capturar la imagen base.'));
    }, 'image/png');
  });
}

export interface AnimatorToNieblaInput {
  name: string;
  gspeed: number;
  imgBlob: Blob;
  layers: AnimatorLayerSerialized[];
  customDefs?: CustomEffectDef[];
  mapId?: string;
}

export async function createNieblaMapFromAnimator(
  input: AnimatorToNieblaInput
): Promise<MapRecord> {
  const customDefs = input.customDefs || [];
  for (const def of customDefs) {
    try {
      await dbPutCustomFx(def);
    } catch {
      // ignore duplicate or storage warning
    }
  }

  const gspeed = Number.isFinite(input.gspeed) ? Math.max(0, input.gspeed) : 1;
  const speedMin = SLIDERS.speed?.min ?? 0;
  const speedMax = SLIDERS.speed?.max ?? 4;
  const baseStamp = Date.now().toString(36);

  const effects: MapEffectRecord[] = (input.layers || []).map((layer, idx) => {
    const rawSpeed = Number.isFinite(layer.p?.speed) ? layer.p.speed : 1;
    return {
      ...structuredClone(layer),
      id: `fx_${baseStamp}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
      screen: 'both',
      audioId:
        layer.type === 'bolt'
          ? BUILTIN_BOLT_AUDIO_ID
          : layer.type === 'campfire'
            ? BUILTIN_CAMPFIRE_AUDIO_ID
            : undefined,
      audioEnabled: layer.type === 'bolt' || layer.type === 'campfire',
      p: {
        ...layer.p,
        speed: clamp(rawSpeed * gspeed, speedMin, speedMax),
      },
    };
  });

  const rec: MapRecord = {
    id:
      input.mapId ||
      `animdir_${baseStamp}_${Math.random().toString(36).slice(2, 5)}`,
    name: (input.name || 'Mapa animado').trim() || 'Mapa animado',
    blob: input.imgBlob,
    fog: null,
    kind: 'img',
    effects,
    updated: Date.now(),
  };

  await dbPutMap(rec);
  return rec;
}
