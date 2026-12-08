import { useCallback, useEffect, useRef, useState } from 'react';
import {
  FolderOpen,
  Layers,
  HelpCircle,
  Undo2,
  SlidersHorizontal,
  X,
  Tv,
  Eye,
  Maximize2,
  RotateCcw,
  RotateCw,
  Grid3X3,
  Scissors,
  PenTool,
  Flame,
  Hand,
  Flashlight,
  Moon,
  AlertTriangle,
  Tag,
  Sparkles,
  Music,
  PanelRightOpen,
  Pause,
  Play,
  Repeat,
  Volume2,
  VolumeX,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ArrowUpDown,
  Map as MapIcon,
} from 'lucide-react';
import type {
  AnimatorPathData,
  CropRect,
  CustomEffectDef,
  DeviceMode,
  EffectScreenTarget,
  GridConfig,
  IconRecord,
  MapEffectRecord,
  MapKind,
  MapRecord,
  NieblaConfig,
  PartyLevel,
  TokenRecord,
  ToolType,
  TrapRecord,
  TrapState,
  TrapTier,
} from '../types';
import { TRAP_IMG } from '../data/trapImages';
import { suggestTrapValues, trapColor } from '../data/trapPresets';
import {
  dbAllCustomFx,
  dbAllIcons,
  dbAllMaps,
  dbDelIcon,
  dbGetAudio,
  dbGetMap,
  dbPutCustomFx,
  dbPutIcon,
  dbPutMap,
} from '../utils/db';
import {
  BUILTIN_FX,
  BUILTIN_TYPES,
  compileCustomFx,
  createNewLayer,
  defToEffectType,
  deserializeLayer,
  renderAnimatorLayer,
  serializeLayer,
  type AnimatorLayerRuntime,
  type EffectDrawFn,
  type EffectTypeDef,
} from '../utils/animatorEngine';
import { useAudioMixer, type TvAudioSyncPayload } from '../hooks/useAudioMixer';
import {
  BUILTIN_BOLT_AUDIO_ID,
  BUILTIN_BOLT_AUDIO_NAME,
  BoltStrikeTracker,
  playBoltThunder,
  preloadBoltThunder,
  setBoltThunderVolume,
  stopAllBoltThunder,
  unlockBoltAudio,
} from '../utils/boltAudio';
import {
  BUILTIN_CAMPFIRE_AUDIO_ID,
  BUILTIN_CAMPFIRE_AUDIO_NAME,
  preloadCampfireAudio,
  stopCampfireAudio,
  syncCampfireAudio,
  unlockCampfireAudio,
} from '../utils/campfireAudio';
import { ensureVolcanicDragonsPreset } from '../utils/presetMaps';
import {
  createTrapBurst,
  renderTrapBursts,
  trapToBurstPayload,
  type TrapBurstPayload,
  type TrapBurstRuntime,
} from '../utils/trapBurst';
import {
  hasTrapBurstSound,
  playTrapBurstSound,
  stopAllTrapAudio,
  unlockTrapAudio,
} from '../utils/trapAudio';
import { HelpModal } from './niebla/HelpModal';
import { GridPopover } from './niebla/GridPopover';
import { TrapsDrawer } from './niebla/TrapsDrawer';
import { IconsDrawer } from './niebla/IconsDrawer';
import { EffectsDrawer } from './niebla/EffectsDrawer';
import { AudioDrawer } from './niebla/AudioDrawer';
import { CutLayersModal, type CutLayersSource } from './niebla/CutLayersModal';
import { FreeCropModal, type FreeCropSource } from './niebla/FreeCropModal';

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const modN = (a: number, n: number) => ((a % n) + n) % n;
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5);

const GRID_DEF: GridConfig = {
  on: false,
  size: 70,
  ox: 0,
  oy: 0,
  snap: true,
  color: '#ffffff',
  lw: 0.5,
  alpha: 0.9,
  halo: false,
};

const CHAR_CATS = ['pnj', 'personaje', 'jugador', 'pj', 'heroe', 'héroe'];
const VID_EXT = /\.(mp4|m4v|webm|mov|ogv|mkv)$/i;
const IMG_EXT = /\.(png|jpe?g|webp|gif|bmp|avif|svg|ico|tiff?|jfif|heic|heif)$/i;
const PP_MAX_FRAMES = 2400;

interface AnimState {
  el: HTMLVideoElement | HTMLImageElement | HTMLCanvasElement;
  url: string;
  video: boolean;
  kind: MapKind;
  crop: CropRect;
  maskBmp: ImageBitmap | null;
  mc: HTMLCanvasElement;
  g: CanvasRenderingContext2D;
  rot: number;
  paused: boolean;
  lastT: number;
  lastP: number;
  lastS: number;
  force: boolean;
  dec: ImageDecoder | null;
  fg: CanvasRenderingContext2D | null;
  n: number;
  fi: number;
  nextAt: number;
  busy: boolean;
  pp: boolean;
  ppBusy: boolean;
  ppPos: number;
  ppDir: number;
  ppLast: number;
  buf: Blob[] | null;
  fps: number;
  cache: Map<number, ImageBitmap>;
  loading: Set<number>;
  shownIdx: number;
  cur: ImageBitmap | null;
  curIdx?: number;
  dir: number;
  speed: number;
}

interface CtxMenuState {
  kind: 'trap' | 'token';
  objId: string;
  title: string;
  rot: number;
  top: boolean;
  state?: TrapState;
  x: number;
  y: number;
}

interface LayerSummary {
  setId: string;
  recs: Array<{ id: string; layer: number; tile?: MapRecord['tile'] }>;
}

interface NieblaWorkspaceProps {
  isTele: boolean;
  active?: boolean;
  deviceMode: DeviceMode;
  openMapRequest: { id: string; seq: number } | null;
  iconsVersion: number;
  onOpenMapsModal: (tab?: 'maps' | 'transfer') => void;
  registerFlush: (fn: () => Promise<void>) => void;
}

