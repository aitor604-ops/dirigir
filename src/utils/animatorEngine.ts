import type {
  AnimatorLayerParams,
  AnimatorLayerSerialized,
  AnimatorPathData,
  CustomEffectDef,
  CustomEmitterDef,
} from '../types';

export const TAU = Math.PI * 2;
export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
export const mod = (a: number, n: number) => ((a % n) + n) % n;
const num = (v: unknown, d: number, a: number, b: number) => {
  const n = Number(v);
  return Number.isFinite(n) ? clamp(n, a, b) : d;
};

/* ---------- Color & Glow Sprites ---------- */
export function hexRgb(h: string): [number, number, number] {
  let clean = h.replace('#', '');
  if (clean.length === 3) clean = clean.split('').map((x) => x + x).join('');
  const n = parseInt(clean, 16) || 0;
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function rgbHex(r: number, g: number, b: number): string {
  return (
    '#' +
    [r, g, b]
      .map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0'))
      .join('')
  );
}

export function mixHex(a: string, b: string, t: number): string {
  const A = hexRgb(a);
  const B = hexRgb(b);
  return rgbHex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t);
}

const spriteCache = new Map<string, HTMLCanvasElement>();
export function getGlowSprite(hex: string): HTMLCanvasElement {
  let s = spriteCache.get(hex);
  if (s) return s;
  if (spriteCache.size > 160) spriteCache.clear();
  s = document.createElement('canvas');
  s.width = s.height = 64;
  const c = s.getContext('2d')!;
  const [r, g, b] = hexRgb(hex);
  const gr = c.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, `rgba(${r},${g},${b},1)`);
  gr.addColorStop(0.35, `rgba(${r},${g},${b},.5)`);
  gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
  c.fillStyle = gr;
  c.fillRect(0, 0, 64, 64);
  spriteCache.set(hex, s);
  return s;
}

export function mulberry(a: number) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeRnd(seed: number): Float32Array {
  const r = mulberry(seed);
  const a = new Float32Array(500 * 8);
  for (let i = 0; i < a.length; i++) a[i] = r();
  return a;
}

/* ---------- Templates & Sliders ---------- */
export const BASE_PARAMS: AnimatorLayerParams = {
  speed: 1,
  intensity: 1,
  size: 1,
  density: 1,
  direction: 315,
  flicker: 0.5,
  reverse: false,
  strength: 1,
  halo: 0,
  glowAmt: 1,
  wind: 0,
};

export interface EffectTypeDef {
  name: string;
  hint: string;
  size: [number, number];
  color: string;
  blend: 'lighter' | 'screen' | 'source-over';
  soft: number;
  shape: 'ellipse' | 'rect';
  p: Partial<AnimatorLayerParams>;
  ui: Array<keyof AnimatorLayerParams>;
  pv: [number, number];
  pvd?: number;
  custom?: boolean;
  lab?: Partial<Record<keyof AnimatorLayerParams, string>>;
}

export const BUILTIN_TYPES: Record<string, EffectTypeDef> = {
  bubbles: {
    name: 'Burbujeo',
    hint: 'Burbujas que suben y estallan, para calderos',
    size: [60, 40],
    color: '#8dffb0',
    blend: 'lighter',
    soft: 0.35,
    shape: 'ellipse',
    p: {},
    ui: ['size', 'density'],
    pv: [54, 38],
    lab: { size: 'Tamaño de las burbujas', density: 'Cantidad de burbujas' },
  },
  drip: {
    name: 'Goteo',
    hint: 'Gotas que cuelgan, caen y salpican',
    size: [40, 90],
    color: '#9bd8ff',
    blend: 'screen',
    soft: 0.3,
    shape: 'rect',
    p: {},
    ui: ['size', 'density'],
    pv: [30, 56],
    lab: { size: 'Tamaño de las gotas', density: 'Cantidad de goteras' },
  },
  wind: {
    name: 'Viento',
    hint: 'Ráfagas que cruzan la zona',
    size: [160, 90],
    color: '#d9e8f5',
    blend: 'screen',
    soft: 0.5,
    shape: 'ellipse',
    p: { direction: 0 },
    ui: ['direction', 'size', 'density'],
    pv: [84, 48],
    lab: {
      direction: 'Dirección del viento',
      size: 'Longitud de las ráfagas',
      density: 'Cantidad de ráfagas',
    },
  },
  runes: {
    name: 'Runas arcanas',
    hint: 'Símbolos mágicos que flotan y brillan',
    size: [90, 90],
    color: '#b58cff',
    blend: 'lighter',
    soft: 0.4,
    shape: 'ellipse',
    p: {},
    ui: ['size', 'density', 'flicker'],
    pv: [56, 52],
    lab: {
      size: 'Tamaño de las runas',
      density: 'Cantidad de runas',
      flicker: 'Pulso de brillo',
    },
  },
  river: {
    name: 'Agua que fluye',
    hint: 'Corriente que avanza hacia donde indiques',
    size: [160, 70],
    color: '#5fb6d6',
    blend: 'source-over',
    soft: 0.3,
    shape: 'ellipse',
    p: { direction: 0, strength: 1.2 },
    ui: ['direction', 'size', 'strength', 'density'],
    pv: [84, 48],
    lab: {
      direction: 'Dirección de la corriente',
      size: 'Tamaño de las ondas',
      strength: 'Fuerza del oleaje',
      density: 'Reflejos',
    },
  },
  smoke: {
    name: 'Humo',
    hint: 'Columna que sube y se disipa',
    size: [50, 90],
    color: '#9a9da6',
    blend: 'source-over',
    soft: 0.5,
    shape: 'ellipse',
    p: { intensity: 1 },
    ui: ['size', 'density', 'wind'],
    pv: [34, 54],
    lab: {
      size: 'Tamaño de las nubes',
      density: 'Cantidad de humo',
      wind: 'Viento',
    },
  },
  flame: {
    name: 'Llama',
    hint: 'Fuego que titila e ilumina a su alrededor',
    size: [24, 34],
    color: '#ff8a2a',
    blend: 'lighter',
    soft: 0.45,
    shape: 'ellipse',
    p: { halo: 3, glowAmt: 1 },
    ui: ['size', 'density', 'flicker', 'halo', 'glowAmt'],
    pv: [34, 40],
    lab: {
      size: 'Tamaño de la llama',
      density: 'Cantidad de llamas',
      flicker: 'Agitación del fuego',
    },
  },
  campfire: {
    name: 'Hoguera',
    hint: 'Leños cruzados con brasas, llamas vivas, chispas y luz cálida',
    size: [72, 72],
    color: '#ff731d',
    blend: 'source-over',
    soft: 0.25,
    shape: 'ellipse',
    p: { size: 1, density: 1.1, flicker: 0.6, wind: 0, halo: 2.5, glowAmt: 1.05 },
    ui: ['size', 'density', 'flicker', 'wind', 'halo', 'glowAmt'],
    pv: [58, 54],
    lab: {
      size: 'Tamaño del fuego',
      density: 'Chispas y llamas',
      flicker: 'Agitación del fuego',
      wind: 'Viento en humo y chispas',
    },
  },
  water: {
    name: 'Agua',
    hint: 'Ondula el mapa como un reflejo',
    size: [120, 90],
    color: '#5fb6d6',
    blend: 'source-over',
    soft: 0.35,
    shape: 'ellipse',
    p: {},
    ui: ['size', 'strength', 'density'],
    pv: [66, 44],
    lab: {
      size: 'Tamaño de las olas',
      strength: 'Distorsión del agua',
      density: 'Destellos de luz',
    },
  },
  glow: {
    name: 'Luz pulsante',
    hint: 'Resplandor que respira',
    size: [36, 36],
    color: '#ffb347',
    blend: 'lighter',
    soft: 0.5,
    shape: 'ellipse',
    p: { flicker: 0.45 },
    ui: ['size', 'flicker'],
    pv: [44, 40],
  },
  dust: {
    name: 'Polvo',
    hint: 'Motas flotando en el aire',
    size: [150, 110],
    color: '#ffe9c2',
    blend: 'lighter',
    soft: 0.5,
    shape: 'rect',
    p: { density: 1, direction: 315 },
    ui: ['size', 'density', 'direction'],
    pv: [60, 40],
    pvd: 4,
  },
  embers: {
    name: 'Brasas',
    hint: 'Chispas que suben',
    size: [44, 64],
    color: '#ff7a1f',
    blend: 'lighter',
    soft: 0.45,
    shape: 'ellipse',
    p: {},
    ui: ['size', 'density'],
    pv: [40, 40],
    pvd: 3,
  },
  mist: {
    name: 'Niebla',
    hint: 'Bruma lenta que se arrastra',
    size: [150, 100],
    color: '#9db4cc',
    blend: 'screen',
    soft: 0.6,
    shape: 'rect',
    p: { intensity: 0.8, direction: 0 },
    ui: ['size', 'density', 'direction'],
    pv: [60, 40],
  },
  sparkle: {
    name: 'Destellos',
    hint: 'Brillos que aparecen y se apagan',
    size: [64, 64],
    color: '#fff1c1',
    blend: 'lighter',
    soft: 0.4,
    shape: 'ellipse',
    p: {},
    ui: ['size', 'density'],
    pv: [52, 40],
    pvd: 3,
  },
  swirl: {
    name: 'Remolino',
    hint: 'Partículas girando, para portales',
    size: [64, 64],
    color: '#c77dff',
    blend: 'lighter',
    soft: 0.35,
    shape: 'ellipse',
    p: {},
    ui: ['size', 'density', 'reverse'],
    pv: [40, 40],
  },
  lava: {
    name: 'Lava viva',
    hint: 'Distorsiona el magma con hervor y burbujas',
    size: [140, 90],
    color: '#ff5514',
    blend: 'source-over',
    soft: 0.3,
    shape: 'ellipse',
    p: { direction: 0, strength: 1.35, flicker: 0.6 },
    ui: ['direction', 'size', 'strength', 'density', 'flicker'],
    pv: [72, 48],
    lab: {
      direction: 'Dirección del magma',
      size: 'Tamaño de las ondas',
      strength: 'Distorsión viscosa',
      density: 'Burbujas incandescentes',
      flicker: 'Pulso de calor',
    },
  },
  ice: {
    name: 'Hielo brillante',
    hint: 'Reflejos cristalinos y destellos helados',
    size: [120, 84],
    color: '#9eeeff',
    blend: 'lighter',
    soft: 0.35,
    shape: 'ellipse',
    p: { direction: 35, flicker: 0.55, intensity: 1.0 },
    ui: ['size', 'density', 'flicker', 'direction'],
    pv: [68, 46],
    lab: {
      size: 'Tamaño de los cristales',
      density: 'Cantidad de destellos',
      flicker: 'Ritmo del brillo',
      direction: 'Ángulo del reflejo',
    },
  },
  acid: {
    name: 'Ácido / Veneno',
    hint: 'Charco corrosivo que hierve y burbujea',
    size: [120, 84],
    color: '#6dff3b',
    blend: 'source-over',
    soft: 0.32,
    shape: 'ellipse',
    p: { strength: 1.15, density: 1.1 },
    ui: ['size', 'strength', 'density'],
    pv: [68, 46],
    lab: {
      size: 'Tamaño de ondas y burbujas',
      strength: 'Distorsión del líquido',
      density: 'Burbujas corrosivas',
    },
  },
  rain: {
    name: 'Lluvia',
    hint: 'Gotas inclinadas con salpicaduras al caer',
    size: [180, 120],
    color: '#a6d8ff',
    blend: 'screen',
    soft: 0.4,
    shape: 'rect',
    p: { direction: 105, density: 1.2, intensity: 0.9 },
    ui: ['direction', 'size', 'density'],
    pv: [74, 48],
    lab: {
      direction: 'Inclinación de la lluvia',
      size: 'Largo de las gotas',
      density: 'Intensidad del aguacero',
    },
  },
  snow: {
    name: 'Nieve',
    hint: 'Copos suaves flotando con el viento',
    size: [170, 120],
    color: '#eef7ff',
    blend: 'lighter',
    soft: 0.5,
    shape: 'rect',
    p: { direction: 90, wind: 0.25, density: 1.1 },
    ui: ['size', 'density', 'wind', 'direction'],
    pv: [72, 48],
    lab: {
      size: 'Tamaño de los copos',
      density: 'Cantidad de nieve',
      wind: 'Viento lateral',
      direction: 'Dirección de caída',
    },
  },
  lightning: {
    name: 'Rayos arcanos',
    hint: 'Arcos eléctricos y descargas repentinas',
    size: [110, 90],
    color: '#7ce8ff',
    blend: 'lighter',
    soft: 0.35,
    shape: 'ellipse',
    p: { flicker: 0.65, density: 1.0 },
    ui: ['size', 'density', 'flicker'],
    pv: [68, 48],
    lab: {
      size: 'Grosor de los rayos',
      density: 'Cantidad de descargas',
      flicker: 'Frecuencia de chispas',
    },
  },
  shadows: {
    name: 'Sombras vivas',
    hint: 'Niebla oscura y zarcillos que reptan',
    size: [130, 95],
    color: '#1f1038',
    blend: 'source-over',
    soft: 0.55,
    shape: 'ellipse',
    p: { density: 1.1, intensity: 1.0, flicker: 0.5 },
    ui: ['size', 'density', 'flicker'],
    pv: [68, 46],
    lab: {
      size: 'Tamaño de los zarcillos',
      density: 'Densidad de sombra',
      flicker: 'Pulso oscuro',
    },
  },
  bolt: {
    name: 'Relámpago',
    hint: 'Rayo fino en zigzag que se ramifica e ilumina la zona al caer',
    size: [140, 140],
    color: '#7ee8ff',
    blend: 'lighter',
    soft: 0.35,
    shape: 'ellipse',
    p: {
      size: 0.75,
      density: 1.3,
      strength: 1.25,
      flicker: 0.55,
      direction: 105,
      halo: 2.2,
      glowAmt: 1.0,
    },
    ui: ['size', 'density', 'strength', 'direction', 'flicker', 'halo', 'glowAmt'],
    pv: [72, 52],
    lab: {
      size: 'Grosor del rayo',
      density: 'Ramificaciones',
      strength: 'Giros del zigzag',
      direction: 'Dirección del rayo',
      flicker: 'Frecuencia de caída',
      halo: 'Radio de iluminación',
      glowAmt: 'Fuerza del destello',
    },
  },
  void: {
    name: 'Grieta abisal',
    hint: 'Fisura oscura que absorbe fragmentos de realidad',
    size: [100, 100],
    color: '#9d4edd',
    blend: 'lighter',
    soft: 0.4,
    shape: 'ellipse',
    p: { density: 1.1, flicker: 0.5 },
    ui: ['size', 'density', 'flicker', 'reverse'],
    pv: [58, 48],
    lab: {
      size: 'Tamaño de la grieta',
      density: 'Fragmentos absorbidos',
      flicker: 'Inestabilidad',
    },
  },
  healing: {
    name: 'Aura sagrada',
    hint: 'Anillos de luz y motas ascendentes para santuarios',
    size: [110, 110],
    color: '#ffd86b',
    blend: 'lighter',
    soft: 0.45,
    shape: 'ellipse',
    p: { density: 1.0, flicker: 0.45 },
    ui: ['size', 'density', 'flicker'],
    pv: [60, 48],
    lab: {
      size: 'Tamaño de los destellos',
      density: 'Luz sagrada',
      flicker: 'Pulso divino',
    },
  },
  spore: {
    name: 'Esporas luminosas',
    hint: 'Esporas bioluminiscentes que flotan y laten',
    size: [140, 100],
    color: '#4dffb8',
    blend: 'lighter',
    soft: 0.5,
    shape: 'ellipse',
    p: { density: 1.2, wind: 0.15, flicker: 0.6 },
    ui: ['size', 'density', 'wind', 'flicker'],
    pv: [68, 48],
    lab: {
      size: 'Tamaño de las esporas',
      density: 'Cantidad de esporas',
      wind: 'Brisa lateral',
      flicker: 'Bioluminiscencia',
    },
  },
  waterfall: {
    name: 'Cascada',
    hint: 'Agua cayendo con espuma turbulenta, rocío y bruma al impacto',
    size: [110, 150],
    color: '#a8ebff',
    blend: 'source-over',
    soft: 0.25,
    shape: 'ellipse',
    p: { direction: 90, strength: 1.4, density: 1.2 },
    ui: ['direction', 'size', 'strength', 'density'],
    pv: [60, 56],
    lab: {
      direction: 'Dirección de la caída',
      size: 'Ancho de la espuma',
      strength: 'Fuerza del torrente',
      density: 'Espuma y salpicaduras',
    },
  },
  torch: {
    name: 'Antorcha',
    hint: 'Llama viva concentrada en soporte con chispas al viento y luz cálida',
    size: [46, 58],
    color: '#ff8e2b',
    blend: 'source-over',
    soft: 0.3,
    shape: 'ellipse',
    p: { size: 1, density: 1.1, flicker: 0.65, wind: 0.1, halo: 3.6, glowAmt: 1.1 },
    ui: ['size', 'density', 'flicker', 'wind', 'halo', 'glowAmt'],
    pv: [40, 52],
    lab: {
      size: 'Tamaño de la llama',
      density: 'Chispas y humo',
      flicker: 'Agitación de la llama',
      wind: 'Viento en llama y chispas',
    },
  },
  heatwave: {
    name: 'Calor / Espejismo',
    hint: 'Distorsión térmica ascendente realista sin partículas',
    size: [140, 100],
    color: '#ff9d47',
    blend: 'source-over',
    soft: 0.45,
    shape: 'ellipse',
    p: { direction: 270, strength: 1.4, size: 1.0, flicker: 0.65 },
    ui: ['direction', 'size', 'strength', 'flicker'],
    pv: [74, 48],
    lab: {
      direction: 'Dirección del aire caliente',
      size: 'Escala de las ondas',
      strength: 'Refracción térmica',
      flicker: 'Turbulencia del calor',
    },
  },
  steam: {
    name: 'Vapor / Géiser',
    hint: 'Chorro de vapor blanco a presión que se expande y disipa',
    size: [80, 120],
    color: '#e8f1f8',
    blend: 'screen',
    soft: 0.45,
    shape: 'ellipse',
    p: { direction: 270, size: 1.0, density: 1.2, wind: 0.15, flicker: 0.5 },
    ui: ['direction', 'size', 'density', 'wind', 'flicker'],
    pv: [52, 54],
    lab: {
      direction: 'Dirección del chorro',
      size: 'Expansión del vapor',
      density: 'Densidad del vapor',
      wind: 'Viento lateral',
      flicker: 'Pulsos de presión',
    },
  },
  sunbeams: {
    name: 'Rayos de sol',
    hint: 'Haces de luz solar filtrada con polvo suspendido',
    size: [180, 140],
    color: '#ffe4a3',
    blend: 'lighter',
    soft: 0.55,
    shape: 'rect',
    p: { direction: 42, size: 1.0, density: 1.1, flicker: 0.45 },
    ui: ['direction', 'size', 'density', 'flicker'],
    pv: [76, 50],
    lab: {
      direction: 'Ángulo de la luz',
      size: 'Ancho de los haces',
      density: 'Haces y motas de luz',
      flicker: 'Brisa en las copas',
    },
  },
  leaves: {
    name: 'Hojas cayendo',
    hint: 'Hojas secas o de bosque girando con sombra y viento',
    size: [170, 130],
    color: '#d97b2b',
    blend: 'source-over',
    soft: 0.4,
    shape: 'rect',
    p: { direction: 108, size: 1.0, density: 1.1, wind: 0.3, flicker: 0.55 },
    ui: ['direction', 'size', 'density', 'wind', 'flicker'],
    pv: [76, 50],
    lab: {
      direction: 'Dirección de caída',
      size: 'Tamaño de las hojas',
      density: 'Cantidad de hojas',
      wind: 'Ráfagas de viento',
      flicker: 'Giro en el aire',
    },
  },
  cloudshadows: {
    name: 'Sombras de nubes',
    hint: 'Sombras suaves de nubes cruzando paisajes exteriores',
    size: [220, 160],
    color: '#0e1424',
    blend: 'source-over',
    soft: 0.6,
    shape: 'rect',
    p: { direction: 25, size: 1.15, density: 1.0, flicker: 0.4 },
    ui: ['direction', 'size', 'density', 'flicker'],
    pv: [78, 52],
    lab: {
      direction: 'Dirección del viento',
      size: 'Tamaño de las nubes',
      density: 'Cobertura nubosa',
      flicker: 'Opacidad de sombra',
    },
  },
  fireflies: {
    name: 'Luciérnagas',
    hint: 'Luciérnagas con vuelos erráticos y destellos intermitentes',
    size: [140, 100],
    color: '#d9ff5c',
    blend: 'lighter',
    soft: 0.45,
    shape: 'ellipse',
    p: { size: 1.0, density: 1.1, wind: 0.1, flicker: 0.6 },
    ui: ['size', 'density', 'wind', 'flicker'],
    pv: [68, 48],
    lab: {
      size: 'Tamaño del brillo',
      density: 'Cantidad de luciérnagas',
      wind: 'Brisa nocturna',
      flicker: 'Ritmo de destellos',
    },
  },
};

export interface SliderMeta {
  label: string;
  min: number;
  max: number;
  step: number;
  fmt: (v: number) => string;
}

