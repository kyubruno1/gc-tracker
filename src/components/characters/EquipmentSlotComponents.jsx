import React, { useEffect, useState } from 'react';
import { EquipmentHoverTooltip } from './EquipmentHoverTooltip';
import { InterfaceContext } from '../InterfaceContext';
import {
  getUiRarityFrameSrc,
  resolveEquipmentImageSrc,
} from '../../constants/equipmentImages';
import {
  canItemEditProperties,
  getPerfectPropertyVariant,
  DEFAULT_EQUIPMENT_PREFS,
  canSlotHaveStoneAndCards,
  getEquipmentRarityMeta,
  getStoneLevelStyle,
  inferEquipmentRarity,
} from '../../constants/equipmentSystem';
import { getTitleRarityMeta } from '../../constants/titlesCatalog';
import { resolveVisualImageSrc } from '../../constants/visualCatalog';

export function SubTabIcon({ id }) {
  switch (id) {
    case 'equipment':
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M14.5 4.5l5 5-9.5 9.5H5v-5l9.5-9.5z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 20l4-4" />
        </svg>
      );
    case 'visual':
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M16 4l4 3-2 4-2-1v10H8V10l-2 1-2-4 4-3 2 2h4l2-2z"
          />
        </svg>
      );
    case 'pet':
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor">
          <circle cx="7.5" cy="9" r="1.8" />
          <circle cx="11" cy="6.5" r="1.8" />
          <circle cx="14.8" cy="7.5" r="1.8" />
          <circle cx="17.5" cy="11" r="1.7" />
          <path d="M12 11.5c-2.6 0-4.5 1.8-4.5 3.9 0 1.4 1.1 2.6 2.5 2.6h4c1.4 0 2.5-1.2 2.5-2.6 0-2.1-1.9-3.9-4.5-3.9z" />
        </svg>
      );
    case 'awakening':
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 2l2.6 6.4L21 11l-6.4 2.6L12 20l-2.6-6.4L3 11l6.4-2.6L12 2z"
          />
        </svg>
      );
    case 'chase':
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2">
          <polygon points="12,3 21,12 12,21 3,12" strokeLinejoin="round" />
          <circle cx="12" cy="12" r="2.2" fill="currentColor" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 3l7 3v6c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V6l7-3z"
          />
        </svg>
      );
  }
}

