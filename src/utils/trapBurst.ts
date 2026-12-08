import type { TrapRecord } from '../types';
import { TAU, clamp, mulberry } from './animatorEngine';

export type TrapBurstKind =
  | 'dardos'
  | 'foso'
  | 'bola'
  | 'aguja'
  | 'gas'
  | 'runa'
  | 'red'
  | 'cuchillas'
  | 'derrumbe'
  | 'alarma'
  | 'llamarada'
  | 'rayo_arco'
  | 'escarcha'
  | 'acido'
  | 'esporas'
  | 'teletransporte'
  | 'gravedad'
  | 'cepo'
  | 'mimico'
  | 'luz_cegadora'
  | 'fuego'
  | 'rayo'
  | 'hielo'
  | 'generic';

export interface TrapBurstPayload {
  id: string;
  preset: string;
  name?: string;
  effect?: string;
  dmgT?: string;
  x: number;
  y: number;
  scale?: number;
}

export interface TrapBurstRuntime {
  id: string;
  kind: TrapBurstKind;
  x: number;
  y: number;
  startedAt: number;
  durationMs: number;
  seed: number;
  accentColor: string;
  secondaryColor: string;
}

const PRESET_BURST_META: Record<
  string,
  { kind: TrapBurstKind; durationMs: number; accentColor: string; secondaryColor: string }
> = {
  alarma: { kind: 'alarma', durationMs: 2050, accentColor: '#ff3b30', secondaryColor: '#ffb830' },
  llamarada: { kind: 'llamarada', durationMs: 1850, accentColor: '#ff7b1c', secondaryColor: '#fff099' },
  rayo_arco: { kind: 'rayo_arco', durationMs: 1700, accentColor: '#38bdf8', secondaryColor: '#ffffff' },
  escarcha: { kind: 'escarcha', durationMs: 1900, accentColor: '#7dd3fc', secondaryColor: '#e0f2fe' },
  acido: { kind: 'acido', durationMs: 1950, accentColor: '#84cc16', secondaryColor: '#d9f99d' },
  esporas: { kind: 'esporas', durationMs: 1950, accentColor: '#c084fc', secondaryColor: '#f0abfc' },
  teletransporte: { kind: 'teletransporte', durationMs: 2000, accentColor: '#a855f7', secondaryColor: '#38bdf8' },
  gravedad: { kind: 'gravedad', durationMs: 2000, accentColor: '#6366f1', secondaryColor: '#a5b4fc' },
  cepo: { kind: 'cepo', durationMs: 1450, accentColor: '#cbd5e1', secondaryColor: '#ef4444' },
  mimico: { kind: 'mimico', durationMs: 1850, accentColor: '#7e22ce', secondaryColor: '#f43f5e' },
  luz_cegadora: { kind: 'luz_cegadora', durationMs: 1800, accentColor: '#fde047', secondaryColor: '#ffffff' },
  dardos: { kind: 'dardos', durationMs: 1750, accentColor: '#68e365', secondaryColor: '#d9ff70' },
  cuchillas: { kind: 'cuchillas', durationMs: 1750, accentColor: '#e2e8f0', secondaryColor: '#ff4d4d' },
  bola: { kind: 'bola', durationMs: 1900, accentColor: '#d4a373', secondaryColor: '#f2b84b' },
  foso: { kind: 'foso', durationMs: 1850, accentColor: '#cbd5e1', secondaryColor: '#ef4444' },
  aguja: { kind: 'aguja', durationMs: 1750, accentColor: '#4ade80', secondaryColor: '#e2e8f0' },
  gas: { kind: 'gas', durationMs: 2100, accentColor: '#68e365', secondaryColor: '#c0ff54' },
  red: { kind: 'red', durationMs: 1800, accentColor: '#e0b46c', secondaryColor: '#fff0c7' },
  derrumbe: { kind: 'derrumbe', durationMs: 1950, accentColor: '#c8b496', secondaryColor: '#ff9f43' },
  runa: { kind: 'runa', durationMs: 1850, accentColor: '#c084fc', secondaryColor: '#ffd166' },
};

export function resolveTrapBurstKind(trap: TrapBurstPayload): {
  kind: TrapBurstKind;
  durationMs: number;
  accentColor: string;
  secondaryColor: string;
} {
  const preset = (trap.preset || '').toLowerCase();
  if (PRESET_BURST_META[preset]) {
    return PRESET_BURST_META[preset];
  }

  const txt = `${preset} ${trap.name || ''} ${trap.effect || ''} ${trap.dmgT || ''}`.toLowerCase();

  if (/alarma|sirena|nuclear|alerta|campana/.test(txt)) return PRESET_BURST_META.alarma;
  if (/llamarada|dragón|aliento de fuego/.test(txt)) return PRESET_BURST_META.llamarada;
  if (/voltaic|bobina|arco eléctrico/.test(txt)) return PRESET_BURST_META.rayo_arco;
  if (/glacial|criogén|ventisca/.test(txt)) return PRESET_BURST_META.escarcha;
  if (/lluvia corrosiva|ácido|corrosiv/.test(txt)) return PRESET_BURST_META.acido;
  if (/espora|somnífer|hongo|narcótic/.test(txt)) return PRESET_BURST_META.esporas;
  if (/vórtice|teletransport|dimensional|planar/.test(txt)) return PRESET_BURST_META.teletransporte;
  if (/gravedad|gravitator|ingravidez/.test(txt)) return PRESET_BURST_META.gravedad;
  if (/cepo|mandíbula.*acero|trinquete/.test(txt)) return PRESET_BURST_META.cepo;
  if (/tentáculo|sombrío|sombra viviente|mímico/.test(txt)) return PRESET_BURST_META.mimico;
  if (/destello solar|cegador|prisma sagrado|radiante/.test(txt)) return PRESET_BURST_META.luz_cegadora;
  if (/dardo|flecha|virote|ballesta|saeta/.test(txt)) return PRESET_BURST_META.dardos;
  if (/cuchilla|guadaña|hoja|péndulo|sierra|cortante/.test(txt)) return PRESET_BURST_META.cuchillas;
  if (/bola|esfera|roca rodante|aplasta/.test(txt)) return PRESET_BURST_META.bola;
  if (/foso|púa|pincho|caída|agujero/.test(txt)) return PRESET_BURST_META.foso;
  if (/aguja|cerradura|pinchazo/.test(txt)) return PRESET_BURST_META.aguja;
  if (/gas|nube tóxica|humo venen|niebla tóxica|veneno/.test(txt)) return PRESET_BURST_META.gas;
  if (/red |cazadora|malla|telaraña|atrapa/.test(txt)) return PRESET_BURST_META.red;
  if (/derrumbe|techo|escombro|colapso|piedra/.test(txt)) return PRESET_BURST_META.derrumbe;
  if (/relámpag|rayo|eléctric|tormenta|trueno/.test(txt)) {
    return { kind: 'rayo', durationMs: 1650, accentColor: '#7ee8ff', secondaryColor: '#ffffff' };
  }
  if (/hielo|frío|escarcha|congel/.test(txt)) {
    return { kind: 'hielo', durationMs: 1850, accentColor: '#9ce7ff', secondaryColor: '#ffffff' };
  }
  if (/fuego|llama|llamas|ígne|calor|quemad|explos/.test(txt)) {
    return { kind: 'fuego', durationMs: 1850, accentColor: '#ff7b2b', secondaryColor: '#ffd166' };
  }
  if (/runa|arcano|mágic|glifo|sigilo/.test(txt)) return PRESET_BURST_META.runa;

  return {
    kind: 'generic',
    durationMs: 1650,
    accentColor: '#f2b84b',
    secondaryColor: '#ff5a4f',
  };
}

export function isNuclearAlarmTrap(trap: TrapBurstPayload): boolean {
  return resolveTrapBurstKind(trap).kind === 'alarma';
}

