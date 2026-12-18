import React, { useEffect, useMemo, useState } from 'react';
import { getCatalogItemsForSlot } from '../../constants/equipmentCatalog';
import {
  getUiRarityFrameSrc,
  resolveEquipmentImageSrc,
} from '../../constants/equipmentImages';
import {
  EQUIPMENT_PROPERTY_MAP,
  formatEquipStatValue,
  getEquipmentRarityMeta,
  inferEquipmentRarity,
} from '../../constants/equipmentSystem';
import {
  VISUAL_EXTRA_PROPERTY_LABELS,
  resolveVisualImageSrc,
} from '../../constants/visualCatalog';

const CATEGORY_LABELS = {
  equipment: 'Equipamento',
  visual: 'Visual',
  pet: 'Pet',
  runes: 'Runas',
  title: 'Título',
};

function formatPickerProperty(p) {
  if (!p || !p.key) return null;
  if (p.label) return p.label;
  const extra = VISUAL_EXTRA_PROPERTY_LABELS[p.key];
  if (extra) {
    const sign = extra.signedNegative ? '-' : '+';
    const valStr = extra.isPercent
      ? `${Number(p.value).toFixed(2)}%`
      : Math.round(Number(p.value) || 0).toLocaleString('pt-BR');
    return `${extra.label} ${sign}${valStr}`;
  }
  const def = EQUIPMENT_PROPERTY_MAP[p.key];
  if (def) {
    return `${def.label} +${formatEquipStatValue(p.key, p.value)}`;
  }
  return null;
}

function PickerItemThumb({ item, category, slotKey, characterId }) {
  const [imgErr, setImgErr] = useState(false);
  const imgSrc =
    category === 'equipment'
      ? resolveEquipmentImageSrc(item, slotKey, characterId)
      : category === 'visual'
      ? resolveVisualImageSrc(item)
      : null;
  const rarityId = inferEquipmentRarity(item);
  const rarityMeta = getEquipmentRarityMeta(rarityId);
  const uiFrameSrc =
    category === 'equipment' || category === 'visual'
      ? getUiRarityFrameSrc(rarityId, 'inv')
      : null;

  useEffect(() => {
    setImgErr(false);
  }, [imgSrc]);

  if (!imgSrc || imgErr) return null;

  return (
    <div
      className={`relative w-12 h-12 rounded-xl shrink-0 overflow-hidden border flex items-center justify-center ${
        uiFrameSrc ? 'border-white/15' : `bg-gradient-to-br ${rarityMeta.bgClass} ${rarityMeta.borderClass}`
      }`}
      style={{ boxShadow: `0 0 14px -5px ${rarityMeta.glowHex}aa` }}
    >
      {uiFrameSrc && (
        <img
          src={uiFrameSrc}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover"
        />
      )}
      <img
        src={imgSrc}
        alt={item.name}
        loading="lazy"
        onError={() => setImgErr(true)}
        className="relative z-10 w-10 h-10 object-contain drop-shadow-[0_2px_4px_rgba(0,0,0,0.75)]"
      />
    </div>
  );
}

export function EquipmentPickerModal({
  open,
  characterId,
  characterName,
  category,
  slotKey,
  slotLabel,
  currentItem,
  getDeltaTotalAttack,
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
        className="w-full max-w-xl rounded-2xl border border-zinc-800 bg-[#111827] text-zinc-100 shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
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
                const rarityMeta =
                  category === 'equipment' || category === 'visual'
                    ? getEquipmentRarityMeta(inferEquipmentRarity(item))
                    : null;
                const taPreview =
                  !isSelected && typeof getDeltaTotalAttack === 'function'
                    ? getDeltaTotalAttack(item)
                    : null;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelect(item)}
                    className={`w-full text-left px-3 py-2.5 rounded-xl border transition-all flex items-center justify-between gap-3 ${
                      isSelected
                        ? 'bg-indigo-600/25 border-indigo-400/70 text-white shadow-sm'
                        : 'bg-zinc-950/75 border-zinc-800/90 text-zinc-200 hover:bg-zinc-900 hover:border-indigo-500/45'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <PickerItemThumb
                        item={item}
                        category={category}
                        slotKey={slotKey}
                        characterId={characterId}
                      />
                      <div className="min-w-0">
                        <div
                          className={`text-sm sm:text-base font-semibold truncate ${
                            rarityMeta ? rarityMeta.textClass : 'text-zinc-100'
                          }`}
                        >
                          {item.name}
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                          {item.tier && (
                            <span
                              className={`inline-block text-xs font-mono px-1.5 py-0.5 rounded border ${
                                rarityMeta
                                  ? rarityMeta.badgeClass
                                  : 'bg-zinc-900 text-zinc-300 border-zinc-800'
                              }`}
                            >
                              {item.tier}
                            </span>
                          )}
                          {((item.stats && Object.keys(item.stats).length > 0) ||
                            (Array.isArray(item.properties) && item.properties.length > 0)) && (
                            <span className="text-xs font-mono text-zinc-400">
                              {[
                                item.stats?.attack ? `ATQ +${item.stats.attack.toLocaleString('pt-BR')}` : null,
                                item.stats?.defense ? `DEF +${item.stats.defense.toLocaleString('pt-BR')}` : null,
                                item.stats?.hp ? `HP +${item.stats.hp.toLocaleString('pt-BR')}` : null,
                                item.stats?.specialAttack ? `Esp +${item.stats.specialAttack.toLocaleString('pt-BR')}` : null,
                                item.stats?.critChance ? `Crít +${item.stats.critChance}%` : null,
                                item.stats?.critDamage ? `DC +${item.stats.critDamage}%` : null,
                                item.stats?.mpRecovery ? `MP +${item.stats.mpRecovery}%` : null,
                                ...(Array.isArray(item.properties)
                                  ? item.properties.map(formatPickerProperty)
                                  : []),
                              ]
                                .filter(Boolean)
                                .join(' • ')}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      {isSelected ? (
                        <span className="text-xs font-semibold text-emerald-300">
                          Equipado
                        </span>
                      ) : (
                        <>
                          <span className="text-xs font-medium text-indigo-300">
                            Equipar
                          </span>
                          {taPreview && taPreview.delta !== 0 && (
                            <span
                              className={`text-[11px] font-mono font-bold px-1.5 py-0.5 rounded border ${
                                taPreview.delta > 0
                                  ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                                  : 'bg-rose-500/15 border-rose-400/40 text-rose-300'
                              }`}
                            >
                              {taPreview.delta > 0 ? '+' : ''}
                              {taPreview.delta.toLocaleString('pt-BR')} AT
                            </span>
                          )}
                        </>
                      )}
                    </div>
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
