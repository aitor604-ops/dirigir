import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Copy,
  Eye,
  EyeOff,
  FileJson,
  Monitor,
  MonitorSmartphone,
  Music,
  PanelRightClose,
  Plus,
  Repeat,
  Sparkles,
  Trash2,
  Tv,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type {
  AnimatorLayerParams,
  AudioRecord,
  CustomEffectDef,
  DeviceMode,
  EffectScreenTarget,
  MapEffectRecord,
} from '../../types';
import { BUILTIN_BOLT_AUDIO_ID, BUILTIN_BOLT_AUDIO_NAME } from '../../utils/boltAudio';
import { BUILTIN_CAMPFIRE_AUDIO_ID, BUILTIN_CAMPFIRE_AUDIO_NAME } from '../../utils/campfireAudio';
import {
  BLENDS,
  BUILTIN_TYPES,
  SLIDERS,
  createNewLayer,
  getPreviewVariant,
  makePreviewBase,
  renderAnimatorLayer,
  sanitizeCustomDef,
  type AnimatorLayerRuntime,
  type EffectDrawFn,
  type EffectTypeDef,
  type PreviewBaseVariant,
} from '../../utils/animatorEngine';

interface EffectsDrawerProps {
  open: boolean;
  deviceMode: DeviceMode;
  effects: MapEffectRecord[];
  selectedId: string | null;
  armedType: string | null;
  defaultScreen: EffectScreenTarget;
  defaultAudioId: string | null;
  showOutlines: boolean;
  allTypes: Record<string, EffectTypeDef>;
  fxDraws: Record<string, EffectDrawFn>;
  customDefs: CustomEffectDef[];
  audioTracks: AudioRecord[];
  teleConnected: boolean;
  mapWidth: number;
  mapHeight: number;
  onChangeDefaultScreen: (scr: EffectScreenTarget) => void;
  onApplyScreenToAll: (scr: EffectScreenTarget) => void;
  onChangeDefaultAudioId: (id: string | null) => void;
  onToggleAudioLoop: (id: string) => void;
  onOpenAudios: () => void;
  onToggleOutlines: (v: boolean) => void;
  onArmType: (type: string | null) => void;
  onAddCenter: (type: string) => void;
  onSelectEffect: (id: string | null) => void;
  onUpdateEffect: (updated: MapEffectRecord) => void;
  onDuplicateEffect: (id: string) => void;
  onDeleteEffect: (id: string) => void;
  onImportCustomFx: (def: CustomEffectDef) => Promise<void>;
  onToast: (msg: string, ms?: number) => void;
  onHide: () => void;
  onClose: () => void;
}

const SCREEN_LABEL: Record<EffectScreenTarget, string> = {
  both: 'Ambas pantallas',
  master: 'Solo Máster',
  tv: 'Solo Tele',
};

const SCREEN_SHORT: Record<EffectScreenTarget, string> = {
  both: 'Ambas',
  master: 'Máster',
  tv: 'Tele',
};

const ORDERED_BUILTIN_KEYS = [
  'campfire',
  'torch',
  'flame',
  'lava',
  'heatwave',
  'waterfall',
  'water',
  'river',
  'acid',
  'ice',
  'snow',
  'rain',
  'bolt',
  'lightning',
  'smoke',
  'steam',
  'mist',
  'cloudshadows',
  'shadows',
  'sunbeams',
  'leaves',
  'fireflies',
  'void',
  'healing',
  'spore',
  'embers',
  'dust',
  'runes',
  'swirl',
  'bubbles',
  'drip',
  'wind',
  'sparkle',
  'glow',
];

