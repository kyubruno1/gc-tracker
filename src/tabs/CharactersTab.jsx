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

function EquipmentSlotButton({ label, item, onClick, accent = 'indigo', disabled = false, badge = null }) {
  if (disabled) {
    return (
      <div
        title={`${label} (desativado)`}
        className="w-[74px] h-[66px] sm:w-[82px] sm:h-[70px] rounded-xl border border-dashed border-zinc-800/80 bg-zinc-950/35 flex flex-col items-center justify-center gap-1 text-zinc-600 select-none"
      >
        <span className="text-[10px] font-medium text-center leading-tight px-1 opacity-60">
          {label}
        </span>
      </div>
    );
  }

  const equipped = Boolean(item);
  const activeBorder =
    accent === 'purple'
      ? 'border-purple-400/70 bg-purple-500/15 hover:bg-purple-500/20'
      : accent === 'amber'
      ? 'border-amber-400/70 bg-amber-500/15 hover:bg-amber-500/20'
      : 'border-indigo-400/70 bg-indigo-500/15 hover:bg-indigo-500/20';

  return (
    <button
      type="button"
      onClick={onClick}
      title={equipped ? `${label}: ${item.name} (clique para alterar)` : `Clique para equipar ${label}`}
      className={`group relative w-[74px] h-[66px] sm:w-[82px] sm:h-[70px] rounded-xl border transition-all flex flex-col items-center justify-center px-1.5 py-1 text-center ${
        equipped
          ? activeBorder
          : 'border-zinc-700/80 bg-[#0d1320]/90 hover:border-indigo-400/60 hover:bg-zinc-900/90'
      }`}
    >
      <span className="text-[9px] uppercase tracking-wider text-zinc-400 group-hover:text-zinc-200 leading-none">
        {label}
      </span>
      {equipped ? (
        <span className="mt-1 text-[10px] font-semibold text-zinc-100 leading-tight line-clamp-2 break-words">
          {item.name}
        </span>
      ) : (
        <span className="mt-1 text-base leading-none text-zinc-600 group-hover:text-indigo-300 font-light">
          +
        </span>
      )}
      {badge}
    </button>
  );
}

function CharacterPortrait({ char }) {
  const [fullArtError, setFullArtError] = useState(false);
  const [avatarError, setAvatarError] = useState(false);

  useEffect(() => {
    setFullArtError(false);
    setAvatarError(false);
  }, [char.id]);

  return (
    <div className="relative flex items-center justify-center">
      <div
        className="w-40 h-40 sm:w-52 sm:h-52 rounded-2xl border-2 overflow-hidden flex items-center justify-center shadow-2xl transition-all"
        style={{
          borderColor: `${char.bgHex}cc`,
          background: `radial-gradient(circle at 50% 35%, ${char.bgHex}55, #090d16 78%)`,
        }}
      >
        {!fullArtError ? (
          <img
            src={`./characters/${char.id}.png`}
            alt={char.name}
            onError={() => setFullArtError(true)}
            className="w-full h-full object-contain p-2 drop-shadow-lg"
          />
        ) : !avatarError ? (
          <img
            src={`./avatars/${char.id}.png`}
            alt={char.name}
            onError={() => setAvatarError(true)}
            className="w-28 h-28 sm:w-36 sm:h-36 rounded-2xl object-cover border border-white/20 shadow-xl"
          />
        ) : (
          <span
            className="text-4xl font-black tracking-tight"
            style={{ color: char.textHex }}
          >
            {char.name.slice(0, 2).toUpperCase()}
          </span>
        )}
      </div>
    </div>
  );
}

