// 25 personagens em ordem original canônica do Grand Chase
export const CHARACTERS = [
  { id: 'elesis', name: 'Elesis', bgHex: '#dc2626', textHex: '#ffffff', resourceType: 'MP', classCount: 4 },
  { id: 'lire', name: 'Lire', bgHex: '#2ca038', textHex: '#ffffff', resourceType: 'MP', classCount: 4 },
  { id: 'arme', name: 'Arme', bgHex: '#8e3ca8', textHex: '#ffffff', resourceType: 'MP', classCount: 4 },
  { id: 'lass', name: 'Lass', bgHex: '#a5c6ea', textHex: '#18181b', resourceType: 'MP', classCount: 4 },
  { id: 'ryan', name: 'Ryan', bgHex: '#e67e22', textHex: '#18181b', resourceType: 'MP', classCount: 4 },
  { id: 'ronan', name: 'Ronan', bgHex: '#1d7bb8', textHex: '#ffffff', resourceType: 'MP', classCount: 4 },
  { id: 'amy', name: 'Amy', bgHex: '#ff5ca8', textHex: '#18181b', resourceType: 'MP', classCount: 4 },
  { id: 'jin', name: 'Jin', bgHex: '#c93326', textHex: '#ffffff', resourceType: 'MP', classCount: 4 },
  { id: 'sieghart', name: 'Sieghart', bgHex: '#233342', textHex: '#ffffff', resourceType: 'MP', classCount: 4 },
  { id: 'mari', name: 'Mari', bgHex: '#5aaae0', textHex: '#18181b', resourceType: 'MP', classCount: 4 },
  { id: 'dio', name: 'Dio', bgHex: '#4f1e63', textHex: '#ffffff', resourceType: 'AP', classCount: 4 },
  { id: 'zero', name: 'Zero', bgHex: '#84cc97', textHex: '#18181b', resourceType: 'AP', classCount: 4 },
  { id: 'rey', name: 'Rey', bgHex: '#9c1c4e', textHex: '#ffffff', resourceType: 'AP', classCount: 4 },
  { id: 'lupus', name: 'Lupus', bgHex: '#d8432e', textHex: '#ffffff', resourceType: 'AP', classCount: 4 },
  { id: 'lin', name: 'Lin', bgHex: '#89c4eb', textHex: '#18181b', resourceType: 'MP', classCount: 4 },
  { id: 'azin', name: 'Azin', bgHex: '#155882', textHex: '#ffffff', resourceType: 'MP', classCount: 2 },
  { id: 'holy', name: 'Holy', bgHex: '#7be055', textHex: '#18181b', resourceType: 'MP', classCount: 2 },
  { id: 'edel', name: 'Edel', bgHex: '#273a4a', textHex: '#ffffff', resourceType: 'MP', classCount: 2 },
  { id: 'veigas', name: 'Veigas', bgHex: '#6c2b82', textHex: '#ffffff', resourceType: 'AP', classCount: 1 },
  { id: 'decane', name: 'Decane', bgHex: '#3b1847', textHex: '#ffffff', resourceType: 'MP', classCount: 2 },
  { id: 'ai', name: 'Ai', bgHex: '#18a8f5', textHex: '#18181b', resourceType: 'MP', classCount: 2 },
  { id: 'kallia', name: 'Kallia', bgHex: '#f0ab35', textHex: '#18181b', resourceType: 'MP', classCount: 2 },
  { id: 'uno', name: 'Uno', bgHex: '#1b141f', textHex: '#ffffff', resourceType: 'MP', classCount: 2 },
  { id: 'iris', name: 'Iris', bgHex: '#bce8ce', textHex: '#18181b', resourceType: 'MP', classCount: 2 },
  { id: 'ereb', name: 'Ereb', bgHex: '#6d258c', textHex: '#ffffff', resourceType: 'MP', classCount: 2 },
];