export function SlotIcon({ slotKey, className = 'w-5 h-5' }) {
  const common = {
    viewBox: '0 0 24 24',
    className,
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '1.7',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  };

  switch (slotKey) {
    case 'elmo':
      return (
        <svg {...common}>
          <path d="M5 13a7 7 0 0 1 14 0v4l-3 2H8l-3-2v-4z" />
          <path d="M9 13h6M12 6v7" />
        </svg>
      );
    case 'cota':
      return (
        <svg {...common}>
          <path d="M16 4l4 3-2 4-2-1v10H8V10l-2 1-2-4 4-3 2 2h4l2-2z" />
        </svg>
      );
    case 'calca':
      return (
        <svg {...common}>
          <path d="M7 4h10l1 16h-4l-2-9-2 9H6L7 4z" />
        </svg>
      );
    case 'luva':
      return (
        <svg {...common}>
          <path d="M8 12V6a1 1 0 0 1 2 0v4m0-5a1 1 0 0 1 2 0v5m0-4a1 1 0 0 1 2 0v4m0-3a1 1 0 0 1 2 0v6a5 5 0 0 1-5 5h-1a4 4 0 0 1-4-4v-3a1 1 0 0 1 2 0z" />
        </svg>
      );
    case 'bota':
      return (
        <svg {...common}>
          <path d="M8 4h5v9l4 2a2 2 0 0 1 1 1.7V19H7a1 1 0 0 1-1-1v-2l2-3V4z" />
        </svg>
      );
    case 'capa':
      return (
        <svg {...common}>
          <path d="M8 4h8l3 15-7-2-7 2L8 4z" />
          <path d="M9 7h6" />
        </svg>
      );
    case 'traje':
      return (
        <svg {...common}>
          <path d="M9 4l3 2 3-2 4 3-2 4-2-1v10H9V10l-2 1-2-4 4-3z" />
          <path d="M12 6v14" />
        </svg>
      );
    case 'arma':
    case 'arma1':
    case 'arma2':
    case 'arma3':
    case 'arma4':
      return (
        <svg {...common}>
          <path d="M14.5 4.5l5 5-9.5 9.5H5v-5l9.5-9.5z" />
          <path d="M4 20l4-4" />
        </svg>
      );
    case 'title':
      return (
        <svg {...common}>
          <circle cx="12" cy="9" r="5" />
          <path d="M9.5 13.5L8 21l4-2 4 2-1.5-7.5" />
        </svg>
      );
    case 'diadema':
      return (
        <svg {...common}>
          <path d="M4 16l2-8 6 4 6-4 2 8H4z" />
        </svg>
      );
    case 'mascara':
      return (
        <svg {...common}>
          <path d="M3 10c3-3 15-3 18 0-1 5-4 7-9 5-5 2-8 0-9-5z" />
          <circle cx="8.5" cy="11" r="1.2" />
          <circle cx="15.5" cy="11" r="1.2" />
        </svg>
      );
    case 'asas':
      return (
        <svg {...common}>
          <path d="M12 13C9 7 4 6 3 9c1 4 4 6 9 6s8-2 9-6c-1-3-6-2-9 4z" />
        </svg>
      );
    case 'facas':
      return (
        <svg {...common}>
          <path d="M5 19l11-11 3 3-11 11H5v-3z" />
          <path d="M13 5l6 6" />
        </svg>
      );
    case 'escudos':
      return (
        <svg {...common}>
          <path d="M12 3l7 3v6c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V6l7-3z" />
        </svg>
      );
    case 'anel':
      return (
        <svg {...common}>
          <circle cx="12" cy="14" r="5" />
          <path d="M9.5 8.5L12 5l2.5 3.5" />
        </svg>
      );
    case 'colar':
      return (
        <svg {...common}>
          <path d="M6 6a6 6 0 0 0 12 0" />
          <polygon points="12,13 14.5,16.5 12,20 9.5,16.5" />
        </svg>
      );
    case 'tornozeleira':
      return (
        <svg {...common}>
          <ellipse cx="12" cy="13" rx="7" ry="4" />
          <circle cx="12" cy="17" r="1.5" />
        </svg>
      );
    case 'brinco':
      return (
        <svg {...common}>
          <path d="M12 4a2.5 2.5 0 0 1 2.5 2.5c0 1.4-2.5 2.5-2.5 4" />
          <polygon points="12,11 15,15.5 12,20 9,15.5" />
        </svg>
      );
    case 'piercing':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="5" />
          <circle cx="12" cy="12" r="1.5" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <rect x="6" y="6" width="12" height="12" rx="3" />
        </svg>
      );
  }
}

export function TrashIcon({ className = 'w-3.5 h-3.5' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M3 6h18" />
      <path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6" />
      <path d="M14 11v6" />
    </svg>
  );
}

