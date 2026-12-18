/**
 * Catálogo de Equipamentos Visuais (Coordi) por Temporada.
 * - Visuais não possuem atributos base (ATQ/DEF/HP); concedem apenas propriedades fixas
 *   e ativam o Efeito de Conjunto da Temporada com QUALQUER peça visual da mesma temporada
 *   (seja SR ou visual comum/evento da temporada).
 * - Imagens em public/visual/<pasta>/<arquivo>.png
 */

export const VISUAL_SETS = {
  visual_s2: {
    id: 'visual_s2',
    season: 2,
    name: '2ª Temporada Pacote Visual',
    maxPieces: 12,
    bonuses: [
      {
        pieces: 4,
        label: 'Dano Crítico Recebido -10%',
        stats: { critDamageReduction: 10 },
      },
      {
        pieces: 8,
        label: 'Ataque +100',
        stats: { attack: 100 },
      },
      {
        pieces: 10,
        label: 'Ataque Especial +300',
        stats: { specialAttack: 300 },
      },
      {
        pieces: 12,
        label: 'Lança Infernal, dano +500, Todos os atributos +70',
        stats: { hellSpearDamage: 500, attack: 70, defense: 70, hp: 70 },
      },
    ],
  },
  visual_s3: {
    id: 'visual_s3',
    season: 3,
    name: '3ª Temporada Pacote Visual',
    maxPieces: 12,
    bonuses: [
      {
        pieces: 4,
        label: 'Ataque Especial +250',
        stats: { specialAttack: 250 },
      },
      {
        pieces: 8,
        label: 'Lança Infernal, dano +400',
        stats: { hellSpearDamage: 400 },
      },
      {
        pieces: 10,
        label: 'Ataque +150',
        stats: { attack: 150 },
      },
      {
        pieces: 12,
        label: 'Dano Crítico +10.00%, Todos os atributos +70',
        stats: { critDamage: 10, attack: 70, defense: 70, hp: 70 },
      },
    ],
  },
  visual_s4: {
    id: 'visual_s4',
    season: 4,
    name: '4ª Temporada Pacote Visual',
    maxPieces: 12,
    bonuses: [
      {
        pieces: 4,
        label: 'Ataque +100',
        stats: { attack: 100 },
      },
      {
        pieces: 8,
        label: 'Ataque Especial +250',
        stats: { specialAttack: 250 },
      },
      {
        pieces: 10,
        label: 'Lança Infernal, dano +500',
        stats: { hellSpearDamage: 500 },
      },
      {
        pieces: 12,
        label: 'Dano Crítico +10.00%, Todos os atributos +80',
        stats: { critDamage: 10, attack: 80, defense: 80, hp: 80 },
      },
    ],
  },
  visual_s5: {
    id: 'visual_s5',
    season: 5,
    name: '5ª Temporada Pacote Visual',
    maxPieces: 12,
    bonuses: [
      {
        pieces: 4,
        label: 'Lança Infernal, dano +300',
        stats: { hellSpearDamage: 300 },
      },
      {
        pieces: 8,
        label: 'Ataque Especial +250',
        stats: { specialAttack: 250 },
      },
      {
        pieces: 10,
        label: 'Ataque +200',
        stats: { attack: 200 },
      },
      {
        pieces: 12,
        label: 'Dano Crítico +10.00%, Todos os atributos +85',
        stats: { critDamage: 10, attack: 85, defense: 85, hp: 85 },
      },
    ],
  },
  visual_s6: {
    id: 'visual_s6',
    season: 6,
    name: '6ª Temporada Pacote Visual',
    maxPieces: 12,
    bonuses: [
      {
        pieces: 4,
        label: 'Ataque Especial +165, Resistência a Contaminação +5.00%',
        stats: { specialAttack: 165, contaminationResist: 5 },
      },
      {
        pieces: 8,
        label: 'Ataque +150, Resistência a Contaminação +5.00%',
        stats: { attack: 150, contaminationResist: 5 },
      },
      {
        pieces: 10,
        label: 'Dano Crítico +8.00%, Resistência a Contaminação +5.00%',
        stats: { critDamage: 8, contaminationResist: 5 },
      },
      {
        pieces: 12,
        label: 'Lança Infernal, dano +700, Todos os atributos +85',
        stats: { hellSpearDamage: 700, attack: 85, defense: 85, hp: 85 },
      },
    ],
  },
  visual_s7: {
    id: 'visual_s7',
    season: 7,
    name: '7ª Temporada Pacote Visual',
    maxPieces: 12,
    bonuses: [
      {
        pieces: 4,
        label: 'Ataque Especial +215, Resistência a Contaminação +2.50%',
        stats: { specialAttack: 215, contaminationResist: 2.5 },
      },
      {
        pieces: 8,
        label: 'Recuperação de MP/AP +5.00%, Resistência a Contaminação +2.50%',
        stats: { mpRecovery: 5, contaminationResist: 2.5 },
      },
      {
        pieces: 10,
        label: 'Ataque +400, Resistência a Contaminação +2.50%',
        stats: { attack: 400, contaminationResist: 2.5 },
      },
      {
        pieces: 12,
        label: 'Acerto Crítico +3.00%, Lança Infernal, dano +1000',
        stats: { critChance: 3, hellSpearDamage: 1000 },
      },
    ],
  },
  visual_s8: {
    id: 'visual_s8',
    season: 8,
    name: '8ª Temporada Pacote Visual',
    maxPieces: 12,
    bonuses: [
      {
        pieces: 4,
        label: 'Dano Crítico +6.00%, Resistência a Contaminação +2.50%',
        stats: { critDamage: 6, contaminationResist: 2.5 },
      },
      {
        pieces: 8,
        label: 'Rec. de MP do Mascote +8%, Resistência a Contaminação +2.50%',
        stats: { petMpRecovery: 8, contaminationResist: 2.5 },
      },
      {
        pieces: 10,
        label: 'Ataque Especial +700, Resistência a Contaminação +2.50%',
        stats: { specialAttack: 700, contaminationResist: 2.5 },
      },
      {
        pieces: 12,
        label: 'Acerto Crítico +3.00%, Resistência a Contaminação +2.50%',
        stats: { critChance: 3, contaminationResist: 2.5 },
      },
    ],
  },
  visual_s9: {
    id: 'visual_s9',
    season: 9,
    name: '9ª Temporada Pacote Visual',
    maxPieces: 12,
    bonuses: [
      {
        pieces: 4,
        label: 'Ataque +300, Resistência a Contaminação +2.50%',
        stats: { attack: 300, contaminationResist: 2.5 },
      },
      {
        pieces: 8,
        label: 'Ataque Especial +400, Resistência a Contaminação +2.50%',
        stats: { specialAttack: 400, contaminationResist: 2.5 },
      },
      {
        pieces: 10,
        label: 'Recuperação de MP/AP +5.00%, Resistência a Contaminação +2.50%',
        stats: { mpRecovery: 5, contaminationResist: 2.5 },
      },
      {
        pieces: 12,
        label: 'Dano Crítico +10.00%, Resistência a Contaminação +2.50%',
        stats: { critDamage: 10, contaminationResist: 2.5 },
      },
    ],
  },
  visual_s10: {
    id: 'visual_s10',
    season: 10,
    name: '10ª Temporada Pacote Visual',
    maxPieces: 12,
    bonuses: [
      {
        pieces: 4,
        label: 'Acerto Crítico +2.00%, Resistência a Contaminação +2.50%',
        stats: { critChance: 2, contaminationResist: 2.5 },
      },
      {
        pieces: 8,
        label: 'Recuperação de MP/AP +5.00%, Resistência a Contaminação +2.50%',
        stats: { mpRecovery: 5, contaminationResist: 2.5 },
      },
      {
        pieces: 10,
        label: 'Ataque +400, Resistência a Contaminação +2.50%',
        stats: { attack: 400, contaminationResist: 2.5 },
      },
      {
        pieces: 12,
        label: 'Dano Crítico +10.00%, Resistência a Contaminação +2.50%',
        stats: { critDamage: 10, contaminationResist: 2.5 },
      },
    ],
  },
  visual_s11: {
    id: 'visual_s11',
    season: 11,
    name: '11ª Temporada Pacote Visual',
    maxPieces: 12,
    bonuses: [
      {
        pieces: 4,
        label: 'Ataque +400, Resistência a Contaminação +2.50%',
        stats: { attack: 400, contaminationResist: 2.5 },
      },
      {
        pieces: 8,
        label: 'Recuperação de MP/AP +5.00%, Resistência a Contaminação +2.50%',
        stats: { mpRecovery: 5, contaminationResist: 2.5 },
      },
      {
        pieces: 10,
        label: 'Acerto Crítico +1.00%, Resistência a Contaminação +5.00%',
        stats: { critChance: 1, contaminationResist: 5 },
      },
      {
        pieces: 12,
        label: 'Dano Crítico +8.00%, Ataque Especial +400',
        stats: { critDamage: 8, specialAttack: 400 },
      },
    ],
  },
  visual_evento: {
    id: 'visual_evento',
    season: null,
    name: 'Pacote Visual de Evento',
    maxPieces: 11,
    bonuses: [
      {
        pieces: 6,
        label: 'Ganho de EXP +5.00%, Recuperação de MP/AP +10.00%',
        stats: { expBonus: 5, mpRecovery: 10 },
      },
      {
        pieces: 11,
        label: 'Ganho de EXP +10.00%, Ganho de GP +20.00%',
        stats: { expBonus: 10, gpBonus: 20 },
      },
    ],
  },
};