export function NieblaWorkspace({
  isTele,
  active = true,
  deviceMode,
  openMapRequest,
  iconsVersion,
  onOpenMapsModal,
  registerFlush,
}: NieblaWorkspaceProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const openFileRef = useRef<HTMLInputElement>(null);

  // React UI mirrors
  const [cfg, setCfg] = useState<NieblaConfig>(() => {
    const def: NieblaConfig = { brush: 70, soft: 50, tool: 'reveal', ptr: true };
    try {
      return { ...def, ...JSON.parse(localStorage.getItem('niebla.cfg') || '{}') };
    } catch {
      return def;
    }
  });
  const [hasMap, setHasMap] = useState(false);
  const [zoomSlider, setZoomSlider] = useState(0);
  const [gridUI, setGridUI] = useState<GridConfig>(GRID_DEF);
  const [gridOpen, setGridOpen] = useState(false);
  const [maxDim, setMaxDim] = useState(1000);
  const [trapsUI, setTrapsUI] = useState<TrapRecord[]>([]);
  const [selTrapId, setSelTrapId] = useState<string | null>(null);
  const [showTrapsUI, setShowTrapsUI] = useState(true);
  const [iconsUI, setIconsUI] = useState<IconRecord[]>([]);
  const [iconThumbsUI, setIconThumbsUI] = useState<Map<string, string>>(new Map());
  const [selIconId, setSelIconId] = useState<string | null>(null);
  const [selTokId, setSelTokId] = useState<string | null>(null);
  const [tokensUI, setTokensUI] = useState<TokenRecord[]>([]);
  const [ghostUI, setGhostUI] = useState(() => !isTele && deviceMode === 'pc');
  const deviceModeRef = useRef(deviceMode);
  deviceModeRef.current = deviceMode;
  const activeRef = useRef(active);
  activeRef.current = active;
  const [followUI, setFollowUI] = useState(true);
  const [teleOkUI, setTeleOkUI] = useState(false);
  const [fsTvUI, setFsTvUI] = useState(false);
  const [mediaUI, setMediaUI] = useState<{
    show: boolean;
    video: boolean;
    paused: boolean;
    pp: boolean;
    ppBusy: boolean;
    ppPct: string;
    speed: number;
    seek: number;
  }>({
    show: false,
    video: false,
    paused: false,
    pp: false,
    ppBusy: false,
    ppPct: '',
    speed: 1,
    seek: 0,
  });
  const [layersUI, setLayersUI] = useState<LayerSummary | null>(null);
  const [activeLayerId, setActiveLayerId] = useState<string | null>(null);
  const [layersReorderMode, setLayersReorderMode] = useState(false);
  const [layerSwapPickId, setLayerSwapPickId] = useState<string | null>(null);

  const [helpOpen, setHelpOpen] = useState(false);
  const [cutOpen, setCutOpen] = useState(false);
  const [freeOpen, setFreeOpen] = useState(false);
  const [mobileToolsOpen, setMobileToolsOpen] = useState(false);
  const [audioOpen, setAudioOpen] = useState(false);
  const [drawerHidden, setDrawerHidden] = useState(false);
  const [audioHidden, setAudioHidden] = useState(false);
  const [gridHidden, setGridHidden] = useState(false);
  const [leftAudioBarOpen, setLeftAudioBarOpen] = useState(true);
  const [pcMenuPanel, setPcMenuPanel] = useState<'brush' | 'map' | 'tv' | null>(null);
  const [effectsUI, setEffectsUI] = useState<MapEffectRecord[]>([]);
  const [selFxId, setSelFxId] = useState<string | null>(null);
  const [armedFxType, setArmedFxType] = useState<string | null>(null);
  const [defaultFxScreen, setDefaultFxScreen] = useState<EffectScreenTarget>('both');
  const [defaultFxAudioId, setDefaultFxAudioId] = useState<string | null>(null);
  const [showFxBounds, setShowFxBounds] = useState(true);
  const [customFxList, setCustomFxList] = useState<CustomEffectDef[]>([]);
  const [fxTypesSnapshot, setFxTypesSnapshot] = useState<Record<string, EffectTypeDef>>({
    ...BUILTIN_TYPES,
  });
  const [fxDrawsSnapshot, setFxDrawsSnapshot] = useState<Record<string, EffectDrawFn>>({
    ...BUILTIN_FX,
  });
  const [ctxMenu, setCtxMenu] = useState<CtxMenuState | null>(null);
  const [dropActive, setDropActive] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [teleAudioBlocked, setTeleAudioBlocked] = useState(false);
  const [teleStatus, setTeleStatus] = useState<{ hasMap: boolean; full: boolean; embedded: boolean }>({
    hasMap: false,
    full: false,
    embedded: typeof window !== 'undefined' && window.parent !== window,
  });

  const pushTvAudioRef = useRef<(payload: TvAudioSyncPayload) => void>(() => {});
  const pushTvAudioMixerRef = useRef<() => void>(() => {});
  const markRemoteEndedRef = useRef<(id: string) => void>(() => {});

  const audioMixer = useAudioMixer(!isTele, teleOkUI, (payload) =>
    pushTvAudioRef.current(payload)
  );
  const refreshAudioTracks = audioMixer.refreshTracks;
  const boltTrackerRef = useRef(new BoltStrikeTracker());
  const masterAudioCfgRef = useRef({
    volume: audioMixer.masterVolume,
    muted: audioMixer.masterMuted,
  });
  masterAudioCfgRef.current.volume = audioMixer.masterVolume;
  masterAudioCfgRef.current.muted = audioMixer.masterMuted;

  useEffect(() => {
    if (isTele) return;
    setBoltThunderVolume(
      teleOkUI || audioMixer.masterMuted ? 0 : audioMixer.masterVolume
    );
  }, [isTele, teleOkUI, audioMixer.masterVolume, audioMixer.masterMuted]);

  // High-frequency engine refs
  const eng = useRef({
    W: 0,
    H: 0,
    dpr: 1,
    bmp: null as CanvasImageSource | null,
    iw: 0,
    ih: 0,
    fc: document.createElement('canvas'),
    fx: null as CanvasRenderingContext2D | null,
    tcv: document.createElement('canvas'),
    fs: 1,
    view: { x: 0, y: 0, s: 1 },
    fitS: 1,
    autoFit: true,
    lastFitMode: 'fit' as 'fit' | 'fill',
    curRec: null as MapRecord | null,
    curBlob: null as Blob | null,
    curKind: 'img' as MapKind,
    curCrop: null as CropRect | null,
    curMask: null as Blob | null,
    mapRot: 0,
    rotating: false,
    hist: [] as HTMLCanvasElement[],
    grid: { ...GRID_DEF },
    traps: [] as TrapRecord[],
    trapBursts: [] as TrapBurstRuntime[],
    burstRaf: 0,
    selId: null as string | null,
    showTraps: true,
    tokens: [] as TokenRecord[],
    selTokId: null as string | null,
    selIconId: null as string | null,
    dragTok: null as { id: string; dx: number; dy: number } | null,
    effects: [] as Array<{
      id: string;
      screen: EffectScreenTarget;
      audioId?: string;
      audioEnabled?: boolean;
      rt: AnimatorLayerRuntime;
    }>,
    selFxId: null as string | null,
    armedFxType: null as string | null,
    defaultFxScreen: 'both' as EffectScreenTarget,
    defaultFxAudioId: null as string | null,
    showFxBounds: true,
    fxRaf: 0,
    fxLastT: 0,
    fxTypes: { ...BUILTIN_TYPES } as Record<string, EffectTypeDef>,
    fxDraws: { ...BUILTIN_FX } as Record<string, EffectDrawFn>,
    customFxDefs: new Map<string, CustomEffectDef>(),
    lastFxKey: '',
    fxLasso: null as Array<[number, number]> | null,
    dragFx: null as {
      id: string;
      mode: 'move' | 'nw' | 'ne' | 'sw' | 'se';
      startX: number;
      startY: number;
      orig: { x: number; y: number; w: number; h: number };
    } | null,
    moving: null as { kind: 'trap' | 'token'; obj: TrapRecord | TokenRecord; ox: number; oy: number; dupe: boolean } | null,
    moveStartT: 0,
    hiT: null as { kind: 'trap' | 'token'; obj: TrapRecord | TokenRecord } | null,
    torch: null as { x: number; y: number; r: number; soft: number } | null,
    torchFollow: false,
    lastTorchKey: '',
    anim: null as AnimState | null,
    animRaf: 0,
    a0dur: 100,
    tvSize: null as { w: number; h: number } | null,
    layerSet: null as LayerSummary | null,
    layerActive: null as string | null,
    switching: false,
    tcur: null as { x: number; y: number } | null,
    lastCurKey: '',
    lastCurT: 0,
    curTimer: 0,
    lastTrapKey: '',
    lastTokKey: '',
    lastViewSent: '',
    lastGridSent: '',
    teleView: null as { fit?: boolean; cx?: number; cy?: number; vw?: number; vh?: number; z?: number } | null,
    teleWin: null as Window | null,
    teleFrame: null as HTMLIFrameElement | null,
    teleOk: false,
    fsTvActive: false,
    ghost: !isTele && deviceMode === 'pc',
    follow: true,
    cfg: { ...cfg },
    mouse: null as { x: number; y: number } | null,
    iconImgs: new Map<string, HTMLImageElement>(),
    iconMeta: new Map<string, IconRecord>(),
    iconThumb: new Map<string, string>(),
    sentIcons: new Set<string>(),
    sentAudios: new Set<string>(),
    trapImgs: {} as Record<string, HTMLImageElement>,
    raf: 0,
    lastTap: null as { t: number; x: number; y: number } | null,
    lastAct: null as { t: number; undo: () => void } | null,
    downInfo: null as { x: number; y: number; t: number } | null,
    ptrs: new Map<number, { x: number; y: number }>(),
    painting: false,
    panning: null as {
      x: number;
      y: number;
      vx: number;
      vy: number;
      click: boolean;
      noPan?: boolean;
      moved?: boolean;
    } | null,
    pinch: null as { cx: number; cy: number; d: number } | null,
    spaceDown: false,
    lastStroke: null as [number, number] | null,
    outStamps: [] as Array<[number, number, number, number, ToolType]>,
    saveT: 0,
    metaT: 0,
    longPressT: 0,
    bc: null as BroadcastChannel | null,
    me: Math.random().toString(36).slice(2),
    mid: 0,
    seen: new Set<string>(),
  });

  const teleAudioRef = useRef<{
    blobs: Map<string, Blob>;
    els: Map<string, HTMLAudioElement>;
    urls: Map<string, string>;
    lastSeq: Map<string, number>;
    lastPayload: {
      masterVolume: number;
      masterMuted: boolean;
      tracks: Array<{ id: string; loop: boolean; volume: number; triggerSeq: number }>;
    } | null;
  }>({
    blobs: new Map(),
    els: new Map(),
    urls: new Map(),
    lastSeq: new Map(),
    lastPayload: null,
  });
  const applyTeleAudioRef = useRef<() => Promise<void>>(async () => {});

  const toastTimerRef = useRef<number>(0);
  const showToast = useCallback((msg: string, ms = 2600) => {
    setToastMsg(msg);
    window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), ms);
  }, []);

  const saveCfg = useCallback((next: NieblaConfig) => {
    eng.current.cfg = next;
    setCfg(next);
    try {
      localStorage.setItem('niebla.cfg', JSON.stringify(next));
    } catch {
      // ignore
    }
  }, []);

  // Channel communication
  const sendMsg = useCallback(
    (m: Record<string, unknown>) => {
      const E = eng.current;
      const role = isTele ? 'tele' : 'dm';
      const payload = { ...m, id: E.me + ++E.mid, from: role };
      if (E.bc) {
        try {
          E.bc.postMessage(payload);
        } catch {
          // ignore
        }
      }
      const targets = isTele
        ? [window.opener, window.parent !== window ? window.parent : null]
        : [E.teleWin, E.teleFrame?.contentWindow || null];
      for (const t of targets) {
        if (t && !t.closed) {
          try {
            t.postMessage(payload, '*');
          } catch {
            // ignore
          }
        }
      }
    },
    [isTele]
  );

  const pushTvAudioSync = useCallback(
    (payload: TvAudioSyncPayload) => {
      const E = eng.current;
      if (isTele || !E.teleOk) return;
      for (const tr of payload.tracks) {
        if (!E.sentAudios.has(tr.id)) {
          E.sentAudios.add(tr.id);
          sendMsg({ t: 'audioblob', aid: tr.id, blob: tr.blob });
        }
      }
      sendMsg({
        t: 'audiostate',
        masterVolume: payload.masterVolume,
        masterMuted: payload.masterMuted,
        tracks: payload.tracks.map((tr) => ({
          id: tr.id,
          loop: tr.loop,
          volume: tr.volume,
          triggerSeq: tr.triggerSeq,
        })),
      });
    },
    [isTele, sendMsg]
  );

  pushTvAudioRef.current = pushTvAudioSync;
  pushTvAudioMixerRef.current = audioMixer.pushTvSync;
  markRemoteEndedRef.current = audioMixer.markRemoteEnded;

  const syncBuiltinCampfireAudio = useCallback(() => {
    const E = eng.current;
    const hasCampfire =
      !!E.bmp &&
      E.effects.some(
        (eff) =>
          eff.rt.visible &&
          eff.audioEnabled !== false &&
          (eff.audioId === BUILTIN_CAMPFIRE_AUDIO_ID ||
            (eff.rt.type === 'campfire' && !eff.audioId)) &&
          (isTele
            ? eff.screen === 'both' || eff.screen === 'tv'
            : eff.screen === 'both' || eff.screen === 'master')
      );
    if (hasCampfire) void preloadCampfireAudio();
    if (isTele) {
      const tp = teleAudioRef.current.lastPayload;
      const shouldPlay = hasCampfire && !tp?.masterMuted;
      const vol = tp?.masterVolume ?? 0.85;
      syncCampfireAudio(shouldPlay, vol, () => setTeleAudioBlocked(true));
    } else {
      const shouldPlay =
        hasCampfire && !E.teleOk && !masterAudioCfgRef.current.muted;
      syncCampfireAudio(shouldPlay, masterAudioCfgRef.current.volume);
    }
  }, [isTele]);

  const setAnchoredAudioIds = audioMixer.setAnchoredIds;
  useEffect(() => {
    if (isTele) return;
    const activeIds = effectsUI
      .filter(
        (ef) =>
          ef.visible &&
          ef.audioId &&
          ef.audioId !== BUILTIN_BOLT_AUDIO_ID &&
          ef.audioId !== BUILTIN_CAMPFIRE_AUDIO_ID &&
          ef.audioEnabled !== false
      )
      .map((ef) => ef.audioId!);
    setAnchoredAudioIds(activeIds);
    const hasBoltSound = effectsUI.some(
      (ef) =>
        ef.visible &&
        ef.type === 'bolt' &&
        ef.audioEnabled !== false &&
        (!ef.audioId || ef.audioId === BUILTIN_BOLT_AUDIO_ID)
    );
    if (hasBoltSound) void preloadBoltThunder();
    else stopAllBoltThunder();
    syncBuiltinCampfireAudio();
  }, [
    isTele,
    teleOkUI,
    audioMixer.masterVolume,
    audioMixer.masterMuted,
    effectsUI,
    audioMixer.tracks,
    setAnchoredAudioIds,
    syncBuiltinCampfireAudio,
  ]);

  // Utility helpers on Engine
  const tokTop = useCallback((tk: TokenRecord) => {
    if (tk.top !== undefined) return !!tk.top;
    const m = eng.current.iconMeta.get(tk.iconId);
    return !!m && CHAR_CATS.includes(m.cat);
  }, []);

  const trapSize = useCallback(() => {
    const E = eng.current;
    return E.grid.on ? clamp(E.grid.size * E.view.s * 0.8, 22, 72) : 30;
  }, []);

  const contrastOf = (hex: string) => {
    const m = /^#?([0-9a-f]{6})$/i.exec(hex || '');
    if (!m) return '#000000';
    const n = parseInt(m[1], 16);
    const r = (n >> 16) & 255;
    const g = (n >> 8) & 255;
    const b = n & 255;
    return 0.299 * r + 0.587 * g + 0.114 * b > 150 ? '#000000' : '#ffffff';
  };

  // Sync pushes to TV
  const sendFog = useCallback(() => {
    const E = eng.current;
    if (!E.teleOk || !E.bmp) return;
    E.fc.toBlob((b) => {
      if (b) sendMsg({ t: 'fog', blob: b });
    }, 'image/png');
  }, [sendMsg]);

  const pushView = useCallback(() => {
    const E = eng.current;
    if (!E.bmp) return;
    let m: Record<string, unknown>;
    if (!E.follow) {
      m = { t: 'view', fit: true };
    } else {
      const fitS =
        E.W > 0 && E.H > 0 && E.iw > 0 && E.ih > 0
          ? Math.min(E.W / E.iw, E.H / E.ih)
          : E.fitS || 1;
      const z = fitS > 0 && E.view.s > 0 ? E.view.s / fitS : 1;
      const cx = E.view.s > 0 ? (E.W / 2 - E.view.x) / E.view.s : E.iw / 2;
      const cy = E.view.s > 0 ? (E.H / 2 - E.view.y) / E.view.s : E.ih / 2;
      m = {
        t: 'view',
        cx: Math.round(cx * 10) / 10,
        cy: Math.round(cy * 10) / 10,
        z: Math.round(z * 10000) / 10000,
      };
    }
    const k = JSON.stringify(m);
    if (k !== E.lastViewSent) {
      E.lastViewSent = k;
      sendMsg(m);
    }
  }, [sendMsg]);

  const pushGrid = useCallback(() => {
    const E = eng.current;
    const g = {
      on: E.grid.on,
      size: E.grid.size,
      ox: E.grid.ox,
      oy: E.grid.oy,
      color: E.grid.color,
      lw: E.grid.lw,
      alpha: E.grid.alpha,
      halo: E.grid.halo,
    };
    const k = JSON.stringify(g);
    if (k !== E.lastGridSent) {
      E.lastGridSent = k;
      sendMsg({ t: 'grid', grid: g });
    }
  }, [sendMsg]);

  const pushTokens = useCallback(() => {
    const E = eng.current;
    const vis = E.tokens.filter((t) => !t.hidden && E.iconMeta.has(t.iconId));
    const mvOf = (t: TokenRecord) =>
      (E.moving && E.moving.obj === t) || (E.dragTok && E.dragTok.id === t.id) ? 1 : 0;
    const k = JSON.stringify(
      vis.map((t) => [
        t.id,
        t.iconId,
        Math.round(t.x * 10),
        Math.round(t.y * 10),
        Math.round(t.size),
        t.rot || 0,
        tokTop(t) ? 1 : 0,
        mvOf(t),
      ])
    );
    if (k === E.lastTokKey) return;
    E.lastTokKey = k;
    for (const t of vis) {
      if (!E.sentIcons.has(t.iconId)) {
        E.sentIcons.add(t.iconId);
        const meta = E.iconMeta.get(t.iconId);
        if (meta) sendMsg({ t: 'iconblob', iid: t.iconId, blob: meta.blob });
      }
    }
    sendMsg({
      t: 'tokens',
      list: vis.map((t) => ({
        iconId: t.iconId,
        x: t.x,
        y: t.y,
        size: t.size,
        rot: t.rot || 0,
        top: tokTop(t),
        mv: !!mvOf(t),
      })),
    });
  }, [sendMsg, tokTop]);

  const pushTraps = useCallback(() => {
    const E = eng.current;
    const vis = E.traps.filter((t) => t.state === 'sprung');
    const k = JSON.stringify(
      vis.map((t) => [
        t.id,
        t.preset,
        Math.round(t.x * 10),
        Math.round(t.y * 10),
        t.scale || 1,
        t.rot || 0,
      ])
    );
    if (k === E.lastTrapKey) return;
    E.lastTrapKey = k;
    sendMsg({
      t: 'traps',
      list: vis.map((t) => ({
        id: t.id,
        preset: t.preset,
        x: t.x,
        y: t.y,
        scale: t.scale || 1,
        rot: t.rot || 0,
        state: 'sprung',
      })),
    });
  }, [sendMsg]);

  const pushTorch = useCallback(() => {
    const E = eng.current;
    const m =
      E.torchFollow && E.torch
        ? [
            Math.round(E.torch.x),
            Math.round(E.torch.y),
            Math.round(E.torch.r * 10) / 10,
            E.torch.soft,
          ]
        : null;
    const k = m ? m.join(',') : 'x';
    if (k !== E.lastTorchKey) {
      E.lastTorchKey = k;
      sendMsg({ t: 'torch', p: m });
    }
  }, [sendMsg]);

  const serializeEffectsList = useCallback((): MapEffectRecord[] => {
    const E = eng.current;
    return E.effects.map((eff) => ({
      id: eff.id,
      screen: eff.screen,
      audioId: eff.audioId,
      audioEnabled: eff.audioEnabled,
      ...serializeLayer(eff.rt),
    }));
  }, []);

  const pushEffects = useCallback(() => {
    const E = eng.current;
    if (!E.teleOk || !E.bmp) return;
    const baseList = serializeEffectsList().map((eff) => ({
      ...eff,
      rtClock: undefined,
    }));
    const k = JSON.stringify(baseList);
    if (k === E.lastFxKey) return;
    E.lastFxKey = k;
    const listWithClock = baseList.map((eff, idx) => ({
      ...eff,
      rtClock: E.effects[idx]?.rt.clock,
    }));
    const custom: CustomEffectDef[] = [];
    for (const eff of E.effects) {
      const def = E.customFxDefs.get(eff.rt.type);
      if (def) custom.push(def);
    }
    sendMsg({ t: 'fx', list: listWithClock, custom });
  }, [sendMsg, serializeEffectsList]);

  // Draw function
  const drawRef = useRef<() => void>(() => {});

  const stopFxLoop = useCallback(() => {
    const E = eng.current;
    if (E.fxRaf) cancelAnimationFrame(E.fxRaf);
    E.fxRaf = 0;
    boltTrackerRef.current.clear();
    stopAllBoltThunder();
    stopCampfireAudio();
  }, []);

  const stopBurstLoop = useCallback(() => {
    const E = eng.current;
    if (E.burstRaf) cancelAnimationFrame(E.burstRaf);
    E.burstRaf = 0;
    E.trapBursts = [];
    stopAllTrapAudio();
  }, []);

  const ensureBurstLoop = useCallback(() => {
    const E = eng.current;
    if (!E.bmp || E.trapBursts.length === 0) {
      if (E.burstRaf) {
        cancelAnimationFrame(E.burstRaf);
        E.burstRaf = 0;
      }
      return;
    }
    if (E.burstRaf) return;
    const tick = () => {
      const cur = eng.current;
      const now = performance.now();
      cur.trapBursts = cur.trapBursts.filter((b) => now - b.startedAt < b.durationMs);
      drawRef.current();
      if (cur.trapBursts.length > 0 && cur.bmp) {
        cur.burstRaf = requestAnimationFrame(tick);
      } else {
        cur.burstRaf = 0;
      }
    };
    E.burstRaf = requestAnimationFrame(tick);
  }, []);

  const spawnLocalTrapBurst = useCallback(
    (payload: TrapBurstPayload) => {
      const E = eng.current;
      if (!E.bmp) return;
      const burst = createTrapBurst(payload);
      E.trapBursts.push(burst);
      if (hasTrapBurstSound(burst.kind)) {
        const telePayload = teleAudioRef.current.lastPayload;
        const shouldPlay = isTele
          ? !telePayload?.masterMuted
          : !E.teleOk && !masterAudioCfgRef.current.muted;
        if (shouldPlay) {
          const vol = isTele
            ? (telePayload?.masterVolume ?? 0.85)
            : masterAudioCfgRef.current.volume;
          playTrapBurstSound(burst.kind, {
            volume: vol,
            onBlocked: isTele ? () => setTeleAudioBlocked(true) : undefined,
          });
        }
      }
      ensureBurstLoop();
      drawRef.current();
    },
    [ensureBurstLoop, isTele]
  );

  const triggerTrapBurst = useCallback(
    (trap: TrapRecord) => {
      const payload = trapToBurstPayload(trap);
      spawnLocalTrapBurst(payload);
      if (!isTele && eng.current.teleOk) {
        sendMsg({ t: 'trapburst', trap: payload });
      }
    },
    [isTele, sendMsg, spawnLocalTrapBurst]
  );

  const ensureFxLoop = useCallback(() => {
    const E = eng.current;
    const hasVisibleForScreen =
      !!E.bmp &&
      E.effects.some(
        (eff) =>
          eff.rt.visible &&
          (isTele
            ? eff.screen === 'both' || eff.screen === 'tv'
            : eff.screen === 'both' || eff.screen === 'master')
      );
    if (!hasVisibleForScreen) {
      if (E.fxRaf) {
        cancelAnimationFrame(E.fxRaf);
        E.fxRaf = 0;
      }
      boltTrackerRef.current.clear();
      return;
    }
    if (
      E.effects.some(
        (eff) =>
          eff.rt.visible &&
          eff.rt.type === 'bolt' &&
          eff.audioEnabled !== false &&
          (!eff.audioId || eff.audioId === BUILTIN_BOLT_AUDIO_ID) &&
          (isTele
            ? eff.screen === 'both' || eff.screen === 'tv'
            : eff.screen === 'both' || eff.screen === 'master')
      )
    ) {
      void preloadBoltThunder();
    }
    if (E.fxRaf) return;
    E.fxLastT = performance.now();
    const tick = (now: number) => {
      const cur = eng.current;
      const dt = Math.min(0.05, Math.max(0.001, (now - cur.fxLastT) / 1000));
      cur.fxLastT = now;
      const active =
        !!cur.bmp &&
        cur.effects.some(
          (eff) =>
            eff.rt.visible &&
            (isTele
              ? eff.screen === 'both' || eff.screen === 'tv'
              : eff.screen === 'both' || eff.screen === 'master')
        );
      if (!active) {
        cur.fxRaf = 0;
        boltTrackerRef.current.clear();
        return;
      }
      const activeBoltIds = new Set<string>();
      const telePayload = teleAudioRef.current.lastPayload;
      const shouldEmitThunder = isTele
        ? !telePayload?.masterMuted
        : !cur.teleOk && !masterAudioCfgRef.current.muted;
      const thunderVol = isTele
        ? (telePayload?.masterVolume ?? 0.85)
        : masterAudioCfgRef.current.volume;

      for (const eff of cur.effects) {
        if (!eff.rt.visible) continue;
        const vis = isTele
          ? eff.screen === 'both' || eff.screen === 'tv'
          : eff.screen === 'both' || eff.screen === 'master';
        if (!vis) continue;
        eff.rt.clock += dt * eff.rt.p.speed;

        if (
          eff.rt.type === 'bolt' &&
          eff.audioEnabled !== false &&
          (!eff.audioId || eff.audioId === BUILTIN_BOLT_AUDIO_ID)
        ) {
          activeBoltIds.add(eff.id);
          boltTrackerRef.current.check(eff.id, eff.rt, () => {
            if (!shouldEmitThunder) return;
            playBoltThunder({
              volume: thunderVol,
              onBlocked: isTele ? () => setTeleAudioBlocked(true) : undefined,
            });
          });
        }
      }
      boltTrackerRef.current.prune(activeBoltIds);
      drawRef.current();
      cur.fxRaf = requestAnimationFrame(tick);
    };
    E.fxRaf = requestAnimationFrame(tick);
  }, [isTele]);

  const registerCustomFxDef = useCallback(
    (def: CustomEffectDef) => {
      const E = eng.current;
      E.customFxDefs.set(def.id, def);
      E.fxTypes[def.id] = defToEffectType(def);
      E.fxDraws[def.id] = compileCustomFx(def);
      if (!isTele) {
        setCustomFxList(Array.from(E.customFxDefs.values()));
        setFxTypesSnapshot({ ...E.fxTypes });
        setFxDrawsSnapshot({ ...E.fxDraws });
      }
    },
    [isTele]
  );

  const syncEffectsUI = useCallback(() => {
    setEffectsUI(serializeEffectsList());
    ensureFxLoop();
    syncBuiltinCampfireAudio();
  }, [ensureFxLoop, serializeEffectsList, syncBuiltinCampfireAudio]);
  const pushCursor = useCallback(() => {
    const E = eng.current;
    let m: [number, number] | null = null;
    if (E.cfg.ptr && E.mouse && E.bmp) {
      m = [
        Math.round((E.mouse.x - E.view.x) / E.view.s),
        Math.round((E.mouse.y - E.view.y) / E.view.s),
      ];
    }
    const k = m ? m.join(',') : 'x';
    if (k === E.lastCurKey) return;
    const now = performance.now();
    if (m && now - E.lastCurT < 25) {
      if (!E.curTimer) {
        E.curTimer = window.setTimeout(() => {
          E.curTimer = 0;
          drawRef.current();
        }, 30);
      }
      return;
    }
    E.lastCurKey = k;
    E.lastCurT = now;
    sendMsg({ t: 'cur', p: m });
  }, [sendMsg]);

  const renderCanvas = useCallback(() => {
    const E = eng.current;
    E.raf = 0;
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, cv.width, cv.height);
    if (!E.bmp) return;

    ctx.setTransform(E.dpr, 0, 0, E.dpr, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    const w = E.iw * E.view.s;
    const h = E.ih * E.view.s;
    ctx.drawImage(E.bmp, E.view.x, E.view.y, w, h);

    const drawTokens = (above: boolean) => {
      for (const tk of E.tokens) {
        if (isTele && tk.hidden) continue;
        if ((isTele ? !!tk.top : tokTop(tk)) !== above) continue;
        const im = E.iconImgs.get(tk.iconId);
        if (!im) continue;
        const X = E.view.x + tk.x * E.view.s;
        const Y = E.view.y + tk.y * E.view.s;
        const S = tk.size * E.view.s;
        if (X < -S || Y < -S || X > E.W + S || Y > E.H + S) continue;
        const nw = im.naturalWidth || 1;
        const nh = im.naturalHeight || 1;
        const k = Math.min(S / nw, S / nh);
        ctx.globalAlpha = !isTele && tk.hidden ? 0.6 : 1;
        if (tk.rot) {
          ctx.save();
          ctx.translate(X, Y);
          ctx.rotate((tk.rot * Math.PI) / 180);
          ctx.drawImage(im, (-nw * k) / 2, (-nh * k) / 2, nw * k, nh * k);
          ctx.restore();
        } else {
          ctx.drawImage(im, X - (nw * k) / 2, Y - (nh * k) / 2, nw * k, nh * k);
        }
        ctx.globalAlpha = 1;
        if (isTele && tk.mv) {
          ctx.beginPath();
          ctx.arc(X, Y, Math.max(S * 0.62, 14), 0, 7);
          ctx.lineWidth = 4;
          ctx.strokeStyle = 'rgba(242,184,75,.95)';
          ctx.setLineDash([9, 6]);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      }
    };

    drawTokens(false);

    // Draw Animated Effects (rendered above map & grid, beneath Fog of War)
    if (E.effects.length > 0 && E.bmp) {
      const U = Math.max(E.iw, E.ih) / 512;
      ctx.save();
      ctx.beginPath();
      ctx.rect(E.view.x, E.view.y, w, h);
      ctx.clip();
      for (const eff of E.effects) {
        if (!eff.rt.visible) continue;
        const scr = eff.screen || 'both';
        if (isTele && scr === 'master') continue;
        if (!isTele && scr === 'tv') continue;
        renderAnimatorLayer(
          ctx,
          eff.rt,
          U,
          E.view.s,
          E.view.x,
          E.view.y,
          E.fxDraws[eff.rt.type],
          E.bmp
        );
      }
      ctx.restore();
    }

    if (!isTele && E.torchFollow && E.torch) {
      E.torch.r = E.cfg.brush / E.view.s;
      E.torch.soft = E.cfg.soft;
    }
    ctx.globalAlpha = !isTele && E.ghost ? 0.42 : 1;
    if (E.torch) {
      const X = E.view.x + E.torch.x * E.view.s;
      const Y = E.view.y + E.torch.y * E.view.s;
      const R = Math.max(2, E.torch.r * E.view.s);
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, E.W, E.H);
      ctx.arc(X, Y, R, 0, 7);
      ctx.clip('evenodd');
      ctx.drawImage(E.fc, E.view.x, E.view.y, w, h);
      ctx.restore();

      const d = Math.max(2, Math.ceil(R * 2 * E.dpr));
      E.tcv.width = d;
      E.tcv.height = d;
      const tg = E.tcv.getContext('2d')!;
      const k = E.fs / E.view.s;
      tg.drawImage(
        E.fc,
        (X - R - E.view.x) * k,
        (Y - R - E.view.y) * k,
        2 * R * k,
        2 * R * k,
        0,
        0,
        d,
        d
      );
      const c = d / 2;
      const g = tg.createRadialGradient(
        c,
        c,
        c * (1 - Math.max(E.torch.soft / 100, 0.03)),
        c,
        c,
        c
      );
      g.addColorStop(0, 'rgba(0,0,0,1)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      tg.globalCompositeOperation = 'destination-out';
      tg.fillStyle = g;
      tg.fillRect(0, 0, d, d);
      ctx.drawImage(E.tcv, X - R, Y - R, 2 * R, 2 * R);
    } else {
      ctx.drawImage(E.fc, E.view.x, E.view.y, w, h);
    }
    ctx.globalAlpha = 1;

    // Draw Grid ALWAYS above Fog of War on both Master and TV screens
    if (E.grid.on) {
      const cs = E.grid.size * E.view.s;
      if (cs >= 6) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(E.view.x, E.view.y, w, h);
        ctx.clip();
        ctx.beginPath();
        for (let x = E.grid.ox; x <= E.iw; x += E.grid.size) {
          const X = Math.round(E.view.x + x * E.view.s) + 0.5;
          ctx.moveTo(X, E.view.y);
          ctx.lineTo(X, E.view.y + h);
        }
        for (let y = E.grid.oy; y <= E.ih; y += E.grid.size) {
          const Y = Math.round(E.view.y + y * E.view.s) + 0.5;
          ctx.moveTo(E.view.x, Y);
          ctx.lineTo(E.view.x + w, Y);
        }
        const lw = clamp(Number(E.grid.lw) || 0.5, 0.5, 10);
        const al = clamp(E.grid.alpha == null ? 0.9 : E.grid.alpha, 0.1, 1);
        if (E.grid.halo) {
          ctx.globalAlpha = Math.min(1, al * 0.75);
          ctx.lineWidth = lw + 2;
          ctx.strokeStyle = contrastOf(E.grid.color);
          ctx.stroke();
        }
        ctx.globalAlpha = al;
        ctx.lineWidth = lw;
        ctx.strokeStyle = E.grid.color || '#ffffff';
        ctx.stroke();
        ctx.restore();
      }
    }

    drawTokens(true);

    if (!isTele && E.teleOk) {
      pushView();
      pushGrid();
      pushTokens();
      pushTraps();
      pushEffects();
      pushCursor();
      pushTorch();
    }

    // Draw Traps
    if (E.showTraps && E.traps.length) {
      const base = trapSize();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const t of E.traps) {
        const sz = base * (t.scale || 1);
        const r = sz / 2;
        const X = E.view.x + t.x * E.view.s;
        const Y = E.view.y + t.y * E.view.s;
        if (X < -80 - sz || Y < -80 - sz || X > E.W + 80 + sz || Y > E.H + 80 + sz) continue;
        const c = trapColor(t.state);
        const sel = t.id === E.selId;
        if (E.grid.on) {
          const cs = E.grid.size * E.view.s;
          ctx.fillStyle = c + '55';
          ctx.fillRect(X - cs / 2, Y - cs / 2, cs, cs);
          ctx.lineWidth = sel ? 4 : 2;
          ctx.strokeStyle = sel ? '#fff' : c;
          ctx.strokeRect(X - cs / 2 + 1, Y - cs / 2 + 1, cs - 2, cs - 2);
        }
        const im = E.trapImgs[t.preset];
        const rad = ((t.rot || 0) * Math.PI) / 180;
        if (im && im.complete && im.naturalWidth) {
          const R = sz * 0.64;
          ctx.beginPath();
          ctx.arc(X, Y, R, 0, 7);
          ctx.fillStyle = 'rgba(20,22,28,.9)';
          ctx.fill();
          ctx.lineWidth = sel ? 5 : 4;
          ctx.strokeStyle = sel ? '#fff' : c;
          ctx.stroke();
          ctx.globalAlpha = t.state === 'sprung' ? 0.5 : 1;
          ctx.save();
          ctx.translate(X, Y);
          ctx.rotate(rad);
          ctx.drawImage(im, -sz * 0.5, -sz * 0.5, sz, sz);
          ctx.restore();
          ctx.globalAlpha = 1;
          if (t.state !== 'armed') {
            const bx = X + R * 0.78;
            const by = Y - R * 0.78;
            const br = Math.max(7, R * 0.32);
            ctx.beginPath();
            ctx.arc(bx, by, br, 0, 7);
            ctx.fillStyle = c;
            ctx.fill();
            ctx.lineWidth = 2;
            ctx.strokeStyle = '#050507';
            ctx.stroke();
            ctx.fillStyle = '#050507';
            ctx.font = `700 ${Math.round(br * 1.5)}px system-ui,sans-serif`;
            ctx.fillText(t.state === 'disarmed' ? '✓' : '×', bx, by + 1);
          }
        } else {
          ctx.save();
          ctx.translate(X, Y);
          ctx.rotate(rad);
          ctx.beginPath();
          ctx.moveTo(0, -r);
          ctx.lineTo(r * 0.95, r * 0.8);
          ctx.lineTo(-r * 0.95, r * 0.8);
          ctx.closePath();
          ctx.fillStyle = c;
          ctx.fill();
          ctx.lineWidth = sel ? 4 : 2.5;
          ctx.strokeStyle = sel ? '#fff' : '#050507';
          ctx.stroke();
          ctx.fillStyle = '#050507';
          ctx.font = `700 ${Math.round(r * 1.05)}px system-ui,sans-serif`;
          ctx.fillText(t.state === 'sprung' ? '×' : '!', 0, r * 0.22);
          ctx.restore();
        }
      }
    }

    // Draw ephemeral one-shot fullscreen Trap Activation Bursts (auto-removes when finished)
    if (E.trapBursts.length > 0 && E.bmp) {
      E.trapBursts = renderTrapBursts(
        ctx,
        E.trapBursts,
        performance.now(),
        E.view,
        E.W,
        E.H
      );
    }

    if (!isTele) {
      // Token selection & labels overlay
      for (const tk of E.tokens) {
        const isSel = tk.id === E.selTokId;
        if (!(isSel || tk.hidden || tk.label)) continue;
        const X = E.view.x + tk.x * E.view.s;
        const Y = E.view.y + tk.y * E.view.s;
        const S = Math.max(tk.size * E.view.s, 18);
        if (X < -S || Y < -S || X > E.W + S || Y > E.H + S) continue;
        if (tk.hidden) {
          ctx.setLineDash([6, 5]);
          ctx.lineWidth = 2;
          ctx.strokeStyle = '#b9a7ff';
          ctx.strokeRect(X - S / 2, Y - S / 2, S, S);
          ctx.setLineDash([]);
        }
        if (isSel) {
          ctx.lineWidth = 3;
          ctx.strokeStyle = '#f2b84b';
          ctx.strokeRect(X - S / 2, Y - S / 2, S, S);
        }
        ctx.textAlign = 'center';
        ctx.textBaseline = 'alphabetic';
        ctx.font = '600 14px system-ui,sans-serif';
        ctx.lineJoin = 'round';
        if (tk.label && S >= 24) {
          ctx.lineWidth = 4;
          ctx.strokeStyle = 'rgba(0,0,0,.85)';
          ctx.strokeText(tk.label, X, Y + S / 2 + 16);
          ctx.fillStyle = '#ece5d3';
          ctx.fillText(tk.label, X, Y + S / 2 + 16);
        }
        if (tk.hidden) {
          ctx.font = '600 12px system-ui,sans-serif';
          ctx.lineWidth = 3;
          ctx.strokeStyle = 'rgba(0,0,0,.85)';
          ctx.strokeText('solo Máster', X, Y - S / 2 - 5);
          ctx.fillStyle = '#b9a7ff';
          ctx.fillText('solo Máster', X, Y - S / 2 - 5);
        }
      }

      // Context highlight
      if (E.hiT) {
        const o = E.hiT.obj;
        const X = E.view.x + o.x * E.view.s;
        const Y = E.view.y + o.y * E.view.s;
        const S =
          E.hiT.kind === 'token'
            ? Math.max((o as TokenRecord).size * E.view.s, 24)
            : Math.max(trapSize() * ((o as TrapRecord).scale || 1) * 1.45, 32);
        ctx.save();
        ctx.setLineDash([7, 5]);
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#f2b84b';
        ctx.strokeRect(X - S / 2, Y - S / 2, S, S);
        ctx.restore();
      }

      // Effect zone overlays when Effects tool active
      if (E.cfg.tool === 'effects' && E.showFxBounds && E.effects.length > 0) {
        for (const eff of E.effects) {
          const sx = E.view.x + eff.rt.x * E.view.s;
          const sy = E.view.y + eff.rt.y * E.view.s;
          const sw = eff.rt.w * E.view.s;
          const sh = eff.rt.h * E.view.s;
          const isSel = eff.id === E.selFxId;
          const scr = eff.screen || 'both';
          const col =
            isSel
              ? '#f2b84b'
              : scr === 'master'
                ? '#f2b84b'
                : scr === 'tv'
                  ? '#8f9dff'
                  : '#3fb97a';
          ctx.save();
          ctx.lineWidth = isSel ? 2.5 : 1.5;
          ctx.strokeStyle = eff.rt.visible ? col : 'rgba(156,151,139,0.55)';
          if (eff.rt.path?.strokes?.length) {
            const P = eff.rt.path;
            const pxScale = sw / Math.max(1, P.w0);
            const pyScale = sh / Math.max(1, P.h0);
            if (!isSel) ctx.setLineDash([6, 4]);
            for (const st of P.strokes) {
              if (!st.pts.length) continue;
              ctx.beginPath();
              st.pts.forEach(([px0, py0], idx) => {
                const vx = sx + px0 * pxScale;
                const vy = sy + py0 * pyScale;
                if (idx === 0) ctx.moveTo(vx, vy);
                else ctx.lineTo(vx, vy);
              });
              if (st.closed && st.pts.length > 2) ctx.closePath();
              ctx.stroke();
            }
            if (isSel) {
              ctx.setLineDash([4, 4]);
              ctx.lineWidth = 1;
              ctx.strokeStyle = 'rgba(242,184,75,0.45)';
              ctx.strokeRect(sx, sy, sw, sh);
            }
            ctx.setLineDash([]);
          } else {
            if (!isSel) ctx.setLineDash([6, 4]);
            if (eff.rt.shape === 'rect') {
              ctx.strokeRect(sx, sy, sw, sh);
            } else {
              ctx.beginPath();
              ctx.ellipse(sx + sw / 2, sy + sh / 2, Math.max(2, sw / 2), Math.max(2, sh / 2), 0, 0, Math.PI * 2);
              ctx.stroke();
            }
            ctx.setLineDash([]);
          }
          if (isSel) {
            ctx.font = '600 11px Plus Jakarta Sans,system-ui,sans-serif';
            const tw = ctx.measureText(eff.rt.name).width + 12;
            const ty = sy > 22 ? sy - 20 : sy + 4;
            ctx.fillStyle = 'rgba(10,11,14,.84)';
            ctx.fillRect(sx, ty, tw, 17);
            ctx.fillStyle = '#f2b84b';
            ctx.textAlign = 'left';
            ctx.textBaseline = 'middle';
            ctx.fillText(eff.rt.name, sx + 6, ty + 9);

            const handles: Array<[number, number]> = [
              [sx, sy],
              [sx + sw, sy],
              [sx, sy + sh],
              [sx + sw, sy + sh],
            ];
            for (const [hx, hy] of handles) {
              ctx.fillStyle = '#f2b84b';
              ctx.strokeStyle = '#111';
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.rect(hx - 6, hy - 6, 12, 12);
              ctx.fill();
              ctx.stroke();
            }
          }
          ctx.restore();
        }
      }

      // Active freehand effect stroke preview (single open line — user closes/crosses it)
      if (E.fxLasso && E.fxLasso.length > 0) {
        ctx.save();
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        if (E.fxLasso.length === 1) {
          const vx = E.view.x + E.fxLasso[0][0] * E.view.s;
          const vy = E.view.y + E.fxLasso[0][1] * E.view.s;
          ctx.beginPath();
          ctx.arc(vx, vy, 4, 0, Math.PI * 2);
          ctx.fillStyle = '#f2b84b';
          ctx.fill();
          ctx.lineWidth = 2;
          ctx.strokeStyle = 'rgba(0, 0, 0, 0.85)';
          ctx.stroke();
        } else {
          ctx.beginPath();
          E.fxLasso.forEach(([lx, ly], idx) => {
            const vx = E.view.x + lx * E.view.s;
            const vy = E.view.y + ly * E.view.s;
            if (idx === 0) ctx.moveTo(vx, vy);
            else ctx.lineTo(vx, vy);
          });
          ctx.lineWidth = 4;
          ctx.strokeStyle = 'rgba(0, 0, 0, 0.8)';
          ctx.stroke();
          ctx.lineWidth = 2;
          ctx.strokeStyle = '#f2b84b';
          ctx.stroke();
        }
        ctx.restore();
      }

      // Brush preview ring
      if (
        E.mouse &&
        E.cfg.tool !== 'pan' &&
        E.cfg.tool !== 'traps' &&
        E.cfg.tool !== 'icons' &&
        E.cfg.tool !== 'effects'
      ) {
        const r = E.cfg.brush;
        const inner = r * (1 - Math.max(E.cfg.soft / 100, 0.03));
        ctx.lineWidth = 4;
        ctx.strokeStyle = 'rgba(0,0,0,.7)';
        ctx.beginPath();
        ctx.arc(E.mouse.x, E.mouse.y, r, 0, 7);
        ctx.stroke();
        ctx.lineWidth = 2;
        ctx.strokeStyle =
          E.cfg.tool === 'reveal' || E.cfg.tool === 'torch' ? '#f2b84b' : '#ece5d3';
        ctx.beginPath();
        ctx.arc(E.mouse.x, E.mouse.y, r, 0, 7);
        ctx.stroke();
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 6]);
        ctx.beginPath();
        ctx.arc(E.mouse.x, E.mouse.y, inner, 0, 7);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    } else if (E.tcur) {
      // Draw TV remote pointer
      const X = E.view.x + E.tcur.x * E.view.s;
      const Y = E.view.y + E.tcur.y * E.view.s;
      if (X >= -30 && Y >= -30 && X <= E.W + 30 && Y <= E.H + 30) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(X, Y, 18, 0, 7);
        ctx.fillStyle = 'rgba(242,184,75,.22)';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = 'rgba(242,184,75,.95)';
        ctx.stroke();
        ctx.translate(X, Y);
        ctx.scale(1.35, 1.35);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, 22);
        ctx.lineTo(5.5, 17);
        ctx.lineTo(9.5, 26);
        ctx.lineTo(13, 24.5);
        ctx.lineTo(9, 15.5);
        ctx.lineTo(16, 15.5);
        ctx.closePath();
        ctx.fillStyle = '#fff';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.lineJoin = 'round';
        ctx.strokeStyle = '#111';
        ctx.stroke();
        ctx.restore();
      }
    }
  }, [isTele, pushCursor, pushEffects, pushGrid, pushTokens, pushTorch, pushTraps, pushView, tokTop, trapSize]);

  const draw = useCallback(() => {
    const E = eng.current;
    if (!E.raf) {
      E.raf = requestAnimationFrame(renderCanvas);
    }
  }, [renderCanvas]);
  drawRef.current = draw;

  // Save helpers
  const saveFogSoon = useCallback(() => {
    const E = eng.current;
    window.clearTimeout(E.saveT);
    E.saveT = window.setTimeout(() => {
      if (!E.curRec) return;
      const targetRec = E.curRec;
      E.fc.toBlob((b) => {
        targetRec.fog = b;
        targetRec.updated = Date.now();
        dbPutMap(targetRec).catch(() => {});
      }, 'image/png');
    }, 500);
  }, []);

  const saveMeta = useCallback(() => {
    const E = eng.current;
    window.clearTimeout(E.metaT);
    E.metaT = window.setTimeout(() => {
      if (!E.curRec) return;
      const targetRec = E.curRec;
      targetRec.grid = { ...E.grid };
      targetRec.traps = [...E.traps];
      targetRec.tokens = [...E.tokens];
      targetRec.effects = serializeEffectsList();
      targetRec.updated = Date.now();
      dbPutMap(targetRec).catch(() => {});
    }, 400);
  }, [serializeEffectsList]);

  const flushCurrent = useCallback((): Promise<void> => {
    return new Promise((res) => {
      const E = eng.current;
      if (!E.curRec || !E.bmp) return res();
      const targetRec = E.curRec;
      E.fc.toBlob((b) => {
        targetRec.fog = b;
        targetRec.grid = { ...E.grid };
        targetRec.traps = [...E.traps];
        targetRec.tokens = [...E.tokens];
        targetRec.effects = serializeEffectsList();
        targetRec.rot = E.mapRot;
        targetRec.updated = Date.now();
        dbPutMap(targetRec).then(() => res(), () => res());
      }, 'image/png');
    });
  }, [serializeEffectsList]);

  useEffect(() => {
    registerFlush(flushCurrent);
  }, [flushCurrent, registerFlush]);

  // Viewport fit / zoom / pan
  const syncZoom = useCallback(() => {
    const E = eng.current;
    if (E.fitS > 0 && E.view.s > 0) {
      setZoomSlider(Math.round(Math.log2(E.view.s / E.fitS) * 100));
    }
  }, []);

  const clampView = useCallback(() => {
    const E = eng.current;
    if (!E.bmp) return;
    const w = E.iw * E.view.s;
    const h = E.ih * E.view.s;
    const m = 80;
    E.view.x = Math.min(E.W - m, Math.max(m - w, E.view.x));
    E.view.y = Math.min(E.H - m, Math.max(m - h, E.view.y));
  }, []);

  const fitView = useCallback(
    (mode: 'fit' | 'fill' = 'fit') => {
      const E = eng.current;
      if (!E.bmp) return;
      E.lastFitMode = mode;
      E.fitS = Math.min(E.W / E.iw, E.H / E.ih);
      E.view.s = mode === 'fill' ? Math.max(E.W / E.iw, E.H / E.ih) : E.fitS;
      E.view.x = (E.W - E.iw * E.view.s) / 2;
      E.view.y = (E.H - E.ih * E.view.s) / 2;
      E.autoFit = false;
      syncZoom();
      draw();
    },
    [draw, syncZoom]
  );

  const zoomAt = useCallback(
    (cx: number, cy: number, f: number) => {
      const E = eng.current;
      if (!E.bmp) return;
      const ns = clamp(E.view.s * f, E.fitS * 0.15, E.fitS * 32);
      const k = ns / E.view.s;
      E.view.x = cx - (cx - E.view.x) * k;
      E.view.y = cy - (cy - E.view.y) * k;
      E.view.s = ns;
      E.autoFit = false;
      clampView();
      syncZoom();
      draw();
    },
    [clampView, draw, syncZoom]
  );

  const panBy = useCallback(
    (dx: number, dy: number) => {
      const E = eng.current;
      E.view.x += dx;
      E.view.y += dy;
      E.autoFit = false;
      clampView();
      draw();
    },
    [clampView, draw]
  );

  // Media / Animation helpers
  const syncMediaUI = useCallback(() => {
    const a = eng.current.anim;
    if (!a || isTele) {
      setMediaUI((prev) => (prev.show ? { ...prev, show: false } : prev));
      return;
    }
    const vidEl = a.video ? (a.el as HTMLVideoElement) : null;
    setMediaUI((prev) => ({
      ...prev,
      show: true,
      video: a.video,
      paused: a.paused,
      pp: !!a.pp,
      ppBusy: !!a.ppBusy,
      speed: vidEl ? vidEl.playbackRate : a.speed || 1,
    }));
  }, [isTele]);

  const sendMedia = useCallback(() => {
    const E = eng.current;
    if (!E.teleOk || !E.anim) return;
    const a = E.anim;
    const vidEl = a.video ? (a.el as HTMLVideoElement) : null;
    sendMsg({
      t: 'media',
      paused: a.paused,
      time: a.video && vidEl ? (a.pp && a.buf ? a.ppPos : vidEl.currentTime) : 0,
      speed: a.video && vidEl ? vidEl.playbackRate : a.speed || 1,
      pp: !!a.pp,
      dir: a.ppDir,
    });
  }, [sendMsg]);

  const setGifSpeed = useCallback(
    (nextVal: number) => {
      const a = eng.current.anim;
      if (!a || a.video) return;
      const clamped = Math.round(clamp(nextVal, 1, 5) * 10) / 10;
      a.speed = clamped;
      a.nextAt = Math.min(a.nextAt, performance.now() + 16);
      if (eng.current.curRec) {
        eng.current.curRec.mediaSpeed = clamped;
        saveMeta();
      }
      syncMediaUI();
      sendMedia();
    },
    [saveMeta, sendMedia, syncMediaUI]
  );

  const formatGifSpeed = (spd: number) => {
    const r = Math.round(clamp(spd || 1, 1, 5) * 10) / 10;
    return 'x' + (Math.round(r * 10) % 10 === 0 ? String(Math.round(r)) : r.toFixed(1));
  };

  const ppFree = (a: AnimState | null) => {
    if (!a) return;
    for (const b of a.cache.values()) {
      try {
        b.close();
      } catch {
        // ignore
      }
    }
    a.cache.clear();
    a.loading.clear();
    a.buf = null;
    a.cur = null;
    a.shownIdx = -1;
  };

  const stopAnim = useCallback(() => {
    const E = eng.current;
    if (E.animRaf) cancelAnimationFrame(E.animRaf);
    E.animRaf = 0;
    const a = E.anim;
    if (!a) return;
    try {
      if (a.dec) a.dec.close();
      else if (a.video) {
        const v = a.el as HTMLVideoElement;
        v.pause();
        v.removeAttribute('src');
        v.load();
      } else {
        (a.el as HTMLElement).remove();
      }
    } catch {
      // ignore
    }
    ppFree(a);
    URL.revokeObjectURL(a.url);
    if (a.maskBmp?.close) a.maskBmp.close();
    E.anim = null;
  }, []);

  const sizeAnim = (a: AnimState) => {
    const odd = a.rot === 90 || a.rot === 270;
    a.mc.width = odd ? a.crop.h : a.crop.w;
    a.mc.height = odd ? a.crop.w : a.crop.h;
  };

  const paintAnim = (a: AnimState | null) => {
    if (!a) return;
    const g = a.g;
    const c = a.crop;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'source-over';
    g.clearRect(0, 0, a.mc.width, a.mc.height);
    g.translate(a.mc.width / 2, a.mc.height / 2);
    g.rotate((a.rot * Math.PI) / 180);
    g.translate(-c.w / 2, -c.h / 2);
    try {
      if (a.cur) {
        g.drawImage(a.cur, 0, 0, a.cur.width, a.cur.height, 0, 0, c.w, c.h);
      } else {
        g.drawImage(a.el, c.x, c.y, c.w, c.h, 0, 0, c.w, c.h);
      }
    } catch {
      return;
    }
    if (a.maskBmp) {
      g.globalCompositeOperation = 'destination-in';
      g.drawImage(a.maskBmp, 0, 0, c.w, c.h);
      g.globalCompositeOperation = 'source-over';
    }
  };

  const ppLoad = (a: AnimState, j: number) => {
    if (!a.buf || j < 0 || j >= a.buf.length || a.cache.has(j) || a.loading.has(j)) return;
    a.loading.add(j);
    createImageBitmap(a.buf[j])
      .then((bm) => {
        a.loading.delete(j);
        if (eng.current.anim !== a || !a.buf) {
          bm.close();
          return;
        }
        a.cache.set(j, bm);
        if (a.cache.size > 14) {
          for (const [k, v] of a.cache) {
            if (Math.abs(k - (a.curIdx || 0)) > 7 && k !== a.shownIdx) {
              try {
                v.close();
              } catch {
                // ignore
              }
              a.cache.delete(k);
            }
          }
        }
      })
      .catch(() => a.loading.delete(j));
  };

  const seekVideoTo = (el: HTMLVideoElement, t: number) =>
    new Promise<void>((res) => {
      let done = false;
      const f = () => {
        if (done) return;
        done = true;
        el.removeEventListener('seeked', f);
        res();
      };
      el.addEventListener('seeked', f);
      el.currentTime = t;
      window.setTimeout(f, 2500);
    });

  const ppBuild = async (a: AnimState): Promise<boolean> => {
    if (a.buf) return true;
    const el = a.el as HTMLVideoElement;
    const dur = el.duration;
    if (!isFinite(dur) || dur <= 0) return false;
    const fps = dur > 60 ? 15 : 24;
    const n = Math.ceil(dur * fps);
    if (n > PP_MAX_FRAMES) {
      if (!isTele) {
        showToast(
          `Vídeo demasiado largo para ida y vuelta fluido (máx. unos ${Math.floor(
            PP_MAX_FRAMES / fps
          )} s).`,
          5000
        );
      }
      return false;
    }
    const c = a.crop;
    const sc = Math.min(1, 1920 / Math.max(c.w, c.h));
    const w = Math.max(1, Math.round(c.w * sc));
    const h = Math.max(1, Math.round(c.h * sc));
    const cv2 = document.createElement('canvas');
    cv2.width = w;
    cv2.height = h;
    const g = cv2.getContext('2d')!;
    const buf: Blob[] = [];
    const t0 = el.currentTime;
    a.ppBusy = true;
    el.pause();
    syncMediaUI();
    try {
      for (let i = 0; i < n; i++) {
        if (eng.current.anim !== a) throw new Error('cancel');
        await seekVideoTo(el, Math.min(dur - 0.001, i / fps));
        g.drawImage(el, c.x, c.y, c.w, c.h, 0, 0, w, h);
        const bl = await new Promise<Blob | null>((res) => cv2.toBlob(res, 'image/jpeg', 0.9));
        if (bl) buf.push(bl);
        if (!isTele && i % 5 === 0) {
          setMediaUI((prev) => ({
            ...prev,
            ppBusy: true,
            ppPct: `preparando ${Math.round((i / n) * 100)}%`,
          }));
        }
      }
    } catch {
      a.ppBusy = false;
      if (eng.current.anim === a) {
        el.currentTime = t0;
        if (!a.paused) el.play().catch(() => {});
      }
      setMediaUI((prev) => ({ ...prev, ppBusy: false, ppPct: '' }));
      return false;
    }
    a.ppBusy = false;
    a.buf = buf;
    a.fps = fps;
    a.ppPos = Math.min(t0, buf.length / fps - 0.001);
    a.ppDir = 1;
    a.ppLast = performance.now();
    setMediaUI((prev) => ({ ...prev, ppBusy: false, ppPct: '' }));
    return true;
  };

  const setPingPong = useCallback(
    async (on: boolean) => {
      const a = eng.current.anim;
      if (!a || a.ppBusy) return;
      if (!on) {
        a.pp = false;
        const pos = a.ppPos;
        ppFree(a);
        if (a.video) {
          const el = a.el as HTMLVideoElement;
          el.currentTime = pos;
          if (!a.paused) el.play().catch(() => {});
        }
        syncMediaUI();
        return;
      }
      if (a.video) {
        if (!(await ppBuild(a)) || eng.current.anim !== a) {
          syncMediaUI();
          return;
        }
        ppLoad(a, 0);
        a.force = true;
      }
      a.pp = true;
      a.dir = 1;
      syncMediaUI();
      if (!isTele) sendMedia();
    },
    [isTele, sendMedia, syncMediaUI]
  );

  // Open & Load Blob
  const kindOf = async (blob: Blob, rec?: Partial<MapRecord>): Promise<MapKind> => {
    if (rec && (rec.kind === 'img' || rec.kind === 'video' || rec.kind === 'gif')) return rec.kind;
    const t = (blob.type || '').toLowerCase();
    const fname = blob instanceof File ? blob.name : rec?.name || '';
    if (t.startsWith('video/') || VID_EXT.test(fname)) return 'video';
    if (t === 'image/gif' || /\.gif$/i.test(fname)) {
      try {
        const u = new Uint8Array(await blob.arrayBuffer());
        let n = 0;
        for (let i = 0; i < u.length - 3 && n < 2; i++) {
          if (u[i] === 0x21 && u[i + 1] === 0xf9 && u[i + 2] === 0x04) n++;
        }
        return n >= 2 ? 'gif' : 'img';
      } catch {
        return 'gif';
      }
    }
    return 'img';
  };

  const decodeStaticImage = async (
    blob: Blob
  ): Promise<{ src: CanvasImageSource; w: number; h: number } | null> => {
    try {
      const bm = await createImageBitmap(blob);
      if (bm.width > 0 && bm.height > 0) {
        return { src: bm, w: bm.width, h: bm.height };
      }
      bm.close?.();
    } catch {
      // Fallback to HTMLImageElement + Canvas (handles SVG, EXIF/ICC quirks, oversized textures)
    }
    const url = URL.createObjectURL(blob);
    try {
      const im = await new Promise<HTMLImageElement>((ok, ko) => {
        const img = new Image();
        img.onload = () => ok(img);
        img.onerror = () => ko(new Error('img'));
        img.src = url;
      });
      const nw = im.naturalWidth || im.width;
      const nh = im.naturalHeight || im.height;
      if (!nw || !nh) return null;
      const maxDimLimit = 4096;
      const sc = Math.max(nw, nh) > maxDimLimit ? maxDimLimit / Math.max(nw, nh) : 1;
      const cv = document.createElement('canvas');
      cv.width = Math.max(1, Math.round(nw * sc));
      cv.height = Math.max(1, Math.round(nh * sc));
      const g = cv.getContext('2d');
      if (!g) return null;
      g.drawImage(im, 0, 0, cv.width, cv.height);
      try {
        const bm2 = await createImageBitmap(cv);
        return { src: bm2, w: bm2.width, h: bm2.height };
      } catch {
        return { src: cv, w: cv.width, h: cv.height };
      }
    } catch {
      return null;
    } finally {
      URL.revokeObjectURL(url);
    }
  };

  const loadAnim = async (
    blob: Blob,
    rec: Partial<MapRecord> | undefined,
    kind: MapKind
  ): Promise<AnimState | null> => {
    const url = URL.createObjectURL(blob);
    const video = kind === 'video';
    let el: HTMLVideoElement | HTMLImageElement | HTMLCanvasElement = video
      ? document.createElement('video')
      : new Image();
    let dec: ImageDecoder | null = null;
    let fg: CanvasRenderingContext2D | null = null;
    let nfr = 0;

    try {
      if (!video && 'ImageDecoder' in window) {
        try {
          const gifMime = blob.type && blob.type.startsWith('image/') ? blob.type : 'image/gif';
          dec = new ImageDecoder({ data: await blob.arrayBuffer(), type: gifMime });
          await dec.tracks.ready;
          nfr = dec.tracks.selectedTrack?.frameCount || 0;
          const f0 = await dec.decode({ frameIndex: 0 });
          const cvs = document.createElement('canvas');
          cvs.width = f0.image.displayWidth;
          cvs.height = f0.image.displayHeight;
          fg = cvs.getContext('2d');
          fg?.drawImage(f0.image, 0, 0);
          eng.current.a0dur = (f0.image.duration || 100000) / 1000;
          f0.image.close();
          el = cvs;
        } catch {
          if (dec?.close) dec.close();
          dec = null;
          el = new Image();
        }
      }
      if (dec) {
        // decoded via ImageDecoder
      } else if (video) {
        const v = el as HTMLVideoElement;
        v.muted = true;
        v.loop = true;
        v.playsInline = true;
        v.preload = 'auto';
        await new Promise<void>((ok, ko) => {
          v.onloadeddata = () => ok();
          v.onerror = () => ko(new Error('vid'));
          v.src = url;
        });
      } else {
        const im = el as HTMLImageElement;
        await new Promise<void>((ok, ko) => {
          im.onload = () => ok();
          im.onerror = () => ko(new Error('gif'));
          im.src = url;
        });
      }
    } catch {
      URL.revokeObjectURL(url);
      return null;
    }

    if (!video && !dec) {
      const im = el as HTMLImageElement;
      im.style.cssText =
        'position:fixed;left:0;bottom:0;width:2px;height:2px;opacity:.01;pointer-events:none;z-index:-1';
      im.setAttribute('aria-hidden', 'true');
      document.body.append(im);
    }

    const sw = video
      ? (el as HTMLVideoElement).videoWidth
      : dec
        ? (el as HTMLCanvasElement).width
        : (el as HTMLImageElement).naturalWidth;
    const sh = video
      ? (el as HTMLVideoElement).videoHeight
      : dec
        ? (el as HTMLCanvasElement).height
        : (el as HTMLImageElement).naturalHeight;

    if (!sw || !sh) {
      URL.revokeObjectURL(url);
      if (dec) dec.close();
      else if (!video) (el as HTMLElement).remove();
      return null;
    }

    const rc = rec?.crop;
    const crop: CropRect = { x: 0, y: 0, w: sw, h: sh };
    if (rc && rc.w > 0 && rc.h > 0) {
      crop.x = clamp(Math.round(rc.x || 0), 0, sw - 1);
      crop.y = clamp(Math.round(rc.y || 0), 0, sh - 1);
      crop.w = Math.min(sw - crop.x, Math.max(1, Math.round(rc.w)));
      crop.h = Math.min(sh - crop.y, Math.max(1, Math.round(rc.h)));
    }

    let maskBmp: ImageBitmap | null = null;
    if (rec?.mask) {
      try {
        maskBmp = await createImageBitmap(rec.mask);
      } catch {
        // ignore
      }
    }

    const initialSpeed =
      !video && rec?.mediaSpeed
        ? Math.round(clamp(Number(rec.mediaSpeed) || 1, 1, 5) * 10) / 10
        : 1;
    const mc = document.createElement('canvas');
    const a: AnimState = {
      el,
      url,
      video,
      kind,
      crop,
      maskBmp,
      mc,
      g: mc.getContext('2d')!,
      rot: 0,
      paused: false,
      lastT: -1,
      lastP: 0,
      lastS: 0,
      force: true,
      dec,
      fg,
      n: nfr,
      fi: 1 % Math.max(1, nfr),
      nextAt: performance.now() + Math.max(8, eng.current.a0dur / initialSpeed),
      busy: false,
      pp: false,
      ppBusy: false,
      ppPos: 0,
      ppDir: 1,
      ppLast: 0,
      buf: null,
      fps: 24,
      cache: new Map(),
      loading: new Set(),
      shownIdx: -1,
      cur: null,
      dir: 1,
      speed: initialSpeed,
    };
    if (video) {
      (el as HTMLVideoElement).addEventListener('seeked', () => {
        if (eng.current.anim === a) {
          paintAnim(a);
          draw();
        }
      });
    }
    return a;
  };

  const startAnimLoop = useCallback(
    (a: AnimState) => {
      if (a.video) (a.el as HTMLVideoElement).play().catch(() => {});
      paintAnim(a);
      const tick = (now: number) => {
        const cur = eng.current.anim;
        if (!cur || cur !== a) {
          eng.current.animRaf = 0;
          return;
        }
        eng.current.animRaf = requestAnimationFrame(tick);
        if (!isTele && a.video) {
          const v = a.el as HTMLVideoElement;
          if (v.duration && now - a.lastS > 250) {
            a.lastS = now;
            const val = Math.round(((a.pp && a.buf ? a.ppPos : v.currentTime) / v.duration) * 1000);
            setMediaUI((prev) => (prev.seek === val ? prev : { ...prev, seek: val }));
          }
        }
        if (a.video && a.pp && a.buf) {
          const dt = Math.min(0.25, (now - a.ppLast) / 1000);
          a.ppLast = now;
          const dur = a.buf.length / a.fps;
          if (!a.paused) {
            const rate = (a.el as HTMLVideoElement).playbackRate || 1;
            a.ppPos += a.ppDir * dt * rate;
            if (a.ppPos >= dur) {
              a.ppPos = Math.max(0, 2 * dur - a.ppPos);
              a.ppDir = -1;
            } else if (a.ppPos <= 0) {
              a.ppPos = Math.min(dur, -a.ppPos);
              a.ppDir = 1;
            }
          }
          const idx = Math.min(a.buf.length - 1, Math.max(0, Math.floor(a.ppPos * a.fps)));
          a.curIdx = idx;
          for (let k = 0; k <= 3; k++) ppLoad(a, idx + a.ppDir * k);
          const bm = a.cache.get(idx);
          if (bm && (idx !== a.shownIdx || a.force)) {
            a.shownIdx = idx;
            a.force = false;
            a.cur = bm;
            paintAnim(a);
            draw();
          }
          return;
        }
        if (a.paused) return;
        if (a.video) {
          const t = (a.el as HTMLVideoElement).currentTime;
          if (t === a.lastT && !a.force) return;
          a.lastT = t;
          a.force = false;
        } else if (a.dec) {
          if (a.busy || now < a.nextAt) return;
          a.busy = true;
          a.dec
            .decode({ frameIndex: a.fi })
            .then((r) => {
              const cvs = a.el as HTMLCanvasElement;
              a.fg?.clearRect(0, 0, cvs.width, cvs.height);
              a.fg?.drawImage(r.image, 0, 0);
              const d = (r.image.duration || 100000) / 1000;
              r.image.close();
              const rate = Math.max(1, Math.min(5, a.speed || 1));
              const frameStepMs = Math.max(8, d / rate);
              const tNow = performance.now();
              const behind = Math.min(frameStepMs * 4, Math.max(0, tNow - a.nextAt));
              const steps = 1 + Math.floor(behind / frameStepMs);
              for (let s = 0; s < steps; s++) {
                if (a.pp && a.n > 1) {
                  let nx = a.fi + a.dir;
                  if (nx >= a.n) {
                    a.dir = -1;
                    nx = a.n - 2;
                  } else if (nx < 0) {
                    a.dir = 1;
                    nx = Math.min(1, a.n - 1);
                  }
                  a.fi = nx;
                } else {
                  a.fi = (a.fi + 1) % a.n;
                }
              }
              a.nextAt = Math.max(tNow + 4, tNow + frameStepMs - (behind % frameStepMs));
              a.busy = false;
              if (eng.current.anim === a && !a.paused) {
                paintAnim(a);
                draw();
              }
            })
            .catch(() => {
              a.busy = false;
              a.fi = 0;
              a.nextAt = performance.now() + 100;
            });
          return;
        } else {
          if (now - a.lastP < 33) return;
          a.lastP = now;
        }
        paintAnim(a);
        draw();
      };
      eng.current.animRaf = requestAnimationFrame(tick);
    },
    [draw, isTele]
  );

  const sendAll = useCallback(() => {
    const E = eng.current;
    if (!E.bmp || !E.curBlob) return;
    sendMsg({
      t: 'map',
      blob: E.curBlob,
      rot: E.mapRot,
      kind: E.curKind,
      crop: E.curCrop,
      mask: E.curMask,
      pp: !!(E.anim && E.anim.pp),
    });
    sendFog();
    E.lastViewSent = '';
    pushView();
    E.lastGridSent = '';
    pushGrid();
    E.sentIcons.clear();
    E.lastTokKey = '';
    pushTokens();
    E.lastTrapKey = '';
    pushTraps();
    E.lastFxKey = '';
    pushEffects();
    E.lastCurKey = '';
    E.lastTorchKey = '';
    sendMedia();
    E.sentAudios.clear();
    pushTvAudioMixerRef.current();
  }, [pushEffects, pushGrid, pushTokens, pushTraps, pushView, sendFog, sendMedia, sendMsg]);

  const refreshLayers = useCallback(async (rec?: Partial<MapRecord>) => {
    const E = eng.current;
    if (!rec || !rec.setId) {
      E.layerSet = null;
      E.layerActive = null;
      setLayersUI(null);
      setActiveLayerId(null);
      setLayersReorderMode(false);
      setLayerSwapPickId(null);
      return;
    }
    E.layerActive = rec.id || null;
    setActiveLayerId(rec.id || null);
    try {
      const all = (await dbAllMaps())
        .filter((r) => r.setId === rec.setId)
        .sort((a, b) => (a.layer || 0) - (b.layer || 0));
      const summary: LayerSummary = {
        setId: rec.setId,
        recs: all.map((r) => ({ id: r.id, layer: r.layer || 1, tile: r.tile })),
      };
      E.layerSet = summary;
      setLayersUI(summary);
    } catch {
      E.layerSet = null;
      setLayersUI(null);
    }
  }, []);

  const rotCanvas = (src: CanvasImageSource, sw: number, sh: number, rot: number) => {
    const c = document.createElement('canvas');
    const sw2 = rot === 90 || rot === 270;
    c.width = sw2 ? sh : sw;
    c.height = sw2 ? sw : sh;
    const g = c.getContext('2d')!;
    g.translate(c.width / 2, c.height / 2);
    g.rotate((rot * Math.PI) / 180);
    g.drawImage(src, -sw / 2, -sh / 2);
    return c;
  };

  const loadBlob = useCallback(
    async (blob: Blob, rec?: Partial<MapRecord>): Promise<boolean> => {
      const E = eng.current;
      const kind = await kindOf(blob, rec);
      let b: CanvasImageSource;
      let a: AnimState | null = null;
      let bw = 0;
      let bh = 0;

      if (kind !== 'img') {
        a = await loadAnim(blob, rec, kind);
        if (!a) {
          showToast('No se pudo leer ese vídeo o GIF. Prueba con MP4, WebM o GIF normal.', 4500);
          return false;
        }
        E.mapRot = rec?.rot && [0, 90, 180, 270].includes(rec.rot) ? rec.rot : 0;
        a.rot = E.mapRot;
        sizeAnim(a);
        b = a.mc;
        bw = a.mc.width;
        bh = a.mc.height;
      } else {
        const decoded = await decodeStaticImage(blob);
        if (!decoded) {
          showToast('No se pudo leer esa imagen. Prueba con PNG, JPG o WebP.', 4000);
          return false;
        }
        let imgSrc = decoded.src;
        let iw0 = decoded.w;
        let ih0 = decoded.h;
        E.mapRot = rec?.rot || 0;
        if (E.mapRot) {
          try {
            const rc = rotCanvas(imgSrc, iw0, ih0, E.mapRot);
            if ('close' in imgSrc && typeof (imgSrc as ImageBitmap).close === 'function') {
              (imgSrc as ImageBitmap).close();
            }
            try {
              const nb = await createImageBitmap(rc);
              imgSrc = nb;
              iw0 = nb.width;
              ih0 = nb.height;
            } catch {
              imgSrc = rc;
              iw0 = rc.width;
              ih0 = rc.height;
            }
          } catch {
            E.mapRot = 0;
          }
        }
        b = imgSrc;
        bw = iw0;
        bh = ih0;
      }

      stopAnim();
      if (E.bmp && 'close' in E.bmp && typeof (E.bmp as ImageBitmap).close === 'function') {
        (E.bmp as ImageBitmap).close();
      }
      if (a) {
        E.anim = a;
        startAnimLoop(a);
        if (rec?.pp) window.setTimeout(() => setPingPong(true), 0);
      }
      if (rec) rec.kind = kind;
      E.curKind = kind;
      E.curCrop = a ? a.crop : null;
      E.curMask = a ? rec?.mask || null : null;
      E.bmp = b;
      E.curBlob = blob;
      E.iw = bw;
      E.ih = bh;
      setHasMap(true);
      setMaxDim(Math.max(bw, bh));

      const m = Math.min(1, 2048 / Math.max(bw, bh));
      E.fc.width = Math.max(1, Math.round(bw * m));
      E.fc.height = Math.max(1, Math.round(bh * m));
      E.fs = E.fc.width / bw;
      const fx = E.fx!;
      fx.globalCompositeOperation = 'source-over';
      fx.fillStyle = '#000';
      fx.fillRect(0, 0, E.fc.width, E.fc.height);
      if (rec?.fog) {
        try {
          const fb = await createImageBitmap(rec.fog);
          fx.clearRect(0, 0, E.fc.width, E.fc.height);
          fx.drawImage(fb, 0, 0, E.fc.width, E.fc.height);
        } catch {
          // ignore
        }
      }
      E.hist.length = 0;

      if (!isTele) {
        const recGrid = rec?.grid
          ? !rec.grid.on && rec.grid.lw === 2 && rec.grid.halo === true
            ? { ...rec.grid, lw: GRID_DEF.lw, halo: GRID_DEF.halo }
            : rec.grid
          : undefined;
        E.grid = {
          ...GRID_DEF,
          size: Math.max(20, Math.round(Math.max(bw, bh) / 30)),
          ...(recGrid || {}),
        };
        if (deviceModeRef.current === 'pc' && !rec?.fog) {
          E.ghost = true;
          setGhostUI(true);
        }
        E.traps = Array.isArray(rec?.traps) ? rec.traps.map((t) => ({ ...t })) : [];
        E.tokens = Array.isArray(rec?.tokens) ? rec.tokens.map((t) => ({ ...t })) : [];
        E.effects = [];
        if (Array.isArray(rec?.effects)) {
          for (const ef of rec.effects) {
            const rt = deserializeLayer(ef, E.fxTypes);
            if (rt) {
              E.effects.push({
                id: ef.id || newId(),
                screen: ef.screen === 'master' || ef.screen === 'tv' ? ef.screen : 'both',
                audioId: ef.audioId,
                audioEnabled: ef.audioEnabled,
                rt,
              });
            }
          }
        }
        E.selTokId = null;
        E.selId = null;
        E.selFxId = null;
        setGridUI({ ...E.grid });
        setTrapsUI([...E.traps]);
        setTokensUI([...E.tokens]);
        setSelTrapId(null);
        setSelTokId(null);
        setSelFxId(null);
        syncEffectsUI();
        await refreshLayers(rec);
      } else {
        E.effects = [];
        stopFxLoop();
      }

      syncMediaUI();
      if (E.W >= 100 && E.H >= 100) {
        fitView('fit');
      } else {
        E.view.s = 0;
        E.autoFit = true;
      }
      if (isTele) {
        setTeleStatus((prev) => ({ ...prev, hasMap: true }));
      } else if (E.teleOk) {
        sendAll();
      }
      return true;
    },
    [
      fitView,
      isTele,
      refreshLayers,
      sendAll,
      setPingPong,
      showToast,
      startAnimLoop,
      stopAnim,
      stopFxLoop,
      syncEffectsUI,
      syncMediaUI,
    ]
  );

  const triggerOpenFile = useCallback(() => {
    const inp = openFileRef.current;
    if (!inp) return;
    inp.value = '';
    inp.click();
  }, []);

  const openFile = useCallback(
    async (file?: File) => {
      if (!file) return;
      const type = (file.type || '').toLowerCase();
      const name = file.name || '';
      const isVid = type.startsWith('video/') || VID_EXT.test(name);
      const isImg =
        type.startsWith('image/') ||
        IMG_EXT.test(name) ||
        !type ||
        type === 'application/octet-stream' ||
        type === 'binary/octet-stream';
      if (!isImg && !isVid) {
        showToast('Eso no es una imagen, GIF ni vídeo');
        return;
      }
      if (file.size > 300e6) {
        showToast('Archivo muy grande: puede ir lento o no guardarse. Mejor menos de 100 MB.', 6000);
      }
      const rec: MapRecord = {
        id: Date.now().toString(36),
        name: (name || 'Mapa').replace(/\.[^.]+$/, ''),
        blob: file,
        fog: null,
        updated: Date.now(),
      };
      if (isVid) rec.kind = 'video';
      if (await loadBlob(file, rec)) {
        eng.current.curRec = rec;
        if (!isTele && deviceMode === 'pc') {
          eng.current.ghost = true;
          setGhostUI(true);
          draw();
        }
        try {
          await dbPutMap(rec);
          localStorage.setItem('niebla.last', rec.id);
        } catch {
          showToast('Aviso: no se puede guardar el mapa en este navegador', 4000);
        }
        showToast(
          eng.current.curKind === 'img'
            ? 'Mapa cubierto. Usa Revelar para ir descubriendo el camino.'
            : 'Mapa animado cubierto y en bucle.',
          4500
        );
      }
    },
    [deviceMode, draw, isTele, loadBlob, showToast]
  );

  const openSaved = useCallback(
    async (id: string) => {
      const rec = await dbGetMap(id);
      if (!rec) return;
      if (!isTele && rec.effects?.length) {
        try {
          const defs = await dbAllCustomFx();
          for (const def of defs) registerCustomFxDef(def);
        } catch {
          // ignore
        }
      }
      if (await loadBlob(rec.blob, rec)) {
        eng.current.curRec = rec;
        rec.updated = Date.now();
        try {
          localStorage.setItem('niebla.last', id);
          await dbPutMap(rec);
        } catch {
          // ignore
        }
      }
    },
    [isTele, loadBlob, registerCustomFxDef]
  );

  // React to external openMapRequest (from TransferHub, Animator or Looper)
  useEffect(() => {
    if (openMapRequest && !isTele) {
      const E = eng.current;
      if (E.cfg.tool === 'effects') {
        E.dragFx = null;
        E.fxLasso = null;
        E.armedFxType = null;
        setArmedFxType(null);
        saveCfg({ ...E.cfg, tool: 'reveal' });
      }
      openSaved(openMapRequest.id);
    }
  }, [openMapRequest, isTele, openSaved, saveCfg]);

  // Fog painting operations
  const stampAt = useCallback((ix: number, iy: number, rImg: number, softPct: number, mode: ToolType) => {
    const E = eng.current;
    const fx = E.fx;
    if (!fx) return;
    const r = rImg * E.fs;
    const x = ix * E.fs;
    const y = iy * E.fs;
    const inner = r * (1 - Math.max(softPct / 100, 0.03));
    const g = fx.createRadialGradient(x, y, inner, x, y, r);
    g.addColorStop(0, 'rgba(0,0,0,1)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    fx.globalCompositeOperation = mode === 'reveal' ? 'destination-out' : 'source-over';
    fx.fillStyle = g;
    fx.beginPath();
    fx.arc(x, y, r, 0, 7);
    fx.fill();
    fx.globalCompositeOperation = 'source-over';
  }, []);

  const pushHist = useCallback(() => {
    const E = eng.current;
    if (!E.bmp) return;
    const c = document.createElement('canvas');
    c.width = E.fc.width;
    c.height = E.fc.height;
    c.getContext('2d')!.drawImage(E.fc, 0, 0);
    E.hist.push(c);
    if (E.hist.length > 8) E.hist.shift();
  }, []);

  const undo = useCallback(() => {
    const E = eng.current;
    const c = E.hist.pop();
    if (!c) {
      showToast('No hay nada que deshacer');
      return;
    }
    const fx = E.fx!;
    fx.globalCompositeOperation = 'copy';
    fx.drawImage(c, 0, 0);
    fx.globalCompositeOperation = 'source-over';
    draw();
    saveFogSoon();
    sendFog();
  }, [draw, saveFogSoon, sendFog, showToast]);

  const allDark = useCallback(() => {
    const E = eng.current;
    if (!E.bmp) return;
    pushHist();
    const fx = E.fx!;
    fx.globalCompositeOperation = 'source-over';
    fx.fillStyle = '#000';
    fx.fillRect(0, 0, E.fc.width, E.fc.height);
    draw();
    saveFogSoon();
    sendFog();
    showToast('Mapa cubierto por completo');
  }, [draw, pushHist, saveFogSoon, sendFog, showToast]);

  const allClear = useCallback(() => {
    const E = eng.current;
    if (!E.bmp) return;
    pushHist();
    E.fx!.clearRect(0, 0, E.fc.width, E.fc.height);
    draw();
    saveFogSoon();
    sendFog();
    showToast('Mapa completamente visible');
  }, [draw, pushHist, saveFogSoon, sendFog, showToast]);

  const flushStamps = useCallback(() => {
    const E = eng.current;
    if (E.outStamps.length && E.teleOk) sendMsg({ t: 'stamp', list: E.outStamps });
    E.outStamps = [];
  }, [sendMsg]);

  const rotateMap = useCallback(
    async (dir: 1 | -1) => {
      const E = eng.current;
      if (!E.bmp || isTele) {
        showToast('Abre primero un mapa');
        return;
      }
      if (E.rotating) return;
      E.rotating = true;
      try {
        const oW = E.iw;
        const oH = E.ih;
        const rot = dir > 0 ? 90 : 270;
        const nb = E.anim ? null : await createImageBitmap(rotCanvas(E.bmp, oW, oH, rot));
        const rc = rotCanvas(E.fc, E.fc.width, E.fc.height, rot);
        if (E.anim) {
          E.anim.rot = modN(E.anim.rot + rot, 360);
          sizeAnim(E.anim);
          paintAnim(E.anim);
        } else {
          if ('close' in E.bmp && typeof (E.bmp as ImageBitmap).close === 'function') {
            (E.bmp as ImageBitmap).close();
          }
          E.bmp = nb;
        }
        E.iw = oH;
        E.ih = oW;
        E.fc.width = rc.width;
        E.fc.height = rc.height;
        E.fs = E.fc.width / E.iw;
        const fx = E.fx!;
        fx.globalCompositeOperation = 'source-over';
        fx.drawImage(rc, 0, 0);

        const mv = (o: { x: number; y: number }) => {
          const x = o.x;
          const y = o.y;
          if (dir > 0) {
            o.x = oH - y;
            o.y = x;
          } else {
            o.x = y;
            o.y = oW - x;
          }
          o.x = Math.round(o.x * 10) / 10;
          o.y = Math.round(o.y * 10) / 10;
        };
        E.traps.forEach(mv);
        E.tokens.forEach(mv);
        for (const eff of E.effects) {
          const { x, y, w, h } = eff.rt;
          if (dir > 0) {
            eff.rt.x = Math.round((oH - (y + h)) * 10) / 10;
            eff.rt.y = Math.round(x * 10) / 10;
          } else {
            eff.rt.x = Math.round(y * 10) / 10;
            eff.rt.y = Math.round((oW - (x + w)) * 10) / 10;
          }
          eff.rt.w = Math.round(h * 10) / 10;
          eff.rt.h = Math.round(w * 10) / 10;
          if (eff.rt.path) {
            const ow0 = eff.rt.path.w0;
            const oh0 = eff.rt.path.h0;
            eff.rt.path.strokes = eff.rt.path.strokes.map((st) => ({
              ...st,
              pts: st.pts.map(([px0, py0]) =>
                dir > 0
                  ? [Math.round((oh0 - py0) * 10) / 10, Math.round(px0 * 10) / 10]
                  : [Math.round(py0 * 10) / 10, Math.round((ow0 - px0) * 10) / 10]
              ),
            }));
            eff.rt.path.w0 = oh0;
            eff.rt.path.h0 = ow0;
          }
          eff.rt.pts = undefined;
          eff.rt.mask = null;
        }
        const gox = E.grid.ox;
        const goy = E.grid.oy;
        if (dir > 0) {
          E.grid.ox = modN(oH - goy, E.grid.size);
          E.grid.oy = modN(gox, E.grid.size);
        } else {
          E.grid.ox = modN(goy, E.grid.size);
          E.grid.oy = modN(oW - gox, E.grid.size);
        }
        E.mapRot = modN(E.mapRot + rot, 360);
        if (E.curRec) E.curRec.rot = E.mapRot;
        E.hist.length = 0;
        E.dragTok = null;
        E.dragFx = null;
        setGridUI({ ...E.grid });
        setTrapsUI([...E.traps]);
        setTokensUI([...E.tokens]);
        syncEffectsUI();
        fitView('fit');
        await flushCurrent();
        if (E.teleOk) sendAll();
        showToast(dir > 0 ? 'Mapa girado a la derecha' : 'Mapa girado a la izquierda', 2000);
      } catch {
        showToast('No se pudo girar el mapa', 3000);
      }
      E.rotating = false;
    },
    [fitView, flushCurrent, isTele, sendAll, showToast, syncEffectsUI]
  );

  // Icons library loading & import
  const loadImgFromBlob = (blob: Blob) =>
    new Promise<{ im: HTMLImageElement; u: string }>((res, rej) => {
      const u = URL.createObjectURL(blob);
      const im = new Image();
      im.onload = () => res({ im, u });
      im.onerror = () => {
        URL.revokeObjectURL(u);
        rej(new Error('img'));
      };
      im.src = u;
    });

  const loadIconLib = useCallback(async () => {
    const E = eng.current;
    try {
      const all = await dbAllIcons();
      for (const rec of all) {
        if (E.iconMeta.has(rec.id)) continue;
        try {
          const r = await loadImgFromBlob(rec.blob);
          E.iconImgs.set(rec.id, r.im);
          E.iconThumb.set(rec.id, r.u);
          E.iconMeta.set(rec.id, rec);
        } catch {
          // ignore
        }
      }
      setIconsUI(Array.from(E.iconMeta.values()));
      setIconThumbsUI(new Map(E.iconThumb));
      draw();
    } catch {
      // ignore
    }
  }, [draw]);

  const loadCustomFxLib = useCallback(async () => {
    try {
      const defs = await dbAllCustomFx();
      for (const def of defs) registerCustomFxDef(def);
      draw();
    } catch {
      // ignore
    }
  }, [draw, registerCustomFxDef]);

  useEffect(() => {
    if (!isTele) {
      loadIconLib();
      loadCustomFxLib();
      refreshAudioTracks();
    }
  }, [isTele, iconsVersion, loadIconLib, loadCustomFxLib, refreshAudioTracks]);

  const normSvg = async (blob: Blob) => {
    try {
      const doc = new DOMParser().parseFromString(await blob.text(), 'image/svg+xml');
      const svg = doc.documentElement;
      if (!svg || svg.nodeName.toLowerCase() !== 'svg') return blob;
      if (!svg.getAttribute('width') || !svg.getAttribute('height')) {
        const vb = (svg.getAttribute('viewBox') || '').trim().split(/[\s,]+/).map(Number);
        const ok = vb.length === 4 && vb[2] > 0 && vb[3] > 0;
        const w = ok ? vb[2] : 256;
        const h = ok ? vb[3] : 256;
        svg.setAttribute('width', String(w));
        svg.setAttribute('height', String(h));
        if (!svg.getAttribute('viewBox')) svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
      }
      return new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml' });
    } catch {
      return blob;
    }
  };

  const handleImportIcons = async (files: File[]) => {
    const E = eng.current;
    let n = 0;
    let bad = 0;
    for (const f of files) {
      const ftype = (f.type || '').toLowerCase();
      const fname = f.name || '';
      const isSvg = /svg/.test(ftype) || /\.svg$/i.test(fname);
      const isGeneric =
        !ftype || ftype === 'application/octet-stream' || ftype === 'binary/octet-stream';
      if (!isSvg && !ftype.startsWith('image/') && !IMG_EXT.test(fname) && !isGeneric) {
        bad++;
        continue;
      }
      const blob = isSvg ? await normSvg(new Blob([f], { type: 'image/svg+xml' })) : f;
      const base = f.name.replace(/\.[^.]+$/, '');
      const m = base.match(/^([^-_\s]+)[-_\s]+(.+)$/);
      const cat = m ? m[1].toLowerCase() : 'otros';
      const name = (m ? m[2] : base).replace(/[-_]+/g, ' ');
      const rec: IconRecord = { id: newId(), name, cat, blob, added: Date.now() };
      try {
        const r = await loadImgFromBlob(blob);
        E.iconImgs.set(rec.id, r.im);
        E.iconThumb.set(rec.id, r.u);
        E.iconMeta.set(rec.id, rec);
        await dbPutIcon(rec);
        n++;
      } catch {
        bad++;
      }
    }
    setIconsUI(Array.from(E.iconMeta.values()));
    setIconThumbsUI(new Map(E.iconThumb));
    draw();
    showToast(
      n
        ? `${n} ${n > 1 ? 'iconos cargados' : 'icono cargado'}${bad ? ` (${bad} sin leer)` : ''}`
        : 'No se pudo leer ningún icono. Usa PNG, SVG o WebP.',
      4000
    );
  };

  // Tool switching
  const selectTool = useCallback(
    (t: ToolType) => {
      const E = eng.current;
      if (t !== 'torch') {
        E.torchFollow = false;
        E.torch = null;
      }
      if (t !== 'effects') {
        E.dragFx = null;
        E.fxLasso = null;
        E.armedFxType = null;
        setArmedFxType(null);
      }
      setDrawerHidden(false);
      if (['traps', 'icons', 'effects'].includes(t) || deviceMode === 'mobile') {
        setAudioOpen(false);
        setAudioHidden(false);
        setGridOpen(false);
        setGridHidden(false);
        setPcMenuPanel(null);
      }
      saveCfg({ ...E.cfg, tool: t });
      draw();
    },
    [deviceMode, draw, saveCfg]
  );

  const togglePcToolPanel = useCallback(
    (tool: 'traps' | 'icons' | 'effects') => {
      if (cfg.tool === tool && !drawerHidden) {
        setDrawerHidden(true);
      } else {
        selectTool(tool);
      }
    },
    [cfg.tool, drawerHidden, selectTool]
  );

  const togglePcAudioPanel = useCallback(() => {
    if (audioOpen && !audioHidden) {
      setAudioOpen(false);
      setAudioHidden(false);
      return;
    }
    if (['traps', 'icons', 'effects'].includes(cfg.tool)) {
      setDrawerHidden(true);
    }
    setGridOpen(false);
    setGridHidden(false);
    setPcMenuPanel(null);
    setAudioHidden(false);
    setAudioOpen(true);
  }, [audioHidden, audioOpen, cfg.tool]);

  const togglePcUtilityPanel = useCallback(
    (panel: 'brush' | 'map' | 'tv') => {
      if (pcMenuPanel === panel) {
        setPcMenuPanel(null);
        return;
      }
      if (['traps', 'icons', 'effects'].includes(cfg.tool)) {
        setDrawerHidden(true);
      }
      setAudioOpen(false);
      setAudioHidden(false);
      setGridOpen(false);
      setGridHidden(false);
      setPcMenuPanel(panel);
    },
    [cfg.tool, pcMenuPanel]
  );

  const handlePcRevealClick = useCallback(() => {
    if (cfg.tool !== 'reveal') {
      selectTool('reveal');
      setAudioOpen(false);
      setAudioHidden(false);
      setGridOpen(false);
      setGridHidden(false);
      setPcMenuPanel('brush');
    } else {
      togglePcUtilityPanel('brush');
    }
  }, [cfg.tool, selectTool, togglePcUtilityPanel]);

  // TV screen management
  const ensureFrame = useCallback(() => {
    const E = eng.current;
    if (E.teleFrame) return E.teleFrame;
    const f = document.createElement('iframe');
    f.id = 'teleFrame';
    f.src = `${location.origin}${location.pathname}?tele=1`;
    f.setAttribute('allow', 'fullscreen; screen-wake-lock; autoplay');
    f.setAttribute('allowfullscreen', '');
    f.setAttribute('aria-hidden', 'true');
    f.tabIndex = -1;
    document.body.append(f);
    E.teleFrame = f;
    return f;
  }, []);

  const sendToTV = useCallback(async () => {
    const E = eng.current;
    if (document.fullscreenElement && document.fullscreenElement === E.teleFrame) {
      document.exitFullscreen();
      return;
    }
    if (!('getScreenDetails' in window)) {
      showToast(
        'Este navegador no puede enviar directo a otra pantalla. Usa Chrome/Edge o «Tele en ventana».',
        6500
      );
      return;
    }
    const f = ensureFrame();
    let st = 'prompt';
    try {
      st = (await navigator.permissions.query({ name: 'window-management' as PermissionName })).state;
    } catch {
      // ignore
    }
    if (st === 'denied') {
      showToast('El permiso de pantallas está bloqueado. Actívalo o usa «Tele en ventana».', 7000);
      return;
    }
    try {
      const getSD = (window as unknown as {
        getScreenDetails: () => Promise<{
          currentScreen: { left: number; top: number };
          screens: Array<{ left: number; top: number }>;
        }>;
      }).getScreenDetails;
      const d = await getSD();
      const cur = d.currentScreen;
      const sc = d.screens.find((x) => x.left !== cur.left || x.top !== cur.top);
      if (!sc) {
        showToast('Solo detecto una pantalla. En Windows pulsa Windows + P y elige Extender.', 6500);
        return;
      }
      await (f as HTMLElement & { requestFullscreen: (o: unknown) => Promise<void> }).requestFullscreen({
        screen: sc,
      });
      showToast('Tele en pantalla completa. Pulsa Esc para salir.', 4000);
    } catch {
      showToast('Permiso concedido o error de pantalla. Pulsa de nuevo (o tecla T).', 5500);
    }
  }, [ensureFrame, showToast]);

  const openTeleWindow = useCallback(async () => {
    const E = eng.current;
    if (E.teleWin && !E.teleWin.closed) {
      E.teleWin.focus();
      return;
    }
    const url = `${location.origin}${location.pathname}?tele=1`;
    const w = window.open(url, 'niebla-tele', 'popup,resizable=yes,width=1280,height=720');
    if (!w) {
      showToast('El navegador bloqueó la ventana emergente. Permítela y vuelve a pulsar.', 6500);
      return;
    }
    E.teleWin = w;
    showToast('Ventana de la tele abierta. Ve a ella y pulsa F o Intro para pantalla completa.', 7000);
    try {
      if ('getScreenDetails' in window) {
        const getSD = (window as unknown as {
          getScreenDetails: () => Promise<{
            currentScreen: { left: number; top: number };
            screens: Array<{
              left: number;
              top: number;
              availLeft: number;
              availTop: number;
              availWidth: number;
              availHeight: number;
            }>;
          }>;
        }).getScreenDetails;
        const d = await getSD();
        const cur = d.currentScreen;
        const sc = d.screens.find((x) => x.left !== cur.left || x.top !== cur.top);
        if (sc) {
          w.moveTo(sc.availLeft, sc.availTop);
          w.resizeTo(sc.availWidth, sc.availHeight);
        }
      }
    } catch {
      // manual move
    }
  }, [showToast]);

  const toggleFull = useCallback(() => {
    const E = eng.current;
    if (document.fullscreenElement) {
      if (!isTele && E.teleFrame && document.fullscreenElement === E.teleFrame) {
        return;
      }
      document.exitFullscreen().catch(() => {});
    } else {
      const target = document.documentElement as HTMLElement & {
        requestFullscreen?: (o?: FullscreenOptions) => Promise<void>;
      };
      if (!target.requestFullscreen) {
        showToast('Este navegador no permite pantalla completa aquí');
        return;
      }
      target
        .requestFullscreen({ navigationUI: 'hide' })
        .catch(() => target.requestFullscreen?.())
        .catch(() => {
          showToast('Este navegador no permite pantalla completa aquí');
        });
    }
  }, [isTele, showToast]);

  // Resize observer
  const resize = useCallback(() => {
    const E = eng.current;
    const stage = stageRef.current;
    const cv = canvasRef.current;
    if (!stage || !cv) return;
    if (!isTele && !activeRef.current && E.W >= 100 && E.H >= 100) return;

    const rect = stage.getBoundingClientRect();
    const rawW = rect.width || (isTele ? window.innerWidth : 0);
    const rawH = rect.height || (isTele ? window.innerHeight : 0);
    if (!isTele && (rawW < 10 || rawH < 10)) return;

    const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
    const nextW = Math.max(100, Math.round(rawW));
    const nextH = Math.max(100, Math.round(rawH));
    const targetCvW = Math.round(nextW * nextDpr);
    const targetCvH = Math.round(nextH * nextDpr);

    if (
      E.W === nextW &&
      E.H === nextH &&
      E.dpr === nextDpr &&
      cv.width === targetCvW &&
      cv.height === targetCvH
    ) {
      return;
    }

    const prevW = E.W;
    const prevH = E.H;
    E.dpr = nextDpr;
    E.W = nextW;
    E.H = nextH;
    cv.width = targetCvW;
    cv.height = targetCvH;

    if (isTele) {
      if (E.bmp) {
        const v = E.teleView;
        if (v && !v.fit) {
          E.fitS = Math.min(E.W / E.iw, E.H / E.ih);
          let sc = E.fitS;
          let cx = E.iw / 2;
          let cy = E.ih / 2;
          let matched = false;
          if (v.z && v.z > 0) {
            sc = E.fitS * v.z;
            if (v.cx !== undefined) cx = v.cx;
            if (v.cy !== undefined) cy = v.cy;
            matched = true;
          } else if (v.vw && v.vh && v.cx !== undefined && v.cy !== undefined) {
            sc = Math.min(E.W / v.vw, E.H / v.vh);
            cx = v.cx;
            cy = v.cy;
            matched = true;
          }
          if (matched) {
            E.view.s = sc;
            E.view.x = E.W / 2 - cx * sc;
            E.view.y = E.H / 2 - cy * sc;
            E.autoFit = false;
            draw();
          } else {
            fitView('fit');
          }
        } else {
          fitView('fit');
        }
      }
      draw();
      sendMsg({ t: 'size', w: window.innerWidth, h: window.innerHeight });
      return;
    }

    if (E.bmp) {
      if (E.view.s <= 0 || ((prevW === 0 || prevH === 0) && E.autoFit)) {
        fitView(E.lastFitMode);
      } else {
        const prevFitS = prevW > 0 && prevH > 0 ? Math.min(prevW / E.iw, prevH / E.ih) : E.fitS;
        const nextFitS = Math.min(E.W / E.iw, E.H / E.ih);
        const prevCx = prevW > 0 ? (prevW / 2 - E.view.x) / E.view.s : E.iw / 2;
        const prevCy = prevH > 0 ? (prevH / 2 - E.view.y) / E.view.s : E.ih / 2;
        E.fitS = nextFitS;
        if (E.autoFit) {
          fitView(E.lastFitMode);
          return;
        }
        if (prevFitS > 0 && nextFitS > 0) {
          E.view.s = E.view.s * (nextFitS / prevFitS);
        }
        E.view.x = E.W / 2 - prevCx * E.view.s;
        E.view.y = E.H / 2 - prevCy * E.view.s;
        syncZoom();
      }
    }
    draw();
  }, [draw, fitView, isTele, sendMsg, syncZoom]);

  // Initial setup: trap images, BroadcastChannel, WakeLock, resize, last map restore
  useEffect(() => {
    const E = eng.current;
    E.fx = E.fc.getContext('2d');
    for (const k of Object.keys(TRAP_IMG)) {
      const im = new Image();
      im.onload = () => draw();
      im.src = TRAP_IMG[k];
      E.trapImgs[k] = im;
    }

    // Channel
    E.bc = 'BroadcastChannel' in window ? new BroadcastChannel('niebla-tele') : null;
    let q = Promise.resolve();

    const applyMedia = (m: Record<string, unknown>) => {
      const a = E.anim;
      if (!a) return;
      a.paused = !!m.paused;
      if (!!m.pp !== a.pp && !a.ppBusy) setPingPong(!!m.pp);
      if (a.video) {
        const el = a.el as HTMLVideoElement;
        if (Number(m.speed) > 0) el.playbackRate = Number(m.speed);
        if (a.pp && a.buf) {
          if (typeof m.time === 'number' && Math.abs(a.ppPos - m.time) > 0.15) {
            a.ppPos = m.time;
            a.ppDir = m.dir === -1 ? -1 : 1;
          }
        } else if (!a.ppBusy) {
          if (a.paused) el.pause();
          else el.play().catch(() => {});
          if (!m.pp && typeof m.time === 'number' && Math.abs(el.currentTime - m.time) > 0.4) {
            el.currentTime = m.time;
          }
        }
      } else if (Number(m.speed) > 0) {
        const nextSpd = Math.round(clamp(Number(m.speed), 1, 5) * 10) / 10;
        if (a.speed !== nextSpd) {
          a.speed = nextSpd;
          a.nextAt = Math.min(a.nextAt, performance.now() + 16);
        }
      }
      a.force = true;
    };

    const applyTeleAudioState = async () => {
      const TA = teleAudioRef.current;
      const state = TA.lastPayload;
      if (!state) return;

      setBoltThunderVolume(state.masterMuted ? 0 : state.masterVolume);
      const [boltUnlocked, campUnlocked] = await Promise.all([
        unlockBoltAudio(),
        unlockCampfireAudio(),
      ]);
      syncBuiltinCampfireAudio();
      if (boltUnlocked && campUnlocked && state.tracks.length === 0) {
        setTeleAudioBlocked(false);
      }

      const desiredMap = new Map(state.tracks.map((tr) => [tr.id, tr]));
      for (const [id, el] of TA.els.entries()) {
        if (!desiredMap.has(id)) {
          el.pause();
          el.currentTime = 0;
          TA.lastSeq.delete(id);
        }
      }

      for (const tr of state.tracks) {
        let blob = TA.blobs.get(tr.id);
        if (!blob) {
          try {
            const rec = await dbGetAudio(tr.id);
            if (rec?.blob) {
              blob = rec.blob;
              TA.blobs.set(tr.id, blob);
            }
          } catch {
            // wait for audioblob
          }
        }
        if (!blob) continue;

        let el = TA.els.get(tr.id);
        if (!el) {
          const url = URL.createObjectURL(blob);
          TA.urls.set(tr.id, url);
          el = new Audio(url);
          el.preload = 'auto';
          const trackId = tr.id;
          el.addEventListener('ended', () => {
            if (!el!.loop) {
              sendMsg({ t: 'audioended', aid: trackId });
            }
          });
          TA.els.set(tr.id, el);
        }

        el.loop = !!tr.loop;
        el.volume = state.masterMuted
          ? 0
          : Math.max(0, Math.min(1, tr.volume * state.masterVolume));

        const prevSeq = TA.lastSeq.get(tr.id);
        const startPlay = () =>
          el!
            .play()
            .then(() => {
              setTeleAudioBlocked(false);
            })
            .catch((err) => {
              if (err && (err as Error).name === 'NotAllowedError') {
                setTeleAudioBlocked(true);
              }
            });

        if (prevSeq !== tr.triggerSeq) {
          TA.lastSeq.set(tr.id, tr.triggerSeq);
          el.currentTime = 0;
          startPlay();
        } else if (el.paused && !el.ended) {
          startPlay();
        }
      }
    };
    applyTeleAudioRef.current = applyTeleAudioState;

    const handleTeleMsg = async (m: Record<string, unknown>) => {
      if (m.t === 'map') {
        E.teleView = null;
        E.tokens = [];
        E.traps = [];
        E.effects = [];
        stopFxLoop();
        stopBurstLoop();
        E.tcur = null;
        await loadBlob(m.blob as Blob, {
          rot: (m.rot as number) || 0,
          kind: m.kind as MapKind,
          crop: m.crop as CropRect | null,
          mask: m.mask as Blob | null,
          pp: !!m.pp,
        });
        setTeleStatus((prev) => ({ ...prev, hasMap: true }));
      } else if (m.t === 'media') {
        applyMedia(m);
      } else if (m.t === 'fog' && E.bmp && E.fx) {
        const fb = await createImageBitmap(m.blob as Blob);
        E.fx.globalCompositeOperation = 'source-over';
        E.fx.clearRect(0, 0, E.fc.width, E.fc.height);
        E.fx.drawImage(fb, 0, 0, E.fc.width, E.fc.height);
        draw();
      } else if (m.t === 'stamp' && E.bmp) {
        for (const arr of m.list as Array<[number, number, number, number, ToolType]>) {
          stampAt(arr[0], arr[1], arr[2], arr[3], arr[4]);
        }
        draw();
      } else if (m.t === 'view') {
        E.teleView = m as typeof E.teleView;
        const v = E.teleView;
        if (E.bmp && v) {
          E.fitS = Math.min(E.W / E.iw, E.H / E.ih);
          if (v.fit) {
            fitView('fit');
          } else if (v.z && v.z > 0) {
            const sc = E.fitS * v.z;
            const cx = v.cx !== undefined ? v.cx : E.iw / 2;
            const cy = v.cy !== undefined ? v.cy : E.ih / 2;
            E.view.s = sc;
            E.view.x = E.W / 2 - cx * sc;
            E.view.y = E.H / 2 - cy * sc;
            E.autoFit = false;
            draw();
          } else if (v.vw && v.vh && v.cx !== undefined && v.cy !== undefined) {
            const sc = Math.min(E.W / v.vw, E.H / v.vh);
            E.view.s = sc;
            E.view.x = E.W / 2 - v.cx * sc;
            E.view.y = E.H / 2 - v.cy * sc;
            E.autoFit = false;
            draw();
          }
        }
      } else if (m.t === 'torch') {
        const p = m.p as number[] | null;
        E.torch =
          Array.isArray(p) && p.length === 4 ? { x: +p[0], y: +p[1], r: +p[2], soft: +p[3] } : null;
        draw();
      } else if (m.t === 'grid') {
        E.grid = { ...E.grid, ...(m.grid as GridConfig) };
        draw();
      } else if (m.t === 'iconblob') {
        try {
          const r = await loadImgFromBlob(m.blob as Blob);
          E.iconImgs.set(m.iid as string, r.im);
          draw();
        } catch {
          // ignore
        }
      } else if (m.t === 'cur') {
        const p = m.p as number[] | null;
        E.tcur = Array.isArray(p) && p.length === 2 ? { x: +p[0], y: +p[1] } : null;
        draw();
      } else if (m.t === 'traps') {
        E.traps = Array.isArray(m.list) ? (m.list as TrapRecord[]) : [];
        draw();
      } else if (m.t === 'trapburst' && m.trap) {
        spawnLocalTrapBurst(m.trap as TrapBurstPayload);
      } else if (m.t === 'tokens') {
        E.tokens = (m.list as TokenRecord[]).map((t, i) => ({ ...t, id: String(i) }));
        draw();
      } else if (m.t === 'fx') {
        if (Array.isArray(m.custom)) {
          for (const def of m.custom as CustomEffectDef[]) {
            registerCustomFxDef(def);
          }
        }
        const prevEffects = new Map(E.effects.map((x) => [x.id, x]));
        E.effects = [];
        if (Array.isArray(m.list)) {
          for (const ef of m.list as MapEffectRecord[]) {
            const rt = deserializeLayer(ef, E.fxTypes);
            if (rt) {
              const effId = ef.id || newId();
              const prev = prevEffects.get(effId);
              if (prev && prev.rt.type === rt.type) {
                rt.clock = prev.rt.clock;
              } else if (typeof ef.rtClock === 'number' && Number.isFinite(ef.rtClock)) {
                rt.clock = ef.rtClock;
              }
              E.effects.push({
                id: effId,
                screen: ef.screen === 'master' || ef.screen === 'tv' ? ef.screen : 'both',
                audioId: ef.audioId,
                audioEnabled: ef.audioEnabled,
                rt,
              });
            }
          }
        }
        const hasTeleBoltSound = E.effects.some(
          (eff) =>
            eff.rt.visible &&
            eff.rt.type === 'bolt' &&
            eff.audioEnabled !== false &&
            (!eff.audioId || eff.audioId === BUILTIN_BOLT_AUDIO_ID) &&
            (eff.screen === 'both' || eff.screen === 'tv')
        );
        if (!hasTeleBoltSound) stopAllBoltThunder();
        syncBuiltinCampfireAudio();
        ensureFxLoop();
        draw();
      } else if (m.t === 'audioblob') {
        const aid = String(m.aid || '');
        if (aid && m.blob) {
          teleAudioRef.current.blobs.set(aid, m.blob as Blob);
          if (teleAudioRef.current.lastPayload?.tracks.some((t) => t.id === aid)) {
            await applyTeleAudioState();
          }
        }
      } else if (m.t === 'audiostate') {
        const rawTracks = Array.isArray(m.tracks) ? (m.tracks as Array<Record<string, unknown>>) : [];
        teleAudioRef.current.lastPayload = {
          masterVolume: Number(m.masterVolume ?? 0.85),
          masterMuted: !!m.masterMuted,
          tracks: rawTracks.map((t) => ({
            id: String(t.id || ''),
            loop: !!t.loop,
            volume: Number(t.volume ?? 0.85),
            triggerSeq: Number(t.triggerSeq ?? 1),
          })),
        };
        await applyTeleAudioState();
      }
    };

    const handleDmMsg = async (m: Record<string, unknown>) => {
      if ((m.t === 'hello' || m.t === 'size') && Number(m.w) > 100 && Number(m.h) > 100) {
        const sz = { w: Math.round(Number(m.w)), h: Math.round(Number(m.h)) };
        E.tvSize = sz;
        saveCfg({ ...E.cfg, tv: sz });
      }
      if (m.t === 'hello') {
        if (!E.teleOk) {
          E.teleOk = true;
          E.ghost = true;
          setTeleOkUI(true);
          setGhostUI(true);
          showToast('Tele conectada. Los sonidos salen ahora por la tele.', 4500);
        }
        sendAll();
        draw();
      } else if (m.t === 'bye') {
        E.teleOk = false;
        const keepGhost = !isTele && deviceModeRef.current === 'pc';
        E.ghost = keepGhost;
        E.sentAudios.clear();
        setTeleOkUI(false);
        setGhostUI(keepGhost);
        draw();
        showToast('Tele desconectada. El sonido vuelve a este dispositivo.');
      } else if (m.t === 'audioended') {
        const aid = String(m.aid || '');
        if (aid) markRemoteEndedRef.current(aid);
      }
    };

    const onMsg = (m: unknown) => {
      if (!m || typeof m !== 'object') return;
      const msg = m as Record<string, unknown>;
      const role = isTele ? 'tele' : 'dm';
      if (!msg.id || msg.from === role || !msg.t) return;
      const id = String(msg.id);
      if (E.seen.has(id)) return;
      E.seen.add(id);
      if (E.seen.size > 500) E.seen.delete(E.seen.values().next().value!);
      q = q
        .then(() => (isTele ? handleTeleMsg(msg) : handleDmMsg(msg)))
        .catch(() => {});
    };

    if (E.bc) E.bc.onmessage = (e) => onMsg(e.data);
    const onWinMsg = (e: MessageEvent) => onMsg(e.data);
    window.addEventListener('message', onWinMsg);

    const onFs = () => {
      if (isTele) {
        setTeleStatus((prev) => ({ ...prev, full: !!document.fullscreenElement }));
        resize();
        window.setTimeout(resize, 60);
        window.setTimeout(resize, 200);
        window.setTimeout(resize, 450);
      } else {
        const nowFsTv = !!(E.teleFrame && document.fullscreenElement === E.teleFrame);
        const wasFsTv = E.fsTvActive;
        E.fsTvActive = nowFsTv;
        setFsTvUI(nowFsTv);
        if (wasFsTv && !nowFsTv && E.teleFrame && !E.teleWin) {
          try {
            E.teleFrame.remove();
          } catch {
            // ignore
          }
          E.teleFrame = null;
          E.sentAudios.clear();
          if (E.teleOk) {
            E.teleOk = false;
            const keepGhost = !isTele && deviceModeRef.current === 'pc';
            E.ghost = keepGhost;
            setTeleOkUI(false);
            setGhostUI(keepGhost);
            draw();
            showToast('Tele desconectada. El sonido vuelve a este dispositivo.', 2800);
          }
        }
      }
    };
    document.addEventListener('fullscreenchange', onFs);

    const ro = new ResizeObserver(() => resize());
    if (stageRef.current) ro.observe(stageRef.current);
    window.addEventListener('resize', resize);

    let helloTimer = 0;
    let teleCheckTimer = 0;
    let mediaSyncTimer = 0;
    if (isTele) {
      document.title = 'Niebla · Tele';
      sendMsg({ t: 'hello', w: window.innerWidth, h: window.innerHeight });
      helloTimer = window.setInterval(() => {
        if (!E.bmp) sendMsg({ t: 'hello', w: window.innerWidth, h: window.innerHeight });
      }, 2500);
    } else {
      teleCheckTimer = window.setInterval(() => {
        if (E.teleOk && E.teleWin && E.teleWin.closed) {
          E.teleOk = false;
          const keepGhost = deviceModeRef.current === 'pc';
          E.ghost = keepGhost;
          E.sentAudios.clear();
          setTeleOkUI(false);
          setGhostUI(keepGhost);
          draw();
          showToast('Tele desconectada. El sonido vuelve a este dispositivo.', 2800);
        }
      }, 1500);
      mediaSyncTimer = window.setInterval(() => {
        if (E.anim?.video && !E.anim.paused && E.teleOk) sendMedia();
      }, 3000);

      // Seed preset animated map if needed, then restore previous map if no explicit openMapRequest
      if (!openMapRequest) {
        ensureVolcanicDragonsPreset()
          .then(async ({ freshlySeeded }) => {
            try {
              const lastId = localStorage.getItem('niebla.last');
              if (!lastId) return;
              await loadCustomFxLib();
              const rec = await dbGetMap(lastId);
              if (rec && !E.bmp) {
                const ok = await loadBlob(rec.blob, rec);
                if (ok) {
                  E.curRec = rec;
                  showToast(
                    freshlySeeded
                      ? `Mapa animado cargado: ${rec.name}`
                      : 'Mapa anterior recuperado con su niebla',
                    3000
                  );
                }
              }
            } catch {
              // ignore
            }
          })
          .catch(() => {});
      }
    }

    // WakeLock
    const keepAwake = () => {
      try {
        if ('wakeLock' in navigator) navigator.wakeLock.request('screen').catch(() => {});
      } catch {
        // ignore
      }
    };
    keepAwake();
    const onVis = () => {
      if (document.visibilityState === 'visible') keepAwake();
    };
    document.addEventListener('visibilitychange', onVis);

    const onPageHide = () => {
      if (isTele) sendMsg({ t: 'bye' });
    };
    window.addEventListener('pagehide', onPageHide);

    resize();

    const teleAudioSnap = teleAudioRef.current;
    return () => {
      stopAnim();
      stopFxLoop();
      stopBurstLoop();
      for (const el of teleAudioSnap.els.values()) {
        el.pause();
        el.removeAttribute('src');
      }
      teleAudioSnap.els.clear();
      for (const u of teleAudioSnap.urls.values()) URL.revokeObjectURL(u);
      teleAudioSnap.urls.clear();
      teleAudioSnap.blobs.clear();
      teleAudioSnap.lastSeq.clear();
      ro.disconnect();
      window.removeEventListener('resize', resize);
      E.bc?.close();
      window.removeEventListener('message', onWinMsg);
      document.removeEventListener('fullscreenchange', onFs);
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('pagehide', onPageHide);
      window.clearInterval(helloTimer);
      window.clearInterval(teleCheckTimer);
      window.clearInterval(mediaSyncTimer);
    };
  }, []);

  // Unlock Web Audio context on first user gesture (Master & Tele) and TV popup tracks if blocked
  useEffect(() => {
    const unlock = () => {
      void Promise.all([
        unlockBoltAudio(),
        unlockCampfireAudio(),
        unlockTrapAudio(),
      ]).then(([boltOk, campOk, alarmOk]) => {
        if (boltOk && campOk && alarmOk && isTele && teleAudioBlocked) {
          setTeleAudioBlocked(false);
        }
      });
      if (isTele && teleAudioBlocked) {
        void applyTeleAudioRef.current();
      }
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, [isTele, teleAudioBlocked]);

  // Re-measure when active, deviceMode or panels toggle
  useEffect(() => {
    if (!isTele && !active) return;
    resize();
    draw();
  }, [
    active,
    deviceMode,
    cfg.tool,
    hasMap,
    drawerHidden,
    audioOpen,
    audioHidden,
    gridOpen,
    gridHidden,
    pcMenuPanel,
    resize,
    draw,
    isTele,
  ]);

  // Keep PC Master in translucent fog mode by default (TV stays opaque)
  useEffect(() => {
    if (isTele) {
      eng.current.ghost = false;
      setGhostUI(false);
      return;
    }
    if (deviceMode === 'pc') {
      eng.current.ghost = true;
      setGhostUI(true);
      draw();
    }
  }, [deviceMode, draw, isTele]);

  // Keyboard shortcuts (PC / external keyboard)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!isTele && !active) return;
      const E = eng.current;
      if (cutOpen || freeOpen || helpOpen) return;
      const tg = (e.target as HTMLElement)?.tagName;
      const inp = e.target as HTMLInputElement;
      if (
        (tg === 'INPUT' && inp.type !== 'range' && inp.type !== 'checkbox') ||
        tg === 'TEXTAREA' ||
        tg === 'SELECT'
      ) {
        return;
      }
      if (isTele) {
        if (e.key.toLowerCase() === 'f' || e.key === 'Enter') toggleFull();
        return;
      }
      if (e.key === 'Escape') {
        if (E.moving) {
          // cancel move
          const m = E.moving;
          E.moving = null;
          E.hiT = null;
          if (m.dupe) {
            if (m.kind === 'trap') E.traps = E.traps.filter((t) => t !== m.obj);
            else E.tokens = E.tokens.filter((t) => t !== m.obj);
          } else {
            m.obj.x = m.ox;
            m.obj.y = m.oy;
          }
          setTrapsUI([...E.traps]);
          setTokensUI([...E.tokens]);
          draw();
          showToast('Cancelado', 1200);
          return;
        }
        if (ctxMenu) {
          setCtxMenu(null);
          E.hiT = null;
          draw();
          return;
        }
        if (E.torchFollow || E.torch) {
          E.torchFollow = false;
          E.torch = null;
          draw();
          return;
        }
        if (E.fxLasso) {
          E.fxLasso = null;
          draw();
          return;
        }
        if (E.armedFxType) {
          E.armedFxType = null;
          setArmedFxType(null);
          draw();
          return;
        }
      }
      if (e.code === 'Numpad0') {
        e.preventDefault();
        selectTool('torch');
        return;
      }
      const k = e.key.toLowerCase();
      if (e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey && k.startsWith('arrow')) {
        e.preventDefault();
        const mapDir: Record<string, ToolType> = {
          arrowup: 'reveal',
          arrowdown: 'pan',
          arrowright: 'traps',
          arrowleft: 'icons',
        };
        if (mapDir[k]) selectTool(mapDir[k]);
        return;
      }
      if ((e.ctrlKey || e.metaKey) && k === 'z') {
        e.preventDefault();
        undo();
        return;
      }
      if (e.altKey && !e.ctrlKey && !e.metaKey && /^Digit[1-9]$/.test(e.code) && E.layerSet) {
        const r = E.layerSet.recs[Number(e.code.slice(5)) - 1];
        if (r) {
          e.preventDefault();
          switchLayer(r.id);
        }
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      if (k === ' ') {
        E.spaceDown = true;
        e.preventDefault();
      } else if (k === 'f') toggleFull();
      else if (k === 't') sendToTV();
      else if (k === 'r') rotateMap(1);
      else if (k === '1') selectTool('reveal');
      else if (k === '2') selectTool('cover');
      else if (k === '3') selectTool('pan');
      else if (k === '4') selectTool('traps');
      else if (k === '5') selectTool('icons');
      else if (k === '6') selectTool('effects');
      else if ((e.key === 'Delete' || e.key === 'Backspace') && E.cfg.tool === 'effects' && E.selFxId) {
        e.preventDefault();
        E.effects = E.effects.filter((ef) => ef.id !== E.selFxId);
        E.selFxId = null;
        setSelFxId(null);
        syncEffectsUI();
        saveMeta();
        draw();
        return;
      }
      else if (k === '0') fitView('fit');
      else if (k === '9') fitView('fill');
      else if (k === '+' || k === '=') zoomAt(E.W / 2, E.H / 2, 1.15);
      else if (k === '-' || k === '_') zoomAt(E.W / 2, E.H / 2, 1 / 1.15);
      else if (k === '[') {
        saveCfg({ ...E.cfg, brush: clamp(E.cfg.brush - 10, 15, 300) });
        draw();
      } else if (k === ']') {
        saveCfg({ ...E.cfg, brush: clamp(E.cfg.brush + 10, 15, 300) });
        draw();
      } else if (k === 'o') triggerOpenFile();
      else if (k === 'p') togglePlay();
      else if (k === 'b') {
        if (E.anim) {
          setPingPong(!E.anim.pp).then(() => {
            if (E.curRec && E.anim) {
              E.curRec.pp = !!E.anim.pp;
              saveMeta();
            }
            sendMedia();
          });
        }
      } else if (k === 'm') onOpenMapsModal('maps');
      else if (k === 'arrowleft' && E.cfg.tool === 'pan') panBy(60, 0);
      else if (k === 'arrowright' && E.cfg.tool === 'pan') panBy(-60, 0);
      else if (k === 'arrowup' && E.cfg.tool === 'pan') panBy(0, 60);
      else if (k === 'arrowdown' && E.cfg.tool === 'pan') panBy(0, -60);
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === ' ') eng.current.spaceDown = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [
    active,
    ctxMenu,
    cutOpen,
    draw,
    fitView,
    freeOpen,
    helpOpen,
    isTele,
    onOpenMapsModal,
    panBy,
    rotateMap,
    saveCfg,
    saveMeta,
    selectTool,
    sendMedia,
    sendToTV,
    setPingPong,
    showToast,
    toggleFull,
    undo,
    zoomAt,
  ]);

  // Switch layer
  const switchLayer = async (id: string) => {
    const E = eng.current;
    if (E.switching || !E.curRec || E.curRec.id === id) return;
    E.switching = true;
    try {
      await Promise.race([flushCurrent(), new Promise((r) => setTimeout(r, 4000))]);
      await openSaved(id);
    } catch {
      showToast('No se pudo cambiar de capa', 3000);
    }
    E.switching = false;
  };

  const applyLayerOrderIds = async (orderedLayerIds: string[]) => {
    const E = eng.current;
    const setId = E.layerSet?.setId || E.curRec?.setId;
    if (!setId) return;
    try {
      const all = (await dbAllMaps())
        .filter((r) => r.setId === setId)
        .sort((a, b) => (a.layer || 0) - (b.layer || 0));
      const byId = new Map(all.map((r) => [r.id, r]));
      const reordered: MapRecord[] = [];
      for (const id of orderedLayerIds) {
        const rec = byId.get(id);
        if (rec) reordered.push(rec);
      }
      for (const rec of all) {
        if (!orderedLayerIds.includes(rec.id)) reordered.push(rec);
      }
      const baseTs = Date.now();
      const updated = reordered.map((rec, idx) => {
        const nextLayer = idx + 1;
        const baseSet = rec.setName || rec.name.replace(/\s*·\s*capa\s+\d+$/i, '');
        const nextName = /\s*·\s*capa\s+\d+$/i.test(rec.name)
          ? `${baseSet} · capa ${nextLayer}`
          : rec.name;
        return {
          ...rec,
          layer: nextLayer,
          name: nextName,
          updated: baseTs + nextLayer,
        };
      });
      await Promise.all(updated.map((r) => dbPutMap(r)));
      if (E.curRec) {
        const curUpdated = updated.find((r) => r.id === E.curRec!.id);
        if (curUpdated) {
          E.curRec.layer = curUpdated.layer;
          E.curRec.name = curUpdated.name;
        }
      }
      await refreshLayers(E.curRec || updated[0]);
    } catch {
      showToast('No se pudo actualizar el orden de las capas', 2500);
    }
  };

  const moveLayerInOrder = (id: string, dir: -1 | 1) => {
    const list = layersUI?.recs;
    if (!list || list.length < 2) return;
    const ids = list.map((r) => r.id);
    const idx = ids.indexOf(id);
    const nextIdx = idx + dir;
    if (idx < 0 || nextIdx < 0 || nextIdx >= ids.length) return;
    [ids[idx], ids[nextIdx]] = [ids[nextIdx], ids[idx]];
    void applyLayerOrderIds(ids);
  };

  const handleLayerOrderTap = (id: string) => {
    const list = layersUI?.recs;
    if (!list || list.length < 2) return;
    if (!layerSwapPickId) {
      setLayerSwapPickId(id);
      return;
    }
    if (layerSwapPickId === id) {
      setLayerSwapPickId(null);
      return;
    }
    const ids = list.map((r) => r.id);
    const ia = ids.indexOf(layerSwapPickId);
    const ib = ids.indexOf(id);
    setLayerSwapPickId(null);
    if (ia >= 0 && ib >= 0) {
      [ids[ia], ids[ib]] = [ids[ib], ids[ia]];
      void applyLayerOrderIds(ids);
    }
  };

  // Media Play/Pause
  const togglePlay = () => {
    const a = eng.current.anim;
    if (!a) return;
    a.paused = !a.paused;
    if (a.video && !a.pp && !a.ppBusy) {
      const el = a.el as HTMLVideoElement;
      if (a.paused) el.pause();
      else el.play().catch(() => {});
    }
    a.force = true;
    syncMediaUI();
    sendMedia();
  };

  // Hit testing & canvas pointer handlers
  const snapPos = (o: { x: number; y: number }) => {
    const E = eng.current;
    if (E.grid.on && E.grid.snap) {
      o.x = E.grid.ox + (Math.floor((o.x - E.grid.ox) / E.grid.size) + 0.5) * E.grid.size;
      o.y = E.grid.oy + (Math.floor((o.y - E.grid.oy) / E.grid.size) + 0.5) * E.grid.size;
    }
  };

  const hitToken = (px: number, py: number): TokenRecord | null => {
    const E = eng.current;
    for (let i = E.tokens.length - 1; i >= 0; i--) {
      const t = E.tokens[i];
      const half = Math.max((t.size * E.view.s) / 2, 14);
      if (
        Math.abs(E.view.x + t.x * E.view.s - px) <= half &&
        Math.abs(E.view.y + t.y * E.view.s - py) <= half
      ) {
        return t;
      }
    }
    return null;
  };

  const hitTokenVisible = (px: number, py: number): TokenRecord | null => {
    const E = eng.current;
    for (let i = E.tokens.length - 1; i >= 0; i--) {
      const t = E.tokens[i];
      const half = Math.max((t.size * E.view.s) / 2, 14);
      if (
        Math.abs(E.view.x + t.x * E.view.s - px) > half ||
        Math.abs(E.view.y + t.y * E.view.s - py) > half
      ) {
        continue;
      }
      let alpha = 0;
      try {
        alpha =
          E.fx?.getImageData(
            Math.floor(clamp(t.x * E.fs, 0, E.fc.width - 1)),
            Math.floor(clamp(t.y * E.fs, 0, E.fc.height - 1)),
            1,
            1
          ).data[3] ?? 0;
      } catch {
        alpha = 0;
      }
      if (E.ghost || tokTop(t) || alpha < 140) return t;
    }
    return null;
  };

  const hitAny = (
    px: number,
    py: number
  ): { kind: 'trap'; obj: TrapRecord } | { kind: 'token'; obj: TokenRecord } | null => {
    const E = eng.current;
    if (E.showTraps) {
      for (let i = E.traps.length - 1; i >= 0; i--) {
        const t = E.traps[i];
        const R = Math.max(trapSize() * (t.scale || 1) * 0.64 + 6, 20);
        if (Math.hypot(E.view.x + t.x * E.view.s - px, E.view.y + t.y * E.view.s - py) <= R) {
          return { kind: 'trap', obj: t };
        }
      }
    }
    const tk = hitToken(px, py);
    return tk ? { kind: 'token', obj: tk } : null;
  };

  const hitEffectHandle = (
    px: number,
    py: number
  ): { id: string; mode: 'nw' | 'ne' | 'sw' | 'se' } | null => {
    const E = eng.current;
    if (!E.selFxId || !E.showFxBounds) return null;
    const eff = E.effects.find((f) => f.id === E.selFxId);
    if (!eff) return null;
    const sx = E.view.x + eff.rt.x * E.view.s;
    const sy = E.view.y + eff.rt.y * E.view.s;
    const sw = eff.rt.w * E.view.s;
    const sh = eff.rt.h * E.view.s;
    const corners: Array<{ mode: 'nw' | 'ne' | 'sw' | 'se'; x: number; y: number }> = [
      { mode: 'nw', x: sx, y: sy },
      { mode: 'ne', x: sx + sw, y: sy },
      { mode: 'sw', x: sx, y: sy + sh },
      { mode: 'se', x: sx + sw, y: sy + sh },
    ];
    for (const c of corners) {
      if (Math.hypot(px - c.x, py - c.y) <= 16) {
        return { id: eff.id, mode: c.mode };
      }
    }
    return null;
  };

  const hitEffect = (px: number, py: number) => {
    const E = eng.current;
    const inPoly = (x: number, y: number, pts: Array<[number, number]>) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [xi, yi] = pts[i];
        const [xj, yj] = pts[j];
        if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi + 1e-9) + xi) {
          inside = !inside;
        }
      }
      return inside;
    };
    let bboxFallback: (typeof E.effects)[number] | null = null;
    for (let i = E.effects.length - 1; i >= 0; i--) {
      const eff = E.effects[i];
      const sx = E.view.x + eff.rt.x * E.view.s;
      const sy = E.view.y + eff.rt.y * E.view.s;
      const sw = eff.rt.w * E.view.s;
      const sh = eff.rt.h * E.view.s;
      if (px >= sx - 6 && px <= sx + sw + 6 && py >= sy - 6 && py <= sy + sh + 6) {
        if (!bboxFallback) bboxFallback = eff;
        if (eff.rt.path?.strokes?.length) {
          const lx = ((px - sx) / Math.max(1, sw)) * eff.rt.path.w0;
          const ly = ((py - sy) / Math.max(1, sh)) * eff.rt.path.h0;
          if (eff.rt.path.strokes.some((st) => st.pts.length >= 3 && inPoly(lx, ly, st.pts))) {
            return eff;
          }
        } else {
          return eff;
        }
      }
    }
    return bboxFallback;
  };

  const openCtxFor = (
    h: { kind: 'trap'; obj: TrapRecord } | { kind: 'token'; obj: TokenRecord },
    clientX: number,
    clientY: number
  ) => {
    const E = eng.current;
    E.hiT = h;
    let title = '';
    if (h.kind === 'trap') {
      title = `⚠ ${h.obj.name || 'Trampa'}`;
    } else {
      const m = E.iconMeta.get(h.obj.iconId);
      const base = m ? m.name.charAt(0).toUpperCase() + m.name.slice(1) : 'Icono';
      title = `🏷 ${base}${h.obj.label ? ' · ' + h.obj.label : ''}`;
    }
    setCtxMenu({
      kind: h.kind,
      objId: h.obj.id,
      title,
      rot: h.obj.rot || 0,
      top: h.kind === 'token' ? tokTop(h.obj) : false,
      state: h.kind === 'trap' ? h.obj.state : undefined,
      x: Math.max(8, Math.min(clientX, window.innerWidth - 230)),
      y: Math.max(8, Math.min(clientY, window.innerHeight - 360)),
    });
    draw();
  };

  const handleCtxAction = (act: string) => {
    if (!ctxMenu) return;
    const E = eng.current;
    const isTrap = ctxMenu.kind === 'trap';
    const obj = isTrap
      ? E.traps.find((t) => t.id === ctxMenu.objId)
      : E.tokens.find((t) => t.id === ctxMenu.objId);
    if (!obj) {
      setCtxMenu(null);
      E.hiT = null;
      return;
    }

    if (act === 'move') {
      E.moveStartT = 0;
      E.moving = { kind: ctxMenu.kind, obj, ox: obj.x, oy: obj.y, dupe: false };
      E.hiT = { kind: ctxMenu.kind, obj };
      setCtxMenu(null);
      showToast('Toca o haz clic donde quieras colocarlo.', 4000);
      if (E.mouse) {
        let x = clamp((E.mouse.x - E.view.x) / E.view.s, 0, E.iw);
        let y = clamp((E.mouse.y - E.view.y) / E.view.s, 0, E.ih);
        const o = { x, y };
        snapPos(o);
        obj.x = Math.round(o.x * 10) / 10;
        obj.y = Math.round(o.y * 10) / 10;
      }
      draw();
      return;
    }

    if (act === 'dup') {
      const c = { ...obj, id: newId() };
      const off =
        E.grid.on && E.grid.snap
          ? E.grid.size
          : Math.round(!isTrap ? (obj as TokenRecord).size * 0.8 : 44 / E.view.s);
      c.x = clamp(obj.x + off, 0, E.iw);
      if (isTrap) {
        (c as TrapRecord).state = 'armed';
        E.traps.push(c as TrapRecord);
        setTrapsUI([...E.traps]);
      } else {
        E.tokens.push(c as TokenRecord);
        setTokensUI([...E.tokens]);
      }
      E.moving = { kind: ctxMenu.kind, obj: c, ox: c.x, oy: c.y, dupe: true };
      E.hiT = { kind: ctxMenu.kind, obj: c };
      setCtxMenu(null);
      draw();
      return;
    }

    if (act === 'del') {
      if (isTrap) {
        E.traps = E.traps.filter((t) => t !== obj);
        if (E.selId === obj.id) {
          E.selId = null;
          setSelTrapId(null);
        }
        setTrapsUI([...E.traps]);
      } else {
        E.tokens = E.tokens.filter((t) => t !== obj);
        if (E.selTokId === obj.id) {
          E.selTokId = null;
          setSelTokId(null);
        }
        setTokensUI([...E.tokens]);
      }
      saveMeta();
      setCtxMenu(null);
      E.hiT = null;
      draw();
      showToast('Eliminado', 1500);
      return;
    }

    if (act === 'toggleTrap' && isTrap) {
      const tr = obj as TrapRecord;
      const activating = tr.state !== 'sprung';
      tr.state = activating ? 'sprung' : 'armed';
      if (activating) {
        triggerTrapBurst(tr);
      }
      saveMeta();
      setTrapsUI([...E.traps]);
      setCtxMenu(null);
      E.hiT = null;
      draw();
      showToast(
        activating
          ? 'Trampa activada y visible en la tele.'
          : 'Trampa oculta en la tele (armada).',
        2000
      );
      return;
    }

    if (act === 'rot') {
      obj.rot = ((obj.rot || 0) + 45) % 360;
    } else if (act === 'top' && !isTrap) {
      const tk = obj as TokenRecord;
      tk.top = !tokTop(tk);
    } else if (act === 'up' || act === 'down') {
      const f = act === 'up' ? 1.2 : 1 / 1.2;
      if (!isTrap) {
        const tk = obj as TokenRecord;
        tk.size = clamp(
          Math.round(tk.size * f),
          8,
          Math.max(60, Math.round(Math.max(E.iw, E.ih) / 3))
        );
      } else {
        const tr = obj as TrapRecord;
        tr.scale = Math.round(clamp((tr.scale || 1) * f, 0.5, 3.5) * 100) / 100;
      }
    }

    saveMeta();
    if (isTrap) setTrapsUI([...E.traps]);
    else setTokensUI([...E.tokens]);
    setCtxMenu((prev) =>
      prev
        ? {
            ...prev,
            rot: obj.rot || 0,
            top: !isTrap ? tokTop(obj as TokenRecord) : false,
            state: isTrap ? (obj as TrapRecord).state : undefined,
          }
        : null
    );
    draw();
  };

  // Canvas pointer events
  const getCanvasXY = (clientX: number, clientY: number) => {
    const r = canvasRef.current!.getBoundingClientRect();
    return { x: clientX - r.left, y: clientY - r.top };
  };

  const onCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (isTele) {
      if (!document.fullscreenElement) toggleFull();
      return;
    }
    const E = eng.current;
    const cv = canvasRef.current!;
    cv.setPointerCapture(e.pointerId);
    const pt = getCanvasXY(e.clientX, e.clientY);
    E.ptrs.set(e.pointerId, pt);
    E.mouse = pt;
    if (!E.bmp) return;

    if (ctxMenu) {
      setCtxMenu(null);
      E.hiT = null;
      E.ptrs.delete(e.pointerId);
      draw();
      return;
    }

    if (E.moving) {
      E.ptrs.delete(e.pointerId);
      if (e.button === 2) {
        const m = E.moving;
        E.moving = null;
        E.hiT = null;
        if (m.dupe) {
          if (m.kind === 'trap') E.traps = E.traps.filter((t) => t !== m.obj);
          else E.tokens = E.tokens.filter((t) => t !== m.obj);
        } else {
          m.obj.x = m.ox;
          m.obj.y = m.oy;
        }
        setTrapsUI([...E.traps]);
        setTokensUI([...E.tokens]);
        draw();
        return;
      }
      if (E.moveStartT && performance.now() - E.moveStartT < 400 && !E.moving.dupe) {
        const mo = E.moving;
        E.moveStartT = 0;
        E.moving = null;
        E.hiT = null;
        mo.obj.x = mo.ox;
        mo.obj.y = mo.oy;
        if (mo.kind === 'trap') {
          selectTool('traps');
          E.selId = mo.obj.id;
          setSelTrapId(mo.obj.id);
        } else {
          selectTool('icons');
          E.selTokId = mo.obj.id;
          setSelTokId(mo.obj.id);
        }
        draw();
        return;
      }
      const o = E.moving.obj;
      const p = { x: clamp((pt.x - E.view.x) / E.view.s, 0, E.iw), y: clamp((pt.y - E.view.y) / E.view.s, 0, E.ih) };
      snapPos(p);
      o.x = Math.round(p.x * 10) / 10;
      o.y = Math.round(p.y * 10) / 10;
      const wasTok = E.moving.kind === 'token';
      E.moving = null;
      E.hiT = null;
      saveMeta();
      if (wasTok && E.cfg.tool !== 'icons') {
        E.selTokId = null;
        setSelTokId(null);
      }
      setTrapsUI([...E.traps]);
      setTokensUI([...E.tokens]);
      draw();
      showToast('Colocado', 1200);
      return;
    }

    if (e.button === 2) {
      const h = hitAny(pt.x, pt.y);
      if (h) {
        E.ptrs.delete(e.pointerId);
        openCtxFor(h, e.clientX, e.clientY);
        return;
      }
    }

    // Long press on touch for context menu
    window.clearTimeout(E.longPressT);
    if (e.pointerType !== 'mouse' && E.ptrs.size === 1) {
      const h = hitAny(pt.x, pt.y);
      if (h) {
        const cx = e.clientX;
        const cy = e.clientY;
        E.longPressT = window.setTimeout(() => {
          if (
            E.downInfo &&
            Math.hypot(pt.x - E.downInfo.x, pt.y - E.downInfo.y) < 10 &&
            E.ptrs.size === 1
          ) {
            E.painting = false;
            E.panning = null;
            E.dragTok = null;
            openCtxFor(h, cx, cy);
          }
        }, 520);
      }
    }

    if (E.cfg.tool === 'torch' && e.button === 0 && !E.spaceDown) {
      E.ptrs.delete(e.pointerId);
      if (!E.torchFollow) {
        E.torchFollow = true;
        E.torch = {
          x: (pt.x - E.view.x) / E.view.s,
          y: (pt.y - E.view.y) / E.view.s,
          r: E.cfg.brush / E.view.s,
          soft: E.cfg.soft,
        };
        draw();
      } else {
        const ix = (pt.x - E.view.x) / E.view.s;
        const iy = (pt.y - E.view.y) / E.view.s;
        const r = E.cfg.brush / E.view.s;
        pushHist();
        stampAt(ix, iy, r, E.cfg.soft, 'reveal');
        E.outStamps.push([
          Math.round(ix * 10) / 10,
          Math.round(iy * 10) / 10,
          Math.round(r * 10) / 10,
          E.cfg.soft,
          'reveal',
        ]);
        flushStamps();
        saveFogSoon();
        E.torchFollow = false;
        E.torch = null;
        draw();
      }
      return;
    }

    const nowT = performance.now();
    if (
      E.cfg.tool !== 'effects' &&
      e.button === 0 &&
      E.ptrs.size === 1 &&
      E.lastTap &&
      nowT - E.lastTap.t < 380 &&
      Math.hypot(pt.x - E.lastTap.x, pt.y - E.lastTap.y) < 30
    ) {
      const hobj = hitAny(pt.x, pt.y);
      if (hobj) {
        if (E.lastAct && nowT - E.lastAct.t < 700) {
          try {
            E.lastAct.undo();
          } catch {
            // ignore
          }
        }
        E.lastTap = null;
        E.lastAct = null;
        E.downInfo = null;
        E.painting = false;
        E.lastStroke = null;
        E.ptrs.delete(e.pointerId);
        if (hobj.kind === 'trap') {
          selectTool('traps');
          E.selId = hobj.obj.id;
          setSelTrapId(hobj.obj.id);
        } else {
          selectTool('icons');
          E.selTokId = hobj.obj.id;
          setSelTokId(hobj.obj.id);
        }
        draw();
        return;
      }
      if (E.cfg.tool === 'pan') {
        E.lastTap = null;
        E.lastAct = null;
        E.downInfo = null;
        E.painting = false;
        E.lastStroke = null;
        E.panning = { x: pt.x, y: pt.y, vx: E.view.x, vy: E.view.y, click: false };
        draw();
        return;
      }
    }

    E.downInfo = { x: pt.x, y: pt.y, t: nowT };
    if (e.button === 0 && (E.cfg.tool === 'reveal' || E.cfg.tool === 'cover') && !E.spaceDown) {
      const tk = hitTokenVisible(pt.x, pt.y);
      if (tk) {
        E.ptrs.delete(e.pointerId);
        E.selTokId = tk.id;
        setSelTokId(tk.id);
        E.moving = { kind: 'token', obj: tk, ox: tk.x, oy: tk.y, dupe: false };
        E.hiT = { kind: 'token', obj: tk };
        E.moveStartT = performance.now();
        draw();
        return;
      }
    }

    if (E.ptrs.size >= 2) {
      window.clearTimeout(E.longPressT);
      E.painting = false;
      E.panning = null;
      E.dragTok = null;
      E.dragFx = null;
      E.fxLasso = null;
      E.lastStroke = null;
      E.pinch = null;
      return;
    }

    const forcePan = E.cfg.tool === 'pan';
    const fxMode = E.cfg.tool === 'effects' && !forcePan;
    const trapMode = (E.cfg.tool === 'traps' || E.cfg.tool === 'icons') && !forcePan;
    const hit = E.cfg.tool === 'icons' && !forcePan && e.button === 0 ? hitToken(pt.x, pt.y) : null;
    const fxHandle = fxMode && !E.armedFxType && e.button === 0 ? hitEffectHandle(pt.x, pt.y) : null;
    const fxHit = fxMode && !fxHandle && !E.armedFxType && e.button === 0 ? hitEffect(pt.x, pt.y) : null;

    if (fxHandle) {
      const eff = E.effects.find((f) => f.id === fxHandle.id);
      if (eff) {
        E.dragFx = {
          id: eff.id,
          mode: fxHandle.mode,
          startX: pt.x,
          startY: pt.y,
          orig: { x: eff.rt.x, y: eff.rt.y, w: eff.rt.w, h: eff.rt.h },
        };
      }
    } else if (fxHit) {
      E.selFxId = fxHit.id;
      setSelFxId(fxHit.id);
      E.dragFx = {
        id: fxHit.id,
        mode: 'move',
        startX: pt.x,
        startY: pt.y,
        orig: { x: fxHit.rt.x, y: fxHit.rt.y, w: fxHit.rt.w, h: fxHit.rt.h },
      };
    } else if (fxMode) {
      // Keep the map image fixed while placing/editing effects
      if (e.button === 0) {
        if (E.armedFxType) {
          const ix = clamp((pt.x - E.view.x) / E.view.s, 0, E.iw);
          const iy = clamp((pt.y - E.view.y) / E.view.s, 0, E.ih);
          E.fxLasso = [[ix, iy]];
        } else {
          E.selFxId = null;
          setSelFxId(null);
        }
      }
    } else if (hit) {
      E.selTokId = hit.id;
      setSelTokId(hit.id);
      E.dragTok = {
        id: hit.id,
        dx: (pt.x - E.view.x) / E.view.s - hit.x,
        dy: (pt.y - E.view.y) / E.view.s - hit.y,
      };
    } else if (forcePan) {
      E.panning = { x: pt.x, y: pt.y, vx: E.view.x, vy: E.view.y, click: false };
    } else if (trapMode && e.button === 0) {
      E.panning = { x: pt.x, y: pt.y, vx: E.view.x, vy: E.view.y, click: true, noPan: true };
    } else if (e.button === 0 && (E.cfg.tool === 'reveal' || E.cfg.tool === 'cover')) {
      pushHist();
      E.painting = true;
      E.lastStroke = null;
      const ix = (pt.x - E.view.x) / E.view.s;
      const iy = (pt.y - E.view.y) / E.view.s;
      const rImg = E.cfg.brush / E.view.s;
      stampAt(ix, iy, rImg, E.cfg.soft, E.cfg.tool);
      E.outStamps.push([
        Math.round(ix * 10) / 10,
        Math.round(iy * 10) / 10,
        Math.round(rImg * 10) / 10,
        E.cfg.soft,
        E.cfg.tool,
      ]);
      E.lastStroke = [ix, iy];
      flushStamps();
    }
    draw();
  };

  const onCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (isTele) return;
    const E = eng.current;
    const pt = getCanvasXY(e.clientX, e.clientY);
    E.mouse = pt;
    if (E.downInfo && Math.hypot(pt.x - E.downInfo.x, pt.y - E.downInfo.y) >= 8) {
      window.clearTimeout(E.longPressT);
    }
    if (E.torchFollow) {
      E.torch = {
        x: (pt.x - E.view.x) / E.view.s,
        y: (pt.y - E.view.y) / E.view.s,
        r: E.cfg.brush / E.view.s,
        soft: E.cfg.soft,
      };
    }
    if (E.moving) {
      const o = E.moving.obj;
      const p = {
        x: clamp((pt.x - E.view.x) / E.view.s, 0, E.iw),
        y: clamp((pt.y - E.view.y) / E.view.s, 0, E.ih),
      };
      snapPos(p);
      o.x = Math.round(p.x * 10) / 10;
      o.y = Math.round(p.y * 10) / 10;
      draw();
      return;
    }
    if (E.ptrs.has(e.pointerId)) E.ptrs.set(e.pointerId, pt);
    if (E.ptrs.size >= 2) {
      return;
    } else if (E.fxLasso) {
      const ix = clamp((pt.x - E.view.x) / E.view.s, 0, E.iw);
      const iy = clamp((pt.y - E.view.y) / E.view.s, 0, E.ih);
      const prev = E.fxLasso[E.fxLasso.length - 1];
      if (!prev || Math.hypot((ix - prev[0]) * E.view.s, (iy - prev[1]) * E.view.s) >= 3) {
        E.fxLasso.push([ix, iy]);
      }
    } else if (E.dragFx) {
      const eff = E.effects.find((f) => f.id === E.dragFx!.id);
      if (eff) {
        const dx = (pt.x - E.dragFx.startX) / E.view.s;
        const dy = (pt.y - E.dragFx.startY) / E.view.s;
        const { x, y, w, h } = E.dragFx.orig;
        const minS = Math.max(16, Math.round((Math.max(E.iw, E.ih) / 512) * 18));
        if (E.dragFx.mode === 'move') {
          eff.rt.x = Math.round((x + dx) * 10) / 10;
          eff.rt.y = Math.round((y + dy) * 10) / 10;
        } else if (E.dragFx.mode === 'se') {
          eff.rt.w = Math.max(minS, Math.round((w + dx) * 10) / 10);
          eff.rt.h = Math.max(minS, Math.round((h + dy) * 10) / 10);
        } else if (E.dragFx.mode === 'sw') {
          const nw = Math.max(minS, Math.round((w - dx) * 10) / 10);
          eff.rt.x = Math.round((x + w - nw) * 10) / 10;
          eff.rt.w = nw;
          eff.rt.h = Math.max(minS, Math.round((h + dy) * 10) / 10);
        } else if (E.dragFx.mode === 'ne') {
          const nh = Math.max(minS, Math.round((h - dy) * 10) / 10);
          eff.rt.y = Math.round((y + h - nh) * 10) / 10;
          eff.rt.w = Math.max(minS, Math.round((w + dx) * 10) / 10);
          eff.rt.h = nh;
        } else if (E.dragFx.mode === 'nw') {
          const nw = Math.max(minS, Math.round((w - dx) * 10) / 10);
          const nh = Math.max(minS, Math.round((h - dy) * 10) / 10);
          eff.rt.x = Math.round((x + w - nw) * 10) / 10;
          eff.rt.y = Math.round((y + h - nh) * 10) / 10;
          eff.rt.w = nw;
          eff.rt.h = nh;
        }
        eff.rt.pts = undefined;
        eff.rt.mask = null;
      }
    } else if (E.dragTok) {
      const tk = E.tokens.find((t) => t.id === E.dragTok!.id);
      if (tk) {
        tk.x = (pt.x - E.view.x) / E.view.s - E.dragTok.dx;
        tk.y = (pt.y - E.view.y) / E.view.s - E.dragTok.dy;
      }
    } else if (E.panning) {
      if (E.panning.click && !E.panning.moved) {
        if (Math.hypot(pt.x - E.panning.x, pt.y - E.panning.y) >= 8) E.panning.moved = true;
      }
      if (!E.panning.noPan && (!E.panning.click || E.panning.moved)) {
        E.view.x = E.panning.vx + (pt.x - E.panning.x);
        E.view.y = E.panning.vy + (pt.y - E.panning.y);
        E.autoFit = false;
        clampView();
      }
    } else if (E.painting) {
      const ix = (pt.x - E.view.x) / E.view.s;
      const iy = (pt.y - E.view.y) / E.view.s;
      const rImg = E.cfg.brush / E.view.s;
      if (E.lastStroke) {
        const dx = ix - E.lastStroke[0];
        const dy = iy - E.lastStroke[1];
        const dist = Math.hypot(dx, dy);
        const step = Math.max(1, rImg * 0.2);
        const n = Math.max(1, Math.ceil(dist / step));
        for (let i = 1; i <= n; i++) {
          const sx = E.lastStroke[0] + (dx * i) / n;
          const sy = E.lastStroke[1] + (dy * i) / n;
          stampAt(sx, sy, rImg, E.cfg.soft, E.cfg.tool);
          E.outStamps.push([
            Math.round(sx * 10) / 10,
            Math.round(sy * 10) / 10,
            Math.round(rImg * 10) / 10,
            E.cfg.soft,
            E.cfg.tool,
          ]);
        }
      } else {
        stampAt(ix, iy, rImg, E.cfg.soft, E.cfg.tool);
        E.outStamps.push([
          Math.round(ix * 10) / 10,
          Math.round(iy * 10) / 10,
          Math.round(rImg * 10) / 10,
          E.cfg.soft,
          E.cfg.tool,
        ]);
      }
      E.lastStroke = [ix, iy];
    }
    flushStamps();
    draw();
  };

  const endPointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    window.clearTimeout(eng.current.longPressT);
    const E = eng.current;
    const pt = getCanvasXY(e.clientX, e.clientY);
    const nowU = performance.now();
    const wasPaint = E.painting;

    if (
      e.type === 'pointerup' &&
      e.button === 0 &&
      E.downInfo &&
      Math.hypot(pt.x - E.downInfo.x, pt.y - E.downInfo.y) < 8 &&
      nowU - E.downInfo.t < 420
    ) {
      E.lastTap = { t: nowU, x: pt.x, y: pt.y };
      if (wasPaint) E.lastAct = { t: nowU, undo: () => undo() };
    }
    E.downInfo = null;
    E.ptrs.delete(e.pointerId);
    if (E.ptrs.size < 2) E.pinch = null;
    if (E.painting) {
      E.painting = false;
      E.lastStroke = null;
      saveFogSoon();
    }
    if (E.dragFx) {
      E.dragFx = null;
      syncEffectsUI();
      saveMeta();
      draw();
    }
    if (E.dragTok) {
      const tk = E.tokens.find((t) => t.id === E.dragTok!.id);
      E.dragTok = null;
      if (tk) {
        tk.x = clamp(tk.x, 0, E.iw);
        tk.y = clamp(tk.y, 0, E.ih);
        snapPos(tk);
        setTokensUI([...E.tokens]);
        saveMeta();
      }
      draw();
    }
    if (E.fxLasso) {
      const rawLasso = E.fxLasso;
      E.fxLasso = null;
      if (e.type === 'pointerup' && E.bmp && E.armedFxType) {
        const segCross = (
          a: [number, number],
          b: [number, number],
          c: [number, number],
          d: [number, number]
        ): [number, number] | null => {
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
          return [a[0] + t * abx, a[1] + t * aby];
        };

        const clipCrossedTails = (pts: Array<[number, number]>, closeTolImg: number) => {
          const n = pts.length;
          if (n < 4) return pts;
          const endDist = Math.hypot(pts[n - 1][0] - pts[0][0], pts[n - 1][1] - pts[0][1]);
          if (endDist <= closeTolImg) return pts;

          const cum: number[] = [0];
          for (let k = 1; k < n; k++) {
            cum.push(cum[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
          }
          const totalLen = cum[n - 1] || 1;
          const maxI = Math.floor(n * 0.42);
          const minJ = Math.floor(n * 0.58);

          for (let i = 0; i <= maxI; i++) {
            for (let j = n - 2; j >= Math.max(i + 2, minJ); j--) {
              const xPt = segCross(pts[i], pts[i + 1], pts[j], pts[j + 1]);
              if (!xPt) continue;
              const cand = [xPt, ...pts.slice(i + 1, j + 1)];
              if (cand.length < 3) continue;
              const tailArc =
                cum[i] +
                Math.hypot(xPt[0] - pts[i][0], xPt[1] - pts[i][1]) +
                (totalLen - cum[j + 1] + Math.hypot(pts[j + 1][0] - xPt[0], pts[j + 1][1] - xPt[1]));
              // Preserve figure-8/star lobes where start & end curve back together instead of diverging tails
              if (endDist <= tailArc * 0.45) continue;
              return cand;
            }
          }
          return pts;
        };

        const closeTolImg = 12 / Math.max(0.1, E.view.s);
        const loopPts = clipCrossedTails(rawLasso, closeTolImg);

        let minX = Infinity;
        let minY = Infinity;
        let maxX = -Infinity;
        let maxY = -Infinity;
        for (const [lx, ly] of loopPts) {
          if (lx < minX) minX = lx;
          if (ly < minY) minY = ly;
          if (lx > maxX) maxX = lx;
          if (ly > maxY) maxY = ly;
        }
        const spanPx = Math.max((maxX - minX) * E.view.s, (maxY - minY) * E.view.s);
        const U = Math.max(E.iw, E.ih) / 512;
        const T = E.fxTypes[E.armedFxType] || E.fxTypes.flame;
        let entry: {
          id: string;
          screen: EffectScreenTarget;
          audioId?: string;
          audioEnabled?: boolean;
          rt: AnimatorLayerRuntime;
        } | null = null;

        if (loopPts.length >= 3 && spanPx >= 14) {
          const pad = Math.max(2, Math.ceil(U * 3));
          const minDim = Math.max(14, Math.round(Math.max(E.iw, E.ih) / 100));
          const bx = clamp(Math.floor(minX - pad), 0, Math.max(0, E.iw - minDim));
          const by = clamp(Math.floor(minY - pad), 0, Math.max(0, E.ih - minDim));
          const bx2 = clamp(Math.ceil(maxX + pad), bx + minDim, E.iw);
          const by2 = clamp(Math.ceil(maxY + pad), by + minDim, E.ih);
          const bw = Math.max(minDim, bx2 - bx);
          const bh = Math.max(minDim, by2 - by);
          const relPts: Array<[number, number]> = loopPts.map(([lx, ly]) => [
            Math.round((lx - bx) * 10) / 10,
            Math.round((ly - by) * 10) / 10,
          ]);
          const pathData: AnimatorPathData = {
            w0: bw,
            h0: bh,
            strokes: [{ pts: relPts, r: Math.max(0.8, U * 0.9), closed: true }],
          };
          const rt = createNewLayer(
            E.armedFxType,
            E.fxTypes,
            E.effects.map((ef) => ef.rt),
            bx,
            by,
            bw,
            bh,
            {
              shape: 'rect',
              soft: Math.min(T.soft, 0.2),
              path: pathData,
              p: E.armedFxType === 'flame' ? { halo: 0 } : undefined,
            }
          );
          const autoAudioId =
            E.defaultFxAudioId ||
            (E.armedFxType === 'bolt'
              ? BUILTIN_BOLT_AUDIO_ID
              : E.armedFxType === 'campfire'
                ? BUILTIN_CAMPFIRE_AUDIO_ID
                : undefined);
          entry = {
            id: newId(),
            screen: E.defaultFxScreen,
            audioId: autoAudioId,
            audioEnabled: !!autoAudioId,
            rt,
          };
        } else {
          const ix = (pt.x - E.view.x) / E.view.s;
          const iy = (pt.y - E.view.y) / E.view.s;
          if (ix >= 0 && iy >= 0 && ix <= E.iw && iy <= E.ih) {
            const w = Math.round(T.size[0] * U);
            const h = Math.round(T.size[1] * U);
            const x = Math.round(clamp(ix - w / 2, -w * 0.25, E.iw - w * 0.75));
            const y = Math.round(clamp(iy - h / 2, -h * 0.25, E.ih - h * 0.75));
            const rt = createNewLayer(
              E.armedFxType,
              E.fxTypes,
              E.effects.map((ef) => ef.rt),
              x,
              y,
              w,
              h
            );
            const autoAudioId =
              E.defaultFxAudioId ||
              (E.armedFxType === 'bolt'
                ? BUILTIN_BOLT_AUDIO_ID
                : E.armedFxType === 'campfire'
                  ? BUILTIN_CAMPFIRE_AUDIO_ID
                  : undefined);
            entry = {
              id: newId(),
              screen: E.defaultFxScreen,
              audioId: autoAudioId,
              audioEnabled: !!autoAudioId,
              rt,
            };
          }
        }

        if (entry) {
          const created = entry;
          E.effects.push(created);
          E.selFxId = created.id;
          setSelFxId(created.id);
          syncEffectsUI();
          saveMeta();
          E.lastAct = {
            t: performance.now(),
            undo: () => {
              E.effects = E.effects.filter((x) => x !== created);
              if (E.selFxId === created.id) {
                E.selFxId = null;
                setSelFxId(null);
              }
              syncEffectsUI();
              saveMeta();
              draw();
            },
          };
        }
      }
      draw();
    }
    if (E.panning && E.panning.click && E.ptrs.size === 0 && e.type === 'pointerup' && !E.panning.moved) {
      if (E.cfg.tool === 'icons') {
        if (E.bmp) {
          if (!E.selIconId || !E.iconMeta.has(E.selIconId)) {
            E.selTokId = null;
            setSelTokId(null);
            showToast('Elige primero un icono de la biblioteca');
          } else {
            const o = { x: (pt.x - E.view.x) / E.view.s, y: (pt.y - E.view.y) / E.view.s };
            if (o.x >= 0 && o.y >= 0 && o.x <= E.iw && o.y <= E.ih) {
              snapPos(o);
              const size = E.grid.on
                ? Math.round(E.grid.size * 0.9)
                : Math.round(Math.max(E.iw, E.ih) / 25);
              const tk: TokenRecord = {
                id: newId(),
                iconId: E.selIconId,
                x: Math.round(o.x * 10) / 10,
                y: Math.round(o.y * 10) / 10,
                size,
                label: '',
                hidden: false,
              };
              E.tokens.push(tk);
              E.selTokId = tk.id;
              setTokensUI([...E.tokens]);
              setSelTokId(tk.id);
              saveMeta();
              E.lastAct = {
                t: performance.now(),
                undo: () => {
                  E.tokens = E.tokens.filter((x) => x !== tk);
                  if (E.selTokId === tk.id) {
                    E.selTokId = null;
                    setSelTokId(null);
                  }
                  setTokensUI([...E.tokens]);
                  saveMeta();
                  draw();
                },
              };
            }
          }
        }
      } else {
        // Trap click
        if (E.bmp) {
          const hitR = Math.max(trapSize() / 2 + 6, 20);
          let matched: TrapRecord | null = null;
          for (let i = E.traps.length - 1; i >= 0; i--) {
            const t = E.traps[i];
            if (Math.hypot(E.view.x + t.x * E.view.s - pt.x, E.view.y + t.y * E.view.s - pt.y) <= hitR) {
              matched = t;
              break;
            }
          }
          if (matched) {
            E.selId = matched.id;
            setSelTrapId(matched.id);
          } else {
            let ix = (pt.x - E.view.x) / E.view.s;
            let iy = (pt.y - E.view.y) / E.view.s;
            if (ix >= 0 && iy >= 0 && ix <= E.iw && iy <= E.ih) {
              if (E.grid.on && E.grid.snap) {
                ix = E.grid.ox + (Math.floor((ix - E.grid.ox) / E.grid.size) + 0.5) * E.grid.size;
                iy = E.grid.oy + (Math.floor((iy - E.grid.oy) / E.grid.size) + 0.5) * E.grid.size;
              }
              const dup =
                E.grid.on && E.grid.snap
                  ? E.traps.find((t) => Math.abs(t.x - ix) < 1 && Math.abs(t.y - iy) < 1)
                  : null;
              if (dup) {
                E.selId = dup.id;
                setSelTrapId(dup.id);
              } else {
                const tr = suggestTrapValues({
                  id: newId(),
                  x: Math.round(ix * 10) / 10,
                  y: Math.round(iy * 10) / 10,
                  name: 'Trampa',
                  preset: 'custom',
                  state: 'armed',
                  tier: E.cfg.ttier || 'dangerous',
                  lvl: E.cfg.tlvl || '1-4',
                  trigger: '',
                  effect: '',
                  dmgT: '',
                  dmg: '',
                  detectCD: 14,
                  detect: '',
                  avoidCD: 14,
                  avoid: '',
                  tell: '',
                  notes: '',
                });
                tr.dmg = '';
                E.traps.push(tr);
                E.selId = tr.id;
                setTrapsUI([...E.traps]);
                setSelTrapId(tr.id);
                saveMeta();
                E.lastAct = {
                  t: performance.now(),
                  undo: () => {
                    E.traps = E.traps.filter((x) => x !== tr);
                    if (E.selId === tr.id) {
                      E.selId = null;
                      setSelTrapId(null);
                    }
                    setTrapsUI([...E.traps]);
                    saveMeta();
                    draw();
                  },
                };
                showToast('Trampa marcada. Elige el tipo para rellenar la ficha.', 3500);
              }
            }
          }
        }
      }
    }
    if (E.ptrs.size === 0) E.panning = null;
    if (e.pointerType !== 'mouse') E.mouse = null;
    draw();
  };

  // Source getters for Cut & FreeCrop modals
  const getCutSource = (): CutLayersSource | null => {
    const E = eng.current;
    if (!E.bmp || !E.curBlob) return null;
    return {
      bmp: E.bmp,
      iw: E.iw,
      ih: E.ih,
      W: E.W,
      H: E.H,
      view: { ...E.view },
      tvSize: E.tvSize || E.cfg.tv || null,
      curRec: E.curRec,
      curBlob: E.curBlob,
      curKind: E.curKind,
      mapRot: E.mapRot,
      animCrop: E.anim?.crop || null,
      animMaskBmp: E.anim?.maskBmp || null,
      fc: E.fc,
      fs: E.fs,
      grid: { ...E.grid },
      traps: [...E.traps],
      tokens: [...E.tokens],
    };
  };

  const getFreeSource = (): FreeCropSource | null => {
    const E = eng.current;
    if (!E.bmp || !E.curBlob) return null;
    return {
      bmp: E.bmp,
      iw: E.iw,
      ih: E.ih,
      curRec: E.curRec,
      curBlob: E.curBlob,
      curKind: E.curKind,
      mapRot: E.mapRot,
      animCrop: E.anim?.crop || null,
      animMaskBmp: E.anim?.maskBmp || null,
      fc: E.fc,
      fs: E.fs,
      grid: { ...E.grid },
      traps: [...E.traps],
      tokens: [...E.tokens],
      effects: serializeEffectsList(),
    };
  };

  const selectedTokenObj = tokensUI.find((t) => t.id === selTokId) || null;
  const playingAudioSet = new Set(audioMixer.playingIds);
  const activeAudioCount = new Set([
    ...audioMixer.playingIds,
    ...audioMixer.anchoredPlayingIds,
  ]).size;
  const visibleBarTracks = audioMixer.tracks.filter(
    (t) => !audioMixer.hiddenBarIds.includes(t.id)
  );
  const visibleEffectsForAudio = effectsUI.filter((ef) => ef.visible);
  const effectGroupsByAudioId = new Map<string, MapEffectRecord[]>();
  for (const ef of visibleEffectsForAudio) {
    const aid =
      ef.audioId ||
      (ef.type === 'bolt'
        ? BUILTIN_BOLT_AUDIO_ID
        : ef.type === 'campfire'
          ? BUILTIN_CAMPFIRE_AUDIO_ID
          : undefined);
    if (!aid) continue;
    const list = effectGroupsByAudioId.get(aid) || [];
    list.push(ef);
    effectGroupsByAudioId.set(aid, list);
  }
  const builtinEffectAudioGroups = (
    [
      { id: BUILTIN_CAMPFIRE_AUDIO_ID, label: BUILTIN_CAMPFIRE_AUDIO_NAME },
      { id: BUILTIN_BOLT_AUDIO_ID, label: BUILTIN_BOLT_AUDIO_NAME },
    ] as const
  )
    .map((b) => {
      const items = effectGroupsByAudioId.get(b.id) || [];
      return {
        id: b.id,
        label: b.label,
        count: items.length,
        active: items.some((ef) => ef.audioEnabled !== false),
      };
    })
    .filter((g) => g.count > 0);

  const toggleBuiltinEffectAudio = (builtinId: string, currentlyActive: boolean) => {
    const E = eng.current;
    const nextEnabled = !currentlyActive;
    let changed = false;
    for (const eff of E.effects) {
      const resolvedAid =
        eff.audioId ||
        (eff.rt.type === 'bolt'
          ? BUILTIN_BOLT_AUDIO_ID
          : eff.rt.type === 'campfire'
            ? BUILTIN_CAMPFIRE_AUDIO_ID
            : undefined);
      if (resolvedAid === builtinId && eff.rt.visible) {
        eff.audioEnabled = nextEnabled;
        changed = true;
      }
    }
    if (changed) {
      syncEffectsUI();
      saveMeta();
      draw();
    }
  };

  const toggleUnifiedTrack = (trackId: string, currentlyActive: boolean) => {
    const E = eng.current;
    const linked = effectGroupsByAudioId.get(trackId) || [];
    if (currentlyActive) {
      audioMixer.stopTrack(trackId);
      if (linked.length > 0) {
        for (const eff of E.effects) {
          if (eff.audioId === trackId && eff.rt.visible) {
            eff.audioEnabled = false;
          }
        }
        syncEffectsUI();
        saveMeta();
        draw();
      }
    } else {
      if (linked.length > 0) {
        for (const eff of E.effects) {
          if (eff.audioId === trackId && eff.rt.visible) {
            eff.audioEnabled = true;
          }
        }
        syncEffectsUI();
        saveMeta();
        draw();
      } else {
        audioMixer.startTrack(trackId);
      }
    }
  };

  const hasLeftAudioBar =
    visibleBarTracks.length > 0 || builtinEffectAudioGroups.length > 0;

  const hasRightPills =
    (drawerHidden && cfg.tool === 'effects' && !!armedFxType) ||
    (deviceMode === 'mobile' &&
      ((drawerHidden && ['traps', 'icons', 'effects'].includes(cfg.tool)) ||
        (audioOpen && audioHidden) ||
        (gridOpen && gridHidden)));
  const canvasCursor = isTele
    ? 'cursor-none'
    : cfg.tool === 'pan'
      ? 'cursor-grab active:cursor-grabbing'
      : cfg.tool === 'traps' || cfg.tool === 'icons' || cfg.tool === 'effects'
        ? 'cursor-crosshair'
        : 'cursor-default';

  return (
    <div
      className="relative flex flex-1 min-h-0 w-full overflow-hidden bg-black"
      onDragOver={(e) => {
        if (isTele) return;
        e.preventDefault();
        setDropActive(true);
      }}
      onDragLeave={(e) => {
        if (!e.relatedTarget) setDropActive(false);
      }}
      onDrop={(e) => {
        if (isTele) return;
        e.preventDefault();
        setDropActive(false);
        const f = e.dataTransfer.files[0];
        if (f) openFile(f);
      }}
    >
      {/* MAIN CANVAS STAGE */}
      <div ref={stageRef} className="relative flex-1 min-w-0 min-h-0 bg-black overflow-hidden">
        <canvas
          ref={canvasRef}
          onPointerDown={onCanvasPointerDown}
          onPointerMove={onCanvasPointerMove}
          onPointerUp={endPointer}
          onPointerCancel={endPointer}
          onPointerLeave={(e) => {
            if (e.pointerType === 'mouse' && !eng.current.painting) {
              eng.current.mouse = null;
              draw();
            }
          }}
          onContextMenu={(e) => e.preventDefault()}
          onWheel={(e) => {
            e.preventDefault();
            if (isTele || e.ctrlKey) return;
            if (ctxMenu) setCtxMenu(null);
            const pt = getCanvasXY(e.clientX, e.clientY);
            zoomAt(pt.x, pt.y, Math.exp(-e.deltaY * 0.0015));
          }}
          onDoubleClick={isTele ? toggleFull : undefined}
          className={`block h-full w-full canvas-surface ${canvasCursor}`}
        />

        {/* Welcome Overlay when no map loaded */}
        {!isTele && !hasMap && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center p-6 text-center bg-[#0c0e13]/92">
            <div className="max-w-md space-y-5">
              <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#ece5d3]">
                Niebla de Guerra
              </h2>
              <p className="text-sm sm:text-base text-[#9c978b] leading-relaxed">
                Abre la imagen, el GIF o el vídeo de un mapa y se mostrará cubierto de negro.
                Revela solo lo que tus jugadores han explorado.
              </p>

              <div className="flex flex-col gap-3">
                <button
                  type="button"
                  onClick={triggerOpenFile}
                  className="min-h-[54px] w-full inline-flex items-center justify-center gap-2.5 rounded-2xl bg-[#f2b84b] px-6 text-base font-semibold text-[#231702] hover:bg-[#ffca68] shadow-lg"
                >
                  <FolderOpen className="w-5 h-5" />
                  <span>Abrir mapa (imagen, GIF o vídeo)</span>
                </button>

                <button
                  type="button"
                  onClick={() => onOpenMapsModal('maps')}
                  className="min-h-[48px] w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#2b3140] bg-[#151821] px-5 text-sm font-medium text-[#ece5d3] hover:bg-[#1f2430]"
                >
                  <Layers className="w-4 h-4 text-[#f2b84b]" />
                  <span>Abrir mapas guardados o importar .niebla</span>
                </button>

                <button
                  type="button"
                  onClick={() => setHelpOpen(true)}
                  className="min-h-[44px] w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#2b3140] bg-transparent px-4 text-sm text-[#9c978b] hover:text-[#ece5d3]"
                >
                  <HelpCircle className="w-4 h-4" />
                  <span>Cómo se usa (incluida la tele por HDMI)</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Left Quick Bar: Audio, Music & Unified Visual-Effect Audio (1-click toggle) */}
        {!isTele && hasLeftAudioBar && (
          <aside
            className={`pointer-events-auto absolute left-3 z-[25] w-[205px] sm:w-[228px] rounded-2xl border border-[#2b3140] bg-[#151821]/92 shadow-2xl backdrop-blur-md flex flex-col overflow-hidden ${
              deviceMode === 'mobile' && hasMap
                ? 'top-16 max-h-[45vh]'
                : 'top-3 max-h-[calc(100%-175px)]'
            }`}
            aria-label="Barra izquierda de audio y efectos"
          >
            <div className="flex items-center justify-between gap-1.5 border-b border-[#2b3140] px-2.5 py-2 shrink-0">
              <button
                type="button"
                onClick={() => setLeftAudioBarOpen((v) => !v)}
                className="flex items-center gap-1.5 min-w-0 flex-1 text-left"
                title={leftAudioBarOpen ? 'Contraer barra de audio' : 'Desplegar barra de audio'}
              >
                <Music className="w-3.5 h-3.5 text-[#f2b84b] shrink-0" />
                <span className="text-[11px] font-semibold uppercase tracking-wide text-[#ece5d3] truncate">
                  Audio y efectos
                </span>
                {leftAudioBarOpen ? (
                  <ChevronUp className="w-3.5 h-3.5 text-[#9c978b] shrink-0" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5 text-[#9c978b] shrink-0" />
                )}
              </button>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => audioMixer.setMasterMuted(!audioMixer.masterMuted)}
                  title={audioMixer.masterMuted ? 'Quitar silencio general' : 'Silenciar todo'}
                  aria-label={audioMixer.masterMuted ? 'Quitar silencio general' : 'Silenciar todo'}
                  className={`flex h-6 w-6 items-center justify-center rounded-md border transition ${
                    audioMixer.masterMuted
                      ? 'border-[#e05252] bg-[#3a1f22] text-[#ffb3ad]'
                      : 'border-[#2b3140] bg-[#1f2430] text-[#ece5d3] hover:bg-[#2a3142]'
                  }`}
                >
                  {audioMixer.masterMuted ? (
                    <VolumeX className="w-3.5 h-3.5" />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5 text-[#f2b84b]" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (deviceMode === 'pc') {
                      togglePcAudioPanel();
                    } else {
                      setAudioHidden(false);
                      setAudioOpen(true);
                    }
                  }}
                  title="Abrir mezclador completo"
                  aria-label="Abrir mezclador completo"
                  className="flex h-6 px-1.5 items-center justify-center rounded-md border border-[#2b3140] bg-[#1f2430] text-[10px] font-medium text-[#9c978b] hover:text-[#ece5d3] hover:bg-[#2a3142]"
                >
                  Abrir
                </button>
              </div>
            </div>

            {leftAudioBarOpen && (
              <div className="flex-1 overflow-y-auto p-2 space-y-1.5">
                {/* Unified built-in visual effect sounds (campfire, bolt) */}
                {builtinEffectAudioGroups.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => toggleBuiltinEffectAudio(g.id, g.active)}
                    title={
                      g.active
                        ? `Un clic para desconectar sonido de ${g.label}`
                        : `Un clic para conectar sonido de ${g.label}`
                    }
                    className={`w-full min-h-[34px] rounded-xl border px-2.5 py-1.5 flex items-center justify-between gap-2 text-left text-xs transition ${
                      g.active
                        ? 'border-[#f2b84b] bg-[#f2b84b]/20 text-[#ffd984] font-semibold'
                        : 'border-[#2b3140] bg-[#0c0e13]/75 text-[#9c978b] hover:bg-[#1f2430] hover:text-[#ece5d3]'
                    }`}
                  >
                    <span className="flex items-center gap-1.5 min-w-0">
                      <Sparkles
                        className={`w-3.5 h-3.5 shrink-0 ${
                          g.active ? 'text-[#f2b84b]' : 'text-[#9c978b]'
                        }`}
                      />
                      <span className="truncate">{g.label}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 shrink-0 text-[10px]">
                      {g.count > 1 && (
                        <span className="rounded bg-[#2b3140] px-1 py-0.5 font-mono text-[#ece5d3]">
                          ×{g.count}
                        </span>
                      )}
                      {g.active ? (
                        <Volume2 className="w-3.5 h-3.5 text-[#f2b84b]" />
                      ) : (
                        <VolumeX className="w-3.5 h-3.5 text-[#9c978b]" />
                      )}
                    </span>
                  </button>
                ))}

                {/* Uploaded music, ambient & SFX tracks (1-click independent toggle, unified with linked effects) */}
                {visibleBarTracks.map((tr) => {
                  const linked = effectGroupsByAudioId.get(tr.id) || [];
                  const isPlaying =
                    playingAudioSet.has(tr.id) ||
                    (linked.length > 0 && linked.some((ef) => ef.audioEnabled !== false));
                  return (
                    <div
                      key={tr.id}
                      className={`w-full rounded-xl border flex items-center gap-1 pr-1 transition ${
                        isPlaying
                          ? 'border-[#f2b84b]/80 bg-[#f2b84b]/18 text-[#ffd984]'
                          : 'border-[#2b3140] bg-[#0c0e13]/75 text-[#ece5d3] hover:bg-[#1f2430]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => toggleUnifiedTrack(tr.id, isPlaying)}
                        title={
                          isPlaying
                            ? `Un clic para desconectar ${tr.name}`
                            : `Un clic para activar ${tr.name}`
                        }
                        className="flex-1 min-w-0 min-h-[34px] px-2.5 py-1.5 flex items-center gap-1.5 text-left text-xs"
                      >
                        {isPlaying ? (
                          <Pause className="w-3.5 h-3.5 text-[#f2b84b] shrink-0" />
                        ) : (
                          <Play className="w-3.5 h-3.5 text-[#9c978b] shrink-0" />
                        )}
                        <span className="truncate font-medium flex-1">{tr.name}</span>
                        {linked.length > 0 && (
                          <span
                            title={`Unificado con ${linked.length} efecto(s) visual(es)`}
                            className="inline-flex items-center gap-0.5 rounded bg-[#2b3140] px-1 py-0.5 text-[10px] font-mono text-[#ffd984] shrink-0"
                          >
                            <Sparkles className="w-2.5 h-2.5" />
                            {linked.length > 1 ? `×${linked.length}` : ''}
                          </span>
                        )}
                        {tr.loop && (
                          <Repeat
                            className={`w-3 h-3 shrink-0 ${
                              isPlaying ? 'text-[#f2b84b]' : 'text-[#9c978b]'
                            }`}
                          />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (linked.length > 0 && isPlaying) {
                            toggleUnifiedTrack(tr.id, true);
                          }
                          audioMixer.closeLegendTrack(tr.id);
                        }}
                        title={`Quitar ${tr.name} de la barra`}
                        aria-label={`Quitar ${tr.name} de la barra`}
                        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[#9c978b] hover:bg-[#2a3142] hover:text-[#ece5d3]"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </aside>
        )}

        {/* Mobile Floating Top Actions when map is loaded */}
        {!isTele && deviceMode === 'mobile' && hasMap && (
          <div className="pointer-events-none absolute top-3 left-3 right-3 z-20 flex items-center justify-between gap-2">
            <div className="pointer-events-auto flex items-center gap-2">
              <button
                type="button"
                onClick={triggerOpenFile}
                className="flex h-11 items-center gap-1.5 rounded-xl border border-[#2b3140] bg-[#151821]/90 px-3 text-xs font-medium text-[#ece5d3] backdrop-blur-md"
              >
                <FolderOpen className="w-4 h-4 text-[#f2b84b]" />
                <span>Abrir</span>
              </button>
              <button
                type="button"
                onClick={undo}
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#2b3140] bg-[#151821]/90 text-[#ece5d3] backdrop-blur-md"
                aria-label="Deshacer trazo"
              >
                <Undo2 className="w-5 h-5" />
              </button>
            </div>

            <div className="pointer-events-auto flex items-center gap-2">
              {layersUI && layersUI.recs.length > 0 && (
                <button
                  type="button"
                  onClick={() => setMobileToolsOpen(true)}
                  className="flex h-11 items-center gap-1.5 rounded-xl border border-[#f2b84b]/50 bg-[#151821]/90 px-3 text-xs font-semibold text-[#ffd984] backdrop-blur-md tabular-nums"
                >
                  <Layers className="w-4 h-4" />
                  <span>
                    Capa {layersUI.recs.find((r) => r.id === activeLayerId)?.layer || 1}/
                    {layersUI.recs.length}
                  </span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  if (audioOpen && audioHidden) {
                    setAudioHidden(false);
                    return;
                  }
                  const next = !audioOpen;
                  if (next && ['traps', 'icons', 'effects'].includes(cfg.tool)) {
                    setDrawerHidden(true);
                  }
                  setAudioHidden(false);
                  setAudioOpen(next);
                }}
                className={`flex h-11 items-center justify-center gap-1 rounded-xl border px-2.5 backdrop-blur-md ${
                  audioOpen
                    ? 'border-[#f2b84b] bg-[#f2b84b] text-[#231702]'
                    : activeAudioCount > 0
                      ? 'border-[#f2b84b] bg-[#151821]/90 text-[#ffd984]'
                      : 'border-[#2b3140] bg-[#151821]/90 text-[#ece5d3]'
                }`}
                aria-label="Abrir reproductor de audios"
              >
                <Music className="w-4 h-4" />
                {activeAudioCount > 0 && (
                  <span className="text-xs font-bold tabular-nums">
                    {activeAudioCount}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  eng.current.ghost = !eng.current.ghost;
                  setGhostUI(eng.current.ghost);
                  draw();
                }}
                className={`flex h-11 w-11 items-center justify-center rounded-xl border backdrop-blur-md ${
                  ghostUI
                    ? 'border-[#f2b84b] bg-[#f2b84b]/25 text-[#ffd984]'
                    : 'border-[#2b3140] bg-[#151821]/90 text-[#ece5d3]'
                }`}
                aria-label="Alternar visibilidad de mi niebla"
              >
                <Eye className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {/* Restore Hidden Submenu Pills on Right Edge (Mobile) & Armed Effect Banner */}
        {!isTele && hasRightPills && (
          <div
            className={`pointer-events-auto absolute right-3 z-20 flex flex-col items-end gap-2 ${
              deviceMode === 'mobile' && hasMap ? 'top-16' : 'top-3'
            }`}
          >
            {drawerHidden && cfg.tool === 'effects' && armedFxType && (
              <div className="flex items-center gap-1.5 rounded-xl border border-[#f2b84b]/60 bg-[#151821]/92 px-2.5 py-1.5 text-xs text-[#ffd984] shadow-lg backdrop-blur-md">
                <span className="font-medium whitespace-nowrap">
                  Trazando: {fxTypesSnapshot[armedFxType]?.name || armedFxType}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    eng.current.armedFxType = null;
                    setArmedFxType(null);
                    draw();
                  }}
                  className="rounded-lg border border-[#f2b84b]/40 bg-[#1f2430] px-2 py-0.5 text-[11px] font-semibold text-[#ece5d3] hover:bg-[#2a3142] whitespace-nowrap"
                >
                  Mover / Editar
                </button>
              </div>
            )}

            {deviceMode === 'mobile' && drawerHidden && ['traps', 'icons', 'effects'].includes(cfg.tool) && (
              <button
                type="button"
                onClick={() => setDrawerHidden(false)}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#f2b84b]/60 bg-[#151821]/92 px-3.5 text-xs font-semibold text-[#ffd984] shadow-lg backdrop-blur-md hover:bg-[#1f2430] whitespace-nowrap"
              >
                <PanelRightOpen className="w-4 h-4 text-[#f2b84b]" />
                <span>
                  Mostrar{' '}
                  {cfg.tool === 'traps'
                    ? 'Trampas'
                    : cfg.tool === 'icons'
                      ? 'Iconos'
                      : 'Efectos'}
                </span>
              </button>
            )}

            {deviceMode === 'mobile' && audioOpen && audioHidden && (
              <button
                type="button"
                onClick={() => setAudioHidden(false)}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#f2b84b]/60 bg-[#151821]/92 px-3.5 text-xs font-semibold text-[#ffd984] shadow-lg backdrop-blur-md hover:bg-[#1f2430] whitespace-nowrap"
              >
                <PanelRightOpen className="w-4 h-4 text-[#f2b84b]" />
                <span>Mostrar Audios</span>
              </button>
            )}

            {deviceMode === 'mobile' && gridOpen && gridHidden && (
              <button
                type="button"
                onClick={() => setGridHidden(false)}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#f2b84b]/60 bg-[#151821]/92 px-3.5 text-xs font-semibold text-[#ffd984] shadow-lg backdrop-blur-md hover:bg-[#1f2430] whitespace-nowrap"
              >
                <PanelRightOpen className="w-4 h-4 text-[#f2b84b]" />
                <span>Mostrar Cuadrícula</span>
              </button>
            )}
          </div>
        )}

        {/* PC Floating Quick D-pad */}
        {!isTele && deviceMode === 'pc' && hasMap && (
          <div
            className="absolute bottom-3 left-3 z-20 grid grid-cols-3 grid-rows-3 gap-1"
            aria-label="Atajos de herramienta"
          >
            <button
              type="button"
              onClick={() => selectTool('reveal')}
              style={{ gridArea: '1/2' }}
              title="Revelar (Mayús + ↑)"
              className={`h-11 w-11 rounded-xl border text-lg flex items-center justify-center ${
                cfg.tool === 'reveal'
                  ? 'border-[#f2b84b] bg-[#f2b84b] text-[#231702]'
                  : 'border-[#2b3140] bg-[#151821]/90 text-[#ece5d3]'
              }`}
            >
              🔦
            </button>
            <button
              type="button"
              onClick={() => selectTool('icons')}
              style={{ gridArea: '2/1' }}
              title="Iconos (Mayús + ←)"
              className={`h-11 w-11 rounded-xl border text-lg flex items-center justify-center ${
                cfg.tool === 'icons'
                  ? 'border-[#f2b84b] bg-[#f2b84b] text-[#231702]'
                  : 'border-[#2b3140] bg-[#151821]/90 text-[#ece5d3]'
              }`}
            >
              🏷
            </button>
            <button
              type="button"
              onClick={() => selectTool('torch')}
              style={{ gridArea: '2/2' }}
              title="Antorcha (0 del teclado numérico)"
              className={`h-11 w-11 rounded-xl border text-lg flex items-center justify-center ${
                cfg.tool === 'torch'
                  ? 'border-[#f2b84b] bg-[#f2b84b] text-[#231702]'
                  : 'border-[#2b3140] bg-[#151821]/90 text-[#ece5d3]'
              }`}
            >
              🔥
            </button>
            <button
              type="button"
              onClick={() => selectTool('traps')}
              style={{ gridArea: '2/3' }}
              title="Trampas (Mayús + →)"
              className={`h-11 w-11 rounded-xl border text-lg flex items-center justify-center ${
                cfg.tool === 'traps'
                  ? 'border-[#f2b84b] bg-[#f2b84b] text-[#231702]'
                  : 'border-[#2b3140] bg-[#151821]/90 text-[#ece5d3]'
              }`}
            >
              ⚠
            </button>
            <button
              type="button"
              onClick={() => selectTool('pan')}
              style={{ gridArea: '3/2' }}
              title="Mover (Mayús + ↓)"
              className={`h-11 w-11 rounded-xl border text-lg flex items-center justify-center ${
                cfg.tool === 'pan'
                  ? 'border-[#f2b84b] bg-[#f2b84b] text-[#231702]'
                  : 'border-[#2b3140] bg-[#151821]/90 text-[#ece5d3]'
              }`}
            >
              ✋
            </button>
          </div>
        )}

        {/* TV Mode Waiting Overlay & Fullscreen Trigger */}
        {isTele && !teleStatus.embedded && !teleStatus.full && (
          <>
            {!teleStatus.hasMap && (
              <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 p-6 text-center">
                <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#ece5d3]">
                  Pantalla de la tele
                </h1>
                <p className="text-base sm:text-xl text-[#9c978b]">
                  Esperando el mapa del Máster…
                </p>
              </div>
            )}
            <div className="pointer-events-auto absolute bottom-5 right-5 z-30">
              <button
                type="button"
                onClick={toggleFull}
                className="inline-flex items-center gap-2 rounded-xl border border-[#f2b84b]/60 bg-[#151821]/88 px-4 py-2.5 text-sm font-semibold text-[#ffd984] shadow-2xl backdrop-blur-md hover:bg-[#1f2430]"
                title="Poner en pantalla completa (tecla F o doble clic)"
              >
                <Maximize2 className="w-4 h-4 text-[#f2b84b]" />
                <span>Pantalla completa (F)</span>
              </button>
            </div>
          </>
        )}

        {/* TV Audio Unlock Banner (only if popup browser blocked autoplay) */}
        {isTele && teleAudioBlocked && (
          <div className="pointer-events-auto absolute bottom-5 left-1/2 -translate-x-1/2 z-30">
            <button
              type="button"
              onClick={() => applyTeleAudioRef.current()}
              className="rounded-xl border border-[#f2b84b] bg-[#151821]/95 px-4 py-2.5 text-sm font-semibold text-[#ffd984] shadow-2xl hover:bg-[#1f2430]"
            >
              🔇 Toca o pulsa cualquier tecla aquí para activar el sonido en la tele
            </button>
          </div>
        )}

        {/* Drag overlay */}
        {dropActive && (
          <div className="pointer-events-none absolute inset-3 z-30 flex items-center justify-center rounded-2xl border-3 border-dashed border-[#f2b84b] bg-black/80 text-xl sm:text-2xl font-display text-[#ece5d3]">
            Suelta la imagen, GIF o vídeo del mapa
          </div>
        )}

        {/* Toast */}
        {toastMsg && (
          <div
            role="status"
            className="pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 z-40 max-w-[90vw] rounded-xl border border-[#2b3140] bg-[#151821]/95 px-4 py-2.5 text-center text-sm text-[#ece5d3] shadow-xl"
          >
            {toastMsg}
          </div>
        )}
      </div>

      {/* MOBILE BOTTOM THUMB BAR */}
      {!isTele && deviceMode === 'mobile' && (
        <nav
          className="fixed bottom-0 left-0 right-0 z-30 border-t border-[#2b3140] bg-[#151821]/95 backdrop-blur-md pb-safe"
          aria-label="Herramientas táctiles"
        >
          <div className="grid grid-cols-7 items-center h-16 px-1">
            {(
              [
                { id: 'reveal', label: 'Revelar', Icon: Flashlight },
                { id: 'cover', label: 'Tapar', Icon: Moon },
                { id: 'pan', label: 'Mover', Icon: Hand },
                { id: 'traps', label: 'Trampas', Icon: AlertTriangle },
                { id: 'icons', label: 'Iconos', Icon: Tag },
                { id: 'effects', label: 'Efectos', Icon: Sparkles },
              ] as const
            ).map(({ id, label, Icon }) => {
              const active = cfg.tool === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => selectTool(id)}
                  className={`flex flex-col items-center justify-center min-h-[48px] rounded-xl transition ${
                    active ? 'text-[#f2b84b]' : 'text-[#9c978b]'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-[10px] font-medium mt-0.5 leading-none">{label}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setMobileToolsOpen(true)}
              className="flex flex-col items-center justify-center min-h-[48px] rounded-xl text-[#ece5d3]"
            >
              <SlidersHorizontal className="w-5 h-5 text-[#f2b84b]" />
              <span className="text-[10px] font-medium mt-0.5 leading-none">Más</span>
            </button>
          </div>
        </nav>
      )}

      {/* Spacer for mobile fixed bottom dock */}
      {!isTele && deviceMode === 'mobile' && <div className="h-16 shrink-0" />}

      {/* MOBILE "MORE TOOLS" SHEET */}
      {!isTele && deviceMode === 'mobile' && mobileToolsOpen && (
        <div
          className="fixed inset-0 z-40 flex items-end bg-black/70 backdrop-blur-sm"
          onClick={() => setMobileToolsOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full rounded-t-3xl border-t border-[#2b3140] bg-[#151821] p-5 pb-8 max-h-[85vh] overflow-y-auto space-y-4"
          >
            <div className="mx-auto h-1.5 w-10 rounded-full bg-[#3a4154]" />
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-semibold text-[#ece5d3]">
                Ajustes y herramientas
              </h3>
              <button
                type="button"
                onClick={() => setMobileToolsOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#2b3140] bg-[#1f2430] text-[#ece5d3]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Sliders */}
            <div className="space-y-3 rounded-2xl border border-[#2b3140] bg-[#0c0e13]/70 p-3.5">
              <label className="block text-xs text-[#9c978b]">
                <div className="flex justify-between mb-1">
                  <span>Tamaño del pincel</span>
                  <span className="font-mono text-[#ece5d3] tabular-nums">{cfg.brush} px</span>
                </div>
                <input
                  type="range"
                  min={15}
                  max={300}
                  value={cfg.brush}
                  onChange={(e) => {
                    saveCfg({ ...cfg, brush: Number(e.target.value) });
                    draw();
                  }}
                  className="w-full h-7"
                />
              </label>

              <label className="block text-xs text-[#9c978b]">
                <div className="flex justify-between mb-1">
                  <span>Suavidad del borde</span>
                  <span className="font-mono text-[#ece5d3] tabular-nums">{cfg.soft}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={95}
                  value={cfg.soft}
                  onChange={(e) => {
                    saveCfg({ ...cfg, soft: Number(e.target.value) });
                    draw();
                  }}
                  className="w-full h-7"
                />
              </label>

              <label className="block text-xs text-[#9c978b]">
                <div className="flex justify-between mb-1">
                  <span>Zoom del mapa</span>
                </div>
                <input
                  type="range"
                  min={-250}
                  max={500}
                  value={zoomSlider}
                  onChange={(e) => {
                    const E = eng.current;
                    if (!E.bmp) return;
                    zoomAt(
                      E.W / 2,
                      E.H / 2,
                      (E.fitS * Math.pow(2, Number(e.target.value) / 100)) / E.view.s
                    );
                  }}
                  className="w-full h-7"
                />
              </label>
            </div>

            {/* Media controls if animated */}
            {mediaUI.show && (
              <div className="rounded-2xl border border-[#2b3140] bg-[#0c0e13]/70 p-3.5 space-y-2.5">
                <div className="flex justify-between text-xs text-[#9c978b]">
                  <span className="font-semibold text-[#ece5d3]">Vídeo / GIF animado</span>
                  <span>{mediaUI.ppBusy ? mediaUI.ppPct : ''}</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={togglePlay}
                    className="min-h-[44px] rounded-xl border border-[#2b3140] bg-[#1f2430] text-sm text-[#ece5d3]"
                  >
                    {mediaUI.paused ? '▶ Reanudar' : '⏸ Pausar'}
                  </button>
                  <button
                    type="button"
                    disabled={mediaUI.ppBusy}
                    onClick={() => {
                      const a = eng.current.anim;
                      if (!a || a.ppBusy) return;
                      setPingPong(!a.pp).then(() => {
                        if (eng.current.curRec && eng.current.anim) {
                          eng.current.curRec.pp = !!eng.current.anim.pp;
                          saveMeta();
                        }
                        sendMedia();
                      });
                    }}
                    className={`min-h-[44px] rounded-xl border text-sm font-medium ${
                      mediaUI.pp
                        ? 'border-[#f2b84b] bg-[#f2b84b] text-[#231702]'
                        : 'border-[#2b3140] bg-[#1f2430] text-[#ece5d3]'
                    }`}
                  >
                    {mediaUI.ppBusy ? 'Preparando…' : '↔ Ida y vuelta'}
                  </button>
                </div>
                {!mediaUI.video && (
                  <div className="space-y-1.5 pt-1">
                    <div className="flex items-center justify-between text-xs text-[#9c978b]">
                      <span>Velocidad del GIF</span>
                      <span className="font-mono font-semibold text-[#f2b84b] tabular-nums">
                        {formatGifSpeed(mediaUI.speed)}
                      </span>
                    </div>
                    <div className="grid grid-cols-[40px_1fr_40px] items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setGifSpeed(mediaUI.speed - 0.1)}
                        disabled={mediaUI.speed <= 1}
                        aria-label="Reducir velocidad del GIF"
                        className="h-10 rounded-xl border border-[#2b3140] bg-[#1f2430] text-base font-bold text-[#ece5d3] disabled:opacity-40"
                      >
                        −
                      </button>
                      <input
                        type="range"
                        min={1}
                        max={5}
                        step={0.1}
                        value={clamp(mediaUI.speed || 1, 1, 5)}
                        onChange={(e) => setGifSpeed(Number(e.target.value))}
                        aria-label="Velocidad del GIF"
                        className="w-full h-7"
                      />
                      <button
                        type="button"
                        onClick={() => setGifSpeed(mediaUI.speed + 0.1)}
                        disabled={mediaUI.speed >= 5}
                        aria-label="Aumentar velocidad del GIF"
                        className="h-10 rounded-xl border border-[#2b3140] bg-[#1f2430] text-base font-bold text-[#ece5d3] disabled:opacity-40"
                      >
                        +
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Layers */}
            {layersUI && layersUI.recs.length > 0 && (
              <div className="rounded-2xl border border-[#2b3140] bg-[#0c0e13]/70 p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-[#ece5d3]">Cambiar de capa</p>
                  {layersUI.recs.length > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        setLayersReorderMode((v) => !v);
                        setLayerSwapPickId(null);
                      }}
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                        layersReorderMode
                          ? 'bg-[#f2b84b] text-[#231702]'
                          : 'border border-[#2b3140] bg-[#1f2430] text-[#ece5d3]'
                      }`}
                    >
                      <ArrowUpDown className="w-3 h-3" />
                      <span>{layersReorderMode ? 'Listo' : 'Ordenar'}</span>
                    </button>
                  )}
                </div>
                {layersReorderMode && layersUI.recs.length > 1 ? (
                  <div className="space-y-2">
                    <p className="text-[11px] text-[#9c978b]">
                      Usa las flechas o toca dos capas para intercambiar su orden.
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {layersUI.recs.map((r, idx) => {
                        const isActive = r.id === activeLayerId;
                        const isPicked = r.id === layerSwapPickId;
                        return (
                          <div
                            key={r.id}
                            className={`inline-flex items-center gap-1 rounded-xl border px-1.5 py-1 text-xs ${
                              isPicked
                                ? 'border-[#f2b84b] bg-[#f2b84b]/25 text-[#ffd984]'
                                : isActive
                                  ? 'border-[#f2b84b]/60 bg-[#1b202b] text-[#ffd984]'
                                  : 'border-[#2b3140] bg-[#1f2430] text-[#ece5d3]'
                            }`}
                          >
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => moveLayerInOrder(r.id, -1)}
                              aria-label={`Mover capa ${r.layer} antes`}
                              className="flex h-7 w-7 items-center justify-center rounded-lg text-[#9c978b] hover:bg-[#2a3142] hover:text-[#ece5d3] disabled:opacity-30"
                            >
                              <ChevronLeft className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleLayerOrderTap(r.id)}
                              className="px-1.5 font-mono text-sm font-semibold"
                            >
                              {r.layer}
                            </button>
                            <button
                              type="button"
                              disabled={idx === layersUI.recs.length - 1}
                              onClick={() => moveLayerInOrder(r.id, 1)}
                              aria-label={`Mover capa ${r.layer} después`}
                              className="flex h-7 w-7 items-center justify-center rounded-lg text-[#9c978b] hover:bg-[#2a3142] hover:text-[#ece5d3] disabled:opacity-30"
                            >
                              <ChevronRight className="w-4 h-4" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-6 gap-1.5">
                    {layersUI.recs.map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => {
                          switchLayer(r.id);
                          setMobileToolsOpen(false);
                        }}
                        className={`min-h-[42px] rounded-xl font-mono text-sm ${
                          r.id === activeLayerId
                            ? 'bg-[#f2b84b] text-[#231702] font-bold'
                            : 'border border-[#2b3140] bg-[#1f2430] text-[#ece5d3]'
                        }`}
                      >
                        {r.layer}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Grid of map utilities */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  selectTool('torch');
                  setMobileToolsOpen(false);
                }}
                className={`min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl border text-sm ${
                  cfg.tool === 'torch'
                    ? 'border-[#f2b84b] bg-[#f2b84b] text-[#231702] font-semibold'
                    : 'border-[#2b3140] bg-[#1f2430] text-[#ece5d3]'
                }`}
              >
                <Flame className="w-4 h-4 text-[#f2b84b]" />
                <span>Antorcha</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileToolsOpen(false);
                  if (['traps', 'icons', 'effects'].includes(cfg.tool)) setDrawerHidden(true);
                  setAudioHidden(false);
                  setAudioOpen(true);
                }}
                className="min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#2b3140] bg-[#1f2430] text-sm text-[#ece5d3]"
              >
                <Music className="w-4 h-4 text-[#f2b84b]" />
                <span>
                  Audios{activeAudioCount > 0 ? ` (${activeAudioCount})` : ''}
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  fitView('fit');
                  setMobileToolsOpen(false);
                }}
                className="min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#2b3140] bg-[#1f2430] text-sm text-[#ece5d3]"
              >
                <Maximize2 className="w-4 h-4 text-[#f2b84b]" />
                <span>Ajustar mapa</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!eng.current.bmp) return showToast('Abre primero un mapa');
                  setMobileToolsOpen(false);
                  setGridHidden(false);
                  setGridOpen(true);
                  if (!eng.current.grid.on) {
                    eng.current.grid.on = true;
                    setGridUI({ ...eng.current.grid });
                    draw();
                    saveMeta();
                  }
                }}
                className="min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#2b3140] bg-[#1f2430] text-sm text-[#ece5d3]"
              >
                <Grid3X3 className="w-4 h-4 text-[#f2b84b]" />
                <span>Cuadrícula</span>
              </button>
              <button
                type="button"
                onClick={() => rotateMap(-1)}
                className="min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#2b3140] bg-[#1f2430] text-sm text-[#ece5d3]"
              >
                <RotateCcw className="w-4 h-4 text-[#f2b84b]" />
                <span>Girar izq.</span>
              </button>
              <button
                type="button"
                onClick={() => rotateMap(1)}
                className="min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#2b3140] bg-[#1f2430] text-sm text-[#ece5d3]"
              >
                <RotateCw className="w-4 h-4 text-[#f2b84b]" />
                <span>Girar der.</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!eng.current.bmp) return showToast('Abre primero un mapa');
                  setMobileToolsOpen(false);
                  setFreeOpen(true);
                }}
                className="min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#2b3140] bg-[#1f2430] text-sm text-[#ece5d3]"
              >
                <PenTool className="w-4 h-4 text-[#f2b84b]" />
                <span>Recorte libre</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!eng.current.bmp) return showToast('Abre primero un mapa');
                  setMobileToolsOpen(false);
                  setCutOpen(true);
                }}
                className="min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#2b3140] bg-[#1f2430] text-sm text-[#ece5d3]"
              >
                <Scissors className="w-4 h-4 text-[#f2b84b]" />
                <span>Cortar capas</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileToolsOpen(false);
                  openTeleWindow();
                }}
                className="min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#2b3140] bg-[#1f2430] text-sm text-[#ece5d3]"
              >
                <Tv className="w-4 h-4 text-[#f2b84b]" />
                <span>Tele ventana</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileToolsOpen(false);
                  setHelpOpen(true);
                }}
                className="min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#2b3140] bg-[#1f2430] text-sm text-[#ece5d3]"
              >
                <HelpCircle className="w-4 h-4 text-[#f2b84b]" />
                <span>Ayuda</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  allDark();
                  setMobileToolsOpen(false);
                }}
                className="min-h-[46px] rounded-xl border border-[#2b3140] bg-[#1f2430] text-sm font-semibold text-[#ffb3ad]"
              >
                Todo negro
              </button>
              <button
                type="button"
                onClick={() => {
                  allClear();
                  setMobileToolsOpen(false);
                }}
                className="min-h-[46px] rounded-xl border border-[#2b3140] bg-[#1f2430] text-sm font-semibold text-[#ffd984]"
              >
                Todo visible
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TRAPS & ICONS DRAWERS */}
      {!isTele && (
        <TrapsDrawer
          open={cfg.tool === 'traps' && !drawerHidden}
          deviceMode={deviceMode}
          traps={trapsUI}
          selectedId={selTrapId}
          showTraps={showTrapsUI}
          onToggleShow={(v) => {
            eng.current.showTraps = v;
            setShowTrapsUI(v);
            draw();
          }}
          onSelectTrap={(id) => {
            eng.current.selId = id;
            setSelTrapId(id);
            draw();
          }}
          onUpdateTrap={(updated) => {
            const prev = eng.current.traps.find((t) => t.id === updated.id);
            eng.current.traps = eng.current.traps.map((t) => (t.id === updated.id ? updated : t));
            if (prev && prev.state !== 'sprung' && updated.state === 'sprung') {
              triggerTrapBurst(updated);
            }
            setTrapsUI([...eng.current.traps]);
            saveMeta();
            draw();
          }}
          onDeleteTrap={(id) => {
            eng.current.traps = eng.current.traps.filter((t) => t.id !== id);
            eng.current.selId = null;
            setSelTrapId(null);
            setTrapsUI([...eng.current.traps]);
            saveMeta();
            draw();
          }}
          onSaveTierPrefs={(tier: TrapTier, lvl: PartyLevel) => {
            saveCfg({ ...cfg, ttier: tier, tlvl: lvl });
          }}
          onToast={(msg) => showToast(msg)}
          onHide={() => setDrawerHidden(true)}
          onClose={() => selectTool('reveal')}
        />
      )}

      {!isTele && (
        <IconsDrawer
          open={cfg.tool === 'icons' && !drawerHidden}
          deviceMode={deviceMode}
          icons={iconsUI}
          iconThumbs={iconThumbsUI}
          selectedIconId={selIconId}
          selectedToken={selectedTokenObj}
          selectedTokenTop={selectedTokenObj ? tokTop(selectedTokenObj) : false}
          maxDim={maxDim}
          onSelectIcon={(id) => {
            eng.current.selIconId = id;
            setSelIconId(id);
            if (id) {
              const name = eng.current.iconMeta.get(id)?.name || 'icono';
              showToast(`Toca el mapa para colocar: ${name}`, 2500);
            }
          }}
          onImportIcons={handleImportIcons}
          onDeleteIconFromLib={async (id) => {
            const E = eng.current;
            try {
              await dbDelIcon(id);
            } catch {
              // ignore
            }
            const oldUrl = E.iconThumb.get(id);
            if (oldUrl) URL.revokeObjectURL(oldUrl);
            E.iconThumb.delete(id);
            E.iconImgs.delete(id);
            E.iconMeta.delete(id);
            E.tokens = E.tokens.filter((t) => t.iconId !== id);
            E.selTokId = null;
            E.selIconId = null;
            setIconsUI(Array.from(E.iconMeta.values()));
            setIconThumbsUI(new Map(E.iconThumb));
            setTokensUI([...E.tokens]);
            setSelTokId(null);
            setSelIconId(null);
            saveMeta();
            draw();
          }}
          onUpdateToken={(tok) => {
            eng.current.tokens = eng.current.tokens.map((t) => (t.id === tok.id ? tok : t));
            setTokensUI([...eng.current.tokens]);
            saveMeta();
            draw();
          }}
          onDeleteToken={(id) => {
            eng.current.tokens = eng.current.tokens.filter((t) => t.id !== id);
            eng.current.selTokId = null;
            setSelTokId(null);
            setTokensUI([...eng.current.tokens]);
            saveMeta();
            draw();
          }}
          onDeselectToken={() => {
            eng.current.selTokId = null;
            setSelTokId(null);
            draw();
          }}
          onHide={() => setDrawerHidden(true)}
          onClose={() => selectTool('reveal')}
        />
      )}

      {!isTele && (
        <EffectsDrawer
          open={cfg.tool === 'effects' && !drawerHidden}
          deviceMode={deviceMode}
          effects={effectsUI}
          selectedId={selFxId}
          armedType={armedFxType}
          defaultScreen={defaultFxScreen}
          defaultAudioId={defaultFxAudioId}
          audioTracks={audioMixer.tracks}
          teleConnected={teleOkUI}
          showOutlines={showFxBounds}
          allTypes={fxTypesSnapshot}
          fxDraws={fxDrawsSnapshot}
          customDefs={customFxList}
          mapWidth={eng.current.iw || 1000}
          mapHeight={eng.current.ih || 1000}
          onChangeDefaultScreen={(scr) => {
            eng.current.defaultFxScreen = scr;
            setDefaultFxScreen(scr);
          }}
          onChangeDefaultAudioId={(aid) => {
            eng.current.defaultFxAudioId = aid;
            setDefaultFxAudioId(aid);
          }}
          onToggleAudioLoop={(id) => audioMixer.toggleLoop(id)}
          onOpenAudios={() => {
            setDrawerHidden(true);
            setAudioHidden(false);
            setAudioOpen(true);
          }}
          onApplyScreenToAll={(scr) => {
            eng.current.defaultFxScreen = scr;
            setDefaultFxScreen(scr);
            for (const eff of eng.current.effects) {
              eff.screen = scr;
            }
            syncEffectsUI();
            saveMeta();
            draw();
          }}
          onToggleOutlines={(v) => {
            eng.current.showFxBounds = v;
            setShowFxBounds(v);
            draw();
          }}
          onArmType={(type) => {
            eng.current.armedFxType = type;
            setArmedFxType(type);
            if (type) {
              const name = eng.current.fxTypes[type]?.name || type;
              showToast(`Traza un contorno en el mapa para: ${name}`, 2500);
            }
          }}
          onAddCenter={(type) => {
            const E = eng.current;
            if (!E.bmp) {
              showToast('Abre primero un mapa');
              return;
            }
            const U = Math.max(E.iw, E.ih) / 512;
            const T = E.fxTypes[type] || E.fxTypes.flame;
            const w = Math.round(T.size[0] * U);
            const h = Math.round(T.size[1] * U);
            const cx = clamp((E.W / 2 - E.view.x) / E.view.s, w / 2, Math.max(w / 2, E.iw - w / 2));
            const cy = clamp((E.H / 2 - E.view.y) / E.view.s, h / 2, Math.max(h / 2, E.ih - h / 2));
            const rt = createNewLayer(
              type,
              E.fxTypes,
              E.effects.map((ef) => ef.rt),
              Math.round(cx - w / 2),
              Math.round(cy - h / 2),
              w,
              h
            );
            const autoAudioId =
              E.defaultFxAudioId ||
              (type === 'bolt'
                ? BUILTIN_BOLT_AUDIO_ID
                : type === 'campfire'
                  ? BUILTIN_CAMPFIRE_AUDIO_ID
                  : undefined);
            const entry = {
              id: newId(),
              screen: E.defaultFxScreen,
              audioId: autoAudioId,
              audioEnabled: !!autoAudioId,
              rt,
            };
            E.effects.push(entry);
            E.selFxId = entry.id;
            E.armedFxType = null;
            setSelFxId(entry.id);
            setArmedFxType(null);
            syncEffectsUI();
            saveMeta();
            draw();
          }}
          onSelectEffect={(id) => {
            eng.current.armedFxType = null;
            setArmedFxType(null);
            eng.current.selFxId = id;
            setSelFxId(id);
            draw();
          }}
          onUpdateEffect={(updated) => {
            const E = eng.current;
            const eff = E.effects.find((f) => f.id === updated.id);
            if (!eff) return;
            eff.screen = updated.screen || 'both';
            eff.audioId = updated.audioId;
            eff.audioEnabled = updated.audioEnabled;
            const geomChanged =
              eff.rt.x !== updated.x ||
              eff.rt.y !== updated.y ||
              eff.rt.w !== updated.w ||
              eff.rt.h !== updated.h ||
              eff.rt.shape !== updated.shape ||
              eff.rt.soft !== updated.soft;
            eff.rt.name = updated.name;
            eff.rt.visible = updated.visible;
            eff.rt.blend = updated.blend;
            eff.rt.soft = updated.soft;
            eff.rt.shape = updated.shape;
            eff.rt.x = updated.x;
            eff.rt.y = updated.y;
            eff.rt.w = updated.w;
            eff.rt.h = updated.h;
            eff.rt.color = updated.color;
            eff.rt.p = { ...updated.p };
            if (!updated.path && eff.rt.path) {
              eff.rt.path = undefined;
              eff.rt.mask = null;
            }
            if (geomChanged) {
              eff.rt.pts = undefined;
              eff.rt.mask = null;
            }
            syncEffectsUI();
            saveMeta();
            draw();
          }}
          onDuplicateEffect={(id) => {
            const E = eng.current;
            const src = E.effects.find((f) => f.id === id);
            if (!src) return;
            const ser = serializeLayer(src.rt);
            ser.name = `${src.rt.name} copia`;
            ser.x = clamp(src.rt.x + 24, 0, Math.max(0, E.iw - src.rt.w));
            ser.y = clamp(src.rt.y + 24, 0, Math.max(0, E.ih - src.rt.h));
            ser.pts = undefined;
            const rt = deserializeLayer(ser, E.fxTypes);
            if (!rt) return;
            if (rt.type === 'bolt') rt.clock = 0;
            const entry = {
              id: newId(),
              screen: src.screen,
              audioId: src.audioId,
              audioEnabled: src.audioEnabled,
              rt,
            };
            E.effects.push(entry);
            E.selFxId = entry.id;
            setSelFxId(entry.id);
            syncEffectsUI();
            saveMeta();
            draw();
          }}
          onDeleteEffect={(id) => {
            const E = eng.current;
            E.effects = E.effects.filter((f) => f.id !== id);
            if (E.selFxId === id) {
              E.selFxId = null;
              setSelFxId(null);
            }
            syncEffectsUI();
            saveMeta();
            draw();
          }}
          onImportCustomFx={async (def) => {
            await dbPutCustomFx(def);
            registerCustomFxDef(def);
            draw();
          }}
          onToast={(msg, ms) => showToast(msg, ms)}
          onHide={() => setDrawerHidden(true)}
          onClose={() => selectTool('reveal')}
        />
      )}

      {!isTele && (
        <AudioDrawer
          open={audioOpen && !audioHidden}
          deviceMode={deviceMode}
          mixer={audioMixer}
          onToast={(msg, ms) => showToast(msg, ms)}
          onOpenEffects={() => selectTool('effects')}
          onHide={() => setAudioHidden(true)}
          onClose={() => {
            setAudioHidden(false);
            setAudioOpen(false);
          }}
        />
      )}

      {/* GRID POPOVER / PANEL */}
      {!isTele && (
        <GridPopover
          open={gridOpen && !gridHidden}
          deviceMode={deviceMode}
          grid={gridUI}
          maxDim={maxDim}
          onChange={(next) => {
            eng.current.grid = next;
            setGridUI(next);
            draw();
            saveMeta();
          }}
          onHide={() => setGridHidden(true)}
          onClose={() => {
            setGridHidden(false);
            setGridOpen(false);
          }}
        />
      )}

      {/* PC RIGHT DOCKED UTILITY PANELS (open alongside the right icon toolbar) */}
      {!isTele && deviceMode === 'pc' && pcMenuPanel === 'brush' && (
        <aside
          className="absolute top-0 bottom-0 right-[78px] z-30 w-[330px] lg:w-[360px] max-w-[calc(100%-78px)] border-l border-[#2b3140] bg-[#151821] shadow-[-12px_0_32px_rgba(0,0,0,0.55)] flex flex-col overflow-hidden px-4 pt-3 pb-4"
          aria-label="Menú de revelar y pincel"
        >
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#2b3140] shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <Flashlight className="w-5 h-5 text-[#f2b84b] shrink-0" />
              <h2 className="font-display text-xl font-semibold text-[#ece5d3] truncate">
                Revelar y pincel
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setPcMenuPanel(null)}
              title="Cerrar panel de revelar y pincel"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#2b3140] bg-[#1f2430] text-[#ece5d3] hover:bg-[#2a3142]"
              aria-label="Cerrar panel de revelar y pincel"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto py-3.5 space-y-4">
            {/* Quick drawing tool selector */}
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-[#9c978b]">Herramienta activa</p>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'reveal', label: 'Revelar', Icon: Flashlight },
                    { id: 'cover', label: 'Tapar', Icon: Moon },
                    { id: 'torch', label: 'Antorcha', Icon: Flame },
                  ] as const
                ).map(({ id, label, Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => selectTool(id)}
                    className={`min-h-[40px] rounded-xl border px-2 text-xs font-medium flex items-center justify-center gap-1.5 transition ${
                      cfg.tool === id
                        ? 'border-[#f2b84b] bg-[#f2b84b] text-[#231702] font-semibold'
                        : 'border-[#2b3140] bg-[#1f2430] text-[#ece5d3] hover:bg-[#2a3142]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Sliders */}
            <div className="space-y-3 rounded-xl border border-[#2b3140] bg-[#0c0e13]/75 p-3.5">
              <label className="block text-xs text-[#9c978b]">
                <div className="flex justify-between mb-1.5">
                  <span>Tamaño del pincel</span>
                  <span className="font-mono font-semibold text-[#ece5d3] tabular-nums">
                    {cfg.brush} px
                  </span>
                </div>
                <input
                  type="range"
                  min={15}
                  max={300}
                  value={cfg.brush}
                  onChange={(e) => {
                    saveCfg({ ...cfg, brush: Number(e.target.value) });
                    draw();
                  }}
                  className="w-full h-6"
                />
              </label>

              <label className="block text-xs text-[#9c978b]">
                <div className="flex justify-between mb-1.5">
                  <span>Suavidad del borde</span>
                  <span className="font-mono font-semibold text-[#ece5d3] tabular-nums">
                    {cfg.soft}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={95}
                  value={cfg.soft}
                  onChange={(e) => {
                    saveCfg({ ...cfg, soft: Number(e.target.value) });
                    draw();
                  }}
                  className="w-full h-6"
                />
              </label>
            </div>

            {/* Master Fog Preview */}
            <div className="space-y-2 rounded-xl border border-[#2b3140] bg-[#0c0e13]/75 p-3.5">
              <p className="text-xs font-semibold text-[#9c978b]">Visibilidad en tu pantalla</p>
              <button
                type="button"
                onClick={() => {
                  eng.current.ghost = !eng.current.ghost;
                  setGhostUI(eng.current.ghost);
                  draw();
                }}
                className={`w-full min-h-[42px] rounded-xl border px-3 text-xs font-medium flex items-center justify-center gap-2 transition ${
                  ghostUI
                    ? 'border-[#f2b84b] bg-[#f2b84b]/20 text-[#ffd984]'
                    : 'border-[#2b3140] bg-[#1f2430] text-[#ece5d3] hover:bg-[#2a3142]'
                }`}
              >
                <Eye className="w-4 h-4 shrink-0" />
                <span>{ghostUI ? 'Niebla: translúcida (solo tú)' : 'Niebla: negra (igual que tele)'}</span>
              </button>
            </div>

            {/* Quick All Dark / Clear */}
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#9c978b]">Acciones rápidas de niebla</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={allDark}
                  className="min-h-[42px] rounded-xl border border-[#2b3140] bg-[#1f2430] text-xs font-semibold text-[#ffb3ad] hover:bg-[#3a1f22]"
                >
                  Todo negro
                </button>
                <button
                  type="button"
                  onClick={allClear}
                  className="min-h-[42px] rounded-xl border border-[#2b3140] bg-[#1f2430] text-xs font-semibold text-[#ffd984] hover:bg-[#2a3142]"
                >
                  Todo visible
                </button>
              </div>
              <button
                type="button"
                onClick={undo}
                className="w-full min-h-[40px] rounded-xl border border-[#2b3140] bg-[#1f2430] text-xs font-medium text-[#ece5d3] hover:bg-[#2a3142] flex items-center justify-center gap-2"
              >
                <Undo2 className="w-4 h-4 text-[#f2b84b]" />
                <span>Deshacer último trazo (Ctrl+Z)</span>
              </button>
            </div>
          </div>
        </aside>
      )}

      {!isTele && deviceMode === 'pc' && pcMenuPanel === 'map' && (
        <aside
          className="absolute top-0 bottom-0 right-[78px] z-30 w-[330px] lg:w-[360px] max-w-[calc(100%-78px)] border-l border-[#2b3140] bg-[#151821] shadow-[-12px_0_32px_rgba(0,0,0,0.55)] flex flex-col overflow-hidden px-4 pt-3 pb-4"
          aria-label="Menú de mapas y capas"
        >
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#2b3140] shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <MapIcon className="w-5 h-5 text-[#f2b84b] shrink-0" />
              <h2 className="font-display text-xl font-semibold text-[#ece5d3] truncate">
                Mapas y capas
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setPcMenuPanel(null)}
              title="Cerrar panel de mapas y capas"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#2b3140] bg-[#1f2430] text-[#ece5d3] hover:bg-[#2a3142]"
              aria-label="Cerrar panel de mapas y capas"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto py-3.5 space-y-3.5">
            {/* Biblioteca de mapas guardados y archivo */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onOpenMapsModal('maps')}
                className="min-h-[44px] rounded-xl border border-[#f2b84b]/60 bg-[#f2b84b]/15 px-3 text-xs font-semibold text-[#ffd984] hover:bg-[#f2b84b]/25 flex items-center justify-center gap-1.5"
              >
                <Layers className="w-4 h-4 text-[#f2b84b]" />
                <span>Mapas guardados</span>
              </button>
              <button
                type="button"
                onClick={triggerOpenFile}
                className="min-h-[44px] rounded-xl border border-[#2b3140] bg-[#1f2430] px-3 text-xs font-medium text-[#ece5d3] hover:bg-[#2a3142] flex items-center justify-center gap-1.5"
              >
                <FolderOpen className="w-4 h-4 text-[#f2b84b]" />
                <span>Cargar mapa</span>
              </button>
            </div>

            {/* Capas del mapa */}
            {layersUI && layersUI.recs.length > 0 && (
              <div className="rounded-xl border border-[#2b3140] bg-[#0c0e13]/75 p-3 space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs text-[#9c978b]">
                  <span className="font-semibold text-[#ece5d3]">Capas del mapa</span>
                  <div className="flex items-center gap-1.5">
                    <span className="tabular-nums">
                      Capa {layersUI.recs.find((r) => r.id === activeLayerId)?.layer || 1} de{' '}
                      {layersUI.recs.length}
                    </span>
                    {layersUI.recs.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          setLayersReorderMode((v) => !v);
                          setLayerSwapPickId(null);
                        }}
                        title="Reorganizar el orden de las capas"
                        className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold transition ${
                          layersReorderMode
                            ? 'bg-[#f2b84b] text-[#231702]'
                            : 'border border-[#2b3140] bg-[#151821] text-[#ece5d3] hover:bg-[#1f2430]'
                        }`}
                      >
                        <ArrowUpDown className="w-3 h-3" />
                        <span>{layersReorderMode ? 'Listo' : 'Ordenar'}</span>
                      </button>
                    )}
                  </div>
                </div>
                {layersReorderMode && layersUI.recs.length > 1 ? (
                  <div className="space-y-1.5 max-h-40 overflow-y-auto pr-0.5">
                    <p className="text-[11px] text-[#9c978b]">
                      Usa las flechas o toca dos capas para intercambiarlas.
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {layersUI.recs.map((r, idx) => {
                        const isActive = r.id === activeLayerId;
                        const isPicked = r.id === layerSwapPickId;
                        return (
                          <div
                            key={r.id}
                            className={`inline-flex items-center gap-0.5 rounded-lg border px-1 py-0.5 text-xs ${
                              isPicked
                                ? 'border-[#f2b84b] bg-[#f2b84b]/25 text-[#ffd984]'
                                : isActive
                                  ? 'border-[#f2b84b]/60 bg-[#1b202b] text-[#ffd984]'
                                  : 'border-[#2b3140] bg-[#151821] text-[#ece5d3]'
                            }`}
                          >
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => moveLayerInOrder(r.id, -1)}
                              aria-label={`Mover capa ${r.layer} antes`}
                              className="flex h-6 w-5 items-center justify-center rounded text-[#9c978b] hover:bg-[#2a3142] hover:text-[#ece5d3] disabled:opacity-30"
                            >
                              <ChevronLeft className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleLayerOrderTap(r.id)}
                              className="px-1 font-mono font-semibold"
                            >
                              {r.layer}
                            </button>
                            <button
                              type="button"
                              disabled={idx === layersUI.recs.length - 1}
                              onClick={() => moveLayerInOrder(r.id, 1)}
                              aria-label={`Mover capa ${r.layer} después`}
                              className="flex h-6 w-5 items-center justify-center rounded text-[#9c978b] hover:bg-[#2a3142] hover:text-[#ece5d3] disabled:opacity-30"
                            >
                              <ChevronRight className="w-3 h-3" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-6 gap-1.5 max-h-28 overflow-y-auto">
                    {layersUI.recs.map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => switchLayer(r.id)}
                        className={`min-h-[34px] rounded-lg text-xs font-mono ${
                          r.id === activeLayerId
                            ? 'bg-[#f2b84b] text-[#231702] font-bold'
                            : 'border border-[#2b3140] bg-[#1f2430] text-[#ece5d3]'
                        }`}
                      >
                        {r.layer}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Recorte & División en capas */}
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#9c978b]">Recortar y dividir en capas</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (!eng.current.bmp) return showToast('Abre primero un mapa');
                    setFreeOpen(true);
                  }}
                  className="min-h-[40px] rounded-xl border border-[#2b3140] bg-[#1f2430] px-2 text-xs font-medium text-[#ece5d3] hover:bg-[#2a3142] flex items-center justify-center gap-1.5"
                >
                  <PenTool className="w-3.5 h-3.5 text-[#f2b84b] shrink-0" />
                  <span>Recorte libre</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!eng.current.bmp) return showToast('Abre primero un mapa');
                    setCutOpen(true);
                  }}
                  className="min-h-[40px] rounded-xl border border-[#2b3140] bg-[#1f2430] px-2 text-xs font-medium text-[#ece5d3] hover:bg-[#2a3142] flex items-center justify-center gap-1.5"
                >
                  <Scissors className="w-3.5 h-3.5 text-[#f2b84b] shrink-0" />
                  <span>Cortar en capas</span>
                </button>
              </div>
            </div>

            {/* Zoom & Encuadre */}
            <div className="rounded-xl border border-[#2b3140] bg-[#0c0e13]/75 p-3.5 space-y-3">
              <label className="block text-xs text-[#9c978b]">
                <div className="flex justify-between mb-1">
                  <span>Zoom del mapa</span>
                  <span className="font-mono text-[#ece5d3] tabular-nums">{zoomSlider}%</span>
                </div>
                <input
                  type="range"
                  min={-250}
                  max={500}
                  value={zoomSlider}
                  onChange={(e) => {
                    const E = eng.current;
                    if (!E.bmp) return;
                    zoomAt(
                      E.W / 2,
                      E.H / 2,
                      (E.fitS * Math.pow(2, Number(e.target.value) / 100)) / E.view.s
                    );
                  }}
                  className="w-full h-6"
                />
              </label>

              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() => fitView('fit')}
                  className="min-h-[38px] rounded-xl border border-[#2b3140] bg-[#1f2430] text-xs text-[#ece5d3] hover:bg-[#2a3142]"
                >
                  Ajustar
                </button>
                <button
                  type="button"
                  onClick={() => fitView('fill')}
                  className="min-h-[38px] rounded-xl border border-[#2b3140] bg-[#1f2430] text-xs text-[#ece5d3] hover:bg-[#2a3142]"
                >
                  Llenar
                </button>
                <button
                  type="button"
                  onClick={toggleFull}
                  className="min-h-[38px] rounded-xl border border-[#2b3140] bg-[#1f2430] text-xs text-[#ece5d3] hover:bg-[#2a3142] flex items-center justify-center gap-1"
                >
                  <Maximize2 className="w-3.5 h-3.5 text-[#f2b84b]" />
                  <span>Comp.</span>
                </button>
                <button
                  type="button"
                  onClick={() => rotateMap(-1)}
                  className="min-h-[38px] rounded-xl border border-[#2b3140] bg-[#1f2430] text-xs text-[#ece5d3] hover:bg-[#2a3142] flex items-center justify-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-[#f2b84b]" />
                  <span>Girar −90°</span>
                </button>
                <button
                  type="button"
                  onClick={() => rotateMap(1)}
                  className="min-h-[38px] rounded-xl border border-[#2b3140] bg-[#1f2430] text-xs text-[#ece5d3] hover:bg-[#2a3142] flex items-center justify-center gap-1"
                >
                  <RotateCw className="w-3.5 h-3.5 text-[#f2b84b]" />
                  <span>Girar +90°</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!eng.current.bmp) return showToast('Abre primero un mapa');
                    setPcMenuPanel(null);
                    setGridHidden(false);
                    setGridOpen(true);
                    if (!eng.current.grid.on) {
                      eng.current.grid.on = true;
                      setGridUI({ ...eng.current.grid });
                      draw();
                      saveMeta();
                    }
                  }}
                  className={`min-h-[38px] rounded-xl border text-xs flex items-center justify-center gap-1 ${
                    gridUI.on
                      ? 'border-[#f2b84b] bg-[#f2b84b]/20 text-[#ffd984]'
                      : 'border-[#2b3140] bg-[#1f2430] text-[#ece5d3] hover:bg-[#2a3142]'
                  }`}
                >
                  <Grid3X3 className="w-3.5 h-3.5" />
                  <span>Cuadrícula</span>
                </button>
              </div>
            </div>

            {/* Video / GIF Bar */}
            {mediaUI.show && (
              <div className="rounded-xl border border-[#2b3140] bg-[#0c0e13]/75 p-3 space-y-2">
                <div className="flex items-center justify-between text-xs text-[#9c978b]">
                  <span className="font-semibold text-[#ece5d3]">Vídeo / GIF</span>
                  <span>
                    {mediaUI.ppBusy
                      ? mediaUI.ppPct || 'preparando…'
                      : `${mediaUI.video ? 'vídeo' : 'GIF'} ${
                          mediaUI.pp ? 'ida y vuelta' : 'en bucle'
                        }`}
                  </span>
                </div>
                <button
                  type="button"
                  disabled={mediaUI.ppBusy}
                  onClick={() => {
                    const a = eng.current.anim;
                    if (!a || a.ppBusy) return;
                    setPingPong(!a.pp).then(() => {
                      if (eng.current.curRec && eng.current.anim) {
                        eng.current.curRec.pp = !!eng.current.anim.pp;
                        saveMeta();
                      }
                      sendMedia();
                    });
                  }}
                  className={`w-full min-h-[36px] rounded-lg border text-xs font-medium ${
                    mediaUI.pp
                      ? 'border-[#f2b84b] bg-[#f2b84b] text-[#231702] font-semibold'
                      : 'border-[#2b3140] bg-[#1f2430] text-[#ece5d3]'
                  }`}
                >
                  {mediaUI.ppBusy
                    ? '⏳ Preparando…'
                    : mediaUI.pp
                      ? '↔ Ida y vuelta: sí'
                      : '↔ Ida y vuelta'}
                </button>
                <div className={mediaUI.video ? 'grid grid-cols-3 gap-1.5' : 'grid grid-cols-1 gap-1.5'}>
                  <button
                    type="button"
                    onClick={togglePlay}
                    className="min-h-[36px] rounded-lg border border-[#2b3140] bg-[#1f2430] text-xs text-[#ece5d3]"
                  >
                    {mediaUI.paused ? '▶ Seguir' : '⏸ Pausa'}
                  </button>
                  {mediaUI.video && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          const a = eng.current.anim;
                          if (a?.video) {
                            if (a.pp && a.buf) {
                              a.ppPos = 0;
                              a.ppDir = 1;
                            } else {
                              (a.el as HTMLVideoElement).currentTime = 0;
                            }
                            a.force = true;
                            sendMedia();
                          }
                        }}
                        className="min-h-[36px] rounded-lg border border-[#2b3140] bg-[#1f2430] text-xs text-[#ece5d3]"
                      >
                        ⏮ Inicio
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const a = eng.current.anim;
                          if (!a?.video) return;
                          const el = a.el as HTMLVideoElement;
                          const L = [0.5, 1, 1.5, 2];
                          el.playbackRate = L[(L.indexOf(el.playbackRate) + 1) % L.length];
                          syncMediaUI();
                          sendMedia();
                        }}
                        className="min-h-[36px] rounded-lg border border-[#2b3140] bg-[#1f2430] text-xs font-mono text-[#ece5d3]"
                      >
                        {mediaUI.speed}×
                      </button>
                    </>
                  )}
                </div>
                {!mediaUI.video && (
                  <div className="space-y-1.5 pt-0.5">
                    <div className="flex items-center justify-between text-xs text-[#9c978b]">
                      <span>Velocidad del GIF</span>
                      <span className="font-mono font-semibold text-[#f2b84b] tabular-nums">
                        {formatGifSpeed(mediaUI.speed)}
                      </span>
                    </div>
                    <div className="grid grid-cols-[32px_1fr_32px] items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setGifSpeed(mediaUI.speed - 0.1)}
                        disabled={mediaUI.speed <= 1}
                        aria-label="Reducir velocidad del GIF"
                        className="h-8 rounded-lg border border-[#2b3140] bg-[#1f2430] text-xs font-bold text-[#ece5d3] hover:bg-[#2a3142] disabled:opacity-40"
                      >
                        −
                      </button>
                      <input
                        type="range"
                        min={1}
                        max={5}
                        step={0.1}
                        value={clamp(mediaUI.speed || 1, 1, 5)}
                        onChange={(e) => setGifSpeed(Number(e.target.value))}
                        aria-label="Velocidad del GIF"
                        className="w-full h-5"
                      />
                      <button
                        type="button"
                        onClick={() => setGifSpeed(mediaUI.speed + 0.1)}
                        disabled={mediaUI.speed >= 5}
                        aria-label="Aumentar velocidad del GIF"
                        className="h-8 rounded-lg border border-[#2b3140] bg-[#1f2430] text-xs font-bold text-[#ece5d3] hover:bg-[#2a3142] disabled:opacity-40"
                      >
                        +
                      </button>
                    </div>
                  </div>
                )}
                {mediaUI.video && (
                  <div className="grid grid-cols-[54px_1fr] items-center gap-1.5 text-xs text-[#9c978b]">
                    <span>Tiempo</span>
                    <input
                      type="range"
                      min={0}
                      max={1000}
                      value={mediaUI.seek}
                      onChange={(e) => {
                        const a = eng.current.anim;
                        if (!a?.video) return;
                        const el = a.el as HTMLVideoElement;
                        if (!el.duration) return;
                        const tt = (Number(e.target.value) / 1000) * el.duration;
                        if (a.pp && a.buf) a.ppPos = Math.min(tt, a.buf.length / a.fps - 0.001);
                        else el.currentTime = tt;
                        a.force = true;
                        sendMedia();
                      }}
                      className="w-full h-5"
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        </aside>
      )}

      {!isTele && deviceMode === 'pc' && pcMenuPanel === 'tv' && (
        <aside
          className="absolute top-0 bottom-0 right-[78px] z-30 w-[330px] lg:w-[360px] max-w-[calc(100%-78px)] border-l border-[#2b3140] bg-[#151821] shadow-[-12px_0_32px_rgba(0,0,0,0.55)] flex flex-col overflow-hidden px-4 pt-3 pb-4"
          aria-label="Menú de tele y proyección"
        >
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#2b3140] shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <Tv className="w-5 h-5 text-[#f2b84b] shrink-0" />
              <h2 className="font-display text-xl font-semibold text-[#ece5d3] truncate">
                Tele y proyección
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setPcMenuPanel(null)}
              title="Cerrar panel de tele"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#2b3140] bg-[#1f2430] text-[#ece5d3] hover:bg-[#2a3142]"
              aria-label="Cerrar panel de tele"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto py-3.5 space-y-3">
            <div className="space-y-2 rounded-xl border border-[#2b3140] bg-[#0c0e13]/75 p-3.5">
              <p className="text-xs font-semibold text-[#9c978b]">Conexión con la pantalla de jugadores</p>
              <button
                type="button"
                onClick={sendToTV}
                className={`w-full min-h-[44px] rounded-xl border px-3 text-xs font-semibold transition ${
                  teleOkUI
                    ? 'border-[#4c8f5c] bg-[#2f5d3a] text-white'
                    : 'border-[#f2b84b] bg-[#f2b84b] text-[#231702] hover:bg-[#ffca68]'
                }`}
              >
                {fsTvUI
                  ? '📺 Salir de tele ✓'
                  : teleOkUI
                    ? '📺 Tele conectada ✓'
                    : '📺 Enviar a tele (tecla T)'}
              </button>
              <button
                type="button"
                onClick={openTeleWindow}
                className="w-full min-h-[42px] rounded-xl border border-[#2b3140] bg-[#1f2430] px-3 text-xs font-medium text-[#ece5d3] hover:bg-[#2a3142]"
              >
                🪟 Abrir tele en ventana aparte
              </button>
            </div>

            <div className="space-y-2 rounded-xl border border-[#2b3140] bg-[#0c0e13]/75 p-3.5">
              <p className="text-xs font-semibold text-[#9c978b]">Qué ven los jugadores y el Máster</p>
              <button
                type="button"
                onClick={() => {
                  eng.current.ghost = !eng.current.ghost;
                  setGhostUI(eng.current.ghost);
                  draw();
                }}
                className={`w-full min-h-[42px] rounded-xl border px-3 text-xs font-medium transition ${
                  ghostUI
                    ? 'border-[#f2b84b] bg-[#f2b84b]/20 text-[#ffd984]'
                    : 'border-[#2b3140] bg-[#1f2430] text-[#ece5d3] hover:bg-[#2a3142]'
                }`}
              >
                {ghostUI ? '👁 Tu niebla: translúcida (solo tú)' : '👁 Tu niebla: negra (como en la tele)'}
              </button>
              <button
                type="button"
                onClick={() => {
                  eng.current.follow = !eng.current.follow;
                  eng.current.lastViewSent = '';
                  setFollowUI(eng.current.follow);
                  draw();
                }}
                className={`w-full min-h-[42px] rounded-xl border px-3 text-xs font-medium transition ${
                  followUI
                    ? 'border-[#f2b84b] bg-[#f2b84b] text-[#231702] font-semibold'
                    : 'border-[#2b3140] bg-[#1f2430] text-[#ece5d3] hover:bg-[#2a3142]'
                }`}
              >
                {followUI ? '🔗 Encuadre tele: sigue tu zoom' : '🔗 Encuadre tele: muestra todo el mapa'}
              </button>
              <button
                type="button"
                onClick={() => {
                  const nextPtr = !cfg.ptr;
                  saveCfg({ ...cfg, ptr: nextPtr });
                  eng.current.lastCurKey = '';
                  draw();
                  showToast(nextPtr ? 'Puntero visible en tele' : 'Puntero oculto en tele', 1800);
                }}
                className={`w-full min-h-[42px] rounded-xl border px-3 text-xs font-medium transition ${
                  cfg.ptr
                    ? 'border-[#f2b84b] bg-[#f2b84b] text-[#231702] font-semibold'
                    : 'border-[#2b3140] bg-[#1f2430] text-[#ece5d3] hover:bg-[#2a3142]'
                }`}
              >
                {cfg.ptr ? '👆 Puntero en la tele: Sí' : '👆 Puntero en la tele: No'}
              </button>
            </div>
          </div>
        </aside>
      )}

      {/* PC FIXED RIGHT VERTICAL ICON TOOLBAR */}
      {!isTele && deviceMode === 'pc' && (
        <aside
          className="w-[78px] shrink-0 border-l border-[#2b3140] bg-[#151821] px-1.5 py-2 overflow-y-auto flex flex-col items-stretch gap-1 select-none z-20"
          aria-label="Barra de herramientas lateral derecha"
        >
          {/* 1. Cargar mapas */}
          <button
            type="button"
            onClick={triggerOpenFile}
            title="Cargar mapa (imagen, GIF o vídeo — tecla O)"
            className="min-h-[38px] rounded-xl border border-[#2b3140] bg-[#1f2430] text-[#ece5d3] hover:bg-[#2a3142] px-1 py-1 flex flex-col items-center justify-center gap-0.5 transition"
          >
            <FolderOpen className="w-4 h-4 text-[#f2b84b] shrink-0" />
            <span className="text-[10px] leading-none truncate max-w-full">Cargar</span>
          </button>

          {/* 2. Mapas y capas del mapa */}
          <button
            type="button"
            onClick={() => togglePcUtilityPanel('map')}
            title="Mapas guardados, capas, zoom, encuadre, recorte y vídeo/GIF"
            aria-expanded={pcMenuPanel === 'map'}
            className={`min-h-[38px] rounded-xl border px-1 py-1 flex flex-col items-center justify-center gap-0.5 transition ${
              pcMenuPanel === 'map'
                ? 'border-[#f2b84b] bg-[#f2b84b] text-[#231702] font-semibold'
                : 'border-[#2b3140] bg-[#1f2430] text-[#ece5d3] hover:bg-[#2a3142]'
            }`}
          >
            <Layers className="w-4 h-4 shrink-0" />
            <span className="text-[10px] leading-none truncate max-w-full">Mapas</span>
          </button>

          {/* 3. Revelar + Pincel */}
          <button
            type="button"
            onClick={handlePcRevealClick}
            title="Revelar niebla y ajustar tamaño/suavidad del pincel (tecla 1)"
            aria-expanded={pcMenuPanel === 'brush'}
            className={`min-h-[38px] rounded-xl border px-1 py-1 flex flex-col items-center justify-center gap-0.5 transition ${
              pcMenuPanel === 'brush'
                ? 'border-[#f2b84b] bg-[#f2b84b] text-[#231702] font-semibold'
                : cfg.tool === 'reveal'
                  ? 'border-[#f2b84b]/75 bg-[#f2b84b]/20 text-[#ffd984] font-semibold'
                  : 'border-[#2b3140] bg-[#1f2430] text-[#ece5d3] hover:bg-[#2a3142]'
            }`}
          >
            <Flashlight className="w-4 h-4 shrink-0" />
            <span className="text-[10px] leading-none truncate max-w-full">Revelar</span>
          </button>

          {/* 4. Tapar */}
          <button
            type="button"
            onClick={() => selectTool('cover')}
            title="Tapar con niebla (tecla 2)"
            className={`min-h-[38px] rounded-xl border px-1 py-1 flex flex-col items-center justify-center gap-0.5 transition ${
              cfg.tool === 'cover'
                ? 'border-[#f2b84b] bg-[#f2b84b] text-[#231702] font-semibold'
                : 'border-[#2b3140] bg-[#1f2430] text-[#ece5d3] hover:bg-[#2a3142]'
            }`}
          >
            <Moon className="w-4 h-4 shrink-0" />
            <span className="text-[10px] leading-none truncate max-w-full">Tapar</span>
          </button>

          {/* 5. Música, volúmenes y efectos visuales */}
          <button
            type="button"
            onClick={togglePcAudioPanel}
            title="Cargar música, controlar volúmenes y efectos de sonido"
            aria-expanded={audioOpen && !audioHidden}
            className={`min-h-[38px] rounded-xl border px-1 py-1 flex flex-col items-center justify-center gap-0.5 transition ${
              audioOpen && !audioHidden
                ? 'border-[#f2b84b] bg-[#f2b84b] text-[#231702] font-semibold'
                : activeAudioCount > 0
                  ? 'border-[#f2b84b]/60 bg-[#f2b84b]/15 text-[#ffd984] font-medium'
                  : 'border-[#2b3140] bg-[#1f2430] text-[#ece5d3] hover:bg-[#2a3142]'
            }`}
          >
            <Music className="w-4 h-4 shrink-0" />
            <span className="text-[10px] leading-none truncate max-w-full tabular-nums">
              {activeAudioCount > 0 ? `Audios ${activeAudioCount}` : 'Audios'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => togglePcToolPanel('effects')}
            title="Efectos visuales y su sonido (tecla 6)"
            aria-expanded={cfg.tool === 'effects' && !drawerHidden}
            className={`min-h-[38px] rounded-xl border px-1 py-1 flex flex-col items-center justify-center gap-0.5 transition ${
              cfg.tool === 'effects' && !drawerHidden
                ? 'border-[#f2b84b] bg-[#f2b84b] text-[#231702] font-semibold'
                : cfg.tool === 'effects'
                  ? 'border-[#f2b84b]/60 bg-[#f2b84b]/15 text-[#ffd984] font-medium'
                  : 'border-[#2b3140] bg-[#1f2430] text-[#ece5d3] hover:bg-[#2a3142]'
            }`}
          >
            <Sparkles className="w-4 h-4 shrink-0" />
            <span className="text-[10px] leading-none truncate max-w-full">Efectos</span>
          </button>

          {/* 6. Cuadrícula */}
          <button
            type="button"
            onClick={() => {
              if (!eng.current.bmp) return showToast('Abre primero un mapa');
              if (gridOpen && !gridHidden) {
                setGridOpen(false);
                setGridHidden(false);
                return;
              }
              if (['traps', 'icons', 'effects'].includes(cfg.tool)) {
                setDrawerHidden(true);
              }
              setAudioOpen(false);
              setAudioHidden(false);
              setPcMenuPanel(null);
              setGridHidden(false);
              setGridOpen(true);
              if (!eng.current.grid.on) {
                eng.current.grid.on = true;
                setGridUI({ ...eng.current.grid });
                draw();
                saveMeta();
              }
            }}
            title="Configurar cuadrícula (visible por encima de la niebla)"
            aria-expanded={gridOpen && !gridHidden}
            className={`min-h-[38px] rounded-xl border px-1 py-1 flex flex-col items-center justify-center gap-0.5 transition ${
              gridOpen && !gridHidden
                ? 'border-[#f2b84b] bg-[#f2b84b] text-[#231702] font-semibold'
                : gridUI.on
                  ? 'border-[#f2b84b]/60 bg-[#f2b84b]/15 text-[#ffd984] font-medium'
                  : 'border-[#2b3140] bg-[#1f2430] text-[#ece5d3] hover:bg-[#2a3142]'
            }`}
          >
            <Grid3X3 className="w-4 h-4 shrink-0" />
            <span className="text-[10px] leading-none truncate max-w-full">Cuadrícula</span>
          </button>

          <div className="my-0.5 border-t border-[#2b3140]" />

          {/* Remaining tools */}
          <button
            type="button"
            onClick={() => selectTool('pan')}
            title="Arrastrar mapa (tecla 3)"
            className={`min-h-[38px] rounded-xl border px-1 py-1 flex flex-col items-center justify-center gap-0.5 transition ${
              cfg.tool === 'pan'
                ? 'border-[#f2b84b] bg-[#f2b84b] text-[#231702] font-semibold'
                : 'border-[#2b3140] bg-[#1f2430] text-[#ece5d3] hover:bg-[#2a3142]'
            }`}
          >
            <Hand className="w-4 h-4 shrink-0" />
            <span className="text-[10px] leading-none truncate max-w-full">Mover</span>
          </button>

          <button
            type="button"
            onClick={() => selectTool('torch')}
            title="Antorcha (0 num.)"
            className={`min-h-[38px] rounded-xl border px-1 py-1 flex flex-col items-center justify-center gap-0.5 transition ${
              cfg.tool === 'torch'
                ? 'border-[#f2b84b] bg-[#f2b84b] text-[#231702] font-semibold'
                : 'border-[#2b3140] bg-[#1f2430] text-[#ece5d3] hover:bg-[#2a3142]'
            }`}
          >
            <Flame className="w-4 h-4 shrink-0" />
            <span className="text-[10px] leading-none truncate max-w-full">Antorcha</span>
          </button>

          {(
            [
              { id: 'traps', label: 'Trampas', title: 'Trampas (tecla 4)', Icon: AlertTriangle },
              { id: 'icons', label: 'Iconos', title: 'Iconos propios (tecla 5)', Icon: Tag },
            ] as const
          ).map(({ id, label, title, Icon }) => {
            const isTool = cfg.tool === id;
            const isOpen = isTool && !drawerHidden;
            return (
              <button
                key={id}
                type="button"
                onClick={() => togglePcToolPanel(id)}
                title={title}
                aria-expanded={isOpen}
                className={`min-h-[38px] rounded-xl border px-1 py-1 flex flex-col items-center justify-center gap-0.5 transition ${
                  isOpen
                    ? 'border-[#f2b84b] bg-[#f2b84b] text-[#231702] font-semibold'
                    : isTool
                      ? 'border-[#f2b84b]/60 bg-[#f2b84b]/15 text-[#ffd984] font-medium'
                      : 'border-[#2b3140] bg-[#1f2430] text-[#ece5d3] hover:bg-[#2a3142]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="text-[10px] leading-none truncate max-w-full">{label}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => togglePcUtilityPanel('tv')}
            title="Enviar a tele, tele en ventana, niebla y puntero"
            aria-expanded={pcMenuPanel === 'tv'}
            className={`min-h-[38px] rounded-xl border px-1 py-1 flex flex-col items-center justify-center gap-0.5 transition ${
              pcMenuPanel === 'tv'
                ? 'border-[#f2b84b] bg-[#f2b84b] text-[#231702] font-semibold'
                : teleOkUI
                  ? 'border-[#4c8f5c] bg-[#2f5d3a] text-white font-medium'
                  : 'border-[#2b3140] bg-[#1f2430] text-[#ece5d3] hover:bg-[#2a3142]'
            }`}
          >
            <Tv className="w-4 h-4 shrink-0" />
            <span className="text-[10px] leading-none truncate max-w-full">Tele</span>
          </button>

          <button
            type="button"
            onClick={undo}
            title="Deshacer último trazo (Ctrl+Z)"
            className="min-h-[38px] rounded-xl border border-[#2b3140] bg-[#1f2430] text-[#ece5d3] hover:bg-[#2a3142] px-1 py-1 flex flex-col items-center justify-center gap-0.5 transition"
          >
            <Undo2 className="w-4 h-4 text-[#f2b84b] shrink-0" />
            <span className="text-[10px] leading-none truncate max-w-full">Deshacer</span>
          </button>

          <button
            type="button"
            onClick={() => setHelpOpen(true)}
            title="Ayuda paso a paso"
            className="min-h-[38px] rounded-xl border border-[#2b3140] bg-[#1f2430] text-[#ece5d3] hover:bg-[#2a3142] px-1 py-1 flex flex-col items-center justify-center gap-0.5 transition"
          >
            <HelpCircle className="w-4 h-4 text-[#f2b84b] shrink-0" />
            <span className="text-[10px] leading-none truncate max-w-full">Ayuda</span>
          </button>
        </aside>
      )}

      {/* CONTEXT MENU */}
      {!isTele && ctxMenu && (
        <div
          role="menu"
          className="fixed z-50 w-56 rounded-2xl border border-[#2b3140] bg-[#151821]/98 p-1.5 shadow-2xl"
          style={{ left: `${ctxMenu.x}px`, top: `${ctxMenu.y}px` }}
          onContextMenu={(e) => e.preventDefault()}
        >
          <div className="truncate border-b border-[#2b3140] px-3 py-2 text-xs font-semibold text-[#9c978b]">
            {ctxMenu.title}
          </div>
          <button
            type="button"
            onClick={() => handleCtxAction('move')}
            className="w-full text-left px-3 py-2.5 rounded-xl text-sm text-[#ece5d3] hover:bg-[#1f2430]"
          >
            ✥ Mover
          </button>
          <button
            type="button"
            onClick={() => handleCtxAction('rot')}
            className="w-full text-left px-3 py-2.5 rounded-xl text-sm text-[#ece5d3] hover:bg-[#1f2430]"
          >
            ↻ Rotar ({ctxMenu.rot}°)
          </button>
          <button
            type="button"
            onClick={() => handleCtxAction('dup')}
            className="w-full text-left px-3 py-2.5 rounded-xl text-sm text-[#ece5d3] hover:bg-[#1f2430]"
          >
            ⧉ Duplicar
          </button>
          <button
            type="button"
            onClick={() => handleCtxAction('up')}
            className="w-full text-left px-3 py-2.5 rounded-xl text-sm text-[#ece5d3] hover:bg-[#1f2430]"
          >
            ＋ Ampliar
          </button>
          <button
            type="button"
            onClick={() => handleCtxAction('down')}
            className="w-full text-left px-3 py-2.5 rounded-xl text-sm text-[#ece5d3] hover:bg-[#1f2430]"
          >
            － Reducir
          </button>
          {ctxMenu.kind === 'trap' && (
            <button
              type="button"
              onClick={() => handleCtxAction('toggleTrap')}
              className={`w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium ${
                ctxMenu.state === 'sprung'
                  ? 'text-[#aef2cc] hover:bg-[#1f2430]'
                  : 'text-[#ffd984] hover:bg-[#1f2430]'
              }`}
            >
              {ctxMenu.state === 'sprung'
                ? '👁 Visible en tele · Ocultar'
                : '💥 Activar (visible en tele)'}
            </button>
          )}
          {ctxMenu.kind === 'token' && (
            <button
              type="button"
              onClick={() => handleCtxAction('top')}
              className="w-full text-left px-3 py-2.5 rounded-xl text-sm text-[#ece5d3] hover:bg-[#1f2430]"
            >
              📺 Siempre en tele: {ctxMenu.top ? 'Sí' : 'No'}
            </button>
          )}
          <button
            type="button"
            onClick={() => handleCtxAction('del')}
            className="w-full text-left px-3 py-2.5 rounded-xl text-sm text-[#ffb3ad] hover:bg-[#8d2b2b]"
          >
            🗑 Eliminar
          </button>
        </div>
      )}

      {/* MODALS: Help, Cut Layers, Freehand Crop */}
      <HelpModal open={helpOpen} onClose={() => setHelpOpen(false)} />
      <CutLayersModal
        open={cutOpen}
        getSource={getCutSource}
        onFlushCurrent={flushCurrent}
        onCreatedLayers={async (firstId, count) => {
          await openSaved(firstId);
          showToast(
            `Cortado en ${count} capas. Cambia entre ellas desde el menú (o Alt + número).`,
            6500
          );
        }}
        onToast={(msg) => showToast(msg)}
        onClose={() => setCutOpen(false)}
      />
      <FreeCropModal
        open={freeOpen}
        getSource={getFreeSource}
        onFlushCurrent={flushCurrent}
        onCreatedCrop={async (newMapId, count) => {
          await openSaved(newMapId);
          showToast(
            `Mapa dividido en ${count} capas. Cambia entre ellas en Capas (o Alt + número).`,
            6000
          );
        }}
        onClose={() => setFreeOpen(false)}
      />

      {/* Accessible offscreen map file input */}
      <input
        ref={openFileRef}
        type="file"
        accept="image/*,video/*"
        tabIndex={-1}
        aria-hidden="true"
        className="fixed -left-[9999px] top-0 h-px w-px opacity-0 pointer-events-none"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void openFile(f);
          e.target.value = '';
        }}
      />
    </div>
  );
}
