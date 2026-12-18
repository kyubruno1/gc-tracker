import React, { useEffect, useState } from 'react';
import {
  AWAKENING_CORE_TYPES,
  clampCoreValue,
  formatCorePropertyValue,
  getAwakeningRollGrade,
} from '../../constants/awakeningCatalog';
import { ROLL_GRADE_STYLES } from '../../constants/equipmentSystem';

export function AwakeningCoreModal({
  node,
  currentProp,
  isNodeActive,
  onSave,
  onDeactivate,
  onClose,
}) {
  const coreDef = node ? AWAKENING_CORE_TYPES[node.coreType] : null;
  const firstProp = coreDef?.properties?.[0];

  const [selectedKey, setSelectedKey] = useState(
    () => currentProp?.statKey || firstProp?.key || ''
  );
  const [value, setValue] = useState(() => {
    const initialDef =
      coreDef?.properties?.find((p) => p.key === (currentProp?.statKey || firstProp?.key)) ||
      firstProp;
    if (!initialDef) return 0;
    return currentProp?.value !== undefined
      ? clampCoreValue(initialDef, currentProp.value)
      : initialDef.max;
  });

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  if (!node || !coreDef) return null;

  const activePropDef =
    coreDef.properties.find((p) => p.key === selectedKey) || coreDef.properties[0];
  const rollGradeKey = getAwakeningRollGrade(activePropDef, value);
  const rollStyle = ROLL_GRADE_STYLES[rollGradeKey] || ROLL_GRADE_STYLES.normal;

  const handleSelectProp = (propDef) => {
    setSelectedKey(propDef.key);
    if (currentProp?.statKey === propDef.key && currentProp?.value !== undefined) {
      setValue(clampCoreValue(propDef, currentProp.value));
    } else {
      setValue(propDef.max);
    }
  };

  const handleConfirm = (e) => {
    e.preventDefault();
    if (!activePropDef) return;
    onSave({
      statKey: activePropDef.key,
      value: clampCoreValue(activePropDef, value),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={coreDef.label}
        className="w-full max-w-md rounded-2xl border border-zinc-700/80 bg-[#0d1322] shadow-2xl shadow-black/60 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabeçalho com emblema do Núcleo */}
        <div className="px-5 py-4 bg-[#0a0f1d] border-b border-zinc-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-9 h-9 rotate-45 rounded-md border-2 flex items-center justify-center shrink-0 transition-colors ${rollStyle.borderClass}`}
            >
              <div className="-rotate-45 text-sm font-black">◆</div>
            </div>
            <div className="min-w-0">
              <div className="text-xs uppercase tracking-wider text-zinc-400 font-semibold">
                {node.branch === 'd1' ? 'Despertar 1' : 'Despertar - Liberação'}
              </div>
              <h3 className="text-base font-bold text-zinc-100 truncate">[{coreDef.label}]</h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="w-8 h-8 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-400 hover:text-white flex items-center justify-center text-sm"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleConfirm} className="p-4 space-y-4">
          {/* Lista de Propriedade Existente */}
          <div className="space-y-1.5">
            <div className="text-sm font-bold text-zinc-300 flex items-center gap-1.5">
              <span className="text-indigo-400">◆</span>
              <span>Propriedade Existente</span>
            </div>
            <div className="rounded-xl border border-zinc-800 bg-[#070b14] p-1.5 space-y-1 max-h-64 overflow-y-auto">
              {coreDef.properties.map((prop) => {
                const isSelected = prop.key === activePropDef.key;
                const rangeLabel = prop.isPercent
                  ? `(${prop.min.toFixed(2)} ~ ${prop.max.toFixed(2)})%`
                  : `(${prop.min} ~ ${prop.max})`;

                return (
                  <button
                    key={prop.key}
                    type="button"
                    onClick={() => handleSelectProp(prop)}
                    className={`w-full px-2.5 py-2 rounded-lg text-left text-sm flex items-center justify-between gap-2 transition-colors ${
                      isSelected
                        ? `bg-zinc-900/90 border border-zinc-700 font-semibold ${rollStyle.textClass}`
                        : 'border border-transparent text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-200'
                    }`}
                  >
                    <span className="flex items-center gap-1.5 min-w-0 truncate">
                      <span className="w-4 text-center shrink-0">
                        {isSelected ? '✓' : ''}
                      </span>
                      <span className="truncate">{prop.label}</span>
                    </span>
                    <span className="font-mono text-xs shrink-0 opacity-85">
                      {rangeLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Controle do Valor Móvel (min ~ max) */}
          {activePropDef && (
            <div className="rounded-xl border border-zinc-800 bg-[#090e1a] p-3 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-sm font-semibold text-zinc-200 truncate">
                    {activePropDef.label}
                  </span>
                  <span
                    className={`text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded border shrink-0 ${rollStyle.badgeClass}`}
                  >
                    {rollStyle.label}
                  </span>
                </div>
                <span className={`font-mono text-base font-black shrink-0 ${rollStyle.textClass}`}>
                  {formatCorePropertyValue(activePropDef, value)}
                </span>
              </div>

              <input
                type="range"
                min={activePropDef.min}
                max={activePropDef.max}
                step={activePropDef.step}
                value={value}
                onChange={(e) => setValue(Number(e.target.value))}
                className="w-full accent-indigo-500 cursor-pointer"
              />

              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setValue(activePropDef.min)}
                    className="px-2.5 py-1 rounded-md bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-xs font-mono text-zinc-300"
                  >
                    Mín ({activePropDef.isPercent ? activePropDef.min.toFixed(2) : activePropDef.min})
                  </button>
                  <button
                    type="button"
                    onClick={() => setValue(activePropDef.max)}
                    className="px-2.5 py-1 rounded-md bg-indigo-600/20 hover:bg-indigo-600/35 border border-indigo-400/45 text-xs font-mono text-indigo-200"
                  >
                    Máx ({activePropDef.isPercent ? activePropDef.max.toFixed(2) : activePropDef.max})
                  </button>
                </div>

                <div className="inline-flex items-center gap-1">
                  <input
                    type="number"
                    min={activePropDef.min}
                    max={activePropDef.max}
                    step={activePropDef.step}
                    value={value}
                    onChange={(e) => setValue(e.target.value === '' ? activePropDef.min : Number(e.target.value))}
                    onBlur={() => setValue(clampCoreValue(activePropDef, value))}
                    className="w-24 bg-zinc-950 border border-indigo-500/50 rounded-lg px-2 py-1 text-right font-mono text-sm font-bold text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
                  />
                  {activePropDef.isPercent && (
                    <span className="text-sm font-mono text-zinc-400">%</span>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Ações */}
          <div className="flex items-center justify-between gap-2 pt-1">
            {isNodeActive ? (
              <button
                type="button"
                onClick={onDeactivate}
                className="px-3 py-2 rounded-xl text-sm font-semibold bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/40 transition-colors"
              >
                Desativar Núcleo
              </button>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 rounded-xl text-sm font-semibold bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-700 transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl text-sm font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/30 transition-colors"
              >
                {isNodeActive ? 'Salvar' : 'Ativar Núcleo'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
