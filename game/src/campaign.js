// The campaign: 12 chapters × 8 missions = 96, each in 3 difficulties.
// Names and objectives are generated from chapter themes, never hand-listed
// per mission, so the whole 288-variant set stays consistent.
import { BIOMES, CHAPTERS, MISSIONS_PER_CHAPTER, OBJECTIVES } from './config.js';
import { makeRng, missionSeed } from './rng.js';

const EPITHETS = ['Ashes', 'Banners', 'Cinders', 'Drums', 'Embers', 'Frost', 'Gallows',
  'Harrows', 'Iron', 'Lanterns', 'Mourning', 'Oaths', 'Pikes', 'Quiet', 'Ravens',
  'Salt', 'Thorns', 'Umbra', 'Vigils', 'Wolves', 'Yokes', 'Zeal'];
const PLACES = ['Crossing', 'Ford', 'Gate', 'Hollow', 'March', 'Reach', 'Steps',
  'Vale', 'Watch', 'Yard', 'Bridge', 'Cairn', 'Dike', 'Fall', 'Grave', 'Haven'];

export function missionName(index) {
  const rng = makeRng(4242 + index * 31);
  return `${rng.pick(EPITHETS)} ${rng.pick(PLACES)}`;
}

export function chapterOf(index) {
  return Math.floor(index / MISSIONS_PER_CHAPTER);
}

export function missionMeta(index) {
  const chapter = chapterOf(index);
  const slot = index % MISSIONS_PER_CHAPTER;
  return {
    index,
    chapter,
    slot,
    name: missionName(index),
    biome: BIOMES[chapter],
    objective: OBJECTIVES[(index + chapter) % OBJECTIVES.length],
    playerCount: 6 + Math.min(4, Math.floor(chapter / 3)),
    enemyBase: 7 + slot + Math.floor(chapter * 0.8),
    enemyLevel: 1 + Math.floor(index / 9),
    boss: slot === MISSIONS_PER_CHAPTER - 1,
    surviveTurns: 6 + slot,
  };
}

export function allMissions() {
  return Array.from({ length: CHAPTERS * MISSIONS_PER_CHAPTER }, (_, i) => missionMeta(i));
}

export function variantSeed(index, difficulty) {
  return missionSeed(index, difficulty);
}