export function createTrapBurst(trap: TrapBurstPayload): TrapBurstRuntime {
  const spec = resolveTrapBurstKind(trap);
  return {
    id: `tb_${trap.id}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
    kind: spec.kind,
    x: trap.x,
    y: trap.y,
    startedAt: performance.now(),
    durationMs: spec.durationMs,
    seed: Math.floor(Math.random() * 1000000) + 17,
    accentColor: spec.accentColor,
    secondaryColor: spec.secondaryColor,
  };
}

export function trapToBurstPayload(t: TrapRecord): TrapBurstPayload {
  return {
    id: t.id,
    preset: t.preset,
    name: t.name,
    effect: t.effect,
    dmgT: t.dmgT,
    x: t.x,
    y: t.y,
    scale: t.scale,
  };
}

function easeOutCubic(x: number): number {
  const t = clamp(x, 0, 1);
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutQuad(x: number): number {
  const t = clamp(x, 0, 1);
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function drawPolygon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  sides: number,
  rot: number
) {
  ctx.beginPath();
  for (let i = 0; i < sides; i++) {
    const a = rot + (i / sides) * TAU;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function drawLightningChain(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  rnd: () => number,
  displace: number,
  depth: number
) {
  if (depth <= 0) {
    ctx.lineTo(x1, y1);
    return;
  }
  const mx = (x0 + x1) / 2 + (rnd() - 0.5) * displace;
  const my = (y0 + y1) / 2 + (rnd() - 0.5) * displace;
  drawLightningChain(ctx, x0, y0, mx, my, rnd, displace * 0.55, depth - 1);
  drawLightningChain(ctx, mx, my, x1, y1, rnd, displace * 0.55, depth - 1);
}

function renderDardos(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  p: number,
  seed: number
) {
  const rnd = mulberry(seed);
  const fade = p < 0.1 ? p / 0.1 : p > 0.78 ? (1 - p) / 0.22 : 1;

  // Brief toxic green edge flash
  const edgeGrad = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.2, W / 2, H / 2, Math.hypot(W, H) * 0.65);
  edgeGrad.addColorStop(0, 'rgba(0,0,0,0)');
  edgeGrad.addColorStop(1, `rgba(62, 224, 90, ${(0.22 * fade).toFixed(3)})`);
  ctx.fillStyle = edgeGrad;
  ctx.fillRect(0, 0, W, H);

  const count = 26;
  const diag = Math.hypot(W, H);
  for (let i = 0; i < count; i++) {
    const delay = rnd() * 0.42;
    const dur = 0.26 + rnd() * 0.16;
    const local = (p - delay) / dur;
    if (local < 0 || local > 1.15) continue;

    const dirRight = i % 3 !== 2;
    const baseAngle = dirRight ? (rnd() - 0.5) * 0.34 : Math.PI + (rnd() - 0.5) * 0.34;
    const yStart = (0.06 + rnd() * 0.88) * H;
    const xStart = dirRight ? -0.18 * W : 1.18 * W;
    const travel = diag * 1.45 * clamp(local, 0, 1.15);

    const hx = xStart + Math.cos(baseAngle) * travel;
    const hy = yStart + Math.sin(baseAngle) * travel;
    const tailLen = Math.min(diag * 0.42, (160 + rnd() * 220) * (1 + local * 0.4));
    const tx = hx - Math.cos(baseAngle) * tailLen;
    const ty = hy - Math.sin(baseAngle) * tailLen;
    const dartScale = 0.85 + rnd() * 0.7;

    // Glowing poison wake trail
    const grad = ctx.createLinearGradient(tx, ty, hx, hy);
    grad.addColorStop(0, 'rgba(80, 235, 100, 0)');
    grad.addColorStop(0.55, `rgba(104, 227, 101, ${(0.55 * fade).toFixed(3)})`);
    grad.addColorStop(1, `rgba(218, 255, 130, ${(0.95 * fade).toFixed(3)})`);

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = grad;
    ctx.lineWidth = 5 * dartScale;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(hx, hy);
    ctx.stroke();

    ctx.strokeStyle = `rgba(255,255,255,${(0.7 * fade).toFixed(3)})`;
    ctx.lineWidth = 1.6 * dartScale;
    ctx.beginPath();
    ctx.moveTo(hx - Math.cos(baseAngle) * tailLen * 0.45, hy - Math.sin(baseAngle) * tailLen * 0.45);
    ctx.lineTo(hx, hy);
    ctx.stroke();
    ctx.restore();

    // Dart physical body
    ctx.save();
    ctx.globalAlpha = fade;
    ctx.translate(hx, hy);
    ctx.rotate(baseAngle);
    ctx.scale(dartScale, dartScale);

    // Shaft
    ctx.strokeStyle = '#d4d8e0';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-42, 0);
    ctx.lineTo(4, 0);
    ctx.stroke();

    // Feather fletching
    ctx.fillStyle = '#4ade80';
    ctx.beginPath();
    ctx.moveTo(-42, 0);
    ctx.lineTo(-54, -7);
    ctx.lineTo(-36, -2);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-42, 0);
    ctx.lineTo(-54, 7);
    ctx.lineTo(-36, 2);
    ctx.closePath();
    ctx.fill();

    // Poisoned barbed tip
    ctx.fillStyle = '#b9ff66';
    ctx.beginPath();
    ctx.moveTo(16, 0);
    ctx.lineTo(-2, -6.5);
    ctx.lineTo(2, 0);
    ctx.lineTo(-2, 6.5);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#14532d';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();
  }

  // Venom impact sparks across the screen
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let s = 0; s < 32; s++) {
    const px = rnd() * W;
    const py = rnd() * H;
    const spDelay = 0.08 + rnd() * 0.5;
    const spLocal = (p - spDelay) / 0.35;
    if (spLocal < 0 || spLocal > 1) continue;
    const r = (8 + rnd() * 24) * easeOutCubic(spLocal);
    const a = (1 - spLocal) * 0.75;
    ctx.strokeStyle = `rgba(134, 239, 172, ${a.toFixed(3)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, TAU);
    ctx.stroke();
  }
  ctx.restore();
}

function renderCuchillas(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  p: number,
  seed: number
) {
  const rnd = mulberry(seed);
  const fade = p > 0.75 ? (1 - p) / 0.25 : 1;

  // 4 huge sweeping scythe/pendulum arcs across the whole screen
  const slashes = [
    { delay: 0.0, dur: 0.34, yA: H * 0.2, yB: H * 0.85, flip: false },
    { delay: 0.14, dur: 0.34, yA: H * 0.85, yB: H * 0.18, flip: true },
    { delay: 0.28, dur: 0.36, yA: H * 0.1, yB: H * 0.65, flip: false },
    { delay: 0.42, dur: 0.38, yA: H * 0.72, yB: H * 0.35, flip: true },
  ];

  for (const sl of slashes) {
    const local = (p - sl.delay) / sl.dur;
    if (local < 0 || local > 1.5) continue;
    const prog = easeInOutQuad(Math.min(1, local));
    const slashAlpha = local > 1 ? Math.max(0, 1 - (local - 1) / 0.5) : 1;

    const x0 = sl.flip ? W * 1.15 : -W * 0.15;
    const x1 = sl.flip ? -W * 0.15 : W * 1.15;
    const cx = x0 + (x1 - x0) * prog;
    const cy = sl.yA + (sl.yB - sl.yA) * prog;

    // Crimson + white razor slash trail across screen
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = slashAlpha * fade;
    ctx.beginPath();
    ctx.moveTo(x0, sl.yA);
    ctx.quadraticCurveTo(W * 0.5, (sl.yA + sl.yB) * 0.5 + (sl.flip ? -H * 0.18 : H * 0.18), cx, cy);
    ctx.lineWidth = 22 * (1 - prog * 0.4);
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.55)';
    ctx.lineCap = 'round';
    ctx.stroke();

    ctx.lineWidth = 6;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();
    ctx.restore();

    // Gleaming curved steel blade while sweeping
    if (local <= 1.05) {
      const ang = Math.atan2(sl.yB - sl.yA, x1 - x0);
      const bladeLen = Math.max(120, Math.min(W, H) * 0.34);
      ctx.save();
      ctx.globalAlpha = slashAlpha;
      ctx.translate(cx, cy);
      ctx.rotate(ang);
      ctx.beginPath();
      ctx.moveTo(-bladeLen * 0.6, -24);
      ctx.quadraticCurveTo(0, -6, bladeLen * 0.45, 0);
      ctx.quadraticCurveTo(-10, 26, -bladeLen * 0.65, 30);
      ctx.closePath();
      const bg = ctx.createLinearGradient(-bladeLen * 0.5, -25, bladeLen * 0.45, 25);
      bg.addColorStop(0, '#475569');
      bg.addColorStop(0.6, '#e2e8f0');
      bg.addColorStop(1, '#ffffff');
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.strokeStyle = '#ff6b6b';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.restore();
    }
  }

  // Metallic sparks shower across the screen
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 42; i++) {
    const startP = 0.08 + rnd() * 0.55;
    const sp = (p - startP) / 0.45;
    if (sp < 0 || sp > 1) continue;
    const sx0 = rnd() * W;
    const sy0 = rnd() * H;
    const ang = rnd() * TAU;
    const dist = (60 + rnd() * 180) * easeOutCubic(sp);
    const x = sx0 + Math.cos(ang) * dist;
    const y = sy0 + Math.sin(ang) * dist + sp * sp * 90;
    ctx.strokeStyle = `rgba(255, 210, 110, ${((1 - sp) * fade).toFixed(3)})`;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - Math.cos(ang) * 14, y - Math.sin(ang) * 14);
    ctx.stroke();
  }
  ctx.restore();
}

