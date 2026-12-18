import React from 'react';
import {
  EQUIPMENT_PROPERTY_MAP,
  EQUIPMENT_SETS,
  canSlotHaveStoneAndCards,
  findStonePropertyById,
  formatEquipStatValue,
  getAncestralPropertyRollGrade,
  getEquipmentRarityMeta,
  getFortificationStatBonus,
  getStoneLevelStyle,
  inferEquipmentRarity,
  inferEquipmentSetId,
} from '../../constants/equipmentSystem';
import {
  VISUAL_EXTRA_PROPERTY_LABELS,
  VISUAL_SETS,
  inferVisualSetId,
} from '../../constants/visualCatalog';

export function EquipmentHoverTooltip({
  item,
  slotKey,
  slotLabel,
  setCounts,
  crossGradeOverrides,
  isVisual = false,
  align = 'right',
}) {
  if (!item) return null;

  const rarityId = inferEquipmentRarity(item);
  const rarityMeta = getEquipmentRarityMeta(rarityId);
  const rawSetId = isVisual ? inferVisualSetId(item) : inferEquipmentSetId(item);
  const setId = (rawSetId && crossGradeOverrides?.[rawSetId]) || rawSetId;
  const setDef = setId ? (isVisual ? VISUAL_SETS[setId] : EQUIPMENT_SETS[setId]) : null;
  const setEquippedCount = setId ? setCounts?.[setId] || 0 : 0;

  const fortifiable = !isVisual && canSlotHaveStoneAndCards(slotKey);
  const hasStone =
    fortifiable && (Boolean(item.stone && typeof item.stone === 'object') || Number(item.enhancement) > 0);
  const stoneLevel = hasStone ? Number(item.stone?.level ?? item.enhancement) || 0 : 0;
  const stoneStyle = hasStone ? getStoneLevelStyle(stoneLevel) : null;
  const stoneBonus = hasStone ? getFortificationStatBonus(slotKey, stoneLevel, rarityId) : null;
  const stoneProp = hasStone
    ? findStonePropertyById(slotKey, rarityId, item.stone?.propertyId)
    : null;
  const hasAncestral18 = hasStone && rarityId === 'ancestral' && stoneLevel >= 18;

  const baseAttack = Number(item.stats?.attack) || 0;
  const baseDefense = Number(item.stats?.defense) || 0;
  const baseHp = Number(item.stats?.hp) || 0;

  const displayAttack = baseAttack + (stoneBonus?.statKey === 'attack' ? stoneBonus.value : 0);
  const displayDefense = baseDefense + (stoneBonus?.statKey === 'defense' ? stoneBonus.value : 0);
  const displayHp = baseHp + (stoneBonus?.statKey === 'hp' ? stoneBonus.value : 0);

  const activeProps = Array.isArray(item.properties)
    ? item.properties.slice(0, isVisual ? 10 : rarityMeta.propertySlots).filter((p) => p && p.key)
    : [];

  const cardSlots = fortifiable
    ? Array.from({ length: rarityMeta.cardSlots }, (_, idx) => item.cards?.[idx] || null)
    : [];

  const positionClass =
    align === 'left'
      ? 'right-full mr-3 top-0'
      : 'left-full ml-3 top-0';

  const formatPropLine = (prop) => {
    if (prop.label) return prop.label;
    const extra = VISUAL_EXTRA_PROPERTY_LABELS[prop.key];
    if (extra) {
      const sign = extra.signedNegative ? '-' : '+ ';
      const valStr = extra.isPercent
        ? `${Number(prop.value).toFixed(2)}%`
        : Math.round(Number(prop.value) || 0).toLocaleString('pt-BR');
      return `${extra.label} ${sign}${valStr}`;
    }
    const def = EQUIPMENT_PROPERTY_MAP[prop.key];
    return `${def?.label || prop.key} + ${formatEquipStatValue(prop.key, prop.value)}`;
  };

  return (
    <div
      className={`pointer-events-none hidden lg:flex absolute z-50 ${positionClass} gap-1.5 w-max max-w-[660px] text-left`}
    >
      {/* COLUNA ESQUERDA: DETALHES DO EQUIPAMENTO */}
      <div className="w-[300px] rounded-xl border border-zinc-700/90 bg-[#080d19]/96 backdrop-blur-md shadow-2xl shadow-black/80 overflow-hidden">
        {/* Cabeçalho com nome e raridade */}
        <div className="px-3.5 py-2.5 bg-[#0c1426] border-b border-zinc-800/90">
          <div className={`text-sm font-bold leading-snug ${rarityMeta.textClass}`}>
            {hasStone && (
              <span className={`font-mono font-black mr-1 ${stoneStyle.textClass}`}>
                (+{stoneLevel})
              </span>
            )}
            {item.name}
          </div>
          <div className="mt-1 flex items-center justify-between text-xs">
            <span className="text-zinc-400">
              {slotLabel}
              {isVisual && item.season ? ` • ${item.season}ª Temporada` : ''}
            </span>
            <span className={`px-1.5 py-0.5 rounded border text-[11px] font-bold ${rarityMeta.badgeClass}`}>
              {rarityMeta.label}
            </span>
          </div>
        </div>

        <div className="p-3 space-y-2.5 text-xs">
          {/* Atributos Base + Fortificação (oculto em itens visuais sem status base) */}
          {!item.noBaseStats && (
            <div className="space-y-1 border-b border-zinc-800/80 pb-2">
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">Ataque</span>
                <span className="font-mono font-bold text-zinc-100">
                  {displayAttack.toLocaleString('pt-BR')}
                  {stoneBonus?.statKey === 'attack' && stoneBonus.value > 0 && (
                    <span className="text-emerald-300 ml-1">(+{stoneBonus.value.toLocaleString('pt-BR')})</span>
                  )}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">Defesa</span>
                <span className="font-mono font-bold text-zinc-100">
                  {displayDefense.toLocaleString('pt-BR')}
                  {stoneBonus?.statKey === 'defense' && stoneBonus.value > 0 && (
                    <span className="text-emerald-300 ml-1">(+{stoneBonus.value.toLocaleString('pt-BR')})</span>
                  )}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">HP</span>
                <span className="font-mono font-bold text-zinc-100">
                  {displayHp.toLocaleString('pt-BR')}
                  {stoneBonus?.statKey === 'hp' && stoneBonus.value > 0 && (
                    <span className="text-emerald-300 ml-1">(+{stoneBonus.value.toLocaleString('pt-BR')})</span>
                  )}
                </span>
              </div>
            </div>
          )}

          {/* Slots de Cartas */}
          {fortifiable && (
            <div className="space-y-1 border-b border-zinc-800/80 pb-2">
              {cardSlots.map((card, idx) => {
                const cardStats = Array.isArray(card?.stats)
                  ? card.stats.filter((s) => s && s.key && Number(s.value) > 0)
                  : [];
                return (
                  <div key={idx} className="flex items-start gap-1.5">
                    <span className={`text-[11px] mt-0.5 ${cardStats.length > 0 ? 'text-sky-400' : 'text-zinc-600'}`}>
                      ▣
                    </span>
                    {cardStats.length > 0 ? (
                      <div className="space-y-0.5 leading-tight">
                        {cardStats.map((st, sIdx) => {
                          const def = EQUIPMENT_PROPERTY_MAP[st.key];
                          return (
                            <div key={sIdx} className="text-zinc-200">
                              {def?.label || st.key} +{formatEquipStatValue(st.key, st.value)}
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <span className="text-zinc-500 italic">Sem Carta</span>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Propriedades */}
          {!(item.noProperties || ((slotKey === 'colar' || slotKey === 'tornozeleira') && activeProps.length === 0)) && (
            <div className="space-y-1">
              <div className="text-[11px] font-bold text-zinc-300">
                {item.fixedProperties
                  ? '[Propriedade] (Fixa)'
                  : `[Propriedade] (${activeProps.length}/${rarityMeta.propertySlots})`}
              </div>
              {activeProps.length === 0 ? (
                <div className="text-zinc-500 italic">Nenhuma propriedade configurada</div>
              ) : (
                <div className="space-y-0.5">
                  {activeProps.map((prop, idx) => {
                    const rollGrade =
                      rarityId === 'ancestral'
                        ? getAncestralPropertyRollGrade(prop.key, prop.value, slotKey)
                        : null;
                    return (
                      <div
                        key={`${prop.key}_${idx}`}
                        className={rollGrade ? `${rollGrade.textClass} font-medium` : 'text-sky-300 font-medium'}
                      >
                        {formatPropLine(prop)}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Propriedade de Fortificação */}
          {fortifiable && (stoneProp || hasAncestral18) && (
            <div className="space-y-1 border-t border-zinc-800/80 pt-2">
              <div className="text-[11px] font-bold text-zinc-300">[Propriedade de Fortificação]</div>
              {stoneProp && (
                <div className="flex items-center gap-1.5 text-sky-300">
                  <span className="text-sky-400">◆</span>
                  <span>{stoneProp.label}</span>
                </div>
              )}
              {hasAncestral18 && (
                <div className="flex items-center gap-1.5 text-amber-300 font-semibold">
                  <span className="text-sky-400">◆</span>
                  <span>Dano Crítico + 3.00% (18Fortificar)</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* COLUNA DIREITA: EFEITO DE CONJUNTO */}
      {setDef && (
        <div className="w-[290px] rounded-xl border border-zinc-700/90 bg-[#080d19]/96 backdrop-blur-md shadow-2xl shadow-black/80 overflow-hidden self-start">
          <div className="px-3.5 py-2.5 bg-[#0c1426] border-b border-zinc-800/90 flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-amber-300 truncate">{setDef.name}</span>
            <span className="text-[11px] font-mono font-bold text-zinc-300 shrink-0">
              {setEquippedCount}/{setDef.maxPieces}
            </span>
          </div>
          <div className="p-3 space-y-1 text-[11px]">
            {setDef.bonuses.map((tier) => {
              const active = setEquippedCount >= tier.pieces;
              return (
                <div
                  key={tier.pieces}
                  className={`flex items-start justify-between gap-2 ${
                    active ? 'text-amber-300 font-semibold' : 'text-zinc-500'
                  }`}
                >
                  <span className="shrink-0 font-mono">{tier.pieces} Peça(s):</span>
                  <span className="text-right leading-tight">{tier.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