export const SLIDERS: Record<string, SliderMeta> = {
  speed: { label: 'Velocidad', min: 0, max: 4, step: 0.05, fmt: (v) => '×' + v.toFixed(2) },
  intensity: {
    label: 'Intensidad',
    min: 0,
    max: 2,
    step: 0.05,
    fmt: (v) => Math.round(v * 100) + '%',
  },
  size: { label: 'Tamaño', min: 0.2, max: 3, step: 0.05, fmt: (v) => '×' + v.toFixed(2) },
  density: { label: 'Cantidad', min: 0.1, max: 4, step: 0.05, fmt: (v) => '×' + v.toFixed(2) },
  direction: { label: 'Dirección', min: 0, max: 360, step: 1, fmt: (v) => Math.round(v) + '°' },
  flicker: {
    label: 'Agitación',
    min: 0,
    max: 1,
    step: 0.01,
    fmt: (v) => Math.round(v * 100) + '%',
  },
  strength: {
    label: 'Distorsión',
    min: 0,
    max: 3,
    step: 0.05,
    fmt: (v) => Math.round(v * 100) + '%',
  },
  wind: {
    label: 'Viento',
    min: -1,
    max: 1,
    step: 0.05,
    fmt: (v) => (v > 0 ? '→ ' : v < 0 ? '← ' : '') + Math.round(Math.abs(v) * 100) + '%',
  },
  halo: {
    label: 'Radio de luz',
    min: 0,
    max: 8,
    step: 0.1,
    fmt: (v) => (v <= 0 ? 'Apagado' : '×' + v.toFixed(1)),
  },
  glowAmt: {
    label: 'Brillo de la luz',
    min: 0,
    max: 2,
    step: 0.05,
    fmt: (v) => Math.round(v * 100) + '%',
  },
  soft: {
    label: 'Suavidad del borde',
    min: 0,
    max: 1,
    step: 0.01,
    fmt: (v) => Math.round(v * 100) + '%',
  },
};

export const BLENDS: Array<['lighter' | 'screen' | 'source-over', string]> = [
  ['lighter', 'Luz (suma)'],
  ['screen', 'Pantalla'],
  ['source-over', 'Normal'],
];

/* ---------- Runtime Layer Structure ---------- */
export interface AnimatorLayerRuntime {
  id: number;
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
  clock: number;
  path?: AnimatorPathData;
  pts?: Array<[number, number]>;
  flat?: Array<[number, number]>;
  smooth: boolean;
  rnd: Float32Array;
  cv: HTMLCanvasElement;
  cx: CanvasRenderingContext2D;
  tmp?: HTMLCanvasElement;
  mask: HTMLCanvasElement | null;
  maskKey: string;
  ph: [number, number, number];
  rs: number;
  base?: CanvasImageSource | null;
}

export type EffectDrawFn = (
  c: CanvasRenderingContext2D,
  L: AnimatorLayerRuntime,
  U: number,
  t: number,
  baseImg?: CanvasImageSource | null
) => void;

/* ---------- Geometry & Masks ---------- */
export function genPts(
  shape: 'ellipse' | 'rect',
  x: number,
  y: number,
  w: number,
  h: number
): Array<[number, number]> {
  if (shape === 'rect') {
    return [
      [x, y],
      [x + w / 3, y],
      [x + (w * 2) / 3, y],
      [x + w, y],
      [x + w, y + h / 2],
      [x + w, y + h],
      [x + (w * 2) / 3, y + h],
      [x + w / 3, y + h],
      [x, y + h],
      [x, y + h / 2],
    ];
  }
  const a: Array<[number, number]> = [];
  for (let i = 0; i < 10; i++) {
    const t = (i * TAU) / 10 - Math.PI / 2;
    a.push([x + w / 2 + (Math.cos(t) * w) / 2, y + h / 2 + (Math.sin(t) * h) / 2]);
  }
  return a;
}

export function tracePoly(
  c: CanvasRenderingContext2D,
  pts: Array<[number, number]>,
  smooth: boolean,
  mx: (v: number) => number,
  my: (v: number) => number
) {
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
}

export function flatPts(
  pts: Array<[number, number]>,
  smooth: boolean
): Array<[number, number]> {
  if (!smooth) return pts;
  const n = pts.length;
  const out: Array<[number, number]> = [];
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    for (let k = 0; k < 8; k++) {
      const t = k / 8;
      const u = 1 - t;
      out.push([
        u * u * u * p1[0] + 3 * u * u * t * c1x + 3 * u * t * t * c2x + t * t * t * p2[0],
        u * u * u * p1[1] + 3 * u * u * t * c1y + 3 * u * t * t * c2y + t * t * t * p2[1],
      ]);
    }
  }
  return out;
}

export function updateBox(L: AnimatorLayerRuntime) {
  if (!L.pts) return;
  const f = flatPts(L.pts, L.smooth);
  L.flat = f;
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const p of f) {
    x0 = Math.min(x0, p[0]);
    y0 = Math.min(y0, p[1]);
    x1 = Math.max(x1, p[0]);
    y1 = Math.max(y1, p[1]);
  }
  L.x = x0;
  L.y = y0;
  L.w = Math.max(x1 - x0, 2);
  L.h = Math.max(y1 - y0, 2);
  L.mask = null;
}

export function shiftLayer(L: AnimatorLayerRuntime, dx: number, dy: number) {
  if (L.pts) {
    for (const p of L.pts) {
      p[0] += dx;
      p[1] += dy;
    }
    if (L.flat && L.smooth) {
      for (const p of L.flat) {
        p[0] += dx;
        p[1] += dy;
      }
    }
  }
  L.x += dx;
  L.y += dy;
}

function distSeg(
  px: number,
  py: number,
  a: [number, number],
  b: [number, number]
): number {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const l2 = dx * dx + dy * dy;
  const t = l2 ? clamp(((px - a[0]) * dx + (py - a[1]) * dy) / l2, 0, 1) : 0;
  return Math.hypot(px - (a[0] + t * dx), py - (a[1] + t * dy));
}

export function inPoly(px: number, py: number, pts: Array<[number, number]>): boolean {
  let ins = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const a = pts[i];
    const b = pts[j];
    if (
      (a[1] > py) !== (b[1] > py) &&
      px < ((b[0] - a[0]) * (py - a[1])) / (b[1] - a[1]) + a[0]
    ) {
      ins = !ins;
    }
  }
  return ins;
}

export function inPath(L: AnimatorLayerRuntime, pt: { x: number; y: number }): boolean {
  const P = L.path;
  if (!P) return false;
  const lx = ((pt.x - L.x) * P.w0) / L.w;
  const ly = ((pt.y - L.y) * P.h0) / L.h;
  for (const st of P.strokes) {
    const pts = st.pts;
    for (let i = 0; i < pts.length; i++) {
      if (distSeg(lx, ly, pts[i], pts[i + 1] || pts[i]) <= st.r) return true;
    }
    if (st.closed && inPoly(lx, ly, pts)) return true;
  }
  return false;
}

function drawPolyMask(
  L: AnimatorLayerRuntime,
  m: HTMLCanvasElement,
  c: CanvasRenderingContext2D,
  wpx: number,
  hpx: number,
  U: number
) {
  if (!L.pts) return;
  const sx = wpx / L.w;
  const sy = hpx / L.h;
  const b = Math.min(L.soft * 9 * U, Math.min(L.w, L.h) * 0.2);
  c.setTransform(sx, 0, 0, sy, 0, 0);
  c.fillStyle = '#000';
  c.lineJoin = 'round';
  tracePoly(
    c,
    L.pts,
    L.smooth,
    (v) => v - L.x,
    (v) => v - L.y
  );
  c.fill();
  if (b > 0.2) {
    c.globalCompositeOperation = 'destination-out';
    c.lineWidth = b * 1.6;
    tracePoly(
      c,
      L.pts,
      L.smooth,
      (v) => v - L.x,
      (v) => v - L.y
    );
    c.stroke();
    c.globalCompositeOperation = 'source-over';
    c.setTransform(1, 0, 0, 1, 0, 0);
    if ('filter' in c) {
      const t = document.createElement('canvas');
      t.width = wpx;
      t.height = hpx;
      const tc = t.getContext('2d')!;
      tc.filter = 'blur(' + (b * 0.7 * Math.max(sx, sy)).toFixed(2) + 'px)';
      tc.drawImage(m, 0, 0);
      c.clearRect(0, 0, wpx, hpx);
      c.drawImage(t, 0, 0);
    }
  }
  c.setTransform(1, 0, 0, 1, 0, 0);
}

function strokePts(c: CanvasRenderingContext2D, pts: Array<[number, number]>) {
  c.beginPath();
  for (let i = 0; i < pts.length; i++) {
    if (i) c.lineTo(pts[i][0], pts[i][1]);
    else c.moveTo(pts[i][0], pts[i][1]);
  }
}

function drawPathMask(
  L: AnimatorLayerRuntime,
  m: HTMLCanvasElement,
  c: CanvasRenderingContext2D,
  wpx: number,
  hpx: number,
  U: number
) {
  const P = L.path;
  if (!P) return;
  const sx = wpx / P.w0;
  const sy = hpx / P.h0;
  c.setTransform(sx, 0, 0, sy, 0, 0);
  c.fillStyle = '#000';
  c.strokeStyle = '#000';
  c.lineCap = 'round';
  c.lineJoin = 'round';
  for (const st of P.strokes) {
    const pts = st.pts;
    c.lineWidth = st.r * 2;
    if (pts.length < 2) {
      c.beginPath();
      c.arc(pts[0][0], pts[0][1], st.r, 0, TAU);
      c.fill();
    } else {
      strokePts(c, pts);
      c.stroke();
    }
    if (st.closed && pts.length > 2) {
      strokePts(c, pts);
      c.closePath();
      c.fill();
    }
  }
  c.setTransform(1, 0, 0, 1, 0, 0);
  const b = L.soft * 9 * U * Math.max(sx, sy);
  if (b > 0.5 && 'filter' in c) {
    const t = document.createElement('canvas');
    t.width = wpx;
    t.height = hpx;
    const tc = t.getContext('2d')!;
    tc.filter = 'blur(' + b.toFixed(2) + 'px)';
    tc.drawImage(m, 0, 0);
    c.clearRect(0, 0, wpx, hpx);
    c.drawImage(t, 0, 0);
  }
}

function getMask(L: AnimatorLayerRuntime, wpx: number, hpx: number, U: number): HTMLCanvasElement {
  const key = L.shape + '|' + L.soft.toFixed(3) + '|' + wpx + '|' + hpx;
  if (L.mask && L.maskKey === key) return L.mask;
  const m = document.createElement('canvas');
  m.width = wpx;
  m.height = hpx;
  const c = m.getContext('2d')!;
  const f = L.soft;
  if (L.path) {
    drawPathMask(L, m, c, wpx, hpx, U);
    L.mask = m;
    L.maskKey = key;
    return m;
  }
  if (L.pts) {
    drawPolyMask(L, m, c, wpx, hpx, U);
    L.mask = m;
    L.maskKey = key;
    return m;
  }
  if (L.shape === 'rect') {
    const fx = f * 0.5;
    const gx = c.createLinearGradient(0, 0, wpx, 0);
    if (fx > 0) {
      gx.addColorStop(0, 'rgba(0,0,0,0)');
      gx.addColorStop(fx, '#000');
      gx.addColorStop(1 - fx, '#000');
      gx.addColorStop(1, 'rgba(0,0,0,0)');
    } else {
      gx.addColorStop(0, '#000');
      gx.addColorStop(1, '#000');
    }
    c.fillStyle = gx;
    c.fillRect(0, 0, wpx, hpx);
    const gy = c.createLinearGradient(0, 0, 0, hpx);
    if (fx > 0) {
      gy.addColorStop(0, 'rgba(0,0,0,0)');
      gy.addColorStop(fx, '#000');
      gy.addColorStop(1 - fx, '#000');
      gy.addColorStop(1, 'rgba(0,0,0,0)');
    } else {
      gy.addColorStop(0, '#000');
      gy.addColorStop(1, '#000');
    }
    c.globalCompositeOperation = 'destination-in';
    c.fillStyle = gy;
    c.fillRect(0, 0, wpx, hpx);
  } else {
    c.translate(wpx / 2, hpx / 2);
    c.scale(wpx / 2, hpx / 2);
    const s0 = Math.max(0, 1 - f);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, '#000');
    g.addColorStop(s0, '#000');
    g.addColorStop(s0 + (1 - s0) * 0.5, 'rgba(0,0,0,.55)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g;
    c.fillRect(-1, -1, 2, 2);
  }
  L.mask = m;
  L.maskKey = key;
  return m;
}

/* ---------- Procedural Effect Engines ---------- */
const flick = (L: AnimatorLayerRuntime, t: number) =>
  0.5 * Math.sin(t * 2.3 + L.ph[0]) +
  0.3 * Math.sin(t * 5.1 + L.ph[1]) +
  0.2 * Math.sin(t * 9.7 + L.ph[2]);

export function drawDot(
  c: CanvasRenderingContext2D,
  sp: HTMLCanvasElement,
  x: number,
  y: number,
  r: number,
  a: number
) {
  if (a <= 0.003 || r <= 0.05) return;
  c.globalAlpha = a > 1 ? 1 : a;
  c.drawImage(sp, x - r, y - r, r * 2, r * 2);
}

