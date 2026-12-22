import React, { useEffect, useMemo, useState } from 'react';
import { getCatalogItemsForSlot } from '../../constants/equipmentCatalog';
import {
  getUiRarityFrameSrc,
  resolveEquipmentImageSrc,
} from '../../constants/equipmentImages';
import {
  EQUIPMENT_PROPERTY_MAP,
  EQUIPMENT_RARITY_LIST,
  formatEquipStatValue,
  getAllowedPropertiesForItem,
  getEquipmentRarityMeta,
  inferEquipmentRarity,
} from '../../constants/equipmentSystem';

import {
  VISUAL_SETS,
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
    category === 'equipment' || category === 'pet'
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
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customRarity, setCustomRarity] = useState('epico');
  const [customSetId, setCustomSetId] = useState('');
  const [customImage, setCustomImage] = useState('');
  const [customStats, setCustomStats] = useState({ attack: '', defense: '', hp: '' });
  const [customProps, setCustomProps] = useState(() =>
    Array.from({ length: 5 }, () => ({ key: '', value: '' }))
  );

  useEffect(() => {
    if (open) {
      setQuery('');
      setShowCustomForm(false);
      setCustomName('');
      setCustomRarity('epico');
      setCustomSetId('');
      setCustomImage('');
      setCustomStats({ attack: '', defense: '', hp: '' });
      setCustomProps(Array.from({ length: 5 }, () => ({ key: '', value: '' })));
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

  const availableImages = useMemo(() => {
    if (!open || (category !== 'equipment' && category !== 'visual')) return [];
    const seen = new Map();
    for (const item of catalogItems) {
      const src =
        category === 'equipment'
          ? resolveEquipmentImageSrc(item, slotKey, characterId)
          : resolveVisualImageSrc(item);
      if (src && !seen.has(src)) {
        seen.set(src, { src, label: item.name });
      }
    }
    return Array.from(seen.values());
  }, [open, category, slotKey, characterId, catalogItems]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return catalogItems;
    return catalogItems.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        (item.tier && item.tier.toLowerCase().includes(q))
    );
  }, [catalogItems, query]);

  const customRarityMeta = getEquipmentRarityMeta(customRarity);
  const customOptions = getAllowedPropertiesForItem(category === 'equipment' ? { rarity: customRarity } : null);
  const supportsGradeAndProps = category === 'equipment' || category === 'visual';

  const customDraftItem = useMemo(() => {
    const trimmed = customName.trim();
    if (!trimmed) return null;
    const stats = {};
    for (const k of ['attack', 'defense', 'hp']) {
      const n = Number(customStats[k]);
      if (Number.isFinite(n) && n > 0) stats[k] = Math.round(n);
    }
    const maxProps = supportsGradeAndProps ? customRarityMeta.propertySlots : 0;
    const properties = customProps
      .slice(0, maxProps)
      .filter((p) => p.key && Number(p.value) > 0)
      .map((p) => {
        const def = EQUIPMENT_PROPERTY_MAP[p.key];
        const num = Number(p.value);
        return {
          key: p.key,
          value: def?.isPercent ? Number(num.toFixed(2)) : Math.round(num),
        };
      });

    return {
      id: `custom_${category}_${slotKey}_${Date.now()}`,
      name: trimmed,
      tier: supportsGradeAndProps ? customRarityMeta.label : 'Personalizado',
      rarity: supportsGradeAndProps ? customRarity : undefined,
      isCustom: true,
      ...(category === 'visual' && customSetId
        ? { setId: customSetId, season: VISUAL_SETS[customSetId].season }
        : {}),
      ...(customImage ? { image: customImage } : {}),
      stats,
      ...(properties.length > 0 ? { properties } : {}),
    };
  }, [customName, customSetId, customImage, customStats, customProps, customRarity, customRarityMeta, supportsGradeAndProps, category, slotKey]);

  const customTaPreview = useMemo(() => {
    if (!open || !showCustomForm || !customDraftItem || typeof getDeltaTotalAttack !== 'function') {
      return null;
    }
    return getDeltaTotalAttack(customDraftItem);
  }, [open, showCustomForm, customDraftItem, getDeltaTotalAttack]);

  if (!open) return null;

  const handleCustomSubmit = (e) => {
    e.preventDefault();
    if (!customDraftItem) return;
    onSelect(customDraftItem);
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

          <div className="pt-2 border-t border-zinc-800/80 space-y-2.5">
            <button
              type="button"
              onClick={() => setShowCustomForm((v) => !v)}
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl border border-indigo-500/35 bg-indigo-950/20 hover:bg-indigo-950/35 text-xs font-semibold text-indigo-200 transition-colors"
            >
              <span>✨ Criar item personalizado (grade, status e propriedades)</span>
              <span className="font-mono text-[10px]">{showCustomForm ? '▲ Ocultar' : '▼ Abrir'}</span>
            </button>

            {showCustomForm && (
              <form
                onSubmit={handleCustomSubmit}
                className="rounded-xl border border-zinc-800 bg-zinc-950/85 p-3.5 space-y-3"
              >
                <div className="space-y-1">
                  <label className="block text-[11px] uppercase tracking-wider text-zinc-400 font-semibold">
                    Nome do item
                  </label>
                  <input
                    type="text"
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    placeholder={`Ex.: ${slotLabel} personalizado...`}
                    className="w-full bg-zinc-900 border border-zinc-800 hover:border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
                  />
                </div>

                {category === 'visual' && (
                  <label className="block space-y-1.5">
                    <span className="text-[11px] uppercase tracking-wider text-zinc-400 font-semibold">
                      Temporada do bônus de conjunto
                    </span>
                    <select
                      value={customSetId}
                      onChange={(e) => setCustomSetId(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-100"
                    >
                      <option value="">Sem bônus de conjunto</option>
                      {Object.values(VISUAL_SETS).map((set) => (
                        <option key={set.id} value={set.id}>{set.name}</option>
                      ))}
                    </select>
                  </label>
                )}

                {availableImages.length > 0 && (
                  <div className="space-y-1.5">
                    <label className="block text-[11px] uppercase tracking-wider text-zinc-400 font-semibold">
                      Imagem do item (opcional)
                    </label>
                    <div className="flex flex-wrap items-center gap-1.5 max-h-28 overflow-y-auto p-1 rounded-lg bg-zinc-900/60 border border-zinc-800/80">
                      <button
                        type="button"
                        onClick={() => setCustomImage('')}
                        title="Sem imagem"
                        className={`h-10 px-2 rounded-lg border text-[11px] font-semibold transition-all ${
                          !customImage
                            ? 'border-indigo-400 bg-indigo-500/20 text-indigo-100'
                            : 'border-zinc-800 bg-zinc-950/70 text-zinc-400 hover:text-zinc-200 hover:border-zinc-700'
                        }`}
                      >
                        Nenhuma
                      </button>
                      {availableImages.map((imgOpt) => {
                        const isPicked = customImage === imgOpt.src;
                        return (
                          <button
                            key={imgOpt.src}
                            type="button"
                            onClick={() => setCustomImage(imgOpt.src)}
                            title={imgOpt.label}
                            className={`w-10 h-10 rounded-lg border p-1 flex items-center justify-center transition-all ${
                              isPicked
                                ? 'border-indigo-400 bg-indigo-500/25 ring-2 ring-indigo-400/50'
                                : 'border-zinc-800 bg-zinc-950/80 hover:border-zinc-600'
                            }`}
                          >
                            <img
                              src={imgOpt.src}
                              alt={imgOpt.label}
                              loading="lazy"
                              className="w-full h-full object-contain"
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {supportsGradeAndProps && (
                  <div className="space-y-1.5">
                    <label className="block text-[11px] uppercase tracking-wider text-zinc-400 font-semibold">
                      Grade / Raridade
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                      {EQUIPMENT_RARITY_LIST.map((r) => {
                        const active = customRarity === r.id;
                        return (
                          <button
                            key={r.id}
                            type="button"
                            onClick={() => {
                              setCustomRarity(r.id);
                              if (category === 'equipment' && r.id !== 'ancestral') {
                                setCustomProps(rows => rows.map(row =>
                                  row.key === 'backAttackDmg' ? { key: '', value: '' } : row
                                ));
                              }
                            }}
                            className={`px-2 py-1.5 rounded-lg border text-xs font-semibold transition-all text-center ${
                              active
                                ? `${r.badgeClass} shadow-xs`
                                : 'bg-zinc-900/70 border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:border-zinc-700'
                            }`}
                          >
                            <div>{r.label}</div>
                            <div className="text-[10px] font-mono opacity-80">
                              {r.propertySlots}p • {r.cardSlots}c
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="block text-[11px] uppercase tracking-wider text-zinc-400 font-semibold">
                    Status Base (opcional)
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { key: 'attack', label: 'Ataque' },
                      { key: 'defense', label: 'Defesa' },
                      { key: 'hp', label: 'HP' },
                    ].map((st) => (
                      <div key={st.key}>
                        <span className="block text-[10px] text-zinc-400 mb-0.5">{st.label}</span>
                        <input
                          type="number"
                          min="0"
                          value={customStats[st.key]}
                          onChange={(e) =>
                            setCustomStats((prev) => ({ ...prev, [st.key]: e.target.value }))
                          }
                          placeholder="0"
                          className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs font-mono text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {supportsGradeAndProps && (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-[11px] uppercase tracking-wider text-zinc-400 font-semibold">
                        Propriedades ({customRarityMeta.propertySlots} slots — {customRarityMeta.label})
                      </label>
                    </div>
                    <div className="space-y-1.5">
                      {Array.from({ length: customRarityMeta.propertySlots }, (_, idx) => {
                        const row = customProps[idx] || { key: '', value: '' };
                        const def = row.key ? EQUIPMENT_PROPERTY_MAP[row.key] : null;
                        return (
                          <div key={idx} className="grid grid-cols-[1fr_110px] gap-2 items-center">
                            <select
                              value={row.key}
                              onChange={(e) => {
                                const nextKey = e.target.value;
                                setCustomProps((prev) => {
                                  const next = [...prev];
                                  next[idx] = { key: nextKey, value: nextKey ? prev[idx]?.value || '' : '' };
                                  return next;
                                });
                              }}
                              className="bg-zinc-900 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
                            >
                              <option value="">— Propriedade {idx + 1} —</option>
                              {customOptions.map((opt) => (
                                <option key={opt.key} value={opt.key}>
                                  {opt.label} {opt.isPercent ? '(%)' : ''}
                                </option>
                              ))}
                            </select>
                            <div className="flex items-center gap-1">
                              <input
                                type="number"
                                min="0"
                                step={def?.isPercent ? '0.01' : '1'}
                                disabled={!row.key}
                                value={row.value}
                                onChange={(e) =>
                                  setCustomProps((prev) => {
                                    const next = [...prev];
                                    next[idx] = { ...next[idx], value: e.target.value };
                                    return next;
                                  })
                                }
                                placeholder="0"
                                className="w-full bg-zinc-900 border border-zinc-800 disabled:opacity-40 rounded-lg px-2 py-1.5 text-right text-xs font-mono text-amber-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
                              />
                              {def?.isPercent && (
                                <span className="text-xs font-mono text-zinc-400">%</span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {category === 'equipment' && (
                  <p className="text-[11px] text-zinc-400">
                    Após equipar, você também pode adicionar <strong className="text-zinc-200">Cartas</strong>,{' '}
                    <strong className="text-zinc-200">Pedra</strong> e editar propriedades pelo hover do slot.
                  </p>
                )}

                <div className="flex items-center justify-between gap-2 pt-1">
                  <div>
                    {customTaPreview && customTaPreview.delta !== 0 && (
                      <span
                        className={`text-xs font-mono font-bold px-2 py-1 rounded border ${
                          customTaPreview.delta > 0
                            ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                            : 'bg-rose-500/15 border-rose-400/40 text-rose-300'
                        }`}
                      >
                        {customTaPreview.delta > 0 ? '+' : ''}
                        {customTaPreview.delta.toLocaleString('pt-BR')} AT
                      </span>
                    )}
                  </div>
                  <button
                    type="submit"
                    disabled={!customName.trim()}
                    className="px-4 py-2 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white transition-colors shrink-0"
                  >
                    Equipar personalizado
                  </button>
                </div>
              </form>
            )}
          </div>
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
