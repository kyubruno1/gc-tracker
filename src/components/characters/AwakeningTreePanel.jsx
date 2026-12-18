import React, { useMemo, useState } from 'react';
import {
  AWAKENING_CORE_TYPES,
  AWAKENING_TREE_HEIGHT,
  AWAKENING_TREE_WIDTH,
  D1_TREE_NODES,
  D2_REQUIRED_D1_INDEX,
  D2_TREE_NODES,
  formatCorePropertyValue,
  getAwakeningRollGrade,
  getCorePropertyDef,
} from '../../constants/awakeningCatalog';
import { ROLL_GRADE_STYLES } from '../../constants/equipmentSystem';
import { calculateAwakeningBonuses } from '../../utils/calculations';
import { AwakeningCoreModal } from '../modals/AwakeningCoreModal';

function LockIcon({ className = 'w-3.5 h-3.5' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}

export function AwakeningTreePanel({ char, charState, updateCharacter }) {
  const [editingNode, setEditingNode] = useState(null);

  const d1Checks = Array.isArray(charState.awakening?.d1Checks)
    ? charState.awakening.d1Checks
    : D1_TREE_NODES.map(() => false);
  const d2Checks = Array.isArray(charState.awakening?.d2Checks)
    ? charState.awakening.d2Checks
    : D2_TREE_NODES.map(() => false);
  const coreProps = charState.awakening?.coreProps || {};

  const bonuses = useMemo(
    () => calculateAwakeningBonuses(charState.awakening),
    [charState.awakening]
  );

  const isNodeUnlocked = (node) => {
    if (node.branch === 'd1') {
      return node.index === 0 || Boolean(d1Checks[node.index - 1]);
    }
    if (node.index === 0) {
      return Boolean(d1Checks[D2_REQUIRED_D1_INDEX]);
    }
    return Boolean(d2Checks[node.index - 1]);
  };

  const isNodeActive = (node) =>
    node.branch === 'd1' ? Boolean(d1Checks[node.index]) : Boolean(d2Checks[node.index]);

  const applyAwakeningState = (nextD1, nextD2, nextCoreProps) => {
    const hasAnyD1 = nextD1.some(Boolean);
    const hasAnyD2 = nextD2.some(Boolean);

    updateCharacter(char.id, (prev) => ({
      ...prev,
      awakening: {
        ...prev.awakening,
        d1Checks: nextD1,
        d2Checks: nextD2,
        coreProps: nextCoreProps,
      },
      milestones: {
        ...prev.milestones,
        despertar1: hasAnyD1,
        despertar2: hasAnyD2,
      },
    }));
  };

  const toggleSkillNode = (node) => {
    const active = isNodeActive(node);
    if (!active && !isNodeUnlocked(node)) return;

    const nextD1 = [...d1Checks];
    const nextD2 = [...d2Checks];

    if (node.branch === 'd1') {
      if (active) {
        for (let i = node.index; i < nextD1.length; i += 1) {
          nextD1[i] = false;
        }
        // Desativar qualquer nó até o ponto de bifurcação (d1_4) também desativa o Despertar 2
        if (node.index <= D2_REQUIRED_D1_INDEX) {
          for (let j = 0; j < nextD2.length; j += 1) {
            nextD2[j] = false;
          }
        }
      } else {
        nextD1[node.index] = true;
      }
    } else {
      if (active) {
        for (let j = node.index; j < nextD2.length; j += 1) {
          nextD2[j] = false;
        }
      } else {
        nextD2[node.index] = true;
      }
    }

    applyAwakeningState(nextD1, nextD2, coreProps);
  };

  const handleCoreClick = (node) => {
    const active = isNodeActive(node);
    if (!active && !isNodeUnlocked(node)) return;
    setEditingNode(node);
  };

  const handleSaveCore = (propObj) => {
    if (!editingNode) return;
    const nextD1 = [...d1Checks];
    const nextD2 = [...d2Checks];
    if (editingNode.branch === 'd1') {
      nextD1[editingNode.index] = true;
    } else {
      nextD2[editingNode.index] = true;
    }
    const nextCoreProps = {
      ...coreProps,
      [editingNode.id]: propObj,
    };
    applyAwakeningState(nextD1, nextD2, nextCoreProps);
    setEditingNode(null);
  };

  const handleDeactivateCore = () => {
    if (!editingNode) return;
    const nextD1 = [...d1Checks];
    const nextD2 = [...d2Checks];

    if (editingNode.branch === 'd1') {
      for (let i = editingNode.index; i < nextD1.length; i += 1) {
        nextD1[i] = false;
      }
      if (editingNode.index <= D2_REQUIRED_D1_INDEX) {
        for (let j = 0; j < nextD2.length; j += 1) {
          nextD2[j] = false;
        }
      }
    } else {
      for (let j = editingNode.index; j < nextD2.length; j += 1) {
        nextD2[j] = false;
      }
    }

    applyAwakeningState(nextD1, nextD2, coreProps);
    setEditingNode(null);
  };

  const d1DoneCount = d1Checks.filter(Boolean).length;
  const d2DoneCount = d2Checks.filter(Boolean).length;

  // Conexões entre os nós da árvore
  const edges = [];
  for (let i = 0; i < D1_TREE_NODES.length - 1; i += 1) {
    edges.push({
      key: `e_d1_${i}`,
      from: D1_TREE_NODES[i],
      to: D1_TREE_NODES[i + 1],
      lit: Boolean(d1Checks[i]) && Boolean(d1Checks[i + 1]),
      branch: 'd1',
    });
  }
  // Bifurcação de D1 (Skill 2 = d1_4) para o início do D2 (d2_0)
  edges.push({
    key: 'e_d1_to_d2',
    from: D1_TREE_NODES[D2_REQUIRED_D1_INDEX],
    to: D2_TREE_NODES[0],
    lit: Boolean(d1Checks[D2_REQUIRED_D1_INDEX]) && Boolean(d2Checks[0]),
    available: Boolean(d1Checks[D2_REQUIRED_D1_INDEX]),
    branch: 'link',
  });
  for (let j = 0; j < D2_TREE_NODES.length - 1; j += 1) {
    edges.push({
      key: `e_d2_${j}`,
      from: D2_TREE_NODES[j],
      to: D2_TREE_NODES[j + 1],
      lit: Boolean(d2Checks[j]) && Boolean(d2Checks[j + 1]),
      branch: 'd2',
    });
  }

  return (
    <div className="space-y-3">
      {/* Cabeçalho compacto com status D1 / D2 */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="px-3 py-1 rounded-lg bg-slate-900/90 border border-slate-700/80 text-zinc-200 font-semibold">
            Despertar 1: <strong className="font-mono text-white">{d1DoneCount}/{D1_TREE_NODES.length}</strong>
          </span>
          <span className="px-3 py-1 rounded-lg bg-slate-900/90 border border-slate-700/80 text-zinc-200 font-semibold">
            Despertar - Liberação: <strong className="font-mono text-white">{d2DoneCount}/{D2_TREE_NODES.length}</strong>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-[11px] text-zinc-400">
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-zinc-200" />
            Normal
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-sky-400" />
            Raro
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-amber-300" />
            Épico
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-fuchsia-400" />
            Lendário
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-rose-400" />
            Ancestral
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_296px] gap-4 items-start">
        {/* ÁRVORE VISUAL DO DESPERTAR */}
        <div className="rounded-2xl border border-zinc-800/90 bg-gradient-to-br from-[#0b1224] via-[#0d152a] to-[#0a0f1c] p-3 overflow-x-auto relative">
          <div
            className="relative mx-auto"
            style={{ width: AWAKENING_TREE_WIDTH, height: AWAKENING_TREE_HEIGHT }}
          >
            {/* Rótulos sutis das ramificações */}
            <div className="absolute top-2 left-3 text-xs font-bold uppercase tracking-wider text-slate-400">
              Despertar 1 (Caminho Superior)
            </div>
            <div className="absolute bottom-2 left-3 text-xs font-bold uppercase tracking-wider text-slate-400">
              Despertar - Liberação (requer até Skill 2 do D1)
            </div>

            {/* Linhas de conexão SVG */}
            <svg
              width={AWAKENING_TREE_WIDTH}
              height={AWAKENING_TREE_HEIGHT}
              className="absolute inset-0 pointer-events-none"
            >
              {edges.map((e) => {
                const stroke = e.lit
                  ? '#818cf8'
                  : e.branch === 'link' && e.available
                    ? 'rgba(129, 140, 248, 0.45)'
                    : 'rgba(100, 116, 139, 0.32)';
                return (
                  <line
                    key={e.key}
                    x1={e.from.x}
                    y1={e.from.y}
                    x2={e.to.x}
                    y2={e.to.y}
                    stroke={stroke}
                    strokeWidth={e.lit ? 2.5 : 1.75}
                    strokeDasharray={e.branch === 'link' && !e.lit ? '4 4' : undefined}
                  />
                );
              })}
            </svg>

            {/* Nós da Árvore (Skills + Núcleos de Apoio) */}
            {[...D1_TREE_NODES, ...D2_TREE_NODES].map((node) => {
              const active = isNodeActive(node);
              const unlocked = isNodeUnlocked(node);

              if (node.kind === 'skill') {
                const isD1 = node.branch === 'd1';
                return (
                  <button
                    key={node.id}
                    type="button"
                    disabled={!active && !unlocked}
                    onClick={() => toggleSkillNode(node)}
                    title={
                      !active && !unlocked
                        ? `${node.label} (Bloqueado — ative o núcleo anterior primeiro)`
                        : `${node.label} • Ataque +${node.attack} (${active ? 'Ativo — clique para desativar' : 'Clique para ativar'})`
                    }
                    style={{
                      left: node.x,
                      top: node.y,
                      transform: 'translate(-50%, -50%)',
                    }}
                    className={`group absolute w-14 h-14 flex items-center justify-center focus:outline-none ${
                      !active && !unlocked ? 'cursor-not-allowed' : 'cursor-pointer'
                    }`}
                  >
                    <div
                      className={`w-11 h-11 rotate-45 rounded-lg border-2 flex items-center justify-center transition-all duration-200 ${
                        active
                          ? 'bg-gradient-to-br from-indigo-500/30 via-slate-800/80 to-slate-950 border-indigo-300/90 shadow-[0_0_16px_-3px_rgba(129,140,248,0.6)]'
                          : unlocked
                            ? 'bg-[#121a2f] border-slate-500/80 hover:border-indigo-300'
                            : 'bg-[#0b101d] border-zinc-800 opacity-60'
                      }`}
                    >
                      <div className="-rotate-45 flex flex-col items-center justify-center leading-none">
                        {active ? (
                          <>
                            <span className="text-[10px] font-bold uppercase text-slate-300">
                              {isD1 ? `S${Math.floor(node.index / 4) + 1}` : `L${Math.floor(node.index / 2) + 1}`}
                            </span>
                            <span className="text-[11px] font-mono font-black text-white mt-0.5">
                              +{node.attack}
                            </span>
                          </>
                        ) : unlocked ? (
                          <span className="text-[11px] font-mono font-bold text-slate-300">
                            +{node.attack}
                          </span>
                        ) : (
                          <LockIcon className="w-4 h-4 text-zinc-600" />
                        )}
                      </div>
                    </div>
                  </button>
                );
              }

              // Núcleo de Apoio (losango menor — cor determinada pelo grau da faixa do valor)
              const coreDef = AWAKENING_CORE_TYPES[node.coreType];
              const savedProp = coreProps[node.id];
              const propDef = savedProp
                ? getCorePropertyDef(node.coreType, savedProp.statKey)
                : null;
              const rollGradeKey =
                active && propDef ? getAwakeningRollGrade(propDef, savedProp.value) : null;
              const rollStyle = rollGradeKey ? ROLL_GRADE_STYLES[rollGradeKey] : null;

              const tooltip =
                !active && !unlocked
                  ? `${coreDef.label} (Bloqueado — ative o nó anterior primeiro)`
                  : active && propDef
                    ? `${coreDef.label} • ${propDef.label} ${formatCorePropertyValue(propDef, savedProp.value)} (${rollStyle?.label || ''})`
                    : `${coreDef.label} (Clique para escolher propriedade)`;

              return (
                <button
                  key={node.id}
                  type="button"
                  disabled={!active && !unlocked}
                  onClick={() => handleCoreClick(node)}
                  title={tooltip}
                  style={{
                    left: node.x,
                    top: node.y,
                    transform: 'translate(-50%, -50%)',
                  }}
                  className={`group absolute w-10 h-10 flex items-center justify-center focus:outline-none ${
                    !active && !unlocked ? 'cursor-not-allowed' : 'cursor-pointer'
                  }`}
                >
                  <div
                    className={`w-8 h-8 rotate-45 rounded-md border-2 flex items-center justify-center transition-all duration-200 ${
                      active
                        ? rollStyle
                          ? rollStyle.borderClass
                          : 'border-indigo-400/80 bg-indigo-950/60 text-indigo-200'
                        : unlocked
                          ? 'bg-[#121a2f] border-slate-500/75 hover:border-slate-300'
                          : 'bg-[#0b101d] border-zinc-800 opacity-60'
                    }`}
                  >
                    <div className="-rotate-45 flex items-center justify-center">
                      {active ? (
                        <span className="text-xs font-black">◆</span>
                      ) : unlocked ? (
                        <span className="text-xs font-bold text-slate-300">+</span>
                      ) : (
                        <LockIcon className="w-3.5 h-3.5 text-zinc-600" />
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* PAINEL LATERAL: ATRIBUTOS ATIVOS */}
        <div className="rounded-2xl border border-zinc-800/90 bg-[#0d1322]/95 overflow-hidden">
          <div className="px-3.5 py-2.5 bg-[#090d18] border-b border-zinc-800 flex items-center justify-between">
            <span className="text-sm font-bold uppercase tracking-wider text-zinc-200">
              Atributos Ativos
            </span>
            <span className="text-xs font-mono text-zinc-400">
              {bonuses.mainCores.length + bonuses.supportCores.length} ativos
            </span>
          </div>

          <div className="p-3 space-y-3 max-h-[360px] overflow-y-auto text-sm">
            {/* [Núcleo Principal] */}
            <div className="space-y-1.5">
              <div className="text-xs font-bold text-zinc-400">[Núcleo Principal]</div>
              {bonuses.mainCores.length === 0 ? (
                <div className="text-xs text-zinc-500 italic">Nenhum núcleo principal ativo</div>
              ) : (
                <div className="space-y-1">
                  {bonuses.mainCores.map((item) => (
                    <div
                      key={item.nodeId}
                      className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-md bg-zinc-950/70 border border-zinc-800/70"
                    >
                      <span className="flex items-center gap-1.5 text-zinc-200">
                        <span className="text-indigo-400 text-xs">◆</span>
                        <span>Ataque</span>
                      </span>
                      <span className="font-mono font-bold text-white">+ {item.value}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* [Núcleo de Apoio] */}
            <div className="space-y-1.5">
              <div className="text-xs font-bold text-zinc-400">[Núcleo de Apoio]</div>
              {bonuses.supportCores.length === 0 ? (
                <div className="text-xs text-zinc-500 italic">Nenhum núcleo de apoio configurado</div>
              ) : (
                <div className="space-y-1">
                  {bonuses.supportCores.map((item) => {
                    const targetNode = [...D1_TREE_NODES, ...D2_TREE_NODES].find(
                      (n) => n.id === item.nodeId
                    );
                    const propDef = targetNode
                      ? getCorePropertyDef(targetNode.coreType, item.statKey)
                      : null;
                    const rollGradeKey = propDef
                      ? getAwakeningRollGrade(propDef, item.value)
                      : 'normal';
                    const rollStyle = ROLL_GRADE_STYLES[rollGradeKey] || ROLL_GRADE_STYLES.normal;

                    return (
                      <button
                        key={item.nodeId}
                        type="button"
                        onClick={() => targetNode && setEditingNode(targetNode)}
                        className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-md bg-zinc-950/70 hover:bg-zinc-900 border border-zinc-800/70 text-left transition-colors"
                      >
                        <span className="flex items-start gap-1.5 text-zinc-200 min-w-0">
                          <span className={`${rollStyle.diamondClass} text-xs shrink-0 mt-0.5`}>◆</span>
                          <span className="leading-snug break-words">{item.label}</span>
                        </span>
                        <span className={`font-mono font-bold shrink-0 ${rollStyle.textClass}`}>
                          {item.isPercent ? `+ ${item.value.toFixed(2)}%` : `+ ${item.value}`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modal de propriedade do Núcleo de Apoio */}
      {editingNode && (
        <AwakeningCoreModal
          node={editingNode}
          currentProp={coreProps[editingNode.id]}
          isNodeActive={isNodeActive(editingNode)}
          onSave={handleSaveCore}
          onDeactivate={handleDeactivateCore}
          onClose={() => setEditingNode(null)}
        />
      )}
    </div>
  );
}