export const BUILTIN_FX: Record<string, EffectDrawFn> = {
  bubbles(c, L, U, t) {
    const { w, h, p, rnd: R, color: col } = L;
    const sp = getGlowSprite(col);
    const sh = getGlowSprite(mixHex(col, '#ffffff', 0.65));
    const n = clamp(Math.round(p.density * (6 + (w * h) / (U * U) / 1200)), 4, 60);
    const base = Math.min(w, h * 1.4) * 0.07 * p.size;
    drawDot(c, sp, w / 2, h * 0.95, Math.max(w, h) * 0.5, 0.14 + 0.05 * Math.sin(t * 1.3 + L.ph[0]));
    c.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const o = i * 8;
      const per = 1.6 + R[o] * 2.4;
      const u = (t / per + R[o + 1]) % 1;
      const x = w * (0.12 + 0.76 * R[o + 2]) + Math.sin(t * 2.2 + R[o + 3] * TAU) * w * 0.015 * (1 - u);
      const y = h * (0.9 - 0.74 * Math.pow(u, 0.8));
      const r = base * (0.35 + 0.9 * Math.min(u, 0.9)) * (0.7 + 0.6 * R[o + 4]);
      if (u < 0.9) {
        const a = Math.min(1, u * 8) * 0.85;
        c.globalAlpha = a * 0.55;
        c.lineWidth = Math.max(0.6 * U, r * 0.18);
        c.strokeStyle = col;
        c.beginPath();
        c.arc(x, y, r, 0, TAU);
        c.stroke();
        drawDot(c, sp, x, y, r * 1.5, a * 0.25);
        drawDot(c, sh, x - r * 0.35, y - r * 0.35, r * 0.35, a * 0.9);
      } else {
        const k = (u - 0.9) / 0.1;
        c.globalAlpha = (1 - k) * 0.8;
        c.lineWidth = Math.max(0.5 * U, r * 0.12);
        c.strokeStyle = sh as unknown as string;
        c.strokeStyle = mixHex(col, '#ffffff', 0.65);
        c.beginPath();
        c.arc(x, y, r * (1 + k * 0.8), 0, TAU);
        c.stroke();
        for (let j = 0; j < 4; j++) {
          const an = R[o + 5] * TAU + (j * TAU) / 4;
          drawDot(
            c,
            sh,
            x + Math.cos(an) * r * (1 + k * 1.6),
            y + Math.sin(an) * r * (1 + k * 1.2) - k * r * 0.8,
            r * 0.2 * (1 - k),
            1 - k
          );
        }
      }
    }
    c.globalAlpha = 1;
  },
  drip(c, L, U, t) {
    const { w, h, p, rnd: R, color: col } = L;
    const sh = getGlowSprite('#ffffff');
    const n = clamp(Math.round(p.density * (2 + w / U / 30)), 2, 30);
    const top = h * 0.08;
    const bottom = h * 0.9;
    c.fillStyle = col;
    c.strokeStyle = col;
    for (let i = 0; i < n; i++) {
      const o = i * 8;
      const per = 1.8 + R[o] * 2.2;
      const ph = (t / per + R[o + 1]) % 1;
      const x = w * (0.1 + 0.8 * R[o + 2]);
      const rr = U * (1.6 + R[o + 3] * 1.4) * p.size;
      if (ph < 0.8) {
        let y: number;
        let st: number;
        let r: number;
        if (ph < 0.35) {
          const k = ph / 0.35;
          r = rr * (0.4 + 0.6 * k);
          y = top + k * rr * 1.2;
          st = 1 + k * 0.6;
        } else {
          const k = (ph - 0.35) / 0.45;
          r = rr;
          y = top + rr * 1.2 + (bottom - top - rr * 1.2) * k * k;
          st = 1.8;
        }
        c.globalAlpha = 0.9;
        c.save();
        c.translate(x, y);
        c.scale(0.8, st);
        c.beginPath();
        c.arc(0, 0, r, 0, TAU);
        c.fill();
        c.restore();
        if (ph >= 0.35) {
          c.globalAlpha = 0.25;
          c.lineWidth = Math.max(0.5 * U, rr * 0.4);
          c.lineCap = 'round';
          c.beginPath();
          c.moveTo(x, y - rr * st * 2.6);
          c.lineTo(x, y - rr * st * 0.8);
          c.stroke();
        }
        drawDot(c, sh, x - r * 0.25, y - r * 0.3 * st, r * 0.35, 0.8);
      } else {
        const k = (ph - 0.8) / 0.2;
        c.globalAlpha = (1 - k) * 0.85;
        c.lineWidth = Math.max(0.5 * U, rr * 0.3);
        c.beginPath();
        c.ellipse(x, bottom, rr * (1 + k * 3.8), rr * (0.3 + k * 0.9), 0, 0, TAU);
        c.stroke();
        for (let j = 0; j < 3; j++) {
          const dx = (j - 1) * rr * (1 + k * 2.2);
          const dy = -Math.sin(Math.PI * Math.min(1, k * 1.2)) * rr * (2.2 - Math.abs(j - 1) * 0.7);
          drawDot(c, sh, x + dx, bottom + dy, rr * 0.4 * (1 - k), 1 - k);
        }
      }
    }
    c.globalAlpha = 1;
  },
  wind(c, L, U, t) {
    const { w, h, p, rnd: R } = L;
    const ang = (p.direction * Math.PI) / 180;
    const fx = Math.cos(ang);
    const fy = Math.sin(ang);
    const Lf = Math.abs(fx) * w + Math.abs(fy) * h;
    const Wl = Math.abs(fy) * w + Math.abs(fx) * h;
    const sp = getGlowSprite(L.color);
    const n = clamp(Math.round(p.density * (5 + (w * h) / (U * U) / 4000)), 4, 60);
    const gust = clamp(
      0.65 + 0.3 * Math.sin(t * 0.35 + L.ph[0]) + 0.2 * Math.sin(t * 0.9 + L.ph[1]),
      0.2,
      1.2
    );
    c.strokeStyle = L.color;
    c.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const o = i * 8;
      const u = (R[o] + t * (0.12 + R[o + 1] * 0.18)) % 1;
      const s0 = (u - 0.5) * Lf * 1.3;
      const q0 = (R[o + 2] - 0.5) * Wl;
      const len = U * (30 + R[o + 3] * 60) * p.size;
      const amp = U * (3 + R[o + 4] * 6);
      const a = Math.sin(Math.PI * u) * (0.25 + 0.35 * R[o + 5]) * gust;
      const lw = U * (0.8 + R[o + 7] * 1.2);
      c.save();
      c.translate(w / 2 + s0 * fx - q0 * fy, h / 2 + s0 * fy + q0 * fx);
      c.rotate(ang);
      c.lineWidth = lw;
      let px = 0;
      let py = 0;
      for (let j = 0; j <= 10; j++) {
        const sx = (j / 10 - 0.5) * len;
        const sy = Math.sin(j * 0.9 + t * 3 + R[o + 6] * TAU) * amp * (0.4 + 0.6 * Math.sin((Math.PI * j) / 10));
        if (j) {
          c.globalAlpha = Math.sin((Math.PI * (j - 0.5)) / 10) * a;
          c.beginPath();
          c.moveTo(px, py);
          c.lineTo(sx, sy);
          c.stroke();
        }
        px = sx;
        py = sy;
      }
      c.restore();
      drawDot(
        c,
        sp,
        w / 2 + s0 * fx - q0 * fy + fx * len * 0.6,
        h / 2 + s0 * fy + q0 * fx + fy * len * 0.6,
        U * (1 + R[o + 7] * 1.5),
        a * 1.2
      );
    }
    c.globalAlpha = 1;
  },
  runes(c, L, U, t) {
    const { w, h, p, rnd: R, color: col } = L;
    const sp = getGlowSprite(col);
    const sw = mixHex(col, '#ffffff', 0.6);
    const n = clamp(Math.round(p.density * (4 + (w * h) / (U * U) / 3500)), 3, 40);
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.strokeStyle = sw;
    for (let i = 0; i < n; i++) {
      const o = i * 8;
      const q = (k: number) => R[(o * 7 + k * 29 + i) % 4000];
      const per = 5 + R[o] * 5;
      const u = (t / per + R[o + 1]) % 1;
      const x = w * (0.1 + 0.8 * R[o + 2]) + Math.sin(t * 0.6 + R[o + 3] * TAU) * U * 4;
      const y = h * (0.95 - 0.85 * u) + Math.cos(t * 0.5 + R[o + 4] * TAU) * U * 3;
      const s = U * (6 + R[o + 5] * 6) * p.size;
      const pulse = 1 - p.flicker * 0.5 + p.flicker * 0.5 * Math.sin(t * 3 + R[o + 6] * TAU);
      const a = Math.sin(Math.PI * u) * pulse;
      if (a < 0.02) continue;
      drawDot(c, sp, x, y, s * 2.4, a * 0.5);
      c.save();
      c.translate(x, y);
      c.rotate(Math.sin(t * 0.4 + R[o + 7] * TAU) * 0.3);
      c.lineWidth = Math.max(0.7 * U, s * 0.14);
      c.globalAlpha = a;
      const segs = 3 + Math.floor(q(40) * 3);
      let ax = (Math.floor(q(0) * 3) - 1) * s * 0.5;
      let ay = (Math.floor(q(1) * 5) - 2) * s * 0.5;
      c.beginPath();
      c.moveTo(ax, ay);
      for (let j = 1; j <= segs; j++) {
        ax = (Math.floor(q(j * 2) * 3) - 1) * s * 0.5;
        ay = (Math.floor(q(j * 2 + 1) * 5) - 2) * s * 0.5;
        c.lineTo(ax, ay);
      }
      c.stroke();
      if (q(50) < 0.45) {
        c.globalAlpha = a * 0.7;
        c.beginPath();
        c.arc(0, 0, s * 1.15, 0, TAU);
        c.stroke();
      }
      c.restore();
    }
    c.globalAlpha = 1;
  },
  river(c, L, U, t, baseImg) {
    const { w, h, p, rnd: R } = L;
    const base = L.base || baseImg;
    if (!base) return;
    const bw = (base as HTMLImageElement).naturalWidth || (base as HTMLCanvasElement).width;
    const bh = (base as HTMLImageElement).naturalHeight || (base as HTMLCanvasElement).height;
    if (!bw || !bh) return;
    const ang = (p.direction * Math.PI) / 180;
    const fx = Math.cos(ang);
    const fy = Math.sin(ang);
    const sp = 7 * U;
    const wl = 22 * U * p.size;
    const k = TAU / wl;
    const amp = 1.5 * U * p.strength;
    const cs = Math.max(2.4 * U, Math.sqrt((w * h) / 3200));
    const nx = Math.ceil(w / cs);
    const ny = Math.ceil(h / cs);
    c.globalCompositeOperation = 'source-over';
    c.globalAlpha = 1;
    for (let j = 0; j < ny; j++) {
      for (let i = 0; i < nx; i++) {
        const x = i * cs;
        const y = j * cs;
        const xi = L.x + x + cs / 2;
        const yi = L.y + y + cs / 2;
        const sc = xi * fx + yi * fy;
        const q = -xi * fy + yi * fx;
        const ds =
          amp *
          (Math.sin(k * sc - k * sp * t + L.ph[0]) +
            0.45 * Math.sin(k * 2.1 * sc - k * sp * 2.3 * t + L.ph[2]));
        const dq = amp * 0.65 * Math.sin(k * 0.8 * q + k * 1.3 * sc - k * sp * 1.3 * t + L.ph[1]);
        const dx = ds * fx - dq * fy;
        const dy = ds * fy + dq * fx;
        const sx = clamp(L.x + x + dx, 0, Math.max(0, bw - cs));
        const sy = clamp(L.y + y + dy, 0, Math.max(0, bh - cs));
        c.drawImage(base, sx, sy, cs, cs, x, y, cs + 0.7, cs + 0.7);
      }
    }
    c.globalAlpha = 0.14;
    c.fillStyle = L.color;
    c.fillRect(0, 0, w, h);
    c.globalCompositeOperation = 'lighter';
    const spr = getGlowSprite('#ffffff');
    const Lf = Math.abs(fx) * w + Math.abs(fy) * h;
    const Wl = Math.abs(fy) * w + Math.abs(fx) * h;
    const n = clamp(Math.round((p.density * (w * h)) / (U * U) / 900), 5, 120);
    for (let i = 0; i < n; i++) {
      const o = i * 8;
      const u = (R[o] + (t * sp * (0.4 + R[o + 1] * 0.8)) / Math.max(Lf, 1)) % 1;
      const s0 = (u - 0.5) * Lf * 1.2;
      const q0 = (R[o + 2] - 0.5) * Wl;
      const x = w / 2 + s0 * fx - q0 * fy;
      const y = h / 2 + s0 * fy + q0 * fx;
      const len = U * (8 + R[o + 3] * 16) * p.size;
      const th = U * (1 + R[o + 4] * 1.3);
      c.save();
      c.translate(x, y);
      c.rotate(ang);
      c.globalAlpha = Math.sin(Math.PI * u) * (0.3 + 0.4 * R[o + 5]);
      c.drawImage(spr, -len / 2, -th * 1.3, len, th * 2.6);
      c.restore();
    }
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
  },
  smoke(c, L, U, t) {
    const { w, h, p, rnd: R } = L;
    const s1 = getGlowSprite(L.color);
    const s2 = getGlowSprite(mixHex(L.color, '#000000', 0.4));
    const n = clamp(Math.round(p.density * (8 + (w * h) / (U * U) / 2500)), 6, 80);
    const rb = (w * 0.2 + h * 0.07) * p.size;
    for (let i = 0; i < n; i++) {
      const o = i * 8;
      const per = 6 + R[o] * 6;
      const u = (t / per + R[o + 1]) % 1;
      const x =
        w * (0.2 + 0.6 * R[o + 2]) +
        Math.sin(t * 0.5 + R[o + 3] * TAU + u * 4) * w * 0.07 +
        p.wind * u * w * 0.5;
      const y = h * (1.02 - u * 1.1);
      const r = rb * (0.4 + 1.1 * u) * (0.7 + 0.6 * R[o + 4]);
      const a = Math.min(1, u * 7) * Math.pow(1 - u, 1.3) * (0.5 + 0.35 * R[o + 5]);
      drawDot(c, R[o + 6] < 0.35 ? s2 : s1, x, y, r, a);
    }
    c.globalAlpha = 1;
  },
  water(c, L, U, t, baseImg) {
    const { w, h, p, rnd: R, rs } = L;
    const base = L.base || baseImg;
    if (!base) return;
    const cvp = c.canvas;
    const wpx = cvp.width;
    const hpx = cvp.height;
    const bw = (base as HTMLImageElement).naturalWidth || (base as HTMLCanvasElement).width;
    const bh = (base as HTMLImageElement).naturalHeight || (base as HTMLCanvasElement).height;
    if (!bw || !bh) return;
    const wl = 16 * U * p.size;
    const k1 = TAU / wl;
    const k2 = TAU / (wl * 0.53);
    const amp = 1.3 * U * p.strength;
    c.globalCompositeOperation = 'source-over';
    c.globalAlpha = 1;
    const n = clamp(Math.round(hpx / 2), 8, 240);
    const sh = h / n;
    for (let i = 0; i < n; i++) {
      const y = i * sh;
      const yi = clamp(L.y + y, 0, Math.max(0, bh - sh));
      const dx = amp * (Math.sin(yi * k1 + t * 1.3 + L.ph[0]) + 0.6 * Math.sin(yi * k2 - t * 0.9 + L.ph[1]));
      c.drawImage(
        base,
        clamp(L.x + dx, 0, Math.max(0, bw - w)),
        yi,
        Math.min(w, bw),
        Math.min(sh, bh - yi),
        0,
        y,
        w,
        sh + 0.6 / rs
      );
    }
    const tmp = L.tmp || (L.tmp = document.createElement('canvas'));
    if (tmp.width !== wpx || tmp.height !== hpx) {
      tmp.width = wpx;
      tmp.height = hpx;
    }
    const tc = tmp.getContext('2d')!;
    tc.setTransform(1, 0, 0, 1, 0, 0);
    tc.clearRect(0, 0, wpx, hpx);
    tc.drawImage(cvp, 0, 0);
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, wpx, hpx);
    const nc = clamp(Math.round(wpx / 2.5), 8, 240);
    const cw = wpx / nc;
    const k3 = TAU / (wl * 1.15);
    const k4 = TAU / (wl * 0.62);
    for (let j = 0; j < nc; j++) {
      const x = j * cw;
      const xi = L.x + x / rs;
      const dy =
        amp *
        0.8 *
        rs *
        (Math.sin(xi * k3 + t * 1.1 + L.ph[2]) + 0.5 * Math.sin(xi * k4 - t * 0.8 + L.ph[0]));
      c.drawImage(tmp, x, 0, cw, hpx, x, dy, cw + 1, hpx);
    }
    c.restore();
    c.globalAlpha = 0.16;
    c.fillStyle = L.color;
    c.fillRect(0, 0, w, h);
    c.globalCompositeOperation = 'lighter';
    const sp = getGlowSprite('#ffffff');
    const ng = clamp(Math.round((p.density * (w * h)) / (U * U) / 650), 4, 200);
    for (let i = 0; i < ng; i++) {
      const o = i * 8;
      const b = Math.pow(Math.max(0, Math.sin(t * (0.8 + R[o] * 1.4) + R[o + 1] * TAU)), 3);
      if (b < 0.02) continue;
      const x = R[o + 2] * w + Math.sin(t * 0.4 + R[o + 3] * TAU) * 3 * U;
      const y = R[o + 4] * h;
      const r = U * (1.2 + R[o + 5] * 2.4) * p.size;
      c.globalAlpha = b * 0.6;
      c.drawImage(sp, x - r * 2.2, y - r * 0.45, r * 4.4, r * 0.9);
    }
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
  },
  flame(c, L, _U, t) {
    const { w, h, p, rnd: R } = L;
    const m = Math.min(w, h * 0.75);
    const f = flick(L, t);
    const ag = 0.25 + 0.75 * p.flicker;
    const n = clamp(Math.round(p.density * (10 + (w / Math.max(1, _U)) * 0.5)), 8, 90);
    const sB = getGlowSprite(L.color);
    const sC = getGlowSprite(mixHex(L.color, '#ffffff', 0.6));
    const sR = getGlowSprite(mixHex(L.color, '#ff2200', 0.55));
    drawDot(c, sR, w / 2, h * 0.72, Math.max(w, h) * 0.55 * (1 + 0.1 * f * ag), 0.35 + 0.15 * f * ag);
    for (let i = 0; i < n; i++) {
      const o = i * 8;
      const per = 0.75 + R[o] * 0.9;
      const u = (t / per + R[o + 1]) % 1;
      const sway = Math.sin(t * (2 + R[o + 2] * 2.5) + R[o + 3] * TAU + u * 4) * w * 0.14 * ag * u;
      const x = w / 2 + (R[o + 4] - 0.5) * w * 0.5 * (1 - u) + sway;
      const y = h * 0.88 - u * h * (0.5 + 0.42 * R[o + 5]);
      const r = m * 0.3 * p.size * (1 - u * 0.8) * (0.7 + 0.5 * R[o + 6]);
      const a = Math.pow(1 - u, 1.4) * Math.min(1, u * 10);
      drawDot(c, sR, x, y, r * 1.35, a * 0.5);
      drawDot(c, sB, x, y, r, a * 0.85);
      if (u < 0.65) drawDot(c, sC, x, y + r * 0.1, r * 0.5, a * 0.95);
    }
    c.globalAlpha = 1;
  },
  campfire(c, L, U, t) {
    const { w, h, p, rnd: R } = L;
    const cx = w * 0.5;
    const cy = h * 0.54;
    const m = Math.min(w, h);
    const sc = p.size;
    const f = flick(L, t);
    const ag = 0.25 + 0.75 * p.flicker;
    const windShift = p.wind * m * 0.32;

    const colMain = L.color;
    const colHot = mixHex(colMain, '#fff4b8', 0.75);
    const colMid = mixHex(colMain, '#ffae2b', 0.5);
    const colDeep = mixHex(colMain, '#c91e00', 0.65);

    const sDeep = getGlowSprite(colDeep);
    const sMid = getGlowSprite(colMid);
    const sHot = getGlowSprite(colHot);
    const sSmoke = getGlowSprite('#2b2523');

    // 1. Dark ash pit under the campfire
    c.globalCompositeOperation = 'source-over';
    const ashR = m * 0.34 * Math.min(1.35, 0.75 + 0.25 * sc);
    const ashGrad = c.createRadialGradient(cx, cy, ashR * 0.15, cx, cy, ashR);
    ashGrad.addColorStop(0, 'rgba(18, 10, 6, 0.88)');
    ashGrad.addColorStop(0.62, 'rgba(28, 18, 14, 0.68)');
    ashGrad.addColorStop(1, 'rgba(20, 14, 12, 0)');
    c.fillStyle = ashGrad;
    c.beginPath();
    c.arc(cx, cy, ashR, 0, TAU);
    c.fill();

    // 2. Ring of hearth stones around the pit
    const stoneCount = 9;
    const ringR = ashR * 0.92;
    for (let i = 0; i < stoneCount; i++) {
      const o = i * 7 + 120;
      const a = (i / stoneCount) * TAU + (R[o] - 0.5) * 0.28 + L.ph[0] * 0.2;
      const srX = m * (0.048 + R[o + 1] * 0.024) * Math.min(1.25, 0.75 + 0.25 * sc);
      const srY = srX * (0.68 + R[o + 2] * 0.24);
      const sx = cx + Math.cos(a) * ringR;
      const sy = cy + Math.sin(a) * ringR * 0.88;
      c.save();
      c.translate(sx, sy);
      c.rotate(a + Math.PI * 0.5 + (R[o + 3] - 0.5) * 0.4);
      c.fillStyle = i % 2 === 0 ? '#4d4845' : '#3d3937';
      c.strokeStyle = 'rgba(15, 11, 9, 0.7)';
      c.lineWidth = Math.max(0.6 * U, srX * 0.16);
      c.beginPath();
      c.ellipse(0, 0, srX, srY, 0, 0, TAU);
      c.fill();
      c.stroke();
      // Warm rim reflection facing the fire
      c.fillStyle = mixHex(colMid, '#ff5912', 0.4);
      c.globalAlpha = 0.24 + 0.12 * Math.max(0, f * ag);
      c.beginPath();
      c.ellipse(0, srY * 0.28, srX * 0.72, srY * 0.34, 0, 0, TAU);
      c.fill();
      c.restore();
    }
    c.globalAlpha = 1;

    // 3. Crossed charred wooden logs radiating across the center
    const logAngles = [0.22, 1.48, 2.65, -0.78];
    const logLen = m * 0.48 * Math.min(1.3, 0.7 + 0.3 * sc);
    const logThick = m * 0.068 * Math.min(1.3, 0.7 + 0.3 * sc);
    for (let i = 0; i < logAngles.length; i++) {
      const ang = logAngles[i] + (R[i * 11 + 5] - 0.5) * 0.25 + L.ph[1] * 0.12;
      c.save();
      c.translate(cx + (R[i * 11 + 6] - 0.5) * m * 0.03, cy + (R[i * 11 + 7] - 0.5) * m * 0.03);
      c.rotate(ang);
      const lg = c.createLinearGradient(-logLen * 0.5, 0, logLen * 0.5, 0);
      lg.addColorStop(0, '#3a2417');
      lg.addColorStop(0.28, '#26160e');
      lg.addColorStop(0.5, '#190b07');
      lg.addColorStop(0.72, '#28170f');
      lg.addColorStop(1, '#3d2618');
      c.fillStyle = lg;
      c.strokeStyle = '#120906';
      c.lineWidth = Math.max(0.6 * U, logThick * 0.16);
      c.beginPath();
      c.roundRect(-logLen * 0.5, -logThick * 0.5, logLen, logThick, logThick * 0.38);
      c.fill();
      c.stroke();

      // Glowing ember cracks along the burned middle section of each log
      const glowPulse = 0.55 + 0.35 * Math.sin(t * (2.6 + i * 0.5) + R[i * 11 + 8] * TAU);
      c.strokeStyle = colMid;
      c.globalAlpha = clamp(glowPulse * (0.65 + 0.35 * ag), 0.2, 0.95);
      c.lineWidth = Math.max(0.5 * U, logThick * 0.2);
      c.beginPath();
      c.moveTo(-logLen * 0.2, -logThick * 0.12);
      c.lineTo(0, logThick * 0.12);
      c.lineTo(logLen * 0.18, -logThick * 0.08);
      c.stroke();
      c.restore();
    }
    c.globalAlpha = 1;

    // 4. Bed of glowing coals + warm inner glow
    c.globalCompositeOperation = 'lighter';
    drawDot(c, sDeep, cx, cy, m * 0.32 * sc * (1 + 0.06 * f * ag), 0.55 + 0.15 * f * ag);
    const coalCount = clamp(Math.round(8 * p.density), 5, 22);
    for (let i = 0; i < coalCount; i++) {
      const o = i * 8 + 200;
      const a = R[o] * TAU;
      const d = Math.sqrt(R[o + 1]) * ashR * 0.52;
      const px = cx + Math.cos(a) * d;
      const py = cy + Math.sin(a) * d * 0.85;
      const pulse = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * (2.2 + R[o + 2] * 3) + R[o + 3] * TAU));
      const cr = m * (0.025 + R[o + 4] * 0.03) * sc;
      drawDot(c, sDeep, px, py, cr * 1.9, pulse * 0.65);
      drawDot(c, sMid, px, py, cr * 0.95, pulse * 0.75);
    }

    // 5. Sculpted jagged fire tongues dancing out of the center
    const tongueCount = clamp(Math.round(6 + 5 * p.density), 5, 18);
    const flameHBase = m * 0.36 * sc;
    const flameWBase = m * 0.11 * sc;
    for (let i = 0; i < tongueCount; i++) {
      const o = i * 8 + 320;
      const per = 0.65 + R[o] * 0.6;
      const phase = (t / per + R[o + 1]) % 1;
      const baseAng = (i / tongueCount) * TAU + R[o + 2] * 0.6;
      const radOff = m * 0.09 * sc * (0.3 + 0.7 * R[o + 3]);
      const bx = cx + Math.cos(baseAng) * radOff;
      const by = cy + Math.sin(baseAng) * radOff * 0.75;
      const fh = flameHBase * (0.62 + 0.58 * R[o + 4]) * (0.82 + 0.34 * Math.sin(phase * Math.PI));
      const fw = flameWBase * (0.7 + 0.55 * R[o + 5]) * (1 - phase * 0.25);
      const sway =
        Math.sin(t * (5.2 + R[o + 6] * 3.5) + R[o + 7] * TAU) * fw * (0.9 + 1.1 * ag) +
        windShift * 0.45;
      const tipX = bx + sway;
      const tipY = by - fh;

      c.save();
      // Outer orange-red sculpted flame silhouette
      const fg = c.createLinearGradient(bx, by, tipX, tipY);
      fg.addColorStop(0, colDeep);
      fg.addColorStop(0.45, colMid);
      fg.addColorStop(1, 'rgba(255, 80, 10, 0)');
      c.fillStyle = fg;
      c.globalAlpha = 0.68 * (0.78 + 0.22 * Math.sin(phase * Math.PI));
      c.beginPath();
      c.moveTo(bx - fw * 0.55, by);
      c.quadraticCurveTo(bx - fw * 0.8 + sway * 0.35, by - fh * 0.45, tipX, tipY);
      c.quadraticCurveTo(bx + fw * 0.8 + sway * 0.35, by - fh * 0.45, bx + fw * 0.55, by);
      c.closePath();
      c.fill();

      // Inner bright yellow-white core tongue
      c.fillStyle = colHot;
      c.globalAlpha = 0.52 * (0.75 + 0.25 * Math.sin(phase * Math.PI));
      c.beginPath();
      c.moveTo(bx - fw * 0.26, by);
      c.quadraticCurveTo(bx - fw * 0.35 + sway * 0.22, by - fh * 0.32, bx + sway * 0.45, by - fh * 0.62);
      c.quadraticCurveTo(bx + fw * 0.35 + sway * 0.22, by - fh * 0.32, bx + fw * 0.26, by);
      c.closePath();
      c.fill();
      c.restore();
    }

    // 6. Hot central core glow
    drawDot(c, sMid, cx, cy - m * 0.06 * sc, m * 0.22 * sc * (1 + 0.08 * f * ag), 0.55);
    drawDot(c, sHot, cx, cy - m * 0.05 * sc, m * 0.11 * sc * (1 + 0.1 * f * ag), 0.72);

    // 7. Crackling sparks & floating embers popping off the logs
    const sparkCount = clamp(Math.round(14 * p.density), 6, 48);
    for (let i = 0; i < sparkCount; i++) {
      const o = i * 8 + 500;
      const per = 1.0 + R[o] * 1.4;
      const u = (t / per + R[o + 1]) % 1;
      const spiral = Math.sin(u * 6 + R[o + 2] * TAU + t * 2.5) * m * 0.08 * (1 + u);
      const spreadX = (R[o + 3] - 0.5) * m * 0.36 * u;
      const sx = cx + (R[o + 4] - 0.5) * m * 0.18 + spreadX + spiral + windShift * u * 1.3;
      const sy = cy - u * m * (0.42 + 0.34 * R[o + 5]) * Math.min(1.4, 0.7 + 0.3 * sc);
      const sr = Math.max(0.7 * U, m * 0.015 * sc * (0.6 + 0.7 * R[o + 6]) * (1 - u * 0.65));
      const sa =
        Math.min(1, u * 9) *
        Math.pow(1 - u, 1.35) *
        (0.55 + 0.45 * Math.sin(t * 14 + R[o + 7] * TAU));
      drawDot(c, sHot, sx, sy, sr * 2.1, sa);
    }

    // 8. Subtle curling smoke puffs above the campfire
    c.globalCompositeOperation = 'source-over';
    const smokeCount = clamp(Math.round(4 * Math.min(2, p.density)), 2, 10);
    for (let i = 0; i < smokeCount; i++) {
      const o = i * 8 + 700;
      const per = 2.8 + R[o] * 2.0;
      const u = (t / per + R[o + 1]) % 1;
      const sx =
        cx +
        Math.sin(u * 4 + R[o + 2] * TAU + t * 0.8) * m * 0.07 +
        windShift * (0.35 + u * 1.25);
      const sy = cy - m * (0.18 + u * 0.42) * Math.min(1.3, 0.75 + 0.25 * sc);
      const sr = m * (0.07 + 0.11 * u) * Math.min(1.3, 0.75 + 0.25 * sc);
      const sa = Math.min(1, u * 5) * Math.pow(1 - u, 1.5) * 0.26;
      drawDot(c, sSmoke, sx, sy, sr, sa);
    }

    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
  },
  glow(c, L, _U, t) {
    const { w, h, p } = L;
    const f = flick(L, t);
    const ag = 0.2 + 0.8 * p.flicker;
    const a = clamp(0.75 + 0.3 * f * ag, 0, 1);
    const sc = p.size * (1 + 0.07 * f * ag);
    drawDot(c, getGlowSprite(L.color), w / 2, h / 2, Math.max(w, h) * 0.5 * sc, a);
    drawDot(
      c,
      getGlowSprite(mixHex(L.color, '#ffffff', 0.55)),
      w / 2,
      h / 2,
      Math.max(w, h) * 0.22 * sc,
      a * 0.55
    );
    c.globalAlpha = 1;
  },
  dust(c, L, U, t) {
    const { w, h, p, rnd: R } = L;
    const s = getGlowSprite(L.color);
    const n = clamp(Math.round((p.density * (w * h)) / (U * U) / 450), 4, 400);
    const ang = (p.direction * Math.PI) / 180;
    const dx = Math.cos(ang);
    const dy = Math.sin(ang);
    for (let i = 0; i < n; i++) {
      const o = i * 8;
      const v = (3 + R[o + 1] * 6) * U;
      const wob = Math.sin(t * 0.5 + R[o + 2] * TAU) * 5 * U;
      const wob2 = Math.cos(t * 0.43 + R[o + 6] * TAU) * 5 * U;
      const x = mod(R[o] * w + dx * v * t + wob, w);
      const y = mod(R[o + 7] * h + dy * v * t + wob2, h);
      const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 0.8 + R[o + 3] * TAU));
      drawDot(c, s, x, y, p.size * U * (0.7 + R[o + 4] * 1.1), tw * (0.4 + 0.6 * R[o + 5]));
    }
    c.globalAlpha = 1;
  },
  embers(c, L, U, t) {
    const { w, h, p, rnd: R } = L;
    const s = getGlowSprite(L.color);
    const sc = getGlowSprite(mixHex(L.color, '#ffffff', 0.6));
    const n = clamp(Math.round((p.density * (w * h)) / (U * U) / 700), 4, 200);
    for (let i = 0; i < n; i++) {
      const o = i * 8;
      const u = (t * (0.12 + R[o] * 0.25) + R[o + 1]) % 1;
      const x =
        R[o + 2] * w +
        Math.sin(t * (1 + R[o + 3]) + R[o + 4] * TAU) * w * 0.07 +
        u * (R[o + 5] - 0.5) * w * 0.2;
      const y = h * (1 - u * 1.05);
      const r = p.size * U * (0.6 + R[o + 6] * 0.9) * (1 - u * 0.5);
      const a = Math.pow(Math.sin(Math.PI * u), 0.8) * (0.6 + 0.4 * Math.sin(t * 7 + R[o + 7] * TAU));
      drawDot(c, s, x, y, r * 1.8, a * 0.6);
      drawDot(c, sc, x, y, r * 0.6, a);
    }
    c.globalAlpha = 1;
  },
  mist(c, L, _U, t) {
    const { w, h, p, rnd: R } = L;
    const s = getGlowSprite(L.color);
    const n = clamp(Math.round(3 + p.density * 4), 3, 40);
    const ang = (p.direction * Math.PI) / 180;
    const dx = Math.cos(ang);
    const dy = Math.sin(ang);
    for (let i = 0; i < n; i++) {
      const o = i * 8;
      const r = Math.max(w, h) * (0.22 + 0.25 * R[o]) * p.size;
      const k = 0.4 + R[o + 2];
      const x = mod(w * R[o + 1] + dx * t * w * 0.02 * k + w * 0.2, w * 1.4) - w * 0.2;
      const y =
        mod(
          h * (0.15 + 0.7 * R[o + 3]) +
            dy * t * h * 0.02 * k +
            Math.sin(t * 0.15 + R[o + 4] * TAU) * h * 0.1 +
            h * 0.2,
          h * 1.4
        ) -
        h * 0.2;
      drawDot(c, s, x, y, r, 0.2 * (0.6 + 0.4 * Math.sin(t * 0.25 + R[o + 5] * TAU)));
    }
    c.globalAlpha = 1;
  },
  sparkle(c, L, U, t) {
    const { w, h, p, rnd: R } = L;
    const s = getGlowSprite(L.color);
    const n = clamp(Math.round((p.density * (w * h)) / (U * U) / 900), 3, 120);
    c.fillStyle = mixHex(L.color, '#ffffff', 0.6);
    for (let i = 0; i < n; i++) {
      const o = i * 8;
      const u = (t * (0.15 + 0.35 * R[o]) + R[o + 1]) % 1;
      const b = Math.pow(Math.sin(Math.PI * u), 4);
      if (b < 0.01) continue;
      const x = R[o + 2] * w;
      const y = R[o + 3] * h;
      const r = p.size * U * (1.2 + R[o + 4] * 2.2);
      drawDot(c, s, x, y, r * 1.5, b * 0.9);
      c.globalAlpha = b;
      c.fillRect(x - r * 1.9, y - 0.35 * U, r * 3.8, 0.7 * U);
      c.fillRect(x - 0.35 * U, y - r * 1.9, 0.7 * U, r * 3.8);
    }
    c.globalAlpha = 1;
  },
  swirl(c, L, U, t) {
    const { w, h, p, rnd: R } = L;
    const s = getGlowSprite(L.color);
    const sg = p.reverse ? -1 : 1;
    const cx = w / 2;
    const cy = h / 2;
    const n = clamp(Math.round(p.density * 34), 8, 160);
    drawDot(c, s, cx, cy, Math.max(w, h) * 0.45, 0.35 * (0.8 + 0.2 * Math.sin(t * 1.7)));
    for (let i = 0; i < n; i++) {
      const o = i * 8;
      const rho = 0.12 + 0.88 * ((R[o] + t * 0.05 * (0.6 + R[o + 1])) % 1);
      const ang = R[o + 2] * TAU + sg * t * (0.5 + 1.2 * (1 - rho));
      const a = Math.pow(Math.sin((Math.PI * (rho - 0.12)) / 0.88), 0.7);
      drawDot(
        c,
        s,
        cx + Math.cos(ang) * rho * w * 0.5,
        cy + Math.sin(ang) * rho * h * 0.5,
        p.size * U * (0.8 + R[o + 3] * 1.2),
        a * 0.9
      );
    }
    c.globalAlpha = 1;
  },
  lava(c, L, U, t, baseImg) {
    const { w, h, p, rnd: R, rs } = L;
    const base = L.base || baseImg;
    if (base) {
      const cvp = c.canvas;
      const wpx = cvp.width;
      const hpx = cvp.height;
      const bw = (base as HTMLImageElement).naturalWidth || (base as HTMLCanvasElement).width;
      const bh = (base as HTMLImageElement).naturalHeight || (base as HTMLCanvasElement).height;
      if (bw && bh) {
        const ang = (p.direction * Math.PI) / 180;
        const fx = Math.cos(ang);
        const fy = Math.sin(ang);
        const wl = 24 * U * p.size;
        const k1 = TAU / wl;
        const k2 = TAU / (wl * 0.58);
        const amp = 1.75 * U * p.strength;
        const flow = t * 4.5 * U;
        c.globalCompositeOperation = 'source-over';
        c.globalAlpha = 1;
        const n = clamp(Math.round(hpx / 2.2), 8, 210);
        const sh = h / n;
        for (let i = 0; i < n; i++) {
          const y = i * sh;
          const yi = clamp(L.y + y, 0, Math.max(0, bh - sh));
          const dx =
            amp *
            (Math.sin(yi * k1 - flow * fy + t * 0.6 + L.ph[0]) +
              0.55 * Math.sin(yi * k2 + t * 0.42 + L.ph[1]));
          c.drawImage(
            base,
            clamp(L.x + dx, 0, Math.max(0, bw - w)),
            yi,
            Math.min(w, bw),
            Math.min(sh, bh - yi),
            0,
            y,
            w,
            sh + 0.65 / rs
          );
        }
        const tmp = L.tmp || (L.tmp = document.createElement('canvas'));
        if (tmp.width !== wpx || tmp.height !== hpx) {
          tmp.width = wpx;
          tmp.height = hpx;
        }
        const tc = tmp.getContext('2d')!;
        tc.setTransform(1, 0, 0, 1, 0, 0);
        tc.clearRect(0, 0, wpx, hpx);
        tc.drawImage(cvp, 0, 0);
        c.save();
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.clearRect(0, 0, wpx, hpx);
        const nc = clamp(Math.round(wpx / 2.6), 8, 210);
        const cw = wpx / nc;
        const k3 = TAU / (wl * 1.12);
        const k4 = TAU / (wl * 0.64);
        for (let j = 0; j < nc; j++) {
          const x = j * cw;
          const xi = L.x + x / rs;
          const dy =
            amp *
            0.85 *
            rs *
            (Math.sin(xi * k3 - flow * fx + t * 0.55 + L.ph[2]) +
              0.5 * Math.sin(xi * k4 - t * 0.35 + L.ph[0]));
          c.drawImage(tmp, x, 0, cw, hpx, x, dy, cw + 1, hpx);
        }
        c.restore();
      }
    }
    const pulse = 0.5 + 0.5 * Math.sin(t * 1.2 + L.ph[0]);
    c.globalCompositeOperation = 'source-over';
    c.globalAlpha = 0.14 + 0.1 * p.flicker * pulse;
    c.fillStyle = L.color;
    c.fillRect(0, 0, w, h);

    c.globalCompositeOperation = 'lighter';
    const sWarm = getGlowSprite(mixHex(L.color, '#ffaa22', 0.45));
    const sHot = getGlowSprite(mixHex(L.color, '#fff299', 0.72));
    const pools = clamp(Math.round(3 + p.density * 3), 3, 18);
    for (let i = 0; i < pools; i++) {
      const o = i * 8;
      const ph = 0.5 + 0.5 * Math.sin(t * (0.55 + R[o] * 0.7) + R[o + 1] * TAU);
      const x = w * (0.14 + 0.72 * R[o + 2]) + Math.sin(t * 0.28 + R[o + 3] * TAU) * 4 * U;
      const y = h * (0.14 + 0.72 * R[o + 4]) + Math.cos(t * 0.25 + R[o + 5] * TAU) * 4 * U;
      const rad = Math.min(w, h) * (0.18 + 0.16 * R[o + 6]) * p.size;
      drawDot(c, sWarm, x, y, rad, (0.18 + 0.24 * ph) * (0.6 + 0.4 * p.flicker));
    }

    const nBub = clamp(Math.round((p.density * (w * h)) / (U * U) / 950), 3, 70);
    const bBase = Math.min(w, h) * 0.055 * p.size;
    for (let i = 0; i < nBub; i++) {
      const o = (i + 20) * 8;
      const per = 2.0 + R[o] * 2.8;
      const u = (t / per + R[o + 1]) % 1;
      const x = w * (0.12 + 0.76 * R[o + 2]) + Math.sin(t * 0.9 + R[o + 3] * TAU) * U * 2;
      const y = h * (0.14 + 0.72 * R[o + 4]);
      const r = bBase * (0.45 + 0.75 * R[o + 5]);
      if (u < 0.78) {
        const grow = u / 0.78;
        const a = Math.sin(Math.PI * grow) * 0.85;
        drawDot(c, sWarm, x, y, r * (0.8 + grow * 1.1), a * 0.75);
        drawDot(c, sHot, x, y, r * (0.35 + grow * 0.55), a * 0.9);
      } else {
        const pop = (u - 0.78) / 0.22;
        c.globalAlpha = (1 - pop) * 0.8;
        c.lineWidth = Math.max(0.8 * U, r * 0.25 * (1 - pop * 0.5));
        c.strokeStyle = mixHex(L.color, '#ffe484', 0.65);
        c.beginPath();
        c.arc(x, y, r * (0.9 + pop * 1.3), 0, TAU);
        c.stroke();
        drawDot(c, sHot, x, y, r * (1.2 + pop * 0.8), (1 - pop) * 0.55);
      }
    }
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
  },
  ice(c, L, U, t) {
    const { w, h, p, rnd: R } = L;
    const spCool = getGlowSprite(L.color);
    const spWhite = getGlowSprite(mixHex(L.color, '#ffffff', 0.75));
    const iceWhite = mixHex(L.color, '#ffffff', 0.82);
    const ang = (p.direction * Math.PI) / 180;
    const fx = Math.cos(ang);
    const fy = Math.sin(ang);

    // Soft icy sheen + two moving diagonal specular reflection bands
    c.globalCompositeOperation = 'lighter';
    drawDot(
      c,
      spCool,
      w / 2,
      h / 2,
      Math.max(w, h) * 0.52,
      0.11 + 0.05 * Math.sin(t * 0.9 + L.ph[0])
    );

    const span = Math.abs(fx) * w + Math.abs(fy) * h;
    for (let b = 0; b < 2; b++) {
      const cyc = (t * (0.14 + b * 0.06) + b * 0.48 + L.ph[b] / TAU) % 1;
      const dist = (cyc - 0.5) * span * 1.4;
      const cx = w / 2 + fx * dist;
      const cy = h / 2 + fy * dist;
      const bandW = Math.max(10 * U, span * (b === 0 ? 0.16 : 0.09)) * p.size;
      const bandL = Math.max(w, h) * 1.4;
      const a = Math.sin(Math.PI * cyc) * (b === 0 ? 0.16 : 0.12) * (0.65 + 0.35 * p.flicker);
      c.save();
      c.translate(cx, cy);
      c.rotate(ang);
      const gr = c.createLinearGradient(-bandW, 0, bandW, 0);
      gr.addColorStop(0, 'rgba(255,255,255,0)');
      gr.addColorStop(0.5, `rgba(220,248,255,${a.toFixed(3)})`);
      gr.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = gr;
      c.fillRect(-bandW, -bandL / 2, bandW * 2, bandL);
      c.restore();
    }

    // Crisp crystalline diamond glints & facet flashes
    const n = clamp(Math.round((p.density * (w * h)) / (U * U) / 680), 5, 140);
    const rate = 0.4 + p.flicker * 1.1;
    c.fillStyle = iceWhite;
    c.strokeStyle = mixHex(L.color, '#ffffff', 0.6);
    c.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const o = i * 8;
      const u = (t * rate * (0.22 + 0.45 * R[o]) + R[o + 1]) % 1;
      const shimmer = Math.pow(Math.sin(Math.PI * u), 5);
      if (shimmer < 0.015) continue;
      const x = w * (0.08 + 0.84 * R[o + 2]);
      const y = h * (0.08 + 0.84 * R[o + 3]);
      const proj = ((x - w / 2) * fx + (y - h / 2) * fy) / Math.max(1, span) + 0.5;
      const sweepBoost =
        0.55 + 0.45 * Math.pow(Math.max(0, Math.cos((proj - ((t * 0.14 + L.ph[0] / TAU) % 1)) * Math.PI * 2)), 2);
      const b = clamp(shimmer * (0.6 + 0.65 * sweepBoost), 0, 1);
      const r = p.size * U * (1.8 + R[o + 4] * 3.0);

      drawDot(c, spCool, x, y, r * 1.45, b * 0.55);
      drawDot(c, spWhite, x, y, r * 0.65, b * 0.85);

      // 4-point diamond star + subtle 45deg micro-facets
      c.save();
      c.translate(x, y);
      c.rotate(R[o + 5] * 0.45 + Math.sin(t * 0.7 + R[o + 6] * TAU) * 0.08);
      c.globalAlpha = b;
      const ray = r * 2.1;
      const thick = Math.max(0.45 * U, r * 0.22);
      c.beginPath();
      c.moveTo(-ray, 0);
      c.lineTo(0, -thick);
      c.lineTo(ray, 0);
      c.lineTo(0, thick);
      c.closePath();
      c.fill();

      c.beginPath();
      c.moveTo(0, -ray);
      c.lineTo(thick, 0);
      c.lineTo(0, ray);
      c.lineTo(-thick, 0);
      c.closePath();
      c.fill();

      if (R[o + 7] < 0.5) {
        c.globalAlpha = b * 0.55;
        c.lineWidth = Math.max(0.4 * U, r * 0.12);
        const dr = ray * 0.52;
        c.beginPath();
        c.moveTo(-dr, -dr);
        c.lineTo(dr, dr);
        c.moveTo(-dr, dr);
        c.lineTo(dr, -dr);
        c.stroke();
      }
      c.restore();
    }
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
  },
  acid(c, L, U, t, baseImg) {
    const { w, h, p, rnd: R, rs } = L;
    const base = L.base || baseImg;
    if (base) {
      const cvp = c.canvas;
      const wpx = cvp.width;
      const hpx = cvp.height;
      const bw = (base as HTMLImageElement).naturalWidth || (base as HTMLCanvasElement).width;
      const bh = (base as HTMLImageElement).naturalHeight || (base as HTMLCanvasElement).height;
      if (bw && bh) {
        const wl = 18 * U * p.size;
        const k1 = TAU / wl;
        const k2 = TAU / (wl * 0.56);
        const amp = 1.15 * U * p.strength;
        c.globalCompositeOperation = 'source-over';
        c.globalAlpha = 1;
        const n = clamp(Math.round(hpx / 2.2), 8, 200);
        const sh = h / n;
        for (let i = 0; i < n; i++) {
          const y = i * sh;
          const yi = clamp(L.y + y, 0, Math.max(0, bh - sh));
          const dx = amp * (Math.sin(yi * k1 + t * 0.9 + L.ph[0]) + 0.55 * Math.sin(yi * k2 - t * 0.65 + L.ph[1]));
          c.drawImage(
            base,
            clamp(L.x + dx, 0, Math.max(0, bw - w)),
            yi,
            Math.min(w, bw),
            Math.min(sh, bh - yi),
            0,
            y,
            w,
            sh + 0.65 / rs
          );
        }
        const tmp = L.tmp || (L.tmp = document.createElement('canvas'));
        if (tmp.width !== wpx || tmp.height !== hpx) {
          tmp.width = wpx;
          tmp.height = hpx;
        }
        const tc = tmp.getContext('2d')!;
        tc.setTransform(1, 0, 0, 1, 0, 0);
        tc.clearRect(0, 0, wpx, hpx);
        tc.drawImage(cvp, 0, 0);
        c.save();
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.clearRect(0, 0, wpx, hpx);
        const nc = clamp(Math.round(wpx / 2.6), 8, 200);
        const cw = wpx / nc;
        const k3 = TAU / (wl * 1.12);
        const k4 = TAU / (wl * 0.6);
        for (let j = 0; j < nc; j++) {
          const x = j * cw;
          const xi = L.x + x / rs;
          const dy =
            amp *
            0.8 *
            rs *
            (Math.sin(xi * k3 + t * 0.8 + L.ph[2]) + 0.5 * Math.sin(xi * k4 - t * 0.6 + L.ph[0]));
          c.drawImage(tmp, x, 0, cw, hpx, x, dy, cw + 1, hpx);
        }
        c.restore();
      }
    }
    c.globalCompositeOperation = 'source-over';
    c.globalAlpha = 0.16;
    c.fillStyle = L.color;
    c.fillRect(0, 0, w, h);

    c.globalCompositeOperation = 'lighter';
    const sp = getGlowSprite(L.color);
    const sh = getGlowSprite(mixHex(L.color, '#f2ff9e', 0.72));
    const ringCol = mixHex(L.color, '#f2ff9e', 0.7);
    const nb = clamp(Math.round((p.density * (w * h)) / (U * U) / 850), 4, 80);
    const bRad = Math.min(w, h) * 0.05 * p.size;
    for (let i = 0; i < nb; i++) {
      const o = i * 8;
      const per = 1.4 + R[o] * 2.2;
      const u = (t / per + R[o + 1]) % 1;
      const x = w * (0.1 + 0.8 * R[o + 2]) + Math.sin(t * 1.3 + R[o + 3] * TAU) * U * 2;
      const y = h * (0.15 + 0.72 * R[o + 4]) - u * h * 0.08;
      const r = bRad * (0.4 + 0.8 * R[o + 5]);
      if (u < 0.82) {
        const g = u / 0.82;
        const a = Math.sin(Math.PI * g) * 0.85;
        drawDot(c, sp, x, y, r * 1.6 * (0.6 + g * 0.6), a * 0.45);
        c.globalAlpha = a * 0.75;
        c.lineWidth = Math.max(0.6 * U, r * 0.18);
        c.strokeStyle = ringCol;
        c.beginPath();
        c.arc(x, y, r * (0.5 + g * 0.7), 0, TAU);
        c.stroke();
        drawDot(c, sh, x - r * 0.2, y - r * 0.2, r * 0.35, a * 0.85);
      } else {
        const pop = (u - 0.82) / 0.18;
        c.globalAlpha = (1 - pop) * 0.85;
        c.lineWidth = Math.max(0.5 * U, r * 0.14);
        c.strokeStyle = ringCol;
        c.beginPath();
        c.arc(x, y, r * (1.2 + pop * 1.1), 0, TAU);
        c.stroke();
        drawDot(c, sh, x, y, r * 1.4, (1 - pop) * 0.35);
      }
    }
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
  },
  rain(c, L, U, t) {
    const { w, h, p, rnd: R } = L;
    const ang = (p.direction * Math.PI) / 180;
    const fx = Math.cos(ang);
    const fy = Math.sin(ang);
    const Lf = Math.abs(fx) * w + Math.abs(fy) * h;
    const Wl = Math.abs(fy) * w + Math.abs(fx) * h;
    const n = clamp(Math.round((p.density * (w * h)) / (U * U) / 520), 8, 220);
    const sh = getGlowSprite(mixHex(L.color, '#ffffff', 0.55));
    c.strokeStyle = mixHex(L.color, '#ffffff', 0.4);
    c.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const o = i * 8;
      const spd = 0.85 + R[o + 1] * 0.65;
      const u = (R[o] + t * spd) % 1;
      const s0 = (u - 0.5) * Lf * 1.15;
      const q0 = (R[o + 2] - 0.5) * Wl;
      const x = w / 2 + s0 * fx - q0 * fy;
      const y = h / 2 + s0 * fy + q0 * fx;
      const len = U * (8 + R[o + 3] * 12) * p.size;
      const a = Math.sin(Math.PI * u) * (0.28 + 0.45 * R[o + 4]);
      c.globalAlpha = a;
      c.lineWidth = Math.max(0.55 * U, U * (0.55 + R[o + 5] * 0.55));
      c.beginPath();
      c.moveTo(x - fx * len * 0.5, y - fy * len * 0.5);
      c.lineTo(x + fx * len * 0.5, y + fy * len * 0.5);
      c.stroke();
    }

    const ns = clamp(Math.round((p.density * (w * h)) / (U * U) / 1700), 3, 45);
    c.strokeStyle = mixHex(L.color, '#ffffff', 0.65);
    for (let i = 0; i < ns; i++) {
      const o = (i + 240) * 8;
      const u = (t * (1.1 + R[o] * 0.8) + R[o + 1]) % 1;
      const x = w * (0.08 + 0.84 * R[o + 2]);
      const y = h * (0.1 + 0.8 * R[o + 3]);
      const rr = U * (2.5 + R[o + 4] * 3.5) * p.size * u;
      const a = (1 - u) * 0.65;
      c.globalAlpha = a;
      c.lineWidth = Math.max(0.5 * U, 0.7 * U * (1 - u * 0.5));
      c.beginPath();
      c.ellipse(x, y, rr, rr * 0.52, 0, 0, TAU);
      c.stroke();
      if (u < 0.35) {
        drawDot(c, sh, x, y, U * 1.4, (1 - u / 0.35) * 0.65);
      }
    }
    c.globalAlpha = 1;
  },
  snow(c, L, U, t) {
    const { w, h, p, rnd: R } = L;
    const s = getGlowSprite(L.color);
    const sc = getGlowSprite(mixHex(L.color, '#ffffff', 0.8));
    const ang = (p.direction * Math.PI) / 180;
    const dx = Math.cos(ang);
    const dy = Math.sin(ang);
    const n = clamp(Math.round((p.density * (w * h)) / (U * U) / 520), 6, 260);
    for (let i = 0; i < n; i++) {
      const o = i * 8;
      const spd = (9 + R[o + 1] * 14) * U;
      const wobX = Math.sin(t * (1.2 + R[o + 2]) + R[o + 3] * TAU) * 7 * U;
      const wobY = Math.cos(t * (0.9 + R[o + 4]) + R[o + 5] * TAU) * 3 * U;
      const x = mod(R[o] * w + (dx * spd + p.wind * 28 * U) * t + wobX, w);
      const y = mod(R[o + 6] * h + dy * spd * t + wobY, h);
      const r = p.size * U * (0.9 + R[o + 7] * 1.7);
      const a = 0.4 + 0.5 * R[o + 4];
      drawDot(c, R[o + 7] > 0.55 ? sc : s, x, y, r * 1.6, a);
    }
    c.globalAlpha = 1;
  },
  lightning(c, L, U, t) {
    const { w, h, p, rnd: R } = L;
    const sp = getGlowSprite(L.color);
    const coreCol = mixHex(L.color, '#ffffff', 0.82);
    const cadence = 1.6 + p.flicker * 3.8;
    const n = clamp(Math.round(p.density * (2 + (w * h) / (U * U) / 5500)), 1, 14);
    c.lineCap = 'round';
    c.lineJoin = 'round';
    for (let i = 0; i < n; i++) {
      const o = i * 8;
      const slotFloat = t * cadence * (0.65 + R[o] * 0.7) + R[o + 1] * 17;
      const slot = Math.floor(slotFloat);
      const frac = slotFloat - slot;
      if (frac > 0.36) continue;
      const flash = Math.sin((frac / 0.36) * Math.PI);
      const rndAt = (k: number) => R[(slot * 37 + i * 19 + k * 13) % 4000];
      if (rndAt(0) > 0.42 + p.flicker * 0.48) continue;

      const x0 = w * (0.14 + 0.72 * rndAt(1));
      const y0 = h * (0.14 + 0.72 * rndAt(2));
      const ang = rndAt(3) * TAU;
      const len = Math.min(w, h) * (0.28 + 0.42 * rndAt(4));
      const x1 = clamp(x0 + Math.cos(ang) * len, w * 0.06, w * 0.94);
      const y1 = clamp(y0 + Math.sin(ang) * len, h * 0.06, h * 0.94);

      const segs = 7;
      const pts: Array<[number, number]> = [[x0, y0]];
      const nx = -(y1 - y0) / Math.max(1, len);
      const ny = (x1 - x0) / Math.max(1, len);
      for (let s = 1; s < segs; s++) {
        const u = s / segs;
        const jit = (rndAt(10 + s) - 0.5) * Math.min(w, h) * 0.16;
        pts.push([x0 + (x1 - x0) * u + nx * jit, y0 + (y1 - y0) * u + ny * jit]);
      }
      pts.push([x1, y1]);

      drawDot(c, sp, (x0 + x1) / 2, (y0 + y1) / 2, len * 0.55, flash * 0.28);
      drawDot(c, sp, x0, y0, 8 * U * p.size, flash * 0.7);
      drawDot(c, sp, x1, y1, 8 * U * p.size, flash * 0.7);

      c.globalAlpha = flash * 0.55;
      c.strokeStyle = L.color;
      c.lineWidth = Math.max(1.5 * U, 3.2 * U * p.size);
      c.beginPath();
      pts.forEach(([px, py], idx) => (idx === 0 ? c.moveTo(px, py) : c.lineTo(px, py)));
      c.stroke();

      c.globalAlpha = flash * 0.95;
      c.strokeStyle = coreCol;
      c.lineWidth = Math.max(0.7 * U, 1.15 * U * p.size);
      c.stroke();
    }
    c.globalAlpha = 1;
  },
  shadows(c, L, U, t) {
    const { w, h, p, rnd: R } = L;
    const sDark = getGlowSprite(mixHex(L.color, '#000000', 0.72));
    const sTint = getGlowSprite(L.color);
    const n = clamp(Math.round(4 + p.density * 6), 4, 48);
    const pulse = 0.75 + 0.25 * p.flicker * Math.sin(t * 1.4 + L.ph[0]);
    for (let i = 0; i < n; i++) {
      const o = i * 8;
      const cx = w * (0.18 + 0.64 * R[o]) + Math.sin(t * (0.28 + R[o + 1] * 0.3) + R[o + 2] * TAU) * w * 0.14;
      const cy = h * (0.18 + 0.64 * R[o + 3]) + Math.cos(t * (0.24 + R[o + 4] * 0.3) + R[o + 5] * TAU) * h * 0.14;
      const r = Math.min(w, h) * (0.18 + 0.22 * R[o + 6]) * p.size * (0.9 + 0.1 * Math.sin(t * 1.1 + R[o + 7] * TAU));
      drawDot(c, R[o + 7] < 0.7 ? sDark : sTint, cx, cy, r, (0.34 + 0.22 * R[o + 2]) * pulse);
    }

    const nt = clamp(Math.round(4 + p.density * 4), 3, 24);
    c.strokeStyle = mixHex(L.color, '#000000', 0.75);
    c.lineCap = 'round';
    for (let i = 0; i < nt; i++) {
      const o = (i + 60) * 8;
      const ox = w * (0.25 + 0.5 * R[o]);
      const oy = h * (0.25 + 0.5 * R[o + 1]);
      const ang = R[o + 2] * TAU + Math.sin(t * 0.45 + R[o + 3] * TAU) * 0.65;
      const len = Math.min(w, h) * (0.22 + 0.24 * R[o + 4]) * p.size;
      c.globalAlpha = (0.38 + 0.22 * Math.sin(t * 1.2 + R[o + 5] * TAU)) * pulse;
      c.lineWidth = Math.max(1.2 * U, 4.5 * U * p.size * (0.6 + 0.5 * R[o + 6]));
      c.beginPath();
      c.moveTo(ox, oy);
      c.quadraticCurveTo(
        ox + Math.cos(ang + 0.55) * len * 0.55,
        oy + Math.sin(ang + 0.55) * len * 0.55,
        ox + Math.cos(ang) * len,
        oy + Math.sin(ang) * len
      );
      c.stroke();
    }
    c.globalAlpha = 1;
  },
  bolt(c, L, U, t) {
    const { w, h, p, rnd: R } = L;
    const st = boltStrikeState(L, t);
    if (st.flash <= 0.005) return;
    const { slot, flash } = st;
    const rndAt = (idx: number) => R[(slot * 53 + idx * 17) % 4000];
    const sp = getGlowSprite(L.color);
    const spWhite = getGlowSprite('#ffffff');
    const coreCol = mixHex(L.color, '#ffffff', 0.9);

    const ang = (p.direction * Math.PI) / 180;
    const fx = Math.cos(ang);
    const fy = Math.sin(ang);
    const pxVec = -fy;
    const pyVec = fx;

    const span = Math.hypot(w * fx, h * fy) || Math.min(w, h);
    const perpSpan = Math.hypot(w * pxVec, h * pyVec) || Math.min(w, h);
    const off0 = (rndAt(1) - 0.5) * perpSpan * 0.42;
    const off1 = (rndAt(2) - 0.5) * perpSpan * 0.42;
    const x0 = clamp(w * 0.5 - fx * span * 0.43 + pxVec * off0, w * 0.05, w * 0.95);
    const y0 = clamp(h * 0.5 - fy * span * 0.43 + pyVec * off0, h * 0.05, h * 0.95);
    const x1 = clamp(w * 0.5 + fx * span * 0.43 + pxVec * off1, w * 0.05, w * 0.95);
    const y1 = clamp(h * 0.5 + fy * span * 0.43 + pyVec * off1, h * 0.05, h * 0.95);

    const turns = clamp(Math.round(3 + p.strength * 7), 3, 28);
    const zigAmp = Math.min(w, h) * (0.025 + p.strength * 0.115);
    const mainPts: Array<[number, number]> = [[x0, y0]];
    const dx = x1 - x0;
    const dy = y1 - y0;
    const dLen = Math.hypot(dx, dy) || 1;
    const nx = -dy / dLen;
    const ny = dx / dLen;

    for (let s = 1; s < turns; s++) {
      const u = s / turns;
      const sign = s % 2 === 0 ? 1 : -1;
      const mag = (0.35 + 0.65 * rndAt(10 + s)) * zigAmp * sign;
      const along = (rndAt(50 + s) - 0.5) * (0.28 / turns);
      const uu = clamp(u + along, 0.02, 0.98);
      mainPts.push([x0 + dx * uu + nx * mag, y0 + dy * uu + ny * mag]);
    }
    mainPts.push([x1, y1]);

    const thinBase = Math.max(0.45 * U, 0.95 * U * p.size);
    const strokeBolt = (pts: Array<[number, number]>, widthScale: number, alphaScale: number) => {
      if (pts.length < 2) return;
      c.lineCap = 'round';
      c.lineJoin = 'miter';
      c.globalAlpha = clamp(flash * 0.42 * alphaScale, 0, 1);
      c.strokeStyle = L.color;
      c.lineWidth = Math.max(1.1 * U, thinBase * 3.1 * widthScale);
      c.beginPath();
      pts.forEach(([px, py], idx) => (idx === 0 ? c.moveTo(px, py) : c.lineTo(px, py)));
      c.stroke();

      c.globalAlpha = clamp(flash * 0.72 * alphaScale, 0, 1);
      c.lineWidth = Math.max(0.75 * U, thinBase * 1.65 * widthScale);
      c.stroke();

      c.globalAlpha = clamp(flash * 0.98 * alphaScale, 0, 1);
      c.strokeStyle = coreCol;
      c.lineWidth = Math.max(0.4 * U, thinBase * 0.78 * widthScale);
      c.stroke();
    };

    // Ramificaciones proporcionales a density (y sub-ramas cuando hay muchas)
    const branchCount = clamp(Math.round(p.density * 2.6), 0, 14);
    const subBranchSegs = clamp(Math.round(3 + p.strength * 2), 3, 9);
    for (let b = 0; b < branchCount; b++) {
      if (mainPts.length < 3) break;
      const vIdx = clamp(1 + Math.floor(rndAt(100 + b * 7) * (mainPts.length - 2)), 1, mainPts.length - 2);
      const [bx0, by0] = mainPts[vIdx];
      const side = rndAt(101 + b * 7) > 0.5 ? 1 : -1;
      const forkAng = ang + side * (0.42 + rndAt(102 + b * 7) * 0.62);
      const forkLen = dLen * (0.22 + 0.34 * rndAt(103 + b * 7));
      const bfx = Math.cos(forkAng);
      const bfy = Math.sin(forkAng);
      const bnx = -bfy;
      const bny = bfx;
      const bPts: Array<[number, number]> = [[bx0, by0]];
      for (let s = 1; s <= subBranchSegs; s++) {
        const u = s / subBranchSegs;
        const mag = (rndAt(140 + b * 19 + s) - 0.5) * zigAmp * 0.75 * (1 - u * 0.25);
        bPts.push([bx0 + bfx * forkLen * u + bnx * mag, by0 + bfy * forkLen * u + bny * mag]);
      }
      strokeBolt(bPts, 0.58, 0.88);
      drawDot(c, sp, bx0, by0, thinBase * 5.2, flash * 0.65);

      if (p.density >= 1.4 && b % 2 === 0 && bPts.length >= 3) {
        const subIdx = Math.max(1, Math.floor(bPts.length * 0.5));
        const [sx0, sy0] = bPts[subIdx];
        const twigAng = forkAng - side * (0.4 + rndAt(104 + b * 7) * 0.5);
        const twigLen = forkLen * (0.45 + 0.25 * rndAt(105 + b * 7));
        const tx = Math.cos(twigAng);
        const ty = Math.sin(twigAng);
        const tPts: Array<[number, number]> = [
          [sx0, sy0],
          [
            sx0 + tx * twigLen * 0.5 - ty * zigAmp * 0.22 * side,
            sy0 + ty * twigLen * 0.5 + tx * zigAmp * 0.22 * side,
          ],
          [sx0 + tx * twigLen, sy0 + ty * twigLen],
        ];
        strokeBolt(tPts, 0.38, 0.68);
      }
    }

    // Rayo principal
    strokeBolt(mainPts, 1, 1);

    // Puntos de impacto e inicio
    drawDot(c, spWhite, x0, y0, thinBase * 6, flash * 0.75);
    drawDot(c, sp, x1, y1, thinBase * 9, flash * 0.85);
    drawDot(c, spWhite, x1, y1, thinBase * 4, flash * 0.9);
    c.globalAlpha = 1;
  },
  void(c, L, U, t) {
    const { w, h, p, rnd: R } = L;
    const cx = w / 2;
    const cy = h / 2;
    const rx = w * 0.44;
    const ry = h * 0.44;
    const dir = p.reverse ? -1 : 1;
    const spGlow = getGlowSprite(L.color);
    const spRim = getGlowSprite(mixHex(L.color, '#ffffff', 0.45));
    const spDark = getGlowSprite('#05020a');
    const pulse = 0.84 + 0.16 * p.flicker * Math.sin(t * 3.4 + L.ph[0]);

    // Anillos de distorsión oscura en el borde
    const nArcs = clamp(Math.round(6 + p.density * 5), 4, 22);
    c.lineCap = 'round';
    for (let i = 0; i < nArcs; i++) {
      const o = i * 8;
      const a0 = t * dir * (0.7 + R[o] * 0.8) + R[o + 1] * TAU;
      const span = 0.45 + R[o + 2] * 0.9;
      const sc = 0.48 + R[o + 3] * 0.42;
      c.globalAlpha = (0.28 + 0.38 * R[o + 4]) * pulse;
      c.strokeStyle = i % 2 === 0 ? L.color : mixHex(L.color, '#ffffff', 0.55);
      c.lineWidth = Math.max(0.8 * U, (1.2 + R[o + 5] * 1.4) * U * p.size);
      c.beginPath();
      c.ellipse(cx, cy, rx * sc, ry * sc, 0, a0, a0 + span);
      c.stroke();
    }

    // Fragmentos y chispas absorbidos hacia el centro
    const n = clamp(Math.round(p.density * 28), 8, 120);
    for (let i = 0; i < n; i++) {
      const o = (i + 30) * 8;
      const u = (R[o] + t * (0.35 + R[o + 1] * 0.45)) % 1;
      const inv = 1 - u;
      const a = R[o + 2] * TAU + dir * u * (2.6 + R[o + 3] * 2.2);
      const px = cx + Math.cos(a) * rx * (0.12 + 0.92 * inv);
      const py = cy + Math.sin(a) * ry * (0.12 + 0.92 * inv);
      const r = U * (0.9 + R[o + 4] * 1.7) * p.size * (0.4 + 0.8 * inv);
      const alpha = Math.sin(Math.PI * u) * (0.5 + 0.5 * R[o + 5]) * pulse;
      drawDot(c, R[o + 6] > 0.65 ? spRim : spGlow, px, py, r * 2.1, alpha);
    }

    // Núcleo abisal
    drawDot(c, spGlow, cx, cy, Math.min(rx, ry) * 0.72 * p.size, 0.55 * pulse);
    c.globalCompositeOperation = 'source-over';
    drawDot(c, spDark, cx, cy, Math.min(rx, ry) * 0.45 * clamp(p.size, 0.6, 1.8), 0.95);
    c.globalCompositeOperation = L.blend === 'source-over' ? 'source-over' : 'lighter';
    c.globalAlpha = 1;
  },
  healing(c, L, U, t) {
    const { w, h, p, rnd: R } = L;
    const cx = w / 2;
    const cy = h / 2;
    const sp = getGlowSprite(L.color);
    const spWhite = getGlowSprite(mixHex(L.color, '#ffffff', 0.75));
    const pulse = 0.8 + 0.2 * p.flicker * Math.sin(t * 2.2 + L.ph[0]);

    // Halo central cálido
    drawDot(c, sp, cx, cy, Math.min(w, h) * 0.46, 0.34 * pulse);

    // Anillos expansivos concéntricos
    const nr = clamp(Math.round(2 + p.density * 1.6), 2, 7);
    c.strokeStyle = mixHex(L.color, '#ffffff', 0.45);
    for (let i = 0; i < nr; i++) {
      const u = (t * 0.42 + i / nr) % 1;
      const rw = w * 0.46 * u;
      const rh = h * 0.46 * u;
      c.globalAlpha = Math.sin(Math.PI * u) * 0.55 * pulse;
      c.lineWidth = Math.max(0.7 * U, 1.5 * U * p.size * (1 - u * 0.45));
      c.beginPath();
      c.ellipse(cx, cy, rw, rh, 0, 0, TAU);
      c.stroke();
    }

    // Motas y pequeños destellos en cruz ascendentes
    const n = clamp(Math.round(p.density * 24), 6, 110);
    for (let i = 0; i < n; i++) {
      const o = i * 8;
      const u = (R[o] + t * (0.28 + R[o + 1] * 0.3)) % 1;
      const a = R[o + 2] * TAU;
      const radFrac = 0.15 + 0.75 * Math.sqrt(R[o + 3]);
      const px = cx + Math.cos(a) * w * 0.42 * radFrac + Math.sin(t * 1.6 + R[o + 4] * TAU) * 4 * U;
      const py = cy + Math.sin(a) * h * 0.42 * radFrac + (0.5 - u) * h * 0.34;
      const alpha = Math.sin(Math.PI * u) * (0.45 + 0.55 * R[o + 5]) * pulse;
      const r = U * (1.1 + R[o + 6] * 1.6) * p.size;
      drawDot(c, R[o + 7] > 0.6 ? spWhite : sp, px, py, r * 2.2, alpha);
      if (R[o + 7] > 0.82 && alpha > 0.25) {
        const cr = r * 2.1;
        c.globalAlpha = alpha * 0.85;
        c.strokeStyle = '#ffffff';
        c.lineWidth = Math.max(0.5 * U, 0.7 * U * p.size);
        c.beginPath();
        c.moveTo(px - cr, py);
        c.lineTo(px + cr, py);
        c.moveTo(px, py - cr);
        c.lineTo(px, py + cr);
        c.stroke();
      }
    }
    c.globalAlpha = 1;
  },
  spore(c, L, U, t) {
    const { w, h, p, rnd: R } = L;
    const sp = getGlowSprite(L.color);
    const spAlt = getGlowSprite(mixHex(L.color, '#d8ff66', 0.45));
    const n = clamp(Math.round((p.density * (w * h)) / (U * U) / 560), 8, 180);
    for (let i = 0; i < n; i++) {
      const o = i * 8;
      const bx = R[o] * w + t * p.wind * 18 * U + Math.sin(t * (0.45 + R[o + 1] * 0.55) + R[o + 2] * TAU) * 14 * U;
      const by = R[o + 3] * h - t * (3.5 + R[o + 4] * 5.5) * U + Math.cos(t * (0.4 + R[o + 5] * 0.5) + R[o + 6] * TAU) * 9 * U;
      const x = mod(bx, w);
      const y = mod(by, h);
      const bio = 0.5 + 0.5 * Math.sin(t * (1.4 + R[o + 5] * 2.4) + R[o + 7] * TAU);
      const a = 0.25 + 0.65 * Math.pow(bio, 1.4 - p.flicker * 0.6);
      const r = U * (1.1 + R[o + 6] * 2.1) * p.size * (0.8 + 0.4 * bio);
      const sprite = R[o + 7] > 0.68 ? spAlt : sp;
      drawDot(c, sprite, x, y, r * 2.4, a * 0.55);
      drawDot(c, sprite, x, y, r * 0.85, a);
    }
    c.globalAlpha = 1;
  },
  waterfall(c, L, U, t, baseImg) {
    const { w, h, p, rnd: R } = L;
    const ang = (p.direction * Math.PI) / 180;
    const fx = Math.cos(ang);
    const fy = Math.sin(ang);
    const pxVec = -fy;
    const pyVec = fx;
    const base = L.base || baseImg;
    if (base) {
      const bw = (base as HTMLImageElement).naturalWidth || (base as HTMLCanvasElement).width;
      const bh = (base as HTMLImageElement).naturalHeight || (base as HTMLCanvasElement).height;
      if (bw && bh) {
        const sp = 18 * U;
        const wl = 14 * U * p.size;
        const k = TAU / wl;
        const amp = 1.9 * U * p.strength;
        const cs = Math.max(2.3 * U, Math.sqrt((w * h) / 2800));
        const nx = Math.ceil(w / cs);
        const ny = Math.ceil(h / cs);
        c.globalCompositeOperation = 'source-over';
        c.globalAlpha = 1;
        for (let j = 0; j < ny; j++) {
          for (let i = 0; i < nx; i++) {
            const x = i * cs;
            const y = j * cs;
            const xi = L.x + x + cs / 2;
            const yi = L.y + y + cs / 2;
            const sc = xi * fx + yi * fy;
            const q = xi * pxVec + yi * pyVec;
            const rush = amp * (Math.sin(k * sc * 0.8 - k * sp * t + q * k * 0.6 + L.ph[0]) + 0.5 * Math.sin(k * 2.2 * q - t * 4.5 + L.ph[1]));
            const side = amp * 0.45 * Math.sin(k * 1.4 * sc - k * sp * 0.9 * t + L.ph[2]);
            const dx = rush * fx + side * pxVec;
            const dy = rush * fy + side * pyVec;
            const sx = clamp(L.x + x + dx, 0, Math.max(0, bw - cs));
            const sy = clamp(L.y + y + dy, 0, Math.max(0, bh - cs));
            c.drawImage(base, sx, sy, cs, cs, x, y, cs + 0.75, cs + 0.75);
          }
        }
      }
    }

    c.globalCompositeOperation = 'source-over';
    c.globalAlpha = 0.14;
    c.fillStyle = L.color;
    c.fillRect(0, 0, w, h);

    const Lf = Math.abs(fx) * w + Math.abs(fy) * h;
    const Wl = Math.abs(fy) * w + Math.abs(fx) * h;
    const spFoam = getGlowSprite(mixHex(L.color, '#ffffff', 0.78));
    const spMist = getGlowSprite(mixHex(L.color, '#ffffff', 0.62));
    const foamWhite = mixHex(L.color, '#ffffff', 0.86);

    // Corrientes rápidas de espuma blanca cayendo aceleradas
    c.globalCompositeOperation = 'lighter';
    c.strokeStyle = foamWhite;
    c.lineCap = 'round';
    const nStreams = clamp(Math.round(p.density * (14 + (w * h) / (U * U) / 650)), 10, 140);
    for (let i = 0; i < nStreams; i++) {
      const o = i * 8;
      const spd = 0.75 + R[o + 1] * 0.65;
      const u = (R[o] + t * spd) % 1;
      const accelU = u * (0.65 + 0.35 * u);
      const s0 = (accelU - 0.5) * Lf * 0.92;
      const q0 = (R[o + 2] - 0.5) * Wl * 0.78 + Math.sin(u * 5 + R[o + 3] * TAU) * 2.5 * U;
      const x = w / 2 + s0 * fx + q0 * pxVec;
      const y = h / 2 + s0 * fy + q0 * pyVec;
      const len = U * (10 + R[o + 4] * 18) * p.size * (0.7 + 0.6 * u);
      const a = Math.sin(Math.PI * u) * (0.22 + 0.45 * R[o + 5]);
      c.globalAlpha = a;
      c.lineWidth = Math.max(0.6 * U, U * (0.9 + R[o + 6] * 1.7) * p.size);
      c.beginPath();
      c.moveTo(x - fx * len * 0.5, y - fy * len * 0.5);
      c.lineTo(x + fx * len * 0.5, y + fy * len * 0.5);
      c.stroke();
    }

    // Nube turbulenta de espuma y rocío en la base del salto (extremo final de dirección)
    const splashS = Lf * 0.36;
    const splashCx = w / 2 + fx * splashS;
    const splashCy = h / 2 + fy * splashS;
    const nMist = clamp(Math.round(6 + p.density * 8), 5, 32);
    for (let i = 0; i < nMist; i++) {
      const o = (i + 150) * 8;
      const u = (t * (0.35 + R[o] * 0.4) + R[o + 1]) % 1;
      const spread = (R[o + 2] - 0.5) * Wl * (0.45 + 0.45 * u);
      const push = (u - 0.25) * Lf * 0.14;
      const mx = splashCx + pxVec * spread + fx * push + Math.sin(t * 2.2 + R[o + 3] * TAU) * 3 * U;
      const my = splashCy + pyVec * spread + fy * push + Math.cos(t * 2 + R[o + 4] * TAU) * 3 * U;
      const mr = Math.min(w, h) * (0.1 + 0.14 * R[o + 5]) * p.size * (0.7 + 0.6 * u);
      const ma = Math.sin(Math.PI * u) * (0.28 + 0.24 * R[o + 6]);
      drawDot(c, spMist, mx, my, mr, ma);
    }

    // Gotas de rocío que rebotan en el impacto
    const nDrops = clamp(Math.round(p.density * 18), 6, 64);
    for (let i = 0; i < nDrops; i++) {
      const o = (i + 210) * 8;
      const u = (t * (0.9 + R[o] * 0.8) + R[o + 1]) % 1;
      const spread = (R[o + 2] - 0.5) * Wl * 0.82;
      const bounce = -Math.sin(Math.PI * u) * U * (5 + R[o + 3] * 11) * p.size;
      const sideBounce = (R[o + 4] - 0.5) * U * 12 * u;
      const dx = splashCx + pxVec * (spread + sideBounce) + fx * bounce;
      const dy = splashCy + pyVec * (spread + sideBounce) + fy * bounce;
      const r = U * (0.8 + R[o + 5] * 1.4) * p.size * (1 - u * 0.4);
      drawDot(c, spFoam, dx, dy, r * 1.8, Math.sin(Math.PI * u) * 0.72);
    }

    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
  },
  torch(c, L, U, t) {
    const { w, h, p, rnd: R } = L;
    const cx = w * 0.5;
    const cy = h * 0.66;
    const m = Math.min(w, h);
    const sc = p.size;
    const f = flick(L, t);
    const ag = 0.25 + 0.75 * p.flicker;
    const windShift = p.wind * m * 0.34;

    const colMain = L.color;
    const colHot = mixHex(colMain, '#fff9d6', 0.82);
    const colMid = mixHex(colMain, '#ffae2b', 0.48);
    const colDeep = mixHex(colMain, '#b81a00', 0.62);

    const sDeep = getGlowSprite(colDeep);
    const sMid = getGlowSprite(colMid);
    const sHot = getGlowSprite(colHot);
    const sSmoke = getGlowSprite('#241e1c');

    // 1. Soporte metálico / cabeza embreada de antorcha
    c.globalCompositeOperation = 'source-over';
    const cupR = m * 0.14 * clamp(0.75 + 0.25 * sc, 0.7, 1.3);
    c.fillStyle = '#251a14';
    c.strokeStyle = '#120d0a';
    c.lineWidth = Math.max(0.7 * U, cupR * 0.24);
    c.beginPath();
    c.arc(cx, cy, cupR, 0, TAU);
    c.fill();
    c.stroke();

    // Brasa anular en la cabeza de la antorcha
    c.strokeStyle = colMid;
    c.globalAlpha = 0.65 + 0.25 * Math.max(0, f * ag);
    c.lineWidth = Math.max(0.5 * U, cupR * 0.22);
    c.beginPath();
    c.arc(cx, cy, cupR * 0.72, 0, TAU);
    c.stroke();
    c.globalAlpha = 1;

    // 2. Lenguas de fuego apretadas y rápidas azotadas por el viento
    c.globalCompositeOperation = 'lighter';
    drawDot(c, sDeep, cx + windShift * 0.12, cy - m * 0.08 * sc, m * 0.3 * sc * (1 + 0.08 * f * ag), 0.55);

    const nTongues = clamp(Math.round(5 + 3 * p.density), 4, 14);
    const flameH = m * 0.46 * sc;
    const flameW = m * 0.16 * sc;
    for (let i = 0; i < nTongues; i++) {
      const o = i * 8 + 40;
      const per = 0.48 + R[o] * 0.45;
      const ph = (t / per + R[o + 1]) % 1;
      const bx = cx + (R[o + 2] - 0.5) * cupR * 0.7;
      const by = cy - cupR * 0.15;
      const fh = flameH * (0.68 + 0.52 * R[o + 3]) * (0.85 + 0.28 * Math.sin(ph * Math.PI));
      const fw = flameW * (0.7 + 0.5 * R[o + 4]) * (1 - ph * 0.2);
      const sway =
        Math.sin(t * (7 + R[o + 5] * 5) + R[o + 6] * TAU) * fw * (0.8 + 1.15 * ag) +
        windShift * (0.75 + 0.45 * R[o + 7]);
      const tipX = bx + sway;
      const tipY = by - fh;

      c.save();
      const fg = c.createLinearGradient(bx, by, tipX, tipY);
      fg.addColorStop(0, colDeep);
      fg.addColorStop(0.45, colMid);
      fg.addColorStop(1, 'rgba(255, 80, 10, 0)');
      c.fillStyle = fg;
      c.globalAlpha = 0.72 * (0.78 + 0.22 * Math.sin(ph * Math.PI));
      c.beginPath();
      c.moveTo(bx - fw * 0.5, by);
      c.quadraticCurveTo(bx - fw * 0.68 + sway * 0.3, by - fh * 0.42, tipX, tipY);
      c.quadraticCurveTo(bx + fw * 0.68 + sway * 0.3, by - fh * 0.42, bx + fw * 0.5, by);
      c.closePath();
      c.fill();

      c.fillStyle = colHot;
      c.globalAlpha = 0.6 * (0.75 + 0.25 * Math.sin(ph * Math.PI));
      c.beginPath();
      c.moveTo(bx - fw * 0.25, by);
      c.quadraticCurveTo(bx - fw * 0.3 + sway * 0.2, by - fh * 0.3, bx + sway * 0.42, by - fh * 0.62);
      c.quadraticCurveTo(bx + fw * 0.3 + sway * 0.2, by - fh * 0.3, bx + fw * 0.25, by);
      c.closePath();
      c.fill();
      c.restore();
    }

    drawDot(c, sHot, cx + windShift * 0.1, cy - m * 0.08 * sc, m * 0.13 * sc * (1 + 0.12 * f * ag), 0.85);

    // 3. Chispas arrastradas por el viento y rastro sutil de humo
    const nSparks = clamp(Math.round(8 * p.density), 3, 30);
    for (let i = 0; i < nSparks; i++) {
      const o = i * 8 + 180;
      const u = (t / (0.85 + R[o] * 0.9) + R[o + 1]) % 1;
      const sx = cx + (R[o + 2] - 0.5) * cupR + windShift * u * 1.9 + Math.sin(u * 8 + R[o + 3] * TAU) * m * 0.05;
      const sy = cy - u * m * (0.5 + 0.32 * R[o + 4]) * Math.min(1.35, 0.7 + 0.3 * sc);
      const sr = Math.max(0.6 * U, m * 0.014 * sc * (1 - u * 0.6));
      drawDot(c, sHot, sx, sy, sr * 2.1, Math.min(1, u * 10) * Math.pow(1 - u, 1.3));
    }

    c.globalCompositeOperation = 'source-over';
    const nSmoke = clamp(Math.round(3 * Math.min(2, p.density)), 2, 7);
    for (let i = 0; i < nSmoke; i++) {
      const o = i * 8 + 260;
      const u = (t / (1.8 + R[o] * 1.2) + R[o + 1]) % 1;
      const sx = cx + windShift * (0.55 + u * 1.4) + Math.sin(u * 4 + R[o + 2] * TAU) * m * 0.05;
      const sy = cy - m * (0.24 + u * 0.38) * Math.min(1.3, 0.75 + 0.25 * sc);
      const sr = m * (0.055 + 0.095 * u) * Math.min(1.25, 0.75 + 0.25 * sc);
      drawDot(c, sSmoke, sx, sy, sr, Math.min(1, u * 6) * Math.pow(1 - u, 1.6) * 0.22);
    }
    c.globalAlpha = 1;
  },
  heatwave(c, L, U, t, baseImg) {
    const { w, h, p, rs } = L;
    const base = L.base || baseImg;
    if (base) {
      const cvp = c.canvas;
      const wpx = cvp.width;
      const hpx = cvp.height;
      const bw = (base as HTMLImageElement).naturalWidth || (base as HTMLCanvasElement).width;
      const bh = (base as HTMLImageElement).naturalHeight || (base as HTMLCanvasElement).height;
      if (bw && bh) {
        const ang = (p.direction * Math.PI) / 180;
        const fx = Math.cos(ang);
        const fy = Math.sin(ang);
        const wl = 14 * U * p.size;
        const k1 = TAU / wl;
        const k2 = TAU / (wl * 0.47);
        const turb = 1.8 + p.flicker * 3.4;
        const amp = 1.65 * U * p.strength;
        c.globalCompositeOperation = 'source-over';
        c.globalAlpha = 1;
        const n = clamp(Math.round(hpx / 1.8), 10, 240);
        const sh = h / n;
        for (let i = 0; i < n; i++) {
          const y = i * sh;
          const yi = clamp(L.y + y, 0, Math.max(0, bh - sh));
          const drift = t * turb * 2.2;
          const dx =
            amp *
            (Math.sin(yi * k1 - drift * fy + L.ph[0]) +
              0.62 * Math.sin(yi * k2 - drift * 1.45 + L.ph[1]));
          c.drawImage(
            base,
            clamp(L.x + dx, 0, Math.max(0, bw - w)),
            yi,
            Math.min(w, bw),
            Math.min(sh, bh - yi),
            0,
            y,
            w,
            sh + 0.65 / rs
          );
        }
        const tmp = L.tmp || (L.tmp = document.createElement('canvas'));
        if (tmp.width !== wpx || tmp.height !== hpx) {
          tmp.width = wpx;
          tmp.height = hpx;
        }
        const tc = tmp.getContext('2d')!;
        tc.setTransform(1, 0, 0, 1, 0, 0);
        tc.clearRect(0, 0, wpx, hpx);
        tc.drawImage(cvp, 0, 0);
        c.save();
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.clearRect(0, 0, wpx, hpx);
        const nc = clamp(Math.round(wpx / 2.2), 10, 240);
        const cw = wpx / nc;
        const k3 = TAU / (wl * 0.85);
        const k4 = TAU / (wl * 0.42);
        for (let j = 0; j < nc; j++) {
          const x = j * cw;
          const xi = L.x + x / rs;
          const drift = t * turb * 2.1;
          const dy =
            amp *
            0.7 *
            rs *
            (Math.sin(xi * k3 - drift * fx + L.ph[2]) +
              0.55 * Math.sin(xi * k4 + drift * 1.2 + L.ph[0]));
          c.drawImage(tmp, x, 0, cw, hpx, x, dy, cw + 1, hpx);
        }
        c.restore();
      }
    }
    // Sútil refracción cálida en el aire
    c.globalCompositeOperation = 'lighter';
    c.globalAlpha = 0.045 + 0.03 * p.flicker * (0.5 + 0.5 * Math.sin(t * 2.4 + L.ph[0]));
    c.fillStyle = L.color;
    c.fillRect(0, 0, w, h);
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
  },
  steam(c, L, U, t) {
    const { w, h, p, rnd: R } = L;
    const ang = (p.direction * Math.PI) / 180;
    const fx = Math.cos(ang);
    const fy = Math.sin(ang);
    const pxVec = -fy;
    const pyVec = fx;
    const spMain = getGlowSprite(L.color);
    const spBright = getGlowSprite(mixHex(L.color, '#ffffff', 0.65));

    const Lf = Math.abs(fx) * w + Math.abs(fy) * h;
    const Wl = Math.abs(fy) * w + Math.abs(fx) * h;
    const ox = w / 2 - fx * Lf * 0.36;
    const oy = h / 2 - fy * Lf * 0.36;

    // Bocanadas de vapor a presión que nacen estrechas y se expanden rápido
    const n = clamp(Math.round(p.density * (12 + (w * h) / (U * U) / 1800)), 8, 96);
    const pressure = 0.72 + 0.28 * p.flicker * Math.sin(t * 3.1 + L.ph[0]);
    for (let i = 0; i < n; i++) {
      const o = i * 8;
      const per = 1.6 + R[o] * 1.6;
      const u = (t / per + R[o + 1]) % 1;
      const jet = Math.pow(u, 0.76);
      const dist = jet * Lf * 0.78;
      const cone = (R[o + 2] - 0.5) * Wl * (0.1 + 0.68 * Math.pow(u, 0.85));
      const curl = Math.sin(u * 5.5 + t * 2.4 + R[o + 3] * TAU) * Math.min(w, h) * 0.08 * u;
      const x = ox + fx * dist + pxVec * (cone + curl) + p.wind * u * w * 0.38;
      const y = oy + fy * dist + pyVec * (cone + curl);
      const r = Math.min(w, h) * (0.07 + 0.25 * Math.pow(u, 0.8)) * p.size * (0.75 + 0.5 * R[o + 4]);
      const a = Math.min(1, u * 9) * Math.pow(1 - u, 1.55) * (0.28 + 0.24 * R[o + 5]) * pressure;
      drawDot(c, u < 0.25 ? spBright : spMain, x, y, r, a);
    }

    // Microgotas de condensación cerca de la boquilla
    const nd = clamp(Math.round(p.density * 8), 3, 28);
    for (let i = 0; i < nd; i++) {
      const o = (i + 120) * 8;
      const u = (t * (1.2 + R[o] * 0.8) + R[o + 1]) % 1;
      const dist = u * Lf * 0.34;
      const cone = (R[o + 2] - 0.5) * Wl * (0.06 + 0.22 * u);
      const x = ox + fx * dist + pxVec * cone + p.wind * u * w * 0.16;
      const y = oy + fy * dist + pyVec * cone;
      const r = U * (0.7 + R[o + 3] * 1.1) * p.size;
      drawDot(c, spBright, x, y, r * 1.6, Math.sin(Math.PI * u) * 0.65);
    }
    c.globalAlpha = 1;
  },
  sunbeams(c, L, U, t) {
    const { w, h, p, rnd: R } = L;
    const ang = (p.direction * Math.PI) / 180;
    const fx = Math.cos(ang);
    const fy = Math.sin(ang);
    const pxVec = -fy;
    const pyVec = fx;
    const span = Math.abs(fx) * w + Math.abs(fy) * h;
    const perpSpan = Math.abs(fy) * w + Math.abs(fx) * h;
    const sp = getGlowSprite(L.color);
    const spCore = getGlowSprite(mixHex(L.color, '#ffffff', 0.65));

    const [cr, cg, cb] = hexRgb(L.color);
    const nBeams = clamp(Math.round(3 + p.density * 4.5), 2, 16);
    for (let i = 0; i < nBeams; i++) {
      const o = i * 8;
      const q0 = (R[o] - 0.5) * perpSpan * 0.85 + Math.sin(t * (0.28 + R[o + 1] * 0.25) + R[o + 2] * TAU) * 8 * U;
      const bw = Math.max(8 * U, perpSpan * (0.06 + R[o + 3] * 0.11)) * p.size;
      const len = span * (0.95 + R[o + 4] * 0.35);
      const shim = 0.55 + 0.45 * Math.sin(t * (0.65 + p.flicker * 1.1 + R[o + 5] * 0.7) + R[o + 6] * TAU);
      const alpha = (0.1 + 0.14 * R[o + 7]) * (0.45 + 0.55 * shim);

      c.save();
      c.translate(w / 2 + pxVec * q0, h / 2 + pyVec * q0);
      c.rotate(ang);
      const lg = c.createLinearGradient(-len * 0.5, 0, len * 0.5, 0);
      lg.addColorStop(0, `rgba(${cr},${cg},${cb},0)`);
      lg.addColorStop(0.2, `rgba(${cr},${cg},${cb},${alpha.toFixed(3)})`);
      lg.addColorStop(0.7, `rgba(${cr},${cg},${cb},${(alpha * 0.68).toFixed(3)})`);
      lg.addColorStop(1, `rgba(${cr},${cg},${cb},0)`);

      const wg = c.createLinearGradient(0, -bw, 0, bw);
      wg.addColorStop(0, 'rgba(255,255,255,0)');
      wg.addColorStop(0.5, `rgba(${cr},${cg},${cb},1)`);
      wg.addColorStop(1, 'rgba(255,255,255,0)');

      c.fillStyle = lg;
      c.globalAlpha = 0.85;
      c.beginPath();
      c.moveTo(-len * 0.52, -bw * 0.48);
      c.lineTo(len * 0.52, -bw * 1.15);
      c.lineTo(len * 0.52, bw * 1.15);
      c.lineTo(-len * 0.52, bw * 0.48);
      c.closePath();
      c.fill();

      c.globalAlpha = alpha * 0.65;
      c.fillStyle = wg;
      c.fillRect(-len * 0.42, -bw * 0.72, len * 0.84, bw * 1.44);
      c.restore();
    }

    // Motas iluminadas flotando dentro de los haces
    const nMotes = clamp(Math.round((p.density * (w * h)) / (U * U) / 900), 5, 110);
    for (let i = 0; i < nMotes; i++) {
      const o = (i + 30) * 8;
      const vx = (2 + R[o] * 3.5) * U;
      const x = mod(R[o + 1] * w + fx * vx * t * 0.6 + Math.sin(t * 0.5 + R[o + 2] * TAU) * 5 * U, w);
      const y = mod(R[o + 3] * h + fy * vx * t * 0.6 + Math.cos(t * 0.45 + R[o + 4] * TAU) * 5 * U, h);
      const gl = Math.pow(0.5 + 0.5 * Math.sin(t * (0.9 + R[o + 5]) + R[o + 6] * TAU), 2);
      const r = U * (0.8 + R[o + 7] * 1.2) * p.size;
      drawDot(c, R[o + 7] > 0.6 ? spCore : sp, x, y, r * 2, gl * 0.55);
    }
    c.globalAlpha = 1;
  },
  leaves(c, L, U, t) {
    const { w, h, p, rnd: R } = L;
    const ang = (p.direction * Math.PI) / 180;
    const dx = Math.cos(ang);
    const dy = Math.sin(ang);
    const palette = [
      L.color,
      mixHex(L.color, '#8f2d14', 0.45),
      mixHex(L.color, '#f2b84b', 0.5),
      mixHex(L.color, '#6b7d26', 0.45),
    ];
    const n = clamp(Math.round((p.density * (w * h)) / (U * U) / 950), 5, 95);
    c.globalCompositeOperation = 'source-over';
    c.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const o = i * 8;
      const spd = (10 + R[o + 1] * 14) * U;
      const flutter = Math.sin(t * (1.8 + p.flicker * 2.2 + R[o + 2]) + R[o + 3] * TAU);
      const x = mod(R[o] * w + (dx * spd + p.wind * 32 * U) * t + flutter * 9 * U, w);
      const y = mod(R[o + 4] * h + dy * spd * t + Math.cos(t * 1.3 + R[o + 5] * TAU) * 4 * U, h);
      const sz = U * (2.6 + R[o + 6] * 2.6) * p.size;
      const rot = R[o + 7] * TAU + t * (0.9 + p.flicker * 1.8) * (R[o + 2] > 0.5 ? 1 : -1) + flutter * 0.45;
      const tilt = 0.35 + 0.65 * Math.abs(Math.cos(t * (1.5 + R[o + 1]) + R[o + 3] * TAU));
      const leafCol = palette[i % palette.length];

      // Sombra suave bajo la hoja
      c.save();
      c.translate(x + 2 * U, y + 3 * U);
      c.rotate(rot);
      c.scale(1, tilt);
      c.globalAlpha = 0.22;
      c.fillStyle = '#090705';
      c.beginPath();
      c.moveTo(-sz, 0);
      c.quadraticCurveTo(0, -sz * 0.72, sz, 0);
      c.quadraticCurveTo(0, sz * 0.72, -sz, 0);
      c.fill();
      c.restore();

      // Hoja orgánica con nervio central
      c.save();
      c.translate(x, y);
      c.rotate(rot);
      c.scale(1, tilt);
      c.globalAlpha = 0.88;
      c.fillStyle = leafCol;
      c.beginPath();
      c.moveTo(-sz, 0);
      c.quadraticCurveTo(-sz * 0.1, -sz * 0.76, sz, 0);
      c.quadraticCurveTo(-sz * 0.1, sz * 0.76, -sz, 0);
      c.fill();

      c.strokeStyle = mixHex(leafCol, '#3b1d0c', 0.45);
      c.lineWidth = Math.max(0.4 * U, sz * 0.12);
      c.beginPath();
      c.moveTo(-sz * 1.15, 0);
      c.lineTo(sz * 0.78, 0);
      c.stroke();
      c.restore();
    }
    c.globalAlpha = 1;
  },
  cloudshadows(c, L, _U, t) {
    const { w, h, p, rnd: R } = L;
    const spDark = getGlowSprite(mixHex(L.color, '#000000', 0.55));
    const ang = (p.direction * Math.PI) / 180;
    const dx = Math.cos(ang);
    const dy = Math.sin(ang);
    const nClouds = clamp(Math.round(2 + p.density * 3.5), 2, 16);
    const spanW = w * 1.6;
    const spanH = h * 1.6;
    c.globalCompositeOperation = 'source-over';
    for (let i = 0; i < nClouds; i++) {
      const o = i * 8;
      const spd = 0.018 + R[o] * 0.022;
      const cx = mod(w * R[o + 1] + dx * t * w * spd + w * 0.3, spanW) - w * 0.3;
      const cy = mod(h * R[o + 2] + dy * t * h * spd + h * 0.3, spanH) - h * 0.3;
      const baseR = Math.min(w, h) * (0.22 + 0.18 * R[o + 3]) * p.size;
      const alpha = (0.18 + 0.16 * R[o + 4]) * (0.65 + 0.55 * p.flicker);
      // Cada nube se compone de 4 lóbulos solapados para siluetas irregulares reales
      for (let l = 0; l < 4; l++) {
        const lo = ((i * 5 + l) * 7 + 80) % 4000;
        const ox = (R[lo] - 0.5) * baseR * 1.45;
        const oy = (R[lo + 1] - 0.5) * baseR * 0.95;
        const lr = baseR * (0.65 + 0.55 * R[lo + 2]);
        drawDot(c, spDark, cx + ox, cy + oy, lr, alpha * (l === 0 ? 0.95 : 0.72));
      }
    }
    c.globalAlpha = 1;
  },
  fireflies(c, L, U, t) {
    const { w, h, p, rnd: R } = L;
    const sp = getGlowSprite(L.color);
    const spCore = getGlowSprite(mixHex(L.color, '#ffffff', 0.78));
    const n = clamp(Math.round((p.density * (w * h)) / (U * U) / 680), 6, 150);
    const rate = 0.35 + p.flicker * 0.95;
    for (let i = 0; i < n; i++) {
      const o = i * 8;
      const x = mod(
        R[o] * w +
          t * p.wind * 14 * U +
          Math.sin(t * (0.65 + R[o + 1] * 0.8) + R[o + 2] * TAU) * 18 * U +
          Math.cos(t * 0.35 + R[o + 3] * TAU) * 9 * U,
        w
      );
      const y = mod(
        R[o + 4] * h +
          Math.cos(t * (0.55 + R[o + 5] * 0.75) + R[o + 6] * TAU) * 14 * U +
          Math.sin(t * 0.3 + R[o + 2] * TAU) * 7 * U,
        h
      );
      // Pulso biológico realista: apagado la mayor parte del ciclo y destello cálido breve
      const blinkWave = Math.sin(t * rate * (0.7 + R[o + 7] * 0.9) + R[o + 1] * TAU);
      const a = Math.pow(Math.max(0, blinkWave), 5);
      if (a < 0.02) continue;
      const r = U * (1.2 + R[o + 3] * 1.4) * p.size * (0.75 + 0.45 * a);
      drawDot(c, sp, x, y, r * 3.1, a * 0.58);
      drawDot(c, spCore, x, y, r * 0.95, a * 0.95);
    }
    c.globalAlpha = 1;
  },
};

