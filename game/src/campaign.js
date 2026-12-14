// campaign.js — the 96-mission campaign: 12 chapters x 8 missions, seeded map generation.
import { COLS, ROWS, BIOMES } from './config.js';
import { makeRng, seedFromString } from './rng.js';
import { makeUnit } from './unit-classes.js';

export const CHAPTER_TITLES = [
  'I. The Verdant Marches', 'II. Sunscorch Flats', 'III. Frostbound Vale',
  'IV. Ember Highlands', 'V. The Drowned Fen', 'VI. The Hollow Crown',
  'VII. Saltwind Coast', 'VIII. Crimson Steppe', 'IX. Mistwood Deep',
  'X. Obsidian Wastes', 'XI. Gilded Savannah', 'XII. Echoheart Sanctum',
];
const MISSION_NAMES = [
  'First Footsteps', 'The Broken Ford', 'Ambush at Dusk', 'Hold the Village',
  'Thorns and Banners', 'The Long Crossing', 'Ashes of the Watch', 'The Chapter Gate',
  'Sand and Silence', 'The Dry Well', 'Caravan of Bones', 'Mirage Patrol',
  'The Sunken Shrine', 'Heat of the Day', 'Oasis Siege', 'The Glass Dune',
  'White Silence', 'The Frozen Bridge', 'Wolves of the Vale', 'Bells Under Ice',
  'The Pass Narrows', 'A Fire Kept', 'The Long Night', 'Thaw of Blades',
  'Cinder Road', 'The Smelter Yards', 'Rain of Sparks', 'Hold the Ridge',
  'The Obsidian Ford', 'Furnace Heart', 'Ashfall', 'The Ember Throne',
  'Reeds and Rot', 'The Sunken Causeway', 'Lanterns in Fog', 'The Drowned Bell',
  'Mire Ambush', 'The Leper Fort', 'What the Water Keeps', 'Fenmother Rising',
  'The Hollow Stair', 'Echoes Unbound', 'The Court of Ghosts', 'A Crown of Teeth',
  'The Last Banner', 'Where Echoes Die', 'The Fallen March', 'Dawn, If Any',
  'Salt on the Wind', 'The Tide Fort', 'Gulls and Spears', 'Harbor of Ghosts',
  'The Drowned Lighthouse', 'Reef Ambush', 'Storm Banner', 'Leviathan Gate',
  'Red Grass', 'The Khan Road', 'Ashes on the Steppe', 'Horse Thieves',
  'The Broken Horde', 'Sunset Charge', 'Banner of Embers', 'Steppe Warlord',
  'Mistwood Entry', 'The Root Maze', 'Stag of Thorns', 'Whispering Pines',
  'The Druid Circle', 'Fog Ambush', 'Heartwood Siege', 'Elder Treant',
  'Black Glass Fields', 'The Shattered Spire', 'Veins of Obsidian', 'Ash Wraiths',
  'The Sunken Vault', 'Mirror Shards', 'Throne of Glass', 'Obsidian Tyrant',
  'Golden Grass Sea', 'The Lion Ford', 'Sun Temple Road', 'Caravan Guard',
  'The Gilded Ambush', 'Acacia Fort', 'Savannah Storm', 'Sun Warlord',
  'Sanctum Stair', 'Hall of Echoes', 'The First Ghost', 'Resonance Trial',
  'Echoes Ascendant', 'The Mirror Court', 'Heart of the March', 'The Final Echo',
];
export const OBJECTIVES = {
  rout: 'Rout the enemy force',
  seize: 'Seize the banner tile',
  survive: 'Survive the assault',
  boss: 'Defeat the Warlord',
};

// Terrain mix per chapter: weights for forest, hill, mountain, marsh, village, fort.
const CHAPTER_MIX = [
  { forest: 16, hill: 7, mountain: 2, marsh: 2, village: 2, fort: 1, river: true },
  { forest: 4, hill: 10, mountain: 6, marsh: 0, village: 2, fort: 1, river: false },
  { forest: 12, hill: 6, mountain: 8, marsh: 0, village: 1, fort: 2, river: true },
  { forest: 3, hill: 12, mountain: 10, marsh: 0, village: 1, fort: 2, river: false },
  { forest: 10, hill: 3, mountain: 1, marsh: 14, village: 2, fort: 1, river: true },
  { forest: 8, hill: 8, mountain: 7, marsh: 5, village: 1, fort: 3, river: true },
  { forest: 8, hill: 5, mountain: 3, marsh: 6, village: 3, fort: 1, river: true },
  { forest: 5, hill: 12, mountain: 5, marsh: 0, village: 2, fort: 2, river: false },
  { forest: 22, hill: 4, mountain: 3, marsh: 6, village: 1, fort: 1, river: true },
  { forest: 4, hill: 8, mountain: 14, marsh: 2, village: 1, fort: 3, river: false },
  { forest: 9, hill: 10, mountain: 4, marsh: 0, village: 3, fort: 1, river: true },
  { forest: 10, hill: 8, mountain: 8, marsh: 8, village: 2, fort: 4, river: true },
];
const ENEMY_POOLS = [
  ['brute', 'brute', 'archer', 'spear'],
  ['brute', 'rogue', 'archer', 'hexer'],
  ['spear', 'archer', 'wraith', 'brute'],
  ['golem', 'hexer', 'brute', 'archer'],
  ['wraith', 'hexer', 'rogue', 'brute'],
  ['wraith', 'golem', 'hexer', 'rogue', 'brute'],
  ['rogue', 'archer', 'brute', 'hexer'],
  ['brute', 'spear', 'rogue', 'archer'],
  ['wraith', 'rogue', 'hexer', 'spear'],
  ['golem', 'wraith', 'hexer', 'brute'],
  ['spear', 'brute', 'archer', 'rogue'],
  ['wraith', 'golem', 'hexer', 'rogue', 'brute', 'spear'],
];

