import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Brush,
  Copy,
  Download,
  Eye,
  EyeOff,
  Film,
  FlipHorizontal2,
  FlipVertical2,
  FolderOpen,
  ImagePlus,
  Layers,
  Maximize2,
  Minus,
  MousePointer2,
  Pause,
  Play,
  Plus,
  RefreshCw,
  RotateCw,
  Save,
  Scissors,
  Send,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Undo2,
  Upload,
  Volume2,
  VolumeX,
  Wand2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  VideoExportCancelledError,
  computeExportDimensions,
  computeTargetBitrate,
  encodeDeterministicVideo,
  type VideoQualityPreset,
} from '../utils/videoExport';
import type {
  AnimatorIconSerialized,
  AnimatorLayerParams,
  AnimatorLayerSerialized,
  AnimatorProjectRecord,
  AnimatorStroke,
  CustomEffectDef,
  DeviceMode,
  IconRecord,
  MapRecord,
  QuadPoints,
} from '../types';
import {
  BLENDS,
  BUILTIN_FX,
  BUILTIN_TYPES,
  CUSTOM_FX_EXAMPLE,
  CUSTOM_FX_GUIDE,
  SLIDERS,
  TAU,
  buildCustomFxAIPrompt,
  buildSampleScene,
  clamp,
  compileCustomFx,
  createNewLayer,
  defToEffectType,
  deserializeLayer,
  genPts,
  getPreviewVariant,
  inPath,
  inPoly,
  makePreviewBase,
  renderAnimatorLayer,
  sanitizeCustomDef,
  serializeLayer,
  shiftLayer,
  slugifyName,
  updateBox,
  type AnimatorLayerRuntime,
  type EffectDrawFn,
  type EffectTypeDef,
  type PreviewBaseVariant,
} from '../utils/animatorEngine';
import {
  dbAllCustomFx,
  dbAllIcons,
  dbDelCustomFx,
  dbDelIcon,
  dbGetAnimator,
  dbPutAnimator,
  dbPutCustomFx,
  dbPutIcon,
  dbPutMap,
} from '../utils/db';
import { canvasToPngBlob, createNieblaMapFromAnimator } from '../utils/animatorToNiebla';
import {
  BoltStrikeTracker,
  playBoltThunder,
  preloadBoltThunder,
  setBoltThunderVolume,
  stopAllBoltThunder,
  unlockBoltAudio,
} from '../utils/boltAudio';
import {
  preloadCampfireAudio,
  stopCampfireAudio,
  syncCampfireAudio,
  unlockCampfireAudio,
} from '../utils/campfireAudio';
import {
  PRESET_VOLCANIC_ANIM_ID,
  ensureVolcanicDragonsPreset,
} from '../utils/presetMaps';
import {
  blobToDataUrl,
  buildCompositeMapBlob,
  cloneQuad,
  createDefaultQuadForImage,
  cropQuadSubRegion,
  deserializeIcon,
  edgeMidpointsOfQuad,
  fileToIconDataUrl,
  loadIconImageAsync,
  pointInQuad,
  quadBounds,
  quadCenter,
  renderIconsToContext,
  resetQuadPreserveCenter,
  rotateQuad90,
  serializeIcon,
  shiftQuad,
  type AnimatorIconRuntime,
} from '../utils/iconWarp';
import { IconFreehandCropModal } from './animator/IconFreehandCropModal';

interface AnimatorWorkspaceProps {
  deviceMode: DeviceMode;
  openAnimatorRequest: { id: string; seq: number } | null;
  customFxVersion: number;
  onSendMapToNiebla: (mapId: string) => void;
  onDataChanged: () => void;
}

type MobileTab = 'tpls' | 'icons' | 'insp' | 'layers' | 'custom' | 'export';

interface DragState {
  mode:
    | 'pan'
    | 'brush'
    | 'draw'
    | 'pt'
    | 'move'
    | 'resize'
    | 'iconMove'
    | 'iconCorner'
    | 'iconEdge';
  sx?: number;
  sy?: number;
  cx0?: number;
  cy0?: number;
  moved?: boolean;
  pts?: Array<[number, number]>;
  r?: number;
  type?: string;
  x0?: number;
  y0?: number;
  x1?: number;
  y1?: number;
  L?: AnimatorLayerRuntime;
  i?: number;
  dx?: number;
  dy?: number;
  h?: string;
  o?: { x: number; y: number; w: number; h: number };
  pts0?: Array<[number, number]> | null;
  icon?: AnimatorIconRuntime;
  cornerIdx?: number;
  edgeI0?: number;
  edgeI1?: number;
  quad0?: QuadPoints;
  startPt?: { x: number; y: number };
}

const CURSORS: Record<string, string> = {
  nw: 'nwse-resize',
  se: 'nwse-resize',
  ne: 'nesw-resize',
  sw: 'nesw-resize',
  n: 'ns-resize',
  s: 'ns-resize',
  e: 'ew-resize',
  w: 'ew-resize',
};

const AUTOSAVE_KEY = 'animador-active-id';

function handlesOf(L: AnimatorLayerRuntime): Array<[string, number, number]> {
  return [
    ['nw', L.x, L.y],
    ['n', L.x + L.w / 2, L.y],
    ['ne', L.x + L.w, L.y],
    ['e', L.x + L.w, L.y + L.h / 2],
    ['se', L.x + L.w, L.y + L.h],
    ['s', L.x + L.w / 2, L.y + L.h],
    ['sw', L.x, L.y + L.h],
    ['w', L.x, L.y + L.h / 2],
  ];
}