/* ---------- Layer Rendering ---------- */
export const haloBase = (L: AnimatorLayerRuntime) =>
  L.path ? Math.min(L.w, L.h) * 0.6 : Math.max(L.w, L.h);

export function boltStrikeState(L: AnimatorLayerRuntime, t: number) {
  const cadence = 0.28 + L.p.flicker * 0.72;
  const period = 2.4 / cadence;
  const ph = t / period + L.ph[0] * 0.13;
  const slot = Math.floor(ph);
  const frac = ph - slot;
  // El rayo permanece activo durante ~34% del ciclo con doble parpadeo eléctrico
  if (frac > 0.34) return { slot, flash: 0 };
  const u = frac / 0.34;
  const env = Math.sin(Math.min(1, u * 1.15) * Math.PI);
  const stutter = u > 0.24 && u < 0.36 ? 0.32 : u >= 0.36 && u < 0.56 ? 1.0 : 0.86;
  return { slot, flash: clamp(env * stutter, 0, 1) };
}

function boltHalo(
  target: CanvasRenderingContext2D,
  L: AnimatorLayerRuntime,
  k: number,
  offX: number,
  offY: number
) {
  const { flash } = boltStrikeState(L, L.clock);
  if (flash <= 0.005) return;
  const p = L.p;
  const x = (L.x + L.w / 2) * k + offX;
  const y = (L.y + L.h / 2) * k + offY;
  const r = haloBase(L) * p.halo * (0.85 + 0.25 * flash) * k;
  const a = clamp(0.42 * p.glowAmt * flash * Math.min(1.4, p.intensity), 0, 1);
  const sOuter = getGlowSprite(L.color);
  const sInner = getGlowSprite(mixHex(L.color, '#ffffff', 0.6));
  target.globalCompositeOperation = 'lighter';
  target.globalAlpha = a;
  target.drawImage(sOuter, x - r, y - r, r * 2, r * 2);
  target.globalAlpha = clamp(a * 0.85, 0, 1);
  target.drawImage(sInner, x - r * 0.45, y - r * 0.45, r * 0.9, r * 0.9);
  target.globalAlpha = 1;
  target.globalCompositeOperation = 'source-over';
}