export const POWER_RANGES = [
  { id: '100k_200k', label: '100k-200k', minK: 100, dotColor: '#d9d9d9' },
  { id: '200k_300k', label: '200k-300k', minK: 200, dotColor: '#f4c7c3' },
  { id: '300k_400k', label: '300k-400k', minK: 300, dotColor: '#f4c7c3' },
  { id: '400k_500k', label: '400k-500k', minK: 400, dotColor: '#f4c7c3' },
  { id: '500k_550k', label: '500k-550k', minK: 500, dotColor: '#fce8b2' },
  { id: '550k_600k', label: '550k-600k', minK: 550, dotColor: '#fce8b2' },
  { id: '600k_650k', label: '600k-650k', minK: 600, dotColor: '#d9ead3' },
  { id: '650k_700k', label: '650k-700k', minK: 650, dotColor: '#93e697' },
  { id: '700k_750k', label: '700k-750k', minK: 700, dotColor: '#4be038' },
  { id: '750k_800k', label: '750k-800k', minK: 750, dotColor: '#9af241' },
  { id: '800k_850k', label: '800k-850k', minK: 800, dotColor: '#c9daf8' },
  { id: '850k_900k', label: '850k-900k', minK: 850, dotColor: '#6fa8dc' },
  { id: '900k_950k', label: '900k-950k', minK: 900, dotColor: '#5cb8ff' },
  { id: '950k_1000k', label: '950k-1000k', minK: 950, dotColor: '#259cff' },
  { id: '1000k_1100k', label: '1000k-1100k', minK: 1000, dotColor: '#d9c5eb' },
  { id: '1100k_1200k', label: '1100k-1200k', minK: 1100, dotColor: '#d9c5eb' },
  { id: '1200k_1300k', label: '1200k-1300k', minK: 1200, dotColor: '#d9c5eb' },
  { id: '1300k_1400k', label: '1300k-1400k', minK: 1300, dotColor: '#d9c5eb' },
  { id: '1400k_1500k', label: '1400k-1500k', minK: 1400, dotColor: '#d9c5eb' },
  { id: '1500k_1600k', label: '1500k-1600k', minK: 1500, dotColor: '#d9c5eb' },
  { id: '1600k_1700k', label: '1600k-1700k', minK: 1600, dotColor: '#c9ade6' },
  { id: '1700k_1800k', label: '1700k-1800k', minK: 1700, dotColor: '#c9ade6' },
  { id: '1800k_1900k', label: '1800k-1900k', minK: 1800, dotColor: '#b996e0' },
  { id: '1900k_2000k', label: '1900k-2000k', minK: 1900, dotColor: '#b996e0' },
  { id: '2000k_2100k', label: '2000k-2100k', minK: 2000, dotColor: '#a87fd9' },
  { id: '2100k_plus', label: '2100k+', minK: 2100, dotColor: '#9869d1' },
];

export const VOID_AT = {
  armor: { easy: 200000, '2f': 350000, '3f': 550000 },
  acc: { easy: 200000, '2f': 550000, '3f': 800000 },
};

export const HEADER_POWER_FILTERS = [
  { id: 'all', label: 'Poder: Todos', minK: 0 },
  { id: '350k_plus', label: 'Poder: 350k+ (2F - Void 1, 2, 3)', minK: VOID_AT.armor['2f'] / 1000 },
  { id: '550k_plus', label: 'Poder: 550k+ (3F - Void 1 e 2 / 2F - Void 4)', minK: VOID_AT.armor['3f'] / 1000 },
  { id: '700k_plus', label: 'Poder: 700k+', minK: 700 },
  { id: '800k_plus', label: 'Poder: 800k+ (3F - Void 4)', minK: VOID_AT.acc['3f'] / 1000 },
  { id: '1000k_plus', label: 'Poder: 1000k+', minK: 1000 },
  { id: '1500k_plus', label: 'Poder: 1500k+', minK: 1500 },
];

export const LEGACY_POWER_RANGE_MAP = {
  under_1_2m: '1100k_1200k',
  '1_2m_to_1_5m': '1400k_1500k',
  over_1_5m: '1500k_1600k',
  '1200_1300k': '1200k_1300k',
};