export const VISUAL_EXTRA_PROPERTY_LABELS = {
  allStats: { label: 'Todos os atributos', isPercent: false },
  grabDmgReduction: { label: 'Dano Recebido de Agarrão', isPercent: true, signedNegative: true },
  abnormalResist: { label: 'Resistência à status anormais', isPercent: true },
  petMpRecovery: { label: 'Rec. de MP do Mascote', isPercent: true },
  hpDrain: { label: 'Absorção de HP', isPercent: false },
  mpDrain: { label: 'Absorção de MP/AP', isPercent: false },
  critDamageReduction: { label: 'Dano Crítico Recebido', isPercent: true, signedNegative: true },
  moveSpeed: { label: 'Velocidade de Movimento', isPercent: true },
};

// Mapeamento de slotKey -> pasta + prefixo/separador real dentro de public/visual/
const VISUAL_IMAGE_NAMING = {
  elmo: { dir: 'elmo', prefix: 'elmo', sep: '_' },
  cota: { dir: 'cota', prefix: 'cota', sep: '_' },
  calca: { dir: 'calca', prefix: 'calca', sep: '_' },
  luva: { dir: 'luvas', prefix: 'luvas', sep: '-' },
  bota: { dir: 'bota', prefix: 'bota', sep: '-' },
  capa: { dir: 'capa', prefix: 'capa', sep: '-' },
  arma1: { dir: 'armas', prefix: 'armas', sep: '_' },
  arma2: { dir: 'armas', prefix: 'armas', sep: '_' },
  arma3: { dir: 'armas', prefix: 'armas', sep: '_' },
  arma4: { dir: 'armas', prefix: 'armas', sep: '_' },
  diadema: { dir: 'diadema', prefix: 'diadema', sep: '_' },
  mascara: { dir: 'mascara', prefix: 'mascara', sep: '_' },
  asas: { dir: 'asas', prefix: 'asas', sep: '_' },
  facas: { dir: 'facas', prefix: 'facas', sep: '_' },
  escudos: { dir: 'escudos', prefix: 'escudos', sep: '_' },
};

export function buildVisualImagePath(slotKey, season, isSr = false) {
  const cfg = VISUAL_IMAGE_NAMING[slotKey];
  if (!cfg) return null;
  const { dir, prefix, sep } = cfg;
  return `${dir}/${prefix}${sep}s${season}${isSr ? `${sep}sr` : ''}.png`;
}

export function resolveVisualImageSrc(item) {
  if (!item || typeof item !== 'object') return null;
  if (item.image) {
    return item.image.startsWith('./') || item.image.startsWith('/')
      ? item.image
      : `./visual/${item.image}`;
  }
  return null;
}

// Propriedades fixas oficiais do SR 2ª Temporada (extraídas do vídeo sr s2.mkv)
const SR_S2_PROPERTIES_BY_SLOT = {
  elmo: [
    { key: 'petMpRecovery', value: 2 },
    { key: 'defense', value: 40 },
  ],
  cota: [
    { key: 'hpDrain', value: 140 },
    { key: 'attack', value: 40 },
  ],
  calca: [
    { key: 'hpRecovery', value: 4 },
    { key: 'hp', value: 40 },
  ],
  luva: [
    { key: 'specialAttack', value: 85 },
    { key: 'critChance', value: 2.5 },
  ],
  bota: [
    { key: 'grabDmgReduction', value: 3, label: 'Dano Recebido de Agarrão -3%' },
    { key: 'specialAttack', value: 85 },
  ],
  capa: [
    { key: 'allStats', value: 17 },
    { key: 'mpRecovery', value: 4 },
  ],
  arma: [
    { key: 'critDamage', value: 3 },
    { key: 'hellSpearDamage', value: 100 },
  ],
  diadema: [
    { key: 'allStats', value: 17 },
    { key: 'mpRecovery', value: 4 },
  ],
  mascara: [
    { key: 'abnormalResist', value: 2.5, label: 'Resistência à status anormais +2.50%' },
    { key: 'hpRecovery', value: 4 },
  ],
  asas: [
    { key: 'critDamageReduction', value: 3 },
    { key: 'attack', value: 40 },
  ],
  facas: [
    { key: 'moveSpeed', value: 2.2 },
    { key: 'hp', value: 40 },
  ],
  escudos: [
    { key: 'critDamage', value: 3 },
    { key: 'attack', value: 40 },
  ],
};