function flameHalo(
  target: CanvasRenderingContext2D,
  L: AnimatorLayerRuntime,
  k: number,
  offX: number,
  offY: number
) {
  const t = L.clock;
  const p = L.p;
  const f = flick(L, t);
  const ag = 0.25 + 0.75 * p.flicker;
  const x = (L.x + L.w / 2) * k + offX;
  const cyFrac = L.type === 'campfire' ? 0.54 : L.type === 'torch' ? 0.66 : L.path ? 0.5 : 0.72;
  const y = (L.y + L.h * cyFrac) * k + offY;
  const r = haloBase(L) * p.halo * (1 + 0.07 * f * ag) * k;
  const a = clamp(
    0.3 * p.glowAmt * (0.82 + 0.5 * f * ag + 0.08 * Math.sin(t * 13 + L.ph[0]) * ag),
    0,
    1
  );
  const s = getGlowSprite(mixHex(L.color, '#ff7a1a', 0.3));
  target.globalCompositeOperation = 'lighter';
  target.globalAlpha = a;
  target.drawImage(s, x - r, y - r, r * 2, r * 2);
  target.globalAlpha = clamp(a * 0.7, 0, 1);
  target.drawImage(s, x - r * 0.42, y - r * 0.42, r * 0.84, r * 0.84);
  target.globalAlpha = 1;
  target.globalCompositeOperation = 'source-over';
}