function renderBola(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  p: number,
  seed: number
) {
  const rnd = mulberry(seed);
  const fade = p > 0.8 ? (1 - p) / 0.2 : 1;
  const R = Math.max(90, Math.min(W, H) * 0.27);
  const prog = easeInOutQuad(Math.min(1, p / 0.88));

  const bx = -R * 1.2 + (W + R * 2.4) * prog;
  const rumble = Math.sin(p * 48) * 6 * (1 - p * 0.5);
  const by = H * 0.52 + rumble;

  // Heavy full-screen motion speed lines
  ctx.save();
  ctx.globalAlpha = 0.45 * fade;
  for (let i = 0; i < 16; i++) {
    const ly = rnd() * H;
    const lw = 120 + rnd() * 260;
    const lx = ((bx - rnd() * W * 1.2) % (W + lw)) - lw;
    ctx.strokeStyle = '#e7d5b8';
    ctx.lineWidth = 2 + rnd() * 3;
    ctx.beginPath();
    ctx.moveTo(lx, ly);
    ctx.lineTo(lx + lw, ly);
    ctx.stroke();
  }
  ctx.restore();

  // Dust wake clouds behind boulder across screen
  for (let i = 0; i < 18; i++) {
    const trailT = prog - rnd() * 0.42;
    if (trailT < 0) continue;
    const dx = -R * 1.2 + (W + R * 2.4) * trailT + (rnd() - 0.5) * R * 0.8;
    const dy = H * 0.52 + (rnd() - 0.5) * R * 1.25;
    const dr = (35 + rnd() * 85) * (0.6 + (prog - trailT) * 1.4);
    const da = Math.max(0, (1 - (prog - trailT) * 2.2) * 0.35 * fade);
    const g = ctx.createRadialGradient(dx, dy, 0, dx, dy, dr);
    g.addColorStop(0, `rgba(195, 165, 125, ${da.toFixed(3)})`);
    g.addColorStop(1, 'rgba(195, 165, 125, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(dx, dy, dr, 0, TAU);
    ctx.fill();
  }

  // Rolling boulder
  ctx.save();
  ctx.globalAlpha = fade;
  ctx.translate(bx, by);

  // Drop shadow
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath();
  ctx.ellipse(12, R * 0.82, R * 0.95, R * 0.28, 0, 0, TAU);
  ctx.fill();

  ctx.rotate(prog * Math.PI * 5.2);
  const bg = ctx.createRadialGradient(-R * 0.25, -R * 0.28, R * 0.1, 0, 0, R);
  bg.addColorStop(0, '#9c8f7d');
  bg.addColorStop(0.55, '#62594e');
  bg.addColorStop(1, '#2b2620');
  ctx.fillStyle = bg;
  drawPolygon(ctx, 0, 0, R, 14, 0.2);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#1c1814';
  ctx.stroke();

  // Cracks / facets on stone
  ctx.strokeStyle = 'rgba(25, 21, 17, 0.72)';
  ctx.lineWidth = 4;
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * TAU;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * R * 0.15, Math.sin(a) * R * 0.15);
    ctx.lineTo(Math.cos(a + 0.25) * R * 0.55, Math.sin(a + 0.25) * R * 0.55);
    ctx.lineTo(Math.cos(a - 0.15) * R * 0.85, Math.sin(a - 0.15) * R * 0.85);
    ctx.stroke();
  }
  ctx.restore();
}