// Propriedades fixas oficiais do SR 3ª Temporada (extraídas do vídeo sr s3.mkv)
const SR_S3_PROPERTIES_BY_SLOT = {
  elmo: [
    { key: 'hpDrain', value: 140 },
    { key: 'hp', value: 40 },
  ],
  cota: [
    { key: 'allStats', value: 17 },
    { key: 'attack', value: 40 },
  ],
  calca: [
    { key: 'specialAttack', value: 85 },
    { key: 'defense', value: 40 },
  ],
  luva: [
    { key: 'hellSpearDamage', value: 140 },
    { key: 'critDamage', value: 3 },
  ],
  bota: [
    { key: 'grabDmgReduction', value: 3, label: 'Dano Recebido de Agarrão -3%' },
    { key: 'hp', value: 40 },
  ],
  capa: [
    { key: 'critDamageReduction', value: 3 },
    { key: 'hpRecovery', value: 4 },
  ],
  arma: [
    { key: 'allStats', value: 25 },
    { key: 'attack', value: 40 },
  ],
  diadema: [
    { key: 'mpDrain', value: 140 },
    { key: 'mpRecovery', value: 4 },
  ],
  mascara: [
    { key: 'allStats', value: 17 },
    { key: 'hpRecovery', value: 4 },
  ],
  asas: [
    { key: 'critDamage', value: 3 },
    { key: 'attack', value: 40 },
  ],
  facas: [
    { key: 'moveSpeed', value: 2.2 },
    { key: 'defense', value: 40 },
  ],
  escudos: [
    { key: 'hellSpearDamage', value: 140 },
    { key: 'attack', value: 40 },
  ],
};

// Propriedades fixas oficiais do SR 4ª Temporada (extraídas do vídeo sr s4.mkv)
const SR_S4_PROPERTIES_BY_SLOT = {
  elmo: [
    { key: 'critDamage', value: 3 },
    { key: 'defense', value: 50 },
  ],
  cota: [
    { key: 'critChance', value: 3 },
    { key: 'attack', value: 40 },
  ],
  calca: [
    { key: 'mpRecovery', value: 4 },
    { key: 'hp', value: 40 },
  ],
  luva: [
    { key: 'specialAttack', value: 85 },
    { key: 'attack', value: 40 },
  ],
  bota: [
    { key: 'moveSpeed', value: 2.2 },
    { key: 'defense', value: 50 },
  ],
  capa: [
    { key: 'allStats', value: 17 },
    { key: 'hpRecovery', value: 4 },
  ],
  arma: [
    { key: 'allStats', value: 17 },
    { key: 'critDamage', value: 3 },
  ],
  diadema: [
    { key: 'abnormalResist', value: 2.5, label: 'Resistência à status anormais +2.50%' },
    { key: 'hpRecovery', value: 4 },
  ],
  mascara: [
    { key: 'critChance', value: 3 },
    { key: 'hp', value: 40 },
  ],
  asas: [
    { key: 'mpDrain', value: 140 },
    { key: 'attack', value: 40 },
  ],
  facas: [
    { key: 'petMpRecovery', value: 2 },
    { key: 'hellSpearDamage', value: 140 },
  ],
  escudos: [
    { key: 'hpDrain', value: 140 },
    { key: 'specialAttack', value: 85 },
  ],
};

// Propriedades fixas oficiais do SR 5ª Temporada (extraídas do vídeo sr s5.mkv)
const SR_S5_PROPERTIES_BY_SLOT = {
  elmo: [
    { key: 'critChance', value: 3 },
    { key: 'hp', value: 40 },
  ],
  cota: [
    { key: 'defense', value: 50 },
    { key: 'petMpRecovery', value: 2 },
  ],
  calca: [
    { key: 'critDamage', value: 3 },
    { key: 'hpRecovery', value: 4 },
  ],
  luva: [
    { key: 'specialAttack', value: 85 },
    { key: 'attack', value: 40 },
  ],
  bota: [
    { key: 'defense', value: 50 },
    { key: 'mpRecovery', value: 4 },
  ],
  capa: [
    { key: 'allStats', value: 17 },
    { key: 'attack', value: 40 },
  ],
  arma: [
    { key: 'allStats', value: 25 },
    { key: 'critDamage', value: 3 },
  ],
  diadema: [
    { key: 'hp', value: 40 },
    { key: 'hellSpearDamage', value: 140 },
  ],
  mascara: [
    { key: 'hpDrain', value: 140 },
    { key: 'specialAttack', value: 85 },
  ],
  asas: [
    { key: 'mpDrain', value: 140 },
    { key: 'attack', value: 40 },
  ],
  facas: [
    { key: 'allStats', value: 17 },
    { key: 'hpRecovery', value: 4 },
  ],
  escudos: [
    { key: 'critChance', value: 3 },
    { key: 'moveSpeed', value: 2.2 },
  ],
};

// Propriedades fixas oficiais do SR 6ª Temporada (extraídas do vídeo sr s6.mkv)
const SR_S6_PROPERTIES_BY_SLOT = {
  elmo: [
    { key: 'critDamage', value: 3 },
    { key: 'defense', value: 50 },
  ],
  cota: [
    { key: 'allStats', value: 17 },
    { key: 'attack', value: 40 },
  ],
  calca: [
    { key: 'hpRecovery', value: 4 },
    { key: 'hp', value: 40 },
  ],
  luva: [
    { key: 'hellSpearDamage', value: 140 },
    { key: 'attack', value: 40 },
  ],
  bota: [
    { key: 'moveSpeed', value: 2.2 },
    { key: 'defense', value: 50 },
  ],
  capa: [
    { key: 'critChance', value: 3 },
    { key: 'attack', value: 40 },
  ],
  arma: [
    { key: 'allStats', value: 30 },
    { key: 'critDamage', value: 3 },
  ],
  diadema: [
    { key: 'specialAttack', value: 85 },
    { key: 'mpRecovery', value: 4 },
  ],
  mascara: [
    { key: 'mpDrain', value: 140 },
    { key: 'hpDrain', value: 140 },
  ],
  asas: [
    { key: 'mpRecovery', value: 4 },
    { key: 'hp', value: 40 },
  ],
  facas: [
    { key: 'critChance', value: 3 },
    { key: 'specialAttack', value: 85 },
  ],
  escudos: [
    { key: 'petMpRecovery', value: 2 },
    { key: 'hpRecovery', value: 4 },
  ],
};

