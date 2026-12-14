// Screenshot staging (?shot=cover|echoes|campaign|victory): deterministic
// mid-battle tableaux that show the whole game at a glance.
import { newMission, alive } from './state.js';
import { reachableTiles, attackTiles } from './pathfinding.js';
import { forecast } from './combat.js';

export function stageShot(kind, progress) {
  if (kind === 'campaign') return { screen: 'campaign', progress: { ...progress, cleared: 40 } };
  if (kind === 'victory') {
    const state = newMission(47, 1);
    state.result = 'victory';
    state.round = 7;
    state.units.forEach((u) => { if (u.side === 'enemy') u.hp = 0; });
    return { screen: 'victory', state, progress: { ...progress, cleared: 48 } };
  }
  // Cover: chapter 11 gilded prairie, bright ground, both range washes and
  // an echo ghost in frame. Echoes shot: sanctum with several ghosts live.
  const mission = kind === 'echoes' ? 88 : 80;
  const state = newMission(mission, 1);
  state.round = kind === 'echoes' ? 5 : 3;

  // March both armies into contact so ranges overlap in the middle.
  // v6 composition: the enemy line stands further right (columns 10-11)
  // so the whole board reads full instead of leaving its right quarter
  // empty, and no two staged enemies share a tile.
  const players = alive(state, 'player');
  const enemies = alive(state, 'enemy');
  players.forEach((u, i) => { u.x = 4 + (i % 2); u.y = 1 + i; u.hp = Math.max(6, u.maxHp - i * 2); });
  enemies.forEach((u, i) => { u.x = 10 + (i % 2); u.y = 1 + (i % 9); });

  // Seed pending echoes: ghosts about to repeat on contested tiles.
  players.slice(0, 3).forEach((u, i) => {
    u.lastAttack = { x: 10, y: 2 + i * 2, power: 7 + i };
  });
  enemies.slice(0, 2).forEach((u, i) => {
    u.lastAttack = { x: 5, y: 3 + i * 3, power: 6 + i };
  });

  const selected = players[1] || players[0];
  const move = reachableTiles(state, selected);
  const attack = attackTiles(state, selected, move);
  const foe = enemies[2] || enemies[0];
  state.log = [
    'Echo of Bryn strikes Lance 42 for 8',
    `${selected.name} to move — ghost will repeat on the red tiles`,
    'Mind the ECHO markers: ghosts strike there next round',
  ];
  return {
    screen: 'battle',
    state,
    view: {
      selected, move, attack,
      hover: { x: foe.x, y: foe.y },
      forecast: forecast(state, selected, foe),
      echoThreats: new Set(['10,2', '10,4', '10,6', '5,3', '5,6']),
    },
  };
}
