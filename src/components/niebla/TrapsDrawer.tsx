import { useState } from 'react';
import { ArrowLeft, PanelRightClose, X } from 'lucide-react';
import type { DeviceMode, PartyLevel, TrapRecord, TrapState, TrapTier } from '../../types';
import { PRESETS, STATE_TXT, suggestTrapValues, trapColor } from '../../data/trapPresets';

interface TrapsDrawerProps {
  open: boolean;
  deviceMode: DeviceMode;
  traps: TrapRecord[];
  selectedId: string | null;
  showTraps: boolean;
  onToggleShow: (v: boolean) => void;
  onSelectTrap: (id: string | null) => void;
  onUpdateTrap: (updated: TrapRecord) => void;
  onDeleteTrap: (id: string) => void;
  onSaveTierPrefs: (tier: TrapTier, lvl: PartyLevel) => void;
  onToast: (msg: string) => void;
  onHide: () => void;
  onClose: () => void;
}

export function TrapsDrawer({
  open,
  deviceMode,
  traps,
  selectedId,
  showTraps,
  onToggleShow,
  onSelectTrap,
  onUpdateTrap,
  onDeleteTrap,
  onSaveTierPrefs,
  onToast,
  onHide,
  onClose,
}: TrapsDrawerProps) {
  const [confirmDel, setConfirmDel] = useState(false);

  if (!open) return null;

  const selected = traps.find((t) => t.id === selectedId) || null;

  const handlePresetChange = (presetKey: string) => {
    if (!selected) return;
    const p = PRESETS.find((x) => x.k === presetKey);
    if (!p) return;
    let next: TrapRecord = { ...selected, preset: p.k };
    if (p.k !== 'custom') {
      next = {
        ...next,
        name: p.n,
        tier: p.tier || next.tier,
        trigger: p.trigger || '',
        effect: p.effect || '',
        dmgT: p.dmgT || '',
        detect: p.detect || '',
        avoid: p.avoid || '',
        tell: p.tell || '',
      };
      next = suggestTrapValues(next);
    }
    onUpdateTrap(next);
  };

  const handleSuggest = () => {
    if (!selected) return;
    const next = suggestTrapValues(selected);
    onUpdateTrap(next);
    const tierName: Record<TrapTier, string> = {
      setback: 'contratiempo',
      dangerous: 'peligrosa',
      deadly: 'mortal',
    };
    onToast(`CD y daño ajustados a ${tierName[next.tier]}, nivel ${next.lvl}`);
  };

  const handleDel = () => {
    if (!selected) return;
    if (!confirmDel) {
      setConfirmDel(true);
      setTimeout(() => setConfirmDel(false), 3000);
      return;
    }
    setConfirmDel(false);
    onDeleteTrap(selected.id);
  };

  return (
    <aside
      className={
        deviceMode === 'mobile'
          ? 'fixed inset-x-0 bottom-0 z-40 flex max-h-[82vh] flex-col rounded-t-3xl border-t border-[#2b3140] bg-[#151821] px-4 pt-3 pb-6 shadow-2xl'
          : 'absolute top-0 bottom-0 right-[78px] z-30 w-[340px] lg:w-[400px] max-w-[calc(100%-78px)] border-l border-[#2b3140] bg-[#151821] shadow-[-12px_0_32px_rgba(0,0,0,0.55)] flex flex-col overflow-hidden px-3.5 pt-3 pb-4'
      }
      aria-label="Panel de trampas"
    >
      {deviceMode === 'mobile' && (
        <div className="mx-auto mb-2 h-1.5 w-10 rounded-full bg-[#3a4154] shrink-0" />
      )}

      <div className="flex items-center justify-between gap-2 px-1 pb-3 border-b border-[#2b3140] shrink-0">
        <h2 className="font-display text-xl font-semibold text-[#ece5d3]">⚠ Trampas</h2>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onHide}
            title="Ocultar panel manteniendo Trampas activo"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#2b3140] bg-[#1f2430] px-2.5 text-xs font-medium text-[#ece5d3] hover:bg-[#2a3142] whitespace-nowrap"
            aria-label="Ocultar panel de trampas"
          >
            <PanelRightClose className="w-4 h-4 text-[#f2b84b]" />
            <span>Ocultar</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            title="Salir de Trampas"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#2b3140] bg-[#1f2430] text-[#ece5d3] hover:bg-[#2a3142]"
            aria-label="Cerrar panel de trampas"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-1 py-3 space-y-3">
        <label className="flex items-center gap-2.5 text-sm text-[#ece5d3] cursor-pointer min-h-[38px]">
          <input
            type="checkbox"
            checked={showTraps}
            onChange={(e) => onToggleShow(e.target.checked)}
            className="h-5 w-5 accent-[#f2b84b]"
          />
          <span>Ver marcadores en mi pantalla</span>
        </label>

        {!selected ? (
          <>
            <p className="text-xs sm:text-sm text-[#9c978b] leading-relaxed">
              Toca una casilla del mapa para marcar una trampa. Solo las trampas en estado{' '}
              <strong className="text-[#ece5d3]">Activada</strong> se muestran también en la tele.
            </p>
            <div className="space-y-2">
              {!traps.length ? (
                <p className="rounded-xl border border-[#2b3140] bg-[#0c0e13]/60 p-4 text-center text-sm text-[#9c978b]">
                  Todavía no hay trampas en este mapa.
                </p>
              ) : (
                traps.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => onSelectTrap(t.id)}
                    className="w-full flex items-center gap-3 rounded-xl border border-[#2b3140] bg-[#1f2430] px-3.5 py-3 text-left hover:bg-[#272d3c] min-h-[48px]"
                  >
                    <span
                      className="h-3.5 w-3.5 rounded-full shrink-0"
                      style={{ backgroundColor: trapColor(t.state) }}
                    />
                    <span className="flex-1 truncate text-sm font-medium text-[#ece5d3]">
                      {t.name || 'Trampa'}
                    </span>
                    <span className="text-xs text-[#9c978b]">{STATE_TXT[t.state]}</span>
                  </button>
                ))
              )}
            </div>
          </>
        ) : (
          <div className="space-y-3 pb-4">
            <button
              type="button"
              onClick={() => onSelectTrap(null)}
              className="inline-flex items-center gap-2 rounded-xl border border-[#2b3140] bg-[#1f2430] px-3 py-2 text-sm text-[#ece5d3] hover:bg-[#2a3142] min-h-[42px]"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Volver a la lista</span>
            </button>

            <label className="block text-xs text-[#9c978b]">
              Tipo de trampa (rellena la ficha)
              <select
                value={selected.preset || 'custom'}
                onChange={(e) => handlePresetChange(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#2b3140] bg-[#0c0e13] px-3 py-2.5 text-sm text-[#ece5d3]"
              >
                {PRESETS.map((p) => (
                  <option key={p.k} value={p.k}>
                    {p.n}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-xs text-[#9c978b]">
              Nombre
              <input
                type="text"
                maxLength={60}
                value={selected.name}
                onChange={(e) => onUpdateTrap({ ...selected, name: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#2b3140] bg-[#0c0e13] px-3 py-2.5 text-sm text-[#ece5d3]"
              />
            </label>

            <div>
              <span className="block text-xs text-[#9c978b] mb-1.5">Estado</span>
              <div className="grid grid-cols-3 gap-1.5">
                {(['armed', 'disarmed', 'sprung'] as TrapState[]).map((st) => {
                  const active = selected.state === st;
                  const activeCls =
                    st === 'armed'
                      ? 'bg-[#ee5a4f] border-[#ee5a4f] text-white'
                      : st === 'disarmed'
                        ? 'bg-[#3fb97a] border-[#3fb97a] text-[#04210f]'
                        : 'bg-[#8a8d98] border-[#8a8d98] text-[#0b0b0e]';
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() => onUpdateTrap({ ...selected, state: st })}
                      className={`min-h-[44px] rounded-xl border text-xs font-semibold transition ${
                        active
                          ? activeCls
                          : 'border-[#2b3140] bg-[#1f2430] text-[#ece5d3] hover:bg-[#272d3c]'
                      }`}
                    >
                      {STATE_TXT[st]}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <label className="block text-xs text-[#9c978b]">
                Peligro
                <select
                  value={selected.tier}
                  onChange={(e) => {
                    const tier = e.target.value as TrapTier;
                    onSaveTierPrefs(tier, selected.lvl);
                    onUpdateTrap({ ...selected, tier });
                  }}
                  className="mt-1 w-full rounded-xl border border-[#2b3140] bg-[#0c0e13] px-2.5 py-2 text-sm text-[#ece5d3]"
                >
                  <option value="setback">Contratiempo</option>
                  <option value="dangerous">Peligrosa</option>
                  <option value="deadly">Mortal</option>
                </select>
              </label>

              <label className="block text-xs text-[#9c978b]">
                Nivel del grupo
                <select
                  value={selected.lvl}
                  onChange={(e) => {
                    const lvl = e.target.value as PartyLevel;
                    onSaveTierPrefs(selected.tier, lvl);
                    onUpdateTrap({ ...selected, lvl });
                  }}
                  className="mt-1 w-full rounded-xl border border-[#2b3140] bg-[#0c0e13] px-2.5 py-2 text-sm text-[#ece5d3]"
                >
                  <option value="1-4">1 a 4</option>
                  <option value="5-10">5 a 10</option>
                  <option value="11-16">11 a 16</option>
                  <option value="17-20">17 a 20</option>
                </select>
              </label>
            </div>

            <button
              type="button"
              onClick={handleSuggest}
              className="w-full min-h-[42px] rounded-xl border border-[#f2b84b]/40 bg-[#f2b84b]/10 text-xs font-semibold text-[#ffd984] hover:bg-[#f2b84b]/20"
            >
              Sugerir CD y daño según peligro y nivel
            </button>

            <h4 className="pt-2 font-display text-base font-semibold text-[#f2b84b]">
              ⚙ Cómo funciona
            </h4>
            <label className="block text-xs text-[#9c978b]">
              Qué la activa
              <textarea
                rows={2}
                value={selected.trigger}
                onChange={(e) => onUpdateTrap({ ...selected, trigger: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#2b3140] bg-[#0c0e13] px-3 py-2 text-sm text-[#ece5d3]"
              />
            </label>
            <label className="block text-xs text-[#9c978b]">
              Qué ocurre
              <textarea
                rows={3}
                value={selected.effect}
                onChange={(e) => onUpdateTrap({ ...selected, effect: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#2b3140] bg-[#0c0e13] px-3 py-2 text-sm text-[#ece5d3]"
              />
            </label>
            <label className="block text-xs text-[#9c978b]">
              Daño y tirada de salvación
              <textarea
                rows={3}
                value={selected.dmg}
                onChange={(e) => onUpdateTrap({ ...selected, dmg: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#2b3140] bg-[#0c0e13] px-3 py-2 text-sm text-[#ece5d3]"
              />
            </label>

            <h4 className="pt-2 font-display text-base font-semibold text-[#f2b84b]">
              🔍 Cómo detectarla
            </h4>
            <div className="flex items-center gap-3">
              <span className="text-xs text-[#9c978b]">CD detectar</span>
              <input
                type="number"
                min={1}
                max={30}
                value={selected.detectCD}
                onChange={(e) => onUpdateTrap({ ...selected, detectCD: Number(e.target.value) })}
                className="w-20 rounded-xl border border-[#2b3140] bg-[#0c0e13] px-2.5 py-1.5 text-sm font-mono text-[#ece5d3]"
              />
            </div>
            <textarea
              rows={2}
              value={selected.detect}
              onChange={(e) => onUpdateTrap({ ...selected, detect: e.target.value })}
              aria-label="Cómo detectarla"
              className="w-full rounded-xl border border-[#2b3140] bg-[#0c0e13] px-3 py-2 text-sm text-[#ece5d3]"
            />

            <h4 className="pt-2 font-display text-base font-semibold text-[#f2b84b]">
              🛡 Cómo evitarla o desactivarla
            </h4>
            <div className="flex items-center gap-3">
              <span className="text-xs text-[#9c978b]">CD desactivar</span>
              <input
                type="number"
                min={1}
                max={30}
                value={selected.avoidCD}
                onChange={(e) => onUpdateTrap({ ...selected, avoidCD: Number(e.target.value) })}
                className="w-20 rounded-xl border border-[#2b3140] bg-[#0c0e13] px-2.5 py-1.5 text-sm font-mono text-[#ece5d3]"
              />
            </div>
            <textarea
              rows={2}
              value={selected.avoid}
              onChange={(e) => onUpdateTrap({ ...selected, avoid: e.target.value })}
              aria-label="Cómo evitarla o desactivarla"
              className="w-full rounded-xl border border-[#2b3140] bg-[#0c0e13] px-3 py-2 text-sm text-[#ece5d3]"
            />

            <h4 className="pt-2 font-display text-base font-semibold text-[#f2b84b]">
              🗣 Qué contar a los jugadores
            </h4>
            <label className="block text-xs text-[#9c978b]">
              Pista antes de que pisen
              <textarea
                rows={2}
                value={selected.tell}
                onChange={(e) => onUpdateTrap({ ...selected, tell: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#2b3140] bg-[#0c0e13] px-3 py-2 text-sm text-[#ece5d3]"
              />
            </label>
            <label className="block text-xs text-[#9c978b]">
              Notas del Máster
              <textarea
                rows={2}
                value={selected.notes}
                onChange={(e) => onUpdateTrap({ ...selected, notes: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#2b3140] bg-[#0c0e13] px-3 py-2 text-sm text-[#ece5d3]"
              />
            </label>

            <button
              type="button"
              onClick={handleDel}
              className={`w-full min-h-[46px] rounded-xl border font-semibold text-sm transition ${
                confirmDel
                  ? 'border-[#ee5a4f] bg-[#8d2b2b] text-white'
                  : 'border-[#2b3140] bg-[#1f2430] text-[#ffb3ad] hover:bg-[#2a3142]'
              }`}
            >
              {confirmDel ? 'Pulsa otra vez para borrar' : 'Borrar esta trampa'}
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