export function AnimatorWorkspace({
  deviceMode,
  openAnimatorRequest,
  customFxVersion,
  onSendMapToNiebla,
  onDataChanged,
}: AnimatorWorkspaceProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const cvRef = useRef<HTMLCanvasElement>(null);
  const ovRef = useRef<HTMLCanvasElement>(null);
  const fileImgRef = useRef<HTMLInputElement>(null);
  const fileProjRef = useRef<HTMLInputElement>(null);
  const fileFxRef = useRef<HTMLInputElement>(null);
  const fileIconRef = useRef<HTMLInputElement>(null);

  // Engine registries (built-in + custom effects)
  const typesRef = useRef<Record<string, EffectTypeDef>>({ ...BUILTIN_TYPES });
  const fxRef = useRef<Record<string, EffectDrawFn>>({ ...BUILTIN_FX });
  const customDefsRef = useRef<Record<string, CustomEffectDef>>({});
  const pvBasesRef = useRef<Partial<Record<PreviewBaseVariant, HTMLCanvasElement>>>({});
  const pvCanvasMap = useRef<
    Map<string, { c: HTMLCanvasElement; ctx: CanvasRenderingContext2D; L: AnimatorLayerRuntime }>
  >(new Map());

  // Mutable canvas engine state
  const eng = useRef({
    img: null as CanvasImageSource | null,
    imgBlob: null as Blob | null,
    iw: 1,
    ih: 1,
    U: 1,
    R: 1,
    layers: [] as AnimatorLayerRuntime[],
    icons: [] as AnimatorIconRuntime[],
    sel: null as number | null,
    selIconId: null as string | null,
    armed: null as string | null,
    playing: true,
    gspeed: 1,
    fx: true,
    sound: true,
    soundVol: (() => {
      try {
        const raw = localStorage.getItem('animador.soundVol');
        if (raw !== null) {
          const n = Number(raw);
          if (Number.isFinite(n)) return Math.max(0, Math.min(1, n));
        }
      } catch {
        // ignore storage errors
      }
      return 0.75;
    })(),
    preview: false,
    sample: true,
    hover: null as { x: number; y: number } | null,
    mode: 'zone' as 'zone' | 'select',
    brush: 24,
    fill: true,
    pend: [] as AnimatorStroke[],
    V: { zoom: 1, cx: 1, cy: 1 },
    vp: { w: 1, h: 1, dpr: 1 },
    fitS: 1,
    drag: null as DragState | null,
    ptrs: new Map<number, { x: number; y: number }>(),
    pinch: null as { d: number; mx: number; my: number } | null,
    spaceDown: false,
    ovDirty: true,
    exporting: false,
  });

  // React UI state synced cleanly
  const [, setRenderTick] = useState(0);
  const bump = useCallback(() => setRenderTick((t) => t + 1), []);

  const [projectId, setProjectIdState] = useState<string>(() => {
    try {
      return localStorage.getItem(AUTOSAVE_KEY) || 'anim_' + Date.now().toString(36);
    } catch {
      return 'anim_' + Date.now().toString(36);
    }
  });
  const [projectName, setProjectNameState] = useState('Mi mapa animado');
  const projectIdRef = useRef(projectId);
  const projectNameRef = useRef(projectName);
  const userLoadedRef = useRef(false);
  const curImgUrlRef = useRef<string | null>(null);

  const setProjectId = useCallback((id: string) => {
    projectIdRef.current = id;
    setProjectIdState(id);
  }, []);

  const setProjectName = useCallback((nm: string) => {
    projectNameRef.current = nm;
    setProjectNameState(nm);
  }, []);
  const [playingUI, setPlayingUI] = useState(true);
  const [gspeedUI, setGspeedUI] = useState(1);
  const [zoomUI, setZoomUI] = useState(1);
  const [fxUI, setFxUI] = useState(true);
  const [soundUI, setSoundUI] = useState(true);
  const [soundVolUI, setSoundVolUI] = useState<number>(() => eng.current.soundVol);
  const adjustSoundVol = useCallback((delta: number) => {
    const E = eng.current;
    const base = E.soundVol;
    const next = Math.max(0, Math.min(1, Math.round((base + delta) * 100) / 100));
    if (delta > 0 && !E.sound) {
      E.sound = true;
      setSoundUI(true);
    }
    E.soundVol = next;
    setSoundVolUI(next);
    setBoltThunderVolume(E.sound ? next : 0);
    try {
      localStorage.setItem('animador.soundVol', String(next));
    } catch {
      // ignore storage errors
    }
    if (E.sound && next > 0) {
      void unlockBoltAudio();
      void unlockCampfireAudio();
    }
  }, []);
  const boltTrackerRef = useRef(new BoltStrikeTracker());
  const [previewUI, setPreviewUI] = useState(false);
  const [modeUI, setModeUI] = useState<'zone' | 'select'>('zone');
  const [armedUI, setArmedUI] = useState<string | null>(null);
  const [brushUI, setBrushUI] = useState(24);
  const [fillUI, setFillUI] = useState(true);
  const [pendCount, setPendCount] = useState(0);
  const [selId, setSelId] = useState<number | null>(null);
  const [selIconId, setSelIconId] = useState<string | null>(null);
  const [leftTab, setLeftTab] = useState<'fx' | 'icons'>('fx');
  const [savedLibIcons, setSavedLibIcons] = useState<Array<{ rec: IconRecord; url: string }>>([]);
  const savedIconUrlsRef = useRef<string[]>([]);
  const [cropModalIconId, setCropModalIconId] = useState<string | null>(null);
  const [bannerState, setBannerState] = useState<
    | { kind: 'sample' }
    | {
        kind: 'confirm';
        count: number;
        pending: {
          src: CanvasImageSource;
          w: number;
          h: number;
          blob: Blob;
          name?: string;
        };
      }
    | null
  >({ kind: 'sample' });
  const [stageDrag, setStageDrag] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [saveStateText, setSaveStateText] = useState('Guardado en la biblioteca local.');
  const [mobileTab, setMobileTab] = useState<MobileTab>('tpls');

  // Custom FX editor state
  const [cuEditorOpen, setCuEditorOpen] = useState(false);
  const [cuText, setCuText] = useState(() => JSON.stringify(CUSTOM_FX_EXAMPLE, null, 1));
  const [cuStatus, setCuStatus] = useState<{ text: string; kind: '' | 'good' | 'bad' }>({
    text: '',
    kind: '',
  });
  const [cuDelConfirm, setCuDelConfirm] = useState<string | null>(null);

  // Video export state
  const [recDur, setRecDur] = useState(10);
  const [recFps, setRecFps] = useState<30 | 60>(60);
  const [recQuality, setRecQuality] = useState<VideoQualityPreset>('high');
  const [recBusy, setRecBusy] = useState(false);
  const [recLabel, setRecLabel] = useState('Grabar vídeo');
  const [recPct, setRecPct] = useState(0);
  const recCancelRef = useRef(false);
  const [videoOut, setVideoOut] = useState<{ blob: Blob; ext: string; url: string } | null>(null);

  const toastTimer = useRef(0);
  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastMsg(null), 3400);
  }, []);

  const scale = useCallback(() => eng.current.fitS * eng.current.V.zoom, []);

  const clampView = useCallback(() => {
    const E = eng.current;
    const sc = E.fitS * E.V.zoom;
    const vw = E.vp.w / sc;
    const vh = E.vp.h / sc;
    E.V.cx = vw >= E.iw ? E.iw / 2 : clamp(E.V.cx, vw / 2, E.iw - vw / 2);
    E.V.cy = vh >= E.ih ? E.ih / 2 : clamp(E.V.cy, vh / 2, E.ih - vh / 2);
  }, []);

  const fit = useCallback(() => {
    const E = eng.current;
    const stage = stageRef.current;
    const cv = cvRef.current;
    const ov = ovRef.current;
    if (!stage || !cv || !ov) return;

    if (deviceMode === 'mobile' && !document.fullscreenElement) {
      const aw = Math.max(60, stage.parentElement?.clientWidth || stage.clientWidth || 320);
      stage.style.height =
        Math.round(clamp((aw * E.ih) / E.iw, 165, window.innerHeight * (E.preview ? 0.68 : 0.37))) +
        'px';
    } else {
      stage.style.height = '';
    }

    const w = Math.max(40, stage.clientWidth);
    const h = Math.max(40, stage.clientHeight);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (
      E.vp.w !== w ||
      E.vp.h !== h ||
      E.vp.dpr !== dpr ||
      cv.width !== Math.round(w * dpr)
    ) {
      E.vp.w = w;
      E.vp.h = h;
      E.vp.dpr = dpr;
      cv.width = ov.width = Math.round(w * dpr);
      cv.height = ov.height = Math.round(h * dpr);
    }
    E.fitS = Math.min(w / E.iw, h / E.ih);
    clampView();
    setZoomUI(E.V.zoom);
    E.ovDirty = true;
  }, [clampView, deviceMode]);

  const zoomAt = useCallback(
    (clientX: number, clientY: number, nz: number) => {
      const ov = ovRef.current;
      if (!ov) return;
      const E = eng.current;
      const r = ov.getBoundingClientRect();
      const px = clientX - r.left;
      const py = clientY - r.top;
      const sc0 = E.fitS * E.V.zoom;
      const ix = E.V.cx + (px - E.vp.w / 2) / sc0;
      const iy = E.V.cy + (py - E.vp.h / 2) / sc0;
      E.V.zoom = clamp(nz, 1, 16);
      const sc = E.fitS * E.V.zoom;
      E.V.cx = ix - (px - E.vp.w / 2) / sc;
      E.V.cy = iy - (py - E.vp.h / 2) / sc;
      clampView();
      setZoomUI(E.V.zoom);
      E.ovDirty = true;
    },
    [clampView]
  );

  const zoomCenter = useCallback(
    (factor: number) => {
      const ov = ovRef.current;
      if (!ov) return;
      const r = ov.getBoundingClientRect();
      zoomAt(r.left + r.width / 2, r.top + r.height / 2, eng.current.V.zoom * factor);
    },
    [zoomAt]
  );

  const setImageSource = useCallback(
    (src: CanvasImageSource, w: number, h: number, blob: Blob | null) => {
      const E = eng.current;
      E.img = src;
      E.imgBlob = blob;
      E.iw = w;
      E.ih = h;
      E.U = Math.max(w, h) / 512;
      let R = Math.max(1, Math.min(4, 1600 / Math.max(w, h)));
      while (w * h * R * R > 6e6) R *= 0.9;
      E.R = R;
      E.V.zoom = 1;
      E.V.cx = w / 2;
      E.V.cy = h / 2;
      fit();
    },
    [fit]
  );

  // Auto-save project to IndexedDB when non-sample
  const saveTimerRef = useRef(0);
  const persistProjectNow = useCallback(
    async (explicitName?: string, showMsg = false) => {
      const E = eng.current;
      if (E.sample || !E.imgBlob) {
        if (showMsg) showToast('Sube tu imagen antes de guardar el proyecto.');
        return;
      }
      try {
        const rec: AnimatorProjectRecord = {
          id: projectIdRef.current,
          name: (explicitName || projectNameRef.current || 'Mi mapa animado').trim() || 'Mi mapa animado',
          gspeed: E.gspeed,
          imgBlob: E.imgBlob,
          layers: E.layers.map(serializeLayer),
          icons: E.icons.map(serializeIcon),
          efectos: Object.values(customDefsRef.current),
          updated: Date.now(),
        };
        await dbPutAnimator(rec);
        try {
          localStorage.setItem(AUTOSAVE_KEY, rec.id);
        } catch {
          // ignore
        }
        setSaveStateText('Guardado en la biblioteca local.');
        onDataChanged();
        if (showMsg) showToast('Proyecto guardado en la biblioteca (listo para Móvil ⇄ PC).');
      } catch {
        setSaveStateText('Error al guardar en IndexedDB.');
      }
    },
    [onDataChanged, showToast]
  );

  const saveSoon = useCallback(
    (immediate = false) => {
      window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = window.setTimeout(
        () => {
          persistProjectNow();
        },
        immediate ? 80 : 800
      );
    },
    [persistProjectNow]
  );

  // Custom FX registration
  const createPreviewRuntime = useCallback((typeKey: string): AnimatorLayerRuntime | null => {
    const T = typesRef.current[typeKey];
    if (!T) return null;
    const w = T.pv[0];
    const h = T.pv[1];
    const L = createNewLayer(typeKey, typesRef.current, [], (90 - w) / 2, (60 - h) / 2, w, h, {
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
      L.base = pvBasesRef.current[pvVar] ?? (pvBasesRef.current[pvVar] = makePreviewBase(pvVar));
    }
    return L;
  }, []);

  const registerCustomDef = useCallback(
    async (def: CustomEffectDef, persist: boolean) => {
      const id = def.id;
      customDefsRef.current[id] = def;
      typesRef.current[id] = defToEffectType(def);
      fxRef.current[id] = compileCustomFx(def);
      const existingPv = pvCanvasMap.current.get(id);
      const L = createPreviewRuntime(id);
      if (existingPv && L) {
        existingPv.L = L;
      }
      for (const layer of eng.current.layers) {
        if (layer.type === id) layer.mask = null;
      }
      if (persist) {
        await dbPutCustomFx(def);
        onDataChanged();
      }
      bump();
    },
    [bump, createPreviewRuntime, onDataChanged]
  );

  // Sync custom effects from IndexedDB on mount & when imported via TransferHubModal
  useEffect(() => {
    let cancelled = false;
    dbAllCustomFx()
      .then((list) => {
        if (cancelled) return;
        for (const def of list) {
          customDefsRef.current[def.id] = def;
          typesRef.current[def.id] = defToEffectType(def);
          fxRef.current[def.id] = compileCustomFx(def);
        }
        bump();
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [bump, customFxVersion]);

  const refreshSavedLibIcons = useCallback(async () => {
    try {
      const list = await dbAllIcons();
      const sorted = list
        .slice()
        .sort((a, b) => {
          const aMob = a.cat === 'mobiliario' ? 1 : 0;
          const bMob = b.cat === 'mobiliario' ? 1 : 0;
          if (aMob !== bMob) return bMob - aMob;
          return (b.added || 0) - (a.added || 0);
        });
      const next = sorted.map((rec) => ({ rec, url: URL.createObjectURL(rec.blob) }));
      for (const oldUrl of savedIconUrlsRef.current) {
        URL.revokeObjectURL(oldUrl);
      }
      savedIconUrlsRef.current = next.map((x) => x.url);
      setSavedLibIcons(next);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    void refreshSavedLibIcons();
    return () => {
      for (const u of savedIconUrlsRef.current) URL.revokeObjectURL(u);
      savedIconUrlsRef.current = [];
    };
  }, [refreshSavedLibIcons]);

  const loadSample = useCallback(() => {
    const E = eng.current;
    const sample = buildSampleScene(typesRef.current);
    E.sample = true;
    E.layers = sample.layers;
    E.icons = [];
    E.sel = null;
    E.selIconId = null;
    E.pend = [];
    E.armed = null;
    setImageSource(sample.canvas, sample.w, sample.h, null);
    setSelId(null);
    setSelIconId(null);
    setArmedUI(null);
    setPendCount(0);
    setBannerState({ kind: 'sample' });
    setProjectName('Sala de ejemplo');
    E.ovDirty = true;
    bump();
  }, [bump, setImageSource, setProjectName]);

  const applyLoadedImage = useCallback(
    (
      p: {
        src: CanvasImageSource;
        w: number;
        h: number;
        blob: Blob;
        layers?: AnimatorLayerSerialized[];
        icons?: AnimatorIconSerialized[];
        name?: string;
      },
      clearExisting: boolean
    ) => {
      const E = eng.current;
      userLoadedRef.current = true;
      E.sample = false;
      if (clearExisting) {
        E.layers = [];
        E.icons = [];
        E.sel = null;
        E.selIconId = null;
        E.pend = [];
        setSelId(null);
        setSelIconId(null);
        setPendCount(0);
      }
      setImageSource(p.src, p.w, p.h, p.blob);
      if (p.layers) {
        E.layers = p.layers
          .map((l) => deserializeLayer(l, typesRef.current))
          .filter((x): x is AnimatorLayerRuntime => x !== null);
      }
      if (p.icons) {
        E.icons = p.icons.map(deserializeIcon);
      }
      if (p.name) setProjectName(p.name);
      setBannerState(null);
      E.ovDirty = true;
      bump();
      saveSoon(true);
      if (clearExisting && !p.layers) {
        showToast('Imagen cargada. Elige una plantilla y marca una zona.');
      }
    },
    [bump, saveSoon, setImageSource, setProjectName, showToast]
  );

  const readImageBlobOrUrl = useCallback(
    (
      url: string,
      blob: Blob,
      restoring: boolean,
      layers?: AnimatorLayerSerialized[],
      name?: string,
      icons?: AnimatorIconSerialized[]
    ) => {
      const handleLoadedSource = (src: CanvasImageSource, nw: number, nh: number) => {
        if (!nw || !nh) {
          showToast('No se pudo abrir esa imagen.');
          return;
        }
        let finalSrc: CanvasImageSource = src;
        let w = nw;
        let h = nh;
        let finalBlob = blob;

        const finish = (useSrc: CanvasImageSource, uw: number, uh: number, ub: Blob) => {
          const E = eng.current;
          if (!restoring && !E.sample && (E.layers.length > 0 || E.icons.length > 0)) {
            setBannerState({
              kind: 'confirm',
              count: E.layers.length,
              pending: { src: useSrc, w: uw, h: uh, blob: ub, name },
            });
            return;
          }
          applyLoadedImage(
            { src: useSrc, w: uw, h: uh, blob: ub, layers, icons, name },
            !restoring || !!layers
          );
        };

        if (Math.max(w, h) > 3200) {
          const k = 3200 / Math.max(w, h);
          const c = document.createElement('canvas');
          c.width = Math.round(w * k);
          c.height = Math.round(h * k);
          c.getContext('2d')!.drawImage(finalSrc, 0, 0, c.width, c.height);
          finalSrc = c;
          w = c.width;
          h = c.height;
          if (curImgUrlRef.current && curImgUrlRef.current !== url) {
            URL.revokeObjectURL(curImgUrlRef.current);
          }
          if (url.startsWith('blob:')) URL.revokeObjectURL(url);
          curImgUrlRef.current = null;
          c.toBlob(
            (scaledBlob) => {
              if (scaledBlob) finalBlob = scaledBlob;
              finish(finalSrc, w, h, finalBlob);
            },
            'image/jpeg',
            0.9
          );
        } else {
          if (curImgUrlRef.current && curImgUrlRef.current !== url) {
            URL.revokeObjectURL(curImgUrlRef.current);
          }
          curImgUrlRef.current = url.startsWith('blob:') ? url : null;
          finish(finalSrc, w, h, finalBlob);
        }
      };

      const im = new Image();
      im.onload = () => handleLoadedSource(im, im.naturalWidth || im.width, im.naturalHeight || im.height);
      im.onerror = async () => {
        try {
          const bm = await createImageBitmap(blob);
          const c = document.createElement('canvas');
          c.width = bm.width;
          c.height = bm.height;
          c.getContext('2d')!.drawImage(bm, 0, 0);
          bm.close?.();
          if (url.startsWith('blob:')) URL.revokeObjectURL(url);
          handleLoadedSource(c, c.width, c.height);
        } catch {
          if (url.startsWith('blob:')) URL.revokeObjectURL(url);
          showToast('No se pudo abrir esa imagen.');
        }
      };
      im.src = url;
    },
    [applyLoadedImage, showToast]
  );

  const triggerImgUpload = useCallback(() => {
    const inp = fileImgRef.current;
    if (!inp) return;
    inp.value = '';
    inp.click();
  }, []);

  const loadImageFile = useCallback(
    (file: File, forceNewName = true) => {
      if (!file) return;
      const ftype = (file.type || '').toLowerCase();
      const fname = file.name || '';
      const isImgExt = /\.(png|jpe?g|webp|gif|bmp|avif|svg|ico|tiff?|jfif|heic|heif)$/i.test(fname);
      const isGeneric =
        !ftype || ftype === 'application/octet-stream' || ftype === 'binary/octet-stream';
      if (!ftype.startsWith('image/') && !isImgExt && !isGeneric) {
        showToast('Ese archivo no es una imagen.');
        return;
      }
      userLoadedRef.current = true;
      const cleanName = fname.replace(/\.[^.]+$/, '') || 'Mapa animado';
      if (forceNewName && eng.current.sample) {
        setProjectId('anim_' + Date.now().toString(36));
      }
      const url = URL.createObjectURL(file);
      readImageBlobOrUrl(url, file, false, undefined, forceNewName ? cleanName : undefined);
    },
    [readImageBlobOrUrl, setProjectId, showToast]
  );

  const initHelpersRef = useRef({ loadSample, readImageBlobOrUrl, registerCustomDef, showToast });
  initHelpersRef.current = { loadSample, readImageBlobOrUrl, registerCustomDef, showToast };

  // Initialize ONCE on mount: load autosave or sample (never re-run on state changes)
  useEffect(() => {
    pvBasesRef.current.water = pvBasesRef.current.water || makePreviewBase('water');
    let cancelled = false;
    (async () => {
      await ensureVolcanicDragonsPreset().catch(() => {});
      if (cancelled || userLoadedRef.current) return;
      const fxList = await dbAllCustomFx().catch(() => []);
      if (cancelled || userLoadedRef.current) return;
      for (const def of fxList) {
        customDefsRef.current[def.id] = def;
        typesRef.current[def.id] = defToEffectType(def);
        fxRef.current[def.id] = compileCustomFx(def);
      }

      let restored = false;
      try {
        const lastId = localStorage.getItem(AUTOSAVE_KEY);
        if (lastId) {
          const saved = await dbGetAnimator(lastId);
          if (!cancelled && !userLoadedRef.current && saved && saved.imgBlob) {
            if (Array.isArray(saved.efectos)) {
              for (const d of saved.efectos) {
                const res = sanitizeCustomDef(d);
                if (res.def) await initHelpersRef.current.registerCustomDef(res.def, true);
              }
            }
            if (cancelled || userLoadedRef.current) return;
            setProjectId(saved.id);
            setProjectName(saved.name);
            eng.current.gspeed = clamp(saved.gspeed || 1, 0, 3);
            setGspeedUI(eng.current.gspeed);
            const url = URL.createObjectURL(saved.imgBlob);
            initHelpersRef.current.readImageBlobOrUrl(
              url,
              saved.imgBlob,
              true,
              saved.layers,
              saved.name,
              saved.icons
            );
            restored = true;
          }
        }
      } catch {
        // ignore
      }
      if (!cancelled && !restored && !userLoadedRef.current) {
        initHelpersRef.current.loadSample();
      }
    })();

    return () => {
      cancelled = true;
      if (curImgUrlRef.current) {
        URL.revokeObjectURL(curImgUrlRef.current);
        curImgUrlRef.current = null;
      }
    };
  }, [setProjectId, setProjectName]);

  // Open project explicitly requested from TransferHubModal
  useEffect(() => {
    if (!openAnimatorRequest) return;
    let cancelled = false;
    dbGetAnimator(openAnimatorRequest.id).then(async (rec) => {
      if (cancelled || !rec || !rec.imgBlob) return;
      userLoadedRef.current = true;
      if (Array.isArray(rec.efectos)) {
        for (const d of rec.efectos) {
          const res = sanitizeCustomDef(d);
          if (res.def) await initHelpersRef.current.registerCustomDef(res.def, true);
        }
      }
      if (cancelled) return;
      setProjectId(rec.id);
      setProjectName(rec.name);
      try {
        localStorage.setItem(AUTOSAVE_KEY, rec.id);
      } catch {
        // ignore
      }
      eng.current.gspeed = clamp(rec.gspeed || 1, 0, 3);
      setGspeedUI(eng.current.gspeed);
      const url = URL.createObjectURL(rec.imgBlob);
      initHelpersRef.current.readImageBlobOrUrl(
        url,
        rec.imgBlob,
        true,
        rec.layers,
        rec.name,
        rec.icons
      );
      initHelpersRef.current.showToast(`Proyecto «${rec.name}» cargado.`);
    });
    return () => {
      cancelled = true;
    };
  }, [openAnimatorRequest, setProjectId, setProjectName]);

  // Resize observers
  useEffect(() => {
    fit();
    const st = stageRef.current;
    if (!st) return;
    const ro = new ResizeObserver(() => fit());
    ro.observe(st);
    const onResize = () => fit();
    window.addEventListener('resize', onResize);
    const onFs = () => window.setTimeout(fit, 50);
    document.addEventListener('fullscreenchange', onFs);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', onResize);
      document.removeEventListener('fullscreenchange', onFs);
    };
  }, [fit]);

  // Paste image listener
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData ? Array.from(e.clipboardData.items) : [];
      const imgItem = items.find((i) => i.type.startsWith('image/'));
      if (imgItem) {
        const file = imgItem.getAsFile();
        if (file) loadImageFile(file);
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [loadImageFile]);

  // Drawing loop (stage + export + overlay + template previews)
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    let pvTick = 0;

    const getSelected = () => {
      const E = eng.current;
      return E.layers.find((l) => l.id === E.sel) || null;
    };

    const strokeZone = (
      c: CanvasRenderingContext2D,
      sh: 'ellipse' | 'rect',
      x: number,
      y: number,
      w: number,
      h: number,
      col: string,
      lw: number,
      dash: number[]
    ) => {
      c.beginPath();
      if (sh === 'rect') c.rect(x, y, w, h);
      else c.ellipse(x + w / 2, y + h / 2, Math.max(0.5, w / 2), Math.max(0.5, h / 2), 0, 0, TAU);
      c.setLineDash([]);
      c.lineWidth = lw + 2;
      c.strokeStyle = 'rgba(0,0,0,.55)';
      c.stroke();
      c.setLineDash(dash);
      c.lineWidth = lw;
      c.strokeStyle = col;
      c.stroke();
      c.setLineDash([]);
    };

    const paintStrokes = (
      ox: CanvasRenderingContext2D,
      strokes: AnimatorStroke[],
      mapX: (v: number) => number,
      mapY: (v: number) => number,
      lw: number,
      fillCol: string,
      lineCol: string
    ) => {
      ox.lineCap = 'round';
      ox.lineJoin = 'round';
      ox.setLineDash([]);
      for (const st of strokes) {
        const pts = st.pts;
        if (pts.length < 2) {
          ox.beginPath();
          ox.arc(mapX(pts[0][0]), mapY(pts[0][1]), st.r * lw, 0, TAU);
          ox.fillStyle = lineCol;
          ox.fill();
          continue;
        }
        ox.beginPath();
        pts.forEach((p, i) => (i ? ox.lineTo(mapX(p[0]), mapY(p[1])) : ox.moveTo(mapX(p[0]), mapY(p[1]))));
        ox.lineWidth = st.r * 2 * lw;
        ox.strokeStyle = lineCol;
        ox.stroke();
        if (st.closed && pts.length > 2) {
          ox.beginPath();
          pts.forEach((p, i) =>
            i ? ox.lineTo(mapX(p[0]), mapY(p[1])) : ox.moveTo(mapX(p[0]), mapY(p[1]))
          );
          ox.closePath();
          ox.fillStyle = fillCol;
          ox.fill();
        }
      }
    };

    const tracePolyLocal = (
      c: CanvasRenderingContext2D,
      pts: Array<[number, number]>,
      smooth: boolean,
      mx: (v: number) => number,
      my: (v: number) => number
    ) => {
      const n = pts.length;
      const Q = pts.map((p) => [mx(p[0]), my(p[1])] as [number, number]);
      c.beginPath();
      c.moveTo(Q[0][0], Q[0][1]);
      if (!smooth) {
        for (let i = 1; i < n; i++) c.lineTo(Q[i][0], Q[i][1]);
      } else {
        for (let i = 0; i < n; i++) {
          const p0 = Q[(i - 1 + n) % n];
          const p1 = Q[i];
          const p2 = Q[(i + 1) % n];
          const p3 = Q[(i + 2) % n];
          c.bezierCurveTo(
            p1[0] + (p2[0] - p0[0]) / 6,
            p1[1] + (p2[1] - p0[1]) / 6,
            p2[0] - (p3[0] - p1[0]) / 6,
            p2[1] - (p3[1] - p1[1]) / 6,
            p2[0],
            p2[1]
          );
        }
      }
      c.closePath();
    };

    const drawOverlay = () => {
      const ov = ovRef.current;
      if (!ov) return;
      const ox = ov.getContext('2d');
      if (!ox) return;
      const E = eng.current;
      ox.setTransform(E.vp.dpr, 0, 0, E.vp.dpr, 0, 0);
      ox.clearRect(0, 0, E.vp.w, E.vp.h);
      if (E.preview) return;
      const s = E.fitS * E.V.zoom;
      const X = (v: number) => (v - E.V.cx) * s + E.vp.w / 2;
      const Y = (v: number) => (v - E.V.cy) * s + E.vp.h / 2;

      const list = E.mode === 'select' ? [] : E.layers;
      for (const L of list) {
        const sel = L.id === E.sel;
        const x = X(L.x);
        const y = Y(L.y);
        const w = L.w * s;
        const h = L.h * s;
        if (x + w < -4 || y + h < -4 || x > E.vp.w + 4 || y > E.vp.h + 4) continue;
        if (L.path) {
          if (sel) strokeZone(ox, 'rect', x, y, w, h, 'rgba(242,184,75,.75)', 1.25, [4, 4]);
        } else if (L.pts) {
          tracePolyLocal(ox, L.pts, L.smooth, X, Y);
          if (sel) {
            ox.fillStyle = 'rgba(242,184,75,.11)';
            ox.fill();
          }
          const lw = sel ? 2 : 1.25;
          ox.setLineDash([]);
          ox.lineWidth = lw + 2;
          ox.strokeStyle = 'rgba(0,0,0,.55)';
          ox.stroke();
          ox.setLineDash(sel ? [] : [5, 4]);
          ox.lineWidth = lw;
          ox.strokeStyle = sel
            ? '#f2b84b'
            : L.visible
              ? 'rgba(255,255,255,.62)'
              : 'rgba(255,255,255,.22)';
          ox.stroke();
          ox.setLineDash([]);
        }
      }

      const selIcon = E.icons.find((ic) => ic.id === E.selIconId) || null;
      if (E.mode !== 'select') {
        for (const ic of E.icons) {
          const isSelIc = ic.id === E.selIconId;
          if (!isSelIc && !ic.visible) continue;
          ox.save();
          ox.beginPath();
          ox.moveTo(X(ic.quad[0][0]), Y(ic.quad[0][1]));
          ox.lineTo(X(ic.quad[1][0]), Y(ic.quad[1][1]));
          ox.lineTo(X(ic.quad[2][0]), Y(ic.quad[2][1]));
          ox.lineTo(X(ic.quad[3][0]), Y(ic.quad[3][1]));
          ox.closePath();
          if (isSelIc) {
            ox.lineWidth = 3.5;
            ox.strokeStyle = 'rgba(0,0,0,0.65)';
            ox.stroke();
            ox.lineWidth = 1.75;
            ox.strokeStyle = '#f2b84b';
            ox.stroke();
          } else if (ic.visible && leftTabRef.current === 'icons') {
            ox.setLineDash([4, 4]);
            ox.lineWidth = 1.25;
            ox.strokeStyle = 'rgba(255,255,255,0.45)';
            ox.stroke();
          }
          ox.restore();
        }
      }

      if (selIcon && E.mode !== 'select') {
        const mids = edgeMidpointsOfQuad(selIcon.quad);
        for (const m of mids) {
          ox.beginPath();
          ox.arc(X(m.x), Y(m.y), 4.5, 0, TAU);
          ox.fillStyle = '#7ee8ff';
          ox.fill();
          ox.lineWidth = 1.5;
          ox.strokeStyle = '#090b10';
          ox.stroke();
        }
        selIcon.quad.forEach(([qx, qy]) => {
          ox.beginPath();
          ox.arc(X(qx), Y(qy), 6.5, 0, TAU);
          ox.fillStyle = '#f2b84b';
          ox.fill();
          ox.lineWidth = 2;
          ox.strokeStyle = '#fff';
          ox.stroke();
          ox.lineWidth = 1;
          ox.strokeStyle = '#000';
          ox.beginPath();
          ox.arc(X(qx), Y(qy), 8, 0, TAU);
          ox.stroke();
        });
        ox.font = '600 11px Plus Jakarta Sans,system-ui,sans-serif';
        const tw = ox.measureText(selIcon.name).width + 12;
        const qb = quadBounds(selIcon.quad);
        const lx = X(qb.minX);
        const ly = Y(qb.minY);
        const ty = ly > 22 ? ly - 22 : ly + 4;
        ox.fillStyle = 'rgba(10,11,14,.86)';
        ox.fillRect(lx, ty, tw, 17);
        ox.fillStyle = '#7ee8ff';
        ox.textBaseline = 'middle';
        ox.fillText(selIcon.name, lx + 6, ty + 9);
      }

      const sel = getSelected();
      if (sel && sel.visible && E.mode !== 'select') {
        if (
          (sel.type === 'flame' ||
            sel.type === 'campfire' ||
            sel.type === 'torch' ||
            sel.type === 'bolt') &&
          sel.p.halo > 0
        ) {
          const base = sel.path ? Math.min(sel.w, sel.h) * 0.6 : Math.max(sel.w, sel.h);
          const r = base * sel.p.halo * s;
          const cyFrac =
            sel.type === 'campfire'
              ? 0.54
              : sel.type === 'torch'
                ? 0.66
                : sel.type === 'flame'
                  ? sel.path
                    ? 0.5
                    : 0.72
                  : 0.5;
          ox.beginPath();
          ox.arc(X(sel.x + sel.w / 2), Y(sel.y + sel.h * cyFrac), r, 0, TAU);
          ox.setLineDash([3, 6]);
          ox.lineWidth = 1.25;
          ox.strokeStyle =
            sel.type === 'bolt' ? 'rgba(126,232,255,.55)' : 'rgba(242,184,75,.55)';
          ox.stroke();
          ox.setLineDash([]);
        }
        for (const [, hx, hy] of handlesOf(sel)) {
          ox.fillStyle = '#fff';
          ox.strokeStyle = '#000';
          ox.lineWidth = 1.5;
          ox.beginPath();
          ox.rect(X(hx) - 4.5, Y(hy) - 4.5, 9, 9);
          ox.fill();
          ox.stroke();
        }
        if (sel.pts) {
          for (const p of sel.pts) {
            ox.beginPath();
            ox.arc(X(p[0]), Y(p[1]), 6, 0, TAU);
            ox.fillStyle = '#f2b84b';
            ox.fill();
            ox.lineWidth = 2;
            ox.strokeStyle = '#fff';
            ox.stroke();
            ox.lineWidth = 1;
            ox.strokeStyle = '#000';
            ox.beginPath();
            ox.arc(X(p[0]), Y(p[1]), 7.5, 0, TAU);
            ox.stroke();
          }
        }
        ox.font = '600 11px Plus Jakarta Sans,system-ui,sans-serif';
        const tw = ox.measureText(sel.name).width + 12;
        const lx = X(sel.x);
        const ly = Y(sel.y);
        const ty = ly > 22 ? ly - 20 : ly + 4;
        ox.fillStyle = 'rgba(10,11,14,.84)';
        ox.fillRect(lx, ty, tw, 17);
        ox.fillStyle = '#f2b84b';
        ox.textBaseline = 'middle';
        ox.fillText(sel.name, lx + 6, ty + 9);
      }

      if (E.mode === 'select') {
        const all = E.pend.slice();
        if (E.drag && E.drag.mode === 'brush' && E.drag.pts && E.drag.r) {
          all.push({ pts: E.drag.pts, r: E.drag.r, closed: false });
        }
        paintStrokes(ox, all, X, Y, s, 'rgba(242,184,75,.28)', 'rgba(242,184,75,.42)');
        if (E.hover && (!window.matchMedia('(pointer:coarse)').matches || E.drag)) {
          const r = ((E.brush * E.U) / 2) * s;
          ox.beginPath();
          ox.arc(X(E.hover.x), Y(E.hover.y), Math.max(1.5, r), 0, TAU);
          ox.setLineDash([]);
          ox.lineWidth = 3;
          ox.strokeStyle = 'rgba(0,0,0,.6)';
          ox.stroke();
          ox.lineWidth = 1.25;
          ox.strokeStyle = '#fff';
          ox.stroke();
        }
      }

      if (E.armed) {
        const T = typesRef.current[E.armed];
        if (T) {
          if (
            E.drag &&
            E.drag.mode === 'draw' &&
            E.drag.moved &&
            E.drag.x0 != null &&
            E.drag.y0 != null &&
            E.drag.x1 != null &&
            E.drag.y1 != null
          ) {
            strokeZone(
              ox,
              T.shape,
              X(Math.min(E.drag.x0, E.drag.x1)),
              Y(Math.min(E.drag.y0, E.drag.y1)),
              Math.abs(E.drag.x1 - E.drag.x0) * s,
              Math.abs(E.drag.y1 - E.drag.y0) * s,
              '#f2b84b',
              2,
              [6, 4]
            );
          } else if (E.hover) {
            const z = Math.max(1, Math.min(E.V.zoom, 6));
            const w = ((T.size[0] * E.U) / z) * s;
            const h = ((T.size[1] * E.U) / z) * s;
            strokeZone(
              ox,
              T.shape,
              X(E.hover.x) - w / 2,
              Y(E.hover.y) - h / 2,
              w,
              h,
              'rgba(242,184,75,.9)',
              1.5,
              [6, 4]
            );
          }
        }
      }
    };

    const drawStage = () => {
      const cv = cvRef.current;
      if (!cv) return;
      const cx = cv.getContext('2d');
      if (!cx) return;
      const E = eng.current;
      if (!E.img) return;
      const k = E.fitS * E.V.zoom * E.vp.dpr;
      const W = cv.width;
      const H = cv.height;
      cx.setTransform(1, 0, 0, 1, 0, 0);
      cx.globalCompositeOperation = 'source-over';
      cx.globalAlpha = 1;
      cx.fillStyle = '#07080a';
      cx.fillRect(0, 0, W, H);
      const x0 = E.V.cx - W / 2 / k;
      const y0 = E.V.cy - H / 2 / k;
      const sx = Math.max(0, x0);
      const sy = Math.max(0, y0);
      const ex = Math.min(E.iw, x0 + W / k);
      const ey = Math.min(E.ih, y0 + H / k);
      cx.imageSmoothingEnabled = true;
      cx.imageSmoothingQuality = 'high';
      if (ex > sx && ey > sy) {
        cx.drawImage(E.img, sx, sy, ex - sx, ey - sy, (sx - x0) * k, (sy - y0) * k, (ex - sx) * k, (ey - sy) * k);
      }
      if (E.icons.length > 0) {
        renderIconsToContext(cx, E.icons, {
          scale: k,
          offX: -x0 * k,
          offY: -y0 * k,
          subdiv: 8,
          onIconLoad: () => {
            E.ovDirty = true;
          },
        });
      }
      if (E.fx) {
        for (const L of E.layers) {
          if (L.visible) {
            renderAnimatorLayer(cx, L, E.U, k, -x0 * k, -y0 * k, fxRef.current[L.type], E.img);
          }
        }
      }
    };

    const drawTemplatePreviews = (dt: number) => {
      const E = eng.current;
      const cache = pvBasesRef.current;
      const fallbackBase = cache.water ?? (cache.water = makePreviewBase('water'));
      for (const [k, item] of pvCanvasMap.current.entries()) {
        const { c, ctx, L } = item;
        if (!c.isConnected) continue;
        L.clock += dt * (E.playing ? 1 : 0);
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
        renderAnimatorLayer(ctx, L, 1, 2, 0, 0, fxRef.current[k], pvBase);
      }
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const E = eng.current;
      if (E.exporting) {
        raf = requestAnimationFrame(frame);
        return;
      }
      if (E.playing) {
        for (const L of E.layers) {
          L.clock += dt * E.gspeed * L.p.speed;
        }
      }
      if (E.playing && E.fx && E.sound) {
        const activeBoltIds = new Set<string>();
        let hasCampfire = false;
        for (const L of E.layers) {
          if (!L.visible) continue;
          if (L.type === 'bolt') {
            const key = String(L.id);
            activeBoltIds.add(key);
            boltTrackerRef.current.check(key, L, () => {
              playBoltThunder({ volume: E.soundVol });
            });
          } else if (
            L.type === 'campfire' ||
            (projectIdRef.current === PRESET_VOLCANIC_ANIM_ID && L.type === 'flame')
          ) {
            hasCampfire = true;
          }
        }
        if (activeBoltIds.size > 0) void preloadBoltThunder();
        boltTrackerRef.current.prune(activeBoltIds);
        if (hasCampfire) void preloadCampfireAudio();
        syncCampfireAudio(hasCampfire, E.soundVol);
      } else {
        boltTrackerRef.current.clear();
        syncCampfireAudio(false);
      }
      drawStage();
      if (E.ovDirty) {
        drawOverlay();
        E.ovDirty = false;
      }
      if (!E.preview && (pvTick++ & 1) === 0) {
        drawTemplatePreviews(dt * 2);
      }
      raf = requestAnimationFrame(frame);
    };

    const onUnlock = () => {
      void unlockBoltAudio();
      void unlockCampfireAudio();
    };
    window.addEventListener('pointerdown', onUnlock, { passive: true });
    window.addEventListener('keydown', onUnlock, { passive: true });
    const tracker = boltTrackerRef.current;

    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointerdown', onUnlock);
      window.removeEventListener('keydown', onUnlock);
      tracker.clear();
      stopAllBoltThunder();
      stopCampfireAudio();
    };
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tg = e.target as HTMLElement | null;
      if (tg && (tg.tagName === 'INPUT' || tg.tagName === 'SELECT' || tg.tagName === 'TEXTAREA')) {
        return;
      }
      const E = eng.current;
      const L = E.layers.find((l) => l.id === E.sel) || null;
      const selIc = E.icons.find((ic) => ic.id === E.selIconId) || null;
      if (e.key === ' ') {
        e.preventDefault();
        E.spaceDown = true;
        if (ovRef.current) ovRef.current.style.cursor = 'grab';
        return;
      }
      if (e.key === '+' || e.key === '=') {
        zoomCenter(1.5);
        return;
      }
      if (e.key === '-') {
        zoomCenter(1 / 1.5);
        return;
      }
      if (e.key === '0') {
        E.V.zoom = 1;
        E.V.cx = E.iw / 2;
        E.V.cy = E.ih / 2;
        fit();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && E.mode === 'select') {
        e.preventDefault();
        E.pend.pop();
        setPendCount(E.pend.length);
        E.ovDirty = true;
        return;
      }
      if (e.key === 'Escape') {
        if (E.pend.length) {
          E.pend = [];
          setPendCount(0);
          E.ovDirty = true;
        } else if (E.armed) {
          E.armed = null;
          setArmedUI(null);
          E.ovDirty = true;
        } else {
          E.sel = null;
          E.selIconId = null;
          setSelId(null);
          setSelIconId(null);
          E.ovDirty = true;
        }
        return;
      }
      if ((e.key === 'Delete' || e.key === 'Backspace') && selIc) {
        e.preventDefault();
        E.icons = E.icons.filter((ic) => ic.id !== selIc.id);
        E.selIconId = null;
        setSelIconId(null);
        E.ovDirty = true;
        bump();
        saveSoon();
        return;
      }
      if ((e.key === 'Delete' || e.key === 'Backspace') && L) {
        e.preventDefault();
        E.layers.splice(E.layers.indexOf(L), 1);
        E.sel = null;
        setSelId(null);
        E.ovDirty = true;
        bump();
        saveSoon();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd' && selIc) {
        e.preventDefault();
        const copy = deserializeIcon({
          ...serializeIcon(selIc),
          id: `ic_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
          name: `${selIc.name} copia`.slice(0, 50),
          quad: shiftQuad(selIc.quad, 14 * E.U, 14 * E.U),
        });
        E.icons.push(copy);
        E.selIconId = copy.id;
        setSelIconId(copy.id);
        E.ovDirty = true;
        bump();
        saveSoon();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd' && L) {
        e.preventDefault();
        const copy = deserializeLayer(serializeLayer(L), typesRef.current);
        if (copy) {
          copy.name = L.name + ' copia';
          shiftLayer(copy, 12 * E.U, 12 * E.U);
          E.layers.splice(E.layers.indexOf(L) + 1, 0, copy);
          E.sel = copy.id;
          setSelId(copy.id);
          E.ovDirty = true;
          bump();
          saveSoon();
        }
        return;
      }
      if (selIc && e.key.startsWith('Arrow')) {
        e.preventDefault();
        const st = (e.shiftKey ? 10 : 1) * E.U;
        selIc.quad = shiftQuad(
          selIc.quad,
          e.key === 'ArrowLeft' ? -st : e.key === 'ArrowRight' ? st : 0,
          e.key === 'ArrowUp' ? -st : e.key === 'ArrowDown' ? st : 0
        );
        E.ovDirty = true;
        saveSoon();
        return;
      }
      if (L && e.key.startsWith('Arrow')) {
        e.preventDefault();
        const st = (e.shiftKey ? 10 : 1) * E.U;
        shiftLayer(
          L,
          e.key === 'ArrowLeft' ? -st : e.key === 'ArrowRight' ? st : 0,
          e.key === 'ArrowUp' ? -st : e.key === 'ArrowDown' ? st : 0
        );
        E.ovDirty = true;
        saveSoon();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === ' ') {
        eng.current.spaceDown = false;
        if (ovRef.current) ovRef.current.style.cursor = eng.current.armed ? 'crosshair' : 'default';
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [bump, fit, saveSoon, zoomCenter]);

  // Pointer hit-testing helpers
  const toImg = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const ov = ovRef.current!;
    const r = ov.getBoundingClientRect();
    const sc = scale();
    const E = eng.current;
    return {
      x: E.V.cx + (e.clientX - r.left - E.vp.w / 2) / sc,
      y: E.V.cy + (e.clientY - r.top - E.vp.h / 2) / sc,
    };
  };

  const hitPoint = (L: AnimatorLayerRuntime, pt: { x: number; y: number }) => {
    if (!L.pts) return -1;
    const rad = (window.matchMedia('(pointer:coarse)').matches ? 18 : 10) / scale();
    let best = -1;
    let bd = rad;
    L.pts.forEach((p, i) => {
      const d = Math.hypot(pt.x - p[0], pt.y - p[1]);
      if (d <= bd) {
        bd = d;
        best = i;
      }
    });
    return best;
  };

  const hitHandle = (L: AnimatorLayerRuntime, pt: { x: number; y: number }) => {
    const rad = (window.matchMedia('(pointer:coarse)').matches ? 18 : 10) / scale();
    for (const [n, hx, hy] of handlesOf(L)) {
      if (Math.abs(pt.x - hx) <= rad && Math.abs(pt.y - hy) <= rad) return n;
    }
    return null;
  };

  const hitBody = (L: AnimatorLayerRuntime, pt: { x: number; y: number }) => {
    if (!L.visible) return false;
    if (L.pts && L.flat) return inPoly(pt.x, pt.y, L.flat);
    if (L.path) return pt.x >= L.x && pt.x <= L.x + L.w && pt.y >= L.y && pt.y <= L.y + L.h && inPath(L, pt);
    if (L.shape === 'rect') return pt.x >= L.x && pt.x <= L.x + L.w && pt.y >= L.y && pt.y <= L.y + L.h;
    const nx = (pt.x - (L.x + L.w / 2)) / (L.w / 2);
    const ny = (pt.y - (L.y + L.h / 2)) / (L.h / 2);
    return nx * nx + ny * ny <= 1;
  };

  const pickBody = (pt: { x: number; y: number }) => {
    const E = eng.current;
    let best: AnimatorLayerRuntime | null = null;
    for (let i = E.layers.length - 1; i >= 0; i--) {
      const L = E.layers[i];
      if (hitBody(L, pt) && (!best || L.w * L.h < best.w * best.h)) best = L;
    }
    return best;
  };

  const hitIconCorner = (ic: AnimatorIconRuntime, pt: { x: number; y: number }): number => {
    const rad = (window.matchMedia('(pointer:coarse)').matches ? 19 : 11) / scale();
    let best = -1;
    let bd = rad;
    ic.quad.forEach(([qx, qy], idx) => {
      const d = Math.hypot(pt.x - qx, pt.y - qy);
      if (d <= bd) {
        bd = d;
        best = idx;
      }
    });
    return best;
  };

  const hitIconEdge = (
    ic: AnimatorIconRuntime,
    pt: { x: number; y: number }
  ): { i0: number; i1: number } | null => {
    const rad = (window.matchMedia('(pointer:coarse)').matches ? 16 : 9) / scale();
    for (const m of edgeMidpointsOfQuad(ic.quad)) {
      if (Math.hypot(pt.x - m.x, pt.y - m.y) <= rad) {
        return { i0: m.i0, i1: m.i1 };
      }
    }
    return null;
  };

  const pickIcon = (pt: { x: number; y: number }): AnimatorIconRuntime | null => {
    const E = eng.current;
    for (let i = E.icons.length - 1; i >= 0; i--) {
      const ic = E.icons[i];
      if (!ic.visible) continue;
      if (pointInQuad(pt, ic.quad)) return ic;
    }
    return null;
  };

  const selectLayer = (id: number | null) => {
    eng.current.sel = id;
    if (id !== null) {
      eng.current.selIconId = null;
      setSelIconId(null);
    }
    setSelId(id);
    eng.current.ovDirty = true;
    bump();
  };

  const selectIcon = (id: string | null) => {
    eng.current.selIconId = id;
    if (id !== null) {
      eng.current.sel = null;
      setSelId(null);
    }
    setSelIconId(id);
    eng.current.ovDirty = true;
    bump();
  };

  const addIconFiles = async (files: FileList | File[]) => {
    const E = eng.current;
    const arr = Array.from(files).slice(0, 15);
    let added = 0;
    let lastId: string | null = null;
    for (const f of arr) {
      try {
        const { dataUrl, width, height } = await fileToIconDataUrl(f, 1024);
        const cleanName = f.name.replace(/\.[^.]+$/, '').trim() || 'Objeto';
        const id = `ic_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
        const quad = createDefaultQuadForImage(
          E.iw,
          E.ih,
          width,
          height,
          E.V.cx + added * 16 * E.U,
          E.V.cy + added * 16 * E.U
        );
        const ic = deserializeIcon({
          id,
          name: cleanName.slice(0, 50),
          imgDataUrl: dataUrl,
          origDataUrl: dataUrl,
          quad,
          opacity: 1,
          visible: true,
        });
        E.icons.push(ic);
        lastId = ic.id;
        added++;

        // Store reusable copy in library
        try {
          const libBlob = await (await fetch(dataUrl)).blob();
          await dbPutIcon({
            id: `iclib_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
            name: cleanName.slice(0, 50),
            cat: 'mobiliario',
            blob: libBlob,
            added: Date.now(),
          });
        } catch {
          // ignore library save error
        }
      } catch {
        // skip invalid file
      }
    }
    if (added > 0 && lastId) {
      E.armed = null;
      E.mode = 'zone';
      setArmedUI(null);
      setModeUI('zone');
      selectIcon(lastId);
      await refreshSavedLibIcons();
      onDataChanged();
      saveSoon();
      showToast(
        added === 1
          ? 'Icono añadido al mapa. Arrastra sus esquinas para deformarlo o pulsa Recortar.'
          : `${added} iconos añadidos al mapa.`
      );
      if (deviceMode === 'mobile') setMobileTab('insp');
    } else {
      showToast('No se pudo cargar esa imagen como icono.');
    }
  };

  const placeSavedIcon = async (rec: IconRecord) => {
    const E = eng.current;
    try {
      const dataUrl = await blobToDataUrl(rec.blob);
      const im = await loadIconImageAsync(dataUrl);
      const nw = im?.naturalWidth || 256;
      const nh = im?.naturalHeight || 256;
      const id = `ic_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
      const ic = deserializeIcon({
        id,
        name: rec.name.slice(0, 50),
        imgDataUrl: dataUrl,
        origDataUrl: dataUrl,
        quad: createDefaultQuadForImage(E.iw, E.ih, nw, nh, E.V.cx, E.V.cy),
        opacity: 1,
        visible: true,
      });
      E.icons.push(ic);
      E.armed = null;
      E.mode = 'zone';
      setArmedUI(null);
      setModeUI('zone');
      selectIcon(ic.id);
      saveSoon();
      showToast(`«${ic.name}» colocado en el mapa.`);
      if (deviceMode === 'mobile') setMobileTab('insp');
    } catch {
      showToast('No se pudo colocar ese icono.');
    }
  };

  const applyPendingToType = (typeKey: string) => {
    const E = eng.current;
    const T = typesRef.current[typeKey];
    if (!T || !E.pend.length) return;
    let x0 = Infinity;
    let y0 = Infinity;
    let x1 = -Infinity;
    let y1 = -Infinity;
    for (const st of E.pend) {
      for (const p of st.pts) {
        x0 = Math.min(x0, p[0] - st.r);
        y0 = Math.min(y0, p[1] - st.r);
        x1 = Math.max(x1, p[0] + st.r);
        y1 = Math.max(y1, p[1] + st.r);
      }
    }
    const pad = 28 * E.U;
    x0 -= pad;
    y0 -= pad;
    x1 += pad;
    y1 += pad;
    const w = x1 - x0;
    const h = y1 - y0;
    const path = {
      w0: w,
      h0: h,
      strokes: E.pend.map((st) => ({
        r: st.r,
        closed: st.closed,
        pts: st.pts.map((p) => [p[0] - x0, p[1] - y0] as [number, number]),
      })),
    };
    const L = createNewLayer(typeKey, typesRef.current, E.layers, x0, y0, w, h, {
      path,
      shape: 'rect',
    });
    E.layers.push(L);
    E.pend = [];
    setPendCount(0);
    selectLayer(L.id);
    saveSoon();
    showToast(`${T.name} aplicado a la selección.`);
    if (deviceMode === 'mobile') setMobileTab('insp');
  };

  // Export & Send Helpers
  const offerDownload = (filename: string, data: Blob | string, okMsg: string) => {
    try {
      const blob = data instanceof Blob ? data : new Blob([data], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = filename;
      a.rel = 'noopener';
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      showToast(okMsg);
    } catch {
      showToast('No se pudo guardar el archivo.');
    }
  };

  const startRecordVideo = async (sendToNieblaAfter = false) => {
    const E = eng.current;
    if (recBusy || !E.img) return;

    const dur = clamp(Math.round(recDur) || 10, 2, 120);
    setRecDur(dur);

    const fps = recFps;
    const { width, height } = computeExportDimensions(E.iw, E.ih, recQuality);
    const bitrate = computeTargetBitrate(width, height, fps, recQuality);

    const ec = document.createElement('canvas');
    ec.width = width;
    ec.height = height;
    const ectx = ec.getContext('2d', { alpha: false });
    if (!ectx) {
      showToast('No se pudo preparar el lienzo de exportación.');
      return;
    }

    const savedClocks = E.layers.map((L) => L.clock);
    const k = width / E.iw;
    const dt = 1 / fps;

    recCancelRef.current = false;
    E.exporting = true;
    setRecBusy(true);
    setRecPct(0);
    setRecLabel(`Preparando ${fps} FPS…`);
    if (videoOut) URL.revokeObjectURL(videoOut.url);
    setVideoOut(null);

    try {
      await Promise.all(
        E.icons
          .filter((ic) => ic.visible && (!ic.img || ic.loadedUrl !== ic.imgDataUrl))
          .map(async (ic) => {
            const im = await loadIconImageAsync(ic.imgDataUrl);
            if (im) {
              ic.img = im;
              ic.loadedUrl = ic.imgDataUrl;
              ic.loading = false;
            }
          })
      );

      const res = await encodeDeterministicVideo({
        canvas: ec,
        fps,
        durationSec: dur,
        bitrate,
        isCancelled: () => recCancelRef.current,
        onProgress: (pct, frameIdx, totalFrames) => {
          setRecPct(pct);
          setRecLabel(`Renderizando ${Math.round(pct)}% (${frameIdx}/${totalFrames})`);
        },
        renderFrame: (frameIndex) => {
          const tSec = frameIndex * dt;
          for (let idx = 0; idx < E.layers.length; idx++) {
            const L = E.layers[idx];
            L.clock = savedClocks[idx] + tSec * E.gspeed * L.p.speed;
          }
          ectx.setTransform(1, 0, 0, 1, 0, 0);
          ectx.globalCompositeOperation = 'source-over';
          ectx.globalAlpha = 1;
          ectx.imageSmoothingEnabled = true;
          ectx.imageSmoothingQuality = 'high';
          ectx.drawImage(E.img!, 0, 0, width, height);
          if (E.icons.length > 0) {
            renderIconsToContext(ectx, E.icons, {
              scale: k,
              offX: 0,
              offY: 0,
              subdiv: 10,
            });
          }
          for (const L of E.layers) {
            if (L.visible) {
              renderAnimatorLayer(ectx, L, E.U, k, 0, 0, fxRef.current[L.type], E.img);
            }
          }
        },
      });

      const url = URL.createObjectURL(res.blob);
      setVideoOut({ blob: res.blob, ext: res.ext, url });

      if (sendToNieblaAfter) {
        const mapId = 'anim_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
        const recMap: MapRecord = {
          id: mapId,
          name: (projectName || 'Mapa animado').trim(),
          blob: res.blob,
          fog: null,
          kind: 'video',
          updated: Date.now(),
        };
        await dbPutMap(recMap);
        onDataChanged();
        showToast('Mapa animado enviado a Niebla de Guerra.');
        onSendMapToNiebla(mapId);
      } else {
        showToast(`Vídeo ${fps} FPS listo para guardar o enviar a Niebla de Guerra.`);
      }
    } catch (err) {
      if (err instanceof VideoExportCancelledError) {
        showToast('Exportación de vídeo cancelada.');
      } else {
        showToast(err instanceof Error ? err.message : 'No se pudo exportar el vídeo.');
      }
    } finally {
      for (let idx = 0; idx < E.layers.length; idx++) {
        E.layers[idx].clock = savedClocks[idx];
      }
      E.exporting = false;
      setRecBusy(false);
      setRecLabel('Grabar vídeo');
      setRecPct(0);
    }
  };

  const sendExistingVideoToNiebla = async () => {
    if (!videoOut) return;
    const mapId = 'anim_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    const recMap: MapRecord = {
      id: mapId,
      name: (projectName || 'Mapa animado').trim(),
      blob: videoOut.blob,
      fog: null,
      kind: 'video',
      updated: Date.now(),
    };
    await dbPutMap(recMap);
    onDataChanged();
    onSendMapToNiebla(mapId);
  };

  const sendDirectToNiebla = async () => {
    const E = eng.current;
    if (!E.img && !E.imgBlob) {
      showToast('Sube primero la imagen del mapa.');
      return;
    }
    try {
      let baseBlob = E.imgBlob;
      if (E.img && E.icons.some((ic) => ic.visible)) {
        baseBlob = await buildCompositeMapBlob(E.img, E.icons, E.iw, E.ih);
      } else if (!baseBlob && E.img) {
        if (E.img instanceof HTMLCanvasElement) {
          baseBlob = await canvasToPngBlob(E.img);
        } else {
          const tmp = document.createElement('canvas');
          tmp.width = Math.max(1, E.iw);
          tmp.height = Math.max(1, E.ih);
          tmp.getContext('2d')?.drawImage(E.img, 0, 0, tmp.width, tmp.height);
          baseBlob = await canvasToPngBlob(tmp);
        }
      }
      if (!baseBlob) {
        showToast('No se encontró la imagen del mapa.');
        return;
      }
      const recMap = await createNieblaMapFromAnimator({
        name: projectName,
        gspeed: E.gspeed,
        imgBlob: baseBlob,
        layers: E.layers.map(serializeLayer),
        customDefs: Object.values(customDefsRef.current),
      });
      onDataChanged();
      showToast('Mapa enviado a Niebla con sus efectos en vivo (sin grabar vídeo).');
      onSendMapToNiebla(recMap.id);
    } catch {
      showToast('No se pudo enviar el mapa a Niebla de Guerra.');
    }
  };

  const exportJsonProject = async () => {
    const E = eng.current;
    if (E.sample || !E.imgBlob) {
      showToast('Sube tu imagen antes de exportar el proyecto JSON.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const payload = JSON.stringify({
        v: 1,
        app: 'animador-de-mapas',
        name: projectName,
        gspeed: E.gspeed,
        img: reader.result,
        efectos: Object.values(customDefsRef.current),
        layers: E.layers.map(serializeLayer),
        icons: E.icons.map(serializeIcon),
      });
      offerDownload(`${slugifyName(projectName)}.json`, payload, 'Proyecto JSON exportado.');
    };
    reader.readAsDataURL(E.imgBlob);
  };

  const loadJsonProjectFile = (file: File) => {
    const fr = new FileReader();
    fr.onload = async () => {
      try {
        const o = JSON.parse(String(fr.result));
        if (!o || !Array.isArray(o.layers) || typeof o.img !== 'string' || !o.img.startsWith('data:image/')) {
          showToast('Ese archivo no es un proyecto válido.');
          return;
        }
        if (Array.isArray(o.efectos)) {
          for (const d of o.efectos.slice(0, 30)) {
            const r = sanitizeCustomDef(d);
            if (r.def) await registerCustomDef(r.def, true);
          }
        }
        const blob = await (await fetch(o.img)).blob();
        const newId = 'anim_' + Date.now().toString(36);
        setProjectId(newId);
        const nm = typeof o.name === 'string' && o.name.trim() ? o.name.trim() : file.name.replace(/\.json$/i, '');
        setProjectName(nm);
        eng.current.gspeed = clamp(Number(o.gspeed) || 1, 0, 3);
        setGspeedUI(eng.current.gspeed);
        readImageBlobOrUrl(
          o.img,
          blob,
          true,
          o.layers,
          nm,
          Array.isArray(o.icons) ? (o.icons as AnimatorIconSerialized[]) : undefined
        );
        showToast('Proyecto cargado.');
      } catch {
        showToast('Ese archivo no es un proyecto válido.');
      }
    };
    fr.readAsText(file);
  };

  // Current selected layer/icon & status
  const E = eng.current;
  const leftTabRef = useRef<'fx' | 'icons'>(leftTab);
  leftTabRef.current = leftTab;
  const selectedLayer = E.layers.find((l) => l.id === selId) || null;
  const selectedIcon = E.icons.find((ic) => ic.id === selIconId) || null;
  const cropModalIcon = E.icons.find((ic) => ic.id === cropModalIconId) || null;
  const typeKeys = Object.keys(typesRef.current);
  const customIds = Object.keys(customDefsRef.current);

  const statusText = (() => {
    if (previewUI) return 'Vista previa limpia. Pulsa Editar para volver a ajustar zonas.';
    if (modeUI === 'select') {
      return pendCount > 0
        ? 'Selección lista: toca una plantilla para aplicar el efecto dentro de tu trazo.'
        : 'Modo pincel: dibuja libremente sobre el mapa la forma exacta del efecto.';
    }
    if (armedUI) {
      const T = typesRef.current[armedUI];
      return `${T?.name || 'Efecto'}: toca o arrastra sobre el mapa para colocar la zona.`;
    }
    if (selectedIcon) {
      return `Icono «${selectedIcon.name}»: arrastra para mover, tira de las 4 esquinas naranjas para deformarlo o recórtalo.`;
    }
    if (selectedLayer) {
      return `${selectedLayer.name} seleccionada. Arrástrala para moverla o tira de los puntos.`;
    }
    return 'Elige una plantilla o sube un icono de mobiliario para colocarlo en el mapa.';
  })();

  // Icons & Furniture sub-panel
  const renderIconsPanel = () => (
    <section className="rounded-xl border border-[#2b3140] bg-[#151821] p-3 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-[11px] font-semibold uppercase tracking-wider text-[#9c978b]">
          Iconos y mobiliario
        </h2>
        <span className="text-[11px] text-[#9c978b] tabular-nums">{E.icons.length}</span>
      </div>

      <button
        type="button"
        onClick={() => {
          const inp = fileIconRef.current;
          if (!inp) return;
          inp.value = '';
          inp.click();
        }}
        className="w-full min-h-[42px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#f2b84b] px-3 text-xs sm:text-sm font-semibold text-[#231702] hover:bg-[#ffca68]"
      >
        <ImagePlus className="w-4 h-4 shrink-0" />
        <span>Subir imagen como icono</span>
      </button>

      <p className="text-[11px] leading-snug text-[#9c978b]">
        Coloca muebles, estatuas, puertas o cualquier imagen. Selecciónala para{' '}
        <strong className="text-[#ece5d3]">recortarla con trazo libre</strong> y{' '}
        <strong className="text-[#ece5d3]">deformarla</strong> desde sus 4 esquinas.
      </p>

      {/* Icons placed on this map */}
      <div className="space-y-1.5">
        <h3 className="text-[10.5px] font-semibold uppercase tracking-wider text-[#9c978b]">
          En este mapa ({E.icons.length})
        </h3>
        {!E.icons.length ? (
          <p className="text-xs text-[#9c978b]">
            Todavía no hay iconos colocados en este mapa.
          </p>
        ) : (
          <ul className="space-y-1 max-h-56 overflow-y-auto pr-0.5">
            {E.icons
              .slice()
              .reverse()
              .map((ic) => {
                const isSel = ic.id === selIconId;
                return (
                  <li
                    key={ic.id}
                    onClick={() => {
                      E.armed = null;
                      setArmedUI(null);
                      selectIcon(ic.id);
                      if (deviceMode === 'mobile') setMobileTab('insp');
                    }}
                    className={`flex items-center gap-2 rounded-lg border px-2 py-1.5 cursor-pointer min-h-[44px] transition ${
                      isSel
                        ? 'border-[#f2b84b] bg-[#f2b84b]/10'
                        : 'border-transparent bg-[#1f2430] hover:border-[#4b546b]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={(ev) => {
                        ev.stopPropagation();
                        ic.visible = !ic.visible;
                        E.ovDirty = true;
                        bump();
                        saveSoon();
                      }}
                      className="h-8 w-8 flex items-center justify-center rounded-md text-[#9c978b] hover:text-[#ece5d3] hover:bg-[#2a3142] shrink-0"
                      aria-label={ic.visible ? `Ocultar ${ic.name}` : `Mostrar ${ic.name}`}
                    >
                      {ic.visible ? (
                        <Eye className="w-4 h-4" />
                      ) : (
                        <EyeOff className="w-4 h-4 opacity-50" />
                      )}
                    </button>
                    <img
                      src={ic.imgDataUrl}
                      alt={ic.name}
                      className="w-8 h-8 rounded object-contain bg-[#0c0e13] border border-[#2b3140] shrink-0"
                    />
                    <span
                      className={`flex-1 min-w-0 truncate text-xs font-medium ${
                        ic.visible ? 'text-[#ece5d3]' : 'text-[#9c978b] line-through'
                      }`}
                    >
                      {ic.name}
                    </span>
                    <button
                      type="button"
                      onClick={(ev) => {
                        ev.stopPropagation();
                        selectIcon(ic.id);
                        setCropModalIconId(ic.id);
                      }}
                      title="Recortar con trazo libre"
                      className="h-8 w-8 flex items-center justify-center rounded-md text-[#f2b84b] hover:bg-[#2a3142] shrink-0"
                    >
                      <Scissors className="w-3.5 h-3.5" />
                    </button>
                  </li>
                );
              })}
          </ul>
        )}
      </div>

      {/* Reusable saved library icons */}
      {savedLibIcons.length > 0 && (
        <div className="space-y-1.5 pt-2 border-t border-[#2b3140]">
          <h3 className="text-[10.5px] font-semibold uppercase tracking-wider text-[#9c978b]">
            Biblioteca guardada ({savedLibIcons.length})
          </h3>
          <div className="grid grid-cols-3 gap-1.5 max-h-56 overflow-y-auto pr-0.5">
            {savedLibIcons.map(({ rec, url }) => (
              <div
                key={rec.id}
                className="group relative rounded-lg border border-[#2b3140] bg-[#1a1f2b] hover:border-[#f2b84b] overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => placeSavedIcon(rec)}
                  className="w-full p-1.5 flex flex-col items-center gap-1 text-center"
                  title={`Colocar ${rec.name}`}
                >
                  <img
                    src={url}
                    alt={rec.name}
                    className="w-11 h-11 object-contain rounded bg-[#0c0e13]/70"
                  />
                  <span className="text-[10px] text-[#ece5d3] truncate w-full">{rec.name}</span>
                </button>
                <button
                  type="button"
                  onClick={async (ev) => {
                    ev.stopPropagation();
                    await dbDelIcon(rec.id);
                    await refreshSavedLibIcons();
                    onDataChanged();
                  }}
                  title="Quitar de la biblioteca"
                  className="absolute top-0.5 right-0.5 h-5 w-5 rounded bg-black/70 text-[#ffb3ad] opacity-0 group-hover:opacity-100 flex items-center justify-center text-[10px] transition"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );

  // Templates sub-panel
  const renderTemplatesPanel = () => (
    <section className="rounded-xl border border-[#2b3140] bg-[#151821] p-3">
      <div className="flex items-center justify-between mb-2.5">
        <h2 className="text-[11px] font-semibold uppercase tracking-wider text-[#9c978b]">
          Plantillas de efecto
        </h2>
        {modeUI === 'select' && pendCount > 0 && (
          <span className="text-[11px] font-semibold text-[#f2b84b]">Toca una para aplicar</span>
        )}
      </div>
      <div className="grid grid-cols-2 gap-2">
        {typeKeys.map((k) => {
          const T = typesRef.current[k];
          const pressed = armedUI === k;
          return (
            <button
              key={k}
              type="button"
              onClick={() => {
                if (E.mode === 'select') {
                  if (!E.pend.length) {
                    showToast('Primero marca la zona en el mapa con el pincel.');
                    return;
                  }
                  applyPendingToType(k);
                  return;
                }
                const next = E.armed === k ? null : k;
                E.armed = next;
                setArmedUI(next);
                E.ovDirty = true;
              }}
              className={`flex flex-col gap-1.5 text-left rounded-xl border p-1.5 transition min-h-[44px] ${
                pressed
                  ? 'border-[#f2b84b] bg-[#f2b84b]/10 shadow-[0_0_0_1px_#f2b84b_inset]'
                  : modeUI === 'select' && pendCount > 0
                    ? 'border-dashed border-[#f2b84b]/70 bg-[#1f2430] hover:border-[#f2b84b]'
                    : 'border-[#2b3140] bg-[#1a1f2b] hover:border-[#4b546b]'
              }`}
            >
              <canvas
                width={180}
                height={120}
                ref={(el) => {
                  if (!el) return;
                  const existing = pvCanvasMap.current.get(k);
                  if (!existing || existing.c !== el) {
                    const L = createPreviewRuntime(k);
                    const ctx = el.getContext('2d');
                    if (L && ctx) {
                      pvCanvasMap.current.set(k, { c: el, ctx, L });
                    }
                  }
                }}
                className="w-full aspect-[3/2] rounded-lg bg-[#0b0c10] block"
              />
              <b className="text-xs font-semibold text-[#ece5d3] px-0.5 truncate w-full">{T.name}</b>
              <span className="text-[11px] leading-tight text-[#9c978b] px-0.5 line-clamp-2">
                {T.hint}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );

  // Layers sub-panel
  const renderLayersPanel = () => (
    <section className="rounded-xl border border-[#2b3140] bg-[#151821] p-3">
      <h2 className="text-[11px] font-semibold uppercase tracking-wider text-[#9c978b] mb-2">
        Capas ({E.layers.length})
      </h2>
      {!E.layers.length ? (
        <p className="text-xs text-[#9c978b]">
          Aún no hay zonas. Elige una plantilla y márcala en el mapa.
        </p>
      ) : (
        <ul className="space-y-1 max-h-64 overflow-y-auto pr-1">
          {E.layers
            .slice()
            .reverse()
            .map((L) => {
              const isSel = L.id === selId;
              return (
                <li
                  key={L.id}
                  onClick={() => {
                    E.armed = null;
                    setArmedUI(null);
                    selectLayer(L.id);
                    if (deviceMode === 'mobile') setMobileTab('insp');
                  }}
                  className={`flex items-center gap-2 rounded-lg border px-2 py-1.5 cursor-pointer min-h-[42px] transition ${
                    isSel
                      ? 'border-[#f2b84b] bg-[#f2b84b]/10'
                      : 'border-transparent bg-[#1f2430] hover:border-[#4b546b]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={(ev) => {
                      ev.stopPropagation();
                      L.visible = !L.visible;
                      bump();
                      saveSoon();
                    }}
                    className="h-8 w-8 flex items-center justify-center rounded-md text-[#9c978b] hover:text-[#ece5d3] hover:bg-[#2a3142] shrink-0"
                    aria-label={L.visible ? `Ocultar ${L.name}` : `Mostrar ${L.name}`}
                  >
                    {L.visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4 opacity-50" />}
                  </button>
                  <span
                    className={`w-2.5 h-2.5 rounded-full shrink-0 ${L.visible ? '' : 'opacity-40'}`}
                    style={{ background: L.color }}
                  />
                  <span
                    className={`flex-1 min-w-0 truncate text-xs font-medium ${
                      L.visible ? 'text-[#ece5d3]' : 'text-[#9c978b] line-through'
                    }`}
                  >
                    {L.name}
                  </span>
                  <span className="text-[11px] text-[#9c978b] tabular-nums shrink-0">
                    ×{L.p.speed.toFixed(2)}
                  </span>
                </li>
              );
            })}
        </ul>
      )}
    </section>
  );

  // Custom FX panel
  const renderCustomPanel = () => (
    <section className="rounded-xl border border-[#2b3140] bg-[#151821] p-3 space-y-2.5">
      <h2 className="text-[11px] font-semibold uppercase tracking-wider text-[#9c978b]">
        Efectos propios (.json)
      </h2>

      {!customIds.length ? (
        <p className="text-xs text-[#9c978b]">
          Aún no tienes efectos propios. Importa archivos .json o crea uno con IA.
        </p>
      ) : (
        <div className="space-y-2">
          {customIds.map((id) => {
            const d = customDefsRef.current[id];
            return (
              <div
                key={id}
                className="rounded-lg border border-[#2b3140] bg-[#1f2430] p-2.5 space-y-2"
              >
                <div>
                  <div className="text-xs font-semibold text-[#ece5d3] truncate">{d.nombre}</div>
                  <div className="text-[11px] text-[#9c978b]">
                    {d.emisores.length} {d.emisores.length === 1 ? 'emisor' : 'emisores'}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      offerDownload(
                        slugifyName(d.nombre) + '.json',
                        JSON.stringify(d, null, 1),
                        'Efecto guardado.'
                      )
                    }
                    className="min-h-[36px] rounded-lg border border-[#2b3140] bg-[#151821] px-2 text-xs font-medium text-[#ece5d3] hover:bg-[#2a3142]"
                  >
                    Guardar .json
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      if (cuDelConfirm !== id) {
                        setCuDelConfirm(id);
                        window.setTimeout(
                          () => setCuDelConfirm((c) => (c === id ? null : c)),
                          3000
                        );
                        return;
                      }
                      setCuDelConfirm(null);
                      const count = E.layers.filter((l) => l.type === id).length;
                      E.layers = E.layers.filter((l) => l.type !== id);
                      if (E.sel && !E.layers.some((l) => l.id === E.sel)) {
                        E.sel = null;
                        setSelId(null);
                      }
                      if (E.armed === id) {
                        E.armed = null;
                        setArmedUI(null);
                      }
                      delete customDefsRef.current[id];
                      delete typesRef.current[id];
                      delete fxRef.current[id];
                      pvCanvasMap.current.delete(id);
                      await dbDelCustomFx(id);
                      onDataChanged();
                      bump();
                      saveSoon();
                      showToast(
                        `Efecto «${d.nombre}» eliminado${count ? ` junto con ${count} zonas.` : '.'}`
                      );
                    }}
                    className={`min-h-[36px] rounded-lg border px-2 text-xs font-medium ${
                      cuDelConfirm === id
                        ? 'border-[#ee5a4f] bg-[#8d2b2b] text-white'
                        : 'border-[#2b3140] bg-[#151821] text-[#ffb3ad] hover:bg-[#2a3142]'
                    }`}
                  >
                    {cuDelConfirm === id ? '¿Seguro?' : 'Eliminar'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => fileFxRef.current?.click()}
          className="min-h-[40px] rounded-lg border border-[#2b3140] bg-[#1f2430] px-2.5 text-xs font-medium text-[#ece5d3] hover:bg-[#2a3142]"
        >
          Importar .json
        </button>
        <button
          type="button"
          onClick={() => setCuEditorOpen((o) => !o)}
          className="min-h-[40px] rounded-lg border border-[#2b3140] bg-[#1f2430] px-2.5 text-xs font-medium text-[#ece5d3] hover:bg-[#2a3142]"
        >
          {cuEditorOpen ? 'Ocultar editor' : 'Crear o pegar'}
        </button>
      </div>

      {cuEditorOpen && (
        <div className="space-y-2 pt-1 border-t border-[#2b3140]">
          <textarea
            value={cuText}
            onChange={(e) => setCuText(e.target.value)}
            spellCheck={false}
            rows={7}
            className="w-full rounded-lg border border-[#2b3140] bg-[#0b0c10] p-2 font-mono text-[11px] text-[#ece5d3] focus:border-[#f2b84b] focus:outline-none"
          />
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={async () => {
                const txt = cuText.trim();
                if (!txt) {
                  setCuStatus({ text: 'Pega primero el código JSON.', kind: 'bad' });
                  return;
                }
                let parsed: unknown;
                try {
                  parsed = JSON.parse(txt);
                } catch (err) {
                  setCuStatus({
                    text: 'JSON no válido: ' + (err instanceof Error ? err.message : String(err)),
                    kind: 'bad',
                  });
                  return;
                }
                const obj = parsed as Record<string, unknown>;
                const list = Array.isArray(parsed)
                  ? parsed
                  : Array.isArray(obj?.efectos)
                    ? obj.efectos
                    : [parsed];
                let ok = 0;
                const msgs: string[] = [];
                for (const item of list.slice(0, 30)) {
                  const res = sanitizeCustomDef(item);
                  if (res.err.length) msgs.push(res.err.join(' '));
                  if (res.def) {
                    await registerCustomDef(res.def, true);
                    ok++;
                  }
                }
                if (ok > 0) {
                  setCuStatus({
                    text: `${ok} ${ok === 1 ? 'efecto añadido' : 'efectos añadidos'} a las plantillas.`,
                    kind: 'good',
                  });
                  showToast('Efecto propio añadido a las plantillas.');
                } else {
                  setCuStatus({
                    text: 'No se pudo añadir: ' + (msgs.join(' ') || 'formato incorrecto.'),
                    kind: 'bad',
                  });
                }
              }}
              className="min-h-[38px] rounded-lg bg-[#f2b84b] px-2 text-xs font-semibold text-[#231702] hover:bg-[#ffca68]"
            >
              Añadir efecto
            </button>
            <button
              type="button"
              onClick={() => {
                setCuText(JSON.stringify(CUSTOM_FX_EXAMPLE, null, 1));
                setCuStatus({ text: 'Ejemplo cargado. Pulsa Añadir efecto.', kind: '' });
              }}
              className="min-h-[38px] rounded-lg border border-[#2b3140] bg-[#1f2430] px-2 text-xs font-medium text-[#ece5d3] hover:bg-[#2a3142]"
            >
              Ejemplo
            </button>
            <button
              type="button"
              onClick={async () => {
                const p = buildCustomFxAIPrompt();
                try {
                  await navigator.clipboard.writeText(p);
                  showToast('Guía para IA copiada al portapapeles.');
                } catch {
                  setCuText(p);
                  showToast('Guía puesta en el cuadro de texto para copiar.');
                }
              }}
              className="col-span-2 min-h-[38px] rounded-lg border border-[#2b3140] bg-[#1f2430] px-2 text-xs font-medium text-[#ece5d3] hover:bg-[#2a3142]"
            >
              Copiar guía para pedir efecto a una IA
            </button>
          </div>
          {cuStatus.text && (
            <p
              className={`text-xs whitespace-pre-wrap ${
                cuStatus.kind === 'good'
                  ? 'text-[#3fb97a]'
                  : cuStatus.kind === 'bad'
                    ? 'text-[#ee5a4f]'
                    : 'text-[#9c978b]'
              }`}
            >
              {cuStatus.text}
            </p>
          )}
          <details className="text-xs text-[#9c978b]">
            <summary className="cursor-pointer hover:text-[#ece5d3]">Ver formato JSON</summary>
            <pre className="mt-1.5 max-h-48 overflow-auto rounded-lg bg-[#0b0c10] p-2 text-[10.5px] whitespace-pre-wrap border border-[#2b3140]">
              {CUSTOM_FX_GUIDE}
            </pre>
          </details>
        </div>
      )}
    </section>
  );

  // Export & Project panel
  const renderExportPanel = () => (
    <section className="rounded-xl border border-[#2b3140] bg-[#151821] p-3 space-y-2.5">
      <h2 className="text-[11px] font-semibold uppercase tracking-wider text-[#9c978b]">
        Guardar y exportar
      </h2>

      <label className="block space-y-1">
        <span className="text-xs text-[#9c978b]">Nombre del mapa</span>
        <input
          type="text"
          value={projectName}
          onChange={(e) => {
            setProjectName(e.target.value);
            saveSoon();
          }}
          className="w-full rounded-lg border border-[#2b3140] bg-[#0c0e13] px-2.5 py-2 text-sm text-[#ece5d3] focus:border-[#f2b84b] focus:outline-none"
        />
      </label>

      <div className="flex items-center justify-between gap-2 text-xs text-[#ece5d3]">
        <div className="flex items-center gap-1.5">
          <span>Duración</span>
          <input
            type="number"
            min={2}
            max={120}
            disabled={recBusy}
            value={recDur}
            onChange={(e) => setRecDur(Number(e.target.value) || 10)}
            className="w-14 rounded-lg border border-[#2b3140] bg-[#0c0e13] px-1.5 py-1.5 text-center text-sm tabular-nums"
          />
          <span>s</span>
        </div>

        <div className="inline-flex rounded-lg border border-[#2b3140] bg-[#0c0e13] p-0.5">
          {([30, 60] as const).map((fpsOpt) => (
            <button
              key={fpsOpt}
              type="button"
              disabled={recBusy}
              onClick={() => setRecFps(fpsOpt)}
              className={`rounded-md px-2 py-1 text-[11px] font-semibold transition ${
                recFps === fpsOpt
                  ? 'bg-[#f2b84b] text-[#231702]'
                  : 'text-[#9c978b] hover:text-[#ece5d3]'
              }`}
            >
              {fpsOpt} FPS
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-1 rounded-lg border border-[#2b3140] bg-[#0c0e13] p-1">
        {(
          [
            { key: 'standard', label: 'Ligera' },
            { key: 'high', label: 'Alta (HD)' },
            { key: 'ultra', label: 'Ultra' },
          ] as const
        ).map((q) => (
          <button
            key={q.key}
            type="button"
            disabled={recBusy}
            onClick={() => setRecQuality(q.key)}
            className={`rounded-md py-1.5 text-[11px] font-semibold transition ${
              recQuality === q.key
                ? 'bg-[#2a3142] text-[#ffd984] border border-[#f2b84b]/40'
                : 'text-[#9c978b] hover:text-[#ece5d3] border border-transparent'
            }`}
          >
            {q.label}
          </button>
        ))}
      </div>

      <button
        type="button"
        disabled={recBusy}
        onClick={sendDirectToNiebla}
        className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#3fb97a]/60 bg-[#3fb97a]/15 px-3 text-xs sm:text-sm font-semibold text-[#aef2cc] hover:bg-[#3fb97a]/25 disabled:opacity-50"
      >
        <Sparkles className="w-4 h-4 shrink-0" />
        <span>Abrir directo en Niebla (sin vídeo)</span>
      </button>

      <button
        type="button"
        disabled={recBusy}
        onClick={() => startRecordVideo(false)}
        className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#f2b84b] px-3 text-sm font-semibold text-[#231702] hover:bg-[#ffca68] disabled:opacity-50"
      >
        <Film className="w-4 h-4" />
        <span>{recLabel}</span>
      </button>

      <button
        type="button"
        disabled={recBusy}
        onClick={() => startRecordVideo(true)}
        className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#f2b84b]/50 bg-[#f2b84b]/15 px-3 text-xs sm:text-sm font-semibold text-[#ffd984] hover:bg-[#f2b84b]/25 disabled:opacity-50"
      >
        <Send className="w-4 h-4" />
        <span>Grabar y abrir en Niebla de Guerra</span>
      </button>

      {recBusy && (
        <div className="space-y-1.5">
          <div className="h-1.5 rounded-full bg-[#0c0e13] overflow-hidden">
            <div className="h-full bg-[#f2b84b] transition-all" style={{ width: `${recPct}%` }} />
          </div>
          <button
            type="button"
            onClick={() => {
              recCancelRef.current = true;
            }}
            className="w-full min-h-[32px] inline-flex items-center justify-center gap-1 rounded-lg border border-[#2b3140] bg-[#1f2430] text-xs font-medium text-[#ece5d3] hover:bg-[#2a3142]"
          >
            <X className="w-3.5 h-3.5" />
            <span>Cancelar exportación</span>
          </button>
        </div>
      )}

      {videoOut && (
        <div className="space-y-1.5 rounded-lg border border-[#3fb97a]/40 bg-[#3fb97a]/10 p-2.5">
          <button
            type="button"
            onClick={() =>
              offerDownload(
                `${slugifyName(projectName)}.${videoOut.ext}`,
                videoOut.blob,
                'Vídeo guardado.'
              )
            }
            className="w-full min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#3fb97a] text-xs font-semibold text-[#062013]"
          >
            <Download className="w-4 h-4" />
            <span>Descargar vídeo ({(videoOut.blob.size / 1048576).toFixed(1)} MB)</span>
          </button>
          <button
            type="button"
            onClick={sendExistingVideoToNiebla}
            className="w-full min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#3fb97a]/50 text-xs font-semibold text-[#aef2cc]"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Enviar este vídeo a Niebla de Guerra</span>
          </button>
        </div>
      )}

      <div className="h-px bg-[#2b3140]" />

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => persistProjectNow(projectName, true)}
          className="min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#2b3140] bg-[#1f2430] px-2 text-xs font-medium text-[#ece5d3] hover:bg-[#2a3142]"
        >
          <Save className="w-3.5 h-3.5 text-[#f2b84b]" />
          <span>Guardar copia</span>
        </button>
        <button
          type="button"
          onClick={exportJsonProject}
          className="min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#2b3140] bg-[#1f2430] px-2 text-xs font-medium text-[#ece5d3] hover:bg-[#2a3142]"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Exportar .json</span>
        </button>
      </div>

      <button
        type="button"
        onClick={() => fileProjRef.current?.click()}
        className="w-full min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#2b3140] bg-[#1f2430] px-2 text-xs font-medium text-[#ece5d3] hover:bg-[#2a3142]"
      >
        <FolderOpen className="w-3.5 h-3.5" />
        <span>Abrir proyecto .json</span>
      </button>

      <p className="text-[11px] text-[#9c978b]">{saveStateText}</p>
    </section>
  );

  // Inspector sub-panel
  const renderInspectorPanel = () => {
    if (selectedIcon) {
      const ic = selectedIcon;
      return (
        <section className="rounded-xl border border-[#2b3140] bg-[#151821] p-3.5 space-y-3">
          <div>
            <h2 className="text-[11px] font-semibold uppercase tracking-wider text-[#9c978b]">
              Ajustes del icono / objeto
            </h2>
            <h3 className="font-display text-lg font-semibold text-[#ece5d3] mt-0.5 truncate">
              {ic.name}
            </h3>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-[#2b3140] bg-[#0c0e13] p-2">
            <img
              src={ic.imgDataUrl}
              alt={ic.name}
              className="w-14 h-14 rounded-lg object-contain bg-[#151821] border border-[#2b3140] shrink-0"
            />
            <div className="flex-1 min-w-0 space-y-1.5">
              <button
                type="button"
                onClick={() => setCropModalIconId(ic.id)}
                className="w-full min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#f2b84b] px-2.5 text-xs font-semibold text-[#231702] hover:bg-[#ffca68]"
              >
                <Scissors className="w-3.5 h-3.5 shrink-0" />
                <span>Recortar trazo libre</span>
              </button>
              <p className="text-[10.5px] text-[#9c978b] leading-tight">
                Aísla o borra fondo con lazo libre o borrador.
              </p>
            </div>
          </div>

          <label className="block space-y-1">
            <span className="text-xs text-[#9c978b]">Nombre</span>
            <input
              type="text"
              maxLength={50}
              value={ic.name}
              onChange={(e) => {
                ic.name = e.target.value.slice(0, 50);
                E.ovDirty = true;
                bump();
                saveSoon();
              }}
              className="w-full rounded-lg border border-[#2b3140] bg-[#0c0e13] px-2.5 py-1.5 text-sm text-[#ece5d3] focus:border-[#f2b84b] focus:outline-none"
            />
          </label>

          <label className="block space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#ece5d3]">Opacidad</span>
              <span className="tabular-nums text-[#9c978b]">
                {Math.round(ic.opacity * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0.05}
              max={1}
              step={0.01}
              value={ic.opacity}
              onChange={(e) => {
                ic.opacity = Number(e.target.value);
                bump();
                saveSoon();
              }}
              className="w-full accent-[#f2b84b]"
            />
          </label>

          <div className="space-y-1.5">
            <span className="text-xs text-[#9c978b] block">Deformación y orientación</span>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => {
                  ic.quad = rotateQuad90(ic.quad, true);
                  E.ovDirty = true;
                  bump();
                  saveSoon();
                }}
                className="min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#2b3140] bg-[#1f2430] text-xs font-medium text-[#ece5d3] hover:bg-[#2a3142]"
              >
                <RotateCw className="w-3.5 h-3.5" />
                <span>Girar 90°</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const nw = ic.img?.naturalWidth || 256;
                  const nh = ic.img?.naturalHeight || 256;
                  ic.quad = resetQuadPreserveCenter(ic.quad, nw, nh);
                  E.ovDirty = true;
                  bump();
                  saveSoon();
                }}
                className="min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#2b3140] bg-[#1f2430] text-xs font-medium text-[#ece5d3] hover:bg-[#2a3142]"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Restaurar forma</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  ic.flipX = !ic.flipX;
                  bump();
                  saveSoon();
                }}
                className={`min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-lg border text-xs font-medium ${
                  ic.flipX
                    ? 'border-[#f2b84b] bg-[#f2b84b]/15 text-[#ffd984]'
                    : 'border-[#2b3140] bg-[#1f2430] text-[#ece5d3] hover:bg-[#2a3142]'
                }`}
              >
                <FlipHorizontal2 className="w-3.5 h-3.5" />
                <span>Voltear H</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  ic.flipY = !ic.flipY;
                  bump();
                  saveSoon();
                }}
                className={`min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-lg border text-xs font-medium ${
                  ic.flipY
                    ? 'border-[#f2b84b] bg-[#f2b84b]/15 text-[#ffd984]'
                    : 'border-[#2b3140] bg-[#1f2430] text-[#ece5d3] hover:bg-[#2a3142]'
                }`}
              >
                <FlipVertical2 className="w-3.5 h-3.5" />
                <span>Voltear V</span>
              </button>
            </div>
          </div>

          <p className="rounded-lg border border-[#2b3140] bg-[#0c0e13]/70 p-2 text-[11px] leading-snug text-[#9c978b]">
            Tira de los <strong className="text-[#f2b84b]">4 puntos naranjas</strong> en el mapa
            para estirar o adaptar la perspectiva, o de los{' '}
            <strong className="text-[#7ee8ff]">puntos cian</strong> para mover cada lado.
          </p>

          <div className="grid grid-cols-2 gap-1.5 pt-2 border-t border-[#2b3140]">
            <button
              type="button"
              onClick={() => {
                const copy = deserializeIcon({
                  ...serializeIcon(ic),
                  id: `ic_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
                  name: `${ic.name} copia`.slice(0, 50),
                  quad: shiftQuad(ic.quad, 16 * E.U, 16 * E.U),
                });
                E.icons.push(copy);
                selectIcon(copy.id);
                saveSoon();
              }}
              className="min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#2b3140] bg-[#1f2430] text-xs font-medium text-[#ece5d3] hover:bg-[#2a3142]"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>Duplicar</span>
            </button>
            <button
              type="button"
              onClick={() => {
                E.icons = E.icons.filter((x) => x.id !== ic.id);
                selectIcon(null);
                saveSoon();
              }}
              className="min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#ee5a4f]/40 bg-[#8d2b2b]/30 text-xs font-medium text-[#ffb3ad] hover:bg-[#8d2b2b]/50"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Eliminar</span>
            </button>
            <button
              type="button"
              onClick={() => {
                const idx = E.icons.indexOf(ic);
                if (idx >= 0 && idx < E.icons.length - 1) {
                  E.icons.splice(idx, 1);
                  E.icons.splice(idx + 1, 0, ic);
                  bump();
                  saveSoon();
                }
              }}
              className="min-h-[38px] rounded-lg border border-[#2b3140] bg-[#1f2430] text-xs text-[#ece5d3] hover:bg-[#2a3142]"
            >
              Subir orden
            </button>
            <button
              type="button"
              onClick={() => {
                const idx = E.icons.indexOf(ic);
                if (idx > 0) {
                  E.icons.splice(idx, 1);
                  E.icons.splice(idx - 1, 0, ic);
                  bump();
                  saveSoon();
                }
              }}
              className="min-h-[38px] rounded-lg border border-[#2b3140] bg-[#1f2430] text-xs text-[#ece5d3] hover:bg-[#2a3142]"
            >
              Bajar orden
            </button>
          </div>
        </section>
      );
    }

    if (!selectedLayer) {
      return (
        <section className="rounded-xl border border-[#2b3140] bg-[#151821] p-3.5 space-y-3">
          <h2 className="text-[11px] font-semibold uppercase tracking-wider text-[#9c978b]">
            Ajustes de la zona
          </h2>
          <ol className="list-decimal pl-5 space-y-1.5 text-xs sm:text-sm text-[#cfc8b6]">
            <li>Elige una plantilla de efecto o entra en la pestaña Iconos.</li>
            <li>Haz clic sobre una luz, o arrastra para marcar la zona exacta.</li>
            <li>Toca la zona para ajustar su velocidad, color y cantidad.</li>
            <li>Sube imágenes en Iconos para recortarlas con trazo libre y deformarlas.</li>
            <li>
              Para forma libre de efecto, activa <strong>Pincel libre</strong> y dibuja la forma.
            </li>
            <li>
              Graba el vídeo o pulsa <strong>Abrir directo en Niebla</strong>.
            </li>
          </ol>
        </section>
      );
    }

    const L = selectedLayer;
    const T = typesRef.current[L.type] || BUILTIN_TYPES.glow;

    const sliderRow = (key: keyof AnimatorLayerParams | 'soft') => {
      const meta = SLIDERS[key];
      const val = key === 'soft' ? L.soft : (L.p[key] as number);
      const label = (key !== 'soft' && T.lab?.[key]) || meta.label;
      return (
        <label key={key} className="block space-y-1">
          <div className="flex items-center justify-between text-xs">
            <span className={key === 'speed' ? 'font-semibold text-[#f2b84b]' : 'text-[#ece5d3]'}>
              {label}
            </span>
            <span className="tabular-nums text-[#9c978b]">{meta.fmt(val)}</span>
          </div>
          <input
            type="range"
            min={meta.min}
            max={meta.max}
            step={meta.step}
            value={val}
            onChange={(e) => {
              const v = Number(e.target.value);
              if (key === 'soft') {
                L.soft = v;
              } else {
                (L.p[key] as number) = v;
              }
              bump();
              saveSoon();
            }}
            className="w-full accent-[#f2b84b]"
          />
        </label>
      );
    };

    return (
      <section className="rounded-xl border border-[#2b3140] bg-[#151821] p-3.5 space-y-3">
        <div>
          <h2 className="text-[11px] font-semibold uppercase tracking-wider text-[#9c978b]">
            Ajustes de la zona
          </h2>
          <h3 className="font-display text-lg font-semibold text-[#ece5d3] mt-0.5 truncate">
            {L.name}
          </h3>
          <p className="text-xs text-[#9c978b]">{T.name}</p>
        </div>

        <label className="block space-y-1">
          <span className="text-xs text-[#9c978b]">Nombre</span>
          <input
            type="text"
            maxLength={40}
            value={L.name}
            onChange={(e) => {
              L.name = e.target.value.slice(0, 40);
              bump();
              saveSoon();
            }}
            className="w-full rounded-lg border border-[#2b3140] bg-[#0c0e13] px-2.5 py-1.5 text-sm text-[#ece5d3] focus:border-[#f2b84b] focus:outline-none"
          />
        </label>

        <label className="block space-y-1">
          <span className="text-xs text-[#9c978b]">Efecto de esta zona</span>
          <select
            value={L.type}
            onChange={(e) => {
              const nextType = e.target.value;
              const oldT = typesRef.current[L.type];
              const newT = typesRef.current[nextType];
              if (!newT || nextType === L.type) return;
              if (oldT && L.name.startsWith(oldT.name)) {
                L.name = newT.name + L.name.slice(oldT.name.length);
              }
              L.type = nextType;
              L.color = newT.color;
              L.blend = newT.blend;
              L.soft = newT.soft;
              L.p = { ...L.p, ...newT.p, speed: L.p.speed };
              L.mask = null;
              bump();
              saveSoon();
            }}
            className="w-full rounded-lg border border-[#2b3140] bg-[#0c0e13] px-2.5 py-2 text-sm text-[#ece5d3]"
          >
            {typeKeys.map((k) => (
              <option key={k} value={k}>
                {typesRef.current[k].name}
              </option>
            ))}
          </select>
        </label>

        {sliderRow('speed')}
        {sliderRow('intensity')}
        {T.ui.map((k) =>
          k === 'reverse' ? (
            <label key="reverse" className="flex items-center gap-2 text-sm cursor-pointer py-1">
              <input
                type="checkbox"
                checked={L.p.reverse}
                onChange={(e) => {
                  L.p.reverse = e.target.checked;
                  bump();
                  saveSoon();
                }}
                className="h-4 w-4 accent-[#f2b84b]"
              />
              <span>Invertir sentido de giro</span>
            </label>
          ) : (
            sliderRow(k)
          )
        )}
        {sliderRow('soft')}

        <div className="grid grid-cols-2 gap-2.5">
          <label className="block space-y-1">
            <span className="text-xs text-[#9c978b]">Color</span>
            <input
              type="color"
              value={L.color}
              onChange={(e) => {
                L.color = e.target.value;
                bump();
                saveSoon();
              }}
              className="h-9 w-full rounded-lg border border-[#2b3140] bg-[#0c0e13] p-0.5 cursor-pointer"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs text-[#9c978b]">Mezcla</span>
            <select
              value={L.blend}
              onChange={(e) => {
                L.blend = e.target.value as AnimatorLayerRuntime['blend'];
                bump();
                saveSoon();
              }}
              className="h-9 w-full rounded-lg border border-[#2b3140] bg-[#0c0e13] px-2 text-xs text-[#ece5d3]"
            >
              {BLENDS.map(([val, lab]) => (
                <option key={val} value={val}>
                  {lab}
                </option>
              ))}
            </select>
          </label>
        </div>

        {!L.path && (
          <div className="space-y-2 pt-1">
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => {
                  L.smooth = true;
                  updateBox(L);
                  E.ovDirty = true;
                  bump();
                  saveSoon();
                }}
                className={`min-h-[38px] rounded-lg border text-xs font-medium ${
                  L.smooth
                    ? 'border-[#f2b84b] bg-[#f2b84b]/15 text-[#ffd984]'
                    : 'border-[#2b3140] bg-[#1f2430] text-[#9c978b]'
                }`}
              >
                Bordes curvos
              </button>
              <button
                type="button"
                onClick={() => {
                  L.smooth = false;
                  updateBox(L);
                  E.ovDirty = true;
                  bump();
                  saveSoon();
                }}
                className={`min-h-[38px] rounded-lg border text-xs font-medium ${
                  !L.smooth
                    ? 'border-[#f2b84b] bg-[#f2b84b]/15 text-[#ffd984]'
                    : 'border-[#2b3140] bg-[#1f2430] text-[#9c978b]'
                }`}
              >
                Bordes rectos
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => {
                  L.shape = 'ellipse';
                  L.pts = genPts('ellipse', L.x, L.y, L.w, L.h);
                  L.smooth = true;
                  updateBox(L);
                  E.ovDirty = true;
                  bump();
                  saveSoon();
                }}
                className="min-h-[36px] rounded-lg border border-[#2b3140] bg-[#1f2430] text-xs text-[#ece5d3] hover:bg-[#2a3142]"
              >
                Forma elipse
              </button>
              <button
                type="button"
                onClick={() => {
                  L.shape = 'rect';
                  L.pts = genPts('rect', L.x, L.y, L.w, L.h);
                  L.smooth = false;
                  updateBox(L);
                  E.ovDirty = true;
                  bump();
                  saveSoon();
                }}
                className="min-h-[36px] rounded-lg border border-[#2b3140] bg-[#1f2430] text-xs text-[#ece5d3] hover:bg-[#2a3142]"
              >
                Forma rectángulo
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-1.5 pt-2 border-t border-[#2b3140]">
          <button
            type="button"
            onClick={() => {
              const idx = E.layers.indexOf(L);
              const copy = deserializeLayer(serializeLayer(L), typesRef.current);
              if (!copy) return;
              copy.name = L.name + ' copia';
              shiftLayer(copy, 12 * E.U, 12 * E.U);
              E.layers.splice(idx + 1, 0, copy);
              selectLayer(copy.id);
              saveSoon();
            }}
            className="min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#2b3140] bg-[#1f2430] text-xs font-medium text-[#ece5d3] hover:bg-[#2a3142]"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>Duplicar</span>
          </button>
          <button
            type="button"
            onClick={() => {
              const idx = E.layers.indexOf(L);
              E.layers.splice(idx, 1);
              selectLayer(null);
              saveSoon();
            }}
            className="min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#ee5a4f]/40 bg-[#8d2b2b]/30 text-xs font-medium text-[#ffb3ad] hover:bg-[#8d2b2b]/50"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Eliminar</span>
          </button>
          <button
            type="button"
            onClick={() => {
              const idx = E.layers.indexOf(L);
              if (idx < E.layers.length - 1) {
                E.layers.splice(idx, 1);
                E.layers.splice(idx + 1, 0, L);
                bump();
                saveSoon();
              }
            }}
            className="min-h-[38px] rounded-lg border border-[#2b3140] bg-[#1f2430] text-xs text-[#ece5d3] hover:bg-[#2a3142]"
          >
            Subir capa
          </button>
          <button
            type="button"
            onClick={() => {
              const idx = E.layers.indexOf(L);
              if (idx > 0) {
                E.layers.splice(idx, 1);
                E.layers.splice(idx - 1, 0, L);
                bump();
                saveSoon();
              }
            }}
            className="min-h-[38px] rounded-lg border border-[#2b3140] bg-[#1f2430] text-xs text-[#ece5d3] hover:bg-[#2a3142]"
          >
            Bajar capa
          </button>
        </div>
      </section>
    );
  };

  // Stage pointer handlers
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.button > 1) return;
    const ov = ovRef.current!;
    E.ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    ov.setPointerCapture(e.pointerId);

    if (E.ptrs.size === 2) {
      E.drag = null;
      const [a, b] = Array.from(E.ptrs.values());
      E.pinch = {
        d: Math.hypot(a.x - b.x, a.y - b.y) || 1,
        mx: (a.x + b.x) / 2,
        my: (a.y + b.y) / 2,
      };
      return;
    }
    if (E.ptrs.size > 2) return;

    const pt = toImg(e);
    const startPan = () => {
      E.drag = {
        mode: 'pan',
        sx: e.clientX,
        sy: e.clientY,
        cx0: E.V.cx,
        cy0: E.V.cy,
        moved: false,
      };
      ov.style.cursor = 'grabbing';
    };

    if (e.button === 1 || E.spaceDown || E.preview) {
      startPan();
      return;
    }
    if (E.mode === 'select') {
      E.drag = { mode: 'brush', pts: [[pt.x, pt.y]], r: (E.brush * E.U) / 2 };
      E.ovDirty = true;
      return;
    }
    if (E.armed) {
      E.drag = {
        mode: 'draw',
        type: E.armed,
        x0: pt.x,
        y0: pt.y,
        x1: pt.x,
        y1: pt.y,
        sx: e.clientX,
        sy: e.clientY,
        moved: false,
      };
      return;
    }
    const selIc = E.icons.find((ic) => ic.id === E.selIconId) || null;
    if (selIc) {
      const ci = hitIconCorner(selIc, pt);
      if (ci >= 0) {
        E.drag = { mode: 'iconCorner', icon: selIc, cornerIdx: ci };
        return;
      }
      const edge = hitIconEdge(selIc, pt);
      if (edge) {
        E.drag = {
          mode: 'iconEdge',
          icon: selIc,
          edgeI0: edge.i0,
          edgeI1: edge.i1,
          quad0: cloneQuad(selIc.quad),
          startPt: { x: pt.x, y: pt.y },
        };
        return;
      }
    }

    const sel = E.layers.find((l) => l.id === E.sel) || null;
    if (sel && sel.visible && sel.pts) {
      const pi = hitPoint(sel, pt);
      if (pi >= 0) {
        E.drag = { mode: 'pt', L: sel, i: pi };
        return;
      }
    }
    if (sel && sel.visible) {
      const h = hitHandle(sel, pt);
      if (h) {
        E.drag = {
          mode: 'resize',
          h,
          L: sel,
          o: { x: sel.x, y: sel.y, w: sel.w, h: sel.h },
          pts0: sel.pts ? sel.pts.map((p) => p.slice() as [number, number]) : null,
        };
        return;
      }
    }

    const hitLayer = pickBody(pt);
    const hitIc = pickIcon(pt);
    let pickIcOverLayer = false;
    if (hitIc) {
      if (!hitLayer) {
        pickIcOverLayer = true;
      } else if (hitIc.id === E.selIconId) {
        pickIcOverLayer = true;
      } else if (leftTabRef.current === 'icons' && hitLayer.id !== E.sel) {
        pickIcOverLayer = true;
      } else {
        const ib = quadBounds(hitIc.quad);
        if (ib.w * ib.h < hitLayer.w * hitLayer.h) pickIcOverLayer = true;
      }
    }

    if (hitIc && pickIcOverLayer) {
      if (hitIc.id !== E.selIconId) selectIcon(hitIc.id);
      E.drag = {
        mode: 'iconMove',
        icon: hitIc,
        quad0: cloneQuad(hitIc.quad),
        startPt: { x: pt.x, y: pt.y },
      };
    } else if (hitLayer) {
      if (hitLayer.id !== E.sel) selectLayer(hitLayer.id);
      E.drag = { mode: 'move', L: hitLayer, dx: pt.x - hitLayer.x, dy: pt.y - hitLayer.y };
    } else {
      startPan();
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const ov = ovRef.current!;
    if (E.ptrs.has(e.pointerId)) {
      E.ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }
    if (E.pinch && E.ptrs.size === 2) {
      const [a, b] = Array.from(E.ptrs.values());
      const d = Math.hypot(a.x - b.x, a.y - b.y) || 1;
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2;
      zoomAt(mx, my, (E.V.zoom * d) / E.pinch.d);
      const sc = scale();
      E.V.cx -= (mx - E.pinch.mx) / sc;
      E.V.cy -= (my - E.pinch.my) / sc;
      clampView();
      E.pinch.d = d;
      E.pinch.mx = mx;
      E.pinch.my = my;
      E.ovDirty = true;
      return;
    }

    const pt = toImg(e);
    E.hover = pt;
    const d = E.drag;
    if (!d) {
      if (E.preview) {
        ov.style.cursor = E.spaceDown || E.V.zoom > 1 ? 'grab' : 'default';
        return;
      }
      if (E.mode === 'select') {
        ov.style.cursor = 'crosshair';
        E.ovDirty = true;
        return;
      }
      if (E.armed) {
        E.ovDirty = true;
        return;
      }
      const selIc = E.icons.find((ic) => ic.id === E.selIconId) || null;
      if (selIc && (hitIconCorner(selIc, pt) >= 0 || hitIconEdge(selIc, pt))) {
        ov.style.cursor = 'pointer';
        return;
      }
      const sel = E.layers.find((l) => l.id === E.sel) || null;
      const h = sel && sel.visible && hitHandle(sel, pt);
      const hp = sel && sel.visible && sel.pts && hitPoint(sel, pt) >= 0;
      ov.style.cursor = hp
        ? 'pointer'
        : h
          ? CURSORS[h]
          : pickBody(pt) || pickIcon(pt)
            ? 'move'
            : E.spaceDown || E.V.zoom > 1
              ? 'grab'
              : 'default';
      return;
    }

    if (d.mode === 'brush' && d.pts && d.r != null) {
      const lastPt = d.pts[d.pts.length - 1];
      if (
        Math.hypot(pt.x - lastPt[0], pt.y - lastPt[1]) >=
          Math.max(d.r * 0.25, (0.5 * E.U) / Math.max(1, E.V.zoom)) &&
        d.pts.length < 5000
      ) {
        d.pts.push([pt.x, pt.y]);
      }
      E.ovDirty = true;
      return;
    }

    if (d.mode === 'iconCorner' && d.icon && d.cornerIdx != null) {
      d.icon.quad[d.cornerIdx] = [pt.x, pt.y];
      E.ovDirty = true;
      return;
    }

    if (
      d.mode === 'iconEdge' &&
      d.icon &&
      d.quad0 &&
      d.startPt &&
      d.edgeI0 != null &&
      d.edgeI1 != null
    ) {
      const dx = pt.x - d.startPt.x;
      const dy = pt.y - d.startPt.y;
      d.icon.quad[d.edgeI0] = [d.quad0[d.edgeI0][0] + dx, d.quad0[d.edgeI0][1] + dy];
      d.icon.quad[d.edgeI1] = [d.quad0[d.edgeI1][0] + dx, d.quad0[d.edgeI1][1] + dy];
      E.ovDirty = true;
      return;
    }

    if (d.mode === 'iconMove' && d.icon && d.quad0 && d.startPt) {
      const dx = pt.x - d.startPt.x;
      const dy = pt.y - d.startPt.y;
      const [cx0, cy0] = quadCenter(d.quad0);
      const nextCx = clamp(cx0 + dx, 0, E.iw);
      const nextCy = clamp(cy0 + dy, 0, E.ih);
      d.icon.quad = shiftQuad(d.quad0, nextCx - cx0, nextCy - cy0);
      E.ovDirty = true;
      return;
    }

    if (d.mode === 'pt' && d.L && d.L.pts && d.i != null) {
      d.L.pts[d.i] = [pt.x, pt.y];
      updateBox(d.L);
      E.ovDirty = true;
      return;
    }

    const L = d.L;
    const min = 4 * E.U;
    if (d.mode === 'pan' && d.sx != null && d.sy != null && d.cx0 != null && d.cy0 != null) {
      const sc = scale();
      if (Math.hypot(e.clientX - d.sx, e.clientY - d.sy) > 4) d.moved = true;
      E.V.cx = d.cx0 - (e.clientX - d.sx) / sc;
      E.V.cy = d.cy0 - (e.clientY - d.sy) / sc;
      clampView();
    } else if (d.mode === 'draw' && d.sx != null && d.sy != null) {
      d.x1 = pt.x;
      d.y1 = pt.y;
      if (Math.hypot(e.clientX - d.sx, e.clientY - d.sy) > 7) d.moved = true;
    } else if (d.mode === 'move' && L && d.dx != null && d.dy != null) {
      shiftLayer(
        L,
        clamp(pt.x - d.dx, -L.w * 0.5, E.iw - L.w * 0.5) - L.x,
        clamp(pt.y - d.dy, -L.h * 0.5, E.ih - L.h * 0.5) - L.y
      );
    } else if (d.mode === 'resize' && L && d.o && d.h) {
      const o = d.o;
      const h = d.h;
      let x1 = o.x;
      let y1 = o.y;
      let x2 = o.x + o.w;
      let y2 = o.y + o.h;
      if (h.includes('w')) x1 = Math.min(pt.x, x2 - min);
      if (h.includes('e')) x2 = Math.max(pt.x, x1 + min);
      if (h.includes('n')) y1 = Math.min(pt.y, y2 - min);
      if (h.includes('s')) y2 = Math.max(pt.y, y1 + min);
      if (L.pts && d.pts0) {
        L.pts = d.pts0.map(
          (p) =>
            [x1 + ((p[0] - o.x) / o.w) * (x2 - x1), y1 + ((p[1] - o.y) / o.h) * (y2 - y1)] as [
              number,
              number,
            ]
        );
        updateBox(L);
      } else {
        L.x = x1;
        L.y = y1;
        L.w = x2 - x1;
        L.h = y2 - y1;
      }
    }
    E.ovDirty = true;
  };

  const endDrag = () => {
    const d = E.drag;
    if (!d) return;
    E.drag = null;

    if (d.mode === 'brush' && d.pts && d.r != null) {
      if (E.pend.length >= 60) {
        showToast('Ya hay muchos trazos. Aplica un efecto o borra la selección.');
        E.ovDirty = true;
        return;
      }
      const pts = d.pts;
      let closed = false;
      if (E.fill && pts.length >= 8) {
        let len = 0;
        for (let i = 1; i < pts.length; i++) {
          len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
        }
        const gap = Math.hypot(pts[0][0] - pts[pts.length - 1][0], pts[0][1] - pts[pts.length - 1][1]);
        closed = len > d.r * 6 && gap <= Math.max(d.r * 2, len * 0.15);
      }
      E.pend.push({ pts, r: d.r, closed });
      setPendCount(E.pend.length);
      E.ovDirty = true;
      return;
    }

    if (d.mode === 'pan') {
      if (ovRef.current) ovRef.current.style.cursor = E.armed ? 'crosshair' : 'default';
      if (!d.moved && !E.preview) {
        if (E.sel != null) selectLayer(null);
        if (E.selIconId != null) selectIcon(null);
      }
      return;
    }

    if (d.mode === 'draw' && d.type && d.x0 != null && d.y0 != null && d.x1 != null && d.y1 != null) {
      const T = typesRef.current[d.type];
      if (!T) return;
      let x: number;
      let y: number;
      let w: number;
      let h: number;
      if (d.moved) {
        x = Math.min(d.x0, d.x1);
        y = Math.min(d.y0, d.y1);
        w = Math.abs(d.x1 - d.x0);
        h = Math.abs(d.y1 - d.y0);
      } else {
        const z = Math.max(1, Math.min(E.V.zoom, 6));
        w = (T.size[0] * E.U) / z;
        h = (T.size[1] * E.U) / z;
        x = d.x0 - w / 2;
        y = d.y0 - h / 2;
      }
      w = Math.max(w, 4 * E.U);
      h = Math.max(h, 4 * E.U);
      const L = createNewLayer(d.type, typesRef.current, E.layers, x, y, w, h);
      E.layers.push(L);
      E.armed = null;
      setArmedUI(null);
      selectLayer(L.id);
      if (deviceMode === 'mobile') setMobileTab('insp');
    }

    saveSoon();
    E.ovDirty = true;
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 w-full bg-[#0c0e13] text-[#ece5d3] overflow-hidden">
      {/* Toolbar */}
      <div className="shrink-0 border-b border-[#2b3140] bg-[#151821]/90 px-2.5 sm:px-4 py-1.5 flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar">
        {!previewUI && (
          <>
            <button
              type="button"
              onClick={triggerImgUpload}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#f2b84b] px-3 py-1.5 text-xs sm:text-sm font-semibold text-[#231702] hover:bg-[#ffca68] min-h-[38px] whitespace-nowrap shrink-0"
            >
              <Upload className="w-4 h-4 shrink-0" />
              <span>Subir imagen</span>
            </button>

            <div className="inline-grid grid-cols-2 rounded-lg border border-[#2b3140] bg-[#0c0e13] p-0.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  E.mode = 'zone';
                  E.pend = [];
                  E.armed = null;
                  setModeUI('zone');
                  setPendCount(0);
                  setArmedUI(null);
                  E.ovDirty = true;
                }}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold min-h-[32px] whitespace-nowrap ${
                  modeUI === 'zone' ? 'bg-[#f2b84b] text-[#231702]' : 'text-[#9c978b] hover:text-[#ece5d3]'
                }`}
              >
                <MousePointer2 className="w-3.5 h-3.5" />
                <span>Zona</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  E.mode = 'select';
                  E.pend = [];
                  E.armed = null;
                  setModeUI('select');
                  setPendCount(0);
                  setArmedUI(null);
                  E.ovDirty = true;
                }}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold min-h-[32px] whitespace-nowrap ${
                  modeUI === 'select' ? 'bg-[#f2b84b] text-[#231702]' : 'text-[#9c978b] hover:text-[#ece5d3]'
                }`}
              >
                <Brush className="w-3.5 h-3.5" />
                <span>Pincel</span>
              </button>
            </div>
          </>
        )}

        <button
          type="button"
          onClick={() => {
            E.playing = !E.playing;
            setPlayingUI(E.playing);
            if (!E.playing) {
              stopAllBoltThunder();
              stopCampfireAudio();
            }
          }}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#2b3140] bg-[#1f2430] px-2.5 py-1.5 text-xs font-medium text-[#ece5d3] hover:bg-[#2a3142] min-h-[38px] whitespace-nowrap shrink-0"
        >
          {playingUI ? <Pause className="w-3.5 h-3.5 text-[#f2b84b]" /> : <Play className="w-3.5 h-3.5 text-[#f2b84b]" />}
          <span className="hidden sm:inline">{playingUI ? 'Pausar' : 'Reproducir'}</span>
        </button>

        <div className="flex items-center gap-1.5 rounded-lg border border-[#2b3140] bg-[#0c0e13]/70 px-2.5 py-1 min-h-[38px] shrink-0">
          <span className="text-[11px] text-[#9c978b] whitespace-nowrap">Velocidad</span>
          <input
            type="range"
            min={0}
            max={3}
            step={0.05}
            value={gspeedUI}
            onChange={(e) => {
              const v = Number(e.target.value);
              E.gspeed = v;
              setGspeedUI(v);
              saveSoon();
            }}
            className="w-20 accent-[#f2b84b]"
          />
          <span className="text-xs tabular-nums text-[#ece5d3] w-9 text-right">
            ×{gspeedUI.toFixed(2)}
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => zoomCenter(1 / 1.5)}
            className="h-[38px] w-[38px] inline-flex items-center justify-center rounded-lg border border-[#2b3140] bg-[#1f2430] hover:bg-[#2a3142]"
            aria-label="Alejar"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="text-xs tabular-nums w-10 text-center text-[#9c978b]">
            ×{zoomUI.toFixed(1)}
          </span>
          <button
            type="button"
            onClick={() => zoomCenter(1.5)}
            className="h-[38px] w-[38px] inline-flex items-center justify-center rounded-lg border border-[#2b3140] bg-[#1f2430] hover:bg-[#2a3142]"
            aria-label="Ampliar"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              E.V.zoom = 1;
              E.V.cx = E.iw / 2;
              E.V.cy = E.ih / 2;
              fit();
            }}
            className="min-h-[38px] rounded-lg border border-[#2b3140] bg-[#1f2430] px-2.5 text-xs font-medium hover:bg-[#2a3142] whitespace-nowrap"
          >
            Ver todo
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            E.fx = !E.fx;
            setFxUI(E.fx);
            if (!E.fx) {
              stopAllBoltThunder();
              stopCampfireAudio();
            }
          }}
          className={`min-h-[38px] inline-flex items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium whitespace-nowrap shrink-0 ${
            fxUI
              ? 'border-[#f2b84b]/60 bg-[#f2b84b]/10 text-[#ffd984]'
              : 'border-[#2b3140] bg-[#1f2430] text-[#9c978b]'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>{fxUI ? 'Efectos' : 'Original'}</span>
        </button>

        <div className="inline-flex items-center rounded-lg border border-[#2b3140] bg-[#1f2430] overflow-hidden shrink-0">
          <button
            type="button"
            onClick={() => adjustSoundVol(-0.1)}
            disabled={!soundUI || soundVolUI <= 0}
            title="Bajar volumen"
            aria-label="Bajar volumen"
            className="h-[38px] w-8 inline-flex items-center justify-center text-[#ece5d3] hover:bg-[#2a3142] disabled:opacity-40 border-r border-[#2b3140]"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => {
              E.sound = !E.sound;
              setSoundUI(E.sound);
              setBoltThunderVolume(E.sound ? E.soundVol : 0);
              if (!E.sound) {
                stopAllBoltThunder();
                stopCampfireAudio();
              } else {
                void unlockBoltAudio();
                void unlockCampfireAudio();
              }
            }}
            title={soundUI ? 'Silenciar sonido de efectos' : 'Activar sonido de efectos'}
            aria-label={soundUI ? 'Silenciar sonido de efectos' : 'Activar sonido de efectos'}
            className={`h-[38px] inline-flex items-center gap-1.5 px-2.5 text-xs font-medium whitespace-nowrap ${
              soundUI
                ? 'bg-[#f2b84b]/10 text-[#ffd984]'
                : 'text-[#9c978b]'
            }`}
          >
            {soundUI ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span className="font-mono tabular-nums text-[11px]">
              {soundUI ? `${Math.round(soundVolUI * 100)}%` : 'Silencio'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => adjustSoundVol(0.1)}
            disabled={soundUI && soundVolUI >= 1}
            title="Subir volumen"
            aria-label="Subir volumen"
            className="h-[38px] w-8 inline-flex items-center justify-center text-[#ece5d3] hover:bg-[#2a3142] disabled:opacity-40 border-l border-[#2b3140]"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            const next = !E.preview;
            E.preview = next;
            setPreviewUI(next);
            if (next) {
              E.armed = null;
              setArmedUI(null);
            }
            E.ovDirty = true;
            requestAnimationFrame(() => fit());
          }}
          className={`min-h-[38px] inline-flex items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium whitespace-nowrap shrink-0 ${
            previewUI
              ? 'border-[#f2b84b] bg-[#f2b84b] text-[#231702] font-semibold'
              : 'border-[#2b3140] bg-[#1f2430] text-[#ece5d3] hover:bg-[#2a3142]'
          }`}
        >
          <span>{previewUI ? 'Editar' : 'Vista previa'}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            const el = stageRef.current;
            if (!el) return;
            try {
              if (document.fullscreenElement) document.exitFullscreen();
              else el.requestFullscreen?.().catch(() => showToast('No se pudo activar pantalla completa.'));
            } catch {
              showToast('No se pudo activar pantalla completa.');
            }
          }}
          className="h-[38px] w-[38px] inline-flex items-center justify-center rounded-lg border border-[#2b3140] bg-[#1f2430] hover:bg-[#2a3142] shrink-0"
          title="Pantalla completa"
          aria-label="Pantalla completa"
        >
          <Maximize2 className="w-4 h-4" />
        </button>
      </div>

      {/* Freehand Brush Bar */}
      {!previewUI && modeUI === 'select' && (
        <div className="shrink-0 border-b border-[#f2b84b]/40 bg-[#151821] px-3 py-2 flex flex-wrap items-center gap-2.5 text-xs">
          <label className="flex items-center gap-2">
            <span className="text-[#9c978b]">Pincel</span>
            <input
              type="range"
              min={2}
              max={150}
              step={1}
              value={brushUI}
              onChange={(e) => {
                const v = Number(e.target.value);
                E.brush = v;
                setBrushUI(v);
                E.ovDirty = true;
              }}
              className="w-28 sm:w-36 accent-[#f2b84b]"
            />
            <span className="tabular-nums w-8">{brushUI}</span>
          </label>

          <label className="flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={fillUI}
              onChange={(e) => {
                E.fill = e.target.checked;
                setFillUI(e.target.checked);
              }}
              className="h-4 w-4 accent-[#f2b84b]"
            />
            <span>Rellenar si cierro la línea</span>
          </label>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={!pendCount}
              onClick={() => {
                E.pend.pop();
                setPendCount(E.pend.length);
                E.ovDirty = true;
              }}
              className="min-h-[34px] inline-flex items-center gap-1 rounded-lg border border-[#2b3140] bg-[#1f2430] px-2.5 text-xs disabled:opacity-40"
            >
              <Undo2 className="w-3.5 h-3.5" />
              <span>Deshacer</span>
            </button>
            <button
              type="button"
              disabled={!pendCount}
              onClick={() => {
                E.pend = [];
                setPendCount(0);
                E.ovDirty = true;
              }}
              className="min-h-[34px] inline-flex items-center gap-1 rounded-lg border border-[#ee5a4f]/40 bg-[#8d2b2b]/30 px-2.5 text-xs text-[#ffb3ad] disabled:opacity-40"
            >
              Borrar ({pendCount})
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area: PC 3-column vs Mobile Sticky Canvas + Bottom Tabs */}
      {deviceMode === 'pc' ? (
        <div className="flex-1 min-h-0 flex gap-3 p-3 overflow-hidden">
          {!previewUI && (
            <aside className="w-[276px] shrink-0 overflow-y-auto space-y-3 pr-1">
              <div className="grid grid-cols-2 gap-1 rounded-xl border border-[#2b3140] bg-[#151821] p-1">
                <button
                  type="button"
                  onClick={() => setLeftTab('fx')}
                  className={`min-h-[36px] inline-flex items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition ${
                    leftTab === 'fx'
                      ? 'bg-[#f2b84b] text-[#231702]'
                      : 'text-[#9c978b] hover:text-[#ece5d3]'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Efectos</span>
                </button>
                <button
                  type="button"
                  onClick={() => setLeftTab('icons')}
                  className={`min-h-[36px] inline-flex items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition ${
                    leftTab === 'icons'
                      ? 'bg-[#f2b84b] text-[#231702]'
                      : 'text-[#9c978b] hover:text-[#ece5d3]'
                  }`}
                >
                  <ImagePlus className="w-3.5 h-3.5" />
                  <span>Iconos ({E.icons.length})</span>
                </button>
              </div>
              {leftTab === 'icons' ? (
                renderIconsPanel()
              ) : (
                <>
                  {renderTemplatesPanel()}
                  {renderCustomPanel()}
                  {renderLayersPanel()}
                </>
              )}
              {renderExportPanel()}
            </aside>
          )}

          {/* Stage column */}
          <section className="flex-1 min-w-0 flex flex-col gap-2 min-h-0">
            {!previewUI && bannerState && (
              <div className="shrink-0 rounded-xl border border-[#2b3140] border-l-4 border-l-[#f2b84b] bg-[#151821] px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                {bannerState.kind === 'sample' ? (
                  <>
                    <span>
                      Mapa de ejemplo con efectos ya colocados. Sube tu propio mapa para empezar.
                    </span>
                    <button
                      type="button"
                      onClick={triggerImgUpload}
                      className="rounded-lg bg-[#f2b84b] px-3 py-1.5 text-xs font-semibold text-[#231702] hover:bg-[#ffca68]"
                    >
                      Subir mi mapa
                    </button>
                  </>
                ) : (
                  <>
                    <span>
                      Cambiar la imagen borrará las {bannerState.count} zonas actuales del mapa anterior.
                    </span>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          const pending = bannerState.pending;
                          applyLoadedImage(pending, true);
                        }}
                        className="rounded-lg bg-[#f2b84b] px-3 py-1.5 text-xs font-semibold text-[#231702]"
                      >
                        Cambiar y borrar zonas
                      </button>
                      <button
                        type="button"
                        onClick={() => setBannerState(E.sample ? { kind: 'sample' } : null)}
                        className="rounded-lg border border-[#2b3140] bg-[#1f2430] px-3 py-1.5 text-xs"
                      >
                        Cancelar
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}

            <div
              ref={stageRef}
              onDragOver={(ev) => {
                ev.preventDefault();
                setStageDrag(true);
              }}
              onDragLeave={() => setStageDrag(false)}
              onDrop={(ev) => {
                ev.preventDefault();
                setStageDrag(false);
                const f = ev.dataTransfer.files?.[0];
                if (f) loadImageFile(f);
              }}
              className={`relative flex-1 min-h-0 rounded-xl border bg-[#07080a] overflow-hidden ${
                stageDrag ? 'border-2 border-dashed border-[#f2b84b]' : 'border-[#2b3140]'
              }`}
            >
              <canvas ref={cvRef} className="absolute inset-0 w-full h-full block" />
              <canvas
                ref={ovRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={(ev) => {
                  E.ptrs.delete(ev.pointerId);
                  if (E.ptrs.size < 2) E.pinch = null;
                  endDrag();
                }}
                onPointerCancel={(ev) => {
                  E.ptrs.delete(ev.pointerId);
                  if (E.ptrs.size < 2) E.pinch = null;
                  E.drag = null;
                  E.ovDirty = true;
                }}
                onPointerLeave={() => {
                  E.hover = null;
                  E.ovDirty = true;
                }}
                onWheel={(ev) => {
                  ev.preventDefault();
                  zoomAt(
                    ev.clientX,
                    ev.clientY,
                    E.V.zoom * Math.exp(-ev.deltaY * (ev.ctrlKey ? 0.01 : 0.0008))
                  );
                }}
                className="absolute inset-0 w-full h-full block touch-none"
              />
            </div>

            <p className="shrink-0 text-xs text-[#9c978b] px-1">{statusText}</p>
          </section>

          {!previewUI && (
            <aside className="w-[296px] shrink-0 overflow-y-auto pl-0.5">
              {renderInspectorPanel()}
            </aside>
          )}
        </div>
      ) : (
        /* Mobile Mode: Sticky Map at Top + Scrollable Tabbed Panels Below */
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
          <div className="shrink-0 p-2 pb-1.5 bg-[#0c0e13]">
            {!previewUI && bannerState && (
              <div className="mb-1.5 rounded-lg border border-[#2b3140] border-l-4 border-l-[#f2b84b] bg-[#151821] px-2.5 py-1.5 flex items-center justify-between gap-2 text-xs">
                {bannerState.kind === 'sample' ? (
                  <>
                    <span className="truncate">Mapa de ejemplo. Sube el tuyo:</span>
                    <button
                      type="button"
                      onClick={triggerImgUpload}
                      className="rounded-md bg-[#f2b84b] px-2.5 py-1 text-xs font-semibold text-[#231702] shrink-0"
                    >
                      Subir mapa
                    </button>
                  </>
                ) : (
                  <>
                    <span className="truncate">¿Borrar {bannerState.count} zonas?</span>
                    <div className="flex gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => applyLoadedImage(bannerState.pending, true)}
                        className="rounded-md bg-[#f2b84b] px-2 py-1 text-xs font-semibold text-[#231702]"
                      >
                        Sí
                      </button>
                      <button
                        type="button"
                        onClick={() => setBannerState(E.sample ? { kind: 'sample' } : null)}
                        className="rounded-md border border-[#2b3140] bg-[#1f2430] px-2 py-1 text-xs"
                      >
                        No
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}

            <div
              ref={stageRef}
              className="relative w-full rounded-xl border border-[#2b3140] bg-[#07080a] overflow-hidden"
            >
              <canvas ref={cvRef} className="absolute inset-0 w-full h-full block" />
              <canvas
                ref={ovRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={(ev) => {
                  E.ptrs.delete(ev.pointerId);
                  if (E.ptrs.size < 2) E.pinch = null;
                  endDrag();
                }}
                onPointerCancel={(ev) => {
                  E.ptrs.delete(ev.pointerId);
                  if (E.ptrs.size < 2) E.pinch = null;
                  E.drag = null;
                  E.ovDirty = true;
                }}
                className="absolute inset-0 w-full h-full block touch-none"
              />
            </div>

            <p className="mt-1 text-[11px] text-[#9c978b] truncate px-0.5">{statusText}</p>
          </div>

          {!previewUI && (
            <>
              <div className="flex-1 min-h-0 overflow-y-auto px-2.5 py-2 space-y-3">
                {mobileTab === 'tpls' && renderTemplatesPanel()}
                {mobileTab === 'icons' && renderIconsPanel()}
                {mobileTab === 'insp' && renderInspectorPanel()}
                {mobileTab === 'layers' && renderLayersPanel()}
                {mobileTab === 'custom' && renderCustomPanel()}
                {mobileTab === 'export' && renderExportPanel()}
              </div>

              <nav
                className="shrink-0 border-t border-[#2b3140] bg-[#151821] grid grid-cols-6 px-1 py-1 pb-safe"
                aria-label="Pestañas del animador"
              >
                <button
                  type="button"
                  onClick={() => setMobileTab('tpls')}
                  className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-lg text-[10.5px] font-medium ${
                    mobileTab === 'tpls' ? 'text-[#f2b84b] bg-[#f2b84b]/10' : 'text-[#9c978b]'
                  }`}
                >
                  <Plus className="w-4 h-4" />
                  <span>Efectos</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMobileTab('icons')}
                  className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-lg text-[10.5px] font-medium ${
                    mobileTab === 'icons' ? 'text-[#f2b84b] bg-[#f2b84b]/10' : 'text-[#9c978b]'
                  }`}
                >
                  <ImagePlus className="w-4 h-4" />
                  <span>Iconos</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMobileTab('insp')}
                  className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-lg text-[10.5px] font-medium ${
                    mobileTab === 'insp' ? 'text-[#f2b84b] bg-[#f2b84b]/10' : 'text-[#9c978b]'
                  }`}
                >
                  <SlidersHorizontal className="w-4 h-4" />
                  <span>Ajustes</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMobileTab('layers')}
                  className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-lg text-[10.5px] font-medium ${
                    mobileTab === 'layers' ? 'text-[#f2b84b] bg-[#f2b84b]/10' : 'text-[#9c978b]'
                  }`}
                >
                  <Layers className="w-4 h-4" />
                  <span>Capas</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMobileTab('custom')}
                  className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-lg text-[10.5px] font-medium ${
                    mobileTab === 'custom' ? 'text-[#f2b84b] bg-[#f2b84b]/10' : 'text-[#9c978b]'
                  }`}
                >
                  <Wand2 className="w-4 h-4" />
                  <span>Propios</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMobileTab('export')}
                  className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-lg text-[10.5px] font-medium ${
                    mobileTab === 'export' ? 'text-[#f2b84b] bg-[#f2b84b]/10' : 'text-[#9c978b]'
                  }`}
                >
                  <Film className="w-4 h-4" />
                  <span>Exportar</span>
                </button>
              </nav>
            </>
          )}
        </div>
      )}

      {/* Hidden inputs */}
      <input
        ref={fileImgRef}
        type="file"
        accept="image/*"
        tabIndex={-1}
        aria-hidden="true"
        className="fixed -left-[9999px] top-0 h-px w-px opacity-0 pointer-events-none"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) loadImageFile(f);
          e.target.value = '';
        }}
      />
      <input
        ref={fileIconRef}
        type="file"
        accept="image/*"
        multiple
        tabIndex={-1}
        aria-hidden="true"
        className="fixed -left-[9999px] top-0 h-px w-px opacity-0 pointer-events-none"
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            void addIconFiles(e.target.files);
          }
          e.target.value = '';
        }}
      />
      <input
        ref={fileProjRef}
        type="file"
        accept=".json,application/json"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = '';
          if (f) loadJsonProjectFile(f);
        }}
      />
      <input
        ref={fileFxRef}
        type="file"
        accept=".json,application/json"
        multiple
        className="hidden"
        onChange={async (e) => {
          const files = Array.from(e.target.files || []);
          e.target.value = '';
          let ok = 0;
          const msgs: string[] = [];
          for (const f of files.slice(0, 10)) {
            try {
              const data = JSON.parse(await f.text());
              const list = Array.isArray(data)
                ? data
                : Array.isArray(data?.efectos)
                  ? data.efectos
                  : [data];
              for (const d of list) {
                const res = sanitizeCustomDef(d);
                if (res.err.length) msgs.push(`${f.name}: ${res.err.join(' ')}`);
                if (res.def) {
                  await registerCustomDef(res.def, true);
                  ok++;
                }
              }
            } catch {
              msgs.push(`${f.name}: no es un JSON válido.`);
            }
          }
          setCuEditorOpen(true);
          if (ok > 0) {
            setCuStatus({
              text: `${ok} ${ok === 1 ? 'efecto importado' : 'efectos importados'}. Ya aparece entre las plantillas.`,
              kind: 'good',
            });
            showToast(`${ok} ${ok === 1 ? 'efecto añadido' : 'efectos añadidos'}.`);
          } else {
            setCuStatus({ text: msgs.join('\n') || 'JSON no válido.', kind: 'bad' });
          }
        }}
      />

      {cropModalIcon && (
        <IconFreehandCropModal
          isOpen={true}
          iconName={cropModalIcon.name}
          imgDataUrl={cropModalIcon.imgDataUrl}
          origDataUrl={cropModalIcon.origDataUrl}
          onClose={() => setCropModalIconId(null)}
          onApply={(newDataUrl, trimmedBounds) => {
            cropModalIcon.imgDataUrl = newDataUrl;
            cropModalIcon.img = null;
            cropModalIcon.loadedUrl = '';
            cropModalIcon.loading = false;
            if (trimmedBounds) {
              const u0 = cropModalIcon.flipX ? 1 - trimmedBounds.uMax : trimmedBounds.uMin;
              const u1 = cropModalIcon.flipX ? 1 - trimmedBounds.uMin : trimmedBounds.uMax;
              const v0 = cropModalIcon.flipY ? 1 - trimmedBounds.vMax : trimmedBounds.vMin;
              const v1 = cropModalIcon.flipY ? 1 - trimmedBounds.vMin : trimmedBounds.vMax;
              cropModalIcon.quad = cropQuadSubRegion(cropModalIcon.quad, u0, v0, u1, v1);
            }
            setCropModalIconId(null);
            E.ovDirty = true;
            bump();
            saveSoon();
            showToast('Recorte aplicado al icono.');
          }}
        />
      )}

      {/* Toast */}
      {toastMsg && (
        <div className="fixed bottom-16 left-1/2 -translate-x-1/2 z-50 rounded-xl border border-[#444a5a] bg-[#262a34] px-4 py-2 text-xs sm:text-sm font-medium text-[#ece5d3] shadow-xl max-w-[90vw] text-center">
          {toastMsg}
        </div>
      )}
    </div>
  );
}
