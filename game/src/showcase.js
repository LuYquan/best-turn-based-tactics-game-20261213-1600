// showcase.js — deterministic staged states for screenshots (?shot=1..4).
// Every frame is the real game state rendered by the real renderer; nothing is composited.
import { startMission, selectUnit, openPreview, addFloater, endBattle, log } from './state.js';
import { leaveEcho } from './echoes.js';
import { makeRng } from './rng.js';

function place(G, classKey, team, x, y, hpFrac, terrainKey) {
  const b = G.battle;
  const u = b.units.find(v => v.classKey === classKey && v.team === team && !v._staged);
  if (!u) return null;
  u._staged = true;
  u.x = x; u.y = y; u.drawX = x; u.drawY = y;
  if (hpFrac) u.hp = Math.max(1, Math.round(u.maxHp * hpFrac));
  if (terrainKey) b.map[y][x] = terrainKey;
  return u;
}
function stageEcho(G, unit, x, y) {
  if (!unit) return;
  leaveEcho(G.battle.echoes, unit, x, y);
  G.battle.echoes[G.battle.echoes.length - 1].bornRound = G.battle.round - 1;
}

function stageCover(G) {
  startMission(G, 84); // Chapter XI, Gilded Savannah: bright ground, full 8-unit roster
  const b = G.battle;
  b.rng = makeRng(12345); b.round = 4;
  const blade = place(G, 'blade', 'player', 6, 5, 0.82, 'forest');
  place(G, 'spear', 'player', 5, 7, 1, 'fort');
  const archer = place(G, 'archer', 'player', 4, 3, 0.9, 'hill');
  const mage = place(G, 'mage', 'player', 5, 4, 0.74, 'plain');
  place(G, 'cleric', 'player', 4, 6, 1, 'village');
  place(G, 'rider', 'player', 7, 8, 0.66, 'plain');
  place(G, 'rogue', 'player', 6, 2, 1, 'forest');
  place(G, 'golem', 'player', 5, 9, 0.88, 'plain');
  const brute = place(G, 'brute', 'enemy', 7, 5, 0.58, 'plain');
  place(G, 'wraith', 'enemy', 9, 3, 0.8, 'plain');
  place(G, 'hexer', 'enemy', 10, 5, 1, 'hill');
  place(G, 'rogue', 'enemy', 9, 7, 0.7, 'forest');
  place(G, 'brute', 'enemy', 11, 8, 1, 'fort');
  place(G, 'wraith', 'enemy', 12, 4, 0.95, 'plain');
  for (const u of b.units) if (!u._staged) { u.alive = false; u.hp = 0; }
  b.map[5][8] = 'bridge'; b.map[4][8] = 'water'; b.map[6][8] = 'water'; b.map[3][8] = 'water'; b.map[7][8] = 'water';
  b.map[2][10] = 'mountain'; b.map[9][10] = 'marsh'; b.map[8][12] = 'forest'; b.map[1][6] = 'hill';
  stageEcho(G, archer, 3, 3);
  stageEcho(G, mage, 4, 4);
  stageEcho(G, blade, 6, 6);
  log(G, "Tova Reed's Echo repeats the shot: 5 damage.");
  log(G, 'Ser Brann can strike the Brute — preview open.');
  selectUnit(G, blade);
  openPreview(G, blade, brute);
  G.cursor = { x: 7, y: 5 }; G.mouse.x = -1; G.mouse.y = -1;
}

function stageEchoStrike(G) {
  startMission(G, 29); // Chapter IV, Ember Highlands
  const b = G.battle;
  b.rng = makeRng(777); b.round = 6; b.phase = 'echo';
  const mage = place(G, 'mage', 'player', 6, 4, 0.8, 'hill');
  const cleric = place(G, 'cleric', 'player', 5, 6, 1, 'village');
  place(G, 'blade', 'player', 7, 6, 0.55, 'plain');
  place(G, 'archer', 'player', 4, 2, 0.9, 'hill');
  place(G, 'rider', 'player', 8, 8, 0.7, 'plain');
  place(G, 'rogue', 'player', 7, 3, 1, 'forest');
  place(G, 'spear', 'player', 6, 8, 0.85, 'fort');
  place(G, 'golem', 'player', 5, 9, 0.92, 'plain');
  const brute = place(G, 'brute', 'enemy', 8, 4, 0.42, 'plain');
  place(G, 'golem', 'enemy', 10, 6, 0.75, 'plain');
  place(G, 'hexer', 'enemy', 11, 3, 1, 'mountain');
  place(G, 'archer', 'enemy', 11, 8, 0.8, 'hill');
  place(G, 'brute', 'enemy', 12, 5, 1, 'fort');
  for (const u of b.units) if (!u._staged) { u.alive = false; u.hp = 0; }
  b.map[1][9] = 'mountain'; b.map[9][12] = 'forest'; b.map[2][7] = 'hill';
  stageEcho(G, mage, 6, 5);
  stageEcho(G, cleric, 4, 6);
  addFloater(G, 6, 5, 'ECHO STRIKE', '#7fe7ff', true);
  addFloater(G, brute.x, brute.y, '-7', '#7fe7ff', true);
  addFloater(G, 7, 6, 'ECHO +6 HP', '#8fe388', true);
  for (const f of b.floaters) f.t = 0.25;
  log(G, "Ilya Ember's Echo repeats Ember Tome: 7 damage.");
  log(G, "Sister Wren's Echo mends Ser Brann for 6.");
  b.selected = mage; b.inspect = mage; b.mode = 'act';
  G.cursor = { x: 8, y: 4 }; G.mouse.x = -1; G.mouse.y = -1;
}

function stageCampaign(G) {
  G.cleared = G.cleared.map((_, i) => i < 40);
  G.screen = 'campaign';
  G.mouse.px = 430 + 0 * 104; G.mouse.py = 116 + 5 * 46; // hover the frontier mission
}

function stageVictory(G) {
  startMission(G, 7); // Chapter I gate: boss objective
  const b = G.battle;
  b.rng = makeRng(4242); b.round = 5; b.kills = 8; b.unitsLost = 0;
  const blade = place(G, 'blade', 'player', 6, 5, 0.6, 'fort');
  const archer = place(G, 'archer', 'player', 4, 3, 0.85, 'hill');
  place(G, 'mage', 'player', 4, 6, 0.7, 'plain');
  place(G, 'cleric', 'player', 3, 5, 1, 'village');
  place(G, 'rider', 'player', 5, 8, 0.75, 'plain');
  place(G, 'spear', 'player', 5, 2, 0.9, 'forest');
  for (const u of b.units) {
    if (u.team === 'enemy') { u.alive = false; u.hp = 0; }
    else if (!u._staged) { u.x = 3; u.y = 9; u.drawX = 3; u.drawY = 9; }
  }
  stageEcho(G, archer, 3, 3);
  stageEcho(G, blade, 6, 6);
  log(G, 'Warlord Vesskar is defeated!');
  endBattle(G, true, 'Warlord Vesskar is defeated!');
  G.mouse.x = -1; G.mouse.y = -1;
}

export function stageShot(G, shot) {
  G.frozen = true;
  G.time = 3.2;
  if (shot === 1) stageCover(G);
  else if (shot === 2) stageEchoStrike(G);
  else if (shot === 3) stageCampaign(G);
  else if (shot === 4) stageVictory(G);
}