// Propriedades fixas oficiais do SR 7ª Temporada (extraídas do vídeo sr s7.mkv)
const SR_S7_PROPERTIES_BY_SLOT = {
  elmo: [
    { key: 'critDamage', value: 3 },
    { key: 'defense', value: 50 },
  ],
  cota: [
    { key: 'hellSpearDamage', value: 140 },
    { key: 'critDamage', value: 3 },
  ],
  calca: [
    { key: 'hpRecovery', value: 4 },
    { key: 'hp', value: 40 },
  ],
  luva: [
    { key: 'hellSpearDamage', value: 140 },
    { key: 'attack', value: 40 },
  ],
  bota: [
    { key: 'mpRecovery', value: 4 },
    { key: 'allStats', value: 17 },
  ],
  capa: [
    { key: 'attack', value: 40 },
    { key: 'critChance', value: 3 },
  ],
  arma: [
    { key: 'allStats', value: 30 },
    { key: 'critChance', value: 3 },
  ],
  diadema: [
    { key: 'allStats', value: 17 },
    { key: 'mpRecovery', value: 4 },
  ],
  mascara: [
    { key: 'hellSpearDamage', value: 140 },
    { key: 'attack', value: 40 },
  ],
  asas: [
    { key: 'mpRecovery', value: 4 },
    { key: 'critDamage', value: 3 },
  ],
  facas: [
    { key: 'attack', value: 40 },
    { key: 'defense', value: 50 },
  ],
  escudos: [
    { key: 'petMpRecovery', value: 2 },
    { key: 'hpRecovery', value: 4 },
  ],
};

// Propriedades fixas oficiais do SR 8ª Temporada (extraídas do vídeo sr s8.mkv)
const SR_S8_PROPERTIES_BY_SLOT = {
  elmo: [
    { key: 'defense', value: 50 },
    { key: 'mpDrain', value: 140 },
  ],
  cota: [
    { key: 'hp', value: 40 },
    { key: 'hpDrain', value: 140 },
  ],
  calca: [
    { key: 'allStats', value: 17 },
    { key: 'mpRecovery', value: 4 },
  ],
  luva: [
    { key: 'critChance', value: 2.5 },
    { key: 'specialAttack', value: 85 },
  ],
  bota: [
    { key: 'moveSpeed', value: 2.2 },
    { key: 'critDamage', value: 3 },
  ],
  capa: [
    { key: 'petMpRecovery', value: 2 },
    { key: 'critChance', value: 3 },
  ],
  arma: [
    { key: 'attack', value: 40 },
    { key: 'allStats', value: 30 },
  ],
  diadema: [
    { key: 'hpDrain', value: 140 },
    { key: 'mpRecovery', value: 4 },
  ],
  mascara: [
    { key: 'attack', value: 40 },
    { key: 'critChance', value: 3 },
  ],
  asas: [
    { key: 'hpRecovery', value: 4 },
    { key: 'hellSpearDamage', value: 140 },
  ],
  facas: [
    { key: 'hellSpearDamage', value: 140 },
    { key: 'moveSpeed', value: 2.2 },
  ],
  escudos: [
    { key: 'allStats', value: 17 },
    { key: 'critDamage', value: 3 },
  ],
};

// Propriedades fixas oficiais do SR 9ª Temporada (extraídas do vídeo sr s9.mkv)
const SR_S9_PROPERTIES_BY_SLOT = {
  elmo: [
    { key: 'hpDrain', value: 140 },
    { key: 'hp', value: 40 },
  ],
  cota: [
    { key: 'attack', value: 40 },
    { key: 'critChance', value: 3 },
  ],
  calca: [
    { key: 'moveSpeed', value: 2.2 },
    { key: 'specialAttack', value: 85 },
  ],
  luva: [
    { key: 'specialAttack', value: 85 },
    { key: 'petMpRecovery', value: 2 },
  ],
  bota: [
    { key: 'mpRecovery', value: 4 },
    { key: 'attack', value: 40 },
  ],
  capa: [
    { key: 'hp', value: 40 },
    { key: 'mpDrain', value: 140 },
  ],
  arma: [
    { key: 'specialAttack', value: 85 },
    { key: 'critDamage', value: 3 },
  ],
  diadema: [
    { key: 'attack', value: 40 },
    { key: 'critDamage', value: 3 },
  ],
  mascara: [
    { key: 'attack', value: 40 },
    { key: 'critChance', value: 3 },
  ],
  asas: [
    { key: 'critDamage', value: 3 },
    { key: 'mpRecovery', value: 4 },
  ],
  facas: [
    { key: 'allStats', value: 17 },
    { key: 'hpRecovery', value: 4 },
  ],
  escudos: [
    { key: 'hellSpearDamage', value: 140 },
    { key: 'defense', value: 50 },
  ],
};

// Propriedades fixas do SR 10ª Temporada (extraídas do vídeo sr s10.mkv)
const SR_S10_PROPERTIES_BY_SLOT = {
  elmo: [
    { key: 'hp', value: 40 },
    { key: 'critChance', value: 3 },
  ],
  cota: [
    { key: 'hpDrain', value: 140 },
    { key: 'specialAttack', value: 85 },
  ],
  calca: [
    { key: 'hpRecovery', value: 4 },
    { key: 'specialAttack', value: 85 },
  ],
  luva: [
    { key: 'attack', value: 40 },
    { key: 'critChance', value: 2.5 },
  ],
  bota: [
    { key: 'moveSpeed', value: 2.2 },
    { key: 'attack', value: 40 },
  ],
  capa: [
    { key: 'mpRecovery', value: 4 },
    { key: 'critDamage', value: 3 },
  ],
  arma: [
    { key: 'allStats', value: 30 },
    { key: 'critDamage', value: 3 },
  ],
  diadema: [
    { key: 'attack', value: 40 },
    { key: 'critChance', value: 3 },
  ],
  mascara: [
    { key: 'specialAttack', value: 85 },
    { key: 'critDamage', value: 3 },
  ],
  asas: [
    { key: 'hellSpearDamage', value: 140 },
    { key: 'mpRecovery', value: 4 },
  ],
  facas: [
    { key: 'critDamage', value: 3 },
    { key: 'attack', value: 40 },
  ],
  escudos: [
    { key: 'critChance', value: 3 },
    { key: 'defense', value: 50 },
  ],
};

// Propriedades fixas do SR 11ª Temporada (extraídas do vídeo sr s11.mkv)
const SR_S11_PROPERTIES_BY_SLOT = {
  elmo: [
    { key: 'hp', value: 40 },
    { key: 'critChance', value: 3 },
  ],
  cota: [
    { key: 'hellSpearDamage', value: 140 },
    { key: 'critDamage', value: 3 },
  ],
  calca: [
    { key: 'moveSpeed', value: 2.2 },
    { key: 'critChance', value: 3 },
  ],
  luva: [
    { key: 'allStats', value: 17 },
    { key: 'critDamage', value: 3 },
  ],
  bota: [
    { key: 'defense', value: 50 },
    { key: 'specialAttack', value: 85 },
  ],
  capa: [
    { key: 'attack', value: 40 },
    { key: 'mpRecovery', value: 4 },
  ],
  arma: [
    { key: 'allStats', value: 30 },
    { key: 'attack', value: 40 },
  ],
  diadema: [
    { key: 'attack', value: 40 },
    { key: 'critChance', value: 3 },
  ],
  mascara: [
    { key: 'attack', value: 40 },
    { key: 'critDamage', value: 3 },
  ],
  asas: [
    { key: 'mpRecovery', value: 4 },
    { key: 'critDamage', value: 3 },
  ],
  facas: [
    { key: 'specialAttack', value: 85 },
    { key: 'critChance', value: 3 },
  ],
  escudos: [
    { key: 'hpRecovery', value: 4 },
    { key: 'critDamage', value: 3 },
  ],
};

