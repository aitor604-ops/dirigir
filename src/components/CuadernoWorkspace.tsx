import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Copy,
  Dices,
  Download,
  FileText,
  FolderOpen,
  Layers,
  Lock,
  Plus,
  RefreshCw,
  Save,
  ScrollText,
  Search,
  Share2,
  Shield,
  Skull,
  Sparkles,
  Swords,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import type { DeviceMode } from '../types';
import {
  BESTIARY,
  DIFF_LABELS,
  ENTORNO_OPTIONS,
  NARRATIVE_GROUPS,
  TIPO_OPTIONS,
  crLabel,
  findBestiaryMonster,
  generarEncuentroAleatorio,
  generarEncuentroDeGrupo,
  generarEncuentroJefazo,
  modStr,
  normalizeMonsterKey,
  type BestiaryMonster,
  type EncounterDifficulty,
  type GeneratedEncounter,
} from '../data/encounterGeneratorData';
import {
  AI_INSP_PROMPTS,
  CAMPAIGN_CATS,
  DEFAULT_IA_MODELS,
  EXTRA_FIELDS,
  IMPORT_LABELS,
  SC_FIELD,
  buildCampaignDocModel,
  buildSessionContext,
  buildSessionDocModel,
  callCuadernoAI,
  classifyCampaignText,
  cleanJsonArrayFromAI,
  escHtml,
  mapCampaignEntriesToSession,
  matchField,
  normText,
  renderDocHtmlFile,
  renderDocMd,
  triggerDownload,
  type AbilitySlot,
  type CampaignDb,
  type CampaignEntry,
  type CombatantEntry,
  type EncounterEntry,
  type IaConfig,
  type MemorizedMonster,
  type PlayerEntry,
  type PlayerReport,
  type SessionData,
  type SessionItem,
} from '../utils/cuadernoHelpers';

// LocalStorage keys matching standalone Cuaderno del máster HTML for 100% interoperability
const LK = 'cuaderno-sesiones-v1';
const MK = 'cuaderno-bestiario-v1';
const CK = 'cuaderno-campana-v1';
const IK = 'cuaderno-ia';
const RK = 'cuaderno-reportes';

const TABLES = {
  Nombre: [
    'Ilvara Tormo',
    'Brenn Cuervoseco',
    'Maelis Quiroga',
    'Odo el Cojo',
    'Sefira Altamar',
    'Teodric Lanagris',
    'Nuria Piedrabrava',
    'Garrek Dos-Hachas',
    'Yelena Brumal',
    'Pascual Ceniza',
  ],
  Rumor: [
    'Dicen que el molino lleva tres noches sin parar, aunque nadie lo atiende.',
    'Un mercader ofrece oro por mapas de la vieja mina.',
    'La guardia ha doblado las patrullas, pero no dice por qué.',
    'Alguien vio luces bajo el puente después de la medianoche.',
    'El párroco ha dejado de rezar en voz alta.',
    'Una caravana salió hace una semana y no ha llegado.',
    'Hay un forastero pagando las rondas con monedas muy antiguas.',
    'El pozo del pueblo huele distinto desde la luna nueva.',
  ],
  Giro: [
    'Un aliado resulta estar mintiendo en algo importante.',
    'Llega una facción rival al mismo lugar, con el mismo objetivo.',
    'El plan sale bien, pero tiene un coste que nadie vio.',
    'Un PNJ olvidado reaparece pidiendo un favor.',
    'El clima o el terreno cambian y obligan a improvisar.',
    'Aparece una pista que contradice la anterior.',
    'Alguien cercano a los jugadores es amenazado.',
    'El enemigo ofrece un trato difícil de rechazar.',
  ],
};

function uid() {
  return Math.random().toString(36).slice(2, 8);
}

function emptySessionData(): SessionData {
  return {
    s: { title: '', prev: '', goal: '', hook: '', ia: false },
    sc: [],
    np: [],
    cb: { round: 1, turn: 0, l: [] },
    lg: [],
    pj: [],
    hl: [],
    en: [],
  };
}

function loadSessions(): SessionItem[] {
  try {
    const raw = JSON.parse(localStorage.getItem(LK) || '{}');
    if (Array.isArray(raw?.list)) {
      return raw.list.map((item: SessionItem) => ({
        ...item,
        data: { ...emptySessionData(), ...(item.data || {}) },
      }));
    }
  } catch {
    // ignore
  }
  return [];
}

function loadAndSeedBestiary(): MemorizedMonster[] {
  let list: MemorizedMonster[] = [];
  try {
    const raw = JSON.parse(localStorage.getItem(MK) || '[]');
    if (Array.isArray(raw)) list = raw;
  } catch {
    list = [];
  }
  const seen = new Set(list.map((m) => normalizeMonsterKey(m.n)));
  let changed = false;
  for (const b of BESTIARY) {
    const key = normalizeMonsterKey(b.name);
    if (!seen.has(key)) {
      list.push({
        n: b.name,
        pg: `CR ${crLabel(b.cr)}`,
        h: b.pg,
        a: b.ca,
        cr: crLabel(b.cr),
      });
      seen.add(key);
      changed = true;
    }
  }
  if (changed) {
    list.sort((a, b) => a.n.localeCompare(b.n, 'es'));
    try {
      localStorage.setItem(MK, JSON.stringify(list));
    } catch {
      // ignore
    }
  }
  return list;
}

function loadCampaignDb(): CampaignDb {
  const out: CampaignDb = {};
  try {
    const raw = JSON.parse(localStorage.getItem(CK) || '{}');
    for (const c of CAMPAIGN_CATS) {
      out[c.k] = Array.isArray(raw?.[c.k]) ? raw[c.k] : [];
    }
  } catch {
    for (const c of CAMPAIGN_CATS) out[c.k] = [];
  }
  return out;
}

function loadIaConfig(): IaConfig {
  try {
    const raw = JSON.parse(localStorage.getItem(IK) || '{}');
    return {
      prov: raw?.prov === 'gemini' ? 'gemini' : 'groq',
      key: typeof raw?.key === 'string' ? raw.key : '',
      mods: typeof raw?.mods === 'object' && raw.mods ? raw.mods : {},
    };
  } catch {
    return { prov: 'groq', key: '', mods: {} };
  }
}

function loadPlayerReports(): Record<string, PlayerReport> {
  try {
    const raw = JSON.parse(localStorage.getItem(RK) || '{}');
    return typeof raw === 'object' && raw ? raw : {};
  } catch {
    return {};
  }
}

function AbilitiesEditor({
  abilities,
  onChange,
}: {
  abilities: AbilitySlot[];
  onChange: (next: AbilitySlot[]) => void;
}) {
  return (
    <div className="pt-2.5 border-t border-[#2b3140] space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-[#ece5d3]">Habilidades y usos</span>
        <div className="flex flex-wrap items-center gap-1.5">
          {abilities.length > 0 && (
            <button
              type="button"
              onClick={() => onChange(abilities.map((a) => ({ ...a, u: a.m })))}
              className="rounded-lg border border-[#2b3140] bg-[#1f2430] px-2.5 py-1 text-xs text-[#ffd984] hover:bg-[#2a3142]"
            >
              Recuperar usos
            </button>
          )}
          <button
            type="button"
            onClick={() => onChange([...abilities, { n: '', u: 1, m: 1 }])}
            className="rounded-lg border border-[#2b3140] bg-[#1f2430] px-2.5 py-1 text-xs text-[#ece5d3] hover:bg-[#2a3142]"
          >
            + Habilidad
          </button>
        </div>
      </div>
      {abilities.map((ab, idx) => (
        <div key={idx} className="flex flex-wrap items-center gap-1.5">
          <input
            value={ab.n}
            placeholder="Nombre de la habilidad"
            onChange={(e) =>
              onChange(abilities.map((x, i) => (i === idx ? { ...x, n: e.target.value } : x)))
            }
            className="w-full sm:w-auto sm:flex-1 min-w-0 rounded-lg border border-[#2b3140] bg-[#0c0e13] px-2.5 py-1 text-xs sm:text-sm text-[#ece5d3]"
          />
          <button
            type="button"
            aria-label="Gastar un uso"
            onClick={() =>
              onChange(
                abilities.map((x, i) =>
                  i === idx ? { ...x, u: Math.max(0, x.u - 1) } : x
                )
              )
            }
            className="rounded-lg border border-[#2b3140] bg-[#1f2430] px-2.5 py-1 text-xs font-semibold min-h-[32px]"
          >
            −
          </button>
          <span className="text-xs sm:text-sm font-semibold text-[#ffd984] min-w-[40px] text-center tabular-nums">
            {ab.u}/{ab.m}
          </span>
          <button
            type="button"
            aria-label="Recuperar un uso"
            onClick={() =>
              onChange(
                abilities.map((x, i) =>
                  i === idx ? { ...x, u: Math.min(x.m, x.u + 1) } : x
                )
              )
            }
            className="rounded-lg border border-[#2b3140] bg-[#1f2430] px-2.5 py-1 text-xs font-semibold min-h-[32px]"
          >
            +
          </button>
          <label className="inline-flex items-center gap-1 text-xs text-[#9c978b]">
            <span>Máx.</span>
            <input
              type="number"
              min={0}
              value={ab.m}
              onChange={(e) => {
                const nm = Math.max(0, Number(e.target.value) || 0);
                onChange(
                  abilities.map((x, i) =>
                    i === idx ? { ...x, m: nm, u: x.u === x.m ? nm : Math.min(x.u, nm) } : x
                  )
                );
              }}
              className="w-14 rounded-lg border border-[#2b3140] bg-[#0c0e13] px-2 py-1 text-xs text-[#ece5d3] tabular-nums"
            />
          </label>
          <button
            type="button"
            onClick={() => onChange(abilities.filter((_, i) => i !== idx))}
            className="rounded-lg border border-[#8b1a1a]/60 px-2 py-1 text-xs text-[#f08a8a] hover:bg-[#8b1a1a]/20"
          >
            Quitar
          </button>
        </div>
      ))}
    </div>
  );
}

