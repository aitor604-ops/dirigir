import { useEffect, useState } from 'react';
import {
  Monitor,
  Smartphone,
  ArrowLeftRight,
  BookOpen,
  Compass,
  Film,
  Sparkles,
  ChevronRight,
  Download,
} from 'lucide-react';
import type { ActiveApp, DeviceMode } from '../types';
import { dbAllAnimators, dbAllIcons, dbAllLoops, dbAllMaps } from '../utils/db';
import { ensureVolcanicDragonsPreset } from '../utils/presetMaps';
import { PWAInstallButton } from './PWAInstallButton';

interface LauncherScreenProps {
  onSelect: (mode: DeviceMode, app?: ActiveApp) => void;
  onOpenTransfer: () => void;
  refreshTick: number;
}

export function LauncherScreen({
  onSelect,
  onOpenTransfer,
  refreshTick,
}: LauncherScreenProps) {
  const [counts, setCounts] = useState({ maps: 0, icons: 0, loops: 0, anims: 0 });
  const [preferredApp, setPreferredApp] = useState<ActiveApp>('niebla');

  const isCoarseViewport =
    typeof window !== 'undefined' &&
    (window.innerWidth < 768 || window.matchMedia('(pointer: coarse)').matches);
  const showVercelZipButton =
    typeof window !== 'undefined' &&
    (window.location.hostname.endsWith('.run.app') ||
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1');

  useEffect(() => {
    let cancelled = false;
    ensureVolcanicDragonsPreset()
      .catch(() => {})
      .then(() => Promise.all([dbAllMaps(), dbAllIcons(), dbAllLoops(), dbAllAnimators()]))
      .then(([m, ic, lp, an]) => {
        if (cancelled) return;
        const setIds = new Set<string>();
        let mapCount = 0;
        for (const r of m) {
          if (r.setId) {
            if (!setIds.has(r.setId)) {
              setIds.add(r.setId);
              mapCount++;
            }
          } else {
            mapCount++;
          }
        }
        setCounts({ maps: mapCount, icons: ic.length, loops: lp.length, anims: an.length });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [refreshTick]);

  return (
    <div className="min-h-full w-full overflow-y-auto bg-[#0c0e13] text-[#ece5d3] px-4 py-6 sm:px-8 sm:py-10 flex flex-col justify-between">
      <div className="mx-auto w-full max-w-4xl my-auto">
        {/* Header */}
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-[#2b3140]">
          <div className="flex items-center gap-3.5">
            <img
              src="/icon.svg"
              alt="Logo Mesa Niebla"
              className="h-12 w-12 rounded-2xl border border-[#2b3140] shrink-0"
            />
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#ece5d3]">
                Niebla de Guerra, Animador &amp; Bucles
              </h1>
              <p className="text-sm text-[#9c978b] tabular-nums">
                {counts.maps} {counts.maps === 1 ? 'mapa' : 'mapas'} · {counts.anims}{' '}
                {counts.anims === 1 ? 'animado' : 'animados'} · {counts.loops}{' '}
                {counts.loops === 1 ? 'bucle' : 'bucles'} · {counts.icons}{' '}
                {counts.icons === 1 ? 'icono' : 'iconos'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onOpenTransfer}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#2b3140] bg-[#151821] px-3.5 py-2 text-sm font-medium text-[#ece5d3] hover:bg-[#1f2430] min-h-[44px] whitespace-nowrap shrink-0"
            >
              <ArrowLeftRight className="w-4 h-4 text-[#f2b84b]" />
              <span>Pasar datos Móvil ⇄ PC</span>
            </button>
            <PWAInstallButton compact />
            {showVercelZipButton && (
              <a
                href="/mesa-niebla-vercel.zip"
                download="mesa-niebla-vercel.zip"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#2b3140] bg-[#151821] px-3.5 py-2 text-sm font-medium text-[#ece5d3] hover:bg-[#1f2430] min-h-[44px] whitespace-nowrap shrink-0"
                title="Descargar proyecto completo listo para subir a Vercel"
              >
                <Download className="w-4 h-4 text-[#f2b84b]" />
                <span>ZIP Vercel</span>
              </a>
            )}
          </div>
        </header>

        {/* Application quick pre-selection */}
        <section className="mt-6">
          <div>
            <h2 className="text-base sm:text-lg font-semibold text-[#ece5d3]">
              1. ¿Qué herramienta quieres abrir primero?
            </h2>
            <p className="text-sm text-[#9c978b]">
              Las tres están integradas en la misma app y puedes cambiar entre ellas arriba en cualquier momento.
            </p>
          </div>

          <div
            className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 rounded-xl border border-[#2b3140] bg-[#151821] p-1.5"
            role="radiogroup"
            aria-label="Herramienta inicial"
          >
            <button
              type="button"
              onClick={() => setPreferredApp('niebla')}
              className={`inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2.5 text-sm font-semibold min-h-[44px] whitespace-nowrap transition ${
                preferredApp === 'niebla'
                  ? 'bg-[#f2b84b] text-[#231702]'
                  : 'text-[#9c978b] hover:text-[#ece5d3]'
              }`}
            >
              <Compass className="w-4 h-4 shrink-0" />
              <span>Niebla de Guerra</span>
            </button>

            <button
              type="button"
              onClick={() => setPreferredApp('animador')}
              className={`inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2.5 text-sm font-semibold min-h-[44px] whitespace-nowrap transition ${
                preferredApp === 'animador'
                  ? 'bg-[#f2b84b] text-[#231702]'
                  : 'text-[#9c978b] hover:text-[#ece5d3]'
              }`}
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>Animador de Mapas</span>
            </button>

            <button
              type="button"
              onClick={() => setPreferredApp('looper')}
              className={`inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2.5 text-sm font-semibold min-h-[44px] whitespace-nowrap transition ${
                preferredApp === 'looper'
                  ? 'bg-[#f2b84b] text-[#231702]'
                  : 'text-[#9c978b] hover:text-[#ece5d3]'
              }`}
            >
              <Film className="w-4 h-4 shrink-0" />
              <span>Mapas en bucle</span>
            </button>

            <button
              type="button"
              onClick={() => setPreferredApp('cuaderno')}
              className={`inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2.5 text-sm font-semibold min-h-[44px] whitespace-nowrap transition ${
                preferredApp === 'cuaderno'
                  ? 'bg-[#f2b84b] text-[#231702]'
                  : 'text-[#9c978b] hover:text-[#ece5d3]'
              }`}
            >
              <BookOpen className="w-4 h-4 shrink-0" />
              <span>Cuaderno y Encuentros</span>
            </button>
          </div>
        </section>

        {/* Device Mode Choice Cards */}
        <section className="mt-6">
          <h2 className="text-base sm:text-lg font-semibold text-[#ece5d3]">
            2. Elige la interfaz de tu dispositivo
          </h2>
          <p className="text-sm text-[#9c978b] mt-0.5">
            Adapta botones, paneles y controles táctiles o de escritorio según dónde estés jugando.
          </p>

          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* PC Mode */}
            <button
              type="button"
              onClick={() => onSelect('pc', preferredApp)}
              className={`group text-left rounded-2xl border p-5 sm:p-6 transition flex flex-col justify-between bg-[#151821] hover:bg-[#1a1f2b] active:scale-[0.99] ${
                !isCoarseViewport
                  ? 'border-[#f2b84b]/65 hover:border-[#f2b84b]'
                  : 'border-[#2b3140] hover:border-[#f2b84b]/60'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#f2b84b]/15 text-[#f2b84b] border border-[#f2b84b]/30">
                    <Monitor className="w-6 h-6" />
                  </div>
                  {!isCoarseViewport && (
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#f2b84b]">
                      Recomendado aquí
                    </span>
                  )}
                </div>

                <h3 className="mt-4 font-display text-2xl font-semibold text-[#ece5d3]">
                  Versión PC
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#9c978b]">
                  Pensada para dirigir desde portátil u ordenador con ratón y teclado.
                </p>

                <ul className="mt-4 space-y-1.5 text-sm text-[#cfc8b6]">
                  <li>· Paneles laterales completos sin tapar el mapa</li>
                  <li>· Proyector/TV HDMI y edición precisa con ratón y atajos</li>
                  <li>· Exporta e importa partidas con el móvil al instante</li>
                </ul>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-[#2b3140] pt-4 text-sm font-semibold text-[#ffd984]">
                <span>Entrar en modo PC</span>
                <ChevronRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
              </div>
            </button>

            {/* Mobile Mode */}
            <button
              type="button"
              onClick={() => onSelect('mobile', preferredApp)}
              className={`group text-left rounded-2xl border p-5 sm:p-6 transition flex flex-col justify-between bg-[#151821] hover:bg-[#1a1f2b] active:scale-[0.99] ${
                isCoarseViewport
                  ? 'border-[#f2b84b]/65 hover:border-[#f2b84b]'
                  : 'border-[#2b3140] hover:border-[#f2b84b]/60'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#f2b84b]/15 text-[#f2b84b] border border-[#f2b84b]/30">
                    <Smartphone className="w-6 h-6" />
                  </div>
                  {isCoarseViewport && (
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#f2b84b]">
                      Recomendado aquí
                    </span>
                  )}
                </div>

                <h3 className="mt-4 font-display text-2xl font-semibold text-[#ece5d3]">
                  Versión Móvil / Tablet
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#9c978b]">
                  Cómoda para preparar mapas, añadir efectos y revelar niebla con el dedo.
                </p>

                <ul className="mt-4 space-y-1.5 text-sm text-[#cfc8b6]">
                  <li>· Botones grandes al alcance del pulgar abajo</li>
                  <li>· Lienzo despejado arriba con ajustes cómodos debajo</li>
                  <li>· Exportar directo a WhatsApp, Drive o Descargas</li>
                </ul>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-[#2b3140] pt-4 text-sm font-semibold text-[#ffd984]">
                <span>Entrar en modo Móvil</span>
                <ChevronRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
              </div>
            </button>
          </div>
        </section>

        {/* Bottom concise note */}
        <footer className="mt-6 rounded-xl border border-[#2b3140] bg-[#151821]/60 px-4 py-3 text-xs sm:text-sm text-[#9c978b] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <span>
            Todos tus mapas, niebla, efectos animados y bucles se guardan sin conexión en este dispositivo.
          </span>
          <span className="text-[#ece5d3] font-medium shrink-0">
            Cambia de PC ⇄ Móvil en cualquier momento
          </span>
        </footer>
      </div>
    </div>
  );
}