function renderFoso(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  sx: number,
  sy: number,
  p: number,
  seed: number
) {
  const rnd = mulberry(seed);
  const fade = p > 0.76 ? (1 - p) / 0.24 : 1;
  const open = easeOutCubic(Math.min(1, p / 0.26));
  const maxR = Math.hypot(W, H) * 0.75;

  // Dark pit vignette closing over screen
  const pitGrad = ctx.createRadialGradient(sx, sy, 10, sx, sy, maxR * 0.85);
  pitGrad.addColorStop(0, `rgba(5, 6, 10, ${(0.82 * open * fade).toFixed(3)})`);
  pitGrad.addColorStop(0.55, `rgba(10, 12, 18, ${(0.52 * open * fade).toFixed(3)})`);
  pitGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = pitGrad;
  ctx.fillRect(0, 0, W, H);

  // Cracks radiating across the entire screen
  ctx.save();
  ctx.globalAlpha = fade;
  ctx.strokeStyle = '#090a0f';
  for (let i = 0; i < 16; i++) {
    const ang = (i / 16) * TAU + (rnd() - 0.5) * 0.25;
    const len = maxR * (0.65 + rnd() * 0.5) * open;
    ctx.lineWidth = 4 + rnd() * 5;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    let px = sx;
    let py = sy;
    for (let s = 1; s <= 5; s++) {
      const f = s / 5;
      px = sx + Math.cos(ang) * len * f + (rnd() - 0.5) * 45;
      py = sy + Math.sin(ang) * len * f + (rnd() - 0.5) * 45;
      ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  ctx.restore();

  // Giant steel spikes lunging upward from bottom across full width
  const spikeEase = easeOutCubic(Math.min(1, Math.max(0, (p - 0.08) / 0.24)));
  const spikes = 13;
  ctx.save();
  ctx.globalAlpha = fade;
  for (let i = 0; i < spikes; i++) {
    const xBase = ((i + 0.5) / spikes) * W + (rnd() - 0.5) * 28;
    const spH = H * (0.36 + rnd() * 0.34) * spikeEase;
    const spW = (W / spikes) * 0.44;
    const tipX = xBase + (rnd() - 0.5) * 24;
    const tipY = H - spH;

    const sg = ctx.createLinearGradient(xBase - spW, H, tipX, tipY);
    sg.addColorStop(0, '#334155');
    sg.addColorStop(0.7, '#cbd5e1');
    sg.addColorStop(1, '#ffffff');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.moveTo(xBase - spW, H + 10);
    ctx.lineTo(tipX, tipY);
    ctx.lineTo(xBase + spW, H + 10);
    ctx.closePath();
    ctx.fill();

    // Red crimson glint on spike tip
    ctx.fillStyle = 'rgba(239, 68, 68, 0.78)';
    ctx.beginPath();
    ctx.moveTo(tipX, tipY);
    ctx.lineTo(tipX - spW * 0.24, tipY + spH * 0.18);
    ctx.lineTo(tipX + spW * 0.24, tipY + spH * 0.18);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function renderAguja(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  p: number,
  seed: number
) {
  const rnd = mulberry(seed);
  const fade = p > 0.78 ? (1 - p) / 0.22 : 1;

  // Toxic green vignette creeping around all screen edges
  const vig = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.18, W / 2, H / 2, Math.hypot(W, H) * 0.58);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, `rgba(74, 222, 128, ${(0.52 * (0.65 + 0.35 * Math.sin(p * 18)) * fade).toFixed(3)})`);
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);

  // Giant diagonal spring-loaded needle thrust across the whole screen
  const thrust = easeOutCubic(Math.min(1, p / 0.28));
  const x0 = -W * 0.1;
  const y0 = H * 0.9;
  const x1 = W * 0.92;
  const y1 = H * 0.12;
  const tx = x0 + (x1 - x0) * thrust;
  const ty = y0 + (y1 - y0) * thrust;
  const ang = Math.atan2(y1 - y0, x1 - x0);

  ctx.save();
  ctx.globalAlpha = fade;
  ctx.translate(tx, ty);
  ctx.rotate(ang);
  const len = Math.hypot(W, H) * 0.75;
  const ng = ctx.createLinearGradient(-len, 0, 40, 0);
  ng.addColorStop(0, '#475569');
  ng.addColorStop(0.7, '#f8fafc');
  ng.addColorStop(1, '#4ade80');
  ctx.fillStyle = ng;
  ctx.beginPath();
  ctx.moveTo(-len, -10);
  ctx.lineTo(44, 0);
  ctx.lineTo(-len, 10);
  ctx.closePath();
  ctx.fill();

  // Poison drop gleam at needle tip
  ctx.globalCompositeOperation = 'lighter';
  const dropG = ctx.createRadialGradient(28, 0, 0, 28, 0, 68);
  dropG.addColorStop(0, 'rgba(190, 255, 130, 0.95)');
  dropG.addColorStop(1, 'rgba(74, 222, 128, 0)');
  ctx.fillStyle = dropG;
  ctx.beginPath();
  ctx.arc(28, 0, 68, 0, TAU);
  ctx.fill();
  ctx.restore();

  // Venom splatter droplets across viewport
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 24; i++) {
    const dp = (p - 0.12 - rnd() * 0.3) / 0.55;
    if (dp < 0 || dp > 1) continue;
    const dx = rnd() * W;
    const dy = rnd() * H;
    const r = (10 + rnd() * 28) * easeOutCubic(dp);
    ctx.fillStyle = `rgba(134, 239, 172, ${((1 - dp) * 0.45 * fade).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(dx, dy, r, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function renderGas(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  p: number,
  seed: number
) {
  const rnd = mulberry(seed);
  const env = p < 0.2 ? p / 0.2 : p > 0.72 ? (1 - p) / 0.28 : 1;

  // Fullscreen toxic fog tint
  ctx.fillStyle = `rgba(55, 190, 65, ${(0.24 * env).toFixed(3)})`;
  ctx.fillRect(0, 0, W, H);

  // Swirling noxious clouds across the entire screen
  for (let i = 0; i < 26; i++) {
    const cx0 = rnd() * W;
    const cy0 = rnd() * H;
    const vx = (rnd() - 0.5) * W * 0.35;
    const vy = -H * (0.08 + rnd() * 0.18);
    const x = cx0 + vx * p;
    const y = cy0 + vy * p;
    const r = (0.16 + rnd() * 0.24) * Math.max(W, H) * (0.6 + p * 0.55);
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    const col = i % 3 === 0 ? '185, 245, 70' : '82, 225, 95';
    g.addColorStop(0, `rgba(${col}, ${(0.32 * env).toFixed(3)})`);
    g.addColorStop(0.55, `rgba(${col}, ${(0.14 * env).toFixed(3)})`);
    g.addColorStop(1, `rgba(${col}, 0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }

  // Rising toxic bubbles/spores
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 36; i++) {
    const x = rnd() * W + Math.sin(p * 8 + i) * 18;
    const y = H * (1.05 - ((rnd() + p * (0.6 + rnd() * 0.6)) % 1.15));
    const r = 4 + rnd() * 10;
    ctx.fillStyle = `rgba(190, 255, 110, ${(0.55 * env).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function renderRuna(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  sx: number,
  sy: number,
  p: number,
  seed: number
) {
  const rnd = mulberry(seed);
  const fade = p > 0.78 ? (1 - p) / 0.22 : 1;
  const maxR = Math.hypot(W, H) * 0.78;
  const expand = easeOutCubic(Math.min(1, p / 0.45));
  const rMain = maxR * expand;

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = fade;

  // Expanding arcane energy wash across entire screen
  const bg = ctx.createRadialGradient(sx, sy, 0, sx, sy, rMain);
  bg.addColorStop(0, `rgba(250, 210, 120, ${(0.55 * (1 - p * 0.6)).toFixed(3)})`);
  bg.addColorStop(0.45, `rgba(192, 132, 252, ${(0.38 * fade).toFixed(3)})`);
  bg.addColorStop(1, 'rgba(139, 92, 246, 0)');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Outer & inner rotating arcane sigil rings
  ctx.strokeStyle = '#c084fc';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(sx, sy, rMain * 0.72, 0, TAU);
  ctx.stroke();

  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(sx, sy, rMain * 0.56, 0, TAU);
  ctx.stroke();

  drawPolygon(ctx, sx, sy, rMain * 0.72, 6, p * 2.2);
  ctx.strokeStyle = 'rgba(216, 180, 254, 0.85)';
  ctx.lineWidth = 3;
  ctx.stroke();

  drawPolygon(ctx, sx, sy, rMain * 0.72, 6, -p * 2.2 + Math.PI / 6);
  ctx.strokeStyle = 'rgba(255, 209, 102, 0.75)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Radial rune detonation beams reaching screen borders
  if (p > 0.2) {
    const rayP = (p - 0.2) / 0.8;
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * TAU + rnd() * 0.1;
      const len = maxR * easeOutCubic(Math.min(1, rayP * 1.6));
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(255, 224, 130, 0.75)' : 'rgba(192, 132, 252, 0.8)';
      ctx.lineWidth = (1 - rayP) * 10 + 1.5;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + Math.cos(ang) * len, sy + Math.sin(ang) * len);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function renderRed(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  p: number
) {
  const snap = easeOutCubic(Math.min(1, p / 0.34));
  const fade = p > 0.76 ? (1 - p) / 0.24 : 1;
  // Shrinks/tightens from 1.7x screen size down to 0.98x screen size
  const scale = 1.65 - 0.67 * snap;

  ctx.save();
  ctx.globalAlpha = fade;
  ctx.translate(W / 2, H / 2);
  ctx.scale(scale, scale);
  ctx.translate(-W / 2, -H / 2);

  const cols = 10;
  const rows = 7;
  ctx.strokeStyle = '#d4a359';
  ctx.lineWidth = 4.5;

  // Rope mesh lines across entire screen
  for (let c = 0; c <= cols; c++) {
    const x = (c / cols) * W;
    ctx.beginPath();
    ctx.moveTo(x, -40);
    ctx.quadraticCurveTo(x + (c - cols / 2) * 8 * (1 - snap), H / 2, x, H + 40);
    ctx.stroke();
  }
  for (let r = 0; r <= rows; r++) {
    const y = (r / rows) * H;
    ctx.beginPath();
    ctx.moveTo(-40, y);
    ctx.quadraticCurveTo(W / 2, y + (r - rows / 2) * 8 * (1 - snap), W + 40, y);
    ctx.stroke();
  }

  // Highlight rope knots
  ctx.fillStyle = '#fff1cc';
  for (let c = 1; c < cols; c++) {
    for (let r = 1; r < rows; r++) {
      ctx.beginPath();
      ctx.arc((c / cols) * W, (r / rows) * H, 4.5, 0, TAU);
      ctx.fill();
    }
  }
  ctx.restore();

  // Snap shockwave ring when net locks tight
  if (p > 0.25) {
    const sp = (p - 0.25) / 0.75;
    ctx.save();
    ctx.strokeStyle = `rgba(242, 184, 75, ${((1 - sp) * 0.65).toFixed(3)})`;
    ctx.lineWidth = 6 * (1 - sp);
    ctx.strokeRect(12, 12, W - 24, H - 24);
    ctx.restore();
  }
}

function renderDerrumbe(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  p: number,
  seed: number
) {
  const rnd = mulberry(seed);
  const fade = p > 0.78 ? (1 - p) / 0.22 : 1;

  // Falling heavy boulders & ceiling slabs across the full screen width
  for (let i = 0; i < 24; i++) {
    const delay = rnd() * 0.42;
    const dur = 0.42 + rnd() * 0.24;
    const local = (p - delay) / dur;
    if (local < 0 || local > 1.25) continue;

    const fall = Math.min(1.15, local * local * 1.15);
    const rx = (0.04 + rnd() * 0.92) * W;
    const sz = 28 + rnd() * 58;
    const ry = -sz * 1.5 + (H + sz * 3) * fall;
    const rot = rnd() * TAU + local * (rnd() - 0.5) * 4;

    ctx.save();
    ctx.globalAlpha = fade;
    ctx.translate(rx, ry);
    ctx.rotate(rot);

    // Motion streak above falling boulder
    ctx.strokeStyle = 'rgba(220, 200, 175, 0.32)';
    ctx.lineWidth = sz * 0.6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -sz * 2.4);
    ctx.stroke();

    ctx.fillStyle = i % 2 === 0 ? '#786b5d' : '#574d42';
    drawPolygon(ctx, 0, 0, sz, 7, 0);
    ctx.fill();
    ctx.strokeStyle = '#26211c';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
  }

  // Rising dust plume from the bottom across whole screen
  const dustEnv = p < 0.25 ? p / 0.25 : fade;
  for (let i = 0; i < 14; i++) {
    const dx = ((i + 0.5) / 14) * W + (rnd() - 0.5) * 40;
    const dr = (90 + rnd() * 110) * (0.6 + p * 0.8);
    const dy = H - dr * 0.35 - p * 40;
    const g = ctx.createRadialGradient(dx, dy, 0, dx, dy, dr);
    g.addColorStop(0, `rgba(180, 160, 135, ${(0.35 * dustEnv).toFixed(3)})`);
    g.addColorStop(1, 'rgba(180, 160, 135, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(dx, dy, dr, 0, TAU);
    ctx.fill();
  }
}

function renderAlarma(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  sx: number,
  sy: number,
  p: number
) {
  const fade = p > 0.86 ? (1 - p) / 0.14 : 1;
  // 4 bright nuclear strobe pulses matching the 2s siren wails
  const strobe = Math.max(0, Math.sin(p * Math.PI * 6));
  const flashAlpha = (0.16 + 0.34 * strobe) * fade;

  // Fullscreen red nuclear alert wash + stronger perimeter vignette
  ctx.fillStyle = `rgba(220, 25, 25, ${(flashAlpha * 0.55).toFixed(3)})`;
  ctx.fillRect(0, 0, W, H);

  const vig = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.2, W / 2, H / 2, Math.hypot(W, H) * 0.62);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, `rgba(255, 45, 35, ${(0.65 * (0.4 + 0.6 * strobe) * fade).toFixed(3)})`);
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);

  // Rotating emergency beacon beams sweeping full viewport
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const beamLen = Math.hypot(W, H);
  const baseAngle = p * TAU * 2.5;
  for (let b = 0; b < 2; b++) {
    const a = baseAngle + b * Math.PI;
    ctx.beginPath();
    ctx.moveTo(W / 2, H / 2);
    ctx.arc(W / 2, H / 2, beamLen, a - 0.22, a + 0.22);
    ctx.closePath();
    const bg = ctx.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, beamLen * 0.8);
    bg.addColorStop(0, `rgba(255, 80, 50, ${(0.45 * fade).toFixed(3)})`);
    bg.addColorStop(1, 'rgba(255, 40, 20, 0)');
    ctx.fillStyle = bg;
    ctx.fill();
  }

  // Concentric expanding sonar/alert rings across the whole screen
  for (let rIdx = 0; rIdx < 3; rIdx++) {
    const rp = (p * 2.2 + rIdx * 0.33) % 1;
    const ringR = Math.hypot(W, H) * 0.72 * rp;
    ctx.strokeStyle = `rgba(255, 185, 60, ${((1 - rp) * 0.85 * fade).toFixed(3)})`;
    ctx.lineWidth = 6 * (1 - rp) + 2;
    ctx.beginPath();
    ctx.arc(sx, sy, ringR, 0, TAU);
    ctx.stroke();
  }
  ctx.restore();

  // Top & bottom hazard stripe bars
  const barH = Math.max(10, Math.round(H * 0.025));
  ctx.save();
  ctx.globalAlpha = (0.45 + 0.5 * strobe) * fade;
  ctx.fillStyle = '#ff3b30';
  ctx.fillRect(0, 0, W, barH);
  ctx.fillRect(0, H - barH, W, barH);
  ctx.fillStyle = '#ffd166';
  const step = 44;
  for (let x = -step; x < W + step; x += step) {
    const off = (p * 240) % step;
    ctx.beginPath();
    ctx.moveTo(x + off, 0);
    ctx.lineTo(x + off + 20, 0);
    ctx.lineTo(x + off + 10, barH);
    ctx.lineTo(x + off - 10, barH);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(x - off, H - barH);
    ctx.lineTo(x - off + 20, H - barH);
    ctx.lineTo(x - off + 10, H);
    ctx.lineTo(x - off - 10, H);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function renderRayo(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  sx: number,
  sy: number,
  p: number,
  seed: number
) {
  const fade = p > 0.72 ? (1 - p) / 0.28 : 1;
  const flash = Math.max(0, Math.sin(p * Math.PI * 5));

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  if (p < 0.25) {
    ctx.fillStyle = `rgba(180, 235, 255, ${((1 - p / 0.25) * 0.45).toFixed(3)})`;
    ctx.fillRect(0, 0, W, H);
  }

  const slot = Math.floor(p * 12);
  const rnd = mulberry(seed + slot * 97);
  const bolts = 8;
  const maxR = Math.hypot(W, H) * 0.85;
  for (let i = 0; i < bolts; i++) {
    const ang = (i / bolts) * TAU + (rnd() - 0.5) * 0.4;
    const tx = sx + Math.cos(ang) * maxR;
    const ty = sy + Math.sin(ang) * maxR;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    drawLightningChain(ctx, sx, sy, tx, ty, rnd, Math.min(W, H) * 0.22, 4);
    ctx.strokeStyle = `rgba(126, 232, 255, ${(0.55 * (0.4 + 0.6 * flash) * fade).toFixed(3)})`;
    ctx.lineWidth = 8;
    ctx.stroke();
    ctx.strokeStyle = `rgba(255, 255, 255, ${(0.95 * fade).toFixed(3)})`;
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }
  ctx.restore();
}

function renderHielo(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  sx: number,
  sy: number,
  p: number,
  seed: number
) {
  const rnd = mulberry(seed);
  const fade = p > 0.76 ? (1 - p) / 0.24 : 1;
  const expand = easeOutCubic(Math.min(1, p / 0.35));

  // Fullscreen frost vignette
  const vig = ctx.createRadialGradient(sx, sy, 20, sx, sy, Math.hypot(W, H) * 0.65);
  vig.addColorStop(0, `rgba(220, 250, 255, ${(0.25 * fade).toFixed(3)})`);
  vig.addColorStop(1, `rgba(120, 215, 255, ${(0.45 * fade).toFixed(3)})`);
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);

  // Flying ice shards bursting across full screen
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = fade;
  for (let i = 0; i < 24; i++) {
    const ang = (i / 24) * TAU + (rnd() - 0.5) * 0.2;
    const dist = Math.hypot(W, H) * (0.25 + rnd() * 0.65) * expand;
    const x = sx + Math.cos(ang) * dist;
    const y = sy + Math.sin(ang) * dist;
    const sz = 16 + rnd() * 26;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.fillStyle = 'rgba(186, 242, 255, 0.85)';
    ctx.beginPath();
    ctx.moveTo(sz, 0);
    ctx.lineTo(-sz * 0.5, -sz * 0.3);
    ctx.lineTo(-sz * 0.25, 0);
    ctx.lineTo(-sz * 0.5, sz * 0.3);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function renderFuego(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  sx: number,
  sy: number,
  p: number,
  seed: number
) {
  const rnd = mulberry(seed);
  const fade = p > 0.74 ? (1 - p) / 0.26 : 1;
  const maxR = Math.hypot(W, H) * 0.8;
  const blastR = maxR * easeOutCubic(Math.min(1, p / 0.48));

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, blastR);
  g.addColorStop(0, `rgba(255, 250, 200, ${(0.85 * (1 - p * 0.65) * fade).toFixed(3)})`);
  g.addColorStop(0.35, `rgba(255, 130, 35, ${(0.65 * fade).toFixed(3)})`);
  g.addColorStop(0.75, `rgba(220, 45, 15, ${(0.35 * fade).toFixed(3)})`);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  for (let i = 0; i < 45; i++) {
    const ang = rnd() * TAU;
    const dist = maxR * (0.2 + rnd() * 0.85) * easeOutCubic(p);
    const x = sx + Math.cos(ang) * dist;
    const y = sy + Math.sin(ang) * dist - p * 80;
    const r = 4 + rnd() * 12;
    ctx.fillStyle = `rgba(255, 200, 90, ${((1 - p) * 0.9).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function renderGenericBurst(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  sx: number,
  sy: number,
  p: number,
  seed: number,
  accent: string,
  secondary: string
) {
  const rnd = mulberry(seed);
  const fade = p > 0.75 ? (1 - p) / 0.25 : 1;
  const maxR = Math.hypot(W, H) * 0.78;
  const ringR = maxR * easeOutCubic(p);

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = fade;

  const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, ringR);
  g.addColorStop(0, 'rgba(255,255,255,0.65)');
  g.addColorStop(0.4, `${accent}66`);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = secondary;
  ctx.lineWidth = Math.max(3, 12 * (1 - p));
  ctx.beginPath();
  ctx.arc(sx, sy, ringR, 0, TAU);
  ctx.stroke();

  for (let i = 0; i < 36; i++) {
    const ang = rnd() * TAU;
    const dist = maxR * (0.2 + rnd() * 0.8) * easeOutCubic(p);
    const x = sx + Math.cos(ang) * dist;
    const y = sy + Math.sin(ang) * dist;
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - Math.cos(ang) * 26, y - Math.sin(ang) * 26);
    ctx.stroke();
  }
  ctx.restore();
}

function renderLlamarada(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  p: number,
  seed: number
) {
  const rnd = mulberry(seed);
  const fade = p > 0.72 ? (1 - p) / 0.28 : 1;
  const sweep = easeOutCubic(Math.min(1, p / 0.45));

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  // Fullscreen blazing inferno wave sweeping left-to-right across the entire viewport
  const waveX = W * (1.25 * sweep);
  const bg = ctx.createLinearGradient(0, H * 0.5, waveX + 80, H * 0.5);
  bg.addColorStop(0, `rgba(255, 240, 170, ${(0.55 * fade).toFixed(3)})`);
  bg.addColorStop(0.45, `rgba(255, 115, 20, ${(0.62 * fade).toFixed(3)})`);
  bg.addColorStop(0.85, `rgba(210, 35, 10, ${(0.42 * fade).toFixed(3)})`);
  bg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Roaring flame tongues & swirling fireballs filling the viewport
  for (let i = 0; i < 24; i++) {
    const rowY = (0.06 + rnd() * 0.88) * H;
    const delay = rnd() * 0.24;
    const lp = clamp((p - delay) / 0.55, 0, 1.1);
    if (lp <= 0) continue;
    const fx = -W * 0.1 + W * 1.28 * easeOutCubic(Math.min(1, lp));
    const fy = rowY + Math.sin(p * 14 + i) * 35;
    const r = (0.11 + rnd() * 0.16) * Math.max(W, H) * (0.65 + lp * 0.45);
    const fg = ctx.createRadialGradient(fx, fy, 0, fx, fy, r);
    fg.addColorStop(0, `rgba(255, 250, 200, ${(0.72 * fade).toFixed(3)})`);
    fg.addColorStop(0.4, `rgba(255, 120, 20, ${(0.48 * fade).toFixed(3)})`);
    fg.addColorStop(1, 'rgba(200, 30, 0, 0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.arc(fx, fy, r, 0, TAU);
    ctx.fill();
  }

  // Rising scorching sparks & embers across screen
  for (let i = 0; i < 56; i++) {
    const x = ((rnd() * W + p * W * (0.5 + rnd() * 0.7)) % (W + 40)) - 20;
    const y = rnd() * H - p * 120 * (0.4 + rnd());
    const r = 3 + rnd() * 8;
    ctx.fillStyle = `rgba(255, 215, 95, ${(0.88 * fade).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function renderRayoArco(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  p: number,
  seed: number
) {
  const fade = p > 0.74 ? (1 - p) / 0.26 : 1;
  const strobe = Math.max(0, Math.sin(p * Math.PI * 8));

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  // Electric cyan strobe wash
  ctx.fillStyle = `rgba(56, 189, 248, ${((0.12 + 0.28 * strobe) * fade).toFixed(3)})`;
  ctx.fillRect(0, 0, W, H);

  // Twin side discharge hotspots
  for (const px of [W * 0.04, W * 0.96]) {
    const g = ctx.createRadialGradient(px, H * 0.5, 0, px, H * 0.5, Math.min(W, H) * 0.42);
    g.addColorStop(0, `rgba(224, 247, 255, ${(0.85 * fade).toFixed(3)})`);
    g.addColorStop(0.5, `rgba(56, 189, 248, ${(0.4 * fade).toFixed(3)})`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(px, H * 0.5, Math.min(W, H) * 0.42, 0, TAU);
    ctx.fill();
  }

  // Crackling high-voltage arcs jumping edge to edge across whole screen
  const slot = Math.floor(p * 18);
  const rnd = mulberry(seed + slot * 131);
  for (let i = 0; i < 6; i++) {
    const y0 = H * (0.15 + rnd() * 0.7);
    const y1 = H * (0.15 + rnd() * 0.7);
    ctx.beginPath();
    ctx.moveTo(0, y0);
    drawLightningChain(ctx, 0, y0, W, y1, rnd, H * 0.28, 4);
    ctx.strokeStyle = `rgba(56, 189, 248, ${(0.75 * fade).toFixed(3)})`;
    ctx.lineWidth = 10;
    ctx.stroke();
    ctx.strokeStyle = `rgba(255, 255, 255, ${(0.95 * fade).toFixed(3)})`;
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  ctx.restore();
}

function renderEscarcha(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  p: number,
  seed: number
) {
  const rnd = mulberry(seed);
  const fade = p > 0.76 ? (1 - p) / 0.24 : 1;
  const freeze = easeOutCubic(Math.min(1, p / 0.35));

  // Heavy freezing frost vignette creeping inward from all edges
  const vig = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * (0.42 - 0.22 * freeze), W / 2, H / 2, Math.hypot(W, H) * 0.6);
  vig.addColorStop(0, `rgba(186, 230, 253, ${(0.12 * fade).toFixed(3)})`);
  vig.addColorStop(0.65, `rgba(56, 189, 248, ${(0.38 * fade).toFixed(3)})`);
  vig.addColorStop(1, `rgba(224, 247, 255, ${(0.72 * fade).toFixed(3)})`);
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);

  // Crystal frost spikes growing from perimeter + flying ice lances
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = fade;
  for (let i = 0; i < 20; i++) {
    const cx = rnd() * W;
    const cy = rnd() * H;
    const sz = (30 + rnd() * 55) * freeze;
    const rot = rnd() * TAU + p * 0.8;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.strokeStyle = 'rgba(224, 247, 255, 0.8)';
    ctx.lineWidth = 2.5;
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * -sz, Math.sin(a) * -sz);
      ctx.lineTo(Math.cos(a) * sz, Math.sin(a) * sz);
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}

function renderAcido(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  p: number,
  seed: number
) {
  const rnd = mulberry(seed);
  const fade = p > 0.78 ? (1 - p) / 0.22 : 1;

  // Corrosive neon-lime wash
  ctx.fillStyle = `rgba(101, 163, 13, ${(0.22 * fade).toFixed(3)})`;
  ctx.fillRect(0, 0, W, H);

  // Sizzling acid rain streaks plunging top-to-bottom across full screen
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 38; i++) {
    const rx = rnd() * W;
    const delay = rnd() * 0.45;
    const lp = ((p - delay) * 1.8) % 1;
    if (p < delay) continue;
    const ry = -60 + (H + 140) * lp;
    const len = 45 + rnd() * 65;
    const grad = ctx.createLinearGradient(rx, ry - len, rx, ry);
    grad.addColorStop(0, 'rgba(163, 230, 53, 0)');
    grad.addColorStop(1, `rgba(217, 249, 157, ${(0.9 * fade).toFixed(3)})`);
    ctx.strokeStyle = grad;
    ctx.lineWidth = 3 + rnd() * 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(rx, ry - len);
    ctx.lineTo(rx - 10, ry);
    ctx.stroke();
  }

  // Bubbling acid puddles / splatters expanding across viewport
  for (let i = 0; i < 20; i++) {
    const bx = rnd() * W;
    const by = H * (0.15 + rnd() * 0.82);
    const bp = (p * 1.7 + rnd()) % 1;
    const br = (14 + rnd() * 36) * easeOutCubic(bp);
    ctx.strokeStyle = `rgba(190, 242, 100, ${((1 - bp) * 0.75 * fade).toFixed(3)})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, TAU);
    ctx.stroke();
  }
  ctx.restore();
}

function renderEsporas(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  p: number,
  seed: number
) {
  const rnd = mulberry(seed);
  const env = p < 0.18 ? p / 0.18 : p > 0.74 ? (1 - p) / 0.26 : 1;

  // Dreamy hypnotic violet wash
  const vig = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.12, W / 2, H / 2, Math.hypot(W, H) * 0.65);
  vig.addColorStop(0, `rgba(168, 85, 247, ${(0.18 * env).toFixed(3)})`);
  vig.addColorStop(1, `rgba(107, 33, 168, ${(0.48 * env).toFixed(3)})`);
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);

  // Drifting narcotic spore clouds
  for (let i = 0; i < 20; i++) {
    const cx = rnd() * W + Math.sin(p * 4 + i) * 55;
    const cy = rnd() * H - p * 45;
    const r = (0.14 + rnd() * 0.2) * Math.max(W, H);
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    g.addColorStop(0, `rgba(216, 180, 254, ${(0.28 * env).toFixed(3)})`);
    g.addColorStop(1, 'rgba(147, 51, 234, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, TAU);
    ctx.fill();
  }

  // Bioluminescent magenta & violet spore orbs
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 48; i++) {
    const x = rnd() * W + Math.cos(p * 6 + i * 0.7) * 28;
    const y = rnd() * H + Math.sin(p * 5 + i * 0.9) * 28;
    const pulse = 0.5 + 0.5 * Math.sin(p * 12 + i);
    const r = (4 + rnd() * 11) * (0.7 + 0.5 * pulse);
    ctx.fillStyle = `rgba(240, 171, 252, ${(0.75 * env).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function renderTeletransporte(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  sx: number,
  sy: number,
  p: number,
  seed: number
) {
  const rnd = mulberry(seed);
  const fade = p > 0.8 ? (1 - p) / 0.2 : 1;
  const maxR = Math.hypot(W, H) * 0.75;
  const pull = p < 0.6 ? easeInOutQuad(p / 0.6) : 1 - easeOutCubic((p - 0.6) / 0.4);

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  // Dimensional purple/cyan rift glow
  const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, maxR * 0.8);
  g.addColorStop(0, `rgba(255, 255, 255, ${(0.72 * fade).toFixed(3)})`);
  g.addColorStop(0.28, `rgba(56, 189, 248, ${(0.48 * fade).toFixed(3)})`);
  g.addColorStop(0.65, `rgba(168, 85, 247, ${(0.35 * fade).toFixed(3)})`);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Swirling portal vortex arms + inward-warping star streaks
  for (let i = 0; i < 32; i++) {
    const baseA = (i / 32) * TAU + p * 6.5;
    const rOuter = maxR * (0.35 + rnd() * 0.6) * (1 - pull * 0.55);
    const rInner = Math.max(12, rOuter * 0.28);
    ctx.strokeStyle = i % 2 === 0 ? `rgba(165, 243, 252, ${(0.8 * fade).toFixed(3)})` : `rgba(216, 180, 254, ${(0.8 * fade).toFixed(3)})`;
    ctx.lineWidth = 3 + rnd() * 4;
    ctx.beginPath();
    ctx.moveTo(sx + Math.cos(baseA) * rOuter, sy + Math.sin(baseA) * rOuter);
    ctx.lineTo(sx + Math.cos(baseA + 0.35) * rInner, sy + Math.sin(baseA + 0.35) * rInner);
    ctx.stroke();
  }

  // Planar snap flash near midpoint
  if (p > 0.54 && p < 0.74) {
    const fp = 1 - Math.abs(p - 0.64) / 0.1;
    ctx.fillStyle = `rgba(240, 249, 255, ${(0.65 * fp).toFixed(3)})`;
    ctx.fillRect(0, 0, W, H);
  }
  ctx.restore();
}

function renderGravedad(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  p: number,
  seed: number
) {
  const rnd = mulberry(seed);
  const fade = p > 0.8 ? (1 - p) / 0.2 : 1;

  // Indigo gravity distortion tint
  ctx.fillStyle = `rgba(49, 46, 129, ${(0.28 * fade).toFixed(3)})`;
  ctx.fillRect(0, 0, W, H);

  const rising = p < 0.62;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  // Vertical gravity streaks & floating debris rising (0..0.62) then slamming down (0.62..1)
  for (let i = 0; i < 36; i++) {
    const x = rnd() * W;
    const startY = rnd() * H;
    const speed = 0.7 + rnd() * 0.8;
    const y = rising
      ? ((startY - p * H * 2.2 * speed) % H + H) % H
      : ((startY + (p - 0.62) * H * 3.8 * speed) % H);
    const streakLen = rising ? 55 + rnd() * 75 : 80 + rnd() * 110;
    ctx.strokeStyle = rising
      ? `rgba(165, 180, 252, ${(0.72 * fade).toFixed(3)})`
      : `rgba(224, 231, 255, ${(0.88 * fade).toFixed(3)})`;
    ctx.lineWidth = 2.5 + rnd() * 3.5;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, rising ? y + streakLen : y - streakLen);
    ctx.stroke();
  }

  // Upward levitation chevrons during inversion, slam wave when gravity returns
  if (rising) {
    for (let i = 0; i < 10; i++) {
      const cx = ((i + 0.5) / 10) * W;
      const cy = H * (1 - ((p * 2.1 + i * 0.17) % 1));
      ctx.strokeStyle = `rgba(129, 140, 248, ${(0.55 * fade).toFixed(3)})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx - 28, cy + 16);
      ctx.lineTo(cx, cy - 12);
      ctx.lineTo(cx + 28, cy + 16);
      ctx.stroke();
    }
  } else {
    const sp = (p - 0.62) / 0.38;
    const slamH = H * (1 - sp * 0.15);
    ctx.strokeStyle = `rgba(199, 210, 254, ${((1 - sp) * 0.85).toFixed(3)})`;
    ctx.lineWidth = 14 * (1 - sp);
    ctx.beginPath();
    ctx.moveTo(0, slamH);
    ctx.lineTo(W, slamH);
    ctx.stroke();
  }
  ctx.restore();
}