export function EffectsDrawer({
  open,
  deviceMode,
  effects,
  selectedId,
  armedType,
  defaultScreen,
  defaultAudioId,
  showOutlines,
  allTypes,
  fxDraws,
  customDefs,
  audioTracks,
  teleConnected,
  mapWidth,
  mapHeight,
  onChangeDefaultScreen,
  onApplyScreenToAll,
  onChangeDefaultAudioId,
  onToggleAudioLoop,
  onOpenAudios,
  onToggleOutlines,
  onArmType,
  onAddCenter,
  onSelectEffect,
  onUpdateEffect,
  onDuplicateEffect,
  onDeleteEffect,
  onImportCustomFx,
  onToast,
  onHide,
  onClose,
}: EffectsDrawerProps) {
  const [confirmDel, setConfirmDel] = useState(false);
  const jsonRef = useRef<HTMLInputElement>(null);
  const pvBasesRef = useRef<Partial<Record<PreviewBaseVariant, HTMLCanvasElement>>>({});
  const pvCanvasMapRef = useRef<
    Map<string, { c: HTMLCanvasElement; ctx: CanvasRenderingContext2D; L: AnimatorLayerRuntime }>
  >(new Map());
  const allTypesRef = useRef(allTypes);
  allTypesRef.current = allTypes;
  const fxDrawsRef = useRef(fxDraws);
  fxDrawsRef.current = fxDraws;

  const selected = effects.find((e) => e.id === selectedId) || null;

  useEffect(() => {
    if (!open || selected) return;
    const cache = pvBasesRef.current;
    if (!cache.water) {
      cache.water = makePreviewBase('water');
    }
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      const fallbackBase = cache.water ?? (cache.water = makePreviewBase('water'));
      const draws = fxDrawsRef.current;
      for (const [k, item] of pvCanvasMapRef.current.entries()) {
        const { c, ctx, L } = item;
        if (!c.isConnected) {
          pvCanvasMapRef.current.delete(k);
          continue;
        }
        L.clock += dt;
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1;
        const pvVar = getPreviewVariant(k);
        const pvBase = pvVar
          ? (cache[pvVar] ?? (cache[pvVar] = makePreviewBase(pvVar)))
          : fallbackBase;
        if (pvVar) {
          ctx.drawImage(pvBase, 0, 0, c.width, c.height);
        } else {
          const g = ctx.createLinearGradient(0, 0, 0, c.height);
          g.addColorStop(0, '#14161c');
          g.addColorStop(1, '#0a0b0f');
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, c.width, c.height);
        }
        renderAnimatorLayer(ctx, L, 1, 2, 0, 0, draws[k], pvBase);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [open, selected, allTypes, customDefs]);

  if (!open) return null;

  const bindPreviewCanvas = (typeKey: string) => (el: HTMLCanvasElement | null) => {
    if (!el) return;
    const cache = pvBasesRef.current;
    const existing = pvCanvasMapRef.current.get(typeKey);
    if (!existing || existing.c !== el) {
      const types = allTypesRef.current;
      const T = types[typeKey];
      if (!T) return;
      const w = T.pv[0];
      const h = T.pv[1];
      const L = createNewLayer(typeKey, types, [], (90 - w) / 2, (60 - h) / 2, w, h, {
        shape: T.shape === 'rect' ? 'rect' : 'ellipse',
        p: {
          ...T.p,
          density: (T.p.density || 1) * (T.pvd || 1),
          intensity: Math.min(1.2, T.p.intensity || 1),
          halo:
            typeKey === 'flame'
              ? 2.2
              : typeKey === 'campfire' || typeKey === 'torch'
                ? 1.8
                : typeKey === 'bolt'
                  ? 1.15
                  : 0,
        },
      });
      L.id = -1;
      L.seed = 7 + typeKey.length * 31;
      const pvVar = getPreviewVariant(typeKey);
      if (pvVar) {
        L.base = cache[pvVar] ?? (cache[pvVar] = makePreviewBase(pvVar));
      }
      const ctx = el.getContext('2d');
      if (ctx) {
        pvCanvasMapRef.current.set(typeKey, { c: el, ctx, L });
      }
    }
  };

  const selectedTypeDef = selected
    ? allTypes[selected.type] || BUILTIN_TYPES.glow
    : null;

  const cycleScreen = (cur?: EffectScreenTarget): EffectScreenTarget => {
    if (cur === 'master') return 'tv';
    if (cur === 'tv') return 'both';
    return 'master';
  };

  const handleImportJson = async (file?: File) => {
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const { def, err } = sanitizeCustomDef(parsed);
      if (!def) {
        onToast(err[0] || 'Archivo de efecto no válido.', 3500);
        return;
      }
      await onImportCustomFx(def);
      onArmType(def.id);
      onToast(`Efecto propio «${def.nombre}» cargado.`, 2600);
    } catch {
      onToast('No se pudo leer el archivo JSON de efecto.', 3500);
    }
  };

  const builtinOrdered = ORDERED_BUILTIN_KEYS.filter((k) => allTypes[k]);
  const builtinExtra = Object.keys(BUILTIN_TYPES).filter(
    (k) => allTypes[k] && !ORDERED_BUILTIN_KEYS.includes(k)
  );
  const builtinKeys = [...builtinOrdered, ...builtinExtra];
  const customKeys = customDefs.map((d) => d.id).filter((id) => allTypes[id]);

  const maxZoneW = Math.max(200, Math.round((mapWidth || 1000) * 1.1));
  const maxZoneH = Math.max(200, Math.round((mapHeight || 1000) * 1.1));

  return (
    <aside
      className={
        deviceMode === 'mobile'
          ? 'fixed inset-x-0 bottom-0 z-40 flex max-h-[84vh] flex-col rounded-t-3xl border-t border-[#2b3140] bg-[#151821] px-4 pt-3 pb-6 shadow-2xl'
          : 'absolute top-0 bottom-0 right-[78px] z-30 w-[340px] lg:w-[400px] max-w-[calc(100%-78px)] border-l border-[#2b3140] bg-[#151821] shadow-[-12px_0_32px_rgba(0,0,0,0.55)] flex flex-col overflow-hidden px-4 pt-3 pb-4'
      }
      aria-label="Panel de efectos animados"
    >
      {deviceMode === 'mobile' && (
        <div className="mx-auto mb-2 h-1.5 w-10 rounded-full bg-[#3a4154] shrink-0" />
      )}

      {/* Header */}
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#2b3140] shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <Sparkles className="w-5 h-5 text-[#f2b84b] shrink-0" />
          <h2 className="font-display text-xl font-semibold text-[#ece5d3] truncate">
            Efectos
          </h2>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => jsonRef.current?.click()}
            title="Cargar efecto personalizado .json del Animador"
            className="inline-flex items-center gap-1 rounded-xl border border-[#2b3140] bg-[#1f2430] px-2.5 py-2 text-xs font-medium text-[#ece5d3] hover:bg-[#2a3142] min-h-[40px] whitespace-nowrap"
          >
            <FileJson className="w-3.5 h-3.5 text-[#f2b84b]" />
            <span>.JSON</span>
          </button>
          <button
            type="button"
            onClick={onHide}
            title="Ocultar menú manteniendo Efectos activo"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#2b3140] bg-[#1f2430] px-2.5 text-xs font-medium text-[#ece5d3] hover:bg-[#2a3142] whitespace-nowrap"
            aria-label="Ocultar panel de efectos"
          >
            <PanelRightClose className="w-4 h-4 text-[#f2b84b]" />
            <span>Ocultar</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            title="Salir de Efectos"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#2b3140] bg-[#1f2430] text-[#ece5d3] hover:bg-[#2a3142]"
            aria-label="Cerrar panel de efectos"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* PC Audio / Effects quick switcher */}
      {deviceMode === 'pc' && (
        <div className="grid grid-cols-2 gap-1 rounded-xl border border-[#2b3140] bg-[#0c0e13] p-1 mt-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenAudios}
            className="flex min-h-[34px] items-center justify-center gap-1.5 rounded-lg px-2 text-xs font-semibold text-[#9c978b] hover:text-[#ece5d3]"
          >
            <Music className="w-3.5 h-3.5" />
            <span>Música y SFX</span>
          </button>
          <div className="flex min-h-[34px] items-center justify-center gap-1.5 rounded-lg bg-[#f2b84b] px-2 text-xs font-semibold text-[#231702]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Efectos visuales</span>
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto py-3 space-y-3.5">
        {/* Global Screen Visibility Selector */}
        <div className="rounded-xl border border-[#2b3140] bg-[#0c0e13]/75 p-3 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#ece5d3]">
              Dónde se ven los efectos
            </span>
            <span className="text-[11px] text-[#9c978b]">
              {effects.length} en el mapa
            </span>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                { id: 'both', label: 'Ambas', Icon: MonitorSmartphone },
                { id: 'master', label: 'Solo Máster', Icon: Monitor },
                { id: 'tv', label: 'Solo Tele', Icon: Tv },
              ] as const
            ).map(({ id, label, Icon }) => {
              const allMatch =
                effects.length > 0
                  ? effects.every((e) => (e.screen || 'both') === id)
                  : defaultScreen === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    onChangeDefaultScreen(id);
                    if (effects.length > 0) {
                      onApplyScreenToAll(id);
                    }
                  }}
                  className={`min-h-[40px] flex flex-col items-center justify-center gap-0.5 rounded-xl border px-1.5 py-1 text-[11px] font-semibold transition ${
                    allMatch
                      ? 'border-[#f2b84b] bg-[#f2b84b] text-[#231702]'
                      : 'border-[#2b3140] bg-[#1f2430] text-[#ece5d3] hover:bg-[#2a3142]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span className="whitespace-nowrap">{label}</span>
                </button>
              );
            })}
          </div>
          <p className="text-[11px] text-[#9c978b] leading-snug">
            Elige si los efectos salen en tu pantalla y la tele a la vez, o solo en una de las dos. También puedes cambiar cada efecto por separado abajo.
          </p>

          <label className="flex items-center gap-2.5 pt-1 text-xs text-[#ece5d3] cursor-pointer min-h-[32px]">
            <input
              type="checkbox"
              checked={showOutlines}
              onChange={(e) => onToggleOutlines(e.target.checked)}
              className="h-4 w-4 accent-[#f2b84b]"
            />
            <span>Mostrar recuadros de zona en mi pantalla</span>
          </label>
        </div>

        {!selected || armedType ? (
          <>
            {/* Template Picker */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#9c978b]">
                  Añadir efecto al mapa
                </span>
                {armedType && allTypes[armedType] && (
                  <button
                    type="button"
                    onClick={() => onAddCenter(armedType)}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#f2b84b]/20 px-2.5 py-1 text-xs font-semibold text-[#ffd984] hover:bg-[#f2b84b]/30 whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Poner al centro</span>
                  </button>
                )}
              </div>

              {armedType && allTypes[armedType] && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#f2b84b]/50 bg-[#f2b84b]/10 px-3 py-2">
                  <span className="text-xs font-medium text-[#ffd984]">
                    Trazando: <strong>{allTypes[armedType].name}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => onArmType(null)}
                    className="rounded-lg border border-[#f2b84b]/40 bg-[#151821] px-2.5 py-1 text-[11px] font-semibold text-[#ece5d3] hover:bg-[#2a3142] whitespace-nowrap"
                  >
                    {selected ? 'Editar último' : 'Mover / Editar zonas'}
                  </button>
                </div>
              )}

              <p className="text-xs text-[#9c978b] leading-relaxed">
                Elige un efecto y{' '}
                <strong className="text-[#ece5d3]">dibuja una línea en el mapa</strong> cerrándola tú
                mismo (puedes cruzar los trazos) para que el efecto quede dentro. La imagen queda
                fija mientras dibujas.
              </p>

              {/* Pre-anchor optional sound when adding */}
              <div className="rounded-xl border border-[#2b3140] bg-[#0c0e13]/75 p-2.5 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-[#ece5d3] flex items-center gap-1.5">
                    <Music className="w-3.5 h-3.5 text-[#f2b84b]" />
                    <span>Anclar sonido al añadir</span>
                  </span>
                  <button
                    type="button"
                    onClick={onOpenAudios}
                    className="text-[11px] font-medium text-[#f2b84b] hover:underline whitespace-nowrap"
                  >
                    Subir audios
                  </button>
                </div>
                <select
                  value={defaultAudioId || ''}
                  onChange={(e) => onChangeDefaultAudioId(e.target.value || null)}
                  aria-label="Sonido anclado por defecto al añadir efecto"
                  className="w-full rounded-lg border border-[#2b3140] bg-[#151821] px-2.5 py-1.5 text-xs text-[#ece5d3]"
                >
                  <option value="">
                    {armedType === 'bolt'
                      ? `${BUILTIN_BOLT_AUDIO_NAME} (automático en Relámpago)`
                      : armedType === 'campfire'
                        ? `${BUILTIN_CAMPFIRE_AUDIO_NAME} (automático en Hoguera)`
                        : 'Sin sonido'}
                  </option>
                  {audioTracks.map((tr) => (
                    <option key={tr.id} value={tr.id}>
                      {tr.name} {tr.loop ? '(Bucle)' : '(1 vez)'}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {builtinKeys.map((k) => {
                  const t = allTypes[k];
                  const active = armedType === k;
                  return (
                    <button
                      key={k}
                      type="button"
                      onClick={() => onArmType(active ? null : k)}
                      className={`flex flex-col gap-1.5 text-left rounded-xl border p-1.5 transition min-h-[44px] ${
                        active
                          ? 'border-[#f2b84b] bg-[#f2b84b]/10 shadow-[0_0_0_1px_#f2b84b_inset]'
                          : 'border-[#2b3140] bg-[#1a1f2b] hover:border-[#4b546b]'
                      }`}
                    >
                      <canvas
                        width={180}
                        height={120}
                        ref={bindPreviewCanvas(k)}
                        className="w-full aspect-[3/2] rounded-lg bg-[#0b0c10] block"
                      />
                      <b className="text-xs font-semibold text-[#ece5d3] px-0.5 truncate w-full">
                        {t.name}
                      </b>
                      <span className="text-[11px] leading-tight text-[#9c978b] px-0.5 line-clamp-2">
                        {t.hint}
                      </span>
                    </button>
                  );
                })}
              </div>

              {customKeys.length > 0 && (
                <div className="pt-1 space-y-1.5">
                  <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#f2b84b]">
                    Efectos propios (.json)
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {customKeys.map((k) => {
                      const t = allTypes[k];
                      const active = armedType === k;
                      return (
                        <button
                          key={k}
                          type="button"
                          onClick={() => onArmType(active ? null : k)}
                          className={`flex flex-col gap-1.5 text-left rounded-xl border p-1.5 transition min-h-[44px] ${
                            active
                              ? 'border-[#f2b84b] bg-[#f2b84b]/10 shadow-[0_0_0_1px_#f2b84b_inset]'
                              : 'border-[#2b3140] bg-[#1a1f2b] hover:border-[#4b546b]'
                          }`}
                        >
                          <canvas
                            width={180}
                            height={120}
                            ref={bindPreviewCanvas(k)}
                            className="w-full aspect-[3/2] rounded-lg bg-[#0b0c10] block"
                          />
                          <b className="text-xs font-semibold text-[#ece5d3] px-0.5 truncate w-full">
                            {t.name}
                          </b>
                          <span className="text-[11px] leading-tight text-[#9c978b] px-0.5 line-clamp-2">
                            {t.hint}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Active Effects on Map */}
            <div className="space-y-2 pt-1">
              <span className="block text-xs font-semibold uppercase tracking-wider text-[#9c978b]">
                Efectos colocados ({effects.length})
              </span>

              {!effects.length ? (
                <p className="rounded-xl border border-[#2b3140] bg-[#0c0e13]/60 p-4 text-center text-xs text-[#9c978b]">
                  Aún no hay efectos en este mapa. Elige uno arriba y toca sobre el mapa.
                </p>
              ) : (
                <div className="space-y-1.5">
                  {effects.map((eff) => {
                    const scr: EffectScreenTarget = eff.screen || 'both';
                    return (
                      <div
                        key={eff.id}
                        className="flex items-center gap-1.5 rounded-xl border border-[#2b3140] bg-[#1f2430] p-1.5"
                      >
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateEffect({ ...eff, visible: !eff.visible })
                          }
                          title={eff.visible ? 'Ocultar efecto' : 'Mostrar efecto'}
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#2b3140] bg-[#151821] text-[#ece5d3] hover:bg-[#2a3142]"
                        >
                          {eff.visible ? (
                            <Eye className="w-4 h-4 text-[#f2b84b]" />
                          ) : (
                            <EyeOff className="w-4 h-4 text-[#9c978b]" />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => onSelectEffect(eff.id)}
                          className="flex-1 min-w-0 flex items-center gap-2 px-1.5 py-1.5 text-left rounded-lg hover:bg-[#2a3142]"
                        >
                          <span
                            className="h-3 w-3 rounded-full shrink-0"
                            style={{ backgroundColor: eff.color }}
                          />
                          <span
                            className={`truncate text-xs font-medium ${
                              eff.visible ? 'text-[#ece5d3]' : 'text-[#9c978b] line-through'
                            }`}
                          >
                            {eff.name}
                          </span>
                        </button>

                        {(eff.audioId || eff.type === 'bolt' || eff.type === 'campfire') && (
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateEffect({
                                ...eff,
                                audioId:
                                  eff.audioId ||
                                  (eff.type === 'bolt'
                                    ? BUILTIN_BOLT_AUDIO_ID
                                    : eff.type === 'campfire'
                                      ? BUILTIN_CAMPFIRE_AUDIO_ID
                                      : undefined),
                                audioEnabled: eff.audioEnabled === false,
                              })
                            }
                            title={
                              eff.audioEnabled === false
                                ? 'Efecto sin sonido (toca para activar sonido)'
                                : 'Efecto con sonido (toca para silenciar)'
                            }
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition ${
                              eff.audioEnabled === false
                                ? 'border-[#2b3140] bg-[#151821] text-[#9c978b]'
                                : 'border-[#f2b84b]/60 bg-[#f2b84b]/15 text-[#ffd984]'
                            }`}
                          >
                            {eff.audioEnabled === false ? (
                              <VolumeX className="w-3.5 h-3.5" />
                            ) : (
                              <Volume2 className="w-3.5 h-3.5" />
                            )}
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() =>
                            onUpdateEffect({ ...eff, screen: cycleScreen(eff.screen) })
                          }
                          title={`Visible en: ${SCREEN_LABEL[scr]} (toca para cambiar)`}
                          className={`h-8 shrink-0 rounded-lg border px-2 text-[11px] font-semibold whitespace-nowrap ${
                            scr === 'both'
                              ? 'border-[#3fb97a]/50 bg-[#3fb97a]/15 text-[#aef2cc]'
                              : scr === 'master'
                                ? 'border-[#f2b84b]/50 bg-[#f2b84b]/15 text-[#ffd984]'
                                : 'border-[#8f9dff]/50 bg-[#8f9dff]/15 text-[#c7d0ff]'
                          }`}
                        >
                          {SCREEN_SHORT[scr]}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        ) : (
          /* Selected Effect Inspector */
          <div className="space-y-3 pb-4">
            <button
              type="button"
              onClick={() => onSelectEffect(null)}
              className="inline-flex items-center gap-2 rounded-xl border border-[#2b3140] bg-[#1f2430] px-3 py-2 text-sm text-[#ece5d3] hover:bg-[#2a3142] min-h-[42px]"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Volver a efectos</span>
            </button>

            <label className="block text-xs text-[#9c978b]">
              Nombre del efecto
              <input
                type="text"
                maxLength={40}
                value={selected.name}
                onChange={(e) => onUpdateEffect({ ...selected, name: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#2b3140] bg-[#0c0e13] px-3 py-2 text-sm text-[#ece5d3]"
              />
            </label>

            {/* Per-effect Screen Selection */}
            <div>
              <span className="block text-xs text-[#9c978b] mb-1.5">
                Pantalla donde se ve este efecto
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {(['both', 'master', 'tv'] as EffectScreenTarget[]).map((scr) => {
                  const active = (selected.screen || 'both') === scr;
                  return (
                    <button
                      key={scr}
                      type="button"
                      onClick={() => onUpdateEffect({ ...selected, screen: scr })}
                      className={`min-h-[40px] rounded-xl border px-1.5 text-xs font-semibold transition ${
                        active
                          ? 'border-[#f2b84b] bg-[#f2b84b] text-[#231702]'
                          : 'border-[#2b3140] bg-[#1f2430] text-[#ece5d3] hover:bg-[#272d3c]'
                      }`}
                    >
                      {SCREEN_SHORT[scr]}
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="flex items-center gap-2.5 text-sm text-[#ece5d3] cursor-pointer min-h-[36px]">
              <input
                type="checkbox"
                checked={selected.visible}
                onChange={(e) => onUpdateEffect({ ...selected, visible: e.target.checked })}
                className="h-5 w-5 accent-[#f2b84b]"
              />
              <span>Efecto encendido</span>
            </label>

            {/* Anchored Sound & With/Without Sound Edit Controls */}
            <div className="rounded-xl border border-[#2b3140] bg-[#0c0e13]/75 p-3 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#f2b84b] flex items-center gap-1.5">
                  <Music className="w-3.5 h-3.5" />
                  <span>Sonido del efecto</span>
                </span>
                <button
                  type="button"
                  onClick={onOpenAudios}
                  className="text-[11px] font-medium text-[#9c978b] hover:text-[#ffd984]"
                >
                  Abrir Audios
                </button>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    onUpdateEffect({
                      ...selected,
                      audioEnabled: true,
                      audioId:
                        selected.audioId ||
                        (selected.type === 'bolt'
                          ? BUILTIN_BOLT_AUDIO_ID
                          : selected.type === 'campfire'
                            ? BUILTIN_CAMPFIRE_AUDIO_ID
                            : audioTracks[0]?.id),
                    })
                  }
                  disabled={
                    !selected.audioId &&
                    selected.type !== 'bolt' &&
                    selected.type !== 'campfire' &&
                    audioTracks.length === 0
                  }
                  className={`min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-xl border px-2 text-xs font-semibold transition disabled:opacity-40 ${
                    selected.audioId && selected.audioEnabled !== false
                      ? 'border-[#f2b84b] bg-[#f2b84b] text-[#231702]'
                      : 'border-[#2b3140] bg-[#1f2430] text-[#ece5d3] hover:bg-[#2a3142]'
                  }`}
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>Con sonido</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateEffect({
                      ...selected,
                      audioEnabled: false,
                    })
                  }
                  className={`min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-xl border px-2 text-xs font-semibold transition ${
                    !selected.audioId || selected.audioEnabled === false
                      ? 'border-[#f2b84b] bg-[#f2b84b]/20 text-[#ffd984]'
                      : 'border-[#2b3140] bg-[#1f2430] text-[#ece5d3] hover:bg-[#2a3142]'
                  }`}
                >
                  <VolumeX className="w-3.5 h-3.5" />
                  <span>Sin sonido</span>
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                <select
                  value={selected.audioId || ''}
                  onChange={(e) => {
                    const nextId = e.target.value || undefined;
                    onUpdateEffect({
                      ...selected,
                      audioId: nextId,
                      audioEnabled: nextId ? true : false,
                    });
                  }}
                  aria-label="Elegir sonido anclado al efecto"
                  className="flex-1 min-w-0 rounded-xl border border-[#2b3140] bg-[#151821] px-2.5 py-2 text-xs text-[#ece5d3]"
                >
                  <option value="">
                    {audioTracks.length === 0 &&
                    selected.type !== 'bolt' &&
                    selected.type !== 'campfire'
                      ? 'Sube sonidos primero en Audios'
                      : 'Sin sonido anclado'}
                  </option>
                  {(selected.type === 'bolt' || selected.audioId === BUILTIN_BOLT_AUDIO_ID) && (
                    <option value={BUILTIN_BOLT_AUDIO_ID}>
                      {BUILTIN_BOLT_AUDIO_NAME} (cada rayo)
                    </option>
                  )}
                  {(selected.type === 'campfire' ||
                    selected.audioId === BUILTIN_CAMPFIRE_AUDIO_ID) && (
                    <option value={BUILTIN_CAMPFIRE_AUDIO_ID}>
                      {BUILTIN_CAMPFIRE_AUDIO_NAME} (bucle continuo)
                    </option>
                  )}
                  {audioTracks.map((tr) => (
                    <option key={tr.id} value={tr.id}>
                      {tr.name} {tr.loop ? '(Bucle)' : '(1 vez)'}
                    </option>
                  ))}
                </select>

                {selected.audioId && (
                  (() => {
                    const linkedTrack = audioTracks.find((t) => t.id === selected.audioId);
                    if (!linkedTrack) return null;
                    return (
                      <button
                        type="button"
                        onClick={() => onToggleAudioLoop(linkedTrack.id)}
                        title={
                          linkedTrack.loop
                            ? 'Bucle activado (toca para reproducir 1 vez)'
                            : 'Reproducción única (toca para activar bucle)'
                        }
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition ${
                          linkedTrack.loop
                            ? 'border-[#f2b84b] bg-[#f2b84b]/20 text-[#ffd984]'
                            : 'border-[#2b3140] bg-[#1f2430] text-[#9c978b]'
                        }`}
                      >
                        <Repeat className="w-4 h-4" />
                      </button>
                    );
                  })()
                )}
              </div>

              {selected.audioId === BUILTIN_BOLT_AUDIO_ID && selected.audioEnabled !== false && (
                <p className="text-[11px] text-[#ffd984]/90 leading-snug">
                  Suena automáticamente cada vez que cae un rayo.
                </p>
              )}

              {selected.audioId === BUILTIN_CAMPFIRE_AUDIO_ID &&
                selected.audioEnabled !== false && (
                  <p className="text-[11px] text-[#ffd984]/90 leading-snug">
                    Suena en bucle continuo mientras la hoguera esté visible.
                  </p>
                )}

              <p className="text-[11px] text-[#9c978b] leading-snug">
                {teleConnected
                  ? 'Tele conectada: todos los sonidos saldrán por la tele.'
                  : 'Sin tele conectada: los sonidos saldrán por este PC o móvil.'}
              </p>
            </div>

            {/* Shape, Color, Blend */}
            <div className="grid grid-cols-2 gap-2.5">
              <label className="block text-xs text-[#9c978b]">
                Forma
                <select
                  value={selected.path ? 'path' : selected.shape}
                  onChange={(e) => {
                    if (e.target.value === 'path') return;
                    onUpdateEffect({
                      ...selected,
                      shape: e.target.value === 'rect' ? 'rect' : 'ellipse',
                      path: undefined,
                      pts: undefined,
                    });
                  }}
                  className="mt-1 w-full rounded-xl border border-[#2b3140] bg-[#0c0e13] px-2.5 py-2 text-xs text-[#ece5d3]"
                >
                  {selected.path && <option value="path">Trazo libre</option>}
                  <option value="ellipse">Óvalo / círculo</option>
                  <option value="rect">Rectángulo</option>
                </select>
              </label>

              <label className="block text-xs text-[#9c978b]">
                Mezcla
                <select
                  value={selected.blend}
                  onChange={(e) =>
                    onUpdateEffect({
                      ...selected,
                      blend: e.target.value as MapEffectRecord['blend'],
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-[#2b3140] bg-[#0c0e13] px-2.5 py-2 text-xs text-[#ece5d3]"
                >
                  {BLENDS.map(([val, lbl]) => (
                    <option key={val} value={val}>
                      {lbl}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="flex items-center justify-between gap-3 rounded-xl border border-[#2b3140] bg-[#0c0e13]/75 px-3 py-2">
              <span className="text-xs text-[#ece5d3]">Color principal</span>
              <input
                type="color"
                value={selected.color}
                onChange={(e) => onUpdateEffect({ ...selected, color: e.target.value })}
                className="h-8 w-14 cursor-pointer rounded border border-[#2b3140] bg-transparent"
              />
            </div>

            {/* Zone dimensions */}
            <div className="space-y-2 rounded-xl border border-[#2b3140] bg-[#0c0e13]/75 p-3">
              <div className="text-xs font-semibold text-[#f2b84b]">Tamaño de la zona</div>
              <label className="block text-xs text-[#9c978b]">
                <div className="flex justify-between mb-0.5">
                  <span>Ancho</span>
                  <span className="font-mono text-[#ece5d3] tabular-nums">
                    {Math.round(selected.w)} px
                  </span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={maxZoneW}
                  value={Math.round(selected.w)}
                  onChange={(e) => {
                    const nw = Number(e.target.value);
                    const cx = selected.x + selected.w / 2;
                    onUpdateEffect({
                      ...selected,
                      x: cx - nw / 2,
                      w: nw,
                      pts: undefined,
                    });
                  }}
                  className="w-full h-6"
                />
              </label>

              <label className="block text-xs text-[#9c978b]">
                <div className="flex justify-between mb-0.5">
                  <span>Alto</span>
                  <span className="font-mono text-[#ece5d3] tabular-nums">
                    {Math.round(selected.h)} px
                  </span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={maxZoneH}
                  value={Math.round(selected.h)}
                  onChange={(e) => {
                    const nh = Number(e.target.value);
                    const cy = selected.y + selected.h / 2;
                    onUpdateEffect({
                      ...selected,
                      y: cy - nh / 2,
                      h: nh,
                      pts: undefined,
                    });
                  }}
                  className="w-full h-6"
                />
              </label>

              <label className="block text-xs text-[#9c978b]">
                <div className="flex justify-between mb-0.5">
                  <span>{SLIDERS.soft.label}</span>
                  <span className="font-mono text-[#ece5d3] tabular-nums">
                    {SLIDERS.soft.fmt(selected.soft)}
                  </span>
                </div>
                <input
                  type="range"
                  min={SLIDERS.soft.min}
                  max={SLIDERS.soft.max}
                  step={SLIDERS.soft.step}
                  value={selected.soft}
                  onChange={(e) =>
                    onUpdateEffect({ ...selected, soft: Number(e.target.value) })
                  }
                  className="w-full h-6"
                />
              </label>
            </div>

            {/* Procedural Effect Parameters */}
            <div className="space-y-2 rounded-xl border border-[#2b3140] bg-[#0c0e13]/75 p-3">
              <div className="text-xs font-semibold text-[#f2b84b]">Ajustes del efecto</div>
              {(['speed', 'intensity', ...(selectedTypeDef?.ui || [])] as Array<
                keyof AnimatorLayerParams
              >).map((paramKey) => {
                if (paramKey === 'reverse') {
                  return (
                    <label
                      key={paramKey}
                      className="flex items-center gap-2.5 text-xs text-[#ece5d3] cursor-pointer min-h-[34px]"
                    >
                      <input
                        type="checkbox"
                        checked={!!selected.p.reverse}
                        onChange={(e) =>
                          onUpdateEffect({
                            ...selected,
                            p: { ...selected.p, reverse: e.target.checked },
                          })
                        }
                        className="h-4 w-4 accent-[#f2b84b]"
                      />
                      <span>Sentido inverso</span>
                    </label>
                  );
                }
                const meta = SLIDERS[paramKey];
                if (!meta) return null;
                const val = Number(selected.p[paramKey]);
                const lbl = selectedTypeDef?.lab?.[paramKey] || meta.label;
                return (
                  <label key={paramKey} className="block text-xs text-[#9c978b]">
                    <div className="flex justify-between mb-0.5">
                      <span>{lbl}</span>
                      <span className="font-mono text-[#ece5d3] tabular-nums">
                        {meta.fmt(val)}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={meta.min}
                      max={meta.max}
                      step={meta.step}
                      value={val}
                      onChange={(e) =>
                        onUpdateEffect({
                          ...selected,
                          p: { ...selected.p, [paramKey]: Number(e.target.value) },
                        })
                      }
                      className="w-full h-6"
                    />
                  </label>
                );
              })}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onDuplicateEffect(selected.id)}
                className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#2b3140] bg-[#1f2430] text-xs font-semibold text-[#ece5d3] hover:bg-[#2a3142]"
              >
                <Copy className="w-4 h-4 text-[#f2b84b]" />
                <span>Duplicar</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!confirmDel) {
                    setConfirmDel(true);
                    setTimeout(() => setConfirmDel(false), 3000);
                    return;
                  }
                  setConfirmDel(false);
                  onDeleteEffect(selected.id);
                }}
                className={`min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl border text-xs font-semibold transition ${
                  confirmDel
                    ? 'border-[#ee5a4f] bg-[#8d2b2b] text-white'
                    : 'border-[#2b3140] bg-[#1f2430] text-[#ffb3ad] hover:bg-[#2a3142]'
                }`}
              >
                <Trash2 className="w-4 h-4" />
                <span>{confirmDel ? '¿Borrar?' : 'Eliminar'}</span>
              </button>
            </div>
          </div>
        )}
      </div>

      <input
        ref={jsonRef}
        type="file"
        accept=".json,application/json"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = '';
          if (f) handleImportJson(f);
        }}
      />
    </aside>
  );
}
