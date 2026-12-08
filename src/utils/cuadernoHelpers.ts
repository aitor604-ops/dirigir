export interface AbilitySlot {
  n: string;
  u: number;
  m: number;
}

export interface SceneEntry {
  t: string;
  n: string;
  x: string;
  s: string;
  mp: string;
  d: boolean;
}

export interface NpcEntry {
  n: string;
  v: string;
  m: string;
  s: string;
  x: string;
}

export interface ThreadEntry {
  n: string;
  e: string;
  x: string;
}

export interface EncounterEnemyRow {
  n: string;
  q: number;
  pg: string;
  h: number;
  a?: number;
  rol?: string;
}

export interface EncounterEntry {
  n: string;
  x: string;
  e: EncounterEnemyRow[];
}

export interface CombatantEntry {
  n: string;
  monName?: string;
  rol?: string;
  i: number;
  h: number;
  m: number;
  a?: number;
  c: string;
  pg?: string;
  pid?: string;
  ab?: AbilitySlot[];
}

export interface PlayerEntry {
  id: string;
  n: string;
  j: string;
  c: string;
  a: number;
  h: number;
  m: number;
  b: number;
  p: number;
  x: string;
  ab?: AbilitySlot[];
}

export interface LogEntry {
  t: string;
  x: string;
}

export interface SessionData {
  s: {
    title: string;
    prev: string;
    goal: string;
    hook: string;
    ia?: boolean;
  };
  sc: SceneEntry[];
  np: NpcEntry[];
  cb: {
    round: number;
    turn: number;
    l: CombatantEntry[];
  };
  lg: LogEntry[];
  pj: PlayerEntry[];
  hl: ThreadEntry[];
  en: EncounterEntry[];
}

export interface SessionItem {
  id: string;
  name: string;
  t: number;
  data: SessionData;
}

export interface MemorizedMonster {
  n: string;
  pg: string;
  h: number;
  a: number;
  cr?: string;
}

export interface CampaignEntry {
  id: number | string;
  nombre: string;
  raw: string;
  campos: Record<string, string>;
  oculto?: boolean;
}

export type CampaignDb = Record<string, CampaignEntry[]>;

export interface PlayerReport {
  tipo?: string;
  jugador?: string;
  pj?: string;
  oro?: number | string;
  fecha?: string;
  clase?: string;
  notas?: string;
  items?: string[];
  seguimiento?: Array<{ nombre: string; cat: string; nota?: string }>;
}

export interface IaConfig {
  prov: 'groq' | 'gemini';
  key: string;
  mods: Record<string, string>;
}

export const CAMPAIGN_CATS = [
  {
    k: 'ciudades',
    n: 'Ciudades',
    f: [
      'Descripción de la ciudad',
      'PNJ que conocen en ella',
      'Tiendas (si las hay y las conocen)',
      'Ambiente',
      'Reputación de los jugadores en ella',
      'Líderes',
      'Gremios',
      'Facciones y su implicación en la ciudad',
    ],
  },
  {
    k: 'lugares',
    n: 'Lugares',
    f: ['Tipo de terreno', 'Dimensiones', 'Tipo de enemigos', 'Objetos obtenidos', 'NPCs conocidos'],
  },
  {
    k: 'objetos',
    n: 'Objetos',
    f: ['Dónde se encontró y quién', 'Qué hace o para qué sirve', 'Precio', 'Quién lo necesita', 'Quién se lo dio'],
  },
  {
    k: 'jugadores',
    n: 'Jugadores',
    f: [
      'Nombre del jugador',
      'Personaje (raza y clase)',
      'Personalidad',
      'De dónde viene',
      'Metas y motivaciones',
      'Relación con otros personajes y PNJ',
      'Notas',
    ],
  },
  {
    k: 'pj',
    n: 'PNJ',
    f: ['Lugar donde os conocisteis', 'Dónde vive', 'Personalidad', 'Metas y motivaciones', 'Relación con jugadores'],
  },
  { k: 'hilos', n: 'Hilos', f: ['Abiertos', 'Cerrados', 'Perdidos'] },
  { k: 'historia', n: 'Historia', f: ['Historia'] },
  { k: 'criticos', n: 'Críticos', f: ['Quién lo sacó', 'Repercusiones'] },
] as const;

export const SC_FIELD = 'Sin clasificar (texto original)';
export const EXTRA_FIELDS = [SC_FIELD] as const;

export const DEFAULT_IA_MODELS: Record<'groq' | 'gemini', string> = {
  groq: 'llama-3.3-70b-versatile',
  gemini: 'gemini-2.5-flash',
};

