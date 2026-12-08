import { PanelRightClose, X } from 'lucide-react';
import type { DeviceMode, GridConfig } from '../../types';

interface GridPopoverProps {
  open: boolean;
  deviceMode: DeviceMode;
  leftOffset?: number;
  grid: GridConfig;
  maxDim: number;
  onChange: (next: GridConfig) => void;
  onHide: () => void;
  onClose: () => void;
}

const SWATCHES = [
  { color: '#ffffff', label: 'Blanco' },
  { color: '#000000', label: 'Negro' },
  { color: '#ffd400', label: 'Amarillo' },
  { color: '#ff3b30', label: 'Rojo' },
  { color: '#00e5ff', label: 'Cian' },
];

export function GridPopover({
  open,
  deviceMode,
  grid,
  maxDim,
  onChange,
  onHide,
  onClose,
}: GridPopoverProps) {
  if (!open) return null;

  const maxSize = Math.max(60, Math.round(maxDim / 4));

  const update = (patch: Partial<GridConfig>) => {
    const nextSize = patch.size ?? grid.size;
    onChange({
      ...grid,
      ...patch,
      ox: Math.min(patch.ox ?? grid.ox, nextSize),
      oy: Math.min(patch.oy ?? grid.oy, nextSize),
    });
  };

  return (
    <aside
      className={
        deviceMode === 'mobile'
          ? 'fixed inset-x-0 bottom-0 z-40 rounded-t-3xl border-t border-[#2b3140] bg-[#151821] p-5 pb-8 shadow-2xl max-h-[82vh] overflow-y-auto'
          : 'absolute top-0 bottom-0 right-[78px] z-30 w-[340px] lg:w-[380px] max-w-[calc(100%-78px)] border-l border-[#2b3140] bg-[#151821] shadow-[-12px_0_32px_rgba(0,0,0,0.55)] flex flex-col overflow-y-auto px-4 pt-3 pb-4'
      }
      role="dialog"
      aria-label="Cuadrícula"
    >
      {deviceMode === 'mobile' && (
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-[#3a4154]" />
      )}

      <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#2b3140]">
        <h3 className="font-semibold text-base text-[#ece5d3]">▦ Cuadrícula</h3>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onHide}
            title="Ocultar menú manteniendo la cuadrícula activa"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#2b3140] bg-[#1f2430] px-2.5 text-xs font-medium text-[#ece5d3] hover:bg-[#2a3142] whitespace-nowrap"
            aria-label="Ocultar cuadrícula"
          >
            <PanelRightClose className="w-4 h-4 text-[#f2b84b]" />
            <span>Ocultar</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            title="Cerrar menú de cuadrícula"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#2b3140] bg-[#1f2430] text-[#ece5d3] hover:bg-[#2a3142]"
            aria-label="Cerrar cuadrícula"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="mt-3 space-y-3 text-sm">
        <label className="flex items-center gap-3 cursor-pointer min-h-[40px] text-[#ece5d3]">
          <input
            type="checkbox"
            checked={grid.on}
            onChange={(e) => update({ on: e.target.checked })}
            className="h-5 w-5 accent-[#f2b84b]"
          />
          <span>Mostrar cuadrícula (también en la tele)</span>
        </label>

        <label className="block text-[#9c978b]">
          <div className="flex justify-between mb-1">
            <span>Tamaño de casilla</span>
            <span className="font-mono text-[#ece5d3] tabular-nums">{grid.size} px</span>
          </div>
          <input
            type="range"
            min={10}
            max={maxSize}
            value={grid.size}
            onChange={(e) => update({ size: Number(e.target.value) })}
            className="w-full h-7"
          />
        </label>

        <label className="block text-[#9c978b]">
          <div className="flex justify-between mb-1">
            <span>Desplazar horizontal</span>
            <span className="font-mono text-[#ece5d3] tabular-nums">{grid.ox} px</span>
          </div>
          <input
            type="range"
            min={0}
            max={grid.size}
            value={grid.ox}
            onChange={(e) => update({ ox: Number(e.target.value) })}
            className="w-full h-7"
          />
        </label>

        <label className="block text-[#9c978b]">
          <div className="flex justify-between mb-1">
            <span>Desplazar vertical</span>
            <span className="font-mono text-[#ece5d3] tabular-nums">{grid.oy} px</span>
          </div>
          <input
            type="range"
            min={0}
            max={grid.size}
            value={grid.oy}
            onChange={(e) => update({ oy: Number(e.target.value) })}
            className="w-full h-7"
          />
        </label>

        <div className="pt-1 border-t border-[#2b3140]">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#9c978b] mb-2">
            Aspecto de las líneas
          </p>
          <div className="flex items-center gap-2.5">
            {SWATCHES.map((sw) => (
              <button
                key={sw.color}
                type="button"
                onClick={() => update({ color: sw.color })}
                aria-label={sw.label}
                className={`h-9 w-9 rounded-full border-2 transition ${
                  grid.color.toLowerCase() === sw.color
                    ? 'border-[#f2b84b] scale-110'
                    : 'border-[#3a4154]'
                }`}
                style={{ backgroundColor: sw.color }}
              />
            ))}
            <input
              type="color"
              value={/^#[0-9a-f]{6}$/i.test(grid.color) ? grid.color : '#ffffff'}
              onChange={(e) => update({ color: e.target.value })}
              aria-label="Elegir otro color"
              className="h-9 w-12 cursor-pointer rounded-lg border border-[#2b3140] bg-transparent p-0"
            />
          </div>
        </div>

        <label className="block text-[#9c978b]">
          <div className="flex justify-between mb-1">
            <span>Grosor de línea</span>
            <span className="font-mono text-[#ece5d3] tabular-nums">{grid.lw} px</span>
          </div>
          <input
            type="range"
            min={0.5}
            max={10}
            step={0.5}
            value={grid.lw}
            onChange={(e) => update({ lw: Number(e.target.value) })}
            className="w-full h-7"
          />
        </label>

        <label className="block text-[#9c978b]">
          <div className="flex justify-between mb-1">
            <span>Opacidad</span>
            <span className="font-mono text-[#ece5d3] tabular-nums">
              {Math.round(grid.alpha * 100)}%
            </span>
          </div>
          <input
            type="range"
            min={10}
            max={100}
            step={1}
            value={Math.round(grid.alpha * 100)}
            onChange={(e) => update({ alpha: Number(e.target.value) / 100 })}
            className="w-full h-7"
          />
        </label>

        <label className="flex items-center gap-3 cursor-pointer min-h-[40px] text-[#ece5d3]">
          <input
            type="checkbox"
            checked={!!grid.halo}
            onChange={(e) => update({ halo: e.target.checked })}
            className="h-5 w-5 accent-[#f2b84b]"
          />
          <span>Contorno de contraste</span>
        </label>

        <label className="flex items-center gap-3 cursor-pointer min-h-[40px] text-[#ece5d3]">
          <input
            type="checkbox"
            checked={grid.snap}
            onChange={(e) => update({ snap: e.target.checked })}
            className="h-5 w-5 accent-[#f2b84b]"
          />
          <span>Centrar trampas e iconos en casillas</span>
        </label>
      </div>
    </aside>
  );
}