function renderCepo(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  p: number,
  seed: number
) {
  const rnd = mulberry(seed);
  const fade = p > 0.74 ? (1 - p) / 0.26 : 1;
  const snap = easeOutCubic(Math.min(1, p / 0.22));

  // Red impact vignette when jaws slam shut
  if (p >= 0.16) {
    const imp = Math.max(0, 1 - (p - 0.16) / 0.5);
    const vig = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.2, W / 2, H / 2, Math.hypot(W, H) * 0.6);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, `rgba(220, 38, 38, ${(0.58 * imp).toFixed(3)})`);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);
  }

  // Massive full-screen steel teeth snapping from top and bottom toward screen center
  const teeth = 9;
  const toothW = W / teeth;
  const toothH = H * 0.32;
  const travel = H * 0.56 * snap;

  ctx.save();
  ctx.globalAlpha = fade;
  for (let i = 0; i < teeth; i++) {
    const x0 = i * toothW;
    const xm = x0 + toothW * 0.5;
    const x1 = x0 + toothW;

    // Upper jaw tooth
    const topBase = -toothH * 0.7 + travel;
    const topTip = topBase + toothH;
    const ug = ctx.createLinearGradient(xm, topBase, xm, topTip);
    ug.addColorStop(0, '#475569');
    ug.addColorStop(0.8, '#e2e8f0');
    ug.addColorStop(1, '#ffffff');
    ctx.fillStyle = ug;
    ctx.beginPath();
    ctx.moveTo(x0, topBase);
    ctx.lineTo(xm, topTip);
    ctx.lineTo(x1, topBase);
    ctx.closePath();
    ctx.fill();

    // Lower jaw tooth (offset slightly so teeth interlock visually)
    const botBase = H + toothH * 0.7 - travel;
    const botTip = botBase - toothH;
    const lg = ctx.createLinearGradient(xm, botBase, xm, botTip);
    lg.addColorStop(0, '#475569');
    lg.addColorStop(0.8, '#e2e8f0');
    lg.addColorStop(1, '#ffffff');
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.moveTo(x0, botBase);
    ctx.lineTo(xm, botTip);
    ctx.lineTo(x1, botBase);
    ctx.closePath();
    ctx.fill();
  }

  // Sparks bursting from horizontal bite seam
  if (p > 0.18) {
    const sp = (p - 0.18) / 0.55;
    if (sp < 1) {
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 28; i++) {
        const sx = rnd() * W;
        const ang = (rnd() - 0.5) * Math.PI;
        const dist = (40 + rnd() * 160) * easeOutCubic(sp);
        const x = sx + Math.cos(ang) * dist * (i % 2 === 0 ? 1 : -1);
        const y = H / 2 + Math.sin(ang) * dist;
        ctx.fillStyle = `rgba(255, 200, 90, ${((1 - sp) * 0.95).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, 3.5, 0, TAU);
        ctx.fill();
      }
    }
  }
  ctx.restore();
}

function renderMimico(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  p: number,
  seed: number
) {
  const rnd = mulberry(seed);
  const fade = p > 0.76 ? (1 - p) / 0.24 : 1;
  const reach = p < 0.45 ? easeOutCubic(p / 0.45) : 1 - easeInOutQuad((p - 0.45) / 0.55) * 0.35;

  // Dark void perimeter vignette
  const vig = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.16, W / 2, H / 2, Math.hypot(W, H) * 0.62);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, `rgba(15, 6, 30, ${(0.78 * fade).toFixed(3)})`);
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);

  // 10 writhing shadow tentacles lashing inward from all 4 screen borders
  ctx.save();
  ctx.globalAlpha = fade;
  for (let i = 0; i < 10; i++) {
    const edge = i % 4;
    const tPos = 0.15 + rnd() * 0.7;
    const sx = edge === 0 ? 0 : edge === 1 ? W : tPos * W;
    const sy = edge === 2 ? 0 : edge === 3 ? H : tPos * H;
    const tx = W * (0.28 + rnd() * 0.44);
    const ty = H * (0.28 + rnd() * 0.44);

    const ex = sx + (tx - sx) * reach;
    const ey = sy + (ty - sy) * reach;
    const wave = Math.sin(p * 16 + i * 1.4) * Math.min(W, H) * 0.1;
    const cx = (sx + ex) / 2 + (edge < 2 ? 0 : wave);
    const cy = (sy + ey) / 2 + (edge >= 2 ? 0 : wave);

    ctx.strokeStyle = '#3b0764';
    ctx.lineWidth = 34;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(cx, cy, ex, ey);
    ctx.stroke();

    ctx.strokeStyle = '#a855f7';
    ctx.lineWidth = 10;
    ctx.stroke();

    ctx.strokeStyle = '#f43f5e';
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  ctx.restore();
}

function renderLuzCegadora(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  sx: number,
  sy: number,
  p: number
) {
  const fade = p > 0.7 ? (1 - p) / 0.3 : 1;
  const flash = p < 0.2 ? p / 0.2 : Math.max(0, 1 - (p - 0.2) / 0.55);

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  // Blinding white-gold full viewport flashbang
  ctx.fillStyle = `rgba(255, 250, 215, ${(0.82 * flash).toFixed(3)})`;
  ctx.fillRect(0, 0, W, H);

  // Rotating sunbeam rays sweeping the entire viewport
  const maxR = Math.hypot(W, H) * 1.1;
  const rays = 12;
  const rot = p * 1.6;
  for (let i = 0; i < rays; i++) {
    const a = rot + (i / rays) * TAU;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.arc(sx, sy, maxR, a - 0.08, a + 0.08);
    ctx.closePath();
    const rg = ctx.createRadialGradient(sx, sy, 0, sx, sy, maxR * 0.85);
    rg.addColorStop(0, `rgba(255, 255, 255, ${(0.65 * fade).toFixed(3)})`);
    rg.addColorStop(0.5, `rgba(253, 224, 71, ${(0.35 * fade).toFixed(3)})`);
    rg.addColorStop(1, 'rgba(253, 224, 71, 0)');
    ctx.fillStyle = rg;
    ctx.fill();
  }

  // Concentric radiant flare rings
  for (let r = 0; r < 2; r++) {
    const rp = clamp((p - r * 0.14) / 0.75, 0, 1);
    const rad = Math.hypot(W, H) * 0.72 * easeOutCubic(rp);
    ctx.strokeStyle = `rgba(254, 240, 138, ${((1 - rp) * 0.8 * fade).toFixed(3)})`;
    ctx.lineWidth = 8 * (1 - rp) + 2;
    ctx.beginPath();
    ctx.arc(sx, sy, rad, 0, TAU);
    ctx.stroke();
  }
  ctx.restore();
}

export function renderTrapBursts(
  ctx: CanvasRenderingContext2D,
  bursts: TrapBurstRuntime[],
  now: number,
  view: { x: number; y: number; s: number },
  viewW: number,
  viewH: number
): TrapBurstRuntime[] {
  const remaining: TrapBurstRuntime[] = [];
  const W = Math.max(100, viewW);
  const H = Math.max(100, viewH);

  for (const b of bursts) {
    const elapsed = now - b.startedAt;
    if (elapsed < 0 || elapsed >= b.durationMs) continue;
    remaining.push(b);

    const p = clamp(elapsed / b.durationMs, 0, 1);
    const sx = clamp(view.x + b.x * view.s, 0, W);
    const sy = clamp(view.y + b.y * view.s, 0, H);

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, W, H);
    ctx.clip();

    switch (b.kind) {
      case 'dardos':
        renderDardos(ctx, W, H, p, b.seed);
        break;
      case 'cuchillas':
        renderCuchillas(ctx, W, H, p, b.seed);
        break;
      case 'bola':
        renderBola(ctx, W, H, p, b.seed);
        break;
      case 'foso':
        renderFoso(ctx, W, H, sx, sy, p, b.seed);
        break;
      case 'aguja':
        renderAguja(ctx, W, H, p, b.seed);
        break;
      case 'gas':
        renderGas(ctx, W, H, p, b.seed);
        break;
      case 'runa':
        renderRuna(ctx, W, H, sx, sy, p, b.seed);
        break;
      case 'red':
        renderRed(ctx, W, H, p);
        break;
      case 'derrumbe':
        renderDerrumbe(ctx, W, H, p, b.seed);
        break;
      case 'alarma':
        renderAlarma(ctx, W, H, sx, sy, p);
        break;
      case 'llamarada':
        renderLlamarada(ctx, W, H, p, b.seed);
        break;
      case 'rayo_arco':
        renderRayoArco(ctx, W, H, p, b.seed);
        break;
      case 'escarcha':
        renderEscarcha(ctx, W, H, p, b.seed);
        break;
      case 'acido':
        renderAcido(ctx, W, H, p, b.seed);
        break;
      case 'esporas':
        renderEsporas(ctx, W, H, p, b.seed);
        break;
      case 'teletransporte':
        renderTeletransporte(ctx, W, H, sx, sy, p, b.seed);
        break;
      case 'gravedad':
        renderGravedad(ctx, W, H, p, b.seed);
        break;
      case 'cepo':
        renderCepo(ctx, W, H, p, b.seed);
        break;
      case 'mimico':
        renderMimico(ctx, W, H, p, b.seed);
        break;
      case 'luz_cegadora':
        renderLuzCegadora(ctx, W, H, sx, sy, p);
        break;
      case 'rayo':
        renderRayo(ctx, W, H, sx, sy, p, b.seed);
        break;
      case 'hielo':
        renderHielo(ctx, W, H, sx, sy, p, b.seed);
        break;
      case 'fuego':
        renderFuego(ctx, W, H, sx, sy, p, b.seed);
        break;
      default:
        renderGenericBurst(ctx, W, H, sx, sy, p, b.seed, b.accentColor, b.secondaryColor);
        break;
    }

    ctx.restore();
  }

  return remaining;
}
