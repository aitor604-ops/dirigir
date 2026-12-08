import { useCallback, useEffect, useRef, useState } from 'react';
import {
  X,
  Download,
  Upload,
  Share2,
  FolderDown,
  Trash2,
  FolderOpen,
  ArrowLeftRight,
  Film,
  Map as MapIcon,
  Sparkles,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import type {
  AnimatorProjectRecord,
  AudioRecord,
  CustomEffectDef,
  IconRecord,
  ImportSummary,
  LoopProjectRecord,
  MapRecord,
} from '../types';
import {
  buildNieblaBundle,
  dbAllAnimators,
  dbAllAudios,
  dbAllCustomFx,
  dbAllIcons,
  dbAllLoops,
  dbAllMaps,
  dbDelAnimator,
  dbDelLoop,
  dbDelMap,
  dbGetMap,
  formatBytes,
  importNieblaBundle,
} from '../utils/db';
import { createNieblaMapFromAnimator } from '../utils/animatorToNiebla';

interface TransferHubModalProps {
  open: boolean;
  onClose: () => void;
  onOpenMap: (mapId: string) => void;
  onOpenAnimator: (animatorId: string) => void;
  onOpenLoop: (loopId: string) => void;
  onDataChanged: () => void;
  beforeExportFlush?: () => Promise<void>;
  initialTab?: 'maps' | 'transfer';
}

interface ExportReadyState {
  file: File;
  url: string;
  sizeText: string;
  statusMsg: string;
}

export function TransferHubModal({
  open,
  onClose,
  onOpenMap,
  onOpenAnimator,
  onOpenLoop,
  onDataChanged,
  beforeExportFlush,
  initialTab = 'maps',
}: TransferHubModalProps) {
  const [tab, setTab] = useState<'maps' | 'transfer'>(initialTab);
  const [maps, setMaps] = useState<MapRecord[]>([]);
  const [icons, setIcons] = useState<IconRecord[]>([]);
  const [loops, setLoops] = useState<LoopProjectRecord[]>([]);
  const [animators, setAnimators] = useState<AnimatorProjectRecord[]>([]);
  const [customFx, setCustomFx] = useState<CustomEffectDef[]>([]);
  const [audios, setAudios] = useState<AudioRecord[]>([]);
  const [thumbUrls, setThumbUrls] = useState<Record<string, string>>({});
  const [animThumbUrls, setAnimThumbUrls] = useState<Record<string, string>>({});
  const [confirmDelId, setConfirmDelId] = useState<string | null>(null);
  const [confirmDelAnimId, setConfirmDelAnimId] = useState<string | null>(null);
  const [confirmDelLoopId, setConfirmDelLoopId] = useState<string | null>(null);

  // Transfer options
  const [incMaps, setIncMaps] = useState(true);
  const [incAnimators, setIncAnimators] = useState(true);
  const [incLoops, setIncLoops] = useState(true);
  const [incAudios, setIncAudios] = useState(true);
  const [busyMsg, setBusyMsg] = useState('');
  const [importResult, setImportResult] = useState<{ ok: boolean; text: string } | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [exportReady, setExportReady] = useState<ExportReadyState | null>(null);

  const importInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) setTab(initialTab);
  }, [open, initialTab]);

  const loadData = useCallback(async () => {
    try {
      const [m, ic, lp, an, fx, au] = await Promise.all([
        dbAllMaps(),
        dbAllIcons(),
        dbAllLoops(),
        dbAllAnimators(),
        dbAllCustomFx(),
        dbAllAudios(),
      ]);
      m.sort((a, b) => (b.updated || 0) - (a.updated || 0));
      lp.sort((a, b) => (b.updated || 0) - (a.updated || 0));
      an.sort((a, b) => (b.updated || 0) - (a.updated || 0));
      setMaps(m);
      setIcons(ic);
      setLoops(lp);
      setAnimators(an);
      setCustomFx(fx);
      setAudios(au);

      setThumbUrls((prev) => {
        Object.values(prev).forEach((u) => URL.revokeObjectURL(u));
        const next: Record<string, string> = {};
        const rep = new Set<string>();
        for (const r of m) {
          if (r.setId) {
            if (rep.has(r.setId)) continue;
            rep.add(r.setId);
          }
          next[r.id] = URL.createObjectURL(r.blob);
        }
        return next;
      });

      setAnimThumbUrls((prev) => {
        Object.values(prev).forEach((u) => URL.revokeObjectURL(u));
        const next: Record<string, string> = {};
        for (const a of an) {
          next[a.id] = URL.createObjectURL(a.imgBlob);
        }
        return next;
      });
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    if (!open) {
      setThumbUrls((prev) => {
        Object.values(prev).forEach((u) => URL.revokeObjectURL(u));
        return {};
      });
      setAnimThumbUrls((prev) => {
        Object.values(prev).forEach((u) => URL.revokeObjectURL(u));
        return {};
      });
      setExportReady((prev) => {
        if (prev) URL.revokeObjectURL(prev.url);
        return null;
      });
      setImportResult(null);
      setBusyMsg('');
      return;
    }
    loadData();
  }, [open, loadData]);

  if (!open) return null;

  // Group layered sets cleanly
  const repBySet: Record<string, MapRecord> = {};
  const countBySet: Record<string, number> = {};
  for (const r of maps) {
    if (r.setId) {
      countBySet[r.setId] = (countBySet[r.setId] || 0) + 1;
      if (!repBySet[r.setId] || (r.layer || 0) < (repBySet[r.setId].layer || 0)) {
        repBySet[r.setId] = r;
      }
    }
  }
  const visibleMaps = maps.filter((r) => !r.setId || repBySet[r.setId] === r);

  const openReadyDialog = (blob: Blob, base: string) => {
    const fileName = `${base}-${new Date().toISOString().slice(0, 10)}.niebla`;
    const file = new File([blob], fileName, { type: 'application/octet-stream' });
    const url = URL.createObjectURL(blob);
    const coarse = window.matchMedia('(pointer:coarse)').matches;
    setExportReady((prev) => {
      if (prev) URL.revokeObjectURL(prev.url);
      return {
        file,
        url,
        sizeText: formatBytes(blob.size),
        statusMsg: coarse
          ? 'Pulsa Descargar para guardarlo en Descargas, o usa Compartir para enviarlo por WhatsApp o Drive.'
          : 'Elige Guardar en una carpeta para ubicarlo donde prefieras, o usa Descargar.',
      };
    });
  };

  const handleExportOne = async (mapId: string) => {
    setBusyMsg('Preparando archivo .niebla…');
    try {
      if (beforeExportFlush) await beforeExportFlush();
      const rec = await dbGetMap(mapId);
      if (!rec) return;
      let recs = [rec];
      if (rec.setId) {
        const all = await dbAllMaps();
        recs = all
          .filter((r) => r.setId === rec.setId)
          .sort((a, b) => (a.layer || 0) - (b.layer || 0));
      }
      const neededIcons = new Set(recs.flatMap((r) => (r.tokens || []).map((t) => t.iconId)));
      const usedIcons = icons.filter((ic) => neededIcons.has(ic.id));
      const neededFxTypes = new Set(recs.flatMap((r) => (r.effects || []).map((e) => e.type)));
      const usedCustomFx = customFx.filter((d) => neededFxTypes.has(d.id));
      const slug =
        (rec.setName || rec.name || 'mapa')
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .replace(/[^a-z0-9]+/gi, '-')
          .replace(/^-|-$/g, '')
          .toLowerCase() || 'mapa';

      const bundle = buildNieblaBundle(recs, usedIcons, [], [], usedCustomFx);
      openReadyDialog(bundle, slug);
    } catch (err) {
      setImportResult({
        ok: false,
        text: 'No se pudo exportar: ' + (err instanceof Error ? err.message : String(err)),
      });
    } finally {
      setBusyMsg('');
    }
  };

  const handleExportAll = async () => {
    setBusyMsg('Empaquetando copia completa…');
    try {
      if (beforeExportFlush) await beforeExportFlush();
      const freshMaps = incMaps ? await dbAllMaps() : [];
      const freshIcons = incMaps ? await dbAllIcons() : [];
      const freshLoops = incLoops ? await dbAllLoops() : [];
      const freshAnimators = incAnimators ? await dbAllAnimators() : [];
      const freshCustomFx = incMaps || incAnimators ? await dbAllCustomFx() : [];
      const freshAudios = incAudios ? await dbAllAudios() : [];

      if (
        !freshMaps.length &&
        !freshIcons.length &&
        !freshLoops.length &&
        !freshAnimators.length &&
        !freshCustomFx.length &&
        !freshAudios.length
      ) {
        setImportResult({ ok: false, text: 'No hay datos guardados para exportar.' });
        return;
      }

      const bundle = buildNieblaBundle(
        freshMaps,
        freshIcons,
        freshLoops,
        freshAnimators,
        freshCustomFx,
        freshAudios
      );
      openReadyDialog(bundle, 'mesa-niebla-copia');
    } catch (err) {
      setImportResult({
        ok: false,
        text: 'No se pudo crear el paquete: ' + (err instanceof Error ? err.message : String(err)),
      });
    } finally {
      setBusyMsg('');
    }
  };

  const handleDeleteMap = async (rec: MapRecord) => {
    if (confirmDelId !== rec.id) {
      setConfirmDelId(rec.id);
      setTimeout(() => setConfirmDelId((cur) => (cur === rec.id ? null : cur)), 3200);
      return;
    }
    const ids = rec.setId ? maps.filter((r) => r.setId === rec.setId).map((r) => r.id) : [rec.id];
    for (const id of ids) {
      await dbDelMap(id);
    }
    setConfirmDelId(null);
    await loadData();
    onDataChanged();
  };

  const handleDeleteAnimator = async (id: string) => {
    if (confirmDelAnimId !== id) {
      setConfirmDelAnimId(id);
      setTimeout(() => setConfirmDelAnimId((cur) => (cur === id ? null : cur)), 3200);
      return;
    }
    await dbDelAnimator(id);
    setConfirmDelAnimId(null);
    await loadData();
    onDataChanged();
  };

  const handleDeleteLoop = async (id: string) => {
    if (confirmDelLoopId !== id) {
      setConfirmDelLoopId(id);
      setTimeout(() => setConfirmDelLoopId((cur) => (cur === id ? null : cur)), 3200);
      return;
    }
    await dbDelLoop(id);
    setConfirmDelLoopId(null);
    await loadData();
    onDataChanged();
  };

  const formatSummary = (s: ImportSummary): string => {
    const parts: string[] = [];
    if (s.newMaps) parts.push(`${s.newMaps} ${s.newMaps === 1 ? 'mapa nuevo' : 'mapas nuevos'}`);
    if (s.updatedMaps)
      parts.push(`${s.updatedMaps} ${s.updatedMaps === 1 ? 'mapa actualizado' : 'mapas actualizados'}`);
    if (s.newIcons)
      parts.push(`${s.newIcons} ${s.newIcons === 1 ? 'icono nuevo' : 'iconos nuevos'}`);
    if (s.newAnimators)
      parts.push(
        `${s.newAnimators} ${s.newAnimators === 1 ? 'proyecto animado nuevo' : 'proyectos animados nuevos'}`
      );
    if (s.updatedAnimators)
      parts.push(
        `${s.updatedAnimators} ${
          s.updatedAnimators === 1 ? 'proyecto animado actualizado' : 'proyectos animados actualizados'
        }`
      );
    if (s.newCustomFx)
      parts.push(
        `${s.newCustomFx} ${s.newCustomFx === 1 ? 'efecto propio nuevo' : 'efectos propios nuevos'}`
      );
    if (s.newAudios)
      parts.push(`${s.newAudios} ${s.newAudios === 1 ? 'audio nuevo' : 'audios nuevos'}`);
    if (s.newLoops)
      parts.push(`${s.newLoops} ${s.newLoops === 1 ? 'bucle nuevo' : 'bucles nuevos'}`);
    if (s.updatedLoops)
      parts.push(`${s.updatedLoops} ${s.updatedLoops === 1 ? 'bucle actualizado' : 'bucles actualizados'}`);
    if (s.skipped) parts.push(`${s.skipped} sin cambios (ya eran recientes)`);
    return parts.length ? 'Importación completada: ' + parts.join(', ') + '.' : 'No había elementos nuevos que importar.';
  };

  const handleImportFile = async (file?: File) => {
    if (!file) return;
    setBusyMsg('Leyendo e importando archivo .niebla…');
    setImportResult(null);
    try {
      const summary = await importNieblaBundle(file);
      await loadData();
      onDataChanged();
      setImportResult({ ok: true, text: formatSummary(summary) });
    } catch (err) {
      setImportResult({
        ok: false,
        text: err instanceof Error ? err.message : 'No se pudo leer el archivo.',
      });
    } finally {
      setBusyMsg('');
    }
  };

  const canPicker =
    typeof window !== 'undefined' &&
    'showSaveFilePicker' in window &&
    !window.matchMedia('(pointer:coarse)').matches;

  let canShare = false;
  if (exportReady && typeof navigator !== 'undefined' && 'canShare' in navigator) {
    try {
      canShare = navigator.canShare({ files: [exportReady.file] });
    } catch {
      canShare = false;
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#0c0e13]/95 backdrop-blur-md text-[#ece5d3]"
      role="dialog"
      aria-modal="true"
      aria-label="Mapas guardados e Importar / Exportar"
    >
      {/* Top Bar */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2b3140] bg-[#151821] px-4 py-3 sm:px-6 pt-safe">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f2b84b]/15 text-[#f2b84b]">
            <ArrowLeftRight className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display text-xl font-semibold text-[#ece5d3]">
              Mapas y Transferencia Móvil ⇄ PC
            </h2>
            <p className="text-xs sm:text-sm text-[#9c978b] tabular-nums">
              {visibleMaps.length} mapas · {animators.length} animados · {loops.length} bucles · {icons.length} iconos · {audios.length} audios
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-grid grid-cols-2 rounded-xl border border-[#2b3140] bg-[#0c0e13] p-1">
            <button
              type="button"
              onClick={() => setTab('maps')}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold min-h-[40px] whitespace-nowrap ${
                tab === 'maps' ? 'bg-[#f2b84b] text-[#231702]' : 'text-[#9c978b] hover:text-[#ece5d3]'
              }`}
            >
              <MapIcon className="w-4 h-4" />
              <span>Biblioteca</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('transfer')}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold min-h-[40px] whitespace-nowrap ${
                tab === 'transfer' ? 'bg-[#f2b84b] text-[#231702]' : 'text-[#9c978b] hover:text-[#ece5d3]'
              }`}
            >
              <ArrowLeftRight className="w-4 h-4" />
              <span>Móvil ⇄ PC</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#2b3140] bg-[#1f2430] text-[#ece5d3] hover:bg-[#2a3142]"
            aria-label="Cerrar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Body */}
      <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-6">
        <div className="mx-auto max-w-5xl space-y-6">
          {busyMsg && (
            <div className="rounded-xl border border-[#f2b84b]/40 bg-[#f2b84b]/10 px-4 py-3 text-sm font-medium text-[#ffd984]">
              {busyMsg}
            </div>
          )}

          {importResult && (
            <div
              className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm ${
                importResult.ok
                  ? 'border-[#3fb97a]/50 bg-[#3fb97a]/10 text-[#aef2cc]'
                  : 'border-[#ee5a4f]/50 bg-[#ee5a4f]/10 text-[#ffb3ad]'
              }`}
            >
              {importResult.ok ? (
                <CheckCircle2 className="w-5 h-5 shrink-0 text-[#3fb97a] mt-0.5" />
              ) : (
                <AlertCircle className="w-5 h-5 shrink-0 text-[#ee5a4f] mt-0.5" />
              )}
              <span>{importResult.text}</span>
            </div>
          )}

          {tab === 'transfer' ? (
            <div className="space-y-6">
              {/* Guide */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="rounded-xl border border-[#2b3140] bg-[#151821] p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#f2b84b]">
                    Paso 1 · Exportar
                  </p>
                  <p className="mt-1 text-sm text-[#ece5d3]">
                    Crea un archivo <strong className="font-mono">.niebla</strong> con tus mapas, niebla, trampas, iconos y proyectos de bucle.
                  </p>
                </div>
                <div className="rounded-xl border border-[#2b3140] bg-[#151821] p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#f2b84b]">
                    Paso 2 · Enviar
                  </p>
                  <p className="mt-1 text-sm text-[#ece5d3]">
                    Mándatelo por WhatsApp, Google Drive, correo o cable USB del móvil al ordenador (o al revés).
                  </p>
                </div>
                <div className="rounded-xl border border-[#2b3140] bg-[#151821] p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#f2b84b]">
                    Paso 3 · Importar
                  </p>
                  <p className="mt-1 text-sm text-[#ece5d3]">
                    Ábrelo aquí. Se conservan las versiones más recientes y los iconos nunca se duplican.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Export box */}
                <section className="rounded-2xl border border-[#2b3140] bg-[#151821] p-5 flex flex-col justify-between gap-4">
                  <div>
                    <h3 className="font-display text-xl font-semibold text-[#ece5d3]">
                      Exportar datos de este dispositivo
                    </h3>
                    <p className="mt-1 text-sm text-[#9c978b]">
                      Genera un único archivo portátil compatible entre PC y teléfono.
                    </p>

                    <div className="mt-4 space-y-2.5">
                      <label className="flex items-center gap-3 rounded-xl border border-[#2b3140] bg-[#0c0e13]/70 p-3 cursor-pointer min-h-[48px]">
                        <input
                          type="checkbox"
                          checked={incMaps}
                          onChange={(e) => setIncMaps(e.target.checked)}
                          className="h-5 w-5 accent-[#f2b84b]"
                        />
                        <div className="text-sm">
                          <div className="font-medium text-[#ece5d3]">
                            Mapas de Niebla e Iconos ({visibleMaps.length} mapas · {icons.length} iconos)
                          </div>
                          <div className="text-xs text-[#9c978b]">
                            Incluye niebla revelada, cuadrícula, trampas, tokens y capas
                          </div>
                        </div>
                      </label>

                      <label className="flex items-center gap-3 rounded-xl border border-[#2b3140] bg-[#0c0e13]/70 p-3 cursor-pointer min-h-[48px]">
                        <input
                          type="checkbox"
                          checked={incAnimators}
                          onChange={(e) => setIncAnimators(e.target.checked)}
                          className="h-5 w-5 accent-[#f2b84b]"
                        />
                        <div className="text-sm">
                          <div className="font-medium text-[#ece5d3]">
                            Animador de Mapas ({animators.length} proyectos · {customFx.length} efectos propios)
                          </div>
                          <div className="text-xs text-[#9c978b]">
                            Incluye zonas animadas, llamas, aguas y efectos JSON personalizados
                          </div>
                        </div>
                      </label>

                      <label className="flex items-center gap-3 rounded-xl border border-[#2b3140] bg-[#0c0e13]/70 p-3 cursor-pointer min-h-[48px]">
                        <input
                          type="checkbox"
                          checked={incLoops}
                          onChange={(e) => setIncLoops(e.target.checked)}
                          className="h-5 w-5 accent-[#f2b84b]"
                        />
                        <div className="text-sm">
                          <div className="font-medium text-[#ece5d3]">
                            Proyectos de Mapas en bucle ({loops.length} guardados)
                          </div>
                          <div className="text-xs text-[#9c978b]">
                            Secuencias de imágenes/vídeos para seguir editando en otro dispositivo
                          </div>
                        </div>
                      </label>

                      <label className="flex items-center gap-3 rounded-xl border border-[#2b3140] bg-[#0c0e13]/70 p-3 cursor-pointer min-h-[48px]">
                        <input
                          type="checkbox"
                          checked={incAudios}
                          onChange={(e) => setIncAudios(e.target.checked)}
                          className="h-5 w-5 accent-[#f2b84b]"
                        />
                        <div className="text-sm">
                          <div className="font-medium text-[#ece5d3]">
                            Biblioteca de audios ({audios.length} pistas)
                          </div>
                          <div className="text-xs text-[#9c978b]">
                            Música, ambiente y efectos de sonido subidos para tus partidas
                          </div>
                        </div>
                      </label>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleExportAll}
                    disabled={!incMaps && !incLoops && !incAnimators && !incAudios}
                    className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#f2b84b] px-4 py-3 text-base font-semibold text-[#231702] hover:bg-[#ffca68] disabled:opacity-50"
                  >
                    <Download className="w-5 h-5" />
                    <span>Exportar copia (.niebla)</span>
                  </button>
                </section>

                {/* Import box */}
                <section
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOver(true);
                  }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragOver(false);
                    const f = e.dataTransfer.files[0];
                    if (f) handleImportFile(f);
                  }}
                  className={`rounded-2xl border-2 border-dashed p-5 flex flex-col justify-between gap-4 transition ${
                    dragOver
                      ? 'border-[#f2b84b] bg-[#f2b84b]/10'
                      : 'border-[#2b3140] bg-[#151821]'
                  }`}
                >
                  <div>
                    <h3 className="font-display text-xl font-semibold text-[#ece5d3]">
                      Importar datos desde otro dispositivo
                    </h3>
                    <p className="mt-1 text-sm text-[#9c978b]">
                      Arrastra aquí tu archivo <span className="font-mono text-[#ece5d3]">.niebla</span> o selecciónalo desde tu galería / Descargas.
                    </p>
                  </div>

                  <div className="flex flex-col items-center justify-center rounded-xl border border-[#2b3140] bg-[#0c0e13]/60 py-8 px-4 text-center">
                    <Upload className="w-9 h-9 text-[#f2b84b] mb-2" />
                    <p className="text-sm text-[#cfc8b6]">
                      Compatible con archivos exportados desde la app original y desde esta versión unificada.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => importInputRef.current?.click()}
                    className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#f2b84b]/50 bg-[#1f2430] px-4 py-3 text-base font-semibold text-[#ffd984] hover:bg-[#2a3142]"
                  >
                    <Upload className="w-5 h-5" />
                    <span>Elegir archivo .niebla</span>
                  </button>
                </section>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Quick Export / Import strip */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#2b3140] bg-[#151821] p-4">
                <p className="text-sm text-[#9c978b] max-w-xl">
                  Exporta un mapa suelto o toda tu colección en un archivo <strong className="text-[#ece5d3] font-mono">.niebla</strong> para abrirlo en tu PC o móvil.
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleExportAll}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#f2b84b] px-4 py-2.5 text-sm font-semibold text-[#231702] hover:bg-[#ffca68] min-h-[44px]"
                  >
                    <Download className="w-4 h-4" />
                    <span>Exportar todo</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => importInputRef.current?.click()}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#2b3140] bg-[#1f2430] px-4 py-2.5 text-sm font-semibold text-[#ece5d3] hover:bg-[#2a3142] min-h-[44px]"
                  >
                    <Upload className="w-4 h-4 text-[#f2b84b]" />
                    <span>Importar .niebla</span>
                  </button>
                </div>
              </div>

              {/* Saved Maps Grid */}
              <div>
                <h3 className="font-display text-lg font-semibold text-[#ece5d3] mb-3">
                  Mapas de Niebla de Guerra ({visibleMaps.length})
                </h3>

                {!visibleMaps.length ? (
                  <div className="rounded-2xl border border-[#2b3140] bg-[#151821] py-12 px-4 text-center text-sm text-[#9c978b]">
                    Aún no hay mapas guardados. Abre una imagen, GIF o vídeo en Niebla de Guerra o importa un archivo <span className="font-mono">.niebla</span>.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {visibleMaps.map((rec) => {
                      const url = thumbUrls[rec.id];
                      const title = rec.setId
                        ? `${rec.setName || rec.name} · ${countBySet[rec.setId]} capas`
                        : rec.name;
                      const isAnim = rec.kind === 'video' || rec.kind === 'gif';
                      return (
                        <div
                          key={rec.id}
                          className="overflow-hidden rounded-2xl border border-[#2b3140] bg-[#151821] flex flex-col"
                        >
                          <button
                            type="button"
                            onClick={() => {
                              onOpenMap(rec.id);
                              onClose();
                            }}
                            className="relative aspect-[16/10] w-full bg-black overflow-hidden text-left group"
                          >
                            {rec.kind === 'video' && url ? (
                              <video
                                src={`${url}#t=0.3`}
                                muted
                                playsInline
                                preload="metadata"
                                className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                              />
                            ) : url ? (
                              <img
                                src={url}
                                alt={title}
                                className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                              />
                            ) : null}
                          </button>

                          <div className="p-3.5 flex flex-col gap-3 flex-1 justify-between">
                            <div>
                              <div className="truncate font-medium text-sm text-[#ece5d3]" title={title}>
                                {isAnim ? '🎞 ' : ''}
                                {title}
                              </div>
                              <div className="mt-0.5 text-xs text-[#9c978b] tabular-nums">
                                {rec.traps?.length || 0} trampas · {rec.tokens?.length || 0} iconos
                              </div>
                            </div>

                            <div className="grid grid-cols-3 gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  onOpenMap(rec.id);
                                  onClose();
                                }}
                                className="min-h-[42px] inline-flex items-center justify-center gap-1 rounded-lg bg-[#f2b84b] px-2 text-xs font-semibold text-[#231702] hover:bg-[#ffca68]"
                              >
                                <FolderOpen className="w-3.5 h-3.5" />
                                <span>Abrir</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleExportOne(rec.id)}
                                className="min-h-[42px] inline-flex items-center justify-center gap-1 rounded-lg border border-[#2b3140] bg-[#1f2430] px-2 text-xs font-medium text-[#ece5d3] hover:bg-[#2a3142]"
                              >
                                <Download className="w-3.5 h-3.5" />
                                <span>Exportar</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteMap(rec)}
                                className={`min-h-[42px] inline-flex items-center justify-center gap-1 rounded-lg border px-2 text-xs font-medium ${
                                  confirmDelId === rec.id
                                    ? 'border-[#ee5a4f] bg-[#8d2b2b] text-white'
                                    : 'border-[#2b3140] bg-[#1f2430] text-[#ffb3ad] hover:bg-[#2a3142]'
                                }`}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>{confirmDelId === rec.id ? '¿Seguro?' : 'Borrar'}</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Saved Animator Projects */}
              {animators.length > 0 && (
                <div>
                  <h3 className="font-display text-lg font-semibold text-[#ece5d3] mb-3">
                    Proyectos de Animador de Mapas ({animators.length})
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {animators.map((an) => {
                      const aUrl = animThumbUrls[an.id];
                      return (
                        <div
                          key={an.id}
                          className="overflow-hidden rounded-2xl border border-[#2b3140] bg-[#151821] flex flex-col"
                        >
                          <button
                            type="button"
                            onClick={() => {
                              onOpenAnimator(an.id);
                              onClose();
                            }}
                            className="relative aspect-[16/10] w-full bg-black overflow-hidden text-left group"
                          >
                            {aUrl ? (
                              <img
                                src={aUrl}
                                alt={an.name}
                                className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                              />
                            ) : (
                              <div className="h-full w-full flex items-center justify-center text-[#f2b84b]">
                                <Sparkles className="w-8 h-8" />
                              </div>
                            )}
                          </button>

                          <div className="p-3.5 flex flex-col gap-3 flex-1 justify-between">
                            <div>
                              <div className="truncate font-medium text-sm text-[#ece5d3]">
                                {an.name}
                              </div>
                              <div className="mt-0.5 text-xs text-[#9c978b] tabular-nums">
                                {an.layers.length} {an.layers.length === 1 ? 'zona animada' : 'zonas animadas'}
                              </div>
                            </div>

                            <div className="space-y-2">
                              <button
                                type="button"
                                onClick={async () => {
                                  const rec = await createNieblaMapFromAnimator({
                                    name: an.name,
                                    gspeed: an.gspeed,
                                    imgBlob: an.imgBlob,
                                    layers: an.layers,
                                    customDefs: an.efectos,
                                  });
                                  onDataChanged();
                                  onOpenMap(rec.id);
                                  onClose();
                                }}
                                className="w-full min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#3fb97a]/55 bg-[#3fb97a]/15 text-xs font-semibold text-[#aef2cc] hover:bg-[#3fb97a]/25"
                              >
                                <MapIcon className="w-3.5 h-3.5" />
                                <span>Abrir en Niebla (sin vídeo)</span>
                              </button>
                              <div className="grid grid-cols-2 gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    onOpenAnimator(an.id);
                                    onClose();
                                  }}
                                  className="min-h-[40px] rounded-lg bg-[#f2b84b] text-xs font-semibold text-[#231702] hover:bg-[#ffca68]"
                                >
                                  Editar en Animador
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteAnimator(an.id)}
                                  className={`min-h-[40px] rounded-lg border text-xs font-medium ${
                                    confirmDelAnimId === an.id
                                      ? 'border-[#ee5a4f] bg-[#8d2b2b] text-white'
                                      : 'border-[#2b3140] bg-[#1f2430] text-[#ffb3ad] hover:bg-[#2a3142]'
                                  }`}
                                >
                                  {confirmDelAnimId === an.id ? '¿Seguro?' : 'Borrar'}
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Saved Loop Projects */}
              {loops.length > 0 && (
                <div>
                  <h3 className="font-display text-lg font-semibold text-[#ece5d3] mb-3">
                    Proyectos de Mapas en bucle ({loops.length})
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {loops.map((lp) => (
                      <div
                        key={lp.id}
                        className="rounded-xl border border-[#2b3140] bg-[#151821] p-4 flex flex-col justify-between gap-3"
                      >
                        <div className="flex items-start gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#f2b84b]/15 text-[#f2b84b]">
                            <Film className="w-5 h-5" />
                          </div>
                          <div className="min-w-0">
                            <div className="truncate font-medium text-sm text-[#ece5d3]">
                              {lp.name}
                            </div>
                            <div className="text-xs text-[#9c978b] tabular-nums">
                              {lp.frames.length} {lp.frames.length === 1 ? 'escena' : 'escenas'} ·{' '}
                              {lp.settings.w}px
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              onOpenLoop(lp.id);
                              onClose();
                            }}
                            className="min-h-[42px] rounded-lg bg-[#f2b84b] text-xs font-semibold text-[#231702] hover:bg-[#ffca68]"
                          >
                            Abrir en Bucles
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteLoop(lp.id)}
                            className={`min-h-[42px] rounded-lg border text-xs font-medium ${
                              confirmDelLoopId === lp.id
                                ? 'border-[#ee5a4f] bg-[#8d2b2b] text-white'
                                : 'border-[#2b3140] bg-[#1f2430] text-[#ffb3ad] hover:bg-[#2a3142]'
                            }`}
                          >
                            {confirmDelLoopId === lp.id ? '¿Seguro?' : 'Borrar'}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Hidden import file input */}
      <input
        ref={importInputRef}
        type="file"
        accept=".niebla,application/octet-stream"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = '';
          if (f) handleImportFile(f);
        }}
      />

      {/* Export Ready Dialog */}
      {exportReady && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Archivo listo para enviar"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#2b3140] bg-[#151821] p-5 shadow-2xl space-y-4">
            <div>
              <h3 className="font-display text-2xl font-semibold text-[#ece5d3]">
                Archivo listo
              </h3>
              <p className="mt-1 text-sm text-[#9c978b] break-all font-mono">
                {exportReady.file.name} · {exportReady.sizeText}
              </p>
            </div>

            <div className="flex flex-col gap-2.5">
              {canPicker && (
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      const picker = (window as unknown as {
                        showSaveFilePicker: (opts: unknown) => Promise<{
                          name: string;
                          createWritable: () => Promise<{
                            write: (data: Blob) => Promise<void>;
                            close: () => Promise<void>;
                          }>;
                        }>;
                      }).showSaveFilePicker;
                      const h = await picker({
                        suggestedName: exportReady.file.name,
                        types: [
                          {
                            description: 'Archivo de Niebla de Guerra',
                            accept: { 'application/octet-stream': ['.niebla'] },
                          },
                        ],
                      });
                      const w = await h.createWritable();
                      await w.write(exportReady.file);
                      await w.close();
                      setExportReady((prev) =>
                        prev
                          ? { ...prev, statusMsg: `Guardado como «${h.name}» en tu carpeta.` }
                          : null
                      );
                    } catch (e) {
                      if (!(e instanceof Error && e.name === 'AbortError')) {
                        setExportReady((prev) =>
                          prev ? { ...prev, statusMsg: 'No se pudo guardar ahí. Prueba con Descargar.' } : null
                        );
                      }
                    }
                  }}
                  className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#f2b84b] px-4 font-semibold text-[#231702] hover:bg-[#ffca68]"
                >
                  <FolderDown className="w-5 h-5" />
                  <span>Guardar en una carpeta…</span>
                </button>
              )}

              {canShare && (
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await navigator.share({
                        files: [exportReady.file],
                        title: 'Mapas de Niebla de Guerra',
                      });
                      setExportReady((prev) =>
                        prev ? { ...prev, statusMsg: 'Archivo enviado correctamente.' } : null
                      );
                    } catch (e) {
                      if (!(e instanceof Error && e.name === 'AbortError')) {
                        setExportReady((prev) =>
                          prev ? { ...prev, statusMsg: 'No se pudo compartir. Prueba con Descargar.' } : null
                        );
                      }
                    }
                  }}
                  className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#f2b84b] px-4 font-semibold text-[#231702] hover:bg-[#ffca68]"
                >
                  <Share2 className="w-5 h-5" />
                  <span>Compartir / enviar (WhatsApp, Drive…)</span>
                </button>
              )}

              <a
                href={exportReady.url}
                download={exportReady.file.name}
                onClick={() => {
                  setTimeout(() => {
                    setExportReady((prev) =>
                      prev
                        ? {
                            ...prev,
                            statusMsg:
                              'Descarga iniciada. Búscalo en tu carpeta de Descargas.',
                          }
                        : null
                    );
                  }, 250);
                }}
                className={`min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl px-4 font-semibold no-underline ${
                  !canPicker && !canShare
                    ? 'bg-[#f2b84b] text-[#231702] hover:bg-[#ffca68]'
                    : 'border border-[#2b3140] bg-[#1f2430] text-[#ece5d3] hover:bg-[#2a3142]'
                }`}
              >
                <Download className="w-5 h-5" />
                <span>Descargar archivo .niebla</span>
              </a>
            </div>

            <p className="text-sm text-[#cfc8b6] leading-relaxed">{exportReady.statusMsg}</p>

            <button
              type="button"
              onClick={() => {
                URL.revokeObjectURL(exportReady.url);
                setExportReady(null);
              }}
              className="w-full min-h-[44px] rounded-xl border border-[#2b3140] bg-[#1f2430] font-medium text-[#ece5d3] hover:bg-[#2a3142]"
            >
              Cerrar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