export function renderAnimatorLayer(
  target: CanvasRenderingContext2D,
  L: AnimatorLayerRuntime,
  U: number,
  k: number,
  offX: number,
  offY: number,
  drawFn: EffectDrawFn | undefined,
  baseImg: CanvasImageSource | null
) {
  if (!drawFn) return;
  const px = L.x * k + offX;
  const py = L.y * k + offY;
  const dw = L.w * k;
  const dh = L.h * k;
  const tw = target.canvas.width;
  const th = target.canvas.height;
  const hasHalo =
    (L.type === 'flame' || L.type === 'campfire' || L.type === 'torch' || L.type === 'bolt') &&
    L.p.halo > 0;
  const hr = hasHalo ? Math.max(L.w, L.h) * Math.max(L.p.halo, 1) * 1.2 * k : 0;
  if (px + dw + hr < 0 || py + dh + hr < 0 || px - hr > tw || py - hr > th) return;
  if (hr > 0) {
    if (L.type === 'bolt') boltHalo(target, L, k, offX, offY);
    else flameHalo(target, L, k, offX, offY);
  }
  if (px + dw < 0 || py + dh < 0 || px > tw || py > th) return;
  const rs = Math.min(k, 2048 / Math.max(L.w, L.h));
  const wpx = Math.max(2, Math.round(L.w * rs));
  const hpx = Math.max(2, Math.round(L.h * rs));
  if (L.cv.width !== wpx || L.cv.height !== hpx) {
    L.cv.width = wpx;
    L.cv.height = hpx;
  }
  const c = L.cx;
  L.rs = rs;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalCompositeOperation = 'source-over';
  c.globalAlpha = 1;
  c.clearRect(0, 0, wpx, hpx);
  c.setTransform(wpx / L.w, 0, 0, hpx / L.h, 0, 0);
  c.globalCompositeOperation = L.blend === 'source-over' ? 'source-over' : 'lighter';
  drawFn(c, L, U, L.clock, baseImg);
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalAlpha = 1;
  c.globalCompositeOperation = 'destination-in';
  c.drawImage(getMask(L, wpx, hpx, U), 0, 0);
  c.globalCompositeOperation = 'source-over';
  const kk = L.p.intensity;
  target.globalCompositeOperation = L.blend;
  target.globalAlpha = Math.min(1, kk);
  target.drawImage(L.cv, px, py, dw, dh);
  if (kk > 1) {
    target.globalAlpha = Math.min(1, kk - 1);
    target.drawImage(L.cv, px, py, dw, dh);
  }
  target.globalAlpha = 1;
  target.globalCompositeOperation = 'source-over';
}