export function CharactersTab({
  filteredCharacters,
  saveData,
  updateCharacter,
  toggleCharacterFavorite,
  setCharacterPowerRange,
}) {
  const [selectedCharId, setSelectedCharId] = useState(
    () => filteredCharacters[0]?.id || 'elesis'
  );
  const [activeSubTab, setActiveSubTab] = useState('equipment');
  const [statusMode, setStatusMode] = useState('mission');
  const [pickerState, setPickerState] = useState(null);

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
  const stats = useMemo(() => calculateCharacterStats(charState), [charState]);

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
            const charStats = calculateCharacterStats(st);

            return (
              <button
                key={char.id}
                type="button"
                onClick={() => setSelectedCharId(char.id)}
                className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl border text-left transition-all shrink-0 lg:shrink lg:w-full ${
                  isSelected
                    ? 'bg-indigo-600/25 border-indigo-400/70 text-white shadow-sm'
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

      {/* PAINEL PRINCIPAL DO PERSONAGEM (LAYOUT DA PRINT NO TEMA DO SITE) */}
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

        {/* ÁREA DE EQUIPAMENTOS + IMAGEM DO PERSONAGEM */}
        <div className="rounded-2xl border border-zinc-800/90 bg-[#111827]/95 shadow-xl shadow-black/25 overflow-hidden">
          <div className="px-4 py-2.5 bg-[#0d1320] border-b border-zinc-800 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: selectedChar.bgHex }}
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
            <div className="p-4 sm:p-6 bg-[radial-gradient(ellipse_at_center,_rgba(99,102,241,0.10),_transparent_68%)]">
              <div className="grid grid-cols-1 md:grid-cols-[auto_1fr_auto] gap-6 items-center justify-items-center">
                {/* COLUNA ESQUERDA: Elmo, Cota, Calça, Luva, Bota, Capa */}
                <div className="grid grid-cols-3 md:grid-cols-1 gap-2">
                  {EQUIPMENT_LEFT_SLOTS.map((slot) => (
                    <EquipmentSlotButton
                      key={slot.key}
                      label={slot.label}
                      item={activeSlotMap[slot.key]}
                      accent={isVisual ? 'purple' : 'indigo'}
                      onClick={() =>
                        openPicker(activeSubTab, slot.key, slot.label, activeSlotMap[slot.key])
                      }
                    />
                  ))}
                </div>

                {/* CENTRO: IMAGEM DO PERSONAGEM */}
                <div className="flex flex-col items-center justify-center gap-3 py-2">
                  <CharacterPortrait char={selectedChar} />
                  <div className="text-center space-y-1">
                    <div
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold border"
                      style={{
                        backgroundColor: selectedChar.bgHex,
                        color: selectedChar.textHex,
                        borderColor:
                          selectedChar.textHex === '#18181b'
                            ? 'rgba(0,0,0,0.2)'
                            : 'rgba(255,255,255,0.2)',
                      }}
                    >
                      <span>{selectedChar.name}</span>
                    </div>
                    <p className="text-[11px] text-zinc-400">
                      {isVisual
                        ? 'Visual equipado (camada estética)'
                        : 'Equipamento principal de combate'}
                    </p>
                  </div>
                </div>

                {/* COLUNA DIREITA: Topo (Arma + Troca de Arma vazia) + 2x5 Acessórios */}
                <div className="flex flex-col items-center md:items-end gap-4">
                  <div className="grid grid-cols-2 gap-2">
                    <EquipmentSlotButton
                      label={EQUIPMENT_WEAPON_SLOT.label}
                      item={activeSlotMap[EQUIPMENT_WEAPON_SLOT.key]}
                      accent={isVisual ? 'purple' : 'indigo'}
                      onClick={() =>
                        openPicker(
                          activeSubTab,
                          EQUIPMENT_WEAPON_SLOT.key,
                          EQUIPMENT_WEAPON_SLOT.label,
                          activeSlotMap[EQUIPMENT_WEAPON_SLOT.key]
                        )
                      }
                    />
                    <EquipmentSlotButton label="Troca de Arma" disabled />
                  </div>

                  <div className="flex flex-col gap-2">
                    {EQUIPMENT_RIGHT_ROWS.map((row, rowIdx) => (
                      <div key={rowIdx} className="grid grid-cols-2 gap-2">
                        {row.map((slot) => (
                          <EquipmentSlotButton
                            key={slot.key}
                            label={slot.label}
                            item={activeSlotMap[slot.key]}
                            accent={isVisual ? 'purple' : 'indigo'}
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
            <div className="p-6 sm:p-8 bg-[radial-gradient(ellipse_at_center,_rgba(245,158,11,0.08),_transparent_68%)]">
              <div className="flex flex-col sm:flex-row items-center justify-center gap-8">
                <CharacterPortrait char={selectedChar} />
                <div className="flex flex-col items-center gap-3">
                  <span className="text-xs uppercase tracking-wider font-semibold text-amber-300">
                    Mascote Equipado
                  </span>
                  <button
                    type="button"
                    onClick={() => openPicker('pet', PET_SLOT.key, PET_SLOT.label, charState.pet)}
                    className={`w-36 h-36 rounded-2xl border-2 transition-all flex flex-col items-center justify-center p-3 text-center gap-2 ${
                      charState.pet
                        ? 'border-amber-400/70 bg-amber-500/15 hover:bg-amber-500/20 text-white'
                        : 'border-zinc-700/80 bg-[#0d1320]/90 hover:border-amber-400/60 text-zinc-400'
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
            <div className="p-6 sm:p-8 bg-[radial-gradient(ellipse_at_center,_rgba(16,185,129,0.08),_transparent_68%)] space-y-5">
              <div className="flex flex-col md:flex-row items-center justify-center gap-8">
                <CharacterPortrait char={selectedChar} />
                <div className="space-y-3">
                  <div className="text-center md:text-left">
                    <div className="text-xs uppercase tracking-wider font-semibold text-emerald-300">
                      5 Runas de Raiva (Sincronizadas com a aba Runas Raiva)
                    </div>
                    <p className="text-[11px] text-zinc-400 mt-0.5">
                      Clique no slot para escolher uma runa ou ative/desative diretamente.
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
                          className={`rounded-xl border p-3 flex flex-col items-center justify-center gap-1.5 min-w-[96px] transition-all ${
                            isActive
                              ? 'bg-emerald-500/15 border-emerald-400/65 text-emerald-100 hover:bg-emerald-500/20'
                              : 'bg-[#0d1320]/90 border-zinc-800 text-zinc-400 hover:border-indigo-400/60 hover:text-zinc-200'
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

          {/* PAINEL DE STATUS INFERIOR (IGUAL À PRINT) */}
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
                  <span className="text-[10px] text-zinc-400 hidden sm:inline">
                    (aguardando fórmula oficial)
                  </span>
                </div>
                <span className="text-base sm:text-lg font-black font-mono text-amber-300">
                  {stats.totalAttack.toLocaleString('pt-BR')}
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
