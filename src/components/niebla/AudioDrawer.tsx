import { useRef, useState } from 'react';
import {
  Check,
  Eye,
  Minus,
  Music,
  PanelRightClose,
  Pause,
  Play,
  Plus,
  Repeat,
  RotateCcw,
  Sparkles,
  Square,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { AudioCategory, DeviceMode } from '../../types';
import type { AudioMixerState } from '../../hooks/useAudioMixer';

interface AudioDrawerProps {
  open: boolean;
  deviceMode: DeviceMode;
  mixer: AudioMixerState;
  onOpenEffects?: () => void;
  onToast: (msg: string, ms?: number) => void;
  onHide: () => void;
  onClose: () => void;
}

const CAT_LABELS: Record<'all' | AudioCategory, string> = {
  all: 'Todos',
  music: 'Música',
  ambient: 'Ambiente',
  sfx: 'SFX',
};

interface PendingUploadItem {
  file: File;
  name: string;
}

export function AudioDrawer({
  open,
  deviceMode,
  mixer,
  onOpenEffects,
  onToast,
  onHide,
  onClose,
}: AudioDrawerProps) {
  const [filterCat, setFilterCat] = useState<'all' | AudioCategory>('all');
  const [uploadSfxLoop, setUploadSfxLoop] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [confirmDelId, setConfirmDelId] = useState<string | null>(null);
  const [pendingUpload, setPendingUpload] = useState<{
    items: PendingUploadItem[];
    cat: AudioCategory;
    loop: boolean;
  } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const sfxLoopRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  const shown = mixer.tracks.filter((t) => filterCat === 'all' || t.cat === filterCat);
  const playingSet = new Set(mixer.playingIds);
  const anchoredSet = new Set(mixer.anchoredPlayingIds);
  const hiddenBarSet = new Set(mixer.hiddenBarIds);
  const totalActiveCount = new Set([...mixer.playingIds, ...mixer.anchoredPlayingIds]).size;

  const stageUpload = (
    files: File[],
    forcedCat?: AudioCategory,
    forcedLoop?: boolean
  ) => {
    const valid = files.filter(
      (f) =>
        (f.type || '').startsWith('audio/') ||
        /\.(mp3|wav|ogg|m4a|aac|flac|opus|weba|webm)$/i.test(f.name || '')
    );
    if (!valid.length) {
      onToast('No se detectaron archivos de audio válidos (MP3, WAV, OGG, M4A…).', 3000);
      return;
    }
    const defaultCat: AudioCategory =
      forcedCat || (filterCat === 'all' ? 'music' : filterCat);
    const loopOpt =
      forcedLoop !== undefined
        ? forcedLoop
        : defaultCat === 'sfx'
          ? uploadSfxLoop
          : true;
    setPendingUpload({
      items: valid.map((file) => ({
        file,
        name: (file.name || 'Audio').replace(/\.[^.]+$/, '').slice(0, 75) || 'Audio',
      })),
      cat: defaultCat,
      loop: loopOpt,
    });
  };

  const confirmStageUpload = async () => {
    if (!pendingUpload || !pendingUpload.items.length) return;
    const snap = pendingUpload;
    setPendingUpload(null);
    const added = await mixer.uploadFiles(
      snap.items.map((x) => x.file),
      snap.cat,
      snap.loop,
      snap.items.map((x) => x.name)
    );
    if (added > 0) {
      onToast(
        added === 1
          ? `Audio «${snap.items[0].name.trim() || 'Audio'}» añadido a la barra izquierda.`
          : `${added} audios añadidos a la barra izquierda.`,
        2600
      );
    } else {
      onToast('No se pudieron guardar los archivos de audio.', 3000);
    }
  };

  return (
    <aside
      className={
        deviceMode === 'mobile'
          ? 'fixed inset-x-0 bottom-0 z-40 flex max-h-[84vh] flex-col rounded-t-3xl border-t border-[#2b3140] bg-[#151821] px-4 pt-3 pb-6 shadow-2xl'
          : 'absolute top-0 bottom-0 right-[78px] z-30 w-[340px] lg:w-[400px] max-w-[calc(100%-78px)] border-l border-[#2b3140] bg-[#151821] shadow-[-12px_0_32px_rgba(0,0,0,0.55)] flex flex-col overflow-hidden px-4 pt-3 pb-4'
      }
      aria-label="Reproductor y biblioteca de audios"
    >
      {deviceMode === 'mobile' && (
        <div className="mx-auto mb-2 h-1.5 w-10 rounded-full bg-[#3a4154] shrink-0" />
      )}

      {/* Header */}
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#2b3140] shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <Music className="w-5 h-5 text-[#f2b84b] shrink-0" />
          <h2 className="font-display text-xl font-semibold text-[#ece5d3] truncate">
            Audios
          </h2>
          {totalActiveCount > 0 && (
            <span className="rounded-lg bg-[#f2b84b]/20 px-2 py-0.5 text-xs font-semibold text-[#ffd984] tabular-nums shrink-0">
              {totalActiveCount} sonando
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            disabled={mixer.busy}
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#f2b84b] px-2.5 py-2 text-xs font-semibold text-[#231702] hover:bg-[#ffca68] min-h-[40px] whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>{mixer.busy ? 'Subiendo…' : 'Subir'}</span>
          </button>
          <button
            type="button"
            onClick={onHide}
            title="Ocultar panel manteniendo Audios abierto"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#2b3140] bg-[#1f2430] px-2.5 text-xs font-medium text-[#ece5d3] hover:bg-[#2a3142] whitespace-nowrap"
            aria-label="Ocultar panel de audios"
          >
            <PanelRightClose className="w-4 h-4 text-[#f2b84b]" />
            <span>Ocultar</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            title="Cerrar Audios"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#2b3140] bg-[#1f2430] text-[#ece5d3] hover:bg-[#2a3142]"
            aria-label="Cerrar panel de audios"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* PC Audio / Effects quick switcher */}
      {deviceMode === 'pc' && onOpenEffects && (
        <div className="grid grid-cols-2 gap-1 rounded-xl border border-[#2b3140] bg-[#0c0e13] p-1 mb-2.5 shrink-0">
          <div className="flex min-h-[34px] items-center justify-center gap-1.5 rounded-lg bg-[#f2b84b] px-2 text-xs font-semibold text-[#231702]">
            <Music className="w-3.5 h-3.5" />
            <span>Música y SFX</span>
          </div>
          <button
            type="button"
            onClick={onOpenEffects}
            className="flex min-h-[34px] items-center justify-center gap-1.5 rounded-lg px-2 text-xs font-semibold text-[#9c978b] hover:text-[#ece5d3]"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Efectos visuales</span>
          </button>
        </div>
      )}

      {/* Master controls */}
      <div className="py-3 border-b border-[#2b3140] space-y-2.5 shrink-0">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => mixer.setMasterMuted(!mixer.masterMuted)}
            title={mixer.masterMuted ? 'Quitar silencio' : 'Silenciar todo'}
            aria-label={mixer.masterMuted ? 'Quitar silencio' : 'Silenciar todo'}
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition ${
              mixer.masterMuted
                ? 'border-[#ee5a4f] bg-[#8d2b2b] text-white'
                : 'border-[#2b3140] bg-[#1f2430] text-[#ece5d3] hover:bg-[#2a3142]'
            }`}
          >
            {mixer.masterMuted ? (
              <VolumeX className="w-4 h-4" />
            ) : (
              <Volume2 className="w-4 h-4 text-[#f2b84b]" />
            )}
          </button>

          <button
            type="button"
            onClick={() =>
              mixer.setMasterVolume(Math.max(0, Math.round((mixer.masterVolume - 0.1) * 100) / 100))
            }
            disabled={mixer.masterMuted || mixer.masterVolume <= 0}
            title="Bajar volumen"
            aria-label="Bajar volumen"
            className="flex h-10 w-8 shrink-0 items-center justify-center rounded-xl border border-[#2b3140] bg-[#1f2430] text-[#ece5d3] hover:bg-[#2a3142] disabled:opacity-40"
          >
            <Minus className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              if (mixer.masterMuted) mixer.setMasterMuted(false);
              mixer.setMasterVolume(Math.min(1, Math.round((mixer.masterVolume + 0.1) * 100) / 100));
            }}
            disabled={!mixer.masterMuted && mixer.masterVolume >= 1}
            title="Subir volumen"
            aria-label="Subir volumen"
            className="flex h-10 w-8 shrink-0 items-center justify-center rounded-xl border border-[#2b3140] bg-[#1f2430] text-[#ece5d3] hover:bg-[#2a3142] disabled:opacity-40"
          >
            <Plus className="w-4 h-4" />
          </button>

          <div className="flex-1 min-w-0">
            <div className="flex justify-between text-[11px] text-[#9c978b] mb-0.5">
              <span>Volumen general</span>
              <span className="font-mono text-[#ece5d3] tabular-nums">
                {mixer.masterMuted ? 'Silenciado' : `${Math.round(mixer.masterVolume * 100)}%`}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(mixer.masterVolume * 100)}
              onChange={(e) => mixer.setMasterVolume(Number(e.target.value) / 100)}
              className="w-full h-5"
            />
          </div>

          <button
            type="button"
            disabled={!mixer.playingIds.length}
            onClick={mixer.stopAll}
            title="Detener todas las pistas"
            className="inline-flex h-10 shrink-0 items-center gap-1 rounded-xl border border-[#2b3140] bg-[#1f2430] px-2.5 text-xs font-medium text-[#ffb3ad] hover:bg-[#3a1f22] disabled:opacity-40 whitespace-nowrap"
          >
            <Square className="w-3.5 h-3.5" />
            <span>Parar</span>
          </button>
        </div>

        {/* Category Filter Tabs */}
        <div className="grid grid-cols-4 gap-1 rounded-xl border border-[#2b3140] bg-[#0c0e13] p-1">
          {(['all', 'music', 'ambient', 'sfx'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilterCat(cat)}
              className={`min-h-[34px] rounded-lg text-xs font-semibold transition whitespace-nowrap ${
                filterCat === cat
                  ? 'bg-[#f2b84b] text-[#231702]'
                  : 'text-[#9c978b] hover:text-[#ece5d3]'
              }`}
            >
              {CAT_LABELS[cat]}
            </button>
          ))}
        </div>

        {/* Add looping SFX action + toggle */}
        <div className="flex items-center justify-between gap-2 pt-0.5">
          <button
            type="button"
            disabled={mixer.busy}
            onClick={() => sfxLoopRef.current?.click()}
            title="Subir efectos de sonido configurados en bucle continuo"
            className="inline-flex min-h-[36px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#f2b84b]/45 bg-[#1f2430] px-2.5 text-xs font-medium text-[#ffd984] hover:bg-[#2a3142] disabled:opacity-40 whitespace-nowrap"
          >
            <Repeat className="w-3.5 h-3.5 text-[#f2b84b] shrink-0" />
            <span>Añadir SFX en bucle</span>
          </button>

          {filterCat === 'sfx' && (
            <label className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[#2b3140] bg-[#0c0e13] px-2.5 text-[11px] text-[#ece5d3] cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={uploadSfxLoop}
                onChange={(e) => setUploadSfxLoop(e.target.checked)}
                className="h-3.5 w-3.5 accent-[#f2b84b]"
              />
              <span>Subir en bucle</span>
            </label>
          )}
        </div>
      </div>

      {/* Track List */}
      <div className="flex-1 overflow-y-auto py-3 space-y-2.5">
        {/* Pending Upload Name Confirmation */}
        {pendingUpload && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void confirmStageUpload();
            }}
            className="rounded-xl border border-[#f2b84b]/70 bg-[#1b202b] p-3 space-y-2.5 shadow-lg"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#ffd984]">
                Nombre en la barra izquierda
              </span>
              <button
                type="button"
                onClick={() => setPendingUpload(null)}
                className="text-xs text-[#9c978b] hover:text-[#ece5d3]"
              >
                Cancelar
              </button>
            </div>
            <div className="space-y-2">
              {pendingUpload.items.map((item, idx) => (
                <input
                  key={`${item.file.name}_${idx}`}
                  type="text"
                  autoFocus={idx === 0}
                  maxLength={75}
                  value={item.name}
                  placeholder="Ej: Taberna, Lluvia, Hoguera..."
                  onChange={(e) => {
                    const val = e.target.value;
                    setPendingUpload((prev) =>
                      prev
                        ? {
                            ...prev,
                            items: prev.items.map((it, i2) =>
                              i2 === idx ? { ...it, name: val } : it
                            ),
                          }
                        : null
                    );
                  }}
                  className="w-full rounded-xl border border-[#2b3140] bg-[#0c0e13] px-3 py-2 text-sm text-[#ece5d3] focus:border-[#f2b84b] focus:outline-none"
                />
              ))}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <select
                value={pendingUpload.cat}
                onChange={(e) =>
                  setPendingUpload((prev) =>
                    prev ? { ...prev, cat: e.target.value as AudioCategory } : null
                  )
                }
                aria-label="Categoría"
                className="rounded-lg border border-[#2b3140] bg-[#0c0e13] px-2.5 py-1.5 text-xs text-[#ece5d3]"
              >
                <option value="music">Música</option>
                <option value="ambient">Ambiente</option>
                <option value="sfx">SFX</option>
              </select>
              <label className="inline-flex items-center gap-1.5 text-xs text-[#ece5d3] cursor-pointer">
                <input
                  type="checkbox"
                  checked={pendingUpload.loop}
                  onChange={(e) =>
                    setPendingUpload((prev) =>
                      prev ? { ...prev, loop: e.target.checked } : null
                    )
                  }
                  className="h-4 w-4 accent-[#f2b84b]"
                />
                <span>En bucle</span>
              </label>
              <button
                type="submit"
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[#f2b84b] px-3.5 text-xs font-semibold text-[#231702] hover:bg-[#ffca68]"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Guardar</span>
              </button>
            </div>
          </form>
        )}

        {!shown.length ? (
          <div className="rounded-2xl border border-dashed border-[#2b3140] bg-[#0c0e13]/60 p-6 text-center space-y-3">
            <Music className="w-8 h-8 text-[#f2b84b] mx-auto" />
            <p className="text-sm text-[#ece5d3] font-medium">
              {mixer.tracks.length === 0
                ? 'Todavía no has subido audios'
                : `No hay pistas en ${CAT_LABELS[filterCat]}`}
            </p>
            <p className="text-xs text-[#9c978b] leading-relaxed">
              Sube archivos MP3, WAV, OGG o M4A, elige su nombre y aparecerán en la barra izquierda para activarlos o desactivarlos con un clic.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="min-h-[42px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#f2b84b] px-4 text-xs font-semibold text-[#231702] hover:bg-[#ffca68]"
              >
                <Plus className="w-4 h-4" />
                <span>Elegir archivos</span>
              </button>
              <button
                type="button"
                onClick={() => sfxLoopRef.current?.click()}
                className="min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#f2b84b]/50 bg-[#1f2430] px-3.5 text-xs font-semibold text-[#ffd984] hover:bg-[#2a3142]"
              >
                <Repeat className="w-3.5 h-3.5 text-[#f2b84b]" />
                <span>SFX en bucle</span>
              </button>
            </div>
          </div>
        ) : (
          shown.map((tr) => {
            const isPlaying = playingSet.has(tr.id);
            const isAnchoredActive = anchoredSet.has(tr.id);
            const isConfirmDel = confirmDelId === tr.id;
            return (
              <div
                key={tr.id}
                className={`rounded-xl border p-3 space-y-2.5 transition ${
                  isPlaying || isAnchoredActive
                    ? 'border-[#f2b84b] bg-[#1b202b]'
                    : 'border-[#2b3140] bg-[#0c0e13]/75'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => mixer.togglePlay(tr.id)}
                    aria-label={isPlaying ? `Pausar ${tr.name}` : `Reproducir ${tr.name}`}
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border font-semibold transition ${
                      isPlaying
                        ? 'border-[#f2b84b] bg-[#f2b84b] text-[#231702]'
                        : 'border-[#2b3140] bg-[#1f2430] text-[#ece5d3] hover:bg-[#2a3142]'
                    }`}
                  >
                    {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                  </button>

                  <div className="flex-1 min-w-0">
                    {editingId === tr.id ? (
                      <input
                        type="text"
                        autoFocus
                        maxLength={75}
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        onBlur={() => {
                          mixer.renameTrack(tr.id, editName);
                          setEditingId(null);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            mixer.renameTrack(tr.id, editName);
                            setEditingId(null);
                          } else if (e.key === 'Escape') {
                            setEditingId(null);
                          }
                        }}
                        className="w-full rounded-lg border border-[#f2b84b] bg-[#151821] px-2 py-1 text-sm text-[#ece5d3]"
                      />
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(tr.id);
                          setEditName(tr.name);
                        }}
                        title="Toca para cambiar el nombre"
                        className="w-full text-left truncate text-sm font-medium text-[#ece5d3] hover:text-[#ffd984]"
                      >
                        {tr.name}
                      </button>
                    )}

                    <div className="mt-1 flex items-center gap-1.5">
                      <select
                        value={tr.cat}
                        onChange={(e) =>
                          mixer.setTrackCategory(tr.id, e.target.value as AudioCategory)
                        }
                        aria-label="Categoría del audio"
                        className="rounded-lg border border-[#2b3140] bg-[#151821] px-2 py-0.5 text-[11px] text-[#9c978b]"
                      >
                        <option value="music">Música</option>
                        <option value="ambient">Ambiente</option>
                        <option value="sfx">SFX</option>
                      </select>
                      {tr.loop && (
                        <span className="text-[11px] text-[#f2b84b]">En bucle</span>
                      )}
                      {isAnchoredActive && (
                        <span className="rounded bg-[#f2b84b]/20 px-1.5 py-0.5 text-[10px] font-semibold text-[#ffd984]">
                          En efecto
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Volume & Action buttons row */}
                <div className="flex items-center gap-2">
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round((tr.volume ?? 0.85) * 100)}
                    onChange={(e) => mixer.setTrackVolume(tr.id, Number(e.target.value) / 100)}
                    aria-label={`Volumen de ${tr.name}`}
                    className="flex-1 h-6"
                  />
                  <span className="w-9 text-right font-mono text-[11px] text-[#9c978b] tabular-nums shrink-0">
                    {Math.round((tr.volume ?? 0.85) * 100)}%
                  </span>

                  {hiddenBarSet.has(tr.id) && (
                    <button
                      type="button"
                      onClick={() => mixer.showInBar(tr.id)}
                      title="Mostrar este audio en la barra izquierda"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#2b3140] bg-[#1f2430] text-[#ece5d3] hover:bg-[#2a3142]"
                    >
                      <Eye className="w-3.5 h-3.5 text-[#f2b84b]" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => mixer.restartTrack(tr.id)}
                    title="Reproducir desde el principio"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#2b3140] bg-[#1f2430] text-[#ece5d3] hover:bg-[#2a3142]"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => mixer.toggleLoop(tr.id)}
                    title={tr.loop ? 'Bucle activado' : 'Reproducir una vez'}
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition ${
                      tr.loop
                        ? 'border-[#f2b84b] bg-[#f2b84b]/20 text-[#ffd984]'
                        : 'border-[#2b3140] bg-[#1f2430] text-[#9c978b]'
                    }`}
                  >
                    <Repeat className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (!isConfirmDel) {
                        setConfirmDelId(tr.id);
                        setTimeout(
                          () => setConfirmDelId((cur) => (cur === tr.id ? null : cur)),
                          3000
                        );
                        return;
                      }
                      setConfirmDelId(null);
                      mixer.deleteTrack(tr.id);
                    }}
                    title={isConfirmDel ? 'Pulsa otra vez para borrar' : 'Eliminar audio'}
                    className={`flex h-9 px-2 shrink-0 items-center justify-center rounded-lg border text-xs font-semibold transition ${
                      isConfirmDel
                        ? 'border-[#ee5a4f] bg-[#8d2b2b] text-white'
                        : 'border-[#2b3140] bg-[#1f2430] text-[#ffb3ad] hover:bg-[#2a3142]'
                    }`}
                  >
                    {isConfirmDel ? '¿Borrar?' : <Trash2 className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="border-t border-[#2b3140] pt-2.5 text-xs text-[#9c978b] shrink-0">
        Los audios guardados aquí también se incluyen al exportar copias <span className="font-mono text-[#ece5d3]">.niebla</span> entre PC y móvil.
      </div>

      <input
        ref={fileRef}
        type="file"
        multiple
        accept="audio/*,.mp3,.wav,.ogg,.m4a,.aac,.flac,.opus,.webm"
        className="hidden"
        onChange={(e) => {
          const fl = e.target.files ? Array.from(e.target.files) : [];
          e.target.value = '';
          if (fl.length) stageUpload(fl);
        }}
      />
      <input
        ref={sfxLoopRef}
        type="file"
        multiple
        accept="audio/*,.mp3,.wav,.ogg,.m4a,.aac,.flac,.opus,.webm"
        className="hidden"
        onChange={(e) => {
          const fl = e.target.files ? Array.from(e.target.files) : [];
          e.target.value = '';
          if (fl.length) stageUpload(fl, 'sfx', true);
        }}
      />
    </aside>
  );
}