const VISUAL_SEASONS_CONFIG = [
  {
    season: 2,
    setId: 'visual_s2',
    presetId: 'sr_s2',
    srPropertiesBySlot: SR_S2_PROPERTIES_BY_SLOT,
  },
  {
    season: 3,
    setId: 'visual_s3',
    presetId: 'sr_s3',
    srPropertiesBySlot: SR_S3_PROPERTIES_BY_SLOT,
  },
  {
    season: 4,
    setId: 'visual_s4',
    presetId: 'sr_s4',
    srPropertiesBySlot: SR_S4_PROPERTIES_BY_SLOT,
  },
  {
    season: 5,
    setId: 'visual_s5',
    presetId: 'sr_s5',
    srPropertiesBySlot: SR_S5_PROPERTIES_BY_SLOT,
  },
  {
    season: 6,
    setId: 'visual_s6',
    presetId: 'sr_s6',
    srPropertiesBySlot: SR_S6_PROPERTIES_BY_SLOT,
  },
  {
    season: 7,
    setId: 'visual_s7',
    presetId: 'sr_s7',
    srPropertiesBySlot: SR_S7_PROPERTIES_BY_SLOT,
  },
  {
    season: 8,
    setId: 'visual_s8',
    presetId: 'sr_s8',
    srPropertiesBySlot: SR_S8_PROPERTIES_BY_SLOT,
  },
  {
    season: 9,
    setId: 'visual_s9',
    presetId: 'sr_s9',
    srPropertiesBySlot: SR_S9_PROPERTIES_BY_SLOT,
  },
  {
    season: 10,
    setId: 'visual_s10',
    presetId: 'sr_s10',
    srPropertiesBySlot: SR_S10_PROPERTIES_BY_SLOT,
    hasNonSrImage: false,
  },
  {
    season: 11,
    setId: 'visual_s11',
    presetId: 'sr_s11',
    srPropertiesBySlot: SR_S11_PROPERTIES_BY_SLOT,
    hasNonSrImage: false,
  },
];

const VISUAL_SLOT_DISPLAY_NAMES = {
  elmo: 'Elmo Visual',
  cota: 'Cota Visual',
  calca: 'Calças Visuais',
  luva: 'Luvas Visuais',
  bota: 'Botas Visuais',
  capa: 'Capa Visual',
  arma1: 'Arma Visual (1ª Classe)',
  arma2: 'Arma Visual (2ª Classe)',
  arma3: 'Arma Visual (3ª Classe)',
  arma4: 'Arma Visual (4ª Classe)',
  diadema: 'Diadema Visual',
  mascara: 'Máscara Visual',
  asas: 'Asas Visuais',
  facas: 'Facas Visuais',
  escudos: 'Escudos Visuais',
};

// Propriedades fixas do Visual Chase (5ª Temporada • Épico — extraídas do vídeo chaser.mkv)
const VISUAL_CHASE_PROPERTIES_BY_SLOT = {
  elmo: [{ key: 'hp', value: 40 }],
  cota: [{ key: 'defense', value: 50 }],
  calca: [{ key: 'critDamage', value: 3 }],
  capa: [{ key: 'allStats', value: 17 }],
  arma: [{ key: 'critDamage', value: 3 }],
  mascara: [{ key: 'specialAttack', value: 85 }],
  facas: [{ key: 'allStats', value: 17 }],
  escudos: [{ key: 'critChance', value: 3 }],
};

// Propriedades fixas do Visual de Evento (Épico, 11 peças sem arma — extraídas do vídeo ferroviario.mkv)
const VISUAL_EVENTO_PROPERTIES_BY_SLOT = {
  elmo: [{ key: 'hp', value: 30 }],
  cota: [{ key: 'defense', value: 30 }],
  calca: [{ key: 'defense', value: 30 }],
  luva: [{ key: 'attack', value: 30 }],
  bota: [{ key: 'hp', value: 30 }],
  capa: [{ key: 'hp', value: 30 }],
  diadema: [{ key: 'hpRecovery', value: 2.5 }],
  mascara: [{ key: 'hpRecovery', value: 2.5 }],
  asas: [{ key: 'mpRecovery', value: 2.5 }],
  facas: [{ key: 'specialDefense', value: 90 }],
  escudos: [{ key: 'specialAttack', value: 55 }],
};

// Catálogo de Trajes Visuais (slot 'traje' — propriedades fixas extraídas da loja/inventário)
export const VISUAL_TRAJE_CATALOG = [
  {
    id: 'vis_traje_rudolph_fofinho',
    name: 'Visual de Rudolph Fofinho',
    tier: 'Traje • Épico',
    rarity: 'epico',
    fixedProperties: true,
    noBaseStats: true,
    image: 'traje/visual_de_rudolph_fofinho.png',
    stats: {},
    properties: [{ key: 'specialAttack', value: 55 }],
  },
  {
    id: 'vis_traje_fofura_natalina',
    name: 'Visual de Fofura Natalina',
    tier: 'Traje • Épico',
    rarity: 'epico',
    fixedProperties: true,
    noBaseStats: true,
    image: 'traje/visual_de_fofura_natalina.png',
    stats: {},
    properties: [{ key: 'specialAttack', value: 55 }],
  },
  {
    id: 'vis_traje_caixinha',
    name: 'Visual da Caixinha',
    tier: 'Traje • Épico',
    rarity: 'epico',
    fixedProperties: true,
    noBaseStats: true,
    image: 'traje/visual_da_caixinha.png',
    stats: {},
    properties: [{ key: 'specialAttack', value: 55 }],
  },
  {
    id: 'vis_traje_fofura',
    name: 'Visual de Fofura',
    tier: 'Traje • Épico',
    rarity: 'epico',
    fixedProperties: true,
    noBaseStats: true,
    image: 'traje/visual_de_fofura.png',
    stats: {},
    properties: [{ key: 'specialAttack', value: 55 }],
  },
  {
    id: 'vis_traje_capsula',
    name: 'Visual de Cápsula',
    tier: 'Traje • Épico',
    rarity: 'epico',
    fixedProperties: true,
    noBaseStats: true,
    image: 'traje/visual_de_capsula.png',
    stats: {},
    properties: [{ key: 'specialAttack', value: 25 }],
  },
  {
    id: 'vis_traje_transparente',
    name: 'Traje Visual Transparente',
    tier: 'Traje • Raro',
    rarity: 'raro',
    fixedProperties: true,
    noBaseStats: true,
    image: 'traje/traje_visual_transparente.png',
    stats: {},
    properties: [{ key: 'specialAttack', value: 40 }],
  },
  {
    id: 'vis_traje_dinossauro',
    name: 'Visual de Dinossauro',
    tier: 'Traje • Normal',
    rarity: 'normal',
    fixedProperties: true,
    noBaseStats: true,
    image: 'traje/visual_de_dinossauro.png',
    stats: {},
    properties: [{ key: 'specialAttack', value: 25 }],
  },
  {
    id: 'vis_traje_ratinho',
    name: 'Traje de Ratinho',
    tier: 'Traje • Normal',
    rarity: 'normal',
    fixedProperties: true,
    noBaseStats: true,
    image: 'traje/traje_de_ratinho.png',
    stats: {},
    properties: [{ key: 'specialAttack', value: 25 }],
  },
  {
    id: 'vis_traje_palito_chocolate',
    name: 'Visual de Palito de Chocolate',
    tier: 'Traje • Normal',
    rarity: 'normal',
    fixedProperties: true,
    noBaseStats: true,
    image: 'traje/visual_de_palito_de_chocolate.png',
    stats: {},
    properties: [{ key: 'specialAttack', value: 25 }],
  },
];

