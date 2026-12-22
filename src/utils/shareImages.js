const KEY = 'gc_tracker_share_style_v1';
const defaults = { nickname: '', guild: '', server: '', accent: '#5eead4', background: '#0b1020', characterColor: true };
const fmt = value => Number(value || 0).toLocaleString('pt-BR', { maximumFractionDigits: 2 });

export function shareStyle(input) {
  const style = { ...defaults };
  for (const key of ['nickname', 'guild', 'server']) {
    if (typeof input?.[key] === 'string') style[key] = input[key].slice(0, 24);
  }
  for (const key of ['accent', 'background']) {
    if (/^#[0-9a-f]{6}$/i.test(input?.[key])) style[key] = input[key];
  }
  style.characterColor = input?.characterColor !== false;
  return style;
}

export function readStyle() {
  try { return shareStyle(JSON.parse(localStorage.getItem(KEY))); }
  catch { return shareStyle(); }
}

export function saveStyle(style) {
  localStorage.setItem(KEY, JSON.stringify(shareStyle(style)));
}

export function signature(style) {
  return [style.nickname.trim(), style.guild.trim() && '[' + style.guild.trim() + ']', style.server.trim()]
    .filter(Boolean).join('   ·   ');
}

export function rankRows(rows) {
  return [...rows].sort((a, b) => b.stats.totalAttack - a.stats.totalAttack);
}

function frame(title, subtitle, height, style) {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = style.background;
  ctx.fillRect(0, 0, 1200, height);
  const glow = ctx.createLinearGradient(0, 0, 1200, height);
  glow.addColorStop(0, style.accent + '33');
  glow.addColorStop(1, '#00000000');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1200, height);
  function box(x, y, w, h, color, radius = 14) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
    ctx.fill();
  }
  function text(value, x, y, size = 26, color = '#ffffff', align = 'left', width = 1060) {
    ctx.font = '700 ' + size + 'px system-ui, sans-serif';
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillText(value, x, y, width);
  }
  box(24, 24, 1152, height - 48, '#030712c9', 28);
  box(58, 57, 7, 94, style.accent);
  text(title, 90, 81, 44);
  text(subtitle, 90, 135, 23, '#cbd5e1');
  text(signature(style) || 'Grand Chase Classic', 62, height - 67, 23, '#e2e8f0', 'left', 790);
  text('GC TRACKER', 1138, height - 67, 22, style.accent, 'right');
  return { canvas, ctx, box, text };
}

export async function rankingImage(rows, style = readStyle()) {
  const list = rankRows(rows);
  const total = list.reduce((sum, r) => sum + r.stats.totalAttack, 0);
  const { canvas, ctx, box, text } = frame('Ranking de Ataque Total',
    list.length + ' personagens    /    ' + fmt(total) + ' AT no ranking', 290 + list.length * 68, style);
  await Promise.all(list.map(async ({ char, stats }, index) => {
    const y = 209 + index * 68;
    box(54, y - 30, 1092, 60, index < 3 ? style.accent + '22' : '#ffffff09');
    text(String(index + 1).padStart(2, '0'), 86, y, 21, index < 3 ? '#fde68a' : '#94a3b8');
    text(char.name, 204, y, 25, '#ffffff', 'left', 215);
    box(440, y - 6, 447, 12, '#ffffff15');
    const w = 447 * stats.totalAttack / (list[0].stats.totalAttack || 1);
    if (w) box(440, y - 6, w, 12, char.bgHex || style.accent);
    text(fmt(stats.totalAttack), 1110, y, 27, '#ffffff', 'right', 205);
    const img = new Image();
    img.src = './avatars/' + char.id + '.png';
    try {
      await img.decode();
      ctx.drawImage(img, 135, y - 25, 50, 50);
    } catch { /* The row remains readable without the portrait. */ }
  }));
  return canvas;
}

