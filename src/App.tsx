/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  BookOpen,
  Compass,
  Film,
  Home,
  Monitor,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import type { ActiveApp, DeviceMode } from './types';
import { LauncherScreen } from './components/LauncherScreen';
import { NieblaWorkspace } from './components/NieblaWorkspace';
import { AnimatorWorkspace } from './components/AnimatorWorkspace';
import { LooperWorkspace } from './components/LooperWorkspace';
import { CuadernoWorkspace } from './components/CuadernoWorkspace';
import { TransferHubModal } from './components/TransferHubModal';
import { PWAInstallButton } from './components/PWAInstallButton';

export default function App() {
  const isTele = useMemo(
    () => typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('tele'),
    []
  );

  const [showLauncher, setShowLauncher] = useState(!isTele);
  const [workspaceMounted, setWorkspaceMounted] = useState(false);
  const [animatorMounted, setAnimatorMounted] = useState(false);
  const [looperMounted, setLooperMounted] = useState(false);
  const [cuadernoMounted, setCuadernoMounted] = useState(false);

  const [deviceMode, setDeviceMode] = useState<DeviceMode>(() => {
    if (typeof window !== 'undefined') {
      const coarse =
        window.innerWidth < 768 || window.matchMedia('(pointer: coarse)').matches;
      return coarse ? 'mobile' : 'pc';
    }
    return 'pc';
  });

  const [activeApp, setActiveApp] = useState<ActiveApp>('niebla');
  const [transferModal, setTransferModal] = useState<{
    open: boolean;
    tab: 'maps' | 'transfer';
  }>({ open: false, tab: 'maps' });

  const [openMapRequest, setOpenMapRequest] = useState<{ id: string; seq: number } | null>(null);
  const [openAnimatorRequest, setOpenAnimatorRequest] = useState<{
    id: string;
    seq: number;
  } | null>(null);
  const [openLoopRequest, setOpenLoopRequest] = useState<{ id: string; seq: number } | null>(null);
  const [iconsVersion, setIconsVersion] = useState(0);
  const [refreshTick, setRefreshTick] = useState(0);

  const flushRef = useRef<(() => Promise<void>) | null>(null);

  const registerFlush = useCallback((fn: () => Promise<void>) => {
    flushRef.current = fn;
  }, []);

  const beforeExportFlush = useCallback(async () => {
    if (flushRef.current) {
      await flushRef.current();
    }
  }, []);

  const handleDataChanged = useCallback(() => {
    setIconsVersion((v) => v + 1);
    setRefreshTick((t) => t + 1);
  }, []);

  const enterApp = useCallback((mode: DeviceMode, app: ActiveApp = 'niebla') => {
    setDeviceMode(mode);
    setActiveApp(app);
    setShowLauncher(false);
    setWorkspaceMounted(true);
    if (app === 'animador') setAnimatorMounted(true);
    if (app === 'looper') setLooperMounted(true);
    if (app === 'cuaderno') setCuadernoMounted(true);
  }, []);

  const switchApp = useCallback((app: ActiveApp) => {
    setActiveApp(app);
    setWorkspaceMounted(true);
    if (app === 'animador') setAnimatorMounted(true);
    if (app === 'looper') setLooperMounted(true);
    if (app === 'cuaderno') setCuadernoMounted(true);
  }, []);

  const handleOpenMap = useCallback((mapId: string) => {
    setShowLauncher(false);
    setWorkspaceMounted(true);
    setActiveApp('niebla');
    setOpenMapRequest({ id: mapId, seq: Date.now() });
  }, []);

  const handleOpenAnimator = useCallback((animatorId: string) => {
    setShowLauncher(false);
    setWorkspaceMounted(true);
    setAnimatorMounted(true);
    setActiveApp('animador');
    setOpenAnimatorRequest({ id: animatorId, seq: Date.now() });
  }, []);

  const handleOpenLoop = useCallback((loopId: string) => {
    setShowLauncher(false);
    setWorkspaceMounted(true);
    setLooperMounted(true);
    setActiveApp('looper');
    setOpenLoopRequest({ id: loopId, seq: Date.now() });
  }, []);

  if (isTele) {
    return (
      <div className="h-dvh w-screen overflow-hidden bg-black flex flex-col">
        <NieblaWorkspace
          isTele
          deviceMode="pc"
          openMapRequest={null}
          iconsVersion={0}
          onOpenMapsModal={() => {}}
          registerFlush={() => {}}
        />
      </div>
    );
  }

  return (
    <div className="h-dvh w-full max-w-full overflow-hidden flex flex-col bg-[#0c0e13] text-[#ece5d3] relative">
      {showLauncher && (
        <div className="absolute inset-0 z-40 overflow-y-auto bg-[#0c0e13]">
          <LauncherScreen
            onSelect={(mode, app) => enterApp(mode, app || 'niebla')}
            onOpenTransfer={() => setTransferModal({ open: true, tab: 'transfer' })}
            refreshTick={refreshTick}
          />
        </div>
      )}

      {/* Unified top bar (always reserves its height so the map never shifts when opening Inicio) */}
      <header
        className={`h-11 sm:h-12 shrink-0 border-b border-[#2b3140] bg-[#151821] px-2 sm:px-3.5 flex items-center justify-between gap-1.5 sm:gap-2 overflow-x-auto z-30 ${
          showLauncher ? 'invisible pointer-events-none' : ''
        }`}
        aria-hidden={showLauncher}
      >
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setRefreshTick((t) => t + 1);
                setShowLauncher(true);
              }}
              title="Volver a la pantalla de inicio (elegir PC o Móvil)"
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#2b3140] bg-[#1f2430] px-2 sm:px-2.5 py-1.5 text-xs sm:text-sm font-medium text-[#ece5d3] hover:bg-[#2a3142] min-h-[36px] whitespace-nowrap shrink-0"
            >
              <Home className="w-4 h-4 text-[#f2b84b] shrink-0" />
              <span className="hidden lg:inline">Inicio</span>
            </button>

            <nav
              className="inline-grid grid-cols-4 rounded-lg border border-[#2b3140] bg-[#0c0e13] p-0.5 shrink-0"
              aria-label="Cambiar de herramienta"
            >
              <button
                type="button"
                onClick={() => switchApp('niebla')}
                className={`inline-flex items-center justify-center gap-1 rounded-md px-2 sm:px-3 py-1 text-xs sm:text-sm font-semibold min-h-[32px] whitespace-nowrap transition ${
                  activeApp === 'niebla'
                    ? 'bg-[#f2b84b] text-[#231702]'
                    : 'text-[#9c978b] hover:text-[#ece5d3]'
                }`}
              >
                <Compass className="w-3.5 h-3.5 shrink-0" />
                <span>Niebla</span>
              </button>
              <button
                type="button"
                onClick={() => switchApp('animador')}
                className={`inline-flex items-center justify-center gap-1 rounded-md px-2 sm:px-3 py-1 text-xs sm:text-sm font-semibold min-h-[32px] whitespace-nowrap transition ${
                  activeApp === 'animador'
                    ? 'bg-[#f2b84b] text-[#231702]'
                    : 'text-[#9c978b] hover:text-[#ece5d3]'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>Animador</span>
              </button>
              <button
                type="button"
                onClick={() => switchApp('looper')}
                className={`inline-flex items-center justify-center gap-1 rounded-md px-2 sm:px-3 py-1 text-xs sm:text-sm font-semibold min-h-[32px] whitespace-nowrap transition ${
                  activeApp === 'looper'
                    ? 'bg-[#f2b84b] text-[#231702]'
                    : 'text-[#9c978b] hover:text-[#ece5d3]'
                }`}
              >
                <Film className="w-3.5 h-3.5 shrink-0" />
                <span>Bucles</span>
              </button>
              <button
                type="button"
                onClick={() => switchApp('cuaderno')}
                className={`inline-flex items-center justify-center gap-1 rounded-md px-2 sm:px-3 py-1 text-xs sm:text-sm font-semibold min-h-[32px] whitespace-nowrap transition ${
                  activeApp === 'cuaderno'
                    ? 'bg-[#f2b84b] text-[#231702]'
                    : 'text-[#9c978b] hover:text-[#ece5d3]'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5 shrink-0" />
                <span>Cuaderno</span>
              </button>
            </nav>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setDeviceMode((m) => (m === 'pc' ? 'mobile' : 'pc'))}
              title={
                deviceMode === 'pc'
                  ? 'Estás en modo PC. Pulsa para cambiar a interfaz Móvil.'
                  : 'Estás en modo Móvil. Pulsa para cambiar a interfaz PC.'
              }
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#2b3140] bg-[#1f2430] px-2 sm:px-2.5 py-1.5 text-xs sm:text-sm font-medium text-[#ece5d3] hover:bg-[#2a3142] min-h-[36px] whitespace-nowrap shrink-0"
            >
              {deviceMode === 'pc' ? (
                <>
                  <Monitor className="w-4 h-4 text-[#f2b84b] shrink-0" />
                  <span className="hidden md:inline">Modo PC</span>
                </>
              ) : (
                <>
                  <Smartphone className="w-4 h-4 text-[#f2b84b] shrink-0" />
                  <span className="hidden md:inline">Modo Móvil</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setTransferModal({ open: true, tab: 'transfer' })}
              title="Importar y exportar datos entre móvil y PC"
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#2b3140] bg-[#1f2430] px-2 sm:px-2.5 py-1.5 text-xs sm:text-sm font-medium text-[#ece5d3] hover:bg-[#2a3142] min-h-[36px] whitespace-nowrap shrink-0"
            >
              <ArrowLeftRight className="w-4 h-4 text-[#f2b84b] shrink-0" />
              <span className="hidden sm:inline">Móvil ⇄ PC</span>
            </button>

            <PWAInstallButton
              compact
              className="!min-h-[36px] !py-1 !px-2.5 !text-xs sm:!text-sm !rounded-lg"
            />
          </div>
      </header>

      {/* Main Workspace Stage (keep instances alive with stable bounds while switching tabs or viewing launcher) */}
      {(workspaceMounted || animatorMounted || looperMounted || cuadernoMounted) && (
        <main
          className="flex-1 flex min-h-0 min-w-0 w-full relative overflow-hidden"
          aria-hidden={showLauncher}
        >
          {workspaceMounted && (
            <div
              className={
                !showLauncher && activeApp === 'niebla'
                  ? 'absolute inset-0 z-10 flex min-h-0 min-w-0'
                  : 'invisible pointer-events-none absolute inset-0 -z-10 flex min-h-0 min-w-0'
              }
              aria-hidden={showLauncher || activeApp !== 'niebla'}
            >
              <NieblaWorkspace
                isTele={false}
                active={!showLauncher && activeApp === 'niebla'}
                deviceMode={deviceMode}
                openMapRequest={openMapRequest}
                iconsVersion={iconsVersion}
                onOpenMapsModal={(tab) =>
                  setTransferModal({ open: true, tab: tab || 'maps' })
                }
                registerFlush={registerFlush}
              />
            </div>
          )}

          {animatorMounted && (
            <div
              className={
                !showLauncher && activeApp === 'animador'
                  ? 'absolute inset-0 z-10 flex min-h-0 min-w-0'
                  : 'hidden'
              }
            >
              <AnimatorWorkspace
                deviceMode={deviceMode}
                openAnimatorRequest={openAnimatorRequest}
                customFxVersion={iconsVersion}
                onSendMapToNiebla={handleOpenMap}
                onDataChanged={handleDataChanged}
              />
            </div>
          )}

          {looperMounted && (
            <div
              className={
                !showLauncher && activeApp === 'looper'
                  ? 'absolute inset-0 z-10 flex min-h-0 min-w-0'
                  : 'hidden'
              }
            >
              <LooperWorkspace
                deviceMode={deviceMode}
                openLoopRequest={openLoopRequest}
                onSendMapToNiebla={handleOpenMap}
                onDataChanged={handleDataChanged}
              />
            </div>
          )}

          {cuadernoMounted && (
            <div
              className={
                !showLauncher && activeApp === 'cuaderno'
                  ? 'absolute inset-0 z-10 flex min-h-0 min-w-0'
                  : 'hidden'
              }
            >
              <CuadernoWorkspace deviceMode={deviceMode} />
            </div>
          )}
        </main>
      )}

      <TransferHubModal
        open={transferModal.open}
        initialTab={transferModal.tab}
        onClose={() => setTransferModal((prev) => ({ ...prev, open: false }))}
        onOpenMap={handleOpenMap}
        onOpenAnimator={handleOpenAnimator}
        onOpenLoop={handleOpenLoop}
        onDataChanged={handleDataChanged}
        beforeExportFlush={beforeExportFlush}
      />
    </div>
  );
}
