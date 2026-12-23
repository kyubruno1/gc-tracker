import { readStyle, signature } from './shareImages';
import { calculateEquipmentSetEffects } from '../constants/equipmentSystem';
import { calculateRuneSetEffects } from '../constants/runeCatalog';
import { calculateVisualSetEffects, resolveVisualImageSrc } from '../constants/visualCatalog';
import { resolveEquipmentImageSrc } from '../constants/equipmentImages';
import {
  ALL_EQUIPMENT_SLOTS, EQUIPMENT_LEFT_SLOTS, VISUAL_TRAJE_SLOT, VISUAL_RIGHT_ROWS,
} from '../constants/equipmentCatalog';

const visualSlots = [...EQUIPMENT_LEFT_SLOTS, VISUAL_TRAJE_SLOT, ...VISUAL_RIGHT_ROWS.flat().filter(Boolean)];

async function drawItemGrid(ctx, char, state, left, width) {
  const groups = [
    { name: 'EQUIPAMENTOS', slots: ALL_EQUIPMENT_SLOTS, items: state?.equipment, color: '#7dd3fc',
      source: (item, key) => resolveEquipmentImageSrc(item, key, char.id) },
    { name: 'VISUAIS', slots: visualSlots, items: state?.visual, color: '#d8b4fe',
      source: resolveVisualImageSrc },
  ];
  const step = (width + 5) / 9;
  const box = step - 5;
  const rows = await Promise.all(groups.map(group => Promise.all(group.slots.map(async slot => {
    const item = group.items?.[slot.key];
    const src = item && group.source(item, slot.key);
    return { slot, item, image: src ? await loadImage(src) : null };
  }))));

  ctx.save();
  rows.forEach((cells, index) => {
    const top = 218 + index * 158;
    ctx.textAlign = 'left';
    ctx.fillStyle = groups[index].color;
    ctx.font = '800 14px system-ui, sans-serif';
    ctx.fillText(groups[index].name, left, top + 14);
    ctx.textAlign = 'center';
    cells.forEach(({ slot, item, image }, i) => {
      const x = left + (i % 9) * step;
      const y = top + 21 + Math.floor(i / 9) * 65;
      const center = x + box / 2;
      drawRoundedRect(ctx, x, y, box, 60, 8);
      ctx.fillStyle = item ? '#192337' : '#101621';
      ctx.fill();
      if (image) {
        const scale = Math.min((box - 6) / image.width, 40 / image.height);
        const w = image.width * scale;
        const h = image.height * scale;
        ctx.drawImage(image, center - w / 2, y + 23 - h / 2, w, h);
      } else {
        ctx.font = '700 12px system-ui, sans-serif';
        ctx.fillStyle = item ? '#f4f4f5' : '#475569';
        const name = item?.name || '—';
        ctx.fillText(name.length > 12 ? name.slice(0, 11) + '…' : name, center, y + 28, box - 6);
      }
      const level = item?.stone?.level ?? item?.enhancement;
      if (level > 0) {
        ctx.fillStyle = '#090d16';
        ctx.fillRect(x + 2, y + 2, 26, 15);
        ctx.fillStyle = '#fde68a';
        ctx.font = '800 11px monospace';
        ctx.fillText('+' + level, x + 15, y + 14);
      }
      ctx.font = '600 12px system-ui, sans-serif';
      ctx.fillStyle = item ? '#e2e8f0' : '#8491a5';
      ctx.fillText(slot.label, center, y + 55, box - 6);
    });
  });
  ctx.restore();
}

