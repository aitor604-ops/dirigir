import { X } from 'lucide-react';

interface HelpModalProps {
  open: boolean;
  onClose: () => void;
}

export function HelpModal({ open, onClose }: HelpModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-[#0c0e13]/96 p-4 sm:p-6 text-[#ece5d3] backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Ayuda de Niebla de Guerra"
    >
      <div className="mx-auto max-w-3xl space-y-6 pb-12 leading-relaxed">
        <div className="flex items-center justify-between gap-4 border-b border-[#2b3140] pb-4 sticky top-0 bg-[#0c0e13]/95 pt-safe">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#ece5d3]">
            Cómo se usa
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 rounded-xl border border-[#2b3140] bg-[#1f2430] px-4 py-2 text-sm font-medium text-[#ece5d3] hover:bg-[#2a3142] min-h-[44px]"
          >
            <X className="w-4 h-4" />
            <span>Cerrar</span>
          </button>
        </div>

        <section className="space-y-3">
          <h3 className="font-display text-xl font-semibold text-[#f2b84b]">
            Jugar con la tele por HDMI (paso a paso)
          </h3>
          <ol className="list-decimal pl-5 space-y-2 text-sm sm:text-base text-[#d9d2c0]">
            <li>Conecta el PC a la tele con el cable HDMI y selecciona esa entrada en el televisor.</li>
            <li>
              En Windows pulsa <strong className="text-white">Windows + P</strong> y elige{' '}
              <strong className="text-white">Extender</strong>. (Si eliges Duplicar, los jugadores verían tu pantalla sin niebla).
            </li>
            <li>
              Pulsa <strong className="text-white">Abrir</strong> y carga la imagen, GIF o vídeo de tu mapa. Empieza cubierto de negro.
            </li>
            <li>
              Pulsa <strong className="text-white">Enviar a la tele</strong> (o la tecla <strong className="text-white">T</strong>). La primera vez el navegador pedirá permiso para gestionar pantallas: pulsa Permitir.
            </li>
            <li>
              La tele pasa a pantalla completa sola. Tú ves la niebla translúcida y los jugadores la ven completamente negra.
            </li>
          </ol>
          <div className="rounded-xl border border-[#2b3140] bg-[#151821] p-4 text-sm text-[#cfc8b6]">
            <strong className="text-[#ffd984]">Plan B:</strong> si tu navegador no permite el envío directo a otra pantalla, pulsa{' '}
            <strong>Tele en ventana</strong>, arrastra la ventana nueva hasta la tele y pulsa <strong>F</strong> o <strong>Intro</strong>.
          </div>
        </section>

        <section className="space-y-2.5">
          <h3 className="font-display text-xl font-semibold text-[#f2b84b]">
            Herramientas principales
          </h3>
          <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base text-[#d9d2c0]">
            <li>
              <strong className="text-white">Revelar (1) y Tapar (2):</strong> pinta con el dedo o ratón para descubrir o volver a cubrir zonas. Haz clic izquierdo sobre un icono visible para cogerlo y otro clic para soltarlo.
            </li>
            <li>
              <strong className="text-white">Mover (3):</strong> arrastra el mapa con el dedo o ratón para desplazarlo. Si no eliges Mover, el mapa se mantiene fijo.
            </li>
            <li>
              <strong className="text-white">Antorcha (0 teclado numérico):</strong> un clic enciende una luz temporal que sigue al cursor; otro clic la deja revelada fija en el mapa.
            </li>
            <li>
              <strong className="text-white">Trampas (4):</strong> toca una casilla para marcar trampas de D&amp;D con sugeridor automático de CD y daño. Solo las trampas en estado <em>Activada</em> aparecen en la tele.
            </li>
            <li>
              <strong className="text-white">Iconos propios (5):</strong> carga tus PNG, SVG o WebP. Los que empiezan por <span className="font-mono">pnj-</span>, <span className="font-mono">personaje-</span>, <span className="font-mono">pj-</span>, <span className="font-mono">jugador-</span> o <span className="font-mono">heroe-</span> se muestran siempre en la tele por encima de la niebla.
            </li>
            <li>
              <strong className="text-white">Recorte libre y Cortar en capas:</strong> recorta siluetas a mano o divide mapas enormes en capas por habitación/zona (cambia con <span className="font-mono">Alt + 1..9</span>), funcionando también con vídeos y GIF en bucle.
            </li>
          </ul>
        </section>

        <section className="space-y-2.5">
          <h3 className="font-display text-xl font-semibold text-[#f2b84b]">
            Pasar datos del móvil al PC (y viceversa)
          </h3>
          <ol className="list-decimal pl-5 space-y-2 text-sm sm:text-base text-[#d9d2c0]">
            <li>Abre <strong className="text-white">Móvil ⇄ PC</strong> o <strong className="text-white">Mapas</strong> en la barra superior.</li>
            <li>Pulsa <strong className="text-white">Exportar todo</strong> (o Exportar en un mapa concreto) para generar un archivo <span className="font-mono">.niebla</span> con mapas, niebla, trampas, iconos y proyectos de bucle.</li>
            <li>Compártelo por WhatsApp, Drive o cable y pulsa <strong className="text-white">Importar</strong> en el otro dispositivo.</li>
          </ol>
        </section>

        <section className="space-y-2">
          <h3 className="font-display text-xl font-semibold text-[#f2b84b]">
            Atajos rápidos de teclado (Modo PC)
          </h3>
          <p className="text-sm sm:text-base text-[#cfc8b6]">
            <strong>1</strong> Revelar · <strong>2</strong> Tapar · <strong>3</strong> Mover · <strong>4</strong> Trampas · <strong>5</strong> Iconos · <strong>[ / ]</strong> Pincel · <strong>+ / -</strong> Zoom · <strong>0</strong> Ajustar · <strong>9</strong> Llenar · <strong>R</strong> Girar 90° · <strong>F</strong> Pantalla completa · <strong>T</strong> Enviar a tele · <strong>P</strong> Pausa vídeo/GIF · <strong>B</strong> Ida y vuelta · <strong>Ctrl+Z</strong> Deshacer · <strong>Clic derecho</strong> sobre icono o trampa para rotar, duplicar, ampliar o eliminar.
          </p>
        </section>
      </div>
    </div>
  );
}
