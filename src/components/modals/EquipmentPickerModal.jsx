import React, { useEffect, useMemo, useState } from 'react';
import { getCatalogItemsForSlot } from '../../constants/equipmentCatalog';

const CATEGORY_LABELS = {
  equipment: 'Equipamento',
  visual: 'Visual',
  pet: 'Pet',
  runes: 'Runas',
  title: 'Título',
};

export function EquipmentPickerModal({
  open,
  characterName,
  category,
  slotKey,
  slotLabel,
  currentItem,
  onSelect,
  onClear,
  onClose,
}) {
  const [query, setQuery] = useState('');
  const [customName, setCustomName] = useState('');

  useEffect(() => {
    if (open) {
      setQuery('');
      setCustomName('');
    }
  }, [open, category, slotKey]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [open, onClose]);

  const catalogItems = useMemo(
    () => (open ? getCatalogItemsForSlot(category, slotKey) : []),
    [open, category, slotKey]
  );

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return catalogItems;
    return catalogItems.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        (item.tier && item.tier.toLowerCase().includes(q))
    );
  }, [catalogItems, query]);

  if (!open) return null;

  const handleCustomSubmit = (e) => {
    e.preventDefault();
    const trimmed = customName.trim();
    if (!trimmed) return;
    onSelect({
      id: `custom_${category}_${slotKey}_${Date.now()}`,
      name: trimmed,
      tier: 'Personalizado',
      stats: {},
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Selecionar ${slotLabel}`}
        className="w-full max-w-lg rounded-2xl border border-zinc-800 bg-[#111827] text-zinc-100 shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-800 bg-[#0d1320]">
          <div>
            <div className="text-xs uppercase tracking-wider text-indigo-300 font-semibold">
              {CATEGORY_LABELS[category] || category} • {characterName}
            </div>
            <h3 className="text-lg font-bold text-white mt-0.5">
              Selecionar {slotLabel}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar seletor"
            className="text-zinc-400 hover:text-white px-2 py-1 rounded-lg hover:bg-zinc-800 text-base font-bold"
          >
            ✕
          </button>
        </div>

        <div className="p-4 space-y-3 overflow-y-auto flex-1">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Buscar ${slotLabel.toLowerCase()} na lista...`}
            autoFocus
            className="w-full bg-zinc-950 border border-zinc-800 hover:border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
          />

          <div className="space-y-1.5">
            {filteredItems.length === 0 ? (
              <div className="rounded-xl border border-zinc-800/80 bg-zinc-950/60 p-4 text-center text-sm text-zinc-400">
                Nenhum item encontrado para &ldquo;{query}&rdquo;.
              </div>
            ) : (
              filteredItems.map((item) => {
                const isSelected = currentItem?.id === item.id || currentItem?.name === item.name;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelect(item)}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl border transition-all flex items-center justify-between gap-3 ${
                      isSelected
                        ? 'bg-indigo-600/25 border-indigo-400/70 text-white shadow-sm'
                        : 'bg-zinc-950/75 border-zinc-800/90 text-zinc-200 hover:bg-zinc-900 hover:border-indigo-500/45'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-sm sm:text-base font-semibold truncate">{item.name}</div>
                      <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                        {item.tier && (
                          <span className="inline-block text-xs font-mono px-1.5 py-0.5 rounded bg-zinc-900 text-zinc-300 border border-zinc-800">
                            {item.tier}
                          </span>
                        )}
                        {item.stats && Object.keys(item.stats).length > 0 && (
                          <span className="text-xs font-mono text-zinc-400 truncate">
                            {[
                              item.stats.attack ? `ATQ +${item.stats.attack.toLocaleString('pt-BR')}` : null,
                              item.stats.specialAttack ? `Esp +${item.stats.specialAttack.toLocaleString('pt-BR')}` : null,
                              item.stats.critChance ? `Crít +${item.stats.critChance}%` : null,
                              item.stats.critDamage ? `DC +${item.stats.critDamage}%` : null,
                              item.stats.mpRecovery ? `MP +${item.stats.mpRecovery}%` : null,
                              item.stats.defense && !item.stats.attack ? `DEF +${item.stats.defense.toLocaleString('pt-BR')}` : null,
                            ]
                              .filter(Boolean)
                              .slice(0, 4)
                              .join(' • ')}
                          </span>
                        )}
                      </div>
                    </div>
                    {isSelected ? (
                      <span className="text-xs font-semibold text-emerald-300 shrink-0">
                        Equipado
                      </span>
                    ) : (
                      <span className="text-xs font-medium text-indigo-300 shrink-0">
                        Equipar
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>

          <form
            onSubmit={handleCustomSubmit}
            className="pt-2 border-t border-zinc-800/80 space-y-2"
          >
            <label className="block text-xs uppercase tracking-wider text-zinc-400 font-semibold">
              Ou informe um item personalizado
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="Nome do equipamento..."
                className="flex-1 bg-zinc-950 border border-zinc-800 hover:border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
              />
              <button
                type="submit"
                disabled={!customName.trim()}
                className="px-3.5 py-2 rounded-lg text-sm font-semibold bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white transition-colors shrink-0"
              >
                Usar
              </button>
            </div>
          </form>
        </div>

        <div className="px-5 py-3.5 border-t border-zinc-800 bg-[#0d1320] flex items-center justify-between gap-2">
          {currentItem ? (
            <button
              type="button"
              onClick={onClear}
              className="px-3 py-1.5 rounded-lg text-sm font-semibold bg-rose-600/20 hover:bg-rose-600/30 text-rose-200 border border-rose-500/45 transition-colors"
            >
              Remover equipamento
            </button>
          ) : (
            <span className="text-xs text-zinc-500">Slot atualmente vazio</span>
          )}
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-lg text-sm font-semibold bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-700 transition-colors"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}