export const AI_INSP_PROMPTS: Record<string, string> = {
  Nombre: '5 nombres de personajes o lugares acordes al mundo, con una frase cada uno',
  Rumor: '4 rumores de taberna, algunos falsos, ligados a la historia',
  Giro: '3 giros inesperados para la escena que viene',
  Escena: 'una escena lista para jugar: lugar, qué ocurre, un secreto y dos salidas',
  PNJ: 'un PNJ con nombre, voz o gesto, qué quiere y un secreto',
};

export const IMPORT_LABELS: Record<string, string> = {
  jugadores: 'Jugadores',
  pj: 'PNJ',
  lugares: 'Lugares',
  ciudades: 'Ciudades',
  hilos: 'Hilos',
};

export function normText(s: string): string {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function escHtml(s: unknown): string {
  return String(s == null ? '' : s).replace(/[&<>"]/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] || c)
  );
}

export function matchField(catFields: readonly string[], label: string): string | null {
  const l = normText(label);
  if (!l) return null;
  return (
    catFields.find((f) => {
      const n = normText(f);
      return (
        n === l ||
        n.startsWith(l) ||
        (l.length > 3 && l.startsWith(n)) ||
        (l.length > 4 && n.includes(l))
      );
    }) || null
  );
}

export function classifyCampaignText(
  catFields: readonly string[],
  text: string
): Record<string, string> {
  const campos: Record<string, string> = {};
  let curF: string | null = null;
  text.split('\n').forEach((line) => {
    const m = line.match(/^\s*[-•*]?\s*([^:\n]{2,60}):\s*(.*)$/);
    const f = m && matchField(catFields, m[1]);
    if (f && m) {
      curF = f;
      campos[f] = (campos[f] ? campos[f] + '\n' : '') + m[2];
    } else {
      const k = curF || (catFields.length === 1 ? catFields[0] : SC_FIELD);
      campos[k] = (campos[k] !== undefined ? campos[k] + '\n' : '') + line;
    }
  });
  return campos;
}

export function buildSessionContext(session: SessionData, db: CampaignDb): string {
  const cv = (e: CampaignEntry, k: string) => ((e.campos && e.campos[k]) || '').trim();
  const nm = (k: string, limit = 25) =>
    (db[k] || [])
      .slice(0, limit)
      .map((e) => e.nombre)
      .filter(Boolean)
      .join(', ') || 'ninguno';
  const st = (s: string) =>
    (db.hilos || [])
      .map((e) => (cv(e, s) ? `${e.nombre}: ${cv(e, s)}` : ''))
      .filter(Boolean)
      .join(' | ')
      .slice(0, 500) || 'ninguno';

  const lines = [
    `Sesión: ${session.s.title || 'sin título'}`,
    `Resumen anterior: ${session.s.prev || 'sin datos'}`,
    `Objetivo de hoy: ${session.s.goal || 'sin datos'}`,
    `Gancho: ${session.s.hook || 'sin datos'}`,
    `Ciudades: ${nm('ciudades')}`,
    `Lugares: ${nm('lugares')}`,
    `PNJ conocidos: ${nm('pj')}`,
    `Hilos abiertos de la campaña: ${st('Abiertos')}`,
    `Hilos de esta sesión: ${session.hl.filter((h) => h.e === 'Abierto').map((h) => h.n).join(', ') || 'ninguno'}`,
    `Escenas de la sesión: ${session.sc.map((x) => x.n && `${x.n} (${x.t})${x.x ? ' - ' + x.x.slice(0, 100) : ''}${x.mp ? ` [mapa: ${x.mp}]` : ''}`).filter(Boolean).join('; ') || 'ninguno'}`,
    `PNJ de la sesión: ${session.np.map((x) => x.n && `${x.n}${x.m ? ` (quiere: ${x.m.slice(0, 60)})` : ''}`).filter(Boolean).join('; ') || 'ninguno'}`,
    `Jugadores: ${session.pj.map((x) => x.n && `${x.n}${x.c ? ` (${x.c})` : ''}`).filter(Boolean).join('; ') || 'ninguno'}`,
    `Encuentros planeados: ${session.en.map((x) => x.n && `${x.n}: ${x.e.map((m) => `${m.q} ${m.n}`).join(', ')}`).filter(Boolean).join('; ') || 'ninguno'}`,
    `Hilos cerrados y perdidos de la campaña: ${st('Cerrados')} / ${st('Perdidos')}`,
    `Objetos de la campaña: ${nm('objetos', 30)}`,
    `Jugadores de la campaña: ${nm('jugadores', 30)}`,
    `Últimas notas del registro: ${session.lg.slice(0, 5).map((x) => x.x.slice(0, 100)).join(' | ') || 'ninguna'}`,
    `Historia reciente de la campaña: ${(db.historia || []).slice(0, 2).map((e) => `${e.nombre || ''}: ${(cv(e, 'Historia') || e.raw || '').slice(0, 500)}`).join(' | ') || 'sin datos'}`,
  ];
  return lines.join('\n').slice(0, 6000);
}

export async function callCuadernoAI(
  cfg: IaConfig,
  prompt: string,
  jsonMode = false
): Promise<string> {
  const key = (cfg.key || '').trim();
  if (!key) throw new Error('Configura tu API key en Configuración IA (pestaña Campaña).');
  const model = (cfg.mods?.[cfg.prov] || DEFAULT_IA_MODELS[cfg.prov]).trim();
  if (cfg.prov === 'groq') {
    const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0,
        messages: [{ role: 'user', content: prompt }],
      }),
    });
    const d = await r.json();
    if (!r.ok) throw new Error(d?.error?.message || `Error ${r.status}`);
    return d.choices?.[0]?.message?.content || '';
  }

  const r = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: jsonMode
          ? { temperature: 0, responseMimeType: 'application/json' }
          : { temperature: 0.4 },
      }),
    }
  );
  const d = await r.json();
  if (!r.ok) throw new Error(d?.error?.message || `Error ${r.status}`);
  return (d.candidates?.[0]?.content?.parts || []).map((p: { text?: string }) => p.text || '').join('');
}

