import { useState } from 'react';
import { Download, Share, PlusSquare, Check, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
  className?: string;
}

export function PWAInstallButton({ compact = false, className = '' }: PWAInstallButtonProps) {
  const { canInstallNatively, isInstalled, isIOS, promptInstall } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (canInstallNatively) {
      await promptInstall();
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={`inline-flex items-center justify-center gap-2 rounded-xl border border-[#f2b84b]/45 bg-[#f2b84b]/15 px-3.5 py-2 text-sm font-semibold text-[#ffd984] transition hover:bg-[#f2b84b]/25 active:scale-[0.98] whitespace-nowrap shrink-0 min-h-[44px] ${className}`}
        title="Instalar en PC o teléfono como aplicación"
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>{compact ? 'Instalar' : 'Instalar en PC o Móvil'}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Cómo instalar la aplicación"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#2b3140] bg-[#151821] p-5 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-xl font-semibold text-[#ece5d3]">
                  Instalar Mesa Niebla
                </h3>
                <p className="mt-1 text-sm text-[#9c978b]">
                  Úsala sin conexión, a pantalla completa y como app nativa en tu dispositivo.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#2b3140] bg-[#1f2430] text-[#ece5d3] hover:bg-[#2a3142]"
                aria-label="Cerrar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="mt-4 space-y-3 text-sm text-[#ece5d3]">
                <li className="flex items-center gap-3 rounded-xl border border-[#2b3140] bg-[#0c0e13]/70 p-3">
                  <Share className="w-5 h-5 shrink-0 text-[#f2b84b]" />
                  <span>
                    1. Toca el botón <strong>Compartir</strong> en la barra inferior o superior de Safari.
                  </span>
                </li>
                <li className="flex items-center gap-3 rounded-xl border border-[#2b3140] bg-[#0c0e13]/70 p-3">
                  <PlusSquare className="w-5 h-5 shrink-0 text-[#f2b84b]" />
                  <span>
                    2. Elige <strong>«Añadir a pantalla de inicio»</strong>.
                  </span>
                </li>
                <li className="flex items-center gap-3 rounded-xl border border-[#2b3140] bg-[#0c0e13]/70 p-3">
                  <Check className="w-5 h-5 shrink-0 text-[#3fb97a]" />
                  <span>3. Pulsa <strong>Añadir</strong> arriba a la derecha.</span>
                </li>
              </ol>
            ) : (
              <div className="mt-4 space-y-3 text-sm text-[#ece5d3]">
                <div className="rounded-xl border border-[#2b3140] bg-[#0c0e13]/70 p-3.5 space-y-1.5">
                  <p className="font-semibold text-[#ffd984]">En PC con Google Chrome</p>
                  <p className="text-[#9c978b] leading-relaxed">
                    Si estás dentro de la vista previa, ábrela primero en una <strong>pestaña nueva</strong>. Después pulsa el icono de instalar en la barra de direcciones, o ve al menú <strong>⋮</strong> (arriba a la derecha) → <strong>Guardar y compartir</strong> → <strong>Instalar página como aplicación…</strong>
                  </p>
                </div>
                <div className="rounded-xl border border-[#2b3140] bg-[#0c0e13]/70 p-3.5 space-y-1.5">
                  <p className="font-semibold text-[#ffd984]">En PC con Microsoft Edge</p>
                  <p className="text-[#9c978b] leading-relaxed">
                    Abre el menú <strong>⋯</strong> (arriba a la derecha) → <strong>Aplicaciones</strong> → <strong>Instalar este sitio como una aplicación</strong>.
                  </p>
                </div>
                <div className="rounded-xl border border-[#2b3140] bg-[#0c0e13]/70 p-3.5 space-y-1.5">
                  <p className="font-semibold text-[#ffd984]">En Android (Chrome)</p>
                  <p className="text-[#9c978b] leading-relaxed">
                    Toca el menú <strong>⋮</strong> arriba a la derecha y selecciona <strong>Instalar aplicación</strong> o <strong>Añadir a pantalla de inicio</strong>.
                  </p>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 w-full min-h-[46px] rounded-xl bg-[#f2b84b] font-semibold text-[#231702] hover:bg-[#ffca68]"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </>
  );
}