export function EquipmentSlotButton({
  slotKey,
  label,
  item,
  characterId,
  onClick,
  onClear,
  charAccent,
  disabled = false,
  compact = false,
  enableCustomize = false,
  prefs = DEFAULT_EQUIPMENT_PREFS,
  isVisual = false,
  onOpenCards,
  onOpenStone,
  onOpenProperties,
  setCounts,
  crossGradeOverrides,
  tooltipAlign = 'right',
}) {
  const [hovered, setHovered] = useState(false);
  const [imgErr, setImgErr] = useState(false);

  const equipImgSrc = item
    ? isVisual
      ? resolveVisualImageSrc(item)
      : enableCustomize
      ? resolveEquipmentImageSrc(item, slotKey, characterId)
      : null
    : null;

  useEffect(() => {
    setImgErr(false);
  }, [equipImgSrc]);

  const sizeClass = compact
    ? 'w-[68px] h-[56px] sm:w-[76px] sm:h-[60px]'
    : 'w-[74px] h-[68px] sm:w-[82px] sm:h-[72px]';

  if (disabled) {
    return (
      <div
        title={`${label} (desativado)`}
        className={`${sizeClass} rounded-xl border border-dashed border-zinc-800/70 bg-[#090d16]/45 flex flex-col items-center justify-center gap-1 text-zinc-700 select-none`}
      >
        <span className="text-[11px] font-medium text-center leading-tight px-1 opacity-60">
          {label}
        </span>
      </div>
    );
  }

  const equipped = Boolean(item);
  const showVisualStyle = enableCustomize || isVisual;
  const rarityId = equipped && showVisualStyle ? inferEquipmentRarity(item) : null;
  const rarityMeta = rarityId ? getEquipmentRarityMeta(rarityId) : null;
  const uiFrameSrc = rarityId ? getUiRarityFrameSrc(rarityId, 'slot') : null;
  const showEquipImg = Boolean(equipped && equipImgSrc && !imgErr);
  const fortifiable = enableCustomize && !isVisual && canSlotHaveStoneAndCards(slotKey);
  const hasStone =
    fortifiable && (Boolean(item?.stone && typeof item.stone === 'object') || Number(item?.enhancement) > 0);
  const stoneLevel = hasStone ? Number(item?.stone?.level ?? item?.enhancement) || 0 : 0;
  const stoneStyle = hasStone ? getStoneLevelStyle(stoneLevel) : null;

  // Indicadores discretos direto no slot: cartas preenchidas e propriedades incompletas
  const totalCardSlots = equipped && fortifiable && rarityMeta ? rarityMeta.cardSlots : 0;
  const filledCardCount =
    totalCardSlots > 0 && Array.isArray(item.cards)
      ? item.cards
          .slice(0, totalCardSlots)
          .filter(
            (c) =>
              c &&
              ((Array.isArray(c.stats) && c.stats.some((s) => s && s.key && Number(s.value) > 0)) ||
                Boolean(c.cardId))
          ).length
      : 0;

  const editableProps = equipped && enableCustomize && !isVisual && canItemEditProperties(slotKey, item);
  const variant = editableProps ? getPerfectPropertyVariant(item, slotKey, prefs) : null;
  const starLabel = variant === 'bis'
    ? `Propriedades BiS · ${rarityMeta.label}`
    : '5 propriedades completas';
  const filledPropCount =
    editableProps && Array.isArray(item.properties) && rarityMeta
      ? item.properties.slice(0, rarityMeta.propertySlots).filter((p) => p && p.key).length
      : 0;
  const hasIncompleteProps =
    Boolean(editableProps && rarityMeta && filledPropCount < rarityMeta.propertySlots);

  return (
    <div
      className="relative"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <button
        type="button"
        onClick={onClick}
        title={
          equipped
            ? `${label}: ${item.name} (clique para trocar)`
            : `Clique para equipar ${label}`
        }
        style={
          equipped
            ? rarityMeta
              ? { boxShadow: `0 0 18px -5px ${rarityMeta.glowHex}aa` }
              : {
                  borderColor: `${charAccent}aa`,
                  boxShadow: `0 0 18px -6px ${charAccent}88`,
                }
            : undefined
        }
        className={`group relative ${sizeClass} rounded-xl border-2 backdrop-blur-sm transition-all flex flex-col items-center justify-center ${
          showEquipImg ? 'p-1' : 'px-1.5 py-1'
        } text-center ${
          equipped
            ? rarityMeta
              ? `${uiFrameSrc ? 'border-white/20' : `bg-gradient-to-br ${rarityMeta.bgClass} ${rarityMeta.borderClass}`} text-zinc-100 hover:brightness-110`
              : 'bg-[#12192b]/90 hover:bg-[#172138]/95 text-zinc-100'
            : 'border-zinc-800/90 bg-[#0b101d]/75 text-zinc-500 hover:border-zinc-600 hover:text-zinc-200 hover:bg-[#111827]/85'
        }`}
      >
        {/* Textura de raridade de public/ui/ */}
        {equipped && uiFrameSrc && (
          <img
            src={uiFrameSrc}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover rounded-[10px] pointer-events-none"
          />
        )}

        {/* Pontinhos discretos de cartas (topo esquerdo) */}
        {equipped && totalCardSlots > 0 && (
          <span
            aria-hidden="true"
            className="absolute top-1 left-1 z-20 flex items-center gap-[3px] px-1 py-[2px] rounded-full bg-black/55 pointer-events-none"
          >
            {Array.from({ length: totalCardSlots }, (_, idx) => (
              <span
                key={idx}
                className={`w-1.5 h-1.5 rounded-full ${
                  idx < filledCardCount
                    ? 'bg-sky-400 shadow-[0_0_4px_rgba(56,189,248,0.9)]'
                    : 'bg-zinc-600/80'
                }`}
              />
            ))}
          </span>
        )}

        {/* Indicador discreto de propriedades incompletas (topo direito, fora do hover) */}
        {equipped && hasIncompleteProps && !hovered && (
          <span
            aria-hidden="true"
            className="absolute top-1 right-1 z-20 w-2 h-2 rounded-full bg-purple-400 ring-1 ring-black/70 pointer-events-none"
          />
        )}

        {equipped ? (
          showEquipImg ? (
            <>
              <img
                src={equipImgSrc}
                alt={item.name}
                loading="lazy"
                onError={() => setImgErr(true)}
                className="relative z-10 w-[86%] h-[86%] object-contain drop-shadow-[0_2px_5px_rgba(0,0,0,0.85)]"
              />
            </>
          ) : (
            <>
              <span className="relative z-10 text-[9px] uppercase tracking-wider text-zinc-200/85 leading-none">
                {label}
              </span>
              <span className="relative z-10 mt-1 text-[11px] font-semibold text-zinc-100 leading-tight line-clamp-2 break-words drop-shadow">
                {item.name}
              </span>
            </>
          )
        ) : (
          <>
            <SlotIcon
              slotKey={slotKey}
              className={`${compact ? 'w-4 h-4' : 'w-5 h-5'} opacity-75 group-hover:opacity-100 transition-opacity`}
            />
            <span className="mt-1 text-[11px] font-medium text-zinc-400 group-hover:text-zinc-200 leading-none truncate max-w-full">
              {label}
            </span>
          </>
        )}
        {(variant || (hasStone && stoneStyle)) && (
          <span className="absolute -bottom-1.5 -left-1.5 z-20 flex items-center gap-0.5">
            {variant && (
              <span
                role="img"
                aria-label={starLabel}
                title={starLabel}
                style={{ color: variant === 'bis' ? prefs.bisColor : prefs.completeColor }}
                className="grid size-4 place-items-center rounded-full bg-zinc-950/90 text-sm leading-none"
              >
                ★
              </span>
            )}
            {hasStone && stoneStyle && (
              <span
                className="px-1.5 py-[3px] rounded-md text-xs sm:text-[13px] leading-none font-mono font-black shadow-md border"
                style={{
                  color: stoneStyle.textColor,
                  backgroundColor: stoneStyle.bgColor,
                  borderColor: stoneStyle.borderColor,
                  textShadow: '0 1px 2px rgba(0,0,0,0.9)',
                }}
              >
                +{stoneLevel}
              </span>
            )}
          </span>
        )}
      </button>

      {/* BOTÕES DE HOVER (Azul: Cartas | Âmbar: Pedra | Roxo: Propriedades) */}
      {equipped && enableCustomize && !isVisual && hovered && (
        <div className="absolute -top-2.5 -right-2 z-30 flex items-center gap-1">
          {fortifiable && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenCards?.();
              }}
              title="Encaixe de Cartas"
              className="px-1.5 py-0.5 rounded-md bg-sky-600 hover:bg-sky-500 text-white text-[10px] font-bold shadow-md border border-sky-300/60 leading-none transition-colors"
            >
              Cartas
            </button>
          )}
          {fortifiable && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenStone?.();
              }}
              title="Pedra de Fortificação"
              className="px-1.5 py-0.5 rounded-md bg-amber-600 hover:bg-amber-500 text-white text-[10px] font-bold shadow-md border border-amber-300/60 leading-none transition-colors"
            >
              Pedra
            </button>
          )}
          {editableProps && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenProperties?.();
              }}
              title="Mudança de Propriedades"
              className="px-1.5 py-0.5 rounded-md bg-purple-600 hover:bg-purple-500 text-white text-[10px] font-bold shadow-md border border-purple-300/60 leading-none transition-colors"
            >
              ⇄
            </button>
          )}
        </div>
      )}

      {/* BOTÃO RÁPIDO PARA DESEQUIPAR (lixeira no canto inferior direito) */}
      {equipped && hovered && onClear && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onClear();
          }}
          title={`Desequipar ${label}`}
          aria-label={`Desequipar ${label}`}
          className="absolute -bottom-2 -right-2 z-30 w-6 h-6 rounded-lg bg-rose-600/95 hover:bg-rose-500 text-white flex items-center justify-center shadow-md border border-rose-300/60 transition-colors"
        >
          <TrashIcon className="w-3.5 h-3.5" />
        </button>
      )}

      {/* POPUP DE HOVER (igual ao jogo) */}
      {equipped && showVisualStyle && hovered && (
        <EquipmentHoverTooltip
          item={item}
          slotKey={slotKey}
          slotLabel={label}
          setCounts={setCounts}
          crossGradeOverrides={crossGradeOverrides}
          isVisual={isVisual}
          align={tooltipAlign}
        />
      )}
    </div>
  );
}

