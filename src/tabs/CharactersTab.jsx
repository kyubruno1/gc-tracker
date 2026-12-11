import React, { useEffect, useMemo, useState } from 'react';
import { EquipmentPickerModal } from '../components/modals/EquipmentPickerModal';
import { CharacterAvatar } from '../components/ui/CharacterAvatar';
import { PowerSelect } from '../components/ui/PowerSelect';
import { RuneHeaderIcon } from '../components/ui/RuneHeaderIcon';
import {
  CHARACTER_SUBTABS,
  EQUIPMENT_LEFT_SLOTS,
  EQUIPMENT_RIGHT_ROWS,
  EQUIPMENT_WEAPON_SLOT,
  PET_SLOT,
  RUNE_SLOTS,
} from '../constants/equipmentCatalog';
import { calculateCharacterStats } from '../utils/calculations';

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
    case 'arma':
      return (
        <svg {...common}>
          <path d="M14.5 4.5l5 5-9.5 9.5H5v-5l9.5-9.5z" />
          <path d="M4 20l4-4" />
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

function EquipmentSlotButton({
  slotKey,
  label,
  item,
  onClick,
  charAccent,
  disabled = false,
}) {
  if (disabled) {
    return (
      <div
        title={`${label} (desativado)`}
        className="w-[68px] h-[64px] sm:w-[76px] sm:h-[68px] rounded-xl border border-dashed border-zinc-800/70 bg-[#090d16]/45 flex flex-col items-center justify-center gap-1 text-zinc-700 select-none"
      >
        <span className="text-[9px] font-medium text-center leading-tight px-1 opacity-60">
          {label}
        </span>
      </div>
    );
  }

  const equipped = Boolean(item);

  return (
    <button
      type="button"
      onClick={onClick}
      title={equipped ? `${label}: ${item.name} (clique para alterar)` : `Clique para equipar ${label}`}
      style={
        equipped
          ? {
              borderColor: `${charAccent}aa`,
              boxShadow: `0 0 18px -6px ${charAccent}88`,
            }
          : undefined
      }
      className={`group relative w-[68px] h-[64px] sm:w-[76px] sm:h-[68px] rounded-xl border backdrop-blur-sm transition-all flex flex-col items-center justify-center px-1.5 py-1 text-center ${
        equipped
          ? 'bg-[#12192b]/90 hover:bg-[#172138]/95 text-zinc-100'
          : 'border-zinc-800/90 bg-[#0b101d]/75 text-zinc-500 hover:border-zinc-600 hover:text-zinc-200 hover:bg-[#111827]/85'
      }`}
    >
      {equipped ? (
        <>
          <span className="text-[8px] uppercase tracking-wider text-zinc-400 leading-none">
            {label}
          </span>
          <span className="mt-1 text-[10px] font-semibold text-zinc-100 leading-tight line-clamp-2 break-words">
            {item.name}
          </span>
          {item.enhancement && (
            <span
              className="absolute -bottom-1.5 -right-1.5 px-1.5 py-0.5 rounded-md text-[9px] font-mono font-bold text-white shadow"
              style={{ backgroundColor: charAccent }}
            >
              +{item.enhancement}
            </span>
          )}
        </>
      ) : (
        <>
          <SlotIcon slotKey={slotKey} className="w-5 h-5 opacity-75 group-hover:opacity-100 transition-opacity" />
          <span className="mt-1 text-[9px] font-medium text-zinc-500 group-hover:text-zinc-300 leading-none truncate max-w-full">
            {label}
          </span>
        </>
      )}
    </button>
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
        <div className="relative z-10 flex flex-col items-center gap-3">
          <img
            src={`./avatars/${char.id}.png`}
            alt={char.name}
            onError={() => setSrcStage(3)}
            style={{
              boxShadow: `0 0 42px -4px ${char.bgHex}aa`,
              borderColor: `${char.bgHex}cc`,
            }}
            className="w-32 h-32 sm:w-44 sm:h-44 rounded-3xl object-cover border-2 transition-all duration-300"
          />
          <span className="text-[10px] text-zinc-400/80 bg-[#090d16]/70 border border-zinc-800/80 px-2.5 py-0.5 rounded-full">
            Arte completa: <code className="text-zinc-300">public/characters/{char.id}.webp</code>
          </span>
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
  setCharacterPowerRange,
  focusCharId,
}) {
  const [selectedCharId, setSelectedCharId] = useState(
    () => focusCharId || filteredCharacters[0]?.id || 'elesis'
  );
  const [activeSubTab, setActiveSubTab] = useState('equipment');
  const [statusMode, setStatusMode] = useState('mission');
  const [pickerState, setPickerState] = useState(null);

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

  const selectedChar =
    filteredCharacters.find((c) => c.id === selectedCharId) || filteredCharacters[0];

  const charState = selectedChar ? saveData.characters[selectedChar.id] : null;
  const stats = useMemo(
    () => calculateCharacterStats(charState, selectedChar?.resourceType || 'MP'),
    [charState, selectedChar?.resourceType]
  );

  if (!selectedChar || !charState) return null;

  const isVisual = activeSubTab === 'visual';
  const activeSlotMap = isVisual ? charState.visual || {} : charState.equipment || {};
  const wrathRunes = Array.isArray(charState.wrathRunes)
    ? charState.wrathRunes
    : [false, false, false, false, false];
  const runeItems = Array.isArray(charState.runeItems)
    ? charState.runeItems
    : [null, null, null, null, null];

  const openPicker = (category, slotKey, slotLabel, currentItem, runeIndex = null) => {
    setPickerState({ category, slotKey, slotLabel, currentItem, runeIndex });
  };

  const handleSelectItem = (item) => {
    if (!pickerState) return;
    const { category, slotKey, runeIndex } = pickerState;

    updateCharacter(selectedChar.id, (prev) => {
      if (category === 'equipment') {
        return { ...prev, equipment: { ...(prev.equipment || {}), [slotKey]: item } };
      }
      if (category === 'visual') {
        return { ...prev, visual: { ...(prev.visual || {}), [slotKey]: item } };
      }
      if (category === 'pet') {
        return { ...prev, pet: item };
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

  const handleClearItem = () => {
    if (!pickerState) return;
    const { category, slotKey, runeIndex } = pickerState;

    updateCharacter(selectedChar.id, (prev) => {
      if (category === 'equipment') {
        return { ...prev, equipment: { ...(prev.equipment || {}), [slotKey]: null } };
      }
      if (category === 'visual') {
        return { ...prev, visual: { ...(prev.visual || {}), [slotKey]: null } };
      }
      if (category === 'pet') {
        return { ...prev, pet: null };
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

    setPickerState(null);
  };

  const statRows = [
    { leftLabel: 'Ataque', leftVal: stats.attack.toLocaleString('pt-BR'), rightLabel: 'Defesa', rightVal: stats.defense.toLocaleString('pt-BR') },
    { leftLabel: 'Chance de Crítico', leftVal: `${stats.critChance.toFixed(2)}%`, rightLabel: 'HP', rightVal: stats.hp.toLocaleString('pt-BR') },
    { leftLabel: 'Dano Crítico', leftVal: `${stats.critDamage.toFixed(2)}%`, rightLabel: 'Redução de Dano Crítico', rightVal: `${stats.critDamageReduction.toFixed(2)}%` },
    { leftLabel: 'Ataque Especial', leftVal: stats.specialAttack.toLocaleString('pt-BR'), rightLabel: 'Defesa Especial', rightVal: stats.specialDefense.toLocaleString('pt-BR') },
    { leftLabel: 'Recuperação de HP', leftVal: `${stats.hpRecovery.toFixed(2)}%`, rightLabel: 'Recuperação de MP/AP', rightVal: `${stats.mpRecovery.toFixed(2)}%` },
    { leftLabel: 'Chance de Lança Infernal', leftVal: `${stats.hellSpearChance.toFixed(2)}%`, rightLabel: 'Redução Custo MP/AP', rightVal: `${stats.mpCostReduction.toFixed(2)}%` },
    { leftLabel: 'Dano da Lança Infernal', leftVal: stats.hellSpearDamage.toLocaleString('pt-BR'), rightLabel: 'EXP Adquirido', rightVal: `${stats.expBonus.toFixed(2)}%` },
    { leftLabel: 'Resistência à Contaminação', leftVal: `${stats.contaminationResist.toFixed(2)}%`, rightLabel: 'GP Adquirido', rightVal: `${stats.gpBonus.toFixed(2)}%` },
  ];

  // Fundo atmosférico com glow suave derivado da cor do personagem
  const stageBackgroundStyle = {
    background: `radial-gradient(ellipse 58% 68% at 50% 48%, ${selectedChar.bgHex}2e 0%, ${selectedChar.bgHex}12 38%, #0b0f1b 78%, #090d16 100%)`,
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-4 items-start">
      {/* LISTA DE PERSONAGENS */}
      <aside className="rounded-2xl border border-zinc-800/90 bg-[#111827]/95 shadow-lg shadow-black/20 overflow-hidden">
        <div className="px-3.5 py-2.5 bg-[#0d1320] border-b border-zinc-800 flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-zinc-300">
            Personagens ({filteredCharacters.length})
          </span>
        </div>

        <div className="flex lg:flex-col gap-1.5 p-2 overflow-x-auto lg:overflow-x-visible lg:max-h-[76vh] lg:overflow-y-auto">
          {filteredCharacters.map((char) => {
            const st = saveData.characters[char.id];
            const isSelected = char.id === selectedChar.id;
            const charStats = calculateCharacterStats(st, char.resourceType || 'MP');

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
                <div className="flex items-center gap-2 min-w-0">
                  <CharacterAvatar char={char} compact />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold truncate flex items-center gap-1">
                      <span>{char.name}</span>
                      {st?.favorite && <span className="text-amber-300 text-[10px]">★</span>}
                    </div>
                    <div className="text-[10px] font-mono text-zinc-400">
                      AT: {charStats.totalAttack.toLocaleString('pt-BR')}
                    </div>
                  </div>
                </div>
                <span className="hidden sm:inline-block text-[10px] font-mono px-1.5 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-zinc-400 shrink-0">
                  {charStats.equippedCount} eq.
                </span>
              </button>
            );
          })}
        </div>
      </aside>

      {/* PAINEL PRINCIPAL DO PERSONAGEM */}
      <section className="space-y-3">
        {/* 4 ABAS SUPERIORES: Equipamento | Visual | Pet | Runas */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1 bg-[#0d1320] p-1 rounded-xl border border-zinc-800/90">
            {CHARACTER_SUBTABS.map((sub) => {
              const active = activeSubTab === sub.id;
              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => setActiveSubTab(sub.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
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

          <div className="flex items-center gap-2">
            <PowerSelect
              value={charState.powerRange}
              onChange={(val) => setCharacterPowerRange(selectedChar.id, val)}
            />
            <button
              type="button"
              onClick={() => toggleCharacterFavorite(selectedChar.id)}
              title={charState.favorite ? 'Remover dos favoritos' : 'Marcar como favorito'}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                charState.favorite
                  ? 'bg-amber-500/20 text-amber-200 border-amber-400/50'
                  : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:text-zinc-200'
              }`}
            >
              {charState.favorite ? '★ Main' : '☆ Favoritar'}
            </button>
          </div>
        </div>

        {/* ÁREA DE EQUIPAMENTOS + SHOWCASE COM GLOW DO PERSONAGEM */}
        <div className="rounded-2xl border border-zinc-800/90 bg-[#0b0f1b] shadow-xl shadow-black/30 overflow-hidden">
          <div className="px-4 py-2.5 bg-[#0d1320]/95 border-b border-zinc-800 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{
                  backgroundColor: selectedChar.bgHex,
                  boxShadow: `0 0 8px ${selectedChar.bgHex}`,
                }}
              />
              <h2 className="text-sm font-bold text-white">{selectedChar.name}</h2>
              <span className="text-[11px] text-zinc-400">
                — {CHARACTER_SUBTABS.find((s) => s.id === activeSubTab)?.label}
              </span>
            </div>
            <span className="text-[11px] text-zinc-400">
              Clique em um slot para escolher o equipamento
            </span>
          </div>

          {(activeSubTab === 'equipment' || activeSubTab === 'visual') && (
            <div
              style={stageBackgroundStyle}
              className="relative overflow-hidden px-4 py-6 sm:px-8 sm:py-7 transition-all duration-500"
            >
              <div className="relative z-10 grid grid-cols-1 md:grid-cols-[auto_1fr_auto] gap-6 items-center justify-items-center">
                {/* COLUNA ESQUERDA: Elmo, Cota, Calça, Luva, Bota, Capa */}
                <div className="grid grid-cols-3 md:grid-cols-1 gap-2.5">
                  {EQUIPMENT_LEFT_SLOTS.map((slot) => (
                    <EquipmentSlotButton
                      key={slot.key}
                      slotKey={slot.key}
                      label={slot.label}
                      item={activeSlotMap[slot.key]}
                      charAccent={selectedChar.bgHex}
                      onClick={() =>
                        openPicker(activeSubTab, slot.key, slot.label, activeSlotMap[slot.key])
                      }
                    />
                  ))}
                </div>

                {/* CENTRO: IMAGEM TRANSPARENTE DE CORPO INTEIRO COM GLOW */}
                <div className="w-full flex flex-col items-center justify-center">
                  <CharacterShowcase char={selectedChar} />
                </div>

                {/* COLUNA DIREITA: Topo (Arma + Troca de Arma vazia) + 2x5 Acessórios */}
                <div className="flex flex-col items-center md:items-end gap-4">
                  <div className="grid grid-cols-2 gap-2.5">
                    <EquipmentSlotButton
                      slotKey={EQUIPMENT_WEAPON_SLOT.key}
                      label={EQUIPMENT_WEAPON_SLOT.label}
                      item={activeSlotMap[EQUIPMENT_WEAPON_SLOT.key]}
                      charAccent={selectedChar.bgHex}
                      onClick={() =>
                        openPicker(
                          activeSubTab,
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
                            charAccent={selectedChar.bgHex}
                            onClick={() =>
                              openPicker(
                                activeSubTab,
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
                  <span className="text-xs uppercase tracking-wider font-semibold text-amber-300">
                    Mascote Equipado
                  </span>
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
                    className={`w-36 h-36 rounded-2xl border-2 backdrop-blur-sm transition-all flex flex-col items-center justify-center p-3 text-center gap-2 ${
                      charState.pet
                        ? 'bg-[#12192b]/90 text-white hover:bg-[#172138]/95'
                        : 'border-zinc-800/90 bg-[#0b101d]/75 hover:border-zinc-600 text-zinc-400'
                    }`}
                  >
                    <SubTabIcon id="pet" />
                    <span className="text-xs font-bold">
                      {charState.pet ? charState.pet.name : 'Selecionar Pet'}
                    </span>
                    <span className="text-[10px] text-zinc-400">
                      {charState.pet ? 'Clique para trocar' : '1 slot de mascote'}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeSubTab === 'runes' && (
            <div
              style={stageBackgroundStyle}
              className="relative overflow-hidden p-6 sm:p-8 transition-all duration-500"
            >
              <div className="relative z-10 flex flex-col md:flex-row items-center justify-center gap-8">
                <div className="w-56 sm:w-64 shrink-0">
                  <CharacterShowcase char={selectedChar} compactHeight />
                </div>
                <div className="space-y-3">
                  <div className="text-center md:text-left">
                    <div className="text-xs uppercase tracking-wider font-semibold text-emerald-300">
                      5 Runas de Raiva (Sincronizadas com a aba Runas Raiva)
                    </div>
                    <p className="text-[11px] text-zinc-400 mt-0.5">
                      Clique no slot para escolher uma runa ou remover.
                    </p>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                    {RUNE_SLOTS.map((rune) => {
                      const isActive = Boolean(wrathRunes[rune.index]);
                      const equippedRune = runeItems[rune.index];
                      return (
                        <button
                          key={rune.key}
                          type="button"
                          onClick={() =>
                            openPicker(
                              'runes',
                              rune.key,
                              `${rune.label} (${rune.slotLabel})`,
                              equippedRune || (isActive ? { id: rune.key, name: 'Runa da Raiva' } : null),
                              rune.index
                            )
                          }
                          style={
                            isActive
                              ? {
                                  borderColor: `${selectedChar.bgHex}aa`,
                                  boxShadow: `0 0 18px -6px ${selectedChar.bgHex}88`,
                                }
                              : undefined
                          }
                          className={`rounded-xl border backdrop-blur-sm p-3 flex flex-col items-center justify-center gap-1.5 min-w-[96px] transition-all ${
                            isActive
                              ? 'bg-[#12192b]/90 text-zinc-100 hover:bg-[#172138]/95'
                              : 'bg-[#0b101d]/75 border-zinc-800/90 text-zinc-400 hover:border-zinc-600 hover:text-zinc-200'
                          }`}
                        >
                          <RuneHeaderIcon index={rune.index} />
                          <span className="text-[10px] font-semibold truncate max-w-[84px]">
                            {equippedRune?.name || (isActive ? 'Equipada' : 'Vazia')}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* PAINEL DE STATUS INFERIOR */}
          <div className="border-t border-zinc-800/90 bg-[#0d1320]/95">
            <div className="px-4 py-2.5 border-b border-zinc-800/90 flex flex-wrap items-center justify-between gap-2 bg-[#0a0f1a]">
              <div className="flex items-center gap-2.5">
                <span className="text-xs font-bold uppercase tracking-wider text-zinc-200">
                  Status
                </span>
                <span className="px-2 py-0.5 rounded-md bg-amber-500/15 border border-amber-400/50 font-black text-xs text-amber-300 tracking-wide">
                  {stats.rank}
                </span>
              </div>

              <div className="inline-flex items-center rounded-lg border border-zinc-800 bg-zinc-950 p-0.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => setStatusMode('mission')}
                  className={`px-2.5 py-0.5 rounded-md font-semibold transition-colors ${
                    statusMode === 'mission'
                      ? 'bg-sky-600 text-white'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  Missão
                </button>
                <button
                  type="button"
                  onClick={() => setStatusMode('pvp')}
                  className={`px-2.5 py-0.5 rounded-md font-semibold transition-colors ${
                    statusMode === 'pvp'
                      ? 'bg-sky-600 text-white'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  PvP
                </button>
              </div>
            </div>

            <div className="p-4 space-y-2.5">
              {/* ATAQUE TOTAL */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-amber-500/10 border border-amber-400/35 px-3.5 py-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs sm:text-sm font-bold text-amber-300">
                    Ataque Total
                  </span>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-zinc-900/90 border border-zinc-700/80 text-zinc-300">
                    {selectedChar.resourceType || 'MP'}
                  </span>
                </div>
                <span className="text-base sm:text-lg font-black font-mono text-amber-300">
                  {stats.totalAttack.toLocaleString('pt-BR')}
                  {stats.errorMargin > 0 && (
                    <span className="text-xs font-semibold text-amber-200/75 ml-1.5">
                      ± {stats.errorMargin.toLocaleString('pt-BR')}
                    </span>
                  )}
                </span>
              </div>

              {/* GRID DE ATRIBUTOS 2 COLUNAS */}
              <div className="max-h-56 overflow-y-auto rounded-xl border border-zinc-800/80 bg-[#090d16]/75 divide-y divide-zinc-800/60">
                {statRows.map((row) => (
                  <div
                    key={row.leftLabel}
                    className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-zinc-800/60 text-xs"
                  >
                    <div className="flex items-center justify-between px-3 py-1.5 gap-2">
                      <span className="text-zinc-400">{row.leftLabel}</span>
                      <span className="font-mono font-semibold text-zinc-100">{row.leftVal}</span>
                    </div>
                    <div className="flex items-center justify-between px-3 py-1.5 gap-2">
                      <span className="text-zinc-400">{row.rightLabel}</span>
                      <span className="font-mono font-semibold text-zinc-100">{row.rightVal}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <EquipmentPickerModal
        open={Boolean(pickerState)}
        characterName={selectedChar.name}
        category={pickerState?.category}
        slotKey={pickerState?.slotKey}
        slotLabel={pickerState?.slotLabel || ''}
        currentItem={pickerState?.currentItem}
        onSelect={handleSelectItem}
        onClear={handleClearItem}
        onClose={() => setPickerState(null)}
      />
    </div>
  );
}