export function historyImage(char, points, style = readStyle()) {
  const values = points.map(p => p.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const change = values.at(-1) - values[0];
  const { canvas, ctx, box, text } = frame('Evolução de AT   /   ' + char.name,
    fmt(values.at(-1)) + ' AT agora    /    ' + (change > 0 ? '+' : '') + fmt(change) + ' desde ' + points[0].label, 740, style);
  const x = i => 222 + i * 835 / Math.max(1, points.length - 1);
  const y = value => max === min ? 387 : 548 - (value - min) * 322 / (max - min);
  for (let i = 0; i <= 4; i++) {
    if (max === min && i !== 2) continue;
    const value = min + (max - min) * i / 4;
    text(fmt(Math.round(value)), 181, y(value), 21, '#cbd5e1', 'right', 130);
    box(205, y(value), 904, 1, '#ffffff35');
  }
  ctx.beginPath();
  points.forEach((p, i) => ctx.lineTo(x(i), y(p.value)));
  ctx.lineWidth = 6;
  ctx.strokeStyle = style.accent;
  ctx.lineJoin = 'round';
  ctx.stroke();
  const spacing = Math.ceil(points.length / 6);
  points.forEach((p, i) => {
    const last = i === points.length - 1;
    if (!last && (i % spacing || i > points.length - 1 - spacing)) return;
    box(x(i) - 8, y(p.value) - 8, 16, 16, '#ffffff');
    text(p.label, x(i), 600, 19, '#cbd5e1', 'center', 136);
    text(fmt(p.value), x(i), y(p.value) - 32, 21, '#ffffff', 'center', 136);
  });
  return canvas;
}

export const COMPARE_STATS = [
  { key: 'totalAttack', label: 'Ataque Total', isPercent: false, highlight: true },
  { key: 'attack', label: 'Ataque', isPercent: false },
  { key: 'specialAttack', label: 'Ataque Especial', isPercent: false },
  { key: 'critChance', label: 'Acerto Crítico', isPercent: true },
  { key: 'critDamage', label: 'Dano Crítico', isPercent: true },
  { key: 'mpRecovery', label: 'Recuperação de MP/AP', isPercent: true },
  { key: 'defense', label: 'Defesa', isPercent: false },
  { key: 'hp', label: 'HP', isPercent: false },
  { key: 'contaminationResist', label: 'Resistência a Contaminação', isPercent: true },
  { key: 'backAttackDmg', label: 'Dano de Ataque pelas Costas', isPercent: true },
  { key: 'bossDmg', label: 'Dano em Chefes', isPercent: true },
  { key: 'allSkillDmg', label: 'Dano de Todas as Habilidades', isPercent: true },
];

export function comparisonImage(left, right, style = readStyle()) {
  const { canvas, box, text } = frame('Comparação de builds', left.label + '    /    ' + right.label,
    360 + COMPARE_STATS.length * 58, style);
  text('ATRIBUTO', 78, 202, 19, '#94a3b8');
  [left.label, right.label, 'Variação'].forEach((name, i) =>
    text(name, 655 + 230 * i, 202, 23, style.accent, 'right', 212));
  COMPARE_STATS.forEach(({ key, label, isPercent }, i) => {
    const a = left.stats[key] || 0;
    const b = right.stats[key] || 0;
    const delta = Math.round((b - a) * 100) / 100;
    const y = 260 + i * 58;
    box(54, y - 26, 1092, 52, i === 0 ? style.accent + '33' : '#ffffff09');
    text(label, 78, y, 23, '#e2e8f0', 'left', 350);
    [a, b].forEach((v, j) => text(fmt(v) + (isPercent ? '%' : ''), 655 + 230 * j, y, 24, '#ffffff', 'right', 206));
    text((delta > 0 ? '+' : '') + fmt(delta) + (isPercent ? ' p.p.' : ''), 1115, y, 23,
      delta > 0 ? '#86efac' : delta < 0 ? '#fda4af' : '#94a3b8', 'right', 208);
  });
  return canvas;
}

export function overviewTotals(rows) {
  const total = rows.reduce((sum, r) => sum + (r.stats.totalAttack || 0), 0);
  return { total, average: rows.length ? Math.round(total / rows.length) : 0 };
}

export function overviewImage(rows, visibleRows, cards, style = readStyle()) {
  const { total, average } = overviewTotals(rows);
  const { canvas, box, text } = frame('Visão geral da conta',
    rows.length + ' personagens nas estatísticas    /    ' + new Date().toLocaleDateString('pt-BR'), 890, style);
  const highlights = [
    ['AT TOTAL', fmt(total)], ['AT MÉDIO', fmt(average)],
    ['SEMANAIS CONCLUÍDAS', rows.filter(row => row.weeklyDone).length + ' / ' + rows.length],
  ];
  highlights.forEach(([title, value], i) => {
    const x = 56 + 368 * i;
    box(x, 192, 350, 130, style.accent + '22');
    text(title, x + 24, 230, 19, '#cbd5e1');
    text(value, x + 24, 278, 39, '#fff', 'left', 305);
  });
  text('Progresso da conta', 60, 384, 30);
  text('Maiores ATs', 650, 384, 30);
  cards.forEach(({ label, value, pct }, i) => {
    const y = 445 + 69 * i;
    text(label, 60, y, 21, '#e2e8f0', 'left', 297);
    text(value + '  ·  ' + pct + '%', 572, y, 19, '#cbd5e1', 'right', 210);
    box(60, y + 22, 512, 9, '#ffffff20');
    if (pct > 0) box(60, y + 22, 512 * Math.min(100, pct) / 100, 9, style.accent);
  });
  const top = rankRows(visibleRows).slice(0, 5);
  if (!top.length) text('Sem personagens visíveis', 650, 449, 22, '#94a3b8');
  top.forEach(({ char, stats }, i) => {
    const y = 456 + 69 * i;
    box(642, y - 27, 502, 54, '#ffffff0d');
    box(642, y - 22, 6, 44, char.bgHex || style.accent);
    text(String(i + 1).padStart(2, '0'), 672, y, 20, i === 0 ? '#fde68a' : '#94a3b8');
    text(char.name, 724, y, 23, '#fff', 'left', 210);
    text(fmt(stats.totalAttack), 1116, y, 23, '#fff', 'right', 176);
  });
  return canvas;
}