function buildEventoVisualImagePath(slotKey) {
  const cfg = VISUAL_IMAGE_NAMING[slotKey];
  if (!cfg) return null;
  return `evento/${cfg.prefix}_evento.png`;
}

function normalizeVisualSetSlot(slotKey) {
  if (slotKey && slotKey.startsWith('arma')) return 'arma';
  return slotKey;
}

export function getVisualCatalogItemsForSlot(slotKey) {
  if (slotKey === 'traje') {
    return VISUAL_TRAJE_CATALOG;
  }

  const normSlot = normalizeVisualSetSlot(slotKey);
  const displayLabel = VISUAL_SLOT_DISPLAY_NAMES[slotKey];

  // Slots que ainda não têm catálogo (colar, tornozeleira)
  if (!displayLabel) {
    return [];
  }

  const items = [];
  for (const cfg of VISUAL_SEASONS_CONFIG) {
    const props = cfg.srPropertiesBySlot[normSlot];
    if (!props) continue;
    const { season, setId, hasNonSrImage } = cfg;
    items.push(
      {
        id: `vis_${slotKey}_s${season}_sr`,
        name: `${displayLabel} — SR (${season}ª Temporada)`,
        season,
        setId,
        tier: `${season}ª Temp. • Lendário`,
        rarity: 'lendario',
        fixedProperties: true,
        noBaseStats: true,
        image: buildVisualImagePath(slotKey, season, true),
        stats: {},
        properties: props,
      },
      {
        id: `vis_${slotKey}_s${season}`,
        name: `${displayLabel} (${season}ª Temporada)`,
        season,
        setId,
        tier: `${season}ª Temporada`,
        rarity: 'epico',
        fixedProperties: true,
        noBaseStats: true,
        image: hasNonSrImage === false ? null : buildVisualImagePath(slotKey, season, false),
        stats: {},
        properties: [],
      }
    );
  }

  const chaseProps = VISUAL_CHASE_PROPERTIES_BY_SLOT[normSlot];
  if (chaseProps) {
    items.push({
      id: `vis_${slotKey}_chase`,
      name: `${displayLabel} — Visual Chase (5ª Temporada)`,
      season: 5,
      setId: 'visual_s5',
      tier: 'Visual Chase • 5ª Temp. Épico',
      rarity: 'epico',
      fixedProperties: true,
      noBaseStats: true,
      image: buildVisualImagePath(slotKey, 5, false),
      stats: {},
      properties: chaseProps,
    });
  }

  const eventoProps = VISUAL_EVENTO_PROPERTIES_BY_SLOT[normSlot];
  if (eventoProps) {
    items.push({
      id: `vis_${slotKey}_evento`,
      name: `${displayLabel} — Evento`,
      setId: 'visual_evento',
      tier: 'Evento • Épico',
      rarity: 'epico',
      fixedProperties: true,
      noBaseStats: true,
      image: buildEventoVisualImagePath(slotKey),
      stats: {},
      properties: eventoProps,
    });
  }

  // Peças especiais do Passe Chase usadas nas combinações Endgame (Dano Crítico +3%)
  if (slotKey === 'elmo') {
    items.push({
      id: 'vis_elmo_s8_pass',
      name: 'Elmo Visual — Passe Chase (8ª Temporada)',
      season: 8,
      setId: 'visual_s8',
      tier: '8ª Temp. • Passe Chase',
      rarity: 'lendario',
      fixedProperties: true,
      noBaseStats: true,
      image: buildVisualImagePath('elmo', 8, true),
      stats: {},
      properties: [{ key: 'critDamage', value: 3 }],
    });
  }
  if (slotKey === 'facas') {
    items.push({
      id: 'vis_facas_s9_pass',
      name: 'Facas Visuais — Passe Chase (9ª Temporada)',
      season: 9,
      setId: 'visual_s9',
      tier: '9ª Temp. • Passe Chase',
      rarity: 'lendario',
      fixedProperties: true,
      noBaseStats: true,
      image: buildVisualImagePath('facas', 9, true),
      stats: {},
      properties: [{ key: 'critDamage', value: 3 }],
    });
  }

  return items;
}

