import React, { useEffect, useMemo, useState } from 'react';
import { AwakeningTreePanel } from '../components/characters/AwakeningTreePanel';
import { ChaseLevelPanel } from '../components/characters/ChaseLevelPanel';
import { EquipmentHoverTooltip } from '../components/characters/EquipmentHoverTooltip';
import { RunesPanel } from '../components/characters/RunesPanel';
import { EquipmentCustomizeModal } from '../components/modals/EquipmentCustomizeModal';
import { EquipmentPickerModal } from '../components/modals/EquipmentPickerModal';
import { TitlePickerModal } from '../components/modals/TitlePickerModal';
import { CharacterAvatar } from '../components/ui/CharacterAvatar';
import {
  CHARACTER_SUBTABS,
  EQUIPMENT_LEFT_SLOTS,
  EQUIPMENT_RIGHT_ROWS,
  EQUIPMENT_SET_PRESETS,
  EQUIPMENT_SLOT_TO_VOID_PIECE,
  EQUIPMENT_WEAPON_SLOT,
  PET_SLOT,
  TITLE_SLOT,
  VISUAL_RIGHT_ROWS,
  VISUAL_TRAJE_SLOT,
  getEquipmentPresetItems,
  isVoidEquipmentItem,
} from '../constants/equipmentCatalog';
import {
  getUiRarityFrameSrc,
  resolveEquipmentImageSrc,
} from '../constants/equipmentImages';
import {
  calculateEquipmentSetEffects,
  canItemEditProperties,
  canSlotHaveStoneAndCards,
  getEquipmentRarityMeta,
  inferEquipmentRarity,
} from '../constants/equipmentSystem';
import { getTitleRarityMeta } from '../constants/titlesCatalog';
import { calculateCharacterStats } from '../utils/calculations';

const SUBTAB_HINTS = {
  equipment: 'Clique no slot para trocar • Passe o mouse para Cartas (azul), Pedra (âmbar) e Propriedades (roxo)',
  visual: 'Clique em um slot para escolher o visual ou título',
  pet: 'Clique no slot para selecionar o mascote do personagem',
  runes: 'Clique em um dos 5 formatos de runa para configurar conjunto, raridade, nível e atributos',
  awakening: 'Clique nos núcleos em ordem para ativar e configurar propriedades',
  chase: 'Defina o C-Lv da conta e distribua os Pontos Chase em Comum, Missão e Suporte',
};