function MonsterStatDropdown({
  monster,
  defaultOpen = false,
  buttonLabel = 'Acciones posibles y ficha',
}: {
  monster: BestiaryMonster;
  defaultOpen?: boolean;
  buttonLabel?: string;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const actionsCount = monster.acciones?.length || 0;
  const traitsCount = monster.rasgos?.length || 0;
  const reactCount = monster.reacciones?.length || 0;

  return (
    <div className="mt-2 rounded-lg border border-[#2b3140] bg-[#0c0e13]">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="w-full flex items-center justify-between gap-2 px-3 py-2 text-left text-xs sm:text-sm font-semibold text-[#ffd984] hover:bg-[#1f2430] rounded-lg min-h-[40px] transition"
      >
        <span className="flex items-center gap-2 min-w-0 truncate">
          <Swords className="w-4 h-4 text-[#f2b84b] shrink-0" />
          <span className="truncate">{buttonLabel}</span>
          <span className="text-xs font-normal text-[#9c978b] tabular-nums shrink-0">
            ({actionsCount} acc.
            {traitsCount ? ` · ${traitsCount} ras.` : ''}
            {reactCount ? ` · ${reactCount} rea.` : ''})
          </span>
        </span>
        {open ? (
          <ChevronUp className="w-4 h-4 text-[#f2b84b] shrink-0" />
        ) : (
          <ChevronDown className="w-4 h-4 text-[#9c978b] shrink-0" />
        )}
      </button>

      {open && (
        <div className="px-3 pb-3 pt-1 border-t border-[#2b3140] space-y-2.5 text-xs sm:text-sm">
          <div className="text-[#9c978b] flex flex-wrap gap-x-2 gap-y-0.5">
            <span>{monster.tipo_str}</span>
            <span>·</span>
            <span className="text-[#ffd984] font-medium tabular-nums">
              CR {crLabel(monster.cr)} ({monster.xp.toLocaleString('es')} XP)
            </span>
            <span>·</span>
            <span>{monster.alineacion}</span>
            <span>·</span>
            <span>Vel: {monster.vel}</span>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
            {(['fue', 'des', 'con', 'int', 'sab', 'car'] as const).map((stat) => (
              <div
                key={stat}
                className="rounded-md border border-[#2b3140] bg-[#151821] px-2 py-1 text-center tabular-nums"
              >
                <div className="text-[11px] font-semibold text-[#9c978b] uppercase">
                  {stat}
                </div>
                <div className="text-sm font-semibold text-[#ece5d3]">
                  {monster[stat]}{' '}
                  <span className="text-[#f2b84b] text-xs">({modStr(monster[stat])})</span>
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-1 text-xs text-[#cfc8b6]">
            {monster.tps && monster.tps !== '—' && (
              <div>
                <span className="font-semibold text-[#f2b84b]">Salvaciones: </span>
                {monster.tps}
              </div>
            )}
            {monster.habilidades && monster.habilidades !== '—' && (
              <div>
                <span className="font-semibold text-[#f2b84b]">Habilidades: </span>
                {monster.habilidades}
              </div>
            )}
            {monster.inmunidades && monster.inmunidades !== '—' && (
              <div>
                <span className="font-semibold text-[#f2b84b]">Inmunidades / Resist.: </span>
                {monster.inmunidades}
              </div>
            )}
            <div>
              <span className="font-semibold text-[#f2b84b]">Sentidos: </span>
              {monster.sentidos}
            </div>
          </div>

          {monster.acciones && monster.acciones.length > 0 && (
            <div className="pt-2 border-t border-[#2b3140] space-y-1.5">
              <h5 className="text-xs font-semibold text-[#f2b84b] tracking-wide">
                Acciones posibles
              </h5>
              {monster.acciones.map((act, idx) => (
                <div
                  key={idx}
                  className="rounded-md bg-[#151821] border border-[#2b3140] px-2.5 py-1.5 text-xs sm:text-sm leading-relaxed"
                >
                  <span className="font-semibold text-[#ece5d3]">{act.n}. </span>
                  <span className="text-[#cfc8b6]">{act.d}</span>
                </div>
              ))}
            </div>
          )}

          {monster.rasgos && monster.rasgos.length > 0 && (
            <div className="pt-2 border-t border-[#2b3140] space-y-1.5">
              <h5 className="text-xs font-semibold text-[#7ec87e] tracking-wide">
                Rasgos especiales
              </h5>
              {monster.rasgos.map((ras, idx) => (
                <div key={idx} className="text-xs sm:text-sm leading-relaxed">
                  <span className="font-semibold text-[#ece5d3]">{ras.n}. </span>
                  <span className="text-[#cfc8b6]">{ras.d}</span>
                </div>
              ))}
            </div>
          )}

          {monster.reacciones && monster.reacciones.length > 0 && (
            <div className="pt-2 border-t border-[#2b3140] space-y-1.5">
              <h5 className="text-xs font-semibold text-[#9db4ff] tracking-wide">
                Reacciones
              </h5>
              {monster.reacciones.map((rea, idx) => (
                <div key={idx} className="text-xs sm:text-sm leading-relaxed">
                  <span className="font-semibold text-[#ece5d3]">{rea.n}. </span>
                  <span className="text-[#cfc8b6]">{rea.d}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

interface CuadernoWorkspaceProps {
  deviceMode: DeviceMode;
}

export function CuadernoWorkspace({ deviceMode }: CuadernoWorkspaceProps) {
  const [sessions, setSessions] = useState<SessionItem[]>(() => loadSessions());
  const [curId, setCurId] = useState<string | null>(null);
  const [session, setSession] = useState<SessionData>(emptySessionData);
  const [tab, setTab] = useState<'s' | 'j' | 'e' | 'p' | 'c' | 'r' | 'k'>('s');
  const [combatSub, setCombatSub] = useState<'t' | 'p'>('p');
  const [bestiary, setBestiary] = useState<MemorizedMonster[]>(() => loadAndSeedBestiary());
  const [campaignDb, setCampaignDb] = useState<CampaignDb>(() => loadCampaignDb());
  const [iaConfig, setIaConfig] = useState<IaConfig>(() => loadIaConfig());
  const [reports, setReports] = useState<Record<string, PlayerReport>>(() => loadPlayerReports());
  const [toastMsg, setToastMsg] = useState('');

  // Encounter generator config
  const [genNivel, setGenNivel] = useState(5);
  const [genNumPJ, setGenNumPJ] = useState(4);
  const [genEntorno, setGenEntorno] = useState('cualquiera');
  const [genTipo, setGenTipo] = useState('cualquiera');
  const [genDiff, setGenDiff] = useState<EncounterDifficulty>('medio');
  const [genPreview, setGenPreview] = useState<GeneratedEncounter | null>(null);
  const [genError, setGenError] = useState('');

  // Modals / Browsers
  const [modalKind, setModalKind] = useState<'' | 'boss' | 'groups' | 'best' | 'doc' | 'campdoc' | 'reports'>('');
  const [grpSearch, setGrpSearch] = useState('');
  const [besSearch, setBesSearch] = useState('');
  const [besCrFilter, setBesCrFilter] = useState<string>('all');
  const [memSearch, setMemSearch] = useState('');

  // Session tab helpers state
  const [inspText, setInspText] = useState('');
  const [inspPrompt, setInspPrompt] = useState('');
  const [inspBusy, setInspBusy] = useState(false);
  const [impCat, setImpCat] = useState<string>('');
  const [impChecked, setImpChecked] = useState<Record<number, boolean>>({});
  const [backupPaste, setBackupPaste] = useState('');
  const [wipeConfirm, setWipeConfirm] = useState(false);

  // Combat & Log state
  const [rollText, setRollText] = useState('');
  const [logDraft, setLogDraft] = useState('');
  const [manualName, setManualName] = useState('');
  const [manualInit, setManualInit] = useState('');
  const [manualHp, setManualHp] = useState('');
  const [manualCa, setManualCa] = useState('');

  // Campaign tab state
  const [campCat, setCampCat] = useState<string>('ciudades');
  const [campTitle, setCampTitle] = useState('');
  const [campRaw, setCampRaw] = useState('');
  const [campMsg, setCampMsg] = useState('');
  const [campBusy, setCampBusy] = useState<'classify' | 'extract' | ''>('');
  const [campDocMode, setCampDocMode] = useState<'ficha' | 'apartado'>('ficha');
  const [pendingStory, setPendingStory] = useState<string | null>(null);
  const [iaPanel, setIaPanel] = useState<{
    open: boolean;
    mode: 'prompt' | 'apply';
    title: string;
    text: string;
    hint: string;
  }>({ open: false, mode: 'prompt', title: '', text: '', hint: '' });
  const [reportPaste, setReportPaste] = useState('');
  const [confirmDeleteCampId, setConfirmDeleteCampId] = useState<string | null>(null);
  const [confirmDeleteSessionId, setConfirmDeleteSessionId] = useState<string | null>(null);

  // Backup transfer text on Home
  const [transferOpen, setTransferOpen] = useState(false);
  const [transferPaste, setTransferPaste] = useState('');

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const t = window.setTimeout(() => setToastMsg(''), 2400);
    return () => window.clearTimeout(t);
  }, [toastMsg]);

  const persistSessions = useCallback((nextList: SessionItem[]) => {
    setSessions(nextList);
    try {
      localStorage.setItem(LK, JSON.stringify({ list: nextList, cur: null }));
    } catch {
      // ignore
    }
  }, []);

  const updateSession = useCallback(
    (updater: (prev: SessionData) => SessionData) => {
      setSession((prev) => {
        const next = updater(prev);
        if (curId) {
          setSessions((prevList) => {
            const nextList = prevList.map((item) =>
              item.id === curId
                ? {
                    ...item,
                    name: next.s.title || 'Sesión sin título',
                    t: Date.now(),
                    data: next,
                  }
                : item
            );
            try {
              localStorage.setItem(LK, JSON.stringify({ list: nextList, cur: null }));
            } catch {
              // ignore
            }
            return nextList;
          });
        }
        return next;
      });
    },
    [curId]
  );

  const persistBestiary = useCallback((nextMon: MemorizedMonster[]) => {
    const sorted = [...nextMon].sort((a, b) => a.n.localeCompare(b.n, 'es'));
    setBestiary(sorted);
    try {
      localStorage.setItem(MK, JSON.stringify(sorted));
    } catch {
      // ignore
    }
  }, []);

  const rememberMonster = useCallback(
    (row: { n: string; pg?: string; h?: number; a?: number }, replacePg = false) => {
      const n = String(row.n || '').trim();
      if (!n) return;
      const key = normalizeMonsterKey(n);
      setBestiary((prev) => {
        const idx = prev.findIndex((m) => normalizeMonsterKey(m.n) === key);
        const next = [...prev];
        if (idx >= 0) {
          next[idx] = {
            ...next[idx],
            n,
            pg: replacePg
              ? String(row.pg ?? '').trim()
              : next[idx].pg || String(row.pg || '').trim(),
            h: Number(row.h) || next[idx].h,
            a: Number(row.a) || next[idx].a,
          };
        } else {
          next.push({
            n,
            pg: String(row.pg || '').trim(),
            h: Number(row.h) || 0,
            a: Number(row.a) || 10,
          });
          next.sort((a, b) => a.n.localeCompare(b.n, 'es'));
        }
        try {
          localStorage.setItem(MK, JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
    },
    []
  );

  const findMemorizedMonster = useCallback(
    (name: string): MemorizedMonster | undefined => {
      const key = normalizeMonsterKey(name);
      if (!key) return undefined;
      return bestiary.find((m) => normalizeMonsterKey(m.n) === key);
    },
    [bestiary]
  );

  const resolveFullMonster = useCallback((name: string): BestiaryMonster | undefined => {
    if (!name) return undefined;
    const direct = findBestiaryMonster(name);
    if (direct) return direct;
    const stripped = name.replace(/\s+\d+$/, '').trim();
    return findBestiaryMonster(stripped);
  }, []);

  const persistCampaign = useCallback((nextDb: CampaignDb) => {
    setCampaignDb(nextDb);
    try {
      localStorage.setItem(CK, JSON.stringify(nextDb));
    } catch {
      // ignore
    }
  }, []);

  const updateIaConfig = useCallback((updater: (prev: IaConfig) => IaConfig) => {
    setIaConfig((prev) => {
      const next = updater(prev);
      try {
        localStorage.setItem(IK, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  // Session home actions
  const handleNewSession = () => {
    const id = uid();
    const data = emptySessionData();
    const item: SessionItem = { id, name: 'Sesión sin título', t: Date.now(), data };
    persistSessions([item, ...sessions]);
    setCurId(id);
    setSession(data);
    setTab('s');
    setCombatSub('p');
  };

  const handleOpenSession = (item: SessionItem) => {
    setCurId(item.id);
    setSession({ ...emptySessionData(), ...item.data });
    setTab('s');
  };

  const handleDuplicateSession = (item: SessionItem) => {
    const clone: SessionItem = {
      id: uid(),
      name: `${item.name} (copia)`,
      t: Date.now(),
      data: JSON.parse(JSON.stringify(item.data)),
    };
    persistSessions([clone, ...sessions]);
    showToast('Sesión duplicada');
  };

  const handleDeleteSession = (id: string) => {
    persistSessions(sessions.filter((s) => s.id !== id));
    setConfirmDeleteSessionId(null);
    showToast('Sesión borrada');
  };

  const exportPackJson = () => {
    const payload = JSON.stringify({
      tipo: 'cuaderno-sesiones',
      v: 1,
      fecha: new Date().toISOString(),
      sesiones: sessions,
      bestiario: bestiary,
    });
    triggerDownload(
      `sesiones-${new Date().toISOString().slice(0, 10)}.json`,
      payload,
      'application/json'
    );
    showToast('Archivo de sesiones descargado');
  };

  const mergeSessionsJson = (txt: string) => {
    try {
      const o = JSON.parse(txt);
      if (!o || o.tipo !== 'cuaderno-sesiones' || !Array.isArray(o.sesiones)) {
        showToast('El archivo no es válido');
        return;
      }
      const nextList = [...sessions];
      let added = 0;
      let updated = 0;
      for (const s of o.sesiones) {
        if (!s?.id || !s?.data) continue;
        const id = String(s.id).slice(0, 24);
        const exIdx = nextList.findIndex((x) => x.id === id);
        const mergedData = { ...emptySessionData(), ...s.data };
        if (exIdx < 0) {
          nextList.push({
            id,
            name: String(s.name || 'Sesión sin título'),
            t: Number(s.t) || Date.now(),
            data: mergedData,
          });
          added++;
        } else if ((Number(s.t) || 0) > (nextList[exIdx].t || 0)) {
          nextList[exIdx] = {
            id,
            name: String(s.name || nextList[exIdx].name),
            t: Number(s.t) || Date.now(),
            data: mergedData,
          };
          updated++;
        }
      }
      persistSessions(nextList);
      if (Array.isArray(o.bestiario)) {
        for (const m of o.bestiario) {
          if (m?.n) rememberMonster(m);
        }
      }
      showToast(`Cargadas: ${added} nuevas, ${updated} actualizadas`);
    } catch {
      showToast('El texto JSON no es válido');
    }
  };

  // Inspiration AI / Tables
  const handleAskInspiration = async (what: string) => {
    if (!session.s.ia) return;
    setInspBusy(true);
    setInspText('Pensando…');
    try {
      const context = buildSessionContext(session, campaignDb);
      const out = await callCuadernoAI(
        iaConfig,
        `Eres el asistente de un director de juego de D&D 5e. Responde en español, breve y utilizable en mesa, sin preámbulo ni cierre. Aprovecha el contexto: usa los nombres y hechos ya creados, mantén la coherencia con la sesión y la campaña y no repitas lo que ya existe.\n\nContexto de la partida:\n${context}\n\nPide: ${what}`,
        false
      );
      setInspText(out.trim());
    } catch (err) {
      setInspText(
        `No se pudo generar: ${err instanceof Error ? err.message : 'error'}. Configura la API key en Campaña → Configuración IA.`
      );
    } finally {
      setInspBusy(false);
    }
  };

  // Import from Campaign into Session
  const handleSelectImpCat = (key: string) => {
    if (impCat === key) {
      setImpCat('');
      setImpChecked({});
    } else {
      setImpCat(key);
      setImpChecked({});
    }
  };

  const handleImportSelectedFromCampaign = () => {
    const source = campaignDb[impCat] || [];
    const selected = source.filter((_, idx) => impChecked[idx]);
    if (!selected.length) {
      showToast('Marca al menos una ficha');
      return;
    }
    const mapped = mapCampaignEntriesToSession(impCat, selected);
    let added = 0;
    let skipped = 0;

    updateSession((prev) => {
      const next = { ...prev, pj: [...prev.pj], np: [...prev.np], sc: [...prev.sc], hl: [...prev.hl] };
      for (const m of mapped) {
        if (m.list === 'pj') {
          if (next.pj.some((x) => normText(x.n) === normText(m.item.n))) skipped++;
          else {
            next.pj.push(m.item);
            added++;
          }
        } else if (m.list === 'np') {
          if (next.np.some((x) => normText(x.n) === normText(m.item.n))) skipped++;
          else {
            next.np.push(m.item);
            added++;
          }
        } else if (m.list === 'sc') {
          if (next.sc.some((x) => normText(x.n) === normText(m.item.n))) skipped++;
          else {
            next.sc.push(m.item);
            added++;
          }
        } else if (m.list === 'hl') {
          if (next.hl.some((x) => normText(x.n) === normText(m.item.n) && x.e === m.item.e)) skipped++;
          else {
            next.hl.push(m.item);
            added++;
          }
        }
      }
      return next;
    });

    showToast(`Importadas ${added}${skipped ? `, ${skipped} ya existían` : ''}`);
    if (added > 0) {
      const targetTabMap: Record<string, 'j' | 'p' | 'e' | 's'> = {
        jugadores: 'j',
        pj: 'p',
        lugares: 'e',
        ciudades: 'e',
        hilos: 's',
      };
      setTab(targetTabMap[impCat] || 's');
      setImpCat('');
      setImpChecked({});
    }
  };

  // Campaign entry management (and AI)
  const addCampaignEntry = (
    catKey: string,
    nombre: string,
    raw: string,
    campos: Record<string, string>,
    baseDb?: CampaignDb
  ): CampaignDb => {
    const startDb = baseDb || campaignDb;
    const entry: CampaignEntry = {
      id: Date.now() + Math.random(),
      nombre: nombre || 'Sin título',
      raw,
      campos,
    };
    return {
      ...startDb,
      [catKey]: [entry, ...(startDb[catKey] || [])],
    };
  };

  const applyAiCampaignItems = (
    items: Array<Record<string, unknown>>,
    storyToSave: string | null
  ) => {
    let workingDb: CampaignDb = { ...campaignDb };
    const created: string[] = [];
    const updated: string[] = [];

    if (storyToSave) {
      const histCat = CAMPAIGN_CATS.find((c) => c.k === 'historia')!;
      const nm = campTitle.trim() || 'Sesión';
      workingDb = addCampaignEntry(
        'historia',
        nm,
        storyToSave,
        classifyCampaignText(histCat.f, storyToSave),
        workingDb
      );
      created.push(`Historia → ${nm}`);
    }

    const activeCatDef = CAMPAIGN_CATS.find((c) => c.k === campCat) || CAMPAIGN_CATS[0];
    for (const it of items) {
      const catKeyRaw = normText(String(it.categoria || ''));
      const cDef =
        CAMPAIGN_CATS.find((x) => x.k === catKeyRaw || normText(x.n) === catKeyRaw) ||
        activeCatDef;
      const nm = String(it.nombre || 'Sin título').trim() || 'Sin título';
      const camposIn =
        typeof it.campos === 'object' && it.campos
          ? (it.campos as Record<string, unknown>)
          : {};

      const list = workingDb[cDef.k] || [];
      const exIdx = list.findIndex((e) => normText(e.nombre) === normText(nm));
      if (exIdx >= 0) {
        const ex = list[exIdx];
        const nextCampos = { ...(ex.campos || {}) };
        let changed = false;
        for (const f in camposIn) {
          const val = String(camposIn[f] || '').trim();
          if (!val) continue;
          const targetField =
            cDef.f.includes(f as never) || EXTRA_FIELDS.includes(f as never)
              ? f
              : matchField(cDef.f, f) || SC_FIELD;
          if ((nextCampos[targetField] || '').includes(val)) continue;
          nextCampos[targetField] = (nextCampos[targetField] ? nextCampos[targetField] + '\n' : '') + val;
          changed = true;
        }
        if (changed) {
          const nextCatList = [...list];
          nextCatList[exIdx] = { ...ex, campos: nextCampos };
          workingDb = { ...workingDb, [cDef.k]: nextCatList };
          updated.push(`${cDef.n} → ${nm}`);
        }
      } else {
        const cleanCampos: Record<string, string> = {};
        for (const f in camposIn) {
          const val = String(camposIn[f] || '').trim();
          if (val) cleanCampos[f] = val;
        }
        workingDb = addCampaignEntry(
          cDef.k,
          nm,
          Object.values(cleanCampos).join('\n'),
          cleanCampos,
          workingDb
        );
        created.push(`${cDef.n} → ${nm}`);
      }
    }

    persistCampaign(workingDb);
    setPendingStory(null);
    setCampMsg(
      (created.length ? `Creado: ${created.join('; ')}. ` : '') +
        (updated.length ? `Actualizado: ${updated.join('; ')}.` : '')
    );
  };

  const buildClassifyPromptText = (t: string) => {
    const c = CAMPAIGN_CATS.find((x) => x.k === campCat) || CAMPAIGN_CATS[0];
    return `Eres un clasificador de notas de una campaña de rol. NO corrijas, NO resumas, NO reescribas y NO añadas nada: copia los fragmentos del texto EXACTAMENTE tal cual aparecen, carácter por carácter.
Reparte el texto en la plantilla de la categoría "${c.n}" (clave "${c.k}"). Campos de la plantilla:
${c.f.map((f) => `- ${f}`).join('\n')}
Si un fragmento no encaja en ningún campo, ponlo en el campo "${SC_FIELD}". Si el texto trata de varias cosas distintas, devuelve varias fichas. Si crees que el texto pertenece a otra categoría, cambia "categoria" por una de: ${CAMPAIGN_CATS.map((x) => x.k).join(', ')}.
Responde SOLO con JSON válido, sin explicaciones ni bloques de código, con este formato:
[{"categoria":"${c.k}","nombre":"nombre breve","campos":{"${c.f[0]}":"texto exacto"}}]

TEXTO:
"""
${t}
"""`;
  };

  const buildExtractPromptText = (t: string) => {
    const ks = ['ciudades', 'lugares', 'objetos', 'pj'];
    const tp = ks
      .map((k) => {
        const c = CAMPAIGN_CATS.find((x) => x.k === k)!;
        const existing = (campaignDb[k] || [])
          .slice(0, 150)
          .map((e) => e.nombre)
          .join(', ') || 'ninguno';
        return `- "${k}" (${k === 'pj' ? 'personajes y PNJ' : c.n}): campos: ${c.f.join(' | ')}\n  Ya existentes: ${existing}`;
      })
      .join('\n');
    return `Eres un extractor de notas de una campaña de rol. Lee el RESUMEN de sesión y detecta los lugares, ciudades, objetos importantes, y personajes/PNJ con nombre que aparecen.
Para cada uno devuelve una ficha con SOLO las frases del resumen que hablan de esa entidad, copiadas EXACTAMENTE tal cual (sin corregir, sin resumir, sin reescribir, sin inventar). Nunca copies el resumen entero ni frases que no traten de esa entidad.
Coloca cada frase en el campo de la plantilla que le corresponda. Si ninguno encaja, usa el campo "${SC_FIELD}".
Si la entidad ya existe en la lista, usa EXACTAMENTE ese nombre; si es nueva, usa el nombre tal como aparece en el texto.
Categorías y plantillas:
${tp}
Responde SOLO con JSON válido, sin explicaciones ni bloques de código:
[{"categoria":"lugares","nombre":"Nombre","campos":{"Tipo de terreno":"frase exacta"}}]

RESUMEN:
"""
${t}
"""`;
  };

  // Player Reports importer
  const importReportText = (txt: string) => {
    try {
      const r = JSON.parse(txt) as PlayerReport;
      if (!r || r.tipo !== 'reporte-jugador') throw new Error('invalid');
      const next = { ...reports, [r.jugador || 'sin nombre']: r };
      setReports(next);
      try {
        localStorage.setItem(RK, JSON.stringify(next));
      } catch {
        // ignore
      }
      showToast('Reporte de jugador importado');
      return true;
    } catch {
      showToast('Reporte no válido');
      return false;
    }
  };

  // Encounter generator actions
  const handleRunRandom = () => {
    const res = generarEncuentroAleatorio({
      nivel: genNivel,
      numPJ: genNumPJ,
      entorno: genEntorno,
      tipo: genTipo,
      diff: genDiff,
    });
    if (res.encounter) {
      setGenPreview(res.encounter);
      setGenError('');
    } else {
      setGenPreview(null);
      setGenError(res.error || 'Sin encuentros disponibles.');
    }
  };

  const encToSessionEntry = (enc: GeneratedEncounter): EncounterEntry => ({
    n: enc.grupo.nombre,
    x:
      `${enc.grupo.narrativa}\n\nTácticas: ${enc.grupo.tacticas}\n` +
      `[Nivel ${enc.nivel} · ${enc.numPJ} PJs · ${DIFF_LABELS[enc.diffReal]} · ${enc.xpAjustado.toLocaleString('es')} XP]`,
    e: enc.criaturas.map((c) => {
      const mem = findMemorizedMonster(c.name);
      const savedPg = mem ? mem.pg : `CR ${crLabel(c.cr)}`;
      rememberMonster({ n: c.name, pg: savedPg, h: c.pg, a: c.ca });
      return {
        n: c.name,
        q: c.cantidad,
        pg: savedPg,
        h: c.pg,
        a: c.ca,
        rol: c.rolNarrativo,
      };
    }),
  });

  const handleSaveGeneratedEncounter = (andLaunchCombat: boolean) => {
    if (!genPreview) return;
    const entry = encToSessionEntry(genPreview);
    if (andLaunchCombat) {
      const spawned: CombatantEntry[] = [];
      for (const m of entry.e) {
        const qty = Math.max(0, Math.floor(Number(m.q) || 0));
        for (let j = 1; j <= qty; j++) {
          spawned.push({
            n: m.n ? (qty > 1 ? `${m.n} ${j}` : m.n) : 'Enemigo',
            monName: m.n,
            rol: m.rol,
            i: 1 + Math.floor(Math.random() * 20),
            h: Number(m.h) || 0,
            m: Number(m.h) || 0,
            a: Number(m.a) || 10,
            c: '',
            pg: m.pg || '',
          });
        }
      }
      let addedPlayersCount = 0;
      updateSession((prev) => {
        const existingPids = new Set(prev.cb.l.map((x) => x.pid).filter(Boolean));
        const missingPlayers: CombatantEntry[] = prev.pj
          .filter((pj) => !existingPids.has(pj.id))
          .map((pj) => ({
            n: pj.n || 'Sin nombre',
            i: 1 + Math.floor(Math.random() * 20) + (Number(pj.b) || 0),
            h: pj.h,
            m: pj.m,
            a: pj.a,
            c: '',
            pid: pj.id,
            ab: [],
          }));
        addedPlayersCount = missingPlayers.length;
        return {
          ...prev,
          en: [...prev.en, entry],
          cb: {
            ...prev.cb,
            turn: 0,
            l: [...prev.cb.l, ...missingPlayers, ...spawned].sort((a, b) => b.i - a.i),
          },
        };
      });
      setGenPreview(null);
      setCombatSub('t');
      showToast(
        addedPlayersCount > 0
          ? `${spawned.length} enemigos y ${addedPlayersCount} PJ al combate`
          : `${spawned.length} enemigos llevados al combate`
      );
    } else {
      updateSession((prev) => ({ ...prev, en: [...prev.en, entry] }));
      setGenPreview(null);
      showToast('Encuentro guardado en la sesión');
    }
  };

  const handleSendEncounterToCombat = (idx: number) => {
    const enc = session.en[idx];
    if (!enc) return;
    const spawned: CombatantEntry[] = [];
    for (const m of enc.e) {
      if (!m.n.trim() && !m.h) continue;
      rememberMonster(m, true);
      const qty = Math.max(0, Math.floor(Number(m.q) || 0));
      for (let j = 1; j <= qty; j++) {
        spawned.push({
          n: m.n ? (qty > 1 ? `${m.n} ${j}` : m.n) : 'Enemigo',
          monName: m.n,
          rol: m.rol,
          i: 1 + Math.floor(Math.random() * 20),
          h: Number(m.h) || 0,
          m: Number(m.h) || 0,
          a: Number(m.a) || 0,
          c: '',
          pg: m.pg || '',
        });
      }
    }
    if (!spawned.length) {
      showToast('Añade al menos un enemigo');
      return;
    }
    let addedPlayersCount = 0;
    updateSession((prev) => {
      const existingPids = new Set(prev.cb.l.map((x) => x.pid).filter(Boolean));
      const missingPlayers: CombatantEntry[] = prev.pj
        .filter((pj) => !existingPids.has(pj.id))
        .map((pj) => ({
          n: pj.n || 'Sin nombre',
          i: 1 + Math.floor(Math.random() * 20) + (Number(pj.b) || 0),
          h: pj.h,
          m: pj.m,
          a: pj.a,
          c: '',
          pid: pj.id,
          ab: [],
        }));
      addedPlayersCount = missingPlayers.length;
      return {
        ...prev,
        cb: {
          ...prev.cb,
          turn: 0,
          l: [...prev.cb.l, ...missingPlayers, ...spawned].sort((a, b) => b.i - a.i),
        },
      };
    });
    setCombatSub('t');
    showToast(
      addedPlayersCount > 0
        ? `${spawned.length} enemigos y ${addedPlayersCount} PJ al seguimiento`
        : `${spawned.length} enemigos añadidos al seguimiento`
    );
  };

  const addMonsterToLatestEncounter = (m: { n: string; pg?: string; h: number; a: number }) => {
    updateSession((prev) => {
      const nextEn = [...prev.en];
      if (!nextEn.length) {
        nextEn.push({
          n: m.n,
          x: '',
          e: [{ n: m.n, q: 1, pg: m.pg || '', h: m.h, a: m.a }],
        });
      } else {
        const last = nextEn[nextEn.length - 1];
        nextEn[nextEn.length - 1] = {
          ...last,
          n: last.n || m.n,
          e: [...last.e, { n: m.n, q: 1, pg: m.pg || '', h: m.h, a: m.a }],
        };
      }
      return { ...prev, en: nextEn };
    });
    showToast(`${m.n} añadido al encuentro`);
  };

  // Filtered lists
  const bossesForLevel = useMemo(
    () =>
      BESTIARY.filter(
        (b) => b.isBoss && (b.nivelMin ?? 1) <= genNivel && (b.nivelMax ?? 20) >= genNivel
      ),
    [genNivel]
  );

  const filteredGroups = useMemo(() => {
    const q = normalizeMonsterKey(grpSearch);
    if (!q) return NARRATIVE_GROUPS;
    return NARRATIVE_GROUPS.filter(
      (g) =>
        normalizeMonsterKey(g.nombre).includes(q) ||
        g.roles.some((r) => normalizeMonsterKey(r.name).includes(q))
    );
  }, [grpSearch]);

  const crChoices = useMemo(() => [...new Set(BESTIARY.map((b) => b.cr))].sort((a, b) => a - b), []);

  const filteredBestiaryModal = useMemo(() => {
    const q = normalizeMonsterKey(besSearch);
    return BESTIARY.filter(
      (b) =>
        (!q || normalizeMonsterKey(b.name).includes(q)) &&
        (besCrFilter === 'all' || String(b.cr) === besCrFilter)
    );
  }, [besSearch, besCrFilter]);

  const filteredMemorized = useMemo(() => {
    const q = normalizeMonsterKey(memSearch);
    return q
      ? bestiary.filter((m) => normalizeMonsterKey(m.n).includes(q))
      : bestiary.slice(0, 45);
  }, [bestiary, memSearch]);

  const sessionDocBlocks = useMemo(() => buildSessionDocModel(session), [session]);
  const campaignDocBlocks = useMemo(
    () => buildCampaignDocModel(campaignDb, campDocMode),
    [campaignDb, campDocMode]
  );

  const resolvePlayerForCombatant = (c: CombatantEntry): PlayerEntry | undefined =>
    c.pid ? session.pj.find((p) => p.id === c.pid) : undefined;

  const isMobile = deviceMode === 'mobile';
  const activeCampCat = CAMPAIGN_CATS.find((c) => c.k === campCat) || CAMPAIGN_CATS[0];

  // HOME VIEW
  if (!curId && tab !== 'k') {
    return (
      <div className="flex-1 min-h-0 min-w-0 w-full overflow-y-auto overflow-x-auto bg-[#0c0e13] text-[#ece5d3] px-3 py-4 sm:px-8">
        <div className="mx-auto w-full max-w-4xl min-w-0 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#2b3140] pb-4">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#ece5d3]">
                Cuaderno del Máster &amp; Encuentros
              </h2>
              <p className="text-sm text-[#9c978b] tabular-nums">
                {sessions.length} {sessions.length === 1 ? 'sesión' : 'sesiones'} · {bestiary.length}{' '}
                enemigos memorizados · {NARRATIVE_GROUPS.length} grupos narrativos
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleNewSession}
                className="inline-flex items-center gap-2 rounded-xl bg-[#f2b84b] px-4 py-2.5 text-sm font-semibold text-[#231702] hover:bg-[#ffd984] min-h-[44px] whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>Nueva sesión</span>
              </button>
              <button
                type="button"
                onClick={() => setTab('k')}
                className="inline-flex items-center gap-2 rounded-xl border border-[#2b3140] bg-[#151821] px-4 py-2.5 text-sm font-medium text-[#ece5d3] hover:bg-[#1f2430] min-h-[44px] whitespace-nowrap"
              >
                <BookOpen className="w-4 h-4 text-[#f2b84b]" />
                <span>Cuaderno de campaña</span>
              </button>
              <a
                href="/cuaderno-encuentros.html"
                download="cuaderno-encuentros-combinado.html"
                className="inline-flex items-center gap-2 rounded-xl border border-[#2b3140] bg-[#151821] px-3.5 py-2.5 text-sm font-medium text-[#ffd984] hover:bg-[#1f2430] min-h-[44px] whitespace-nowrap"
              >
                <Download className="w-4 h-4" />
                <span>Descargar HTML combinado</span>
              </a>
            </div>
          </div>

          <div className="rounded-xl border border-[#2b3140] bg-[#151821] overflow-hidden">
            <button
              type="button"
              onClick={() => setTransferOpen((o) => !o)}
              className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium text-[#ece5d3] hover:bg-[#1f2430] min-h-[44px]"
            >
              <span>Pasar sesiones y bestiario entre dispositivos</span>
              {transferOpen ? (
                <ChevronUp className="w-4 h-4 text-[#f2b84b]" />
              ) : (
                <ChevronDown className="w-4 h-4 text-[#9c978b]" />
              )}
            </button>
            {transferOpen && (
              <div className="px-4 pb-4 pt-2 border-t border-[#2b3140] space-y-3">
                <p className="text-xs sm:text-sm text-[#9c978b]">
                  Guarda todas tus sesiones y tu bestiario en un archivo y cárgalo en el otro dispositivo.
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={exportPackJson}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#f2b84b] px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#231702] min-h-[40px]"
                  >
                    <Download className="w-4 h-4" />
                    <span>Guardar en archivo</span>
                  </button>
                  <label className="inline-flex items-center gap-1.5 rounded-lg border border-[#2b3140] bg-[#1f2430] px-3.5 py-2 text-xs sm:text-sm font-medium text-[#ece5d3] cursor-pointer min-h-[40px]">
                    <Upload className="w-4 h-4 text-[#f2b84b]" />
                    <span>Cargar archivo</span>
                    <input
                      type="file"
                      accept=".json,application/json"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (f) mergeSessionsJson(await f.text());
                        e.target.value = '';
                      }}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      const txt = JSON.stringify({
                        tipo: 'cuaderno-sesiones',
                        v: 1,
                        fecha: new Date().toISOString(),
                        sesiones: sessions,
                        bestiario: bestiary,
                      });
                      navigator.clipboard?.writeText(txt);
                      showToast('Copiado al portapapeles');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#2b3140] bg-[#1f2430] px-3.5 py-2 text-xs sm:text-sm font-medium text-[#ece5d3] min-h-[40px]"
                  >
                    <Copy className="w-4 h-4 text-[#f2b84b]" />
                    <span>Copiar texto</span>
                  </button>
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <textarea
                    rows={2}
                    value={transferPaste}
                    onChange={(e) => setTransferPaste(e.target.value)}
                    placeholder="O pega aquí el texto JSON copiado..."
                    className="flex-1 rounded-lg border border-[#2b3140] bg-[#0c0e13] px-3 py-2 text-sm text-[#ece5d3]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      mergeSessionsJson(transferPaste);
                      setTransferPaste('');
                    }}
                    className="rounded-lg border border-[#2b3140] bg-[#1f2430] px-4 py-2 text-sm font-medium text-[#ece5d3] hover:bg-[#2a3142] min-h-[44px]"
                  >
                    Cargar texto pegado
                  </button>
                </div>
              </div>
            )}
          </div>

          {sessions.length === 0 ? (
            <div className="rounded-2xl border border-[#2b3140] bg-[#151821] p-8 text-center space-y-3">
              <p className="text-[#9c978b]">
                Aún no tienes sesiones guardadas. Crea la primera para preparar escenas, PNJ, jugadores y encuentros.
              </p>
              <button
                type="button"
                onClick={handleNewSession}
                className="inline-flex items-center gap-2 rounded-xl bg-[#f2b84b] px-5 py-2.5 text-sm font-semibold text-[#231702] min-h-[44px]"
              >
                <Plus className="w-4 h-4" />
                <span>Crear primera sesión</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {sessions
                .slice()
                .sort((a, b) => b.t - a.t)
                .map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-[#2b3140] bg-[#151821] p-4 flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-semibold text-base text-[#ece5d3]">
                          {item.name || 'Sesión sin título'}
                        </h3>
                        <span className="text-xs text-[#9c978b] tabular-nums shrink-0">
                          {new Date(item.t).toLocaleDateString('es-ES', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </span>
                      </div>
                      <p className="text-xs text-[#9c978b] mt-1 tabular-nums">
                        {item.data.sc.length} escenas, {item.data.np.length} PNJ,{' '}
                        {item.data.en.length} encuentros, {item.data.hl.length} hilos
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => handleOpenSession(item)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#f2b84b] px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#231702] min-h-[40px]"
                      >
                        <FolderOpen className="w-4 h-4" />
                        <span>Abrir</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDuplicateSession(item)}
                        className="rounded-lg border border-[#2b3140] bg-[#1f2430] px-3 py-2 text-xs sm:text-sm text-[#ece5d3] hover:bg-[#2a3142] min-h-[40px]"
                      >
                        Duplicar
                      </button>
                      {confirmDeleteSessionId === item.id ? (
                        <button
                          type="button"
                          onClick={() => handleDeleteSession(item.id)}
                          className="rounded-lg bg-[#8b1a1a] px-3 py-2 text-xs sm:text-sm font-semibold text-white min-h-[40px]"
                        >
                          ¿Confirmar?
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteSessionId(item.id)}
                          className="rounded-lg border border-[#8b1a1a]/60 px-3 py-2 text-xs sm:text-sm text-[#f08a8a] hover:bg-[#8b1a1a]/20 min-h-[40px]"
                        >
                          Borrar
                        </button>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>

        {toastMsg && (
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 rounded-full bg-[#f2b84b] px-4 py-2 text-sm font-semibold text-[#231702] shadow-lg">
            {toastMsg}
          </div>
        )}
      </div>
    );
  }

  const tabsList: Array<{ key: 's' | 'j' | 'e' | 'p' | 'c' | 'r' | 'k'; label: string }> = curId
    ? [
        { key: 's', label: 'Sesión' },
        { key: 'j', label: 'Jugadores' },
        { key: 'e', label: 'Escenas' },
        { key: 'p', label: 'PNJ' },
        { key: 'c', label: 'Combate' },
        { key: 'r', label: 'Registro' },
        { key: 'k', label: 'Campaña' },
      ]
    : [{ key: 'k', label: 'Campaña' }];

  return (
    <div className="flex-1 flex flex-col min-h-0 min-w-0 w-full bg-[#0c0e13] text-[#ece5d3] relative">
      {/* Sub-header */}
      <div className="shrink-0 border-b border-[#2b3140] bg-[#151821] px-2.5 sm:px-5 py-2 flex flex-wrap items-center justify-between gap-2 min-w-0 w-full">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <button
            type="button"
            onClick={() => {
              setCurId(null);
              setTab('s');
            }}
            className="rounded-lg border border-[#2b3140] bg-[#1f2430] px-2.5 sm:px-3 py-1.5 text-xs sm:text-sm font-medium text-[#ece5d3] hover:bg-[#2a3142] min-h-[38px] whitespace-nowrap shrink-0"
          >
            ← Sesiones
          </button>
          <span className="font-semibold text-sm sm:text-base text-[#ffd984] truncate min-w-0">
            {curId ? session.s.title || 'Sesión sin título' : 'Cuaderno de Campaña'}
          </span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap max-w-full">
          {curId && (
            <>
              <button
                type="button"
                onClick={() => {
                  persistSessions(
                    sessions.map((item) =>
                      item.id === curId
                        ? {
                            ...item,
                            name: session.s.title || 'Sesión sin título',
                            t: Date.now(),
                            data: session,
                          }
                        : item
                    )
                  );
                  showToast('Sesión guardada');
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#f2b84b] px-3 py-1.5 text-xs sm:text-sm font-semibold text-[#231702] hover:bg-[#ffd984] min-h-[38px] whitespace-nowrap"
              >
                <Save className="w-4 h-4" />
                <span>Guardar sesión</span>
              </button>
              <button
                type="button"
                onClick={() => setModalKind('doc')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#2b3140] bg-[#1f2430] px-3 py-1.5 text-xs sm:text-sm font-medium text-[#ece5d3] hover:bg-[#2a3142] min-h-[38px] whitespace-nowrap"
              >
                <FileText className="w-4 h-4 text-[#f2b84b]" />
                <span>Documento de la sesión</span>
              </button>
            </>
          )}
          <a
            href="/cuaderno-encuentros.html"
            download="cuaderno-encuentros-combinado.html"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#2b3140] bg-[#1f2430] px-3 py-1.5 text-xs sm:text-sm font-medium text-[#ffd984] hover:bg-[#2a3142] min-h-[38px] whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">HTML combinado</span>
          </a>
        </div>
      </div>

      {/* Tabs */}
      <div className="shrink-0 border-b border-[#2b3140] bg-[#12151e] px-2 sm:px-5 py-1.5 flex items-center gap-1 overflow-x-auto min-w-0 w-full">
        {tabsList.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => {
              setTab(t.key);
              setWipeConfirm(false);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold min-h-[38px] whitespace-nowrap shrink-0 transition ${
              tab === t.key
                ? 'bg-[#f2b84b] text-[#231702]'
                : 'text-[#9c978b] hover:text-[#ece5d3] hover:bg-[#1f2430]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Main Content */}
      <div className={`flex-1 min-h-0 min-w-0 w-full overflow-y-auto overflow-x-auto px-3 sm:px-6 py-4 ${isMobile ? 'pb-24' : 'pb-12'}`}>
        <div className="mx-auto w-full max-w-5xl min-w-0 space-y-5">
          <datalist id="cuaderno-bestiario-dl">
            {bestiary.map((m) => (
              <option key={m.n} value={m.n} />
            ))}
          </datalist>

          {/* TAB: SESIÓN */}
          {tab === 's' && (
            <div className="space-y-5">
              <div className="rounded-xl border border-[#2b3140] bg-[#151821] p-4 space-y-3">
                <h2 className="font-display text-xl font-semibold">Preparar la sesión</h2>
                <label className="block text-xs sm:text-sm text-[#9c978b]">
                  Título
                  <input
                    value={session.s.title}
                    onChange={(e) =>
                      updateSession((p) => ({ ...p, s: { ...p.s, title: e.target.value } }))
                    }
                    className="mt-1 w-full rounded-lg border border-[#2b3140] bg-[#0c0e13] px-3 py-2 text-sm text-[#ece5d3]"
                  />
                </label>
                <label className="block text-xs sm:text-sm text-[#9c978b]">
                  Lo que pasó la última vez
                  <textarea
                    rows={3}
                    value={session.s.prev}
                    onChange={(e) =>
                      updateSession((p) => ({ ...p, s: { ...p.s, prev: e.target.value } }))
                    }
                    className="mt-1 w-full rounded-lg border border-[#2b3140] bg-[#0c0e13] px-3 py-2 text-sm text-[#ece5d3]"
                  />
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <label className="block text-xs sm:text-sm text-[#9c978b]">
                    Objetivo de hoy
                    <textarea
                      rows={2}
                      value={session.s.goal}
                      onChange={(e) =>
                        updateSession((p) => ({ ...p, s: { ...p.s, goal: e.target.value } }))
                      }
                      className="mt-1 w-full rounded-lg border border-[#2b3140] bg-[#0c0e13] px-3 py-2 text-sm text-[#ece5d3]"
                    />
                  </label>
                  <label className="block text-xs sm:text-sm text-[#9c978b]">
                    Gancho de arranque
                    <textarea
                      rows={2}
                      value={session.s.hook}
                      onChange={(e) =>
                        updateSession((p) => ({ ...p, s: { ...p.s, hook: e.target.value } }))
                      }
                      className="mt-1 w-full rounded-lg border border-[#2b3140] bg-[#0c0e13] px-3 py-2 text-sm text-[#ece5d3]"
                    />
                  </label>
                </div>
              </div>

              {/* Hilos de la sesión */}
              <div className="rounded-xl border border-[#2b3140] bg-[#151821] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-base">Hilos de la sesión</h3>
                  <button
                    type="button"
                    onClick={() =>
                      updateSession((p) => ({
                        ...p,
                        hl: [...p.hl, { n: '', e: 'Abierto', x: '' }],
                      }))
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#f2b84b] px-3 py-1.5 text-xs sm:text-sm font-semibold text-[#231702] min-h-[38px]"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Añadir hilo</span>
                  </button>
                </div>
                {session.hl.length === 0 && (
                  <p className="text-xs sm:text-sm text-[#9c978b]">
                    Aún no hay hilos. Añádelos o impórtalos de la campaña.
                  </p>
                )}
                {session.hl.map((h, i) => (
                  <div
                    key={i}
                    className={`rounded-lg border border-[#2b3140] bg-[#0c0e13] p-3 space-y-2 ${
                      h.e !== 'Abierto' ? 'opacity-60' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <select
                        value={h.e}
                        onChange={(e) =>
                          updateSession((p) => ({
                            ...p,
                            hl: p.hl.map((x, idx) => (idx === i ? { ...x, e: e.target.value } : x)),
                          }))
                        }
                        className="rounded-lg border border-[#2b3140] bg-[#151821] px-2.5 py-1.5 text-xs sm:text-sm text-[#ece5d3]"
                      >
                        <option>Abierto</option>
                        <option>Cerrado</option>
                        <option>Perdido</option>
                      </select>
                      <button
                        type="button"
                        onClick={() =>
                          updateSession((p) => ({
                            ...p,
                            hl: p.hl.filter((_, idx) => idx !== i),
                          }))
                        }
                        className="text-xs text-[#f08a8a] hover:underline"
                      >
                        Quitar
                      </button>
                    </div>
                    <input
                      value={h.n}
                      placeholder="Hilo"
                      onChange={(e) =>
                        updateSession((p) => ({
                          ...p,
                          hl: p.hl.map((x, idx) => (idx === i ? { ...x, n: e.target.value } : x)),
                        }))
                      }
                      className="w-full rounded-lg border border-[#2b3140] bg-[#151821] px-3 py-1.5 text-sm text-[#ece5d3]"
                    />
                    <textarea
                      rows={2}
                      value={h.x}
                      placeholder="Notas"
                      onChange={(e) =>
                        updateSession((p) => ({
                          ...p,
                          hl: p.hl.map((x, idx) => (idx === i ? { ...x, x: e.target.value } : x)),
                        }))
                      }
                      className="w-full rounded-lg border border-[#2b3140] bg-[#151821] px-3 py-1.5 text-sm text-[#ece5d3]"
                    />
                  </div>
                ))}
              </div>

              {/* Inspiración (Tablas + IA con contexto) */}
              <div className="rounded-xl border border-[#2b3140] bg-[#151821] p-4 space-y-3">
                <h3 className="font-semibold text-base">Inspiración</h3>
                <label className="flex items-start gap-2 text-xs sm:text-sm text-[#ece5d3] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(session.s.ia)}
                    onChange={(e) =>
                      updateSession((p) => ({ ...p, s: { ...p.s, ia: e.target.checked } }))
                    }
                    className="mt-0.5 shrink-0"
                  />
                  <span className="min-w-0 break-words">Usar IA con el contexto de tu sesión y tu campaña</span>
                </label>

                <div className="flex flex-wrap gap-2">
                  {session.s.ia
                    ? Object.entries(AI_INSP_PROMPTS).map(([key, prompt]) => (
                        <button
                          key={key}
                          type="button"
                          disabled={inspBusy}
                          onClick={() => handleAskInspiration(prompt)}
                          className="rounded-lg border border-[#2b3140] bg-[#1f2430] px-3 py-2 text-xs sm:text-sm font-medium text-[#ffd984] hover:bg-[#2a3142] min-h-[40px] disabled:opacity-50"
                        >
                          {key}
                        </button>
                      ))
                    : (Object.keys(TABLES) as Array<keyof typeof TABLES>).map((k) => (
                        <button
                          key={k}
                          type="button"
                          onClick={() => {
                            const arr = TABLES[k];
                            setInspText(arr[Math.floor(Math.random() * arr.length)]);
                          }}
                          className="rounded-lg border border-[#2b3140] bg-[#1f2430] px-3 py-2 text-xs sm:text-sm font-medium text-[#ece5d3] hover:bg-[#2a3142] min-h-[40px]"
                        >
                          {k}
                        </button>
                      ))}
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    value={inspPrompt}
                    onChange={(e) => setInspPrompt(e.target.value)}
                    placeholder="Pídele algo a la IA (ej: una emboscada de camino al puerto)"
                    className="w-full sm:flex-1 min-w-0 rounded-lg border border-[#2b3140] bg-[#0c0e13] px-3 py-2 text-sm text-[#ece5d3]"
                  />
                  <button
                    type="button"
                    disabled={inspBusy}
                    onClick={() => {
                      if (!session.s.ia) {
                        updateSession((p) => ({ ...p, s: { ...p.s, ia: true } }));
                      }
                      handleAskInspiration(inspPrompt.trim() || 'una idea útil para esta sesión');
                    }}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#f2b84b] px-4 py-2 text-xs sm:text-sm font-semibold text-[#231702] min-h-[40px] whitespace-nowrap disabled:opacity-50"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Generar con IA</span>
                  </button>
                </div>

                <div className="rounded-lg border border-dashed border-[#2b3140] bg-[#0c0e13] p-3 text-sm text-[#ece5d3] whitespace-pre-wrap min-h-[48px]">
                  {inspText || 'Pulsa una tabla o pídele algo a la IA.'}
                </div>

                {inspText && !inspBusy && (
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        updateSession((p) => ({
                          ...p,
                          lg: [
                            {
                              t: new Date().toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              }),
                              x: inspText,
                            },
                            ...p.lg,
                          ],
                        }));
                        showToast('Guardado en el registro');
                      }}
                      className="rounded-lg border border-[#2b3140] bg-[#1f2430] px-3 py-1.5 text-xs font-medium text-[#ffd984] min-h-[36px]"
                    >
                      Guardar en el registro
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(inspText);
                        showToast('Copiado');
                      }}
                      className="rounded-lg border border-[#2b3140] bg-[#1f2430] px-3 py-1.5 text-xs font-medium text-[#ece5d3] min-h-[36px]"
                    >
                      Copiar
                    </button>
                  </div>
                )}
              </div>

              {/* Importar de la campaña */}
              <div className="rounded-xl border border-[#2b3140] bg-[#151821] p-4 space-y-3">
                <h3 className="font-semibold text-base">Importar de la campaña</h3>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(IMPORT_LABELS).map(([k, label]) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => handleSelectImpCat(k)}
                      className={`rounded-lg px-3 py-2 text-xs sm:text-sm font-medium min-h-[40px] ${
                        impCat === k
                          ? 'bg-[#f2b84b] text-[#231702] font-semibold'
                          : 'border border-[#2b3140] bg-[#1f2430] text-[#ece5d3] hover:bg-[#2a3142]'
                      }`}
                    >
                      {label} ({(campaignDb[k] || []).length})
                    </button>
                  ))}
                </div>

                {!impCat ? (
                  <p className="text-xs sm:text-sm text-[#9c978b]">
                    Trae fichas de tu cuaderno de campaña a esta sesión: los jugadores van a Jugadores, los PNJ a PNJ, los lugares y ciudades a Escenas y los hilos a Hilos de la sesión.
                  </p>
                ) : (campaignDb[impCat] || []).length === 0 ? (
                  <p className="text-xs sm:text-sm text-[#9c978b]">
                    No hay fichas de {IMPORT_LABELS[impCat].toLowerCase()} en Campaña todavía.
                  </p>
                ) : (
                  <div className="rounded-lg border border-[#2b3140] bg-[#0c0e13] p-3 space-y-2.5">
                    <div className="space-y-1.5 max-h-60 overflow-y-auto">
                      {(campaignDb[impCat] || []).map((entry, idx) => (
                        <label
                          key={String(entry.id)}
                          className="flex items-center gap-2 text-sm text-[#ece5d3] cursor-pointer py-1"
                        >
                          <input
                            type="checkbox"
                            checked={Boolean(impChecked[idx])}
                            onChange={(e) =>
                              setImpChecked((prev) => ({ ...prev, [idx]: e.target.checked }))
                            }
                          />
                          <span>{entry.nombre || 'Sin título'}</span>
                        </label>
                      ))}
                    </div>
                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          const all: Record<number, boolean> = {};
                          (campaignDb[impCat] || []).forEach((_, idx) => {
                            all[idx] = true;
                          });
                          setImpChecked(all);
                        }}
                        className="rounded-lg border border-[#2b3140] bg-[#1f2430] px-3 py-1.5 text-xs sm:text-sm text-[#ece5d3]"
                      >
                        Marcar todo
                      </button>
                      <button
                        type="button"
                        onClick={handleImportSelectedFromCampaign}
                        className="rounded-lg bg-[#f2b84b] px-4 py-1.5 text-xs sm:text-sm font-semibold text-[#231702]"
                      >
                        Importar seleccionadas
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Copia de seguridad de la sesión */}
              <div className="rounded-xl border border-[#2b3140] bg-[#151821] p-4 space-y-3">
                <h3 className="font-semibold text-base">Copia de seguridad</h3>
                <label className="block text-xs sm:text-sm text-[#9c978b]">
                  Pega aquí una copia para cargarla
                  <textarea
                    rows={3}
                    value={backupPaste}
                    onChange={(e) => setBackupPaste(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#2b3140] bg-[#0c0e13] px-3 py-2 text-xs font-mono text-[#ece5d3]"
                  />
                </label>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(JSON.stringify(session));
                      showToast('Copia de la sesión copiada');
                    }}
                    className="rounded-lg border border-[#2b3140] bg-[#1f2430] px-3.5 py-2 text-xs sm:text-sm text-[#ece5d3] min-h-[40px]"
                  >
                    Copiar copia
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      try {
                        const parsed = JSON.parse(backupPaste);
                        updateSession(() => ({ ...emptySessionData(), ...parsed }));
                        setBackupPaste('');
                        showToast('Copia cargada');
                      } catch {
                        showToast('La copia no es válida');
                      }
                    }}
                    className="rounded-lg border border-[#2b3140] bg-[#1f2430] px-3.5 py-2 text-xs sm:text-sm text-[#ece5d3] min-h-[40px]"
                  >
                    Cargar copia
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (wipeConfirm) {
                        updateSession(() => emptySessionData());
                        setWipeConfirm(false);
                        showToast('Sesión vaciada');
                      } else {
                        setWipeConfirm(true);
                      }
                    }}
                    className={`rounded-lg px-3.5 py-2 text-xs sm:text-sm min-h-[40px] ${
                      wipeConfirm
                        ? 'bg-[#8b1a1a] text-white font-semibold'
                        : 'border border-[#8b1a1a]/60 text-[#f08a8a]'
                    }`}
                  >
                    {wipeConfirm ? '¿Seguro? Pulsa otra vez' : 'Vaciar esta sesión'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB: JUGADORES */}
          {tab === 'j' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-semibold">Jugadores</h2>
                <button
                  type="button"
                  onClick={() =>
                    updateSession((p) => ({
                      ...p,
                      pj: [
                        ...p.pj,
                        {
                          id: uid(),
                          n: '',
                          j: '',
                          c: '',
                          a: 10,
                          h: 0,
                          m: 0,
                          b: 0,
                          p: 10,
                          x: '',
                          ab: [],
                        },
                      ],
                    }))
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#f2b84b] px-4 py-2 text-sm font-semibold text-[#231702] min-h-[42px]"
                >
                  <Plus className="w-4 h-4" />
                  <span>Añadir jugador</span>
                </button>
              </div>
              {session.pj.length === 0 ? (
                <p className="text-sm text-[#9c978b]">
                  Aún no hay jugadores. Añade a tu grupo y podrás meterlos en el combate de un toque.
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {session.pj.map((pj, idx) => (
                    <div
                      key={pj.id}
                      className="min-w-0 rounded-xl border border-[#2b3140] bg-[#151821] p-3.5 sm:p-4 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <b className="text-[#9db4ff] break-words">{pj.n || 'Nuevo personaje'}</b>
                        <span className="text-xs text-[#9c978b] tabular-nums">
                          CA {pj.a}, pasiva {pj.p}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          value={pj.n}
                          placeholder="Personaje"
                          onChange={(e) =>
                            updateSession((p) => ({
                              ...p,
                              pj: p.pj.map((x, i) => (i === idx ? { ...x, n: e.target.value } : x)),
                            }))
                          }
                          className="min-w-0 rounded-lg border border-[#2b3140] bg-[#0c0e13] px-3 py-1.5 text-sm"
                        />
                        <input
                          value={pj.j}
                          placeholder="Jugador"
                          onChange={(e) =>
                            updateSession((p) => ({
                              ...p,
                              pj: p.pj.map((x, i) => (i === idx ? { ...x, j: e.target.value } : x)),
                            }))
                          }
                          className="min-w-0 rounded-lg border border-[#2b3140] bg-[#0c0e13] px-3 py-1.5 text-sm"
                        />
                      </div>
                      <input
                        value={pj.c}
                        placeholder="Clase y nivel"
                        onChange={(e) =>
                          updateSession((p) => ({
                            ...p,
                            pj: p.pj.map((x, i) => (i === idx ? { ...x, c: e.target.value } : x)),
                          }))
                        }
                        className="w-full min-w-0 rounded-lg border border-[#2b3140] bg-[#0c0e13] px-3 py-1.5 text-sm"
                      />
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs text-[#9c978b]">
                        <label>
                          CA
                          <input
                            type="number"
                            value={pj.a}
                            onChange={(e) =>
                              updateSession((p) => ({
                                ...p,
                                pj: p.pj.map((x, i) =>
                                  i === idx ? { ...x, a: Number(e.target.value) || 0 } : x
                                ),
                              }))
                            }
                            className="mt-0.5 w-full rounded-lg border border-[#2b3140] bg-[#0c0e13] px-2 py-1.5 text-sm text-[#ece5d3]"
                          />
                        </label>
                        <label>
                          PG máx.
                          <input
                            type="number"
                            value={pj.m}
                            onChange={(e) =>
                              updateSession((p) => ({
                                ...p,
                                pj: p.pj.map((x, i) =>
                                  i === idx
                                    ? {
                                        ...x,
                                        m: Number(e.target.value) || 0,
                                        h: x.h || Number(e.target.value) || 0,
                                      }
                                    : x
                                ),
                              }))
                            }
                            className="mt-0.5 w-full rounded-lg border border-[#2b3140] bg-[#0c0e13] px-2 py-1.5 text-sm text-[#ece5d3]"
                          />
                        </label>
                        <label>
                          Bono Inic.
                          <input
                            type="number"
                            value={pj.b}
                            onChange={(e) =>
                              updateSession((p) => ({
                                ...p,
                                pj: p.pj.map((x, i) =>
                                  i === idx ? { ...x, b: Number(e.target.value) || 0 } : x
                                ),
                              }))
                            }
                            className="mt-0.5 w-full rounded-lg border border-[#2b3140] bg-[#0c0e13] px-2 py-1.5 text-sm text-[#ece5d3]"
                          />
                        </label>
                        <label>
                          Pasiva
                          <input
                            type="number"
                            value={pj.p}
                            onChange={(e) =>
                              updateSession((p) => ({
                                ...p,
                                pj: p.pj.map((x, i) =>
                                  i === idx ? { ...x, p: Number(e.target.value) || 0 } : x
                                ),
                              }))
                            }
                            className="mt-0.5 w-full rounded-lg border border-[#2b3140] bg-[#0c0e13] px-2 py-1.5 text-sm text-[#ece5d3]"
                          />
                        </label>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {[-5, -1, 1, 5].map((delta) => (
                          <button
                            key={delta}
                            type="button"
                            onClick={() =>
                              updateSession((p) => ({
                                ...p,
                                pj: p.pj.map((x, i) => {
                                  if (i !== idx) return x;
                                  const nh = Math.max(0, x.h + delta);
                                  return { ...x, h: x.m > 0 ? Math.min(nh, x.m) : nh };
                                }),
                              }))
                            }
                            className="rounded-lg border border-[#2b3140] bg-[#1f2430] px-2.5 py-1.5 text-xs font-semibold min-h-[36px]"
                          >
                            {delta > 0 ? `+${delta}` : delta}
                          </button>
                        ))}
                        <span className="px-2 font-semibold text-[#f08a8a] tabular-nums">
                          {pj.h}/{pj.m}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateSession((p) => ({
                              ...p,
                              pj: p.pj.map((x, i) => (i === idx ? { ...x, h: x.m } : x)),
                            }))
                          }
                          className="rounded-lg border border-[#2b3140] bg-[#1f2430] px-2.5 py-1.5 text-xs min-h-[36px]"
                        >
                          Curar todo
                        </button>
                      </div>

                      <AbilitiesEditor
                        abilities={pj.ab || []}
                        onChange={(nextAb) =>
                          updateSession((p) => ({
                            ...p,
                            pj: p.pj.map((x, i) => (i === idx ? { ...x, ab: nextAb } : x)),
                          }))
                        }
                      />

                      <textarea
                        rows={2}
                        value={pj.x}
                        placeholder="Notas del personaje"
                        onChange={(e) =>
                          updateSession((p) => ({
                            ...p,
                            pj: p.pj.map((x, i) => (i === idx ? { ...x, x: e.target.value } : x)),
                          }))
                        }
                        className="w-full rounded-lg border border-[#2b3140] bg-[#0c0e13] px-3 py-1.5 text-xs sm:text-sm text-[#ece5d3]"
                      />

                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() =>
                            updateSession((p) => ({
                              ...p,
                              pj: p.pj.filter((_, i) => i !== idx),
                            }))
                          }
                          className="text-xs text-[#f08a8a] hover:underline"
                        >
                          Quitar jugador
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB: ESCENAS */}
          {tab === 'e' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-semibold">Escenas</h2>
                <button
                  type="button"
                  onClick={() =>
                    updateSession((p) => ({
                      ...p,
                      sc: [
                        ...p.sc,
                        { t: 'Exploración', n: '', x: '', s: '', mp: '', d: false },
                      ],
                    }))
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#f2b84b] px-4 py-2 text-sm font-semibold text-[#231702] min-h-[42px]"
                >
                  <Plus className="w-4 h-4" />
                  <span>Añadir escena</span>
                </button>
              </div>
              {session.sc.length === 0 && (
                <p className="text-sm text-[#9c978b]">
                  Aún no hay escenas. Añade la primera.
                </p>
              )}
              {session.sc.map((sc, i) => (
                <div
                  key={i}
                  className={`rounded-xl border border-[#2b3140] bg-[#151821] p-4 space-y-2.5 ${
                    sc.d ? 'opacity-60' : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <select
                      value={sc.t}
                      onChange={(e) =>
                        updateSession((p) => ({
                          ...p,
                          sc: p.sc.map((x, idx) => (idx === i ? { ...x, t: e.target.value } : x)),
                        }))
                      }
                      className="rounded-lg border border-[#2b3140] bg-[#0c0e13] px-3 py-1.5 text-sm"
                    >
                      <option>Exploración</option>
                      <option>Social</option>
                      <option>Combate</option>
                      <option>Misterio</option>
                    </select>
                    <label className="inline-flex items-center gap-2 text-sm text-[#ece5d3] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={sc.d}
                        onChange={(e) =>
                          updateSession((p) => ({
                            ...p,
                            sc: p.sc.map((x, idx) => (idx === i ? { ...x, d: e.target.checked } : x)),
                          }))
                        }
                      />
                      <span>Hecha</span>
                    </label>
                  </div>
                  <input
                    value={sc.n}
                    placeholder="Título de la escena"
                    onChange={(e) =>
                      updateSession((p) => ({
                        ...p,
                        sc: p.sc.map((x, idx) => (idx === i ? { ...x, n: e.target.value } : x)),
                      }))
                    }
                    className="w-full rounded-lg border border-[#2b3140] bg-[#0c0e13] px-3 py-2 text-sm"
                  />
                  <textarea
                    rows={3}
                    value={sc.x}
                    placeholder="Qué ocurre"
                    onChange={(e) =>
                      updateSession((p) => ({
                        ...p,
                        sc: p.sc.map((x, idx) => (idx === i ? { ...x, x: e.target.value } : x)),
                      }))
                    }
                    className="w-full rounded-lg border border-[#2b3140] bg-[#0c0e13] px-3 py-2 text-sm"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <textarea
                      rows={2}
                      value={sc.mp}
                      placeholder="Mapa que usaré"
                      onChange={(e) =>
                        updateSession((p) => ({
                          ...p,
                          sc: p.sc.map((x, idx) => (idx === i ? { ...x, mp: e.target.value } : x)),
                        }))
                      }
                      className="rounded-lg border border-[#2b3140] bg-[#0c0e13] px-3 py-1.5 text-sm"
                    />
                    <textarea
                      rows={2}
                      value={sc.s}
                      placeholder="Secretos y salidas"
                      onChange={(e) =>
                        updateSession((p) => ({
                          ...p,
                          sc: p.sc.map((x, idx) => (idx === i ? { ...x, s: e.target.value } : x)),
                        }))
                      }
                      className="rounded-lg border border-[#2b3140] bg-[#0c0e13] px-3 py-1.5 text-sm"
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      disabled={i === 0}
                      onClick={() =>
                        updateSession((p) => {
                          const nextSc = [...p.sc];
                          [nextSc[i - 1], nextSc[i]] = [nextSc[i], nextSc[i - 1]];
                          return { ...p, sc: nextSc };
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-[#2b3140] bg-[#1f2430] px-3 py-1.5 text-xs text-[#ece5d3] disabled:opacity-40"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                      <span>Subir</span>
                    </button>
                    <button
                      type="button"
                      disabled={i === session.sc.length - 1}
                      onClick={() =>
                        updateSession((p) => {
                          const nextSc = [...p.sc];
                          [nextSc[i], nextSc[i + 1]] = [nextSc[i + 1], nextSc[i]];
                          return { ...p, sc: nextSc };
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-[#2b3140] bg-[#1f2430] px-3 py-1.5 text-xs text-[#ece5d3] disabled:opacity-40"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                      <span>Bajar</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateSession((p) => ({ ...p, sc: p.sc.filter((_, idx) => idx !== i) }))
                      }
                      className="ml-auto text-xs text-[#f08a8a] hover:underline"
                    >
                      Quitar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB: PNJ */}
          {tab === 'p' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-semibold">PNJ</h2>
                <button
                  type="button"
                  onClick={() =>
                    updateSession((p) => ({
                      ...p,
                      np: [...p.np, { n: '', v: '', m: '', s: '', x: '' }],
                    }))
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#f2b84b] px-4 py-2 text-sm font-semibold text-[#231702] min-h-[42px]"
                >
                  <Plus className="w-4 h-4" />
                  <span>Añadir PNJ</span>
                </button>
              </div>
              {session.np.length === 0 && (
                <p className="text-sm text-[#9c978b]">Aún no hay PNJ. Añade el primero.</p>
              )}
              {session.np.map((np, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-[#2b3140] bg-[#151821] p-4 space-y-2.5"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      value={np.n}
                      placeholder="Nombre"
                      onChange={(e) =>
                        updateSession((p) => ({
                          ...p,
                          np: p.np.map((x, idx) => (idx === i ? { ...x, n: e.target.value } : x)),
                        }))
                      }
                      className="rounded-lg border border-[#2b3140] bg-[#0c0e13] px-3 py-2 text-sm"
                    />
                    <input
                      value={np.v}
                      placeholder="Voz o gesto"
                      onChange={(e) =>
                        updateSession((p) => ({
                          ...p,
                          np: p.np.map((x, idx) => (idx === i ? { ...x, v: e.target.value } : x)),
                        }))
                      }
                      className="rounded-lg border border-[#2b3140] bg-[#0c0e13] px-3 py-2 text-sm"
                    />
                    <input
                      value={np.m}
                      placeholder="Qué quiere"
                      onChange={(e) =>
                        updateSession((p) => ({
                          ...p,
                          np: p.np.map((x, idx) => (idx === i ? { ...x, m: e.target.value } : x)),
                        }))
                      }
                      className="rounded-lg border border-[#2b3140] bg-[#0c0e13] px-3 py-2 text-sm"
                    />
                    <input
                      value={np.s}
                      placeholder="Secreto"
                      onChange={(e) =>
                        updateSession((p) => ({
                          ...p,
                          np: p.np.map((x, idx) => (idx === i ? { ...x, s: e.target.value } : x)),
                        }))
                      }
                      className="rounded-lg border border-[#2b3140] bg-[#0c0e13] px-3 py-2 text-sm"
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={np.x}
                    placeholder="Notas"
                    onChange={(e) =>
                      updateSession((p) => ({
                        ...p,
                        np: p.np.map((x, idx) => (idx === i ? { ...x, x: e.target.value } : x)),
                      }))
                    }
                    className="w-full rounded-lg border border-[#2b3140] bg-[#0c0e13] px-3 py-2 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      updateSession((p) => ({ ...p, np: p.np.filter((_, idx) => idx !== i) }))
                    }
                    className="text-xs text-[#f08a8a] hover:underline"
                  >
                    Quitar PNJ
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* TAB: COMBATE (SEGUIMIENTO + PREPARAR ENCUENTROS) */}
          {tab === 'c' && (
            <div className="space-y-5">
              <div className="grid grid-cols-2 w-full sm:w-auto sm:inline-grid rounded-xl border border-[#2b3140] bg-[#151821] p-1 gap-1">
                <button
                  type="button"
                  onClick={() => setCombatSub('t')}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-2.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold min-h-[40px] text-center transition ${
                    combatSub === 't'
                      ? 'bg-[#f2b84b] text-[#231702]'
                      : 'text-[#9c978b] hover:text-[#ece5d3]'
                  }`}
                >
                  <Swords className="w-4 h-4 shrink-0" />
                  <span className="truncate">Seguimiento ({session.cb.l.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCombatSub('p')}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-2.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold min-h-[40px] text-center transition ${
                    combatSub === 'p'
                      ? 'bg-[#f2b84b] text-[#231702]'
                      : 'text-[#9c978b] hover:text-[#ece5d3]'
                  }`}
                >
                  <Dices className="w-4 h-4 shrink-0" />
                  <span className="truncate">Preparar ({session.en.length})</span>
                </button>
              </div>

              {/* PREPARAR ENCUENTROS */}
              {combatSub === 'p' && (
                <div className="space-y-5">
                  <section className="rounded-2xl border border-[#f2b84b]/45 bg-[#151821] p-4 sm:p-5 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#2b3140] pb-3">
                      <div>
                        <h3 className="font-display text-lg sm:text-xl font-semibold text-[#ffd984] flex items-center gap-2">
                          <Sparkles className="w-5 h-5 text-[#f2b84b]" />
                          <span>Crear encuentro aleatorio</span>
                        </h3>
                        <p className="text-xs sm:text-sm text-[#9c978b]">
                          Genera encuentros D&amp;D 5e CR 3–12 con narrativa, tácticas y los datos de los{' '}
                          {BESTIARY.length} enemigos memorizados.
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      <label className="block text-xs text-[#9c978b]">
                        Nivel del grupo
                        <select
                          value={genNivel}
                          onChange={(e) => setGenNivel(Number(e.target.value))}
                          className="mt-1 w-full rounded-lg border border-[#2b3140] bg-[#0c0e13] px-3 py-2 text-sm text-[#ece5d3] min-h-[42px]"
                        >
                          {[3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                            <option key={n} value={n}>
                              Nivel {n}
                            </option>
                          ))}
                        </select>
                      </label>

                      <div className="text-xs text-[#9c978b]">
                        <div className="flex items-center justify-between">
                          <span>Nº de personajes</span>
                          {session.pj.length > 0 && (
                            <button
                              type="button"
                              onClick={() =>
                                setGenNumPJ(Math.max(2, Math.min(6, session.pj.length)))
                              }
                              className="text-[#ffd984] hover:underline"
                            >
                              Usar sesión ({session.pj.length})
                            </button>
                          )}
                        </div>
                        <div className="mt-1 flex items-center gap-2 rounded-lg border border-[#2b3140] bg-[#0c0e13] px-2.5 py-1.5 min-h-[42px]">
                          <input
                            type="range"
                            min={2}
                            max={6}
                            step={1}
                            value={genNumPJ}
                            onChange={(e) => setGenNumPJ(Number(e.target.value))}
                            className="flex-1"
                          />
                          <span className="font-semibold text-base text-[#ffd984] w-6 text-center tabular-nums">
                            {genNumPJ}
                          </span>
                        </div>
                      </div>

                      <label className="block text-xs text-[#9c978b]">
                        Entorno
                        <select
                          value={genEntorno}
                          onChange={(e) => setGenEntorno(e.target.value)}
                          className="mt-1 w-full rounded-lg border border-[#2b3140] bg-[#0c0e13] px-3 py-2 text-sm text-[#ece5d3] min-h-[42px]"
                        >
                          {ENTORNO_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="block text-xs text-[#9c978b]">
                        Tipo de enemigo
                        <select
                          value={genTipo}
                          onChange={(e) => setGenTipo(e.target.value)}
                          className="mt-1 w-full rounded-lg border border-[#2b3140] bg-[#0c0e13] px-3 py-2 text-sm text-[#ece5d3] min-h-[42px]"
                        >
                          {TIPO_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>

                    <div>
                      <span className="block text-xs text-[#9c978b] mb-1.5">Dificultad</span>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {(
                          [
                            ['facil', 'Fácil'],
                            ['medio', 'Medio'],
                            ['dificil', 'Difícil'],
                            ['mortal', 'Mortal'],
                          ] as Array<[EncounterDifficulty, string]>
                        ).map(([val, label]) => (
                          <button
                            key={val}
                            type="button"
                            onClick={() => setGenDiff(val)}
                            className={`rounded-lg border px-3 py-2 text-xs sm:text-sm font-semibold min-h-[40px] transition ${
                              genDiff === val
                                ? 'border-[#f2b84b] bg-[#f2b84b] text-[#231702]'
                                : 'border-[#2b3140] bg-[#0c0e13] text-[#9c978b] hover:text-[#ece5d3]'
                            }`}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={handleRunRandom}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#f2b84b] px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#231702] hover:bg-[#ffd984] min-h-[44px]"
                      >
                        <Dices className="w-4 h-4 shrink-0" />
                        <span>Generar encuentro aleatorio</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setModalKind('boss')}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#8e44ad]/60 bg-[#2a153a] px-3.5 py-2.5 text-xs sm:text-sm font-medium text-[#e4c3ff] hover:bg-[#391d4f] min-h-[44px]"
                      >
                        <Skull className="w-4 h-4 shrink-0" />
                        <span>Jefazos del nivel</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setModalKind('groups')}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#2b3140] bg-[#1f2430] px-3.5 py-2.5 text-xs sm:text-sm font-medium text-[#ece5d3] hover:bg-[#2a3142] min-h-[44px]"
                      >
                        <ScrollText className="w-4 h-4 text-[#f2b84b] shrink-0" />
                        <span>Grupos narrativos ({NARRATIVE_GROUPS.length})</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setModalKind('best')}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#2b3140] bg-[#1f2430] px-3.5 py-2.5 text-xs sm:text-sm font-medium text-[#ece5d3] hover:bg-[#2a3142] min-h-[44px]"
                      >
                        <BookOpen className="w-4 h-4 text-[#f2b84b] shrink-0" />
                        <span>Bestiario ({BESTIARY.length})</span>
                      </button>
                    </div>

                    {genError && (
                      <p className="rounded-lg border border-[#8b1a1a]/60 bg-[#8b1a1a]/15 px-3 py-2 text-sm text-[#f08a8a]">
                        {genError}
                      </p>
                    )}

                    {genPreview && (
                      <div className="rounded-xl border border-[#f2b84b]/50 bg-[#0c0e13] p-4 space-y-3">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <h4 className="font-display text-lg font-semibold text-[#ffd984]">
                              {genPreview.grupo.nombre}
                            </h4>
                            <p className="text-xs text-[#9c978b] tabular-nums">
                              Nivel {genPreview.nivel} · {genPreview.numPJ} PJs ·{' '}
                              {DIFF_LABELS[genPreview.diffReal]} ·{' '}
                              {genPreview.xpAjustado.toLocaleString('es')} XP ajustados
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={handleRunRandom}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#2b3140] bg-[#1f2430] px-3 py-1.5 text-xs font-medium text-[#ece5d3] hover:bg-[#2a3142] min-h-[36px]"
                          >
                            <RefreshCw className="w-3.5 h-3.5 text-[#f2b84b]" />
                            <span>Generar otro</span>
                          </button>
                        </div>

                        <p className="text-sm text-[#cfc8b6] leading-relaxed">
                          {genPreview.grupo.narrativa}
                        </p>

                        <div className="space-y-2">
                          {genPreview.criaturas.map((c, idx) => (
                            <div
                              key={idx}
                              className="rounded-lg border border-[#2b3140] bg-[#151821] p-3"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div>
                                  <span className="font-semibold text-[#ffd984]">
                                    {c.cantidad}× {c.name}
                                  </span>{' '}
                                  <span className="text-xs text-[#9c978b]">({c.rolNarrativo})</span>
                                </div>
                                <div className="text-xs text-[#cfc8b6] tabular-nums">
                                  CR {crLabel(c.cr)} · CA {c.ca} · {c.pg} PG
                                </div>
                              </div>
                              <MonsterStatDropdown monster={c} buttonLabel="Ver acciones y ficha" />
                            </div>
                          ))}
                        </div>

                        {genPreview.grupo.tacticas && (
                          <div className="rounded-lg border border-[#2b3140] bg-[#151821]/70 p-3 text-xs sm:text-sm text-[#cfc8b6]">
                            <span className="font-semibold text-[#f2b84b]">Tácticas del DM: </span>
                            {genPreview.grupo.tacticas}
                          </div>
                        )}

                        <div className="flex flex-wrap gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => handleSaveGeneratedEncounter(false)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#f2b84b] px-4 py-2 text-sm font-semibold text-[#231702] hover:bg-[#ffd984] min-h-[42px]"
                          >
                            <Plus className="w-4 h-4" />
                            <span>Guardar en encuentros</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSaveGeneratedEncounter(true)}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-[#2d6b2d] bg-[#1a431a] px-4 py-2 text-sm font-semibold text-[#a8efa8] hover:bg-[#245924] min-h-[42px]"
                          >
                            <Swords className="w-4 h-4" />
                            <span>Guardar y llevar al combate</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </section>

                  {/* Saved Encounters */}
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-lg font-semibold">
                      Encuentros preparados ({session.en.length})
                    </h3>
                    <button
                      type="button"
                      onClick={() =>
                        updateSession((p) => ({
                          ...p,
                          en: [
                            ...p.en,
                            { n: '', x: '', e: [{ n: '', q: 1, pg: '', h: 0, a: 10 }] },
                          ],
                        }))
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#2b3140] bg-[#1f2430] px-3.5 py-2 text-xs sm:text-sm font-medium text-[#ece5d3] hover:bg-[#2a3142] min-h-[40px]"
                    >
                      <Plus className="w-4 h-4 text-[#f2b84b]" />
                      <span>Añadir encuentro manual</span>
                    </button>
                  </div>

                  {session.en.length === 0 ? (
                    <p className="text-sm text-[#9c978b]">
                      Aún no hay encuentros preparados en esta sesión. Usa el generador aleatorio arriba o crea uno manualmente.
                    </p>
                  ) : (
                    <div className="space-y-4">
                      {session.en.map((enc, i) => {
                        const totalEnemies = enc.e.reduce((acc, m) => acc + (Number(m.q) || 0), 0);
                        return (
                          <section
                            key={i}
                            className="rounded-xl border border-[#2b3140] bg-[#151821] p-4 space-y-3"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <input
                                value={enc.n}
                                placeholder="Nombre del encuentro"
                                onChange={(e) =>
                                  updateSession((p) => ({
                                    ...p,
                                    en: p.en.map((x, idx) =>
                                      idx === i ? { ...x, n: e.target.value } : x
                                    ),
                                  }))
                                }
                                className="flex-1 min-w-0 rounded-lg border border-[#2b3140] bg-[#0c0e13] px-3 py-2 text-sm sm:text-base font-semibold text-[#ffd984]"
                              />
                              <span className="text-xs text-[#9c978b] tabular-nums shrink-0">
                                {totalEnemies} {totalEnemies === 1 ? 'enemigo' : 'enemigos'}
                              </span>
                            </div>

                            <textarea
                              rows={3}
                              value={enc.x}
                              placeholder="Dónde y cómo empieza, narrativa y tácticas..."
                              onChange={(e) =>
                                updateSession((p) => ({
                                  ...p,
                                  en: p.en.map((x, idx) =>
                                    idx === i ? { ...x, x: e.target.value } : x
                                  ),
                                }))
                              }
                              className="w-full rounded-lg border border-[#2b3140] bg-[#0c0e13] px-3 py-2 text-sm text-[#cfc8b6]"
                            />

                            <div className="space-y-2.5">
                              {enc.e.map((m, k) => {
                                const full = resolveFullMonster(m.n);
                                return (
                                  <div
                                    key={k}
                                    className="rounded-lg border border-[#2b3140] bg-[#0c0e13]/70 p-2.5 min-w-0"
                                  >
                                    <div className="grid grid-cols-2 sm:grid-cols-12 gap-2 items-end">
                                      <label className="col-span-2 sm:col-span-4 text-xs text-[#6fd1b0] min-w-0">
                                        Monstruo (autocompleta)
                                        <input
                                          list="cuaderno-bestiario-dl"
                                          value={m.n}
                                          placeholder="Escribe para buscar..."
                                          onChange={(e) => {
                                            const val = e.target.value;
                                            const mem = findMemorizedMonster(val);
                                            const bFull = resolveFullMonster(val);
                                            updateSession((p) => ({
                                              ...p,
                                              en: p.en.map((x, idx) => {
                                                if (idx !== i) return x;
                                                return {
                                                  ...x,
                                                  e: x.e.map((row, rk) => {
                                                    if (rk !== k) return row;
                                                    const nextRow = { ...row, n: val };
                                                    if (mem) {
                                                      nextRow.pg = nextRow.pg || mem.pg;
                                                      nextRow.h = nextRow.h || mem.h || bFull?.pg || 0;
                                                      nextRow.a =
                                                        !nextRow.a || nextRow.a === 10
                                                          ? mem.a || bFull?.ca || 10
                                                          : nextRow.a;
                                                    } else if (bFull) {
                                                      nextRow.pg =
                                                        nextRow.pg || `CR ${crLabel(bFull.cr)}`;
                                                      nextRow.h = nextRow.h || bFull.pg;
                                                      nextRow.a =
                                                        !nextRow.a || nextRow.a === 10
                                                          ? bFull.ca
                                                          : nextRow.a;
                                                    }
                                                    return nextRow;
                                                  }),
                                                };
                                              }),
                                            }));
                                          }}
                                          onBlur={() => rememberMonster(m)}
                                          className="mt-0.5 w-full min-w-0 rounded-lg border border-[#2b3140] bg-[#151821] px-2.5 py-1.5 text-sm text-[#ece5d3]"
                                        />
                                      </label>
                                      <label className="col-span-1 sm:col-span-2 text-xs text-[#e8c26a] min-w-0">
                                        Cant.
                                        <input
                                          type="number"
                                          min={1}
                                          value={m.q}
                                          onChange={(e) =>
                                            updateSession((p) => ({
                                              ...p,
                                              en: p.en.map((x, idx) =>
                                                idx === i
                                                  ? {
                                                      ...x,
                                                      e: x.e.map((r, rk) =>
                                                        rk === k
                                                          ? { ...r, q: Number(e.target.value) || 0 }
                                                          : r
                                                      ),
                                                    }
                                                  : x
                                              ),
                                            }))
                                          }
                                          className="mt-0.5 w-full min-w-0 rounded-lg border border-[#2b3140] bg-[#151821] px-2 py-1.5 text-sm text-[#ece5d3] tabular-nums"
                                        />
                                      </label>
                                      <label className="col-span-1 sm:col-span-2 text-xs text-[#9db4ff] min-w-0">
                                        CR / Pág.
                                        <input
                                          value={m.pg}
                                          onChange={(e) => {
                                            const newPg = e.target.value;
                                            updateSession((p) => ({
                                              ...p,
                                              en: p.en.map((x, idx) =>
                                                idx === i
                                                  ? {
                                                      ...x,
                                                      e: x.e.map((r, rk) =>
                                                        rk === k ? { ...r, pg: newPg } : r
                                                      ),
                                                    }
                                                  : x
                                              ),
                                            }));
                                            if (m.n.trim()) {
                                              rememberMonster({ n: m.n, pg: newPg, h: m.h, a: m.a }, true);
                                            }
                                          }}
                                          onBlur={() => {
                                            if (m.n.trim()) rememberMonster(m, true);
                                          }}
                                          className="mt-0.5 w-full min-w-0 rounded-lg border border-[#2b3140] bg-[#151821] px-2 py-1.5 text-sm text-[#ece5d3]"
                                        />
                                      </label>
                                      <label className="col-span-1 sm:col-span-2 text-xs text-[#f08a8a] min-w-0">
                                        PG
                                        <input
                                          type="number"
                                          value={m.h}
                                          onChange={(e) =>
                                            updateSession((p) => ({
                                              ...p,
                                              en: p.en.map((x, idx) =>
                                                idx === i
                                                  ? {
                                                      ...x,
                                                      e: x.e.map((r, rk) =>
                                                        rk === k
                                                          ? { ...r, h: Number(e.target.value) || 0 }
                                                          : r
                                                      ),
                                                    }
                                                  : x
                                              ),
                                            }))
                                          }
                                          className="mt-0.5 w-full min-w-0 rounded-lg border border-[#2b3140] bg-[#151821] px-2 py-1.5 text-sm text-[#ece5d3] tabular-nums"
                                        />
                                      </label>
                                      <label className="col-span-1 sm:col-span-1 text-xs text-[#7fd4ee] min-w-0">
                                        CA
                                        <input
                                          type="number"
                                          value={m.a ?? 10}
                                          onChange={(e) =>
                                            updateSession((p) => ({
                                              ...p,
                                              en: p.en.map((x, idx) =>
                                                idx === i
                                                  ? {
                                                      ...x,
                                                      e: x.e.map((r, rk) =>
                                                        rk === k
                                                          ? { ...r, a: Number(e.target.value) || 0 }
                                                          : r
                                                      ),
                                                    }
                                                  : x
                                              ),
                                            }))
                                          }
                                          className="mt-0.5 w-full min-w-0 rounded-lg border border-[#2b3140] bg-[#151821] px-2 py-1.5 text-sm text-[#ece5d3] tabular-nums"
                                        />
                                      </label>
                                      <div className="col-span-2 sm:col-span-1 flex justify-end">
                                        <button
                                          type="button"
                                          title="Quitar enemigo"
                                          onClick={() =>
                                            updateSession((p) => ({
                                              ...p,
                                              en: p.en.map((x, idx) =>
                                                idx === i
                                                  ? { ...x, e: x.e.filter((_, rk) => rk !== k) }
                                                  : x
                                              ),
                                            }))
                                          }
                                          className="rounded-lg border border-[#8b1a1a]/60 p-2 text-[#f08a8a] hover:bg-[#8b1a1a]/20"
                                        >
                                          <Trash2 className="w-4 h-4" />
                                        </button>
                                      </div>
                                    </div>
                                    {full && (
                                      <MonsterStatDropdown
                                        monster={full}
                                        buttonLabel={`Acciones de ${full.name}`}
                                      />
                                    )}
                                  </div>
                                );
                              })}
                            </div>

                            <div className="flex flex-wrap gap-2 pt-1">
                              <button
                                type="button"
                                onClick={() =>
                                  updateSession((p) => ({
                                    ...p,
                                    en: p.en.map((x, idx) =>
                                      idx === i
                                        ? { ...x, e: [...x.e, { n: '', q: 1, pg: '', h: 0, a: 10 }] }
                                        : x
                                    ),
                                  }))
                                }
                                className="rounded-lg border border-[#2b3140] bg-[#1f2430] px-3 py-2 text-xs sm:text-sm text-[#ece5d3] hover:bg-[#2a3142] min-h-[40px]"
                              >
                                + Añadir enemigo
                              </button>
                              <button
                                type="button"
                                onClick={() => handleSendEncounterToCombat(i)}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-[#f2b84b] px-4 py-2 text-xs sm:text-sm font-semibold text-[#231702] hover:bg-[#ffd984] min-h-[40px]"
                              >
                                <Swords className="w-4 h-4" />
                                <span>Llevar al combate</span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  updateSession((p) => ({
                                    ...p,
                                    en: p.en.filter((_, idx) => idx !== i),
                                  }))
                                }
                                className="ml-auto rounded-lg border border-[#8b1a1a]/60 px-3 py-2 text-xs sm:text-sm text-[#f08a8a] hover:bg-[#8b1a1a]/20 min-h-[40px]"
                              >
                                Quitar encuentro
                              </button>
                            </div>
                          </section>
                        );
                      })}
                    </div>
                  )}

                  {/* Memorized Bestiary Browser */}
                  <details className="rounded-xl border border-[#2b3140] bg-[#151821] p-4">
                    <summary className="cursor-pointer font-semibold text-sm sm:text-base text-[#ffd984]">
                      Bestiario memorizado ({bestiary.length} enemigos guardados)
                    </summary>
                    <div className="mt-3 space-y-3">
                      <div className="relative">
                        <Search className="w-4 h-4 text-[#9c978b] absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          value={memSearch}
                          onChange={(e) => setMemSearch(e.target.value)}
                          placeholder="Buscar enemigo memorizado..."
                          className="w-full rounded-lg border border-[#2b3140] bg-[#0c0e13] pl-9 pr-3 py-2 text-sm text-[#ece5d3]"
                        />
                      </div>
                      <div className="max-h-96 overflow-y-auto space-y-2 pr-1">
                        {filteredMemorized.map((m) => {
                          const full = resolveFullMonster(m.n);
                          return (
                            <div
                              key={m.n}
                              className="rounded-lg border border-[#2b3140] bg-[#0c0e13] p-2.5"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="text-sm flex flex-wrap items-center gap-2 min-w-0">
                                  <b className="text-[#6fd1b0]">{m.n}</b>
                                  <span className="text-[#f08a8a] tabular-nums">PG {m.h || '—'}</span>
                                  <span className="text-[#7fd4ee] tabular-nums">CA {m.a || '—'}</span>
                                  <input
                                    value={m.pg || ''}
                                    placeholder="Pág. / CR"
                                    aria-label={`Página del manual de ${m.n}`}
                                    onChange={(e) =>
                                      rememberMonster(
                                        { n: m.n, pg: e.target.value, h: m.h, a: m.a },
                                        true
                                      )
                                    }
                                    className="w-28 rounded border border-[#2b3140] bg-[#151821] px-2 py-0.5 text-xs text-[#e8c26a]"
                                  />
                                </div>
                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => addMonsterToLatestEncounter(m)}
                                    className="rounded-lg border border-[#2b3140] bg-[#1f2430] px-2.5 py-1 text-xs font-medium text-[#ffd984] hover:bg-[#2a3142]"
                                  >
                                    + Encuentro
                                  </button>
                                  {!full && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        persistBestiary(bestiary.filter((x) => x.n !== m.n))
                                      }
                                      className="rounded-lg border border-[#8b1a1a]/60 px-2 py-1 text-xs text-[#f08a8a]"
                                    >
                                      Quitar
                                    </button>
                                  )}
                                </div>
                              </div>
                              {full && (
                                <MonsterStatDropdown
                                  monster={full}
                                  buttonLabel="Ver ficha y acciones"
                                />
                              )}
                            </div>
                          );
                        })}
                        {!memSearch && bestiary.length > 45 && (
                          <p className="text-xs text-[#9c978b] text-center">
                            Mostrando 45 de {bestiary.length}. Usa el buscador para ver cualquiera.
                          </p>
                        )}
                      </div>
                    </div>
                  </details>
                </div>
              )}

              {/* SEGUIMIENTO DE COMBATE */}
              {combatSub === 't' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#2b3140] bg-[#151821] px-4 py-3">
                    <div className="flex items-center gap-3">
                      <span className="font-display text-lg font-semibold text-[#ffd984] tabular-nums">
                        Ronda {session.cb.round}
                      </span>
                      <span className="text-xs text-[#9c978b] tabular-nums">
                        {session.cb.l.length} combatientes
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          updateSession((p) => {
                            if (!p.cb.l.length) return p;
                            let turn = p.cb.turn + 1;
                            let round = p.cb.round;
                            if (turn >= p.cb.l.length) {
                              turn = 0;
                              round += 1;
                            }
                            return { ...p, cb: { ...p.cb, turn, round } };
                          })
                        }
                        className="rounded-lg bg-[#f2b84b] px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#231702] min-h-[38px]"
                      >
                        Siguiente turno
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (!session.pj.length) {
                            showToast('Añade jugadores en la pestaña Jugadores');
                            return;
                          }
                          updateSession((p) => {
                            const existing = new Set(p.cb.l.map((x) => x.pid).filter(Boolean));
                            const added: CombatantEntry[] = p.pj
                              .filter((pj) => !existing.has(pj.id))
                              .map((pj) => ({
                                n: pj.n || 'Sin nombre',
                                i: 1 + Math.floor(Math.random() * 20) + (Number(pj.b) || 0),
                                h: pj.h,
                                m: pj.m,
                                a: pj.a,
                                c: '',
                                pid: pj.id,
                                ab: [],
                              }));
                            return {
                              ...p,
                              cb: {
                                ...p.cb,
                                l: [...p.cb.l, ...added].sort((a, b) => b.i - a.i),
                              },
                            };
                          });
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#2b3140] bg-[#1f2430] px-3 py-2 text-xs sm:text-sm text-[#ece5d3] min-h-[38px]"
                      >
                        <Users className="w-4 h-4 text-[#9db4ff]" />
                        <span>Añadir jugadores</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateSession((p) => ({
                            ...p,
                            cb: { round: 1, turn: 0, l: [] },
                          }))
                        }
                        className="rounded-lg border border-[#8b1a1a]/60 px-3 py-2 text-xs sm:text-sm text-[#f08a8a] min-h-[38px]"
                      >
                        Terminar
                      </button>
                    </div>
                  </div>

                  {session.cb.l.length === 0 ? (
                    <div className="rounded-xl border border-[#2b3140] bg-[#151821] p-6 text-center space-y-2">
                      <p className="text-sm text-[#9c978b]">
                        Nadie en combate todavía. Prepara o genera un encuentro en{' '}
                        <button
                          type="button"
                          onClick={() => setCombatSub('p')}
                          className="text-[#ffd984] underline"
                        >
                          Preparar encuentros
                        </button>{' '}
                        y pulsa &ldquo;Llevar al combate&rdquo;.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {session.cb.l.map((comb, idx) => {
                        const linkedPj = resolvePlayerForCombatant(comb);
                        const curHp = linkedPj ? linkedPj.h : comb.h;
                        const maxHp = linkedPj ? linkedPj.m : comb.m;
                        const curCa = linkedPj ? linkedPj.a : comb.a;
                        const abilities = linkedPj ? linkedPj.ab || [] : comb.ab || [];
                        const isTurn = idx === session.cb.turn;
                        const isDown = curHp <= 0 && maxHp > 0;
                        const fullMonster = comb.pid
                          ? undefined
                          : resolveFullMonster(comb.monName || comb.n);

                        return (
                          <section
                            key={idx}
                            className={`rounded-xl border bg-[#151821] p-4 space-y-3 transition ${
                              isTurn
                                ? 'border-[#f2b84b] ring-1 ring-[#f2b84b]/60'
                                : 'border-[#2b3140]'
                            } ${isDown ? 'opacity-55' : ''}`}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex flex-wrap items-baseline gap-2">
                                <span
                                  className={`font-semibold text-base ${
                                    comb.pid ? 'text-[#9db4ff]' : 'text-[#6fd1b0]'
                                  }`}
                                >
                                  {comb.n}
                                </span>
                                {comb.rol && (
                                  <span className="text-xs text-[#9c978b]">({comb.rol})</span>
                                )}
                                {!comb.pid ? (
                                  <input
                                    value={comb.pg || ''}
                                    placeholder="Pág. / CR"
                                    aria-label={`Página del manual de ${comb.n}`}
                                    onChange={(e) => {
                                      const newPg = e.target.value;
                                      updateSession((p) => ({
                                        ...p,
                                        cb: {
                                          ...p.cb,
                                          l: p.cb.l.map((x, i2) =>
                                            i2 === idx ? { ...x, pg: newPg } : x
                                          ),
                                        },
                                      }));
                                      const targetName = (comb.monName || comb.n || '').trim();
                                      if (targetName) {
                                        rememberMonster(
                                          { n: targetName, pg: newPg, h: comb.m, a: comb.a },
                                          true
                                        );
                                      }
                                    }}
                                    className="w-24 rounded border border-[#2b3140] bg-[#0c0e13] px-1.5 py-0.5 text-xs text-[#e8c26a]"
                                  />
                                ) : comb.pg ? (
                                  <span className="text-xs text-[#e8c26a]">{comb.pg}</span>
                                ) : null}
                              </div>
                              <div className="flex items-center gap-3 text-xs sm:text-sm tabular-nums">
                                {curCa ? (
                                  <span className="inline-flex items-center gap-1 text-[#7fd4ee] font-semibold">
                                    <Shield className="w-3.5 h-3.5" />
                                    CA {curCa}
                                  </span>
                                ) : null}
                                <span className="text-[#9c978b]">Iniciativa {comb.i}</span>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5">
                              {[-5, -1, 1, 5].map((delta) => (
                                <button
                                  key={delta}
                                  type="button"
                                  onClick={() =>
                                    updateSession((p) => {
                                      if (linkedPj) {
                                        return {
                                          ...p,
                                          pj: p.pj.map((x) => {
                                            if (x.id !== linkedPj.id) return x;
                                            const nh = Math.max(0, x.h + delta);
                                            return { ...x, h: x.m > 0 ? Math.min(nh, x.m) : nh };
                                          }),
                                        };
                                      }
                                      return {
                                        ...p,
                                        cb: {
                                          ...p.cb,
                                          l: p.cb.l.map((x, i2) => {
                                            if (i2 !== idx) return x;
                                            const nh = Math.max(0, x.h + delta);
                                            return { ...x, h: x.m > 0 ? Math.min(nh, x.m) : nh };
                                          }),
                                        },
                                      };
                                    })
                                  }
                                  className="rounded-lg border border-[#2b3140] bg-[#1f2430] px-3 py-1.5 text-xs sm:text-sm font-semibold hover:bg-[#2a3142] min-h-[38px] tabular-nums"
                                >
                                  {delta > 0 ? `+${delta}` : delta}
                                </button>
                              ))}
                              <span className="px-3 font-display text-lg font-semibold text-[#f08a8a] tabular-nums">
                                {curHp}/{maxHp}
                              </span>
                            </div>

                            {/* Monster Bestiary Dropdown (Acciones posibles, rasgos, reacciones, stats) */}
                            {fullMonster && (
                              <MonsterStatDropdown
                                monster={fullMonster}
                                buttonLabel="Ver acciones posibles y ficha"
                              />
                            )}

                            {/* Estados */}
                            <input
                              value={comb.c}
                              placeholder="Estados (ej: Veneno, Derribado, Concentración...)"
                              onChange={(e) =>
                                updateSession((p) => ({
                                  ...p,
                                  cb: {
                                    ...p.cb,
                                    l: p.cb.l.map((x, i2) =>
                                      i2 === idx ? { ...x, c: e.target.value } : x
                                    ),
                                  },
                                }))
                              }
                              className="w-full rounded-lg border border-[#2b3140] bg-[#0c0e13] px-3 py-1.5 text-xs sm:text-sm text-[#ece5d3]"
                            />

                            {/* Habilidades y usos (original Seguimiento) */}
                            <AbilitiesEditor
                              abilities={abilities}
                              onChange={(nextAb) =>
                                updateSession((p) => {
                                  if (linkedPj) {
                                    return {
                                      ...p,
                                      pj: p.pj.map((x) =>
                                        x.id === linkedPj.id ? { ...x, ab: nextAb } : x
                                      ),
                                    };
                                  }
                                  return {
                                    ...p,
                                    cb: {
                                      ...p.cb,
                                      l: p.cb.l.map((x, i2) =>
                                        i2 === idx ? { ...x, ab: nextAb } : x
                                      ),
                                    },
                                  };
                                })
                              }
                            />

                            <div className="flex justify-end">
                              <button
                                type="button"
                                onClick={() =>
                                  updateSession((p) => {
                                    const nextL = p.cb.l.filter((_, i2) => i2 !== idx);
                                    let nextTurn = p.cb.turn;
                                    if (idx < nextTurn) nextTurn--;
                                    if (nextTurn >= nextL.length) nextTurn = 0;
                                    return {
                                      ...p,
                                      cb: { ...p.cb, l: nextL, turn: Math.max(0, nextTurn) },
                                    };
                                  })
                                }
                                className="rounded-lg border border-[#8b1a1a]/60 px-3 py-1.5 text-xs text-[#f08a8a] hover:bg-[#8b1a1a]/20 min-h-[34px]"
                              >
                                Quitar
                              </button>
                            </div>
                          </section>
                        );
                      })}
                    </div>
                  )}

                  {/* Add individual combatant + Dice roller */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="rounded-xl border border-[#2b3140] bg-[#151821] p-4 space-y-3">
                      <h3 className="font-semibold text-sm text-[#ffd984]">
                        Añadir combatiente al seguimiento
                      </h3>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        <input
                          list="cuaderno-bestiario-dl"
                          value={manualName}
                          placeholder="Nombre (bestiario)"
                          onChange={(e) => {
                            const val = e.target.value;
                            setManualName(val);
                            const mem = findMemorizedMonster(val);
                            const full = resolveFullMonster(val);
                            if (full) {
                              if (!manualHp) setManualHp(String(full.pg));
                              if (!manualCa) setManualCa(String(full.ca));
                            } else if (mem) {
                              if (!manualHp && mem.h) setManualHp(String(mem.h));
                              if (!manualCa && mem.a) setManualCa(String(mem.a));
                            }
                          }}
                          className="col-span-2 rounded-lg border border-[#2b3140] bg-[#0c0e13] px-2.5 py-1.5 text-sm"
                        />
                        <input
                          type="number"
                          value={manualInit}
                          placeholder="Inic."
                          onChange={(e) => setManualInit(e.target.value)}
                          className="rounded-lg border border-[#2b3140] bg-[#0c0e13] px-2.5 py-1.5 text-sm"
                        />
                        <input
                          type="number"
                          value={manualHp}
                          placeholder="PG"
                          onChange={(e) => setManualHp(e.target.value)}
                          className="rounded-lg border border-[#2b3140] bg-[#0c0e13] px-2.5 py-1.5 text-sm"
                        />
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          type="number"
                          value={manualCa}
                          placeholder="CA"
                          onChange={(e) => setManualCa(e.target.value)}
                          className="w-20 rounded-lg border border-[#2b3140] bg-[#0c0e13] px-2.5 py-1.5 text-sm"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setManualInit(String(1 + Math.floor(Math.random() * 20)))
                          }
                          className="rounded-lg border border-[#2b3140] bg-[#1f2430] px-3 py-1.5 text-xs sm:text-sm min-h-[38px]"
                        >
                          Tirar d20
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const h = Number(manualHp) || 0;
                            const a = Number(manualCa) || 0;
                            const nn = manualName.trim();
                            const full = resolveFullMonster(nn);
                            const mem = findMemorizedMonster(nn);
                            const entry: CombatantEntry = {
                              n: nn || 'Sin nombre',
                              monName: nn || '',
                              i: Number(manualInit) || 0,
                              h: h || full?.pg || mem?.h || 0,
                              m: h || full?.pg || mem?.h || 0,
                              a: a || full?.ca || mem?.a || 10,
                              c: '',
                              pg: mem ? mem.pg : full ? `CR ${crLabel(full.cr)}` : '',
                              ab: [],
                            };
                            if (nn) {
                              rememberMonster({
                                n: nn,
                                pg: entry.pg,
                                h: entry.h,
                                a: entry.a,
                              });
                            }
                            updateSession((p) => ({
                              ...p,
                              cb: {
                                ...p.cb,
                                l: [...p.cb.l, entry].sort((x, y) => y.i - x.i),
                              },
                            }));
                            setManualName('');
                            setManualInit('');
                            setManualHp('');
                            setManualCa('');
                          }}
                          className="rounded-lg bg-[#f2b84b] px-4 py-1.5 text-xs sm:text-sm font-semibold text-[#231702] min-h-[38px]"
                        >
                          Añadir
                        </button>
                      </div>
                    </div>

                    <div className="rounded-xl border border-[#2b3140] bg-[#151821] p-4 space-y-3">
                      <h3 className="font-semibold text-sm text-[#ffd984]">Dados</h3>
                      <div className="flex flex-wrap gap-1.5">
                        {[4, 6, 8, 10, 12, 20, 100].map((d) => (
                          <button
                            key={d}
                            type="button"
                            onClick={() =>
                              setRollText(`d${d}: ${1 + Math.floor(Math.random() * d)}`)
                            }
                            className="rounded-lg border border-[#2b3140] bg-[#1f2430] px-3 py-1.5 text-xs sm:text-sm font-semibold text-[#ece5d3] hover:bg-[#2a3142] min-h-[38px]"
                          >
                            d{d}
                          </button>
                        ))}
                      </div>
                      <p className="rounded-lg border border-dashed border-[#2b3140] bg-[#0c0e13] px-3 py-2 text-sm text-[#ffd984] tabular-nums">
                        {rollText || 'Elige un dado.'}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB: REGISTRO */}
          {tab === 'r' && (
            <div className="space-y-4">
              <h2 className="font-display text-xl font-semibold">Registro de la sesión</h2>
              <div className="rounded-xl border border-[#2b3140] bg-[#151821] p-4 space-y-3">
                <textarea
                  rows={3}
                  value={logDraft}
                  onChange={(e) => setLogDraft(e.target.value)}
                  placeholder="Nota rápida de lo que ocurre en mesa..."
                  className="w-full rounded-lg border border-[#2b3140] bg-[#0c0e13] px-3 py-2 text-sm text-[#ece5d3]"
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const t = logDraft.trim();
                      if (!t) {
                        showToast('Escribe una nota primero');
                        return;
                      }
                      updateSession((p) => ({
                        ...p,
                        lg: [
                          {
                            t: new Date().toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            }),
                            x: t,
                          },
                          ...p.lg,
                        ],
                      }));
                      setLogDraft('');
                    }}
                    className="rounded-lg bg-[#f2b84b] px-4 py-2 text-sm font-semibold text-[#231702] min-h-[40px]"
                  >
                    Añadir al registro
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const txt = session.lg
                        .slice()
                        .reverse()
                        .map((x) => `- ${x.t} ${x.x}`)
                        .join('\n');
                      navigator.clipboard?.writeText(txt);
                      showToast('Registro copiado');
                    }}
                    className="rounded-lg border border-[#2b3140] bg-[#1f2430] px-4 py-2 text-sm text-[#ece5d3] min-h-[40px]"
                  >
                    Copiar registro
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const t = session.lg
                        .slice()
                        .reverse()
                        .map((x) => x.x)
                        .join('\n');
                      if (!t) {
                        showToast('El registro está vacío');
                        return;
                      }
                      setCampRaw(t);
                      setCampTitle(session.s.title || '');
                      setTab('k');
                      showToast('Registro pasado a Campaña');
                    }}
                    className="rounded-lg border border-[#f2b84b]/50 bg-[#1f2430] px-4 py-2 text-sm font-medium text-[#ffd984] hover:bg-[#2a3142] min-h-[40px]"
                  >
                    Pasar a Campaña
                  </button>
                </div>
              </div>
              {session.lg.length === 0 ? (
                <p className="text-sm text-[#9c978b]">
                  El registro está vacío. Anota lo que ocurra en la mesa.
                </p>
              ) : (
                session.lg.map((l, i) => (
                  <div
                    key={i}
                    className="rounded-xl border border-[#2b3140] bg-[#151821] p-3 flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-xs text-[#9c978b] tabular-nums">{l.t}</div>
                      <p className="text-sm text-[#ece5d3] mt-0.5 whitespace-pre-wrap break-words">{l.x}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        updateSession((p) => ({ ...p, lg: p.lg.filter((_, idx) => idx !== i) }))
                      }
                      className="text-xs text-[#f08a8a] hover:underline shrink-0"
                    >
                      Quitar
                    </button>
                  </div>
                ))
              )}
            </div>
          )}

          {/* TAB: CAMPAÑA (100% paridad con HTML original) */}
          {tab === 'k' && (
            <div className="space-y-4">
              {/* Top Action Bar */}
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setModalKind('campdoc')}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#f2b84b] px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#231702] min-h-[40px]"
                >
                  <FileText className="w-4 h-4" />
                  <span>Documento completo</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const link = new URL('jugadores.html', window.location.href).href;
                    window.open(
                      `https://wa.me/?text=${encodeURIComponent(`Aquí tienes la app de la campaña: ${link}`)}`,
                      '_blank'
                    );
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#f2b84b] px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#231702] min-h-[40px]"
                >
                  <Share2 className="w-4 h-4" />
                  <span>Compartir app</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const datos: Record<string, Array<{ id: number | string; nombre: string; campos: Record<string, string> }>> = {};
                    CAMPAIGN_CATS.forEach((c) => {
                      datos[c.k] = (campaignDb[c.k] || [])
                        .filter((e) => !e.oculto)
                        .map((e) => ({
                          id: e.id,
                          nombre: e.nombre,
                          campos: Object.fromEntries(
                            Object.entries(e.campos || {}).filter(([, v]) => v && v.trim())
                          ),
                        }));
                    });
                    const fecha = new Date().toISOString().slice(0, 16).replace('T', ' ');
                    triggerDownload(
                      `mundo-${fecha.slice(0, 10)}.json`,
                      JSON.stringify({ tipo: 'mundo', fecha, datos }),
                      'application/json'
                    );
                    showToast('JSON para jugadores exportado');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#f2b84b] px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#231702] min-h-[40px]"
                >
                  <Download className="w-4 h-4" />
                  <span>JSON jugadores</span>
                </button>
                <button
                  type="button"
                  onClick={() => setModalKind('reports')}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#f2b84b] px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#231702] min-h-[40px]"
                >
                  <Users className="w-4 h-4" />
                  <span>Jugadores ({Object.keys(reports).length})</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    triggerDownload(
                      'cuaderno-campana.md',
                      renderDocMd(campaignDocBlocks),
                      'text/markdown'
                    )
                  }
                  className="rounded-lg border border-[#2b3140] bg-[#1f2430] px-3 py-2 text-xs sm:text-sm text-[#ece5d3] min-h-[40px]"
                >
                  Exportar .md
                </button>
                <button
                  type="button"
                  onClick={() =>
                    triggerDownload(
                      'cuaderno-campana.doc',
                      `<html><head><meta charset="utf-8"></head><body>${campaignDocBlocks
                        .map((b) =>
                          b.k === 'p'
                            ? `<p>${b.l ? `<b>${escHtml(b.l)}:</b><br>` : ''}${escHtml(b.t).replace(/\n/g, '<br>')}</p>`
                            : b.k === 'h1' || b.k === 'h2' || b.k === 'h3'
                              ? `<${b.k}>${escHtml(b.t)}</${b.k}>`
                              : ''
                        )
                        .join('')}</body></html>`,
                      'application/msword'
                    )
                  }
                  className="rounded-lg border border-[#2b3140] bg-[#1f2430] px-3 py-2 text-xs sm:text-sm text-[#ece5d3] min-h-[40px]"
                >
                  Exportar Word
                </button>
                <button
                  type="button"
                  onClick={() =>
                    triggerDownload(
                      'cuaderno-campana.json',
                      JSON.stringify(campaignDb, null, 2),
                      'application/json'
                    )
                  }
                  className="rounded-lg border border-[#2b3140] bg-[#1f2430] px-3 py-2 text-xs sm:text-sm text-[#ece5d3] min-h-[40px]"
                >
                  Copia .json
                </button>
                <label className="inline-flex items-center rounded-lg border border-[#2b3140] bg-[#1f2430] px-3 py-2 text-xs sm:text-sm text-[#ece5d3] cursor-pointer min-h-[40px]">
                  <span>Importar .json</span>
                  <input
                    type="file"
                    accept=".json"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      e.target.value = '';
                      if (!f) return;
                      try {
                        const d = JSON.parse(await f.text());
                        const nextDb: CampaignDb = {};
                        CAMPAIGN_CATS.forEach((c) => {
                          nextDb[c.k] = Array.isArray(d?.[c.k]) ? d[c.k] : [];
                        });
                        persistCampaign(nextDb);
                        showToast('Campaña importada');
                      } catch {
                        showToast('Archivo .json no válido');
                      }
                    }}
                  />
                </label>
              </div>

              {/* Category Tabs */}
              <div className="flex gap-1.5 overflow-x-auto max-w-full pb-1">
                {CAMPAIGN_CATS.map((c) => (
                  <button
                    key={c.k}
                    type="button"
                    onClick={() => setCampCat(c.k)}
                    className={`rounded-lg px-3 py-2 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 min-h-[38px] ${
                      campCat === c.k
                        ? 'bg-[#f2b84b] text-[#231702] font-semibold'
                        : 'border border-[#2b3140] bg-[#151821] text-[#9c978b] hover:text-[#ece5d3]'
                    }`}
                  >
                    {c.n} ({(campaignDb[c.k] || []).length})
                  </button>
                ))}
              </div>

              {/* Text Introductor & IA Tools */}
              <div className="rounded-xl border border-[#2b3140] bg-[#151821] p-4 space-y-3">
                <label className="block text-xs sm:text-sm text-[#9c978b]">
                  Introductor de texto (se guarda tal cual lo escribes)
                  <input
                    value={campTitle}
                    onChange={(e) => setCampTitle(e.target.value)}
                    placeholder="Nombre de la ficha (opcional)"
                    className="mt-1.5 w-full rounded-lg border border-[#2b3140] bg-[#0c0e13] px-3 py-2 text-sm text-[#ece5d3]"
                  />
                </label>
                <textarea
                  rows={4}
                  value={campRaw}
                  onChange={(e) => setCampRaw(e.target.value)}
                  placeholder="Escribe o pega aquí. Si empiezas líneas con 'Ambiente: ...' o 'Precio: ...' se reparte solo en la plantilla."
                  className="w-full rounded-lg border border-[#2b3140] bg-[#0c0e13] px-3 py-2 text-sm text-[#ece5d3]"
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (!campRaw.trim()) return;
                      setCampMsg('');
                      const nextDb = addCampaignEntry(
                        campCat,
                        campTitle.trim(),
                        campRaw,
                        classifyCampaignText(activeCampCat.f, campRaw)
                      );
                      persistCampaign(nextDb);
                      setCampTitle('');
                      setCampRaw('');
                      showToast('Ficha guardada');
                    }}
                    className="rounded-lg bg-[#f2b84b] px-4 py-2 text-xs sm:text-sm font-semibold text-[#231702] min-h-[40px]"
                  >
                    Guardar en esta pestaña
                  </button>
                  <label className="inline-flex items-center rounded-lg border border-[#2b3140] bg-[#1f2430] px-3.5 py-2 text-xs sm:text-sm text-[#ece5d3] cursor-pointer min-h-[40px]">
                    <span>Cargar archivo</span>
                    <input
                      type="file"
                      accept=".txt,.md,text/plain"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (f) setCampRaw(await f.text());
                        e.target.value = '';
                      }}
                    />
                  </label>
                  <button
                    type="button"
                    disabled={campBusy !== ''}
                    onClick={async () => {
                      if (!campRaw.trim()) {
                        showToast('Escribe o carga primero un texto');
                        return;
                      }
                      setCampBusy('classify');
                      try {
                        const out = await callCuadernoAI(
                          iaConfig,
                          buildClassifyPromptText(campRaw),
                          true
                        );
                        const arr = cleanJsonArrayFromAI(out);
                        applyAiCampaignItems(arr, null);
                        setCampRaw('');
                        setCampTitle('');
                      } catch (err) {
                        showToast(err instanceof Error ? err.message : 'Error IA');
                      } finally {
                        setCampBusy('');
                      }
                    }}
                    className="rounded-lg bg-[#f2b84b] px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#231702] min-h-[40px] disabled:opacity-50"
                  >
                    {campBusy === 'classify' ? 'Clasificando…' : '⚡ Clasificar con IA'}
                  </button>
                  <button
                    type="button"
                    disabled={campBusy !== ''}
                    onClick={async () => {
                      if (!campRaw.trim()) {
                        showToast('Escribe o carga primero el resumen');
                        return;
                      }
                      setCampBusy('extract');
                      try {
                        const out = await callCuadernoAI(
                          iaConfig,
                          buildExtractPromptText(campRaw),
                          true
                        );
                        const arr = cleanJsonArrayFromAI(out);
                        applyAiCampaignItems(arr, campRaw);
                        setCampRaw('');
                        setCampTitle('');
                      } catch (err) {
                        showToast(err instanceof Error ? err.message : 'Error IA');
                      } finally {
                        setCampBusy('');
                      }
                    }}
                    className="rounded-lg bg-[#f2b84b] px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#231702] min-h-[40px] disabled:opacity-50"
                  >
                    {campBusy === 'extract' ? 'Analizando…' : '🔍 Extraer de historia (IA)'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!campRaw.trim()) {
                        showToast('Escribe o carga primero el resumen');
                        return;
                      }
                      setPendingStory(campRaw);
                      setIaPanel({
                        open: true,
                        mode: 'prompt',
                        title: 'Copia este prompt en tu IA gratuita',
                        text: buildExtractPromptText(campRaw),
                        hint: 'Luego pulsa "Pegar respuesta IA": se guardará la historia completa en Historia y se crearán o actualizarán las fichas.',
                      });
                    }}
                    className="rounded-lg border border-[#2b3140] bg-[#1f2430] px-3 py-2 text-xs sm:text-sm text-[#ece5d3] min-h-[40px]"
                  >
                    Prompt extracción
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!campRaw.trim()) {
                        showToast('Escribe o carga primero un texto');
                        return;
                      }
                      setPendingStory(null);
                      setIaPanel({
                        open: true,
                        mode: 'prompt',
                        title: 'Copia este prompt en ChatGPT, Gemini, Claude, etc.',
                        text: buildClassifyPromptText(campRaw),
                        hint: 'Luego pulsa "Pegar respuesta IA" y pega el JSON que te devuelva.',
                      });
                    }}
                    className="rounded-lg border border-[#2b3140] bg-[#1f2430] px-3 py-2 text-xs sm:text-sm text-[#ece5d3] min-h-[40px]"
                  >
                    Prompt manual
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setIaPanel({
                        open: true,
                        mode: 'apply',
                        title: 'Pega aquí el JSON que devolvió la IA',
                        text: '',
                        hint: 'Se crearán las fichas en su categoría. El texto original queda guardado en cada ficha.',
                      })
                    }
                    className="rounded-lg border border-[#2b3140] bg-[#1f2430] px-3 py-2 text-xs sm:text-sm text-[#ece5d3] min-h-[40px]"
                  >
                    Pegar respuesta IA
                  </button>
                </div>
                <p className="text-xs text-[#9c978b] break-words">
                  Plantilla de la pestaña: {activeCampCat.f.join(' · ')}
                </p>
                {campMsg && <p className="text-xs sm:text-sm font-medium text-[#6fd1b0] break-words">{campMsg}</p>}
              </div>

              {/* Prompt / Apply JSON Panel */}
              {iaPanel.open && (
                <div className="rounded-xl border border-[#f2b84b]/50 bg-[#151821] p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[#ffd984]">{iaPanel.title}</span>
                    <button
                      type="button"
                      onClick={() => setIaPanel((p) => ({ ...p, open: false }))}
                      className="text-xs text-[#9c978b] hover:text-[#ece5d3]"
                    >
                      Cerrar
                    </button>
                  </div>
                  <textarea
                    rows={6}
                    value={iaPanel.text}
                    onChange={(e) => setIaPanel((p) => ({ ...p, text: e.target.value }))}
                    className="w-full rounded-lg border border-[#2b3140] bg-[#0c0e13] px-3 py-2 text-xs font-mono text-[#ece5d3]"
                  />
                  <div className="flex flex-wrap gap-2">
                    {iaPanel.mode === 'apply' && (
                      <button
                        type="button"
                        onClick={() => {
                          try {
                            const arr = cleanJsonArrayFromAI(iaPanel.text);
                            applyAiCampaignItems(arr, pendingStory);
                            setIaPanel((p) => ({ ...p, open: false }));
                            setCampRaw('');
                            setCampTitle('');
                          } catch {
                            showToast('JSON no válido. Pide a la IA solo JSON.');
                          }
                        }}
                        className="rounded-lg bg-[#f2b84b] px-4 py-2 text-xs sm:text-sm font-semibold text-[#231702]"
                      >
                        Aplicar a la app
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(iaPanel.text);
                        showToast('Copiado');
                      }}
                      className="rounded-lg border border-[#2b3140] bg-[#1f2430] px-3.5 py-2 text-xs sm:text-sm text-[#ece5d3]"
                    >
                      Copiar
                    </button>
                  </div>
                  <p className="text-xs text-[#9c978b]">{iaPanel.hint}</p>
                </div>
              )}

              {/* IA Configuration */}
              <details className="rounded-xl border border-[#2b3140] bg-[#151821] p-4">
                <summary className="cursor-pointer font-semibold text-sm text-[#ece5d3]">
                  ⚙️ Configuración IA (Groq / Gemini)
                </summary>
                <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <label className="block text-xs text-[#9c978b]">
                    Proveedor
                    <select
                      value={iaConfig.prov}
                      onChange={(e) => {
                        const nextProv = e.target.value === 'gemini' ? 'gemini' : 'groq';
                        updateIaConfig((prev) => ({ ...prev, prov: nextProv }));
                      }}
                      className="mt-1 w-full rounded-lg border border-[#2b3140] bg-[#0c0e13] px-3 py-2 text-sm text-[#ece5d3]"
                    >
                      <option value="groq">Groq</option>
                      <option value="gemini">Gemini</option>
                    </select>
                  </label>
                  <label className="block text-xs text-[#9c978b]">
                    API key (solo este navegador)
                    <input
                      type="password"
                      value={iaConfig.key}
                      onChange={(e) =>
                        updateIaConfig((prev) => ({ ...prev, key: e.target.value.trim() }))
                      }
                      placeholder="Pega tu API key"
                      className="mt-1 w-full rounded-lg border border-[#2b3140] bg-[#0c0e13] px-3 py-2 text-sm text-[#ece5d3]"
                    />
                  </label>
                  <label className="block text-xs text-[#9c978b]">
                    Modelo
                    <input
                      value={iaConfig.mods[iaConfig.prov] || DEFAULT_IA_MODELS[iaConfig.prov]}
                      onChange={(e) =>
                        updateIaConfig((prev) => ({
                          ...prev,
                          mods: { ...prev.mods, [prev.prov]: e.target.value },
                        }))
                      }
                      className="mt-1 w-full rounded-lg border border-[#2b3140] bg-[#0c0e13] px-3 py-2 text-sm text-[#ece5d3]"
                    />
                  </label>
                </div>
              </details>

              {/* Campaign Entries List (All editable template fields + Oculto para jugadores) */}
              <div className="space-y-3">
                {(campaignDb[campCat] || []).length === 0 ? (
                  <p className="text-sm text-[#9c978b]">Sin fichas aún en esta pestaña.</p>
                ) : (
                  (campaignDb[campCat] || []).map((entry) => {
                    const fields = [
                      ...activeCampCat.f,
                      ...EXTRA_FIELDS.filter((x) => entry.campos?.[x] !== undefined),
                    ];
                    const idStr = String(entry.id);
                    return (
                      <details
                        key={idStr}
                        className="rounded-xl border border-[#2b3140] bg-[#151821] p-4"
                      >
                        <summary className="cursor-pointer font-semibold text-sm sm:text-base text-[#ffd984] flex flex-wrap items-center justify-between gap-2 min-w-0">
                          <span className="break-words min-w-0">{entry.nombre || 'Sin título'}</span>
                          {entry.oculto && (
                            <span className="inline-flex items-center gap-1 text-xs font-normal text-[#9c978b] shrink-0">
                              <Lock className="w-3.5 h-3.5" />
                              <span>Oculto para jugadores</span>
                            </span>
                          )}
                        </summary>
                        <div className="mt-3 space-y-3 pt-3 border-t border-[#2b3140]">
                          <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
                            <label className="flex-1 text-xs text-[#9c978b]">
                              Nombre
                              <input
                                value={entry.nombre}
                                onChange={(e) =>
                                  persistCampaign({
                                    ...campaignDb,
                                    [campCat]: (campaignDb[campCat] || []).map((x) =>
                                      String(x.id) === idStr ? { ...x, nombre: e.target.value } : x
                                    ),
                                  })
                                }
                                className="mt-1 w-full rounded-lg border border-[#2b3140] bg-[#0c0e13] px-3 py-1.5 text-sm text-[#ece5d3]"
                              />
                            </label>
                            <label className="inline-flex items-center gap-2 text-xs sm:text-sm text-[#ece5d3] cursor-pointer pt-4">
                              <input
                                type="checkbox"
                                checked={Boolean(entry.oculto)}
                                onChange={(e) =>
                                  persistCampaign({
                                    ...campaignDb,
                                    [campCat]: (campaignDb[campCat] || []).map((x) =>
                                      String(x.id) === idStr
                                        ? { ...x, oculto: e.target.checked }
                                        : x
                                    ),
                                  })
                                }
                              />
                              <span>🔒 Oculto para jugadores</span>
                            </label>
                          </div>

                          {fields.map((field) => (
                            <label key={field} className="block text-xs text-[#9c978b]">
                              {field}
                              <textarea
                                rows={3}
                                value={entry.campos?.[field] || ''}
                                onChange={(e) =>
                                  persistCampaign({
                                    ...campaignDb,
                                    [campCat]: (campaignDb[campCat] || []).map((x) =>
                                      String(x.id) === idStr
                                        ? {
                                            ...x,
                                            campos: { ...(x.campos || {}), [field]: e.target.value },
                                          }
                                        : x
                                    ),
                                  })
                                }
                                className="mt-1 w-full rounded-lg border border-[#2b3140] bg-[#0c0e13] px-3 py-2 text-sm text-[#ece5d3]"
                              />
                            </label>
                          ))}

                          <div className="flex justify-end">
                            {confirmDeleteCampId === idStr ? (
                              <button
                                type="button"
                                onClick={() => {
                                  persistCampaign({
                                    ...campaignDb,
                                    [campCat]: (campaignDb[campCat] || []).filter(
                                      (x) => String(x.id) !== idStr
                                    ),
                                  });
                                  setConfirmDeleteCampId(null);
                                }}
                                className="rounded-lg bg-[#8b1a1a] px-3 py-1.5 text-xs font-semibold text-white"
                              >
                                Confirmar borrado
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteCampId(idStr)}
                                className="rounded-lg border border-[#8b1a1a]/60 px-3 py-1.5 text-xs text-[#f08a8a]"
                              >
                                Borrar ficha
                              </button>
                            )}
                          </div>
                        </div>
                      </details>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* MODALS */}
      {modalKind !== '' && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-start justify-center p-3 sm:p-6 overflow-y-auto"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalKind('');
          }}
        >
          <div className="w-full max-w-2xl rounded-2xl border border-[#2b3140] bg-[#151821] shadow-2xl overflow-hidden my-auto">
            <div className="flex items-center justify-between gap-3 border-b border-[#2b3140] bg-[#1f2430] px-4 py-3">
              <h3 className="font-display text-lg font-semibold text-[#ffd984] flex items-center gap-2">
                {modalKind === 'boss' && (
                  <>
                    <Skull className="w-5 h-5" />
                    <span>Jefazos del Nivel {genNivel}</span>
                  </>
                )}
                {modalKind === 'groups' && (
                  <>
                    <Layers className="w-5 h-5" />
                    <span>Grupos narrativos ({filteredGroups.length})</span>
                  </>
                )}
                {modalKind === 'best' && (
                  <>
                    <BookOpen className="w-5 h-5" />
                    <span>Bestiario completo ({filteredBestiaryModal.length})</span>
                  </>
                )}
                {modalKind === 'doc' && (
                  <>
                    <FileText className="w-5 h-5" />
                    <span>Documento de la sesión</span>
                  </>
                )}
                {modalKind === 'campdoc' && (
                  <>
                    <FileText className="w-5 h-5" />
                    <span>Documento de Campaña</span>
                  </>
                )}
                {modalKind === 'reports' && (
                  <>
                    <Users className="w-5 h-5" />
                    <span>Reportes de jugadores ({Object.keys(reports).length})</span>
                  </>
                )}
              </h3>
              <button
                type="button"
                onClick={() => setModalKind('')}
                className="rounded-lg p-1.5 text-[#9c978b] hover:text-[#ece5d3] hover:bg-[#2b3140]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 sm:p-4 max-h-[75vh] overflow-y-auto overflow-x-auto space-y-3">
              {modalKind === 'boss' &&
                (bossesForLevel.length === 0 ? (
                  <p className="text-sm text-[#9c978b] text-center py-6">
                    Sin jefazos registrados para el nivel {genNivel}.
                  </p>
                ) : (
                  bossesForLevel.map((b) => (
                    <div
                      key={b.name}
                      className="rounded-xl border border-[#8e44ad]/40 bg-[#0c0e13] p-3.5 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <div className="font-semibold text-[#e4c3ff]">{b.name}</div>
                          <div className="text-xs text-[#9c978b]">
                            {b.tipo_str} · CA {b.ca} · {b.pg} PG
                          </div>
                        </div>
                        <span className="text-xs font-semibold text-[#d4a0ff] tabular-nums">
                          CR {crLabel(b.cr)}
                        </span>
                      </div>
                      {b.descripcionBoss && (
                        <p className="text-xs sm:text-sm italic text-[#cfc8b6]">
                          &ldquo;{b.descripcionBoss}&rdquo;
                        </p>
                      )}
                      {b.porQueEsReto && (
                        <p className="text-xs text-[#9c978b]">
                          <b className="text-[#e4c3ff]">Reto: </b>
                          {b.porQueEsReto}
                        </p>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setGenPreview(generarEncuentroJefazo(b, genNivel, genNumPJ));
                          setGenError('');
                          setModalKind('');
                        }}
                        className="rounded-lg bg-[#f2b84b] px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-[#231702] min-h-[38px]"
                      >
                        Elegir jefazo
                      </button>
                    </div>
                  ))
                ))}

              {modalKind === 'groups' && (
                <>
                  <input
                    value={grpSearch}
                    onChange={(e) => setGrpSearch(e.target.value)}
                    placeholder="Buscar por criatura o nombre del grupo..."
                    className="w-full rounded-lg border border-[#2b3140] bg-[#0c0e13] px-3 py-2 text-sm text-[#ece5d3]"
                  />
                  {filteredGroups.slice(0, 80).map((g) => (
                    <div
                      key={g.id}
                      className="rounded-xl border border-[#2b3140] bg-[#0c0e13] p-3 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <b className="text-[#ffd984] text-sm">{g.nombre}</b>
                        <span className="text-xs text-[#9c978b] tabular-nums">
                          CR {g.minCR}–{g.maxCR}
                        </span>
                      </div>
                      <p className="text-xs text-[#cfc8b6]">
                        {g.roles
                          .map((r) => `${r.count[0] === r.count[1] ? r.count[0] : `${r.count[0]}-${r.count[1]}`}× ${r.name}`)
                          .join(', ')}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setGenPreview(generarEncuentroDeGrupo(g, genNivel, genNumPJ));
                          setGenError('');
                          setModalKind('');
                        }}
                        className="rounded-lg bg-[#f2b84b] px-3 py-1.5 text-xs font-semibold text-[#231702] min-h-[36px]"
                      >
                        Generar este grupo
                      </button>
                    </div>
                  ))}
                </>
              )}

              {modalKind === 'best' && (
                <>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      value={besSearch}
                      onChange={(e) => setBesSearch(e.target.value)}
                      placeholder="Buscar monstruo por nombre..."
                      className="flex-1 min-w-0 rounded-lg border border-[#2b3140] bg-[#0c0e13] px-3 py-2 text-sm text-[#ece5d3]"
                    />
                    <select
                      value={besCrFilter}
                      onChange={(e) => setBesCrFilter(e.target.value)}
                      className="rounded-lg border border-[#2b3140] bg-[#0c0e13] px-2.5 py-2 text-sm text-[#ece5d3]"
                    >
                      <option value="all">Todo CR</option>
                      {crChoices.map((cr) => (
                        <option key={cr} value={String(cr)}>
                          CR {crLabel(cr)}
                        </option>
                      ))}
                    </select>
                  </div>
                  {filteredBestiaryModal.slice(0, 80).map((b) => {
                    const mem = findMemorizedMonster(b.name);
                    const displayPg = mem ? mem.pg : `CR ${crLabel(b.cr)}`;
                    return (
                    <div
                      key={b.name}
                      className="rounded-xl border border-[#2b3140] bg-[#0c0e13] p-3 space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <b className="text-[#ece5d3]">{b.name}</b>
                          <div className="text-xs text-[#9c978b]">
                            {b.tipo_str} · {displayPg || `CR ${crLabel(b.cr)}`} · CA {b.ca} · {b.pg} PG
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            addMonsterToLatestEncounter({
                              n: b.name,
                              pg: displayPg,
                              h: b.pg,
                              a: b.ca,
                            });
                            setModalKind('');
                          }}
                          className="rounded-lg bg-[#f2b84b] px-3 py-1.5 text-xs font-semibold text-[#231702] min-h-[36px]"
                        >
                          + Añadir al encuentro
                        </button>
                      </div>
                      <MonsterStatDropdown monster={b} buttonLabel="Ver stats y acciones" />
                    </div>
                    );
                  })}
                </>
              )}

              {/* Documento completo de la sesión */}
              {modalKind === 'doc' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const html = renderDocHtmlFile(session.s.title || 'Sesión', sessionDocBlocks);
                        const slug =
                          (session.s.title || 'sesion')
                            .toLowerCase()
                            .replace(/[^a-z0-9]+/g, '-')
                            .replace(/^-|-$/g, '') || 'sesion';
                        triggerDownload(`${slug}.html`, html, 'text/html');
                      }}
                      className="rounded-lg bg-[#f2b84b] px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#231702]"
                    >
                      Guardar para imprimir (.html)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const slug =
                          (session.s.title || 'sesion')
                            .toLowerCase()
                            .replace(/[^a-z0-9]+/g, '-')
                            .replace(/^-|-$/g, '') || 'sesion';
                        triggerDownload(`${slug}.md`, renderDocMd(sessionDocBlocks), 'text/markdown');
                      }}
                      className="rounded-lg border border-[#2b3140] bg-[#1f2430] px-3.5 py-2 text-xs sm:text-sm text-[#ece5d3]"
                    >
                      Guardar .md
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(renderDocMd(sessionDocBlocks));
                        showToast('Documento copiado');
                      }}
                      className="rounded-lg border border-[#2b3140] bg-[#1f2430] px-3.5 py-2 text-xs sm:text-sm text-[#ece5d3]"
                    >
                      Copiar Markdown
                    </button>
                  </div>
                  <pre className="whitespace-pre-wrap break-words overflow-x-auto max-w-full rounded-xl border border-[#2b3140] bg-[#0c0e13] p-3 sm:p-4 text-xs sm:text-sm text-[#ece5d3] font-sans leading-relaxed">
                    {renderDocMd(sessionDocBlocks)}
                  </pre>
                </div>
              )}

              {/* Documento completo de campaña */}
              {modalKind === 'campdoc' && (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setCampDocMode('ficha')}
                      className={`rounded-lg px-3 py-1.5 text-xs sm:text-sm font-semibold ${
                        campDocMode === 'ficha'
                          ? 'bg-[#f2b84b] text-[#231702]'
                          : 'border border-[#2b3140] bg-[#0c0e13] text-[#9c978b]'
                      }`}
                    >
                      Por ficha
                    </button>
                    <button
                      type="button"
                      onClick={() => setCampDocMode('apartado')}
                      className={`rounded-lg px-3 py-1.5 text-xs sm:text-sm font-semibold ${
                        campDocMode === 'apartado'
                          ? 'bg-[#f2b84b] text-[#231702]'
                          : 'border border-[#2b3140] bg-[#0c0e13] text-[#9c978b]'
                      }`}
                    >
                      Por apartado
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(renderDocMd(campaignDocBlocks));
                        showToast('Copiado');
                      }}
                      className="ml-auto rounded-lg bg-[#f2b84b] px-3 py-1.5 text-xs font-semibold text-[#231702]"
                    >
                      Copiar
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        triggerDownload(
                          'cuaderno-campana.md',
                          renderDocMd(campaignDocBlocks),
                          'text/markdown'
                        )
                      }
                      className="rounded-lg border border-[#2b3140] bg-[#1f2430] px-3 py-1.5 text-xs text-[#ece5d3]"
                    >
                      .md
                    </button>
                  </div>
                  <pre className="whitespace-pre-wrap break-words overflow-x-auto max-w-full rounded-xl border border-[#2b3140] bg-[#0c0e13] p-3 sm:p-4 text-xs sm:text-sm text-[#ece5d3] font-sans leading-relaxed">
                    {renderDocMd(campaignDocBlocks)}
                  </pre>
                </div>
              )}

              {/* Reportes de jugadores */}
              {modalKind === 'reports' && (
                <div className="space-y-3">
                  <textarea
                    rows={3}
                    value={reportPaste}
                    onChange={(e) => setReportPaste(e.target.value)}
                    placeholder="Pega aquí el reporte JSON que te envía un jugador..."
                    className="w-full rounded-lg border border-[#2b3140] bg-[#0c0e13] px-3 py-2 text-xs font-mono text-[#ece5d3]"
                  />
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (reportPaste.trim() && importReportText(reportPaste)) {
                          setReportPaste('');
                        }
                      }}
                      className="rounded-lg bg-[#f2b84b] px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#231702]"
                    >
                      Importar reporte
                    </button>
                    <label className="inline-flex items-center rounded-lg border border-[#2b3140] bg-[#1f2430] px-3.5 py-2 text-xs sm:text-sm text-[#ece5d3] cursor-pointer">
                      <span>Cargar archivo(s) .json</span>
                      <input
                        type="file"
                        accept=".json"
                        multiple
                        className="hidden"
                        onChange={async (e) => {
                          const files = Array.from(e.target.files || []);
                          for (const f of files) {
                            importReportText(await f.text());
                          }
                          e.target.value = '';
                        }}
                      />
                    </label>
                  </div>
                  <div className="space-y-2 pt-2 border-t border-[#2b3140]">
                    {Object.values(reports).length === 0 ? (
                      <p className="text-xs text-[#9c978b]">Aún no hay reportes.</p>
                    ) : (
                      Object.values(reports).map((r, idx) => (
                        <details
                          key={idx}
                          className="rounded-xl border border-[#2b3140] bg-[#0c0e13] p-3 text-xs sm:text-sm space-y-1.5"
                        >
                          <summary className="cursor-pointer font-semibold text-[#ffd984]">
                            {r.jugador || '?'} — {r.pj || ''} · {r.oro ?? 0} po ({r.fecha || ''})
                          </summary>
                          <div className="pt-2 space-y-1 text-[#cfc8b6]">
                            <div>
                              <b>Clase / raza:</b> {r.clase || '—'}
                            </div>
                            <div className="whitespace-pre-wrap">
                              <b>Notas:</b> {r.notas || '—'}
                            </div>
                            <div>
                              <b>Inventario:</b> {(r.items || []).join(', ') || '—'}
                            </div>
                            <div>
                              <b>Seguimiento:</b>
                              {(r.seguimiento || []).length === 0 ? (
                                ' —'
                              ) : (
                                <ul className="list-disc pl-4 mt-1">
                                  {(r.seguimiento || []).map((s, si) => (
                                    <li key={si}>
                                      <b>{s.nombre}</b> ({s.cat}): {s.nota}
                                    </li>
                                  ))}
                                </ul>
                              )}
                            </div>
                          </div>
                        </details>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {toastMsg && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 rounded-full bg-[#f2b84b] px-4 py-2 text-sm font-semibold text-[#231702] shadow-lg">
          {toastMsg}
        </div>
      )}
    </div>
  );
}