// Combinações Meta (Mix 4p S8 + 4p S9 + 4p S11 — Mid~Late e Endgame)
export const VISUAL_MIX_PRESETS = [
  {
    id: 'mix_universal_midlate',
    group: 'mix',
    stage: 'Mid~Late',
    name: 'Mix Universal (8p Crítico)',
    rarity: 'lendario',
    pieceCount: 12,
    description: '4p S8 + 4p S9 + 4p S11 • Crít 23.5% | Dano Crít 12% | MP 4%',
    slots: {
      elmo: 'vis_elmo_s11_sr',
      cota: 'vis_cota_s9_sr',
      calca: 'vis_calca_s11_sr',
      luva: 'vis_luva_s8_sr',
      bota: 'vis_bota_s8_sr',
      capa: 'vis_capa_s8_sr',
      diadema: 'vis_diadema_s11_sr',
      mascara: 'vis_mascara_s9_sr',
      asas: 'vis_asas_s9_sr',
      facas: 'vis_facas_s11_sr',
      escudos: 'vis_escudos_s8_sr',
      arma1: 'vis_arma1_s9_sr',
    },
  },
  {
    id: 'mix_late_cd',
    group: 'mix',
    stage: 'Late Game',
    name: 'Mix Late (6p Crít / Dano Crít)',
    rarity: 'lendario',
    pieceCount: 12,
    description: '4p S8 + 4p S9 + 4p S11 • Crít 18% | Dano Crít 18% | MP 4%',
    slots: {
      elmo: 'vis_elmo_s11_sr',
      cota: 'vis_cota_s9_sr',
      calca: 'vis_calca_s11_sr',
      luva: 'vis_luva_s11_sr',
      bota: 'vis_bota_s8_sr',
      capa: 'vis_capa_s8_sr',
      diadema: 'vis_diadema_s9_sr',
      mascara: 'vis_mascara_s8_sr',
      asas: 'vis_asas_s9_sr',
      facas: 'vis_facas_s11_sr',
      escudos: 'vis_escudos_s8_sr',
      arma1: 'vis_arma1_s9_sr',
    },
  },
  {
    id: 'mix_late_mpr',
    group: 'mix',
    stage: 'Late Game',
    name: 'Mix Late (6p Crít / Rec. MP)',
    rarity: 'lendario',
    pieceCount: 12,
    description: '4p S8 + 4p S9 + 4p S11 • Crít 17.5% | Dano Crít 9% | MP 16%',
    slots: {
      elmo: 'vis_elmo_s11_sr',
      cota: 'vis_cota_s9_sr',
      calca: 'vis_calca_s8_sr',
      luva: 'vis_luva_s8_sr',
      bota: 'vis_bota_s9_sr',
      capa: 'vis_capa_s11_sr',
      diadema: 'vis_diadema_s11_sr',
      mascara: 'vis_mascara_s8_sr',
      asas: 'vis_asas_s9_sr',
      facas: 'vis_facas_s11_sr',
      escudos: 'vis_escudos_s8_sr',
      arma1: 'vis_arma1_s9_sr',
    },
  },
  {
    id: 'mix_endgame_nopass_cd',
    group: 'mix',
    stage: 'Endgame',
    name: 'Mix Endgame s/ Passe (4p Crít / DC)',
    rarity: 'lendario',
    pieceCount: 12,
    description: '4p S8 + 4p S9 + 4p S11 • Crít 12% | Dano Crít 21% | MP 8%',
    slots: {
      elmo: 'vis_elmo_s11_sr',
      cota: 'vis_cota_s11_sr',
      calca: 'vis_calca_s8_sr',
      luva: 'vis_luva_s11_sr',
      bota: 'vis_bota_s8_sr',
      capa: 'vis_capa_s8_sr',
      diadema: 'vis_diadema_s9_sr',
      mascara: 'vis_mascara_s9_sr',
      asas: 'vis_asas_s9_sr',
      facas: 'vis_facas_s11_sr',
      escudos: 'vis_escudos_s8_sr',
      arma1: 'vis_arma1_s9_sr',
    },
  },
  {
    id: 'mix_endgame_nopass_mpr',
    group: 'mix',
    stage: 'Endgame',
    name: 'Mix Endgame s/ Passe (4p Crít / MP)',
    rarity: 'lendario',
    pieceCount: 12,
    description: '4p S8 + 4p S9 + 4p S11 • Crít 11.5% | Dano Crít 12% | MP 20%',
    slots: {
      elmo: 'vis_elmo_s11_sr',
      cota: 'vis_cota_s11_sr',
      calca: 'vis_calca_s8_sr',
      luva: 'vis_luva_s8_sr',
      bota: 'vis_bota_s9_sr',
      capa: 'vis_capa_s11_sr',
      diadema: 'vis_diadema_s8_sr',
      mascara: 'vis_mascara_s9_sr',
      asas: 'vis_asas_s9_sr',
      facas: 'vis_facas_s11_sr',
      escudos: 'vis_escudos_s8_sr',
      arma1: 'vis_arma1_s9_sr',
    },
  },
  {
    id: 'mix_endgame_pass_3cc_cd',
    group: 'mix',
    stage: 'Endgame',
    name: 'Mix Endgame c/ Passe (3p Crít / DC)',
    rarity: 'lendario',
    pieceCount: 12,
    description: '4p S8 + 4p S9 + 4p S11 • Crít 9% | Dano Crít 24% | MP 8%',
    slots: {
      elmo: 'vis_elmo_s8_pass',
      cota: 'vis_cota_s11_sr',
      calca: 'vis_calca_s8_sr',
      luva: 'vis_luva_s11_sr',
      bota: 'vis_bota_s8_sr',
      capa: 'vis_capa_s8_sr',
      diadema: 'vis_diadema_s9_sr',
      mascara: 'vis_mascara_s9_sr',
      asas: 'vis_asas_s9_sr',
      facas: 'vis_facas_s11_sr',
      escudos: 'vis_escudos_s11_sr',
      arma1: 'vis_arma1_s9_sr',
    },
  },
  {
    id: 'mix_endgame_pass_3cc_mpr',
    group: 'mix',
    stage: 'Endgame',
    name: 'Mix Endgame c/ Passe (3p Crít / MP)',
    rarity: 'lendario',
    pieceCount: 12,
    description: '4p S8 + 4p S9 + 4p S11 • Crít 8.5% | Dano Crít 15% | MP 20%',
    slots: {
      elmo: 'vis_elmo_s8_pass',
      cota: 'vis_cota_s9_sr',
      calca: 'vis_calca_s8_sr',
      luva: 'vis_luva_s8_sr',
      bota: 'vis_bota_s9_sr',
      capa: 'vis_capa_s11_sr',
      diadema: 'vis_diadema_s8_sr',
      mascara: 'vis_mascara_s11_sr',
      asas: 'vis_asas_s9_sr',
      facas: 'vis_facas_s11_sr',
      escudos: 'vis_escudos_s11_sr',
      arma1: 'vis_arma1_s9_sr',
    },
  },
  {
    id: 'mix_endgame_pass_0cc_cd',
    group: 'mix',
    stage: 'Endgame',
    name: 'Mix Endgame c/ Passe (0p Crít / DC Máx.)',
    rarity: 'lendario',
    pieceCount: 12,
    description: '4p S8 + 4p S9 + 4p S11 • Dano Crít 30% | MP 12% (BiS DC)',
    slots: {
      elmo: 'vis_elmo_s8_pass',
      cota: 'vis_cota_s11_sr',
      calca: 'vis_calca_s8_sr',
      luva: 'vis_luva_s11_sr',
      bota: 'vis_bota_s8_sr',
      capa: 'vis_capa_s11_sr',
      diadema: 'vis_diadema_s9_sr',
      mascara: 'vis_mascara_s11_sr',
      asas: 'vis_asas_s9_sr',
      facas: 'vis_facas_s9_pass',
      escudos: 'vis_escudos_s8_sr',
      arma1: 'vis_arma1_s9_sr',
    },
  },
  {
    id: 'mix_endgame_pass_0cc_mpr',
    group: 'mix',
    stage: 'Endgame',
    name: 'Mix Endgame c/ Passe (0p Crít / MP)',
    rarity: 'lendario',
    pieceCount: 12,
    description: '4p S8 + 4p S9 + 4p S11 • Dano Crít 24% | MP 20%',
    slots: {
      elmo: 'vis_elmo_s8_pass',
      cota: 'vis_cota_s11_sr',
      calca: 'vis_calca_s8_sr',
      luva: 'vis_luva_s11_sr',
      bota: 'vis_bota_s9_sr',
      capa: 'vis_capa_s11_sr',
      diadema: 'vis_diadema_s8_sr',
      mascara: 'vis_mascara_s11_sr',
      asas: 'vis_asas_s9_sr',
      facas: 'vis_facas_s9_pass',
      escudos: 'vis_escudos_s8_sr',
      arma1: 'vis_arma1_s9_sr',
    },
  },
];