export function TitleSlotCard({ item, onClick, onClear, charAccent }) {
  const [hovered, setHovered] = useState(false);
  const equipped = Boolean(item);
  const rarityMeta = equipped && item.rarity ? getTitleRarityMeta(item.rarity) : null;

  return (
    <div
      className="relative"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <button
        type="button"
        onClick={onClick}
        title={
          equipped
            ? `Título: ${item.name} (clique para alterar)`
            : 'Clique para selecionar um Título'
        }
        style={
          equipped
            ? {
                borderColor: rarityMeta ? `${rarityMeta.glowHex}bb` : `${charAccent}aa`,
                boxShadow: `0 0 18px -6px ${rarityMeta ? rarityMeta.glowHex : charAccent}88`,
              }
            : undefined
        }
        className={`group flex items-stretch rounded-xl border backdrop-blur-sm overflow-hidden transition-all text-left w-[220px] sm:w-[244px] ${
          equipped
            ? 'bg-[#12192b]/95 hover:bg-[#172138]/95 text-zinc-100'
            : 'border-zinc-800/90 bg-[#0b101d]/80 hover:border-zinc-600 hover:bg-[#111827]/90 text-zinc-400'
        }`}
      >
        <div
          className="w-12 shrink-0 flex items-center justify-center border-r border-zinc-800/80 bg-[#090d16]/90 p-1"
          style={equipped ? { color: rarityMeta ? rarityMeta.glowHex : charAccent } : undefined}
        >
          {equipped && item.image ? (
            <img
              src={`./titles/${item.image}`}
              alt={item.name}
              className="w-10 h-10 object-contain drop-shadow"
            />
          ) : (
            <SlotIcon
              slotKey="title"
              className={`w-5 h-5 transition-opacity ${
                equipped ? 'opacity-100' : 'opacity-65 group-hover:opacity-100'
              }`}
            />
          )}
        </div>
        <div className="flex-1 min-w-0 flex flex-col">
          <div className="px-2.5 py-1 bg-[#0a0f1c]/95 border-b border-zinc-800/80 text-xs font-bold tracking-wide text-zinc-300 text-center">
            Título
          </div>
          <div className="px-2.5 py-1.5 text-xs font-semibold truncate text-center">
            {equipped ? (
              <span className={rarityMeta ? rarityMeta.textClass : 'text-zinc-100'}>
                {item.name}
              </span>
            ) : (
              <span className="text-zinc-400 group-hover:text-zinc-200">Sem título</span>
            )}
          </div>
        </div>
      </button>

      {equipped && hovered && onClear && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onClear();
          }}
          title="Remover Título"
          aria-label="Remover Título"
          className="absolute -bottom-2 -right-2 z-30 w-6 h-6 rounded-lg bg-rose-600/95 hover:bg-rose-500 text-white flex items-center justify-center shadow-md border border-rose-300/60 transition-colors"
        >
          <TrashIcon className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}

