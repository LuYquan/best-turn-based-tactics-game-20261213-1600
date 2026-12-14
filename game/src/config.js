// config.js — canvas geometry, palette and shared constants for Echoes of the Fallen March.
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const COLS = 16;
export const ROWS = 11;
export const TILE = 50;
export const BOARD_X = 16;
export const BOARD_Y = 78;
export const PANEL_X = 832;
export const PANEL_W = 432;
export const FONT = 'Verdana, Geneva, sans-serif';
export const SERIF = 'Georgia, "Times New Roman", serif';

export const UI = {
  ink: '#f3ead2', dim: '#b9b29a', faint: '#8a856f',
  panel: 'rgba(24,27,44,0.94)', panelEdge: '#4a4f73',
  gold: '#e8c15a', cyan: '#7fe7ff', red: '#ff6b5e', green: '#8fe388',
  blue: '#5ea8ff', dark: '#14172a',
};

export const TEAM_COLORS = {
  player: { main: '#3f7fd6', dark: '#274f8f', trim: '#bcd9ff' },
  enemy: { main: '#c94a3d', dark: '#7e2a22', trim: '#ffc4b8' },
};

// One biome palette per chapter: ground tints shift while terrain icons stay readable.
export const BIOMES = [
  { name: 'Verdant Marches', plain: '#7da95c', plainAlt: '#74a055', forest: '#4d7a3e', water: '#3f7fae', sky: '#1b2a3a' },
  { name: 'Sunscorch Flats', plain: '#c9a45e', plainAlt: '#bf9a55', forest: '#8a7a3a', water: '#4a9a9e', sky: '#33241a' },
  { name: 'Frostbound Vale', plain: '#aebfd0', plainAlt: '#a2b3c6', forest: '#4d6b74', water: '#5a8fc0', sky: '#1a2438' },
  { name: 'Ember Highlands', plain: '#8a6a52', plainAlt: '#7f614a', forest: '#5d4a34', water: '#b05a2e', sky: '#2e1a16' },
  { name: 'Drowned Fen', plain: '#5f7a5a', plainAlt: '#567050', forest: '#37503c', water: '#2e6b6b', sky: '#14261f' },
  { name: 'The Hollow Crown', plain: '#6a6480', plainAlt: '#605a76', forest: '#403c56', water: '#4a4a8a', sky: '#181428' },
  { name: 'Saltwind Coast', plain: '#d8c690', plainAlt: '#cdb87f', forest: '#6a9a6a', water: '#2e8fb8', sky: '#16324a' },
  { name: 'Crimson Steppe', plain: '#c98a5e', plainAlt: '#bd7f54', forest: '#7a5a3a', water: '#4a9a9e', sky: '#3a1e16' },
  { name: 'Mistwood Deep', plain: '#6fae7a', plainAlt: '#64a26e', forest: '#2e6b46', water: '#3a7a9e', sky: '#122a24' },
  { name: 'Obsidian Wastes', plain: '#7a7086', plainAlt: '#6e647c', forest: '#463e56', water: '#8a3a5e', sky: '#1c1426' },
  { name: 'Gilded Savannah', plain: '#e0bc6a', plainAlt: '#d4ae5c', forest: '#8a9a4a', water: '#3a9ab8', sky: '#332a14' },
  { name: 'Echoheart Sanctum', plain: '#8a7ab8', plainAlt: '#7d6dae', forest: '#4a3a7a', water: '#2eb8d8', sky: '#141030' },
];

export function tileCenterX(col) { return BOARD_X + col * TILE + TILE / 2; }
export function tileCenterY(row) { return BOARD_Y + row * TILE + TILE / 2; }
export function manhattan(ax, ay, bx, by) { return Math.abs(ax - bx) + Math.abs(ay - by); }
export function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