export function missionMeta(index) {
  const chapter = Math.floor(index / 8);
  const slot = index % 8;
  let objective = 'rout';
  if (slot === 7) objective = 'boss';
  else if (slot % 4 === 1) objective = 'seize';
  else if (slot % 4 === 3) objective = 'survive';
  return {
    index, chapter, slot,
    name: MISSION_NAMES[index],
    chapterTitle: CHAPTER_TITLES[chapter],
    biome: BIOMES[chapter],
    objective,
    surviveRounds: 5 + chapter,
    enemyCount: 4 + Math.min(7, slot + chapter),
    level: 1 + chapter + Math.floor(slot / 3),
  };
}
export const MISSION_COUNT = 96;

function generateMap(rng, chapter) {
  const mix = CHAPTER_MIX[chapter];
  const map = [];
  for (let y = 0; y < ROWS; y++) { map.push(new Array(COLS).fill('plain')); }
  const scatter = (key, count) => {
    for (let i = 0; i < count; i++) {
      const x = rng.int(1, COLS - 2), y = rng.int(0, ROWS - 1);
      if (x <= 2 || x >= COLS - 3) continue;
      map[y][x] = key;
    }
  };
  scatter('forest', mix.forest); scatter('hill', mix.hill);
  scatter('mountain', mix.mountain); scatter('marsh', mix.marsh);
  scatter('village', mix.village); scatter('fort', mix.fort);
  if (mix.river) {
    let rx = rng.int(6, 9);
    const bridgeRow = rng.int(2, ROWS - 3);
    for (let y = 0; y < ROWS; y++) {
      map[y][rx] = y === bridgeRow ? 'bridge' : 'water';
      if (rng.chance(0.35)) rx = Math.max(5, Math.min(10, rx + rng.pick([-1, 1])));
    }
    map[bridgeRow][rx] = 'bridge';
  }
  // Keep deployment columns clear so both armies can always form up.
  for (let y = 0; y < ROWS; y++) {
    for (const x of [0, 1, COLS - 2, COLS - 1]) {
      if (map[y][x] === 'water' || map[y][x] === 'mountain') map[y][x] = 'plain';
    }
  }
  return map;
}

const ROSTER_BY_CHAPTER = [
  ['blade', 'spear', 'archer', 'mage', 'cleric', 'rider'],
  ['blade', 'spear', 'archer', 'mage', 'cleric', 'rider', 'rogue'],
  ['blade', 'spear', 'archer', 'mage', 'cleric', 'rider', 'rogue'],
  ['blade', 'spear', 'archer', 'mage', 'cleric', 'rider', 'rogue', 'golem'],
  ['blade', 'spear', 'archer', 'mage', 'cleric', 'rider', 'rogue', 'golem'],
  ['blade', 'spear', 'archer', 'mage', 'cleric', 'rider', 'rogue', 'golem'],
  ['blade', 'spear', 'archer', 'mage', 'cleric', 'rider', 'rogue', 'golem'],
  ['blade', 'spear', 'archer', 'mage', 'cleric', 'rider', 'rogue', 'golem'],
  ['blade', 'spear', 'archer', 'mage', 'cleric', 'rider', 'rogue', 'golem'],
  ['blade', 'spear', 'archer', 'mage', 'cleric', 'rider', 'rogue', 'golem'],
  ['blade', 'spear', 'archer', 'mage', 'cleric', 'rider', 'rogue', 'golem'],
  ['blade', 'spear', 'archer', 'mage', 'cleric', 'rider', 'rogue', 'golem'],
];

export const DIFFICULTIES = ['Story', 'March', 'Echoheart']; // 96 missions x 3 = 288 real variants
export function buildMission(index, difficulty = 1) {
  const meta = missionMeta(index);
  meta.difficulty = DIFFICULTIES[difficulty] || 'March';
  meta.enemyCount += difficulty; meta.level += difficulty * 2;
  const rng = makeRng(seedFromString('echoes-mission-' + index + '-d' + difficulty));
  const map = generateMap(rng, meta.chapter);
  const units = [];
  const roster = ROSTER_BY_CHAPTER[meta.chapter];
  const deployRows = [1, 3, 5, 7, 9, 2, 6, 8];
  roster.forEach((classKey, i) => {
    const x = i % 2 === 0 ? 1 : 2;
    units.push(makeUnit(classKey, 'player', x, deployRows[i], meta.level));
  });
  const pool = ENEMY_POOLS[meta.chapter];
  const used = new Set(units.map(u => u.x + ',' + u.y));
  let placed = 0, guard = 0;
  while (placed < meta.enemyCount && guard++ < 400) {
    const x = rng.int(COLS - 5, COLS - 1), y = rng.int(0, ROWS - 1);
    const key = x + ',' + y;
    if (used.has(key) || map[y][x] === 'water') continue;
    used.add(key);
    const classKey = pool[placed % pool.length];
    const u = makeUnit(classKey, 'enemy', x, y, meta.level);
    u.name = u.name + ' ' + (placed + 1);
    units.push(u); placed++;
  }
  let banner = null;
  if (meta.objective === 'seize') {
    banner = { x: COLS - 2, y: Math.floor(ROWS / 2) };
    map[banner.y][banner.x] = 'fort';
  }
  if (meta.objective === 'boss') {
    const boss = makeUnit('warlord', 'enemy', COLS - 2, Math.floor(ROWS / 2), meta.level + 2, 'Warlord Vesskar');
    units.push(boss);
    map[boss.y][boss.x] = 'fort';
  }
  return { meta, map, units, banner };
}