export function cleanJsonArrayFromAI(out: string): Array<Record<string, unknown>> {
  const starts = ['[', '{'].map((c) => out.indexOf(c)).filter((x) => x >= 0);
  if (!starts.length) throw new Error('La respuesta no contiene JSON');
  const i = Math.min(...starts);
  const j = Math.max(out.lastIndexOf(']'), out.lastIndexOf('}'));
  let a = JSON.parse(out.slice(i, j + 1));
  if (!Array.isArray(a)) {
    a = Array.isArray(a?.fichas) ? a.fichas : [a];
  }
  return a;
}

export function mapCampaignEntriesToSession(
  impKey: string,
  entries: CampaignEntry[]
): Array<
  | { list: 'pj'; item: PlayerEntry }
  | { list: 'np'; item: NpcEntry }
  | { list: 'sc'; item: SceneEntry }
  | { list: 'hl'; item: ThreadEntry }
> {
  const cv = (e: CampaignEntry, k: string) => ((e.campos && e.campos[k]) || '').trim();
  const cf = (e: CampaignEntry, ...ks: string[]) =>
    ks
      .filter((k) => cv(e, k))
      .map((k) => `${k}: ${cv(e, k)}`)
      .join('\n');
  const rw = (e: CampaignEntry) => (e.raw || '').trim().slice(0, 600);
  const uid = () => Math.random().toString(36).slice(2, 8);

  const out: Array<
    | { list: 'pj'; item: PlayerEntry }
    | { list: 'np'; item: NpcEntry }
    | { list: 'sc'; item: SceneEntry }
    | { list: 'hl'; item: ThreadEntry }
  > = [];

  for (const e of entries) {
    if (impKey === 'jugadores') {
      out.push({
        list: 'pj',
        item: {
          id: uid(),
          n: e.nombre || 'Sin título',
          j: cv(e, 'Nombre del jugador'),
          c: cv(e, 'Personaje (raza y clase)'),
          a: 10,
          h: 0,
          m: 0,
          b: 0,
          p: 10,
          x: cf(e, 'Personalidad', 'Metas y motivaciones', 'Notas') || rw(e),
        },
      });
    } else if (impKey === 'pj') {
      out.push({
        list: 'np',
        item: {
          n: e.nombre || 'Sin título',
          v: cv(e, 'Personalidad'),
          m: cv(e, 'Metas y motivaciones'),
          s: '',
          x: cf(e, 'Dónde vive', 'Lugar donde os conocisteis', 'Relación con jugadores') || rw(e),
        },
      });
    } else if (impKey === 'lugares') {
      out.push({
        list: 'sc',
        item: {
          t: 'Exploración',
          n: e.nombre || 'Sin título',
          x: cf(e, 'Tipo de terreno', 'Dimensiones', 'Tipo de enemigos') || rw(e),
          s: cf(e, 'Objetos obtenidos', 'NPCs conocidos'),
          mp: '',
          d: false,
        },
      });
    } else if (impKey === 'ciudades') {
      out.push({
        list: 'sc',
        item: {
          t: 'Social',
          n: e.nombre || 'Sin título',
          x: cf(e, 'Descripción de la ciudad', 'Ambiente') || rw(e),
          s: cf(
            e,
            'PNJ que conocen en ella',
            'Líderes',
            'Gremios',
            'Facciones y su implicación en la ciudad',
            'Tiendas (si las hay y las conocen)',
            'Reputación de los jugadores en ella'
          ),
          mp: '',
          d: false,
        },
      });
    } else if (impKey === 'hilos') {
      const states = [
        ['Abiertos', 'Abierto'],
        ['Cerrados', 'Cerrado'],
        ['Perdidos', 'Perdido'],
      ] as const;
      const matched = states.filter(([k]) => cv(e, k));
      if (matched.length) {
        for (const [k, label] of matched) {
          out.push({
            list: 'hl',
            item: { n: e.nombre || 'Sin título', e: label, x: cv(e, k) },
          });
        }
      } else {
        out.push({
          list: 'hl',
          item: { n: e.nombre || 'Sin título', e: 'Abierto', x: rw(e) },
        });
      }
    }
  }
  return out;
}