function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function hexToRgba(hex, alpha) {
  const clean = (hex || '#6366f1').replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return `rgba(99, 102, 241, ${alpha})`;
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/**
 * Gera e faz download de um Card PNG (1200x680) estilizado do personagem, pronto para Discord.
 */
export async function renderCharacterCard({ char, charState, stats, variant = 'stats', portrait = 'art' }) {
  if (!char || !stats) return false;

  const W = 1200;
  const H = 680;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;

  const style = readStyle();
  const accent = style.characterColor ? char.bgHex || style.accent : style.accent;

  // Fundo escuro + glow atmosférico da cor do personagem
  ctx.fillStyle = style.background;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = 'rgba(3, 7, 18, 0.52)';
  ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(230, 340, 30, 230, 340, 420);
  glow.addColorStop(0, hexToRgba(accent, 0.34));
  glow.addColorStop(0.5, hexToRgba(accent, 0.12));
  glow.addColorStop(1, 'rgba(9, 13, 22, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // Borda externa
  drawRoundedRect(ctx, 16, 16, W - 32, H - 32, 24);
  ctx.strokeStyle = hexToRgba(accent, 0.55);
  ctx.lineWidth = 2;
  ctx.stroke();

  // Painel esquerdo (Arte do personagem)
  drawRoundedRect(ctx, 36, 36, 380, H - 72, 20);
  ctx.fillStyle = 'rgba(13, 19, 32, 0.72)';
  ctx.fill();
  ctx.strokeStyle = hexToRgba(accent, 0.35);
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const charImg =
    (portrait === 'avatar' && await loadImage(`./avatars/${char.id}.png`)) ||
    (await loadImage(`./characters/${char.id}.webp`)) ||
    (await loadImage(`./characters/${char.id}.png`)) ||
    (await loadImage(`./avatars/${char.id}.png`));
  if (charImg) {
    ctx.save();
    drawRoundedRect(ctx, 40, 40, 372, H - 80, 18);
    ctx.clip();
    const maxW = 356;
    const maxH = H - 108;
    const scale = Math.min(maxW / charImg.width, maxH / charImg.height);
    const dw = charImg.width * scale;
    const dh = charImg.height * scale;
    ctx.drawImage(charImg, 40 + (372 - dw) / 2, 48 + (H - 96 - dh) / 2, dw, dh);
    ctx.restore();
  } else {
    ctx.fillStyle = hexToRgba(accent, 0.85);
    ctx.font = '900 120px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(char.name.slice(0, 2).toUpperCase(), 226, 380);
    ctx.textAlign = 'left';
  }

  // Coluna direita: Header (Nome + Rank + Ataque Total)
  const rx = 444;
  const rw = W - rx - 36;

  // Dot + Nome do personagem
  ctx.beginPath();
  ctx.arc(rx + 10, 68, 7, 0, Math.PI * 2);
  ctx.fillStyle = accent;
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 36px system-ui, -apple-system, sans-serif';
  ctx.fillText(char.name, rx + 28, 80);

  // Badge MP/AP
  const resType = char.resourceType || 'MP';
  const nameWidth = ctx.measureText(char.name).width;
  drawRoundedRect(ctx, rx + 42 + nameWidth, 52, 48, 30, 8);
  ctx.fillStyle = 'rgba(39, 39, 42, 0.9)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(113, 113, 122, 0.7)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = '#e4e4e7';
  ctx.font = '700 14px ui-monospace, monospace';
  ctx.textAlign = 'center';
  ctx.fillText(resType, rx + 66 + nameWidth, 72);
  ctx.textAlign = 'left';

  // Badge de Rank (canto direito)
  drawRoundedRect(ctx, rx + rw - 82, 44, 82, 46, 12);
  ctx.fillStyle = 'rgba(245, 158, 11, 0.18)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.65)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#fcd34d';
  ctx.font = '900 24px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(stats.rank || '—', rx + rw - 41, 75);
  ctx.textAlign = 'left';

  // Banner de Ataque Total
  drawRoundedRect(ctx, rx, 108, rw, 100, 16);
  ctx.fillStyle = 'rgba(245, 158, 11, 0.12)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#fcd34d';
  ctx.font = '700 16px system-ui, -apple-system, sans-serif';
  ctx.fillText('ATAQUE TOTAL', rx + 22, 153);

  ctx.fillStyle = '#fde68a';
  ctx.font = '900 42px ui-monospace, monospace';
  ctx.textAlign = 'right';
  ctx.fillText((stats.totalAttack || 0).toLocaleString('pt-BR'), rx + rw - 24, 162);
  ctx.textAlign = 'left';

  // Grid de 10 atributos principais (2 colunas x 5 linhas)
  const fmtNum = (n) => Math.round(Number(n) || 0).toLocaleString('pt-BR');
  const fmtPct = (n) => `${(Number(n) || 0).toFixed(2)}%`;

  const fmtAttack = n => (Number(n) || 0).toLocaleString('pt-BR');
  const combinedAttack = (Number(stats.attack) || 0) + (Number(stats.specialAttack) || 0);
  ctx.font = '600 16px system-ui, sans-serif';
  ctx.fillText(
    `Ataque + Ataque Especial: ${fmtAttack(combinedAttack)}   |   Dano nas costas: ${fmtPct(stats.backAttackDmg)}`,
    rx + 22, 192, rw - 44
  );

  if (variant === 'items') {
    await drawItemGrid(ctx, char, charState, rx, rw);
  } else {
    const statItems = [
      { label: 'Ataque', value: fmtAttack(stats.attack) },
      { label: 'Defesa', value: fmtNum(stats.defense) },
      { label: 'Chance de Crítico', value: fmtPct(stats.critChance) },
      { label: 'HP', value: fmtNum(stats.hp) },
      { label: 'Dano Crítico', value: fmtPct(stats.critDamage) },
      { label: 'Ataque Especial', value: fmtAttack(stats.specialAttack) },
      { label: 'Rec. de MP/AP', value: fmtPct(stats.mpRecovery) },
      { label: 'Resist. Contaminação', value: fmtPct(stats.contaminationResist) },
      { label: 'Dano a Chefes', value: fmtPct(stats.bossDmg) },
      { label: 'Dano Todas Hab.', value: fmtPct(stats.allSkillDmg) },
    ];

    const gridTop = 222;
    const colGap = 14;
    const colW = (rw - colGap) / 2;
    const rowH = 54;
    const rowGap = 7;

    statItems.forEach((item, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = rx + col * (colW + colGap);
      const y = gridTop + row * (rowH + rowGap);

      drawRoundedRect(ctx, x, y, colW, rowH, 12);
      ctx.fillStyle = 'rgba(17, 24, 39, 0.85)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(63, 63, 70, 0.65)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = '#a1a1aa';
      ctx.font = '600 14px system-ui, -apple-system, sans-serif';
      ctx.fillText(item.label, x + 14, y + 32);

      ctx.fillStyle = '#f4f4f5';
      ctx.font = '800 18px ui-monospace, monospace';
      ctx.textAlign = 'right';
      ctx.fillText(item.value, x + colW - 14, y + 33);
      ctx.textAlign = 'left';
    });
  }

  // Conjuntos Ativos (Equipamento + Visual + Runas)
  const eqSets = calculateEquipmentSetEffects(charState?.equipment)
    .activeSets.filter((s) => s.activeTiers.length > 0)
    .map((s) => ({ text: `${s.name} (${s.equippedCount}/${s.maxPieces})`, color: '#34d399', bg: 'rgba(16, 185, 129, 0.15)' }));
  const visSets = calculateVisualSetEffects(charState?.visual)
    .activeSets.filter((s) => s.activeTiers.length > 0)
    .map((s) => ({ text: `${s.name} (${s.equippedCount}/${s.maxPieces})`, color: '#d8b4fe', bg: 'rgba(168, 85, 247, 0.16)' }));
  const runeSets = calculateRuneSetEffects(charState?.runeItems)
    .activeSets.map((s) => ({ text: `Runa ${s.name}${s.stacks > 1 ? ` ×${s.stacks}` : ''}`, color: '#c4b5fd', bg: 'rgba(139, 92, 246, 0.16)' }));

  const pills = [...eqSets, ...visSets, ...runeSets];
  let px = rx;
  let py = 544;
  ctx.font = '700 13px system-ui, -apple-system, sans-serif';

  for (const pill of pills.slice(0, 6)) {
    const pw = ctx.measureText(pill.text).width + 22;
    if (px + pw > rx + rw) {
      px = rx;
      py += 34;
    }
    if (py > 600) break;
    drawRoundedRect(ctx, px, py, pw, 28, 8);
    ctx.fillStyle = pill.bg;
    ctx.fill();
    ctx.strokeStyle = pill.color;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = pill.color;
    ctx.fillText(pill.text, px + 11, py + 18);
    px += pw + 8;
  }

  // Rodapé
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '600 13px system-ui, -apple-system, sans-serif';
  ctx.fillText((signature(style) || 'Grand Chase Classic') + ' • GC Tracker', rx, H - 36, rw - 105);
  ctx.textAlign = 'right';
  ctx.fillText(new Date().toLocaleDateString('pt-BR'), rx + rw, H - 36);
  ctx.textAlign = 'left';

  return canvas;
}