function SubTabIcon({ id }) {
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

function SlotIcon({ slotKey, className = 'w-5 h-5' }) {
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

function TrashIcon({ className = 'w-3.5 h-3.5' }) {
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

function EquipmentSlotButton({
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
  onOpenCards,
  onOpenStone,
  onOpenProperties,
  setCounts,
  crossGradeOverrides,
  tooltipAlign = 'right',
}) {
  const [hovered, setHovered] = useState(false);
  const [imgErr, setImgErr] = useState(false);

  const equipImgSrc =
    item && enableCustomize ? resolveEquipmentImageSrc(item, slotKey, characterId) : null;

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
  const rarityId = equipped && enableCustomize ? inferEquipmentRarity(item) : null;
  const rarityMeta = rarityId ? getEquipmentRarityMeta(rarityId) : null;
  const uiFrameSrc = rarityId ? getUiRarityFrameSrc(rarityId, 'slot') : null;
  const showEquipImg = Boolean(equipped && equipImgSrc && !imgErr);
  const fortifiable = enableCustomize && canSlotHaveStoneAndCards(slotKey);
  const stoneLevel = Number(item?.stone?.level) || Number(item?.enhancement) || 0;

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
              {stoneLevel > 0 && (
                <span
                  className="absolute -bottom-1.5 -left-1.5 z-20 px-1.5 py-0.5 rounded-md text-[10px] font-mono font-black text-white shadow border border-black/40"
                  style={{ backgroundColor: rarityMeta ? rarityMeta.glowHex : charAccent }}
                >
                  +{stoneLevel}
                </span>
              )}
            </>
          ) : (
            <>
              <span className="relative z-10 text-[9px] uppercase tracking-wider text-zinc-200/85 leading-none">
                {label}
              </span>
              <span className="relative z-10 mt-1 text-[11px] font-semibold text-zinc-100 leading-tight line-clamp-2 break-words drop-shadow">
                {item.name}
              </span>
              {stoneLevel > 0 && (
                <span
                  className="absolute -bottom-1.5 -left-1.5 z-20 px-1.5 py-0.5 rounded-md text-[10px] font-mono font-black text-white shadow border border-black/40"
                  style={{ backgroundColor: rarityMeta ? rarityMeta.glowHex : charAccent }}
                >
                  +{stoneLevel}
                </span>
              )}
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
      </button>

      {/* BOTÕES DE HOVER (Azul: Cartas | Âmbar: Pedra | Roxo: Propriedades) */}
      {equipped && enableCustomize && hovered && (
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
          {canItemEditProperties(slotKey, item) && (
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
      {equipped && enableCustomize && hovered && (
        <EquipmentHoverTooltip
          item={item}
          slotKey={slotKey}
          slotLabel={label}
          setCounts={setCounts}
          crossGradeOverrides={crossGradeOverrides}
          align={tooltipAlign}
        />
      )}
    </div>
  );
}

function TitleSlotCard({ item, onClick, onClear, charAccent }) {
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

function CharacterShowcase({ char, compactHeight = false }) {
  const [srcStage, setSrcStage] = useState(0); // 0: webp, 1: png, 2: avatar, 3: initials

  useEffect(() => {
    setSrcStage(0);
  }, [char.id]);

  const fullArtSrc =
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
      {/* Glow em múltiplas camadas usando a cor do personagem */}
      <div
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
      </div>

      {/* Imagem do personagem sem caixa/borda dura (.webp -> .png -> fallback avatar) */}
      {fullArtSrc ? (
        <img
          src={fullArtSrc}
          alt={char.name}
          onError={() => setSrcStage((s) => s + 1)}
          style={{
            filter: `drop-shadow(0 0 28px ${char.bgHex}66)`,
          }}
          className={`relative z-10 w-auto object-contain select-none transition-all duration-300 ${
            compactHeight ? 'max-h-[240px] sm:max-h-[280px]' : 'max-h-[300px] sm:max-h-[410px]'
          }`}
        />
      ) : srcStage === 2 ? (
        <div className="relative z-10 flex flex-col items-center">
          <img
            src={`./avatars/${char.id}.png`}
            alt={char.name}
            onError={() => setSrcStage(3)}
            style={{
              boxShadow: `0 0 42px -4px ${char.bgHex}aa`,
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
    </div>
  );
}

export function CharactersTab({
  filteredCharacters,
  saveData,
  updateCharacter,
  toggleCharacterFavorite,
  focusCharId,
  onUpdateChaseAccount,
  onApplyChaseToAll,
  forcedSubTab = null,
}) {
  const [selectedCharId, setSelectedCharId] = useState(
    () => focusCharId || filteredCharacters[0]?.id || 'elesis'
  );
  const [internalSubTab, setInternalSubTab] = useState('equipment');
  const activeSubTab = forcedSubTab || internalSubTab;
  const setActiveSubTab = setInternalSubTab;
  const [pickerState, setPickerState] = useState(null);
  const [customizeState, setCustomizeState] = useState(null);
  const [titlePickerOpen, setTitlePickerOpen] = useState(false);
  const [presetMenuOpen, setPresetMenuOpen] = useState(false);
  const [presetKeepEquipped, setPresetKeepEquipped] = useState(true);

  useEffect(() => {
    if (focusCharId && filteredCharacters.some((c) => c.id === focusCharId)) {
      setSelectedCharId(focusCharId);
    }
  }, [focusCharId, filteredCharacters]);

  useEffect(() => {
    if (
      filteredCharacters.length > 0 &&
      !filteredCharacters.some((c) => c.id === selectedCharId)
    ) {
      setSelectedCharId(filteredCharacters[0].id);
    }
  }, [filteredCharacters, selectedCharId]);

  useEffect(() => {
    setPresetMenuOpen(false);
  }, [selectedCharId, activeSubTab]);

  const selectedChar =
    filteredCharacters.find((c) => c.id === selectedCharId) || filteredCharacters[0];

  const charState = selectedChar ? saveData.characters[selectedChar.id] : null;
  const stats = useMemo(
    () =>
      calculateCharacterStats(
        charState,
        selectedChar?.resourceType || 'MP',
        saveData.accountCollections,
        saveData.characters
      ),
    [charState, selectedChar?.resourceType, saveData.accountCollections, saveData.characters]
  );

  const equipmentSetEffects = useMemo(
    () => calculateEquipmentSetEffects(charState?.equipment),
    [charState?.equipment]
  );

  // Auditoria rápida dos equipamentos equipados (cartas vazias, propriedades incompletas, pedras +0)
  const equipmentAudit = useMemo(() => {
    const eqMap = charState?.equipment || {};
    const allSlots = [
      ...EQUIPMENT_LEFT_SLOTS,
      EQUIPMENT_WEAPON_SLOT,
      ...EQUIPMENT_RIGHT_ROWS.flat(),
    ];
    let equippedCount = 0;
    let emptyCardSlots = 0;
    const missingCardLabels = [];
    const incompletePropLabels = [];
    const missingStoneLabels = [];

    for (const slot of allSlots) {
      const item = eqMap[slot.key];
      if (!item) continue;
      equippedCount += 1;
      const rarityMeta = getEquipmentRarityMeta(inferEquipmentRarity(item));
      const fortifiable = canSlotHaveStoneAndCards(slot.key);

      if (fortifiable) {
        const filledCards = Array.isArray(item.cards)
          ? item.cards
              .slice(0, rarityMeta.cardSlots)
              .filter(
                (c) =>
                  c &&
                  ((Array.isArray(c.stats) && c.stats.some((s) => s && s.key && Number(s.value) > 0)) ||
                    Boolean(c.cardId))
              ).length
          : 0;
        const missing = Math.max(0, rarityMeta.cardSlots - filledCards);
        if (missing > 0) {
          emptyCardSlots += missing;
          missingCardLabels.push(`${slot.label} (${filledCards}/${rarityMeta.cardSlots})`);
        }

        const stoneLvl = Number(item.stone?.level) || Number(item.enhancement) || 0;
        if (stoneLvl <= 0) {
          missingStoneLabels.push(slot.label);
        }
      }

      if (canItemEditProperties(slot.key, item)) {
        const filledProps = Array.isArray(item.properties)
          ? item.properties.slice(0, rarityMeta.propertySlots).filter((p) => p && p.key).length
          : 0;
        if (filledProps < rarityMeta.propertySlots) {
          incompletePropLabels.push(`${slot.label} (${filledProps}/${rarityMeta.propertySlots})`);
        }
      }
    }

    return {
      equippedCount,
      emptyCardSlots,
      missingCardLabels,
      incompletePropLabels,
      missingStoneLabels,
    };
  }, [charState?.equipment]);

  if (!selectedChar || !charState) return null;

  const isVisual = activeSubTab === 'visual';
  const activeSlotMap = isVisual ? charState.visual || {} : charState.equipment || {};
  const wrathRunes = Array.isArray(charState.wrathRunes)
    ? charState.wrathRunes
    : [false, false, false, false, false];
  const runeItems = Array.isArray(charState.runeItems)
    ? charState.runeItems
    : [null, null, null, null, null];

  const simulateDeltaTotalAttack = (category, slotKey, candidateItem) => {
    if (!candidateItem || !['equipment', 'visual', 'pet'].includes(category)) return null;
    let nextCharState = charState;
    if (category === 'equipment') {
      nextCharState = {
        ...charState,
        equipment: { ...(charState.equipment || {}), [slotKey]: candidateItem },
      };
    } else if (category === 'visual') {
      nextCharState = {
        ...charState,
        visual: { ...(charState.visual || {}), [slotKey]: candidateItem },
      };
    } else if (category === 'pet') {
      nextCharState = { ...charState, pet: candidateItem };
    }
    const nextStats = calculateCharacterStats(
      nextCharState,
      selectedChar.resourceType || 'MP',
      saveData.accountCollections,
      saveData.characters
    );
    return {
      nextTotalAttack: nextStats.totalAttack,
      delta: nextStats.totalAttack - stats.totalAttack,
    };
  };

  const handleEquipPreset = (presetId) => {
    const presetItems = getEquipmentPresetItems(presetId);
    const entries = Object.entries(presetItems);
    if (entries.length === 0) return;

    updateCharacter(selectedChar.id, (prev) => {
      const nextEquipment = { ...(prev.equipment || {}) };
      const nextVoidSet = { ...(prev.voidSet || {}) };
      const nextVoidAcc = { ...(prev.voidAcc || {}) };
      let voidSetTouched = false;
      let voidAccTouched = false;

      for (const [slotKey, catalogItem] of entries) {
        if (presetKeepEquipped && nextEquipment[slotKey]) continue;
        nextEquipment[slotKey] = catalogItem;
        const voidMapping = EQUIPMENT_SLOT_TO_VOID_PIECE[slotKey];
        if (voidMapping && isVoidEquipmentItem(catalogItem)) {
          if (voidMapping.group === 'voidSet') {
            nextVoidSet[voidMapping.key] = true;
            voidSetTouched = true;
          } else if (voidMapping.group === 'voidAcc') {
            nextVoidAcc[voidMapping.key] = true;
            voidAccTouched = true;
          }
        }
      }

      return {
        ...prev,
        equipment: nextEquipment,
        ...(voidSetTouched ? { voidSet: nextVoidSet } : {}),
        ...(voidAccTouched ? { voidAcc: nextVoidAcc } : {}),
      };
    });

    setPresetMenuOpen(false);
  };

  const openPicker = (category, slotKey, slotLabel, currentItem, runeIndex = null) => {
    setPickerState({ category, slotKey, slotLabel, currentItem, runeIndex });
  };

  const openCustomize = (slotKey, slotLabel, item, initialTab = 'properties') => {
    if (!item) return;
    setCustomizeState({ slotKey, slotLabel, item, initialTab });
  };

  const handleSaveCustomization = (updatedItem) => {
    if (!customizeState) return;
    const { slotKey } = customizeState;
    updateCharacter(selectedChar.id, (prev) => ({
      ...prev,
      equipment: {
        ...(prev.equipment || {}),
        [slotKey]: updatedItem,
      },
    }));
    setCustomizeState(null);
  };

  const handleSelectItem = (item) => {
    if (!pickerState) return;
    const { category, slotKey, runeIndex } = pickerState;

    updateCharacter(selectedChar.id, (prev) => {
      if (category === 'equipment') {
        const prevItem = prev.equipment?.[slotKey];
        const nextEquipment = { ...(prev.equipment || {}), [slotKey]: item };
        const voidMapping = EQUIPMENT_SLOT_TO_VOID_PIECE[slotKey];

        if (voidMapping) {
          const isNewVoid = isVoidEquipmentItem(item);
          const wasPrevVoid = isVoidEquipmentItem(prevItem);
          if (isNewVoid) {
            return {
              ...prev,
              equipment: nextEquipment,
              [voidMapping.group]: {
                ...(prev[voidMapping.group] || {}),
                [voidMapping.key]: true,
              },
            };
          }
          if (wasPrevVoid) {
            return {
              ...prev,
              equipment: nextEquipment,
              [voidMapping.group]: {
                ...(prev[voidMapping.group] || {}),
                [voidMapping.key]: false,
              },
            };
          }
        }
        return { ...prev, equipment: nextEquipment };
      }
      if (category === 'visual') {
        return { ...prev, visual: { ...(prev.visual || {}), [slotKey]: item } };
      }
      if (category === 'pet') {
        return { ...prev, pet: item };
      }
      if (category === 'title') {
        return { ...prev, title: item };
      }
      if (category === 'runes' && typeof runeIndex === 'number') {
        const nextRunes = [...(prev.wrathRunes || [false, false, false, false, false])];
        const nextRuneItems = [...(prev.runeItems || [null, null, null, null, null])];
        nextRunes[runeIndex] = true;
        nextRuneItems[runeIndex] = item;
        return { ...prev, wrathRunes: nextRunes, runeItems: nextRuneItems };
      }
      return prev;
    });

    setPickerState(null);
  };

  const clearSlotDirect = (category, slotKey, runeIndex = null) => {
    updateCharacter(selectedChar.id, (prev) => {
      if (category === 'equipment') {
        const prevItem = prev.equipment?.[slotKey];
        const nextEquipment = { ...(prev.equipment || {}), [slotKey]: null };
        const voidMapping = EQUIPMENT_SLOT_TO_VOID_PIECE[slotKey];
        if (voidMapping && isVoidEquipmentItem(prevItem)) {
          return {
            ...prev,
            equipment: nextEquipment,
            [voidMapping.group]: {
              ...(prev[voidMapping.group] || {}),
              [voidMapping.key]: false,
            },
          };
        }
        return { ...prev, equipment: nextEquipment };
      }
      if (category === 'visual') {
        return { ...prev, visual: { ...(prev.visual || {}), [slotKey]: null } };
      }
      if (category === 'pet') {
        return { ...prev, pet: null };
      }
      if (category === 'title') {
        return { ...prev, title: null };
      }
      if (category === 'runes' && typeof runeIndex === 'number') {
        const nextRunes = [...(prev.wrathRunes || [false, false, false, false, false])];
        const nextRuneItems = [...(prev.runeItems || [null, null, null, null, null])];
        nextRunes[runeIndex] = false;
        nextRuneItems[runeIndex] = null;
        return { ...prev, wrathRunes: nextRunes, runeItems: nextRuneItems };
      }
      return prev;
    });
  };

  const handleClearItem = () => {
    if (!pickerState) return;
    const { category, slotKey, runeIndex } = pickerState;
    clearSlotDirect(category, slotKey, runeIndex);
    setPickerState(null);
  };

  const fmtNum = (n) => (Number(n) || 0).toLocaleString('pt-BR');
  const fmtPct = (n) => `${(Number(n) || 0).toFixed(2)}%`;

  const statRows = [
    { leftLabel: 'Ataque', leftVal: fmtNum(stats.attack), rightLabel: 'Defesa', rightVal: fmtNum(stats.defense) },
    { leftLabel: 'Chance de Crítico', leftVal: fmtPct(stats.critChance), rightLabel: 'HP', rightVal: fmtNum(stats.hp) },
    { leftLabel: 'Dano Crítico', leftVal: fmtPct(stats.critDamage), rightLabel: 'Redução de Dano Crítico Recebido', rightVal: fmtPct(stats.critDamageReduction) },
    { leftLabel: 'Ataque Especial', leftVal: fmtNum(stats.specialAttack), rightLabel: 'Defesa Especial', rightVal: fmtNum(stats.specialDefense) },
    { leftLabel: 'Recuperação de HP', leftVal: fmtPct(stats.hpRecovery), rightLabel: 'Recuperação de MP/AP', rightVal: fmtPct(stats.mpRecovery) },
    { leftLabel: 'Chance de Lança Infernal', leftVal: fmtPct(stats.hellSpearChance), rightLabel: 'Redução do Custo de MP/AP do Contra-Ataque', rightVal: fmtPct(stats.counterMpCostReduction) },
    { leftLabel: 'Dano da Lança Infernal', leftVal: fmtNum(stats.hellSpearDamage), rightLabel: 'EXP Adquirido', rightVal: fmtPct(stats.expBonus) },
    { leftLabel: 'Resistência a Contaminação', leftVal: fmtPct(stats.contaminationResist), rightLabel: 'GP Adquirido', rightVal: fmtPct(stats.gpBonus) },
    { leftLabel: 'Dano de Ataque pelas Costas', leftVal: fmtPct(stats.backAttackDmg), rightLabel: 'Absorção de HP', rightVal: fmtNum(stats.hpDrain) },
    { leftLabel: 'Absorção de MP/AP', leftVal: fmtNum(stats.mpDrain), rightLabel: 'Dano de Habilidade Normal', rightVal: fmtPct(stats.normalSkillDmg) },
    { leftLabel: 'Dano de Habilidade de Despertar', leftVal: fmtPct(stats.awakeningSkillDmg), rightLabel: 'Dano ao Atacar/Ser Atacado', rightVal: fmtPct(stats.polarize) },
    { leftLabel: 'Dano Causado a Chefes', leftVal: fmtPct(stats.bossDmg), rightLabel: 'Redução de Dano de Chefes', rightVal: fmtPct(stats.bossDmgReduction) },
    { leftLabel: 'Recuperação de MP de Mascote', leftVal: fmtPct(stats.petMpRecovery), rightLabel: 'Aumento de Velocidade de Movimento', rightVal: fmtPct(stats.moveSpeed) },
    { leftLabel: 'Dano de Todas as Habilidades', leftVal: fmtPct(stats.allSkillDmg), rightLabel: 'Dano de Habilidade de 1ª Barra', rightVal: fmtPct(stats.mp1Dmg) },
    { leftLabel: 'Dano de Habilidade de 2ª Barra', leftVal: fmtPct(stats.mp2Dmg), rightLabel: 'Dano de Habilidade de 3ª Barra', rightVal: fmtPct(stats.mp3Dmg) },
    { leftLabel: 'Dano de Habilidade de 4ª Barra', leftVal: fmtPct(stats.mp4Dmg), rightLabel: 'Redução do Custo de MP/AP de Habilidade', rightVal: fmtPct(stats.mpCostReduction) },
    { leftLabel: 'Red. de Custo de MP/AP de Hab. de 1ª Barra', leftVal: fmtPct(stats.mp1Cost), rightLabel: 'Red. de Custo de MP/AP de Hab. de 2ª Barra', rightVal: fmtPct(stats.mp2Cost) },
    { leftLabel: 'Red. de Custo de MP/AP de Hab. de 3ª Barra', leftVal: fmtPct(stats.mp3Cost), rightLabel: 'Red. de Custo de MP/AP de Hab. de 4ª Barra', rightVal: fmtPct(stats.mp4Cost) },
    { leftLabel: 'Redução do Tempo de Espera de Habilidade', leftVal: fmtPct(stats.generalCD), rightLabel: 'Red. de Tempo de Espera de Hab. de 1ª Barra', rightVal: fmtPct(stats.mp1CD) },
    { leftLabel: 'Red. de Tempo de Espera de Hab. de 2ª Barra', leftVal: fmtPct(stats.mp2CD), rightLabel: 'Red. de Tempo de Espera de Hab. de 3ª Barra', rightVal: fmtPct(stats.mp3CD) },
    { leftLabel: 'Red. de Tempo de Espera de Hab. de 4ª Barra', leftVal: fmtPct(stats.mp4CD), rightLabel: null, rightVal: null },
  ];

  // Fundo atmosférico com glow suave derivado da cor do personagem
  const stageBackgroundStyle = {
    background: `radial-gradient(ellipse 58% 68% at 50% 48%, ${selectedChar.bgHex}2e 0%, ${selectedChar.bgHex}12 38%, #0b0f1b 78%, #090d16 100%)`,
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[276px_1fr] gap-4 items-start">
      {/* LISTA DE PERSONAGENS */}
      <aside className="rounded-2xl border border-zinc-800/90 bg-[#111827]/95 shadow-lg shadow-black/20 overflow-hidden">
        <div className="px-3.5 py-2.5 bg-[#0d1320] border-b border-zinc-800 flex items-center justify-between">
          <span className="text-sm font-bold uppercase tracking-wider text-zinc-200">
            Personagens ({filteredCharacters.length})
          </span>
        </div>

        <div className="flex lg:flex-col gap-1.5 p-2 overflow-x-auto lg:overflow-x-visible lg:max-h-[76vh] lg:overflow-y-auto">
          {filteredCharacters.map((char) => {
            const st = saveData.characters[char.id];
            const isSelected = char.id === selectedChar.id;
            const charStats = calculateCharacterStats(
              st,
              char.resourceType || 'MP',
              saveData.accountCollections,
              saveData.characters
            );

            return (
              <button
                key={char.id}
                type="button"
                onClick={() => setSelectedCharId(char.id)}
                style={
                  isSelected
                    ? {
                        borderColor: `${char.bgHex}aa`,
                        background: `linear-gradient(90deg, ${char.bgHex}26 0%, rgba(17,24,39,0.9) 100%)`,
                      }
                    : undefined
                }
                className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl border text-left transition-all shrink-0 lg:shrink lg:w-full ${
                  isSelected
                    ? 'text-white shadow-sm'
                    : 'bg-zinc-950/60 border-zinc-800/80 text-zinc-300 hover:bg-zinc-900 hover:border-zinc-700'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <CharacterAvatar char={char} compact />
                  <div className="min-w-0">
                    <div className="text-sm font-semibold truncate flex items-center gap-1">
                      <span>{char.name}</span>
                      {st?.favorite && <span className="text-amber-300 text-xs">★</span>}
                    </div>
                    <div className="text-xs font-mono text-zinc-400">
                      AT: {charStats.totalAttack.toLocaleString('pt-BR')}
                    </div>
                  </div>
                </div>
                <span className="hidden sm:inline-block text-xs font-mono px-1.5 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-zinc-300 shrink-0">
                  {charStats.equippedCount} eq.
                </span>
              </button>
            );
          })}
        </div>
      </aside>

      {/* PAINEL PRINCIPAL DO PERSONAGEM */}
      <section className="space-y-3">
        {/* ABAS SUPERIORES: Equipamento | Visual | Pet | Runas | Despertar */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          {!forcedSubTab ? (
            <div className="inline-flex flex-wrap items-center gap-1 bg-[#0d1320] p-1 rounded-xl border border-zinc-800/90">
              {CHARACTER_SUBTABS.map((sub) => {
                const active = activeSubTab === sub.id;
                return (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => setActiveSubTab(sub.id)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-all border ${
                      active
                        ? 'bg-indigo-600 text-white border-indigo-400/70 shadow-sm shadow-indigo-600/30'
                        : 'bg-transparent text-zinc-400 border-transparent hover:text-zinc-100 hover:bg-zinc-800/60'
                    }`}
                  >
                    <SubTabIcon id={sub.id} />
                    <span>{sub.label}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#0d1320] border border-zinc-800/90 text-sm font-bold text-indigo-200">
              <SubTabIcon id={activeSubTab} />
              <span>{activeSubTab === 'chase' ? 'Ponto Chase (Chaser Level)' : activeSubTab}</span>
            </div>
          )}

          <div className="flex items-center gap-2">
            {activeSubTab === 'equipment' && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setPresetMenuOpen((o) => !o)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-semibold border transition-colors inline-flex items-center gap-1.5 ${
                    presetMenuOpen
                      ? 'bg-indigo-600/25 text-indigo-100 border-indigo-400/60'
                      : 'bg-zinc-950 text-zinc-200 border-zinc-800 hover:border-indigo-500/50 hover:text-white'
                  }`}
                >
                  <span>Equipar Pacote</span>
                  <span className="text-[10px] opacity-80">{presetMenuOpen ? '▲' : '▼'}</span>
                </button>

                {presetMenuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-30"
                      onClick={() => setPresetMenuOpen(false)}
                    />
                    <div className="absolute right-0 mt-2 w-80 z-40 rounded-xl border border-indigo-500/35 bg-[#0e1424] shadow-2xl shadow-black/70 overflow-hidden">
                      <div className="px-3.5 py-2.5 bg-[#0a0f1d] border-b border-zinc-800 space-y-1.5">
                        <div className="text-xs font-bold uppercase tracking-wider text-indigo-300">
                          Equipar Pacote Completo
                        </div>
                        <label className="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={presetKeepEquipped}
                            onChange={(e) => setPresetKeepEquipped(e.target.checked)}
                            className="rounded border-zinc-600 bg-zinc-900 accent-indigo-500"
                          />
                          <span>Manter slots já equipados (só preencher vazios)</span>
                        </label>
                      </div>
                      <div className="p-2 space-y-1">
                        {EQUIPMENT_SET_PRESETS.map((preset) => {
                          const rMeta = getEquipmentRarityMeta(preset.rarity);
                          return (
                            <button
                              key={preset.id}
                              type="button"
                              onClick={() => handleEquipPreset(preset.id)}
                              className="w-full text-left px-3 py-2 rounded-lg border border-zinc-800/80 bg-zinc-950/75 hover:bg-zinc-900 hover:border-indigo-500/50 transition-colors"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className={`text-sm font-bold truncate ${rMeta.textClass}`}>
                                  {preset.name}
                                </span>
                                <span
                                  className={`text-[10px] font-mono px-1.5 py-0.5 rounded border shrink-0 ${rMeta.badgeClass}`}
                                >
                                  {preset.pieceCount}p
                                </span>
                              </div>
                              <div className="text-[11px] text-zinc-400 mt-0.5">
                                {preset.description}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={() => toggleCharacterFavorite(selectedChar.id)}
              title={charState.favorite ? 'Remover dos favoritos' : 'Marcar como favorito'}
              className={`px-3 py-1.5 rounded-lg text-sm font-semibold border transition-colors ${
                charState.favorite
                  ? 'bg-amber-500/20 text-amber-200 border-amber-400/50'
                  : 'bg-zinc-950 text-zinc-300 border-zinc-800 hover:text-white'
              }`}
            >
              {charState.favorite ? '★ Main' : '☆ Favoritar'}
            </button>
          </div>
        </div>

        {/* ÁREA DE EQUIPAMENTOS + SHOWCASE COM GLOW DO PERSONAGEM */}
        <div
          className={`rounded-2xl border border-zinc-800/90 bg-[#0b0f1b] shadow-xl shadow-black/30 ${
            activeSubTab === 'equipment' ? 'overflow-visible' : 'overflow-hidden'
          }`}
        >
          <div className="rounded-t-2xl px-4 py-3 bg-[#0d1320]/95 border-b border-zinc-800 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{
                  backgroundColor: selectedChar.bgHex,
                  boxShadow: `0 0 8px ${selectedChar.bgHex}`,
                }}
              />
              <h2 className="text-base font-bold text-white">{selectedChar.name}</h2>
              <span className="text-xs text-zinc-400">
                —{' '}
                {activeSubTab === 'chase'
                  ? 'Ponto Chase'
                  : CHARACTER_SUBTABS.find((s) => s.id === activeSubTab)?.label}
              </span>
            </div>
            <span className="text-xs text-zinc-400">
              {SUBTAB_HINTS[activeSubTab] || SUBTAB_HINTS.equipment}
            </span>
          </div>

          {(activeSubTab === 'equipment' || activeSubTab === 'visual') && (
            <div
              style={stageBackgroundStyle}
              className={`relative px-4 py-6 sm:px-7 sm:py-6 transition-all duration-500 ${
                isVisual ? 'overflow-hidden' : 'overflow-visible'
              }`}
            >
              <div className="relative z-10 grid grid-cols-1 md:grid-cols-[auto_1fr_auto] gap-5 items-stretch justify-items-center md:min-h-[492px]">
                {/* COLUNA ESQUERDA */}
                {isVisual ? (
                  <div className="flex flex-col gap-2 self-center md:self-start">
                    <div className="grid grid-cols-2 gap-2">
                      <EquipmentSlotButton
                        slotKey={EQUIPMENT_LEFT_SLOTS[0].key}
                        label={EQUIPMENT_LEFT_SLOTS[0].label}
                        item={activeSlotMap[EQUIPMENT_LEFT_SLOTS[0].key]}
                        charAccent={selectedChar.bgHex}
                        compact
                        onClear={() => clearSlotDirect('visual', EQUIPMENT_LEFT_SLOTS[0].key)}
                        onClick={() =>
                          openPicker(
                            'visual',
                            EQUIPMENT_LEFT_SLOTS[0].key,
                            EQUIPMENT_LEFT_SLOTS[0].label,
                            activeSlotMap[EQUIPMENT_LEFT_SLOTS[0].key]
                          )
                        }
                      />
                      <EquipmentSlotButton
                        slotKey={VISUAL_TRAJE_SLOT.key}
                        label={VISUAL_TRAJE_SLOT.label}
                        item={activeSlotMap[VISUAL_TRAJE_SLOT.key]}
                        charAccent={selectedChar.bgHex}
                        compact
                        onClear={() => clearSlotDirect('visual', VISUAL_TRAJE_SLOT.key)}
                        onClick={() =>
                          openPicker(
                            'visual',
                            VISUAL_TRAJE_SLOT.key,
                            VISUAL_TRAJE_SLOT.label,
                            activeSlotMap[VISUAL_TRAJE_SLOT.key]
                          )
                        }
                      />
                    </div>
                    {EQUIPMENT_LEFT_SLOTS.slice(1).map((slot) => (
                      <EquipmentSlotButton
                        key={slot.key}
                        slotKey={slot.key}
                        label={slot.label}
                        item={activeSlotMap[slot.key]}
                        charAccent={selectedChar.bgHex}
                        compact
                        onClear={() => clearSlotDirect('visual', slot.key)}
                        onClick={() =>
                          openPicker('visual', slot.key, slot.label, activeSlotMap[slot.key])
                        }
                      />
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-3 md:grid-cols-1 gap-2.5 self-center">
                    {EQUIPMENT_LEFT_SLOTS.map((slot) => (
                      <EquipmentSlotButton
                        key={slot.key}
                        slotKey={slot.key}
                        label={slot.label}
                        item={activeSlotMap[slot.key]}
                        characterId={selectedChar.id}
                        charAccent={selectedChar.bgHex}
                        enableCustomize
                        setCounts={equipmentSetEffects.counts}
                        crossGradeOverrides={equipmentSetEffects.crossGradeOverrides}
                        tooltipAlign="right"
                        onClear={() => clearSlotDirect('equipment', slot.key)}
                        onOpenCards={() =>
                          openCustomize(slot.key, slot.label, activeSlotMap[slot.key], 'cards')
                        }
                        onOpenStone={() =>
                          openCustomize(slot.key, slot.label, activeSlotMap[slot.key], 'stone')
                        }
                        onOpenProperties={() =>
                          openCustomize(slot.key, slot.label, activeSlotMap[slot.key], 'properties')
                        }
                        onClick={() =>
                          openPicker('equipment', slot.key, slot.label, activeSlotMap[slot.key])
                        }
                      />
                    ))}
                  </div>
                )}

                {/* CENTRO: IMAGEM TRANSPARENTE DE CORPO INTEIRO COM GLOW + SLOT DE TÍTULO */}
                <div className="w-full flex flex-col items-center justify-between gap-3">
                  <div className="flex-1 w-full flex items-center justify-center">
                    <CharacterShowcase char={selectedChar} />
                  </div>
                  <div className="w-full flex justify-center md:justify-end md:pr-2">
                    <TitleSlotCard
                      item={charState.title}
                      charAccent={selectedChar.bgHex}
                      onClear={() => clearSlotDirect('title', 'title')}
                      onClick={() => setTitlePickerOpen(true)}
                    />
                  </div>
                </div>

                {/* COLUNA DIREITA */}
                {isVisual ? (
                  <div className="flex flex-col gap-2 self-center md:self-start">
                    {VISUAL_RIGHT_ROWS.map((row, rowIdx) => (
                      <div key={rowIdx} className="grid grid-cols-2 gap-2">
                        {row.map((slot, colIdx) =>
                          slot ? (
                            <EquipmentSlotButton
                              key={slot.key}
                              slotKey={slot.key}
                              label={slot.label}
                              item={activeSlotMap[slot.key]}
                              charAccent={selectedChar.bgHex}
                              compact
                              onClear={() => clearSlotDirect('visual', slot.key)}
                              onClick={() =>
                                openPicker('visual', slot.key, slot.label, activeSlotMap[slot.key])
                              }
                            />
                          ) : (
                            <div
                              key={`empty-${rowIdx}-${colIdx}`}
                              aria-hidden="true"
                              className="w-[68px] h-[56px] sm:w-[76px] sm:h-[60px]"
                            />
                          )
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center md:items-end gap-4 self-center">
                    <div className="grid grid-cols-2 gap-2.5">
                      <EquipmentSlotButton
                        slotKey={EQUIPMENT_WEAPON_SLOT.key}
                        label={EQUIPMENT_WEAPON_SLOT.label}
                        item={activeSlotMap[EQUIPMENT_WEAPON_SLOT.key]}
                        characterId={selectedChar.id}
                        charAccent={selectedChar.bgHex}
                        enableCustomize
                        setCounts={equipmentSetEffects.counts}
                        crossGradeOverrides={equipmentSetEffects.crossGradeOverrides}
                        tooltipAlign="left"
                        onClear={() => clearSlotDirect('equipment', EQUIPMENT_WEAPON_SLOT.key)}
                        onOpenCards={() =>
                          openCustomize(
                            EQUIPMENT_WEAPON_SLOT.key,
                            EQUIPMENT_WEAPON_SLOT.label,
                            activeSlotMap[EQUIPMENT_WEAPON_SLOT.key],
                            'cards'
                          )
                        }
                        onOpenStone={() =>
                          openCustomize(
                            EQUIPMENT_WEAPON_SLOT.key,
                            EQUIPMENT_WEAPON_SLOT.label,
                            activeSlotMap[EQUIPMENT_WEAPON_SLOT.key],
                            'stone'
                          )
                        }
                        onOpenProperties={() =>
                          openCustomize(
                            EQUIPMENT_WEAPON_SLOT.key,
                            EQUIPMENT_WEAPON_SLOT.label,
                            activeSlotMap[EQUIPMENT_WEAPON_SLOT.key],
                            'properties'
                          )
                        }
                        onClick={() =>
                          openPicker(
                            'equipment',
                            EQUIPMENT_WEAPON_SLOT.key,
                            EQUIPMENT_WEAPON_SLOT.label,
                            activeSlotMap[EQUIPMENT_WEAPON_SLOT.key]
                          )
                        }
                      />
                      <EquipmentSlotButton slotKey="swap" label="Troca de Arma" disabled />
                    </div>

                    <div className="flex flex-col gap-2.5">
                      {EQUIPMENT_RIGHT_ROWS.map((row, rowIdx) => (
                        <div key={rowIdx} className="grid grid-cols-2 gap-2.5">
                          {row.map((slot) => (
                            <EquipmentSlotButton
                              key={slot.key}
                              slotKey={slot.key}
                              label={slot.label}
                              item={activeSlotMap[slot.key]}
                              characterId={selectedChar.id}
                              charAccent={selectedChar.bgHex}
                              enableCustomize
                              setCounts={equipmentSetEffects.counts}
                              crossGradeOverrides={equipmentSetEffects.crossGradeOverrides}
                              tooltipAlign="left"
                              onClear={() => clearSlotDirect('equipment', slot.key)}
                              onOpenCards={() =>
                                openCustomize(
                                  slot.key,
                                  slot.label,
                                  activeSlotMap[slot.key],
                                  'cards'
                                )
                              }
                              onOpenProperties={() =>
                                openCustomize(
                                  slot.key,
                                  slot.label,
                                  activeSlotMap[slot.key],
                                  'properties'
                                )
                              }
                              onClick={() =>
                                openPicker(
                                  'equipment',
                                  slot.key,
                                  slot.label,
                                  activeSlotMap[slot.key]
                                )
                              }
                            />
                          ))}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeSubTab === 'pet' && (
            <div
              style={stageBackgroundStyle}
              className="relative overflow-hidden p-6 sm:p-8 transition-all duration-500"
            >
              <div className="relative z-10 flex flex-col sm:flex-row items-center justify-center gap-8">
                <div className="w-60 sm:w-72">
                  <CharacterShowcase char={selectedChar} compactHeight />
                </div>
                <div className="flex flex-col items-center gap-3">
                  <span className="text-sm uppercase tracking-wider font-semibold text-amber-300">
                    Mascote Equipado
                  </span>
                  <div className="relative group">
                    <button
                      type="button"
                      onClick={() => openPicker('pet', PET_SLOT.key, PET_SLOT.label, charState.pet)}
                      style={
                        charState.pet
                          ? {
                              borderColor: `${selectedChar.bgHex}aa`,
                              boxShadow: `0 0 24px -6px ${selectedChar.bgHex}88`,
                            }
                          : undefined
                      }
                      className={`w-40 h-40 rounded-2xl border-2 backdrop-blur-sm transition-all flex flex-col items-center justify-center p-3 text-center gap-2 ${
                        charState.pet
                          ? 'bg-[#12192b]/90 text-white hover:bg-[#172138]/95'
                          : 'border-zinc-800/90 bg-[#0b101d]/75 hover:border-zinc-600 text-zinc-400'
                      }`}
                    >
                      <SubTabIcon id="pet" />
                      <span className="text-sm font-bold">
                        {charState.pet ? charState.pet.name : 'Selecionar Pet'}
                      </span>
                      <span className="text-xs text-zinc-400">
                        {charState.pet ? 'Clique para trocar' : '1 slot de mascote'}
                      </span>
                    </button>
                    {charState.pet && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          clearSlotDirect('pet', PET_SLOT.key);
                        }}
                        title="Desequipar Mascote"
                        aria-label="Desequipar Mascote"
                        className="absolute -bottom-2 -right-2 z-30 w-7 h-7 rounded-lg bg-rose-600/95 hover:bg-rose-500 text-white flex items-center justify-center shadow-md border border-rose-300/60 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeSubTab === 'runes' && (
            <div
              style={stageBackgroundStyle}
              className="relative overflow-hidden p-4 sm:p-5 transition-all duration-500"
            >
              <RunesPanel
                char={selectedChar}
                charState={charState}
                updateCharacter={updateCharacter}
              />
            </div>
          )}

          {activeSubTab === 'awakening' && (
            <div
              style={stageBackgroundStyle}
              className="relative overflow-hidden p-4 sm:p-5 transition-all duration-500"
            >
              <AwakeningTreePanel
                char={selectedChar}
                charState={charState}
                updateCharacter={updateCharacter}
              />
            </div>
          )}

          {activeSubTab === 'chase' && (
            <div
              style={stageBackgroundStyle}
              className="relative overflow-hidden p-4 sm:p-5 transition-all duration-500"
            >
              <ChaseLevelPanel
                char={selectedChar}
                charState={charState}
                accountCollections={saveData.accountCollections}
                updateCharacter={updateCharacter}
                onUpdateChaseAccount={onUpdateChaseAccount}
                onApplyChaseToAll={onApplyChaseToAll}
              />
            </div>
          )}

          {/* RESUMO DE CONJUNTOS ATIVOS + PENDÊNCIAS (aba Equipamento) */}
          {activeSubTab === 'equipment' && equipmentAudit.equippedCount > 0 && (
            <div className="border-t border-zinc-800/90 bg-[#0b101e]/95 px-4 py-3 space-y-2.5">
              {/* Conjuntos Ativos */}
              {equipmentSetEffects.activeSets.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                    Conjuntos Equipados
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {equipmentSetEffects.activeSets
                      .filter((s) => !equipmentSetEffects.crossGradeOverrides?.[s.id])
                      .map((setInfo) => {
                        const hasActive = setInfo.activeTiers.length > 0;
                        const nextTier = setInfo.bonuses.find(
                          (b) => b.pieces > setInfo.equippedCount
                        );
                        return (
                          <div
                            key={setInfo.id}
                            className={`rounded-xl border px-3 py-2 text-xs ${
                              hasActive
                                ? 'border-emerald-500/35 bg-emerald-500/8'
                                : 'border-zinc-800/80 bg-zinc-950/60'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className={`font-bold truncate ${
                                  hasActive ? 'text-emerald-300' : 'text-zinc-300'
                                }`}
                              >
                                {setInfo.name}
                              </span>
                              <span
                                className={`font-mono font-bold px-1.5 py-0.5 rounded text-[11px] shrink-0 ${
                                  hasActive
                                    ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/40'
                                    : 'bg-zinc-900 text-zinc-400 border border-zinc-800'
                                }`}
                              >
                                {setInfo.equippedCount}/{setInfo.maxPieces}
                              </span>
                            </div>
                            {hasActive ? (
                              <div className="mt-1 text-[11px] text-amber-200/90 leading-snug">
                                {setInfo.activeTiers
                                  .slice(-2)
                                  .map((t) => `${t.pieces}p: ${t.label}`)
                                  .join(' • ')}
                              </div>
                            ) : (
                              <div className="mt-1 text-[11px] text-zinc-500">
                                Nenhum bônus de conjunto ativo ainda
                              </div>
                            )}
                            {nextTier && (
                              <div className="mt-0.5 text-[11px] text-zinc-400">
                                Próximo ({nextTier.pieces}p): {nextTier.label}
                              </div>
                            )}
                          </div>
                        );
                      })}
                  </div>
                </div>
              )}

              {/* Pendências rápidas */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 mr-1">
                  Checklist:
                </span>
                {equipmentAudit.emptyCardSlots === 0 &&
                equipmentAudit.incompletePropLabels.length === 0 &&
                equipmentAudit.missingStoneLabels.length === 0 ? (
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-400/40 text-emerald-300">
                    ✓ Todas as peças equipadas estão completas
                  </span>
                ) : (
                  <>
                    {equipmentAudit.emptyCardSlots > 0 && (
                      <span
                        title={`Cartas faltando: ${equipmentAudit.missingCardLabels.join(', ')}`}
                        className="text-xs font-semibold px-2 py-0.5 rounded-md bg-sky-500/15 border border-sky-400/35 text-sky-200 cursor-help"
                      >
                        {equipmentAudit.emptyCardSlots} espaço(s) de carta vazio(s)
                      </span>
                    )}
                    {equipmentAudit.incompletePropLabels.length > 0 && (
                      <span
                        title={`Propriedades incompletas: ${equipmentAudit.incompletePropLabels.join(', ')}`}
                        className="text-xs font-semibold px-2 py-0.5 rounded-md bg-purple-500/15 border border-purple-400/35 text-purple-200 cursor-help"
                      >
                        {equipmentAudit.incompletePropLabels.length} item(ns) com propriedades incompletas
                      </span>
                    )}
                    {equipmentAudit.missingStoneLabels.length > 0 && (
                      <span
                        title={`Sem pedra (+0): ${equipmentAudit.missingStoneLabels.join(', ')}`}
                        className="text-xs font-semibold px-2 py-0.5 rounded-md bg-amber-500/15 border border-amber-400/35 text-amber-200 cursor-help"
                      >
                        {equipmentAudit.missingStoneLabels.length} peça(s) sem pedra (+0)
                      </span>
                    )}
                  </>
                )}
              </div>
            </div>
          )}

          {/* PAINEL DE STATUS INFERIOR */}
          <div className="rounded-b-2xl border-t border-zinc-800/90 bg-[#0d1320]/95">
            <div className="px-4 py-2.5 border-b border-zinc-800/90 flex items-center justify-between gap-2 bg-[#0a0f1a]">
              <div className="flex items-center gap-2.5">
                <span className="text-sm font-bold uppercase tracking-wider text-zinc-200">
                  Status
                </span>
                <span className="px-2.5 py-0.5 rounded-md bg-amber-500/15 border border-amber-400/50 font-black text-sm text-amber-300 tracking-wide">
                  {stats.rank}
                </span>
              </div>
              {equipmentSetEffects.activeSets.some((s) => s.activeTiers.length > 0) && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {equipmentSetEffects.activeSets
                    .filter((s) => s.activeTiers.length > 0)
                    .map((s) => (
                      <span
                        key={s.id}
                        className="text-xs font-semibold px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-400/40 text-emerald-300"
                      >
                        {s.name} ({s.equippedCount}/{s.maxPieces})
                      </span>
                    ))}
                </div>
              )}
            </div>

            <div className="p-4 space-y-2.5">
              {/* ATAQUE TOTAL */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-amber-500/10 border border-amber-400/35 px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <span className="text-sm sm:text-base font-bold text-amber-300">
                    Ataque Total
                  </span>
                  <span className="text-xs font-mono px-2 py-0.5 rounded bg-zinc-900/90 border border-zinc-700/80 text-zinc-200">
                    {selectedChar.resourceType || 'MP'}
                  </span>
                </div>
                <span className="text-lg sm:text-xl font-black font-mono text-amber-300">
                  {stats.totalAttack.toLocaleString('pt-BR')}
                  {stats.errorMargin > 0 && (
                    <span className="text-sm font-semibold text-amber-200/75 ml-1.5">
                      ± {stats.errorMargin.toLocaleString('pt-BR')}
                    </span>
                  )}
                </span>
              </div>

              {/* GRID DE ATRIBUTOS 2 COLUNAS (41 STATUS DO JOGO) */}
              <div className="max-h-80 overflow-y-auto rounded-xl border border-zinc-800/80 bg-[#090d16]/75 divide-y divide-zinc-800/60">
                {statRows.map((row) => (
                  <div
                    key={row.leftLabel}
                    className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-zinc-800/60 text-sm"
                  >
                    <div className="flex items-center justify-between px-3.5 py-2 gap-2">
                      <span className="text-zinc-300 truncate" title={row.leftLabel}>
                        {row.leftLabel}
                      </span>
                      <span className="font-mono font-semibold text-zinc-100 shrink-0">
                        {row.leftVal}
                      </span>
                    </div>
                    {row.rightLabel ? (
                      <div className="flex items-center justify-between px-3.5 py-2 gap-2">
                        <span className="text-zinc-300 truncate" title={row.rightLabel}>
                          {row.rightLabel}
                        </span>
                        <span className="font-mono font-semibold text-zinc-100 shrink-0">
                          {row.rightVal}
                        </span>
                      </div>
                    ) : (
                      <div className="hidden sm:block" />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <EquipmentPickerModal
        open={Boolean(pickerState)}
        characterId={selectedChar.id}
        characterName={selectedChar.name}
        category={pickerState?.category}
        slotKey={pickerState?.slotKey}
        slotLabel={pickerState?.slotLabel || ''}
        currentItem={pickerState?.currentItem}
        getDeltaTotalAttack={
          pickerState
            ? (candidate) =>
                simulateDeltaTotalAttack(pickerState.category, pickerState.slotKey, candidate)
            : undefined
        }
        onSelect={handleSelectItem}
        onClear={handleClearItem}
        onClose={() => setPickerState(null)}
      />

      <EquipmentCustomizeModal
        open={Boolean(customizeState)}
        characterName={selectedChar.name}
        slotKey={customizeState?.slotKey}
        slotLabel={customizeState?.slotLabel || ''}
        item={customizeState?.item}
        initialTab={customizeState?.initialTab || 'properties'}
        getDeltaTotalAttack={
          customizeState
            ? (draftItem) =>
                simulateDeltaTotalAttack('equipment', customizeState.slotKey, draftItem)
            : undefined
        }
        onSave={handleSaveCustomization}
        onClose={() => setCustomizeState(null)}
      />

      <TitlePickerModal
        open={titlePickerOpen}
        characterName={selectedChar.name}
        currentItem={charState.title}
        onSelect={(titleItem) => {
          updateCharacter(selectedChar.id, (prev) => ({ ...prev, title: titleItem }));
          setTitlePickerOpen(false);
        }}
        onClear={() => {
          updateCharacter(selectedChar.id, (prev) => ({ ...prev, title: null }));
          setTitlePickerOpen(false);
        }}
        onClose={() => setTitlePickerOpen(false)}
      />
    </div>
  );
}
