import React, { useEffect, useState } from 'react';
import {
  EQUIPMENT_PROPERTY_MAP,
  formatEquipStatValue,
} from '../../constants/equipmentSystem';
import { getCardSlotGroupLabel } from '../../constants/monsterCardsCatalog';

const COMPACT_STAT_LABEL = {
  attack: 'Ataque',
  defense: 'Defesa',
  hp: 'Vitalidade',
  specialAttack: 'Atq. Especial',
  critChance: 'Acerto Crítico',
  critDamage: 'Dano Crítico',
  mpRecovery: 'Recup. MP/AP',
  contaminationResist: 'Resist. Contam.',
};

function formatCardStatShort(st) {
  if (!st || !st.key) return '';
  const label = COMPACT_STAT_LABEL[st.key] || EQUIPMENT_PROPERTY_MAP[st.key]?.label || st.key;
  return `${label} +${formatEquipStatValue(st.key, st.value)}`;
}

/**
 * Renderiza a carta de monstro no estilo exato do jogo usando o frame real em /public/cards/<image>
 * com Nome, Status e Origem posicionados nas faixas da carta.
 */
export function MonsterCardVisual({ card, selected = false, compact = false, onClick }) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [card?.image]);

  const validStats = (card?.stats || []).filter((s) => s && s.key && Number(s.value) > 0);
  const slotBadge = card?.slotGroup ? getCardSlotGroupLabel(card.slotGroup) : '';
  const hasImage = Boolean(card?.image) && !imgFailed;

  const Wrapper = onClick ? 'button' : 'div';
  const wrapperProps = onClick
    ? { type: 'button', onClick }
    : {};

  return (
    <Wrapper
      {...wrapperProps}
      title={
        card
          ? `${card.name}${card.nameEn ? ` (${card.nameEn})` : ''}\n${validStats.map(formatCardStatShort).join(' | ')}\nOrigem: ${card.origin || '—'}`
          : ''
      }
      className={`group relative w-full aspect-[212/296] rounded-lg overflow-hidden text-left transition-all select-none ${
        selected
          ? 'ring-2 ring-amber-400 shadow-lg shadow-amber-500/25 scale-[1.02]'
          : onClick
            ? 'ring-1 ring-zinc-700/80 hover:ring-amber-300/90 hover:scale-[1.02]'
            : 'ring-1 ring-zinc-700/80'
      }`}
    >
      {hasImage ? (
        <>
          <img
            src={`./cards/${card.image}`}
            alt={card.name}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-fill block"
          />

          {/* Faixa superior: Nome da Carta */}
          <div className="absolute top-[5.8%] left-[9%] right-[9%] h-[10.5%] flex items-center px-1">
            <span
              className={`${
                compact ? 'text-[8px]' : 'text-[10px]'
              } font-extrabold text-zinc-950 leading-none truncate drop-shadow-[0_1px_0_rgba(255,255,255,0.45)]`}
            >
              {card.name}
            </span>
          </div>

          {/* Faixa intermediária: Status da Carta (1 ou 2 linhas) */}
          <div className="absolute top-[63.5%] left-[9%] right-[12%] h-[15.5%] flex flex-col justify-center px-1 gap-0.5">
            {validStats.slice(0, 2).map((st, idx) => (
              <span
                key={idx}
                className={`${
                  compact ? 'text-[7.5px]' : 'text-[9.5px]'
                } font-extrabold leading-tight truncate ${
                  st.key === 'contaminationResist'
                    ? 'text-teal-950'
                    : 'text-zinc-950'
                } drop-shadow-[0_1px_0_rgba(255,255,255,0.35)]`}
              >
                {formatCardStatShort(st)}
              </span>
            ))}
          </div>

          {/* Caixa branca inferior esquerda: Origem / Onde conseguir */}
          {!compact && (
            <div className="absolute top-[81.5%] left-[9.5%] right-[25%] h-[12%] flex items-center px-1">
              <span className="text-[8.5px] font-semibold text-zinc-800 leading-tight line-clamp-2">
                {card.origin || '—'}
              </span>
            </div>
          )}

          {/* Badge discreto de ID */}
          {!compact && card.id && (
            <span className="absolute top-[17.5%] right-[8%] px-1 py-0.2 rounded bg-black/65 text-[8.5px] font-mono font-bold text-zinc-200">
              #{card.id}
            </span>
          )}
        </>
      ) : (
        /* Fallback estilizado para cartas sem imagem local (774–820 ou customizada) */
        <div className="w-full h-full bg-gradient-to-b from-[#1a243d] via-[#10182b] to-[#0a0f1c] border border-amber-400/35 p-2 flex flex-col justify-between">
          <div className="rounded bg-amber-500/20 border border-amber-400/40 px-1.5 py-1 flex items-center justify-between gap-1">
            <span className="text-[10px] font-bold text-amber-200 truncate">
              {card?.name || 'Carta'}
            </span>
            {card?.id && (
              <span className="text-[8.5px] font-mono text-amber-300/80 shrink-0">
                #{card.id}
              </span>
            )}
          </div>

          <div className="flex-1 flex flex-col items-center justify-center text-center px-1 gap-1">
            {slotBadge && (
              <span className="text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-zinc-900/90 border border-zinc-700/80 text-zinc-300">
                {slotBadge}
              </span>
            )}
            <div className="space-y-0.5 w-full">
              {validStats.length > 0 ? (
                validStats.map((st, idx) => (
                  <div
                    key={idx}
                    className={`text-[10px] font-mono font-bold truncate ${
                      st.key === 'contaminationResist' ? 'text-cyan-300' : 'text-emerald-300'
                    }`}
                  >
                    {formatCardStatShort(st)}
                  </div>
                ))
              ) : (
                <div className="text-[9.5px] text-zinc-500 italic">Sem status</div>
              )}
            </div>
          </div>

          <div className="rounded bg-zinc-950/90 border border-zinc-800 px-1.5 py-1 text-[9px] text-zinc-300 truncate">
            {card?.origin || '—'}
          </div>
        </div>
      )}
    </Wrapper>
  );
}
