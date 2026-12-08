import { useRef, useState } from 'react';
import { PanelRightClose, Plus, Trash2, X } from 'lucide-react';
import type { DeviceMode, IconRecord, TokenRecord } from '../../types';

interface IconsDrawerProps {
  open: boolean;
  deviceMode: DeviceMode;
  icons: IconRecord[];
  iconThumbs: Map<string, string>;
  selectedIconId: string | null;
  selectedToken: TokenRecord | null;
  selectedTokenTop: boolean;
  maxDim: number;
  onSelectIcon: (id: string | null) => void;
  onImportIcons: (files: File[]) => void;
  onDeleteIconFromLib: (id: string) => void;
  onUpdateToken: (tok: TokenRecord) => void;
  onDeleteToken: (id: string) => void;
  onDeselectToken: () => void;
  onHide: () => void;
  onClose: () => void;
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function IconsDrawer({
  open,
  deviceMode,
  icons,
  iconThumbs,
  selectedIconId,
  selectedToken,
  selectedTokenTop,
  maxDim,
  onSelectIcon,
  onImportIcons,
  onDeleteIconFromLib,
  onUpdateToken,
  onDeleteToken,
  onDeselectToken,
  onHide,
  onClose,
}: IconsDrawerProps) {
  const [activeCat, setActiveCat] = useState('todos');
  const [confirmDelTok, setConfirmDelTok] = useState(false);
  const [confirmDelLib, setConfirmDelLib] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  const sorted = [...icons].sort(
    (a, b) => a.cat.localeCompare(b.cat) || a.name.localeCompare(b.name)
  );
  const cats = ['todos', ...Array.from(new Set(sorted.map((r) => r.cat)))];
  const currentCat = cats.includes(activeCat) ? activeCat : 'todos';
  const shown = sorted.filter((r) => currentCat === 'todos' || r.cat === currentCat);

  const tokenMeta = selectedToken ? icons.find((i) => i.id === selectedToken.iconId) : null;
  const maxTokSize = Math.max(60, Math.round(maxDim / 4));

  return (
    <aside
      className={
        deviceMode === 'mobile'
          ? 'fixed inset-x-0 bottom-0 z-40 flex max-h-[82vh] flex-col rounded-t-3xl border-t border-[#2b3140] bg-[#151821] px-4 pt-3 pb-6 shadow-2xl'
          : 'absolute top-0 bottom-0 right-[78px] z-30 w-[340px] lg:w-[400px] max-w-[calc(100%-78px)] border-l border-[#2b3140] bg-[#151821] shadow-[-12px_0_32px_rgba(0,0,0,0.55)] flex flex-col overflow-hidden px-4 pt-3 pb-4'
      }
      aria-label="Biblioteca de iconos"
    >
      {deviceMode === 'mobile' && (
        <div className="mx-auto mb-2 h-1.5 w-10 rounded-full bg-[#3a4154] shrink-0" />
      )}

      <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#2b3140] shrink-0">
        <h2 className="font-display text-xl font-semibold text-[#ece5d3]">🏷 Iconos</h2>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              if (fileRef.current) {
                fileRef.current.value = '';
                fileRef.current.click();
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#f2b84b] px-2.5 py-2 text-xs font-semibold text-[#231702] hover:bg-[#ffca68] min-h-[40px] whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Cargar</span>
          </button>
          <button
            type="button"
            onClick={onHide}
            title="Ocultar panel manteniendo Iconos activo"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#2b3140] bg-[#1f2430] px-2.5 text-xs font-medium text-[#ece5d3] hover:bg-[#2a3142] whitespace-nowrap"
            aria-label="Ocultar panel de iconos"
          >
            <PanelRightClose className="w-4 h-4 text-[#f2b84b]" />
            <span>Ocultar</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            title="Salir de Iconos"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#2b3140] bg-[#1f2430] text-[#ece5d3] hover:bg-[#2a3142]"
            aria-label="Cerrar panel de iconos"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto py-3 space-y-3">
        {selectedToken && (
          <div className="rounded-xl border border-[#f2b84b]/40 bg-[#0c0e13]/75 p-3.5 space-y-2.5">
            <h4 className="font-display text-base font-semibold text-[#f2b84b]">
              Icono colocado: {tokenMeta ? tokenMeta.name : '(icono borrado)'}
            </h4>

            <label className="block text-xs text-[#9c978b]">
              Etiqueta (solo la ves tú)
              <input
                type="text"
                maxLength={40}
                value={selectedToken.label || ''}
                onChange={(e) => onUpdateToken({ ...selectedToken, label: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#2b3140] bg-[#151821] px-3 py-2 text-sm text-[#ece5d3]"
              />
            </label>

            <label className="block text-xs text-[#9c978b]">
              <div className="flex justify-between mb-1">
                <span>Tamaño</span>
                <span className="font-mono text-[#ece5d3] tabular-nums">
                  {Math.round(selectedToken.size)} px
                </span>
              </div>
              <input
                type="range"
                min={10}
                max={maxTokSize}
                value={selectedToken.size}
                onChange={(e) =>
                  onUpdateToken({ ...selectedToken, size: Number(e.target.value) })
                }
                className="w-full h-7"
              />
            </label>

            <label className="flex items-center gap-2.5 text-sm text-[#ece5d3] cursor-pointer min-h-[38px]">
              <input
                type="checkbox"
                checked={!!selectedToken.hidden}
                onChange={(e) => onUpdateToken({ ...selectedToken, hidden: e.target.checked })}
                className="h-5 w-5 accent-[#f2b84b]"
              />
              <span>Solo Máster (no se ve en la tele)</span>
            </label>

            <label className="flex items-center gap-2.5 text-sm text-[#ece5d3] cursor-pointer min-h-[38px]">
              <input
                type="checkbox"
                checked={selectedTokenTop}
                onChange={(e) => onUpdateToken({ ...selectedToken, top: e.target.checked })}
                className="h-5 w-5 accent-[#f2b84b]"
              />
              <span>📺 Visible siempre en la tele (sobre la niebla)</span>
            </label>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  if (!confirmDelTok) {
                    setConfirmDelTok(true);
                    setTimeout(() => setConfirmDelTok(false), 3000);
                    return;
                  }
                  setConfirmDelTok(false);
                  onDeleteToken(selectedToken.id);
                }}
                className={`min-h-[42px] rounded-xl border text-xs font-semibold ${
                  confirmDelTok
                    ? 'border-[#ee5a4f] bg-[#8d2b2b] text-white'
                    : 'border-[#2b3140] bg-[#1f2430] text-[#ffb3ad] hover:bg-[#2a3142]'
                }`}
              >
                {confirmDelTok ? 'Pulsa otra vez' : 'Borrar del mapa'}
              </button>
              <button
                type="button"
                onClick={onDeselectToken}
                className="min-h-[42px] rounded-xl border border-[#2b3140] bg-[#1f2430] text-xs font-semibold text-[#ece5d3] hover:bg-[#2a3142]"
              >
                Listo
              </button>
            </div>
          </div>
        )}

        {!sorted.length ? (
          <p className="rounded-xl border border-[#2b3140] bg-[#0c0e13]/60 p-4 text-center text-sm text-[#9c978b]">
            Todavía no hay iconos. Pulsa <strong>Cargar</strong> y elige tus archivos PNG, SVG o WebP.
          </p>
        ) : (
          <div className="grid grid-cols-4 gap-2">
            {shown.map((rec) => {
              const active = selectedIconId === rec.id;
              const thumb = iconThumbs.get(rec.id);
              return (
                <div key={rec.id} className="flex flex-col gap-1">
                  <button
                    type="button"
                    onClick={() => onSelectIcon(active ? null : rec.id)}
                    aria-label={rec.name}
                    className={`aspect-square w-full rounded-xl border-2 bg-[#2b303d] p-2 bg-contain bg-center bg-no-repeat bg-origin-content transition ${
                      active
                        ? 'border-[#f2b84b] ring-2 ring-[#f2b84b]'
                        : 'border-[#3a4154] hover:border-[#6a738c]'
                    }`}
                    style={thumb ? { backgroundImage: `url("${thumb}")` } : undefined}
                  />
                  <span className="truncate text-center text-[11px] text-[#ece5d3]">{rec.name}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Category filters & footer */}
      <div className="border-t border-[#2b3140] pt-2.5 space-y-2 shrink-0">
        {cats.length > 2 && (
          <div className="flex flex-wrap gap-1.5">
            {cats.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setActiveCat(c)}
                className={`rounded-full px-3 py-1 text-xs font-medium min-h-[34px] border ${
                  currentCat === c
                    ? 'border-[#f2b84b] bg-[#f2b84b] text-[#231702] font-semibold'
                    : 'border-[#2b3140] bg-[#1f2430] text-[#ece5d3]'
                }`}
              >
                {cap(c)}
              </button>
            ))}
          </div>
        )}

        {selectedIconId && (
          <button
            type="button"
            onClick={() => {
              if (!confirmDelLib) {
                setConfirmDelLib(true);
                setTimeout(() => setConfirmDelLib(false), 3000);
                return;
              }
              setConfirmDelLib(false);
              onDeleteIconFromLib(selectedIconId);
            }}
            className={`w-full min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-xl border text-xs font-semibold ${
              confirmDelLib
                ? 'border-[#ee5a4f] bg-[#8d2b2b] text-white'
                : 'border-[#2b3140] bg-[#1f2430] text-[#ffb3ad] hover:bg-[#2a3142]'
            }`}
          >
            <Trash2 className="w-4 h-4" />
            <span>
              {confirmDelLib ? 'Pulsa otra vez para quitarlo' : 'Quitar icono de la biblioteca'}
            </span>
          </button>
        )}

        <p className="text-xs text-[#9c978b]">
          Toca un icono y luego el mapa para colocarlo. Los que empiezan por pnj-, personaje- o pj- se ven siempre en la tele.
        </p>
      </div>

      <input
        ref={fileRef}
        type="file"
        multiple
        accept="image/*,.svg"
        tabIndex={-1}
        aria-hidden="true"
        className="fixed -left-[9999px] top-0 h-px w-px opacity-0 pointer-events-none"
        onChange={(e) => {
          const fl = e.target.files ? Array.from(e.target.files) : [];
          if (fl.length) onImportIcons(fl);
          e.target.value = '';
        }}
      />
    </aside>
  );
}
