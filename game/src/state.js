// Game state: one mission in progress, plus campaign progress in storage.
import { COLS, ROWS, DIFFICULTIES } from './config.js';
import { makeRng } from './rng.js';
import { generateBoard } from './terrain.js';
import { CLASSES, makeUnit } from './unit-classes.js';
import { missionMeta, variantSeed } from './campaign.js';

const SAVE_KEY = 'echoes-fallen-march-save';

export function loadProgress() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) return { cleared: 0, difficulty: 1, ...JSON.parse(raw) };
  } catch { /* fresh march */ }
  return { cleared: 0, difficulty: 1 };
}

export function saveProgress(progress) {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(progress)); } catch { /* private mode */ }
}

export function newMission(missionIndex, difficultyIndex) {
  const meta = missionMeta(missionIndex);
  const diff = DIFFICULTIES[difficultyIndex];
  const rng = makeRng(variantSeed(missionIndex, difficultyIndex) + diff.seedSalt);
  const board = generateBoard(rng, meta.chapter, COLS, ROWS);
  const units = [];

  const playerClasses = rng.shuffle(CLASSES.map((c) => c.id));
  for (let i = 0; i < meta.playerCount; i++) {
    const x = i % 2;
    const y = 1 + Math.floor(i / 2) * 2 + (i % 2);
    units.push(makeUnit(rng, 'player', playerClasses[i], x, Math.min(ROWS - 1, y),
      1 + Math.floor(missionIndex / 12)));
  }

  const enemyCount = Math.max(4, meta.enemyBase + diff.enemyCount);
  const enemyClasses = rng.shuffle(CLASSES.map((c) => c.id));
  for (let i = 0; i < enemyCount; i++) {
    const x = COLS - 1 - (i % 3);
    const y = rng.int(0, ROWS - 1);
    if (units.some((u) => u.x === x && u.y === y)) continue;
    const unit = makeUnit(rng, 'enemy', enemyClasses[i % enemyClasses.length], x, y,
      meta.enemyLevel + (diff.enemyBonus > 0 ? 1 : 0));
    unit.atk += diff.enemyBonus;
    if (meta.boss && i === 0) {
      unit.name = `${meta.biome.name} Warden`;
      unit.maxHp += 22; unit.hp += 22; unit.atk += 3; unit.boss = true;
    }
    units.push(unit);
  }

  return {
    screen: 'battle',
    meta, difficultyIndex,
    board, units,
    round: 1,
    phase: 'player',
    selected: null,
    hover: null,
    log: [`${meta.name} — ${meta.objective}. Every soldier fights twice.`],
    echoEvents: [],
    result: null,
  };
}

export const alive = (state, side) =>
  state.units.filter((u) => u.hp > 0 && u.side === side);

export function checkResult(state) {
  if (alive(state, 'enemy').length === 0) return 'victory';
  if (alive(state, 'player').length === 0) return 'defeat';
  if (state.meta.objective === 'Survive' && state.round > state.meta.surviveTurns) return 'victory';
  if (state.meta.objective === 'Seize' &&
      alive(state, 'player').some((u) => state.board[u.y][u.x] === 'fort')) return 'victory';
  return null;
}
