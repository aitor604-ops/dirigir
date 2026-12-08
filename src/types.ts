export type DeviceMode = 'pc' | 'mobile';
export type ActiveApp = 'niebla' | 'animador' | 'looper' | 'cuaderno';
export type ToolType = 'reveal' | 'cover' | 'pan' | 'traps' | 'icons' | 'effects' | 'torch';
export type EffectScreenTarget = 'both' | 'master' | 'tv';
export type AudioCategory = 'music' | 'ambient' | 'sfx';
export type TrapState = 'armed' | 'disarmed' | 'sprung';
export type TrapTier = 'setback' | 'dangerous' | 'deadly';
export type PartyLevel = '1-4' | '5-10' | '11-16' | '17-20';
export type MapKind = 'img' | 'video' | 'gif';

export interface GridConfig {
  on: boolean;
  size: number;
  ox: number;
  oy: number;
  snap: boolean;
  color: string;
  lw: number;
  alpha: number;
  halo: boolean;
}

export interface TrapRecord {
  id: string;
  x: number;
  y: number;
  name: string;
  preset: string;
  state: TrapState;
  tier: TrapTier;
  lvl: PartyLevel;
  trigger: string;
  effect: string;
  dmgT: string;
  dmg: string;
  detectCD: number;
  detect: string;
  avoidCD: number;
  avoid: string;
  tell: string;
  notes: string;
  scale?: number;
  rot?: number;
}

export interface TokenRecord {
  id: string;
  iconId: string;
  x: number;
  y: number;
  size: number;
  label: string;
  hidden: boolean;
  rot?: number;
  top?: boolean;
  mv?: boolean;
}

export interface TileInfo {
  c: number;
  r: number;
  cols: number;
  rows: number;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface CropRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface MapEffectRecord extends AnimatorLayerSerialized {
  id: string;
  screen?: EffectScreenTarget;
  audioId?: string;
  audioEnabled?: boolean;
  rtClock?: number;
}

export interface MapRecord {
  id: string;
  name: string;
  blob: Blob;
  fog: Blob | null;
  rot?: number;
  kind?: MapKind;
  crop?: CropRect | null;
  mask?: Blob | null;
  pp?: boolean;
  mediaSpeed?: number;
  grid?: GridConfig;
  traps?: TrapRecord[];
  tokens?: TokenRecord[];
  effects?: MapEffectRecord[];
  setId?: string;
  setName?: string;
  cropSetId?: string;
  layer?: number;
  tile?: TileInfo;
  updated: number;
}

export interface IconRecord {
  id: string;
  name: string;
  cat: string;
  blob: Blob;
  added: number;
}

export interface AudioRecord {
  id: string;
  name: string;
  cat: AudioCategory;
  blob: Blob;
  loop: boolean;
  volume: number;
  added: number;
}

export interface LoopFrameSaved {
  name: string;
  dur: number;
  fade?: number;
  isVideo: boolean;
  blob: Blob;
}

export interface LoopSettings {
  sec: number;
  tr: 'fade' | 'cut';
  fm: number;
  w: number;
  fit: 'cover' | 'contain';
  rp: number;
  vf: number;
  pp: boolean;
  ez: boolean;
}

export interface LoopProjectRecord {
  id: string;
  name: string;
  frames: LoopFrameSaved[];
  settings: LoopSettings;
  updated: number;
}

export interface AnimatorStroke {
  pts: Array<[number, number]>;
  r: number;
  closed: boolean;
}

export interface AnimatorPathData {
  w0: number;
  h0: number;
  strokes: AnimatorStroke[];
}

export interface AnimatorLayerParams {
  speed: number;
  intensity: number;
  size: number;
  density: number;
  direction: number;
  flicker: number;
  reverse: boolean;
  strength: number;
  halo: number;
  glowAmt: number;
  wind: number;
}

export interface AnimatorLayerSerialized {
  type: string;
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
  shape: 'ellipse' | 'rect';
  color: string;
  blend: 'lighter' | 'screen' | 'source-over';
  soft: number;
  p: AnimatorLayerParams;
  visible: boolean;
  seed: number;
  path?: AnimatorPathData;
  pts?: Array<[number, number]>;
  smooth?: boolean;
}

export interface CustomEmitterDef {
  tipo: 'punto' | 'disco' | 'anillo' | 'linea' | 'destello';
  cantidad: number;
  vida: [number, number];
  origen: 'zona' | 'arriba' | 'abajo' | 'izquierda' | 'derecha' | 'centro' | 'borde';
  adj: boolean;
  dir: number;
  disp: number;
  vel: [number, number];
  grav: number;
  osc: [number, number];
  tam: [number, number];
  op: number[];
  col: string | null;
  col2: string | null;
  parp: number;
  grosor: number;
  env: boolean;
  vari: number;
  brillo: number;
}

export interface CustomEffectDef {
  formato: 'animador-efecto-v1';
  id: string;
  nombre: string;
  descripcion: string;
  color: string;
  mezcla: 'lighter' | 'screen' | 'source-over';
  suavidad: number;
  forma: 'ellipse' | 'rect';
  tamano_zona: [number, number];
  direccion_defecto: number;
  emisores: CustomEmitterDef[];
}

export type QuadPoints = [
  [number, number],
  [number, number],
  [number, number],
  [number, number],
];

export interface AnimatorIconSerialized {
  id: string;
  name: string;
  imgDataUrl: string;
  origDataUrl?: string;
  quad: QuadPoints;
  opacity: number;
  flipX?: boolean;
  flipY?: boolean;
  visible: boolean;
}

export interface AnimatorProjectRecord {
  id: string;
  name: string;
  gspeed: number;
  imgBlob: Blob;
  layers: AnimatorLayerSerialized[];
  icons?: AnimatorIconSerialized[];
  efectos?: CustomEffectDef[];
  updated: number;
}

export interface NieblaConfig {
  brush: number;
  soft: number;
  tool: ToolType;
  ptr: boolean;
  tv?: { w: number; h: number };
  ttier?: TrapTier;
  tlvl?: PartyLevel;
}

export interface ImportSummary {
  newMaps: number;
  updatedMaps: number;
  newIcons: number;
  newLoops: number;
  updatedLoops: number;
  newAnimators: number;
  updatedAnimators: number;
  newCustomFx: number;
  newAudios: number;
  skipped: number;
}