/* ---------- Layer Creation & Serialization ---------- */
let layerUid = 1;

export function initLayerRt(L: Omit<AnimatorLayerRuntime, 'rnd' | 'cv' | 'cx' | 'mask' | 'maskKey' | 'ph' | 'rs'>): AnimatorLayerRuntime {
  const rnd = makeRnd(L.seed);
  const cv = document.createElement('canvas');
  const cx = cv.getContext('2d')!;
  const rt: AnimatorLayerRuntime = {
    ...L,
    rnd,
    cv,
    cx,
    mask: null,
    maskKey: '',
    ph: [rnd[1] * TAU, rnd[2] * TAU, rnd[3] * TAU],
    rs: 1,
  };
  if (!rt.path && rt.pts) {
    updateBox(rt);
  }
  return rt;
}

export function createNewLayer(
  type: string,
  allTypes: Record<string, EffectTypeDef>,
  existingLayers: AnimatorLayerRuntime[],
  x: number,
  y: number,
  w: number,
  h: number,
  over?: {
    name?: string;
    soft?: number;
    shape?: 'ellipse' | 'rect';
    path?: AnimatorPathData;
    p?: Partial<AnimatorLayerParams>;
  }
): AnimatorLayerRuntime {
  const T = allTypes[type] || BUILTIN_TYPES.glow;
  const count = existingLayers.filter((l) => l.type === type).length;
  const shape = over?.shape ?? T.shape;
  const path = over?.path;
  const pts = path ? undefined : genPts(shape, x, y, w, h);
  const smooth = shape !== 'rect';
  return initLayerRt({
    id: layerUid++,
    type,
    name: over?.name || `${T.name} ${count + 1}`,
    x,
    y,
    w,
    h,
    shape,
    color: T.color,
    blend: T.blend,
    soft: over?.soft ?? T.soft,
    p: { ...BASE_PARAMS, ...T.p, ...(over?.p || {}) },
    visible: true,
    seed: (Math.random() * 1e9) | 0,
    clock: type === 'bolt' ? 0 : Math.random() * 30,
    path,
    pts,
    smooth,
  });
}

export function serializeLayer(L: AnimatorLayerRuntime): AnimatorLayerSerialized {
  return {
    type: L.type,
    name: L.name,
    x: L.x,
    y: L.y,
    w: L.w,
    h: L.h,
    shape: L.shape,
    color: L.color,
    blend: L.blend,
    soft: L.soft,
    p: { ...L.p },
    visible: L.visible,
    seed: L.seed,
    path: L.path ? structuredClone(L.path) : undefined,
    pts: L.pts ? L.pts.map((p) => [p[0], p[1]]) : undefined,
    smooth: L.smooth,
  };
}

export function deserializeLayer(
  o: Partial<AnimatorLayerSerialized>,
  allTypes: Record<string, EffectTypeDef>
): AnimatorLayerRuntime | null {
  if (!o || !o.type) return null;
  const T = allTypes[o.type];
  if (!T) return null;
  const shape = o.shape === 'rect' ? 'rect' : 'ellipse';
  const x = num(o.x, 0, -1e5, 1e5);
  const y = num(o.y, 0, -1e5, 1e5);
  const w = num(o.w, 40, 4, 1e5);
  const h = num(o.h, 40, 4, 1e5);

  const p: AnimatorLayerParams = { ...BASE_PARAMS, ...T.p };
  const q = (o.p || {}) as Partial<AnimatorLayerParams>;
  for (const k of Object.keys(SLIDERS) as Array<keyof AnimatorLayerParams>) {
    if (k !== ('soft' as keyof AnimatorLayerParams) && k in q && q[k] !== undefined) {
      (p[k] as number) = num(q[k], p[k] as number, SLIDERS[k].min, SLIDERS[k].max);
    }
  }
  p.reverse = !!q.reverse;

  let path: AnimatorPathData | undefined;
  if (o.path && Array.isArray(o.path.strokes)) {
    let total = 0;
    const strokes: AnimatorPathData['strokes'] = [];
    for (const st of o.path.strokes.slice(0, 200)) {
      if (!st || !Array.isArray(st.pts)) continue;
      const pts = st.pts
        .slice(0, 6000)
        .filter((pt) => Array.isArray(pt) && Number.isFinite(+pt[0]) && Number.isFinite(+pt[1]))
        .map((pt) => [+pt[0], +pt[1]] as [number, number]);
      total += pts.length;
      if (!pts.length || total > 40000) break;
      strokes.push({ pts, r: num(st.r, 4, 0.5, 1e4), closed: !!st.closed });
    }
    if (strokes.length) {
      path = {
        w0: num(o.path.w0, w, 1, 1e5),
        h0: num(o.path.h0, h, 1, 1e5),
        strokes,
      };
    }
  }

  let pts: Array<[number, number]> | undefined;
  let smooth = shape !== 'rect';
  if (!path) {
    const ok =
      Array.isArray(o.pts) &&
      o.pts.length === 10 &&
      o.pts.every((pt) => Array.isArray(pt) && Number.isFinite(+pt[0]) && Number.isFinite(+pt[1]));
    pts = ok ? o.pts!.map((pt) => [+pt[0], +pt[1]] as [number, number]) : genPts(shape, x, y, w, h);
    smooth = ok ? !!o.smooth : shape !== 'rect';
  }

  return initLayerRt({
    id: layerUid++,
    type: o.type,
    name: String(o.name || T.name).slice(0, 40),
    x,
    y,
    w,
    h,
    shape,
    color: typeof o.color === 'string' && /^#[0-9a-f]{6}$/i.test(o.color) ? o.color : T.color,
    blend: BLENDS.some((b) => b[0] === o.blend) ? o.blend! : T.blend,
    soft: num(o.soft, T.soft, 0, 1),
    p,
    visible: o.visible !== false,
    seed: num(o.seed, (Math.random() * 1e9) | 0, 0, 4e9),
    clock: Math.random() * 30,
    path,
    pts,
    smooth,
  });
}