export const VISUAL_SET_PRESETS = [
  ...VISUAL_MIX_PRESETS,
  ...VISUAL_SEASONS_CONFIG.map(({ season, presetId }) => ({
    id: presetId,
    group: 'full',
    name: `SR ${season}ª Temporada (Lendário)`,
    season,
    rarity: 'lendario',
    pieceCount: 12,
    description: `Conjunto completo SR ${season}ª Temporada (12 peças com arma 1ª classe)`,
  })),
  {
    id: 'visual_chase',
    group: 'full',
    name: 'Visual Chase (5ª Temporada • Épico)',
    season: 5,
    rarity: 'epico',
    pieceCount: 8,
    description: 'Conjunto Visual Chase (8 peças da 5ª Temporada: Elmo, Cota, Calças, Capa, Arma, Máscara, Facas e Escudos)',
  },
  {
    id: 'visual_evento',
    group: 'full',
    name: 'Visual de Evento (Épico)',
    season: null,
    rarity: 'epico',
    pieceCount: 11,
    description: 'Conjunto Visual de Evento (11 peças: Armadura, Capa e Acessórios — sem Arma)',
  },
];

export const VISUAL_PRESET_SLOTS = [
  'elmo',
  'cota',
  'calca',
  'luva',
  'bota',
  'capa',
  'arma1',
  'diadema',
  'mascara',
  'asas',
  'facas',
  'escudos',
];

export function getVisualPresetItems(presetId) {
  const mixDef = VISUAL_MIX_PRESETS.find((m) => m.id === presetId);
  if (mixDef) {
    const out = {};
    for (const [slotKey, targetId] of Object.entries(mixDef.slots)) {
      const list = getVisualCatalogItemsForSlot(slotKey);
      const found = list.find((it) => it.id === targetId);
      if (found) out[slotKey] = found;
    }
    return out;
  }

  if (presetId === 'visual_chase') {
    const out = {};
    for (const slotKey of VISUAL_PRESET_SLOTS) {
      const list = getVisualCatalogItemsForSlot(slotKey);
      const chaseItem = list.find((it) => it.id === `vis_${slotKey}_chase`);
      if (chaseItem) out[slotKey] = chaseItem;
    }
    return out;
  }

  if (presetId === 'visual_evento') {
    const out = {};
    for (const slotKey of VISUAL_PRESET_SLOTS) {
      const list = getVisualCatalogItemsForSlot(slotKey);
      const eventoItem = list.find((it) => it.id === `vis_${slotKey}_evento`);
      if (eventoItem) out[slotKey] = eventoItem;
    }
    return out;
  }

  const cfg = VISUAL_SEASONS_CONFIG.find((c) => c.presetId === presetId);
  if (!cfg) return {};
  const out = {};
  for (const slotKey of VISUAL_PRESET_SLOTS) {
    const list = getVisualCatalogItemsForSlot(slotKey);
    const srItem = list.find((it) => it.id === `vis_${slotKey}_s${cfg.season}_sr`);
    if (srItem) out[slotKey] = srItem;
  }
  return out;
}

export function inferVisualSetId(item) {
  if (!item || typeof item !== 'object') return null;
  if (item.setId && VISUAL_SETS[item.setId]) return item.setId;
  if (item.season && VISUAL_SETS[`visual_s${item.season}`]) {
    return `visual_s${item.season}`;
  }
  const id = (item.id || '').toLowerCase();
  const match = id.match(/_s(\d+)(?:_sr)?$/);
  if (match && VISUAL_SETS[`visual_s${match[1]}`]) {
    return `visual_s${match[1]}`;
  }
  return null;
}

/**
 * Extrai os status de um item visual (propriedades fixas + fallback em item.stats).
 * Expande 'allStats' ("Todos os atributos +N") em attack, defense e hp.
 */
export function extractVisualItemStats(item) {
  const out = {};
  if (!item || typeof item !== 'object') return out;

  const add = (key, val) => {
    const num = Number(val);
    if (!key || !Number.isFinite(num) || num === 0) return;
    if (key === 'allStats') {
      out.attack = (out.attack || 0) + num;
      out.defense = (out.defense || 0) + num;
      out.hp = (out.hp || 0) + num;
      return;
    }
    out[key] = (out[key] || 0) + num;
  };

  if (item.stats && typeof item.stats === 'object') {
    for (const [k, v] of Object.entries(item.stats)) {
      add(k, v);
    }
  }

  if (Array.isArray(item.properties)) {
    for (const prop of item.properties) {
      if (prop && prop.key) {
        add(prop.key, prop.value);
      }
    }
  }

  return out;
}

/**
 * Calcula os Efeitos de Conjunto dos Visuais equipados por Temporada.
 * Conta no máximo 1 peça por tipo de slot (arma1..arma4 contam juntas como 1 slot de Arma Visual).
 */
export function calculateVisualSetEffects(visualMap) {
  const seenSlotsBySet = {};

  if (visualMap && typeof visualMap === 'object') {
    for (const [slotKey, item] of Object.entries(visualMap)) {
      if (!item || typeof item !== 'object') continue;
      if (slotKey === 'arma2' || slotKey === 'arma3' || slotKey === 'arma4') continue;
      const setId = inferVisualSetId(item);
      if (!setId) continue;
      const normSlot = normalizeVisualSetSlot(slotKey);
      if (!seenSlotsBySet[setId]) seenSlotsBySet[setId] = new Set();
      seenSlotsBySet[setId].add(normSlot);
    }
  }

  const counts = {};
  const activeSets = [];
  const statusBonuses = {};

  for (const [setId, slotSet] of Object.entries(seenSlotsBySet)) {
    const count = slotSet.size;
    counts[setId] = count;
    const setDef = VISUAL_SETS[setId];
    if (!setDef) continue;
    const activeTiers = setDef.bonuses.filter((b) => count >= b.pieces);
    activeSets.push({
      ...setDef,
      equippedCount: count,
      activeTiers,
    });
    for (const tier of activeTiers) {
      for (const [statKey, val] of Object.entries(tier.stats)) {
        statusBonuses[statKey] = (statusBonuses[statKey] || 0) + val;
      }
    }
  }

  return { counts, activeSets, statusBonuses };
}