type DocBlock =
  | { k: 'h1' | 'h2' | 'h3'; t: string }
  | { k: 'p'; l?: string; t: string }
  | { k: 'ul'; a: string[] }
  | { k: 't'; head: string[]; rows: Array<Array<string | number>> };

export function buildSessionDocModel(session: SessionData): DocBlock[] {
  const s = session.s;
  const M: DocBlock[] = [];
  const H = (l: 1 | 2 | 3, t: string) => M.push({ k: (`h${l}`) as 'h1' | 'h2' | 'h3', t });
  const P = (l: string, t?: string) => {
    if (t && String(t).trim()) M.push({ k: 'p', l, t });
  };
  const T = (head: string[], rows: Array<Array<string | number>>) => {
    if (rows.length) M.push({ k: 't', head, rows });
  };
  const U = (a: string[]) => {
    if (a.length) M.push({ k: 'ul', a });
  };

  H(1, s.title || 'Sesión sin título');
  P('Objetivo', s.goal);
  P('Gancho de arranque', s.hook);
  if ((s.prev || '').trim()) {
    H(2, 'Resumen de la sesión anterior');
    P('', s.prev);
  }
  if (session.pj.length) {
    H(2, 'Jugadores');
    T(
      ['Personaje', 'Jugador', 'Clase y nivel', 'CA', 'PG', 'Iniciativa', 'Pasiva'],
      session.pj.map((x) => [x.n, x.j, x.c, x.a, x.m, (x.b >= 0 ? '+' : '') + x.b, x.p])
    );
    session.pj.forEach((x) => {
      const a = (x.ab || [])
        .filter((y) => y.n)
        .map((y) => `${y.n} (${y.m})`)
        .join(', ');
      if (a) P(`${x.n || 'Jugador'} - habilidades`, a);
      P(`${x.n || 'Jugador'} - notas`, x.x);
    });
  }
  if (session.hl.length) {
    H(2, 'Hilos de la sesión');
    ['Abierto', 'Cerrado', 'Perdido'].forEach((est) => {
      const a = session.hl.filter((x) => x.e === est);
      if (a.length) {
        H(3, `${est}s`);
        U(a.map((x) => (x.n || 'Sin título') + (x.x ? `: ${x.x}` : '')));
      }
    });
  }
  if (session.sc.length) {
    H(2, 'Escenas');
    session.sc.forEach((x, i) => {
      H(3, `${i + 1}. ${x.n || 'Escena sin título'} (${x.t})`);
      P('Mapa', x.mp);
      P('Qué ocurre', x.x);
      P('Secretos y salidas', x.s);
    });
  }
  if (session.np.length) {
    H(2, 'PNJ');
    session.np.forEach((x) => {
      H(3, x.n || 'PNJ sin nombre');
      P('Voz o gesto', x.v);
      P('Quiere', x.m);
      P('Secreto', x.s);
      P('Notas', x.x);
    });
  }
  if (session.en.length) {
    H(2, 'Encuentros');
    session.en.forEach((x) => {
      H(3, x.n || 'Encuentro sin nombre');
      P('Cómo empieza', x.x);
      T(
        ['Monstruo', 'Cantidad', 'PG', 'CA', 'CR / Pág.'],
        x.e.filter((m) => m.n).map((m) => [m.n, m.q, m.h || '', m.a ?? '', m.pg || ''])
      );
    });
  }
  if (session.lg.length) {
    H(2, 'Registro de la sesión');
    U(session.lg.slice().reverse().map((x) => `${x.t} - ${x.x}`));
  }
  return M;
}