/* ---------- Sample Map Generator ---------- */
export function buildSampleScene(allTypes: Record<string, EffectTypeDef>) {
  const w = 1024;
  const h = 512;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d')!;
  const r = mulberry(42);
  g.fillStyle = '#08080b';
  g.fillRect(0, 0, w, h);
  const rx = 70;
  const ry = 56;
  const rw = w - 140;
  const rh = h - 112;
  for (let y = ry; y < ry + rh; y += 32) {
    for (let x = rx; x < rx + rw; x += 32) {
      const v = 22 + r() * 14;
      g.fillStyle = `rgb(${Math.round(v)},${Math.round(v + 1)},${Math.round(v + 5)})`;
      g.fillRect(x, y, 31, 31);
    }
  }
  const vg = g.createRadialGradient(w / 2, h / 2, 80, w / 2, h / 2, w * 0.6);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(0,0,0,.7)');
  g.fillStyle = vg;
  g.fillRect(rx, ry, rw, rh);
  g.strokeStyle = '#2a2c35';
  g.lineWidth = 14;
  g.strokeRect(rx - 7, ry - 7, rw + 14, rh + 14);
  const pc = { x: rx + 215, y: h / 2, rx: 112, ry: 72 };
  g.save();
  g.beginPath();
  g.ellipse(pc.x, pc.y, pc.rx, pc.ry, 0, 0, TAU);
  g.clip();
  g.fillStyle = '#0f2b34';
  g.fillRect(pc.x - pc.rx, pc.y - pc.ry, pc.rx * 2, pc.ry * 2);
  g.strokeStyle = '#3d8499';
  g.lineWidth = 1.5;
  for (let x = pc.x - pc.rx; x <= pc.x + pc.rx; x += 16) {
    g.beginPath();
    g.moveTo(x, pc.y - pc.ry);
    g.lineTo(x, pc.y + pc.ry);
    g.stroke();
  }
  for (let y = pc.y - pc.ry; y <= pc.y + pc.ry; y += 16) {
    g.beginPath();
    g.moveTo(pc.x - pc.rx, y);
    g.lineTo(pc.x + pc.rx, y);
    g.stroke();
  }
  g.strokeStyle = '#8fd0e2';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(pc.x - pc.rx, pc.y);
  g.lineTo(pc.x + pc.rx, pc.y);
  g.moveTo(pc.x, pc.y - pc.ry);
  g.lineTo(pc.x, pc.y + pc.ry);
  g.stroke();
  g.restore();
  g.strokeStyle = '#3a3d48';
  g.lineWidth = 7;
  g.beginPath();
  g.ellipse(pc.x, pc.y, pc.rx + 3, pc.ry + 3, 0, 0, TAU);
  g.stroke();
  g.fillStyle = '#14121d';
  g.beginPath();
  g.arc(w / 2 + 120, h / 2, 76, 0, TAU);
  g.fill();
  g.strokeStyle = '#6b3fa0';
  g.lineWidth = 7;
  g.stroke();
  g.strokeStyle = '#8f5fd1';
  g.lineWidth = 3;
  g.beginPath();
  g.arc(w / 2 + 120, h / 2, 54, 0, TAU);
  g.stroke();
  const torches: Array<[number, number]> = [
    [rx + 44, ry + 44],
    [rx + rw - 44, ry + 44],
    [rx + 44, ry + rh - 44],
    [rx + rw - 44, ry + rh - 44],
  ];
  for (const [x, y] of torches) {
    g.fillStyle = '#1a1410';
    g.beginPath();
    g.arc(x, y, 11, 0, TAU);
    g.fill();
    g.strokeStyle = '#3d2e21';
    g.lineWidth = 3;
    g.stroke();
    g.fillStyle = '#ffcf8a';
    g.beginPath();
    g.arc(x, y, 3.5, 0, TAU);
    g.fill();
  }

  const layers: AnimatorLayerRuntime[] = [];
  layers.push(
    createNewLayer('dust', allTypes, layers, rx, ry, rw, rh, {
      name: 'Polvo de la sala',
      soft: 0.35,
      p: { density: 0.9, speed: 0.6 },
    })
  );
  layers.push(
    createNewLayer(
      'water',
      allTypes,
      layers,
      pc.x - pc.rx - 6,
      pc.y - pc.ry - 6,
      (pc.rx + 6) * 2,
      (pc.ry + 6) * 2,
      { name: 'Agua del estanque', soft: 0.2, p: { strength: 1.2 } }
    )
  );
  layers.push(
    createNewLayer('swirl', allTypes, layers, w / 2 + 120 - 92, h / 2 - 92, 184, 184, {
      name: 'Portal',
    })
  );
  const corners = ['noroeste', 'noreste', 'suroeste', 'sureste'];
  torches.forEach(([tx, ty], i) => {
    layers.push(
      createNewLayer('flame', allTypes, layers, tx - 24, ty - 46, 48, 68, {
        name: `Antorcha ${corners[i]}`,
        p: { speed: 0.9 + i * 0.12, halo: 3.2 },
      })
    );
  });

  return { canvas: c, w, h, layers };
}

export type PreviewBaseVariant = 'water' | 'lava' | 'acid' | 'ice' | 'shadows';

export function getPreviewVariant(typeKey: string): PreviewBaseVariant | null {
  if (typeKey === 'water' || typeKey === 'river' || typeKey === 'waterfall') return 'water';
  if (typeKey === 'lava' || typeKey === 'heatwave') return 'lava';
  if (typeKey === 'acid') return 'acid';
  if (typeKey === 'ice') return 'ice';
  if (typeKey === 'shadows' || typeKey === 'cloudshadows') return 'shadows';
  return null;
}

export function makePreviewBase(variant: PreviewBaseVariant = 'water'): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 90;
  c.height = 60;
  const g = c.getContext('2d')!;
  const palette: Record<PreviewBaseVariant, { bg: string; grid: string; diag: string }> = {
    water: { bg: '#10242b', grid: '#3b7f95', diag: '#7fc6da' },
    lava: { bg: '#240c06', grid: '#8c2d0d', diag: '#ff7b29' },
    acid: { bg: '#0c1f0f', grid: '#2f7a38', diag: '#7cff4d' },
    ice: { bg: '#0c1d2b', grid: '#326785', diag: '#9fe6ff' },
    shadows: { bg: '#2c303e', grid: '#454b5e', diag: '#6f7791' },
  };
  const pal = palette[variant];
  g.fillStyle = pal.bg;
  g.fillRect(0, 0, 90, 60);
  g.strokeStyle = pal.grid;
  g.lineWidth = 1;
  for (let x = 0; x <= 90; x += 6) {
    g.beginPath();
    g.moveTo(x + 0.5, 0);
    g.lineTo(x + 0.5, 60);
    g.stroke();
  }
  for (let y = 0; y <= 60; y += 6) {
    g.beginPath();
    g.moveTo(0, y + 0.5);
    g.lineTo(90, y + 0.5);
    g.stroke();
  }
  g.strokeStyle = pal.diag;
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(90, 60);
  g.moveTo(0, 60);
  g.lineTo(90, 0);
  g.stroke();
  return c;
}

/* ---------- Custom .json Effects Compiler ---------- */
const EMIT_TYPES = ['punto', 'disco', 'anillo', 'linea', 'destello'] as const;
const ORIGINS = ['zona', 'arriba', 'abajo', 'izquierda', 'derecha', 'centro', 'borde'] as const;
const BLEND_OPTS = ['lighter', 'screen', 'source-over'] as const;

export const CUSTOM_FX_GUIDE = `FORMATO animador-efecto-v1 (archivo .json)

Unidades: 1 unidad = 1/512 del lado mayor de la imagen.
Ángulos en grados: 0 derecha, 90 abajo, 180 izquierda, 270 arriba.
Tiempos en segundos. Colores en #rrggbb.

RAÍZ
  formato            "animador-efecto-v1"
  nombre             texto (obligatorio, máx. 40)
  descripcion        texto corto
  color              color base. Los emisores sin color propio usan el que
                     el usuario elija para la zona
  mezcla             "lighter" (suma luz) | "screen" | "source-over" (normal)
  suavidad           0 a 1: difuminado del borde de la zona
  forma              "ellipse" | "rect": forma inicial de la zona
  tamano_zona        [ancho, alto] al hacer clic
  direccion_defecto  grados, si algún emisor usa "ajustable"
  emisores           lista de 1 a 12 emisores (obligatorio)

EMISOR
  tipo         "punto" (resplandor) | "disco" | "anillo" | "linea" | "destello"
  cantidad     partículas para una zona de 100x100 (se escala con la zona)
  vida         [min, max] segundos
  origen       "zona" | "arriba" | "abajo" | "izquierda" | "derecha" |
               "centro" | "borde"
  direccion    grados, o "ajustable" (la controla el deslizador Dirección)
  dispersion   abanico en grados alrededor de la dirección
  velocidad    [min, max] unidades por segundo
  gravedad     unidades/s²: positivo cae, negativo sube
  oscilacion   [amplitud, frecuencia] vaivén lateral
  tamano       [inicio, fin] radio en unidades (en "linea", medio largo)
  opacidad     lista de 2 a 12 valores 0..1 repartidos por la vida, ej [0, 1, 0]
  color        color propio del emisor
  color2       si existe, el color cambia hacia él con la edad
  parpadeo     0 a 1: temblor de brillo
  grosor       grosor de línea (anillo, linea, destello)
  envolver     true: la partícula reaparece por el lado contrario
  variacion    0 a 1: variación aleatoria del tamaño (0.3 por defecto)
  brillo       multiplicador de opacidad (1 por defecto)`;

export const CUSTOM_FX_EXAMPLE = {
  formato: 'animador-efecto-v1',
  nombre: 'Luciérnagas',
  descripcion: 'Puntos de luz dorada que vagan despacio',
  color: '#ffe27a',
  mezcla: 'lighter',
  suavidad: 0.4,
  forma: 'ellipse',
  tamano_zona: [140, 100],
  emisores: [
    {
      tipo: 'punto',
      cantidad: 14,
      vida: [5, 9],
      origen: 'zona',
      direccion: 270,
      dispersion: 360,
      velocidad: [1, 4],
      oscilacion: [6, 0.3],
      tamano: [3, 3],
      opacidad: [0, 1, 0.3, 1, 0],
      parpadeo: 0.6,
      envolver: true,
    },
    {
      tipo: 'destello',
      cantidad: 4,
      vida: [2, 4],
      origen: 'zona',
      velocidad: [0, 0],
      tamano: [2, 3],
      opacidad: [0, 1, 0],
      color: '#ffffff',
    },
  ],
};

export const buildCustomFxAIPrompt = () =>
  'Crea un efecto visual animado para la app "Animador de Mapas" (mapas de rol). Efecto que quiero: [DESCRIBE AQUÍ EL EFECTO].\n\nResponde solo con un JSON válido, sin explicaciones ni bloques de código, que siga este formato:\n\n' +
  CUSTOM_FX_GUIDE +
  '\n\nEjemplo completo:\n' +
  JSON.stringify(CUSTOM_FX_EXAMPLE, null, 1);

const isNum = (v: unknown): v is number | string =>
  (typeof v === 'number' && Number.isFinite(v)) ||
  (typeof v === 'string' && v.trim() !== '' && Number.isFinite(+v));
const hexOk = (v: unknown): v is string =>
  typeof v === 'string' && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v.trim());
const hex6 = (v: string) => {
  const s = v.trim().toLowerCase();
  return s.length === 4 ? '#' + s[1] + s[1] + s[2] + s[2] + s[3] + s[3] : s;
};
function pair(v: unknown, d: [number, number], lo: number, hi: number, sort: boolean): [number, number] {
  if (Array.isArray(v) && v.length >= 2 && isNum(v[0]) && isNum(v[1])) {
    const a = clamp(+v[0], lo, hi);
    const b = clamp(+v[1], lo, hi);
    return sort ? [Math.min(a, b), Math.max(a, b)] : [a, b];
  }
  if (isNum(v)) {
    const a = clamp(+v, lo, hi);
    return [a, a];
  }
  return d;
}
export const slugifyName = (n: string) =>
  String(n)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 30) || 'efecto';

export function sanitizeCustomDef(rawInput: unknown): { def?: CustomEffectDef; err: string[] } {
  const err: string[] = [];
  if (!rawInput || typeof rawInput !== 'object' || Array.isArray(rawInput)) {
    return { err: ['El contenido tiene que ser un objeto JSON con "nombre" y "emisores".'] };
  }
  const raw = rawInput as Record<string, unknown>;

  // Also support already-compiled CustomEffectDef stored in IDB/bundle
  if (typeof raw.id === 'string' && typeof raw.nombre === 'string' && Array.isArray(raw.emisores)) {
    const already = raw.emisores[0] as Record<string, unknown> | undefined;
    if (already && 'vel' in already && 'tam' in already && 'op' in already) {
      return { def: raw as unknown as CustomEffectDef, err: [] };
    }
  }

  const nombre = String(raw.nombre == null ? '' : raw.nombre).trim().slice(0, 40);
  if (!nombre) err.push('Falta "nombre".');
  if (!Array.isArray(raw.emisores) || !raw.emisores.length) {
    err.push('Falta "emisores": una lista con al menos un emisor.');
  }
  if (err.length) return { err };

  const mezcla = BLEND_OPTS.includes(raw.mezcla as (typeof BLEND_OPTS)[number])
    ? (raw.mezcla as CustomEffectDef['mezcla'])
    : 'lighter';

  const def: CustomEffectDef = {
    formato: 'animador-efecto-v1',
    id: 'x_' + slugifyName(nombre),
    nombre,
    descripcion: String(raw.descripcion || '').slice(0, 90),
    color: hexOk(raw.color) ? hex6(raw.color) : '#ffd27a',
    mezcla,
    suavidad: num(raw.suavidad, 0.4, 0, 1),
    forma: raw.forma === 'rect' ? 'rect' : 'ellipse',
    tamano_zona: pair(raw.tamano_zona, [120, 90], 8, 600, false),
    direccion_defecto: num(raw.direccion_defecto, 0, 0, 360),
    emisores: [],
  };

  (raw.emisores as unknown[]).slice(0, 12).forEach((entry, i) => {
    const n = `Emisor ${i + 1}: `;
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
      err.push(n + 'no es un objeto.');
      return;
    }
    const e = entry as Record<string, unknown>;
    const tipo = (e.tipo == null ? 'punto' : String(e.tipo)) as CustomEmitterDef['tipo'];
    if (!EMIT_TYPES.includes(tipo)) {
      err.push(`${n}"tipo" debe ser ${EMIT_TYPES.join(', ')}.`);
      return;
    }
    const origen = (e.origen == null ? 'zona' : String(e.origen)) as CustomEmitterDef['origen'];
    if (!ORIGINS.includes(origen)) {
      err.push(`${n}"origen" debe ser ${ORIGINS.join(', ')}.`);
      return;
    }
    const adj = e.direccion === 'ajustable';
    const hasDir = adj || isNum(e.direccion);
    let op = [0, 1, 0];
    if (Array.isArray(e.opacidad) && e.opacidad.length >= 2 && e.opacidad.length <= 12 && e.opacidad.every(isNum)) {
      op = e.opacidad.map((v) => clamp(+v, 0, 1));
    } else if (e.opacidad != null) {
      err.push(`${n}"opacidad" debe ser una lista de 2 a 12 números entre 0 y 1; se usa [0,1,0].`);
    }
    const oc = Array.isArray(e.oscilacion) ? e.oscilacion : [];
    def.emisores.push({
      tipo,
      cantidad: num(e.cantidad, 10, 0, 300),
      vida: pair(e.vida, [2, 4], 0.2, 60, true),
      origen,
      adj,
      dir: adj ? 0 : num(e.direccion, 270, -720, 720),
      disp: isNum(e.dispersion) ? num(e.dispersion, 30, 0, 360) : hasDir ? 30 : 360,
      vel: pair(e.velocidad, [0, 0], -200, 200, true),
      grav: num(e.gravedad, 0, -300, 300),
      osc: [num(oc[0], 0, 0, 100), num(oc[1], 1, 0, 10)],
      tam: pair(e.tamano, [2, 2], 0.2, 200, false),
      op,
      col: hexOk(e.color) ? hex6(e.color) : null,
      col2: hexOk(e.color2) ? hex6(e.color2) : null,
      parp: num(e.parpadeo, 0, 0, 1),
      grosor: num(e.grosor, 0.7, 0.2, 8),
      env: !!e.envolver,
      vari: num(e.variacion, 0.3, 0, 1),
      brillo: num(e.brillo, 1, 0, 2),
    });
  });

  if ((raw.emisores as unknown[]).length > 12) err.push('Solo se usan los primeros 12 emisores.');
  if (!def.emisores.length) return { err };
  return { def, err };
}

export function defToEffectType(def: CustomEffectDef): EffectTypeDef {
  const usesDir = def.emisores.some((e) => e.adj);
  const usesFl = def.emisores.some((e) => e.parp > 0);
  const tz = def.tamano_zona;
  const ui: Array<keyof AnimatorLayerParams> = ['size', 'density'];
  if (usesDir) ui.push('direction');
  if (usesFl) ui.push('flicker');
  return {
    name: def.nombre,
    hint: def.descripcion || 'Efecto propio',
    size: [tz[0], tz[1]],
    color: def.color,
    blend: def.mezcla,
    soft: def.suavidad,
    shape: def.forma,
    p: { direction: def.direccion_defecto },
    ui,
    pv: [clamp(tz[0] * 0.5, 24, 80), clamp(tz[1] * 0.5, 18, 54)],
    pvd: 2.5,
    custom: true,
    lab: {
      size: 'Tamaño de las partículas',
      density: 'Cantidad',
      direction: 'Dirección',
      flicker: 'Parpadeo',
    },
  };
}

export function compileCustomFx(def: CustomEffectDef): EffectDrawFn {
  const E = def.emisores;
  return function (c, L, U, t) {
    try {
      const { w, h, p, rnd: R } = L;
      const fl = p.flicker / 0.5;
      const af = clamp((w * h) / (100 * 100 * U * U), 0.15, 12);
      c.lineCap = 'round';
      for (let e = 0; e < E.length; e++) {
        const em = E[e];
        const n = Math.min(400, Math.round(em.cantidad * af * p.density));
        const col0 = em.col || L.color;
        for (let i = 0; i < n; i++) {
          const o = i * 8 + e * 1013;
          const T = em.vida[0] + R[o % 4000] * (em.vida[1] - em.vida[0]);
          const ph = t / T + R[(o + 1) % 4000];
          const cy = Math.floor(ph);
          const u = ph - cy;
          const age = u * T;
          const rr = (k: number) => R[(o + k + cy * 37) % 4000];
          let x: number;
          let y: number;
          switch (em.origen) {
            case 'arriba':
              x = rr(2) * w;
              y = 0;
              break;
            case 'abajo':
              x = rr(2) * w;
              y = h;
              break;
            case 'izquierda':
              x = 0;
              y = rr(3) * h;
              break;
            case 'derecha':
              x = w;
              y = rr(3) * h;
              break;
            case 'centro':
              x = w / 2;
              y = h / 2;
              break;
            case 'borde': {
              const a = rr(2) * TAU;
              x = w / 2 + (Math.cos(a) * w) / 2;
              y = h / 2 + (Math.sin(a) * h) / 2;
              break;
            }
            default:
              x = rr(2) * w;
              y = rr(3) * h;
          }
          const da = (((em.adj ? p.direction : em.dir) + (rr(4) - 0.5) * em.disp) * Math.PI) / 180;
          const sp = (em.vel[0] + rr(5) * (em.vel[1] - em.vel[0])) * U;
          const cs = Math.cos(da);
          const sn = Math.sin(da);
          x += cs * sp * age;
          y += sn * sp * age + 0.5 * em.grav * U * age * age;
          const osc = em.osc[0] * U * Math.sin(age * TAU * em.osc[1] + rr(6) * TAU);
          x -= sn * osc;
          y += cs * osc;
          if (em.env) {
            x = mod(x, w);
            y = mod(y, h);
          }
          const rad = (em.tam[0] + (em.tam[1] - em.tam[0]) * u) * U * p.size * (1 + (rr(7) - 0.5) * 2 * em.vari);
          const k = u * (em.op.length - 1);
          const k0 = Math.min(Math.floor(k), em.op.length - 2);
          const a0 = em.op[k0] + (em.op[k0 + 1] - em.op[k0]) * (k - k0);
          const pf = clamp(em.parp * fl, 0, 1);
          const a = clamp(
            a0 * em.brillo * (1 - pf + pf * (0.5 + 0.5 * Math.sin(t * 6 + rr(6) * TAU + i))),
            0,
            1
          );
          if (a < 0.01 || rad < 0.05) continue;
          const col = em.col2 ? mixHex(col0, em.col2, u) : col0;
          if (em.tipo === 'punto') drawDot(c, getGlowSprite(col), x, y, rad, a);
          else if (em.tipo === 'disco') {
            c.globalAlpha = a;
            c.fillStyle = col;
            c.beginPath();
            c.arc(x, y, rad, 0, TAU);
            c.fill();
          } else if (em.tipo === 'anillo') {
            c.globalAlpha = a;
            c.strokeStyle = col;
            c.lineWidth = em.grosor * U;
            c.beginPath();
            c.arc(x, y, rad, 0, TAU);
            c.stroke();
          } else if (em.tipo === 'linea') {
            c.globalAlpha = a;
            c.strokeStyle = col;
            c.lineWidth = em.grosor * U;
            c.beginPath();
            c.moveTo(x - cs * rad, y - sn * rad);
            c.lineTo(x + cs * rad, y + sn * rad);
            c.stroke();
          } else {
            drawDot(c, getGlowSprite(col), x, y, rad * 1.6, a * 0.6);
            c.globalAlpha = a;
            c.strokeStyle = col;
            c.lineWidth = em.grosor * U;
            c.beginPath();
            c.moveTo(x - rad * 1.8, y);
            c.lineTo(x + rad * 1.8, y);
            c.moveTo(x, y - rad * 1.8);
            c.lineTo(x, y + rad * 1.8);
            c.stroke();
          }
        }
      }
    } catch {
      // keep render loop resilient
    }
    c.globalAlpha = 1;
  };
}
