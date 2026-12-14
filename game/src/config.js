// Shared constants: board geometry, palette anchors and campaign shape.
export const COLS = 14;
export const ROWS = 10;
export const TILE = 56;
export const BOARD_X = 36;
export const BOARD_Y = 92;
export const VIEW_W = 1280;
export const VIEW_H = 800;

export const CHAPTERS = 12;
export const MISSIONS_PER_CHAPTER = 8;
export const TOTAL_MISSIONS = CHAPTERS * MISSIONS_PER_CHAPTER; // 96
export const DIFFICULTIES = [
  { id: 'story', name: 'Story', enemyBonus: -2, enemyCount: -1, seedSalt: 11 },
  { id: 'march', name: 'March', enemyBonus: 0, enemyCount: 0, seedSalt: 101 },
  { id: 'echo', name: 'Echo', enemyBonus: 3, enemyCount: 2, seedSalt: 1009 },
];
export const TOTAL_VARIANTS = TOTAL_MISSIONS * DIFFICULTIES.length; // 288

export const OBJECTIVES = ['Rout', 'Seize', 'Survive', 'Escort'];

// Twelve biomes, one per chapter, each with its own light.
export const BIOMES = [
  { name: 'Ashen Fields', sky: '#2b2620', ground: '#6b5d4f', alt: '#776652', accent: '#d8b36a' },
  { name: 'Saltwind Coast', sky: '#17384a', ground: '#c9b98a', alt: '#b7a678', accent: '#7fd4c1' },
  { name: 'Crimson Steppe', sky: '#3d1d1d', ground: '#8a5a44', alt: '#7c4f3c', accent: '#e07856' },
  { name: 'Mistwood Deep', sky: '#16281f', ground: '#3f5c46', alt: '#36503d', accent: '#a8d8a8' },
  { name: 'Obsidian Waste', sky: '#191921', ground: '#44434e', alt: '#3a3944', accent: '#b49ae0' },
  { name: 'Gilded Prairie', sky: '#4a3a14', ground: '#c8a24e', alt: '#b8933f', accent: '#ffe9a8' },
  { name: 'Frozen March', sky: '#22384a', ground: '#aebfd0', alt: '#9db0c2', accent: '#dff2ff' },
  { name: 'Ember Hollow', sky: '#33150e', ground: '#6e4034', alt: '#5f362c', accent: '#ff9a5c' },
  { name: 'Verdant Ruins', sky: '#1d3320', ground: '#5d7a4a', alt: '#516b40', accent: '#d6e8a0' },
  { name: 'Dusk Fen', sky: '#2a2438', ground: '#4e5a52', alt: '#434f47', accent: '#9ad8c8' },
  { name: 'Sunspire Flats', sky: '#54401c', ground: '#d9b96a', alt: '#c8a856', accent: '#fff3c4' },
  { name: 'Echo Sanctum', sky: '#1c1c34', ground: '#565a7a', alt: '#4a4e6a', accent: '#a8c8ff' },
];

export const INK = '#14100c';
export const PAPER = '#f4ead2';
export const PLAYER_BLUE = '#3a7bd5';
export const ENEMY_RED = '#c9403d';
export const MOVE_TINT = 'rgba(58,123,213,0.45)';
export const ATTACK_TINT = 'rgba(220,60,50,0.45)';
export const ECHO_TINT = 'rgba(168,200,255,0.55)';