export function renderDocMd(blocks: DocBlock[]): string {
  return blocks
    .map((b) => {
      if (b.k === 'p') return (b.l ? `**${b.l}:** ` : '') + b.t;
      if (b.k === 'ul') return b.a.map((x) => `- ${x}`).join('\n');
      if (b.k === 't') {
        return (
          `| ${b.head.join(' | ')} |\n|` +
          b.head.map(() => '---').join('|') +
          '|\n' +
          b.rows.map((r) => `| ${r.map((c) => String(c).replace(/\|/g, '/')).join(' | ')} |`).join('\n')
        );
      }
      const prefix = b.k === 'h1' ? '# ' : b.k === 'h2' ? '## ' : '### ';
      return prefix + b.t;
    })
    .join('\n\n');
}

export function renderDocHtmlFile(title: string, blocks: DocBlock[]): string {
  const nl = (t: string) => escHtml(t).replace(/\n/g, '<br>');
  const body = blocks
    .map((b) => {
      if (b.k === 'p') return `<p>${b.l ? `<b>${escHtml(b.l)}:</b> ` : ''}${nl(b.t)}</p>`;
      if (b.k === 'ul') return `<ul>${b.a.map((x) => `<li>${nl(x)}</li>`).join('')}</ul>`;
      if (b.k === 't')
        return `<table><tr>${b.head.map((c) => `<th>${escHtml(c)}</th>`).join('')}</tr>${b.rows
          .map((r) => `<tr>${r.map((c) => `<td>${escHtml(c)}</td>`).join('')}</tr>`)
          .join('')}</table>`;
      return `<${b.k}>${escHtml(b.t)}</${b.k}>`;
    })
    .join('');

  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escHtml(title || 'Sesión')}</title><style>body{margin:0}.paper{background:#fff;color:#111;padding:18px;max-width:800px;margin:0 auto;font:11.5pt/1.45 Georgia,serif}.paper h1{font:700 1.7rem Georgia,serif;margin:0 0 6px}.paper h2{font:700 1.2rem Georgia,serif;border-bottom:1.5px solid #111;padding-bottom:3px;margin:22px 0 8px}.paper h3{font:700 1rem Georgia,serif;margin:12px 0 2px}.paper p{margin:3px 0}.paper ul{margin:3px 0 3px 18px;padding:0}.paper table{border-collapse:collapse;width:100%;font-size:.9rem;margin:6px 0}.paper th,.paper td{border:1px solid #999;padding:4px 6px;text-align:left;vertical-align:top}.paper th{background:#eee}</style></head><body><div class="paper">${body}</div></body></html>`;
}

export function buildCampaignDocModel(db: CampaignDb, mode: 'ficha' | 'apartado'): DocBlock[] {
  const items: DocBlock[] = [{ k: 'h1', t: 'Cuaderno de Campaña' }];
  for (const c of CAMPAIGN_CATS) {
    items.push({ k: 'h2', t: c.n });
    const es = db[c.k] || [];
    if (!es.length) {
      items.push({ k: 'p', t: 'Sin fichas' });
      continue;
    }
    const extraUsed = EXTRA_FIELDS.filter((x) => es.some((e) => e.campos?.[x] !== undefined));
    const fs: string[] = [...c.f, ...extraUsed];
    if (mode === 'ficha') {
      for (const e of es) {
        items.push({ k: 'h3', t: e.nombre });
        for (const f of fs) {
          if (!EXTRA_FIELDS.includes(f as (typeof EXTRA_FIELDS)[number]) || e.campos?.[f] !== undefined) {
            items.push({ k: 'p', l: f, t: e.campos?.[f] || '' });
          }
        }
      }
    } else {
      for (const f of fs) {
        const rows = es.filter((e) => (e.campos?.[f] || '').trim());
        if (!rows.length) continue;
        items.push({ k: 'h3', t: f });
        for (const e of rows) {
          items.push({ k: 'p', l: e.nombre, t: e.campos?.[f] || '' });
        }
      }
    }
  }
  return items;
}

export function triggerDownload(filename: string, content: string, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