export function CharacterShowcase({ char, compactHeight = false }) {
  const ui = React.useContext(InterfaceContext);
  const [srcStage, setSrcStage] = useState(0); // 0: webp, 1: png, 2: avatar, 3: initials

  useEffect(() => {
    setSrcStage(0);
  }, [char.id, ui.showcase]);

  const fullArtSrc = ui.showcase === 'avatar' ? null :
    srcStage === 0
      ? `./characters/${char.id}.webp`
      : srcStage === 1
      ? `./characters/${char.id}.png`
      : null;

  return (
    <div
      className={`relative flex items-center justify-center w-full ${
        compactHeight ? 'min-h-[240px] sm:min-h-[280px]' : 'min-h-[300px] sm:min-h-[420px]'
      }`}
    >
      {ui.glow && ui.showcase !== 'none' && <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        <div
          className="w-64 h-64 sm:w-80 sm:h-80 rounded-full blur-[75px] opacity-30 transition-colors duration-500"
          style={{ backgroundColor: char.bgHex }}
        />
        <div
          className="absolute w-36 h-36 sm:w-48 sm:h-48 rounded-full blur-[42px] opacity-35 transition-colors duration-500"
          style={{
            background: `radial-gradient(circle, #ffffff66 0%, ${char.bgHex} 60%, transparent 100%)`,
          }}
        />
      </div>}
      {ui.showcase !== 'none' && <div className={ui.motion ? 'gc-float' : ''} style={{ scale: ui.scale / 100, opacity: ui.opacity / 100 }}>
      {fullArtSrc ? (
        <img
          src={fullArtSrc}
          alt={char.name}
          onError={() => setSrcStage((s) => s + 1)}
          style={{
            filter: ui.glow ? `drop-shadow(0 0 28px ${char.bgHex}66)` : undefined,
          }}
          className={`relative z-10 w-auto object-contain select-none transition-all duration-300 ${
            compactHeight ? 'max-h-[240px] sm:max-h-[280px]' : 'max-h-[300px] sm:max-h-[410px]'
          }`}
        />
      ) : srcStage < 3 ? (
        <div className="relative z-10 flex flex-col items-center">
          <img
            src={`./avatars/${char.id}.png`}
            alt={char.name}
            onError={() => setSrcStage(3)}
            style={{
              boxShadow: ui.glow ? `0 0 42px -4px ${char.bgHex}aa` : undefined,
              borderColor: `${char.bgHex}cc`,
            }}
            className="w-36 h-36 sm:w-44 sm:h-44 rounded-3xl object-cover border-2 transition-all duration-300"
          />
        </div>
      ) : (
        <span
          className="relative z-10 text-5xl font-black tracking-tight"
          style={{ color: char.textHex }}
        >
          {char.name.slice(0, 2).toUpperCase()}
        </span>
      )}
      </div>}
    </div>
  );
}
