// state.js — game state and the battle rules engine: selection, actions, phases, victory.
import { COLS, ROWS, manhattan } from './config.js';
import { makeRng, seedFromString } from './rng.js';
import { buildMission, OBJECTIVES } from './campaign.js';
import { movementRange, pathTo, unitAt } from './pathfinding.js';
import { forecastAttack, resolveStrike, inWeaponRange } from './combat.js';
import { leaveEcho, echoTargets, dispelEchoAt } from './echoes.js';
import { chooseEnemyAction } from './enemy-ai.js';
import { terrainAt } from './terrain.js';
import { classOf } from './unit-classes.js';
import { sfx } from './audio.js';

export function newGameState() {
  let cleared = new Array(96).fill(false);
  try {
    const saved = window.localStorage.getItem('echoes-cleared');
    if (saved) { const arr = JSON.parse(saved); if (Array.isArray(arr) && arr.length === 96) cleared = arr.map(Boolean); }
  } catch (e) { /* headless or blocked storage: in-memory progress still works */ }
  return {
    screen: 'title', help: false, cleared, currentMission: 0,
    battle: null, time: 0, shake: 0, cursor: { x: 1, y: 5 },
    mouse: { x: -1, y: -1, px: 0, py: 0 }, message: '',
  };
}
export function saveProgress(G) {
  try { window.localStorage.setItem('echoes-cleared', JSON.stringify(G.cleared)); } catch (e) { /* ignore */ }
}

export function startMission(G, index) {
  const difficulty = Math.min(2, Math.max(0, Number(localStorage.getItem('echoes-difficulty') ?? 1) || 0));
  const built = buildMission(index, difficulty);
  G.currentMission = index;
  G.battle = {
    meta: built.meta, map: built.map, units: built.units, banner: built.banner,
    echoes: [], round: 1, phase: 'player', mode: 'idle',
    selected: null, moveRange: null, origin: null, preview: null, inspect: null,
    floaters: [], queue: [], busy: 0, log: [], unitsLost: 0, kills: 0,
    result: null, bannerPulse: 0,
    rng: makeRng(seedFromString('battle-' + index + '-' + Date.now())),
    objectiveText: OBJECTIVES[built.meta.objective] +
      (built.meta.objective === 'survive' ? ' (' + built.meta.surviveRounds + ' rounds)' : ''),
  };
  G.screen = 'battle';
  log(G, built.meta.chapterTitle + ' — ' + built.meta.name);
  log(G, 'Objective: ' + G.battle.objectiveText);
  log(G, 'Act to leave an Echo: it strikes again next round.');
  const first = G.battle.units.find(u => u.team === 'player');
  if (first) G.cursor = { x: first.x, y: first.y };
  return G.battle;
}

export function log(G, text) {
  const b = G.battle; if (!b) return;
  b.log.push(text); if (b.log.length > 5) b.log.shift();
}
export function addFloater(G, x, y, text, color, big) {
  G.battle.floaters.push({ x, y, text, color: color || '#fff', t: 0, life: big ? 1.6 : 1.15, big: !!big });
}
export function initiativeOrder(battle) {
  return battle.units.filter(u => u.alive).slice().sort((a, b) => b.spd - a.spd || a.id - b.id);
}
export function livingTeam(battle, team) { return battle.units.filter(u => u.alive && u.team === team); }

function queueStep(G, delay, fn) { G.battle.queue.push({ delay, fn }); }

export function selectUnit(G, unit) {
  const b = G.battle;
  b.selected = unit; b.inspect = unit; b.mode = 'move';
  b.origin = { x: unit.x, y: unit.y };
  b.moveRange = movementRange(b.map, b.units, unit);
  b.preview = null;
  G.cursor = { x: unit.x, y: unit.y };
  sfx.select();
}
export function clearSelection(G) {
  const b = G.battle;
  b.selected = null; b.mode = 'idle'; b.moveRange = null; b.preview = null; b.origin = null;
}
export function cancelSelection(G) {
  const b = G.battle;
  if (b.mode === 'preview') { b.preview = null; b.mode = b.selected && b.selected.moved ? 'act' : 'move'; return; }
  if (b.mode === 'act' && b.selected && b.origin) {
    b.selected.x = b.origin.x; b.selected.y = b.origin.y;
    b.selected.drawX = b.origin.x; b.selected.drawY = b.origin.y;
    b.selected.moved = false;
    selectUnit(G, b.selected); return;
  }
  clearSelection(G);
}

function targetsFrom(G, unit, x, y) {
  const b = G.battle;
  const enemies = b.units.filter(u => u.alive && u.team !== unit.team && inWeaponRange(b.map, unit, x, y, u));
  const allies = classOf(unit).healer
    ? b.units.filter(u => u.alive && u.team === unit.team && u.id !== unit.id && u.hp < u.maxHp && manhattan(x, y, u.x, u.y) <= 2)
    : [];
  return { enemies, allies };
}
export function currentTargets(G) {
  const b = G.battle;
  if (!b.selected) return { enemies: [], allies: [] };
  return targetsFrom(G, b.selected, b.selected.x, b.selected.y);
}

// One entry point for mouse clicks and Enter-key confirmation on a tile.
export function confirmTile(G, x, y) {
  const b = G.battle;
  if (!b || b.phase !== 'player' || b.queue.length || b.result) return;
  if (x < 0 || y < 0 || x >= COLS || y >= ROWS) return;
  const clicked = unitAt(b.units, x, y);
  if (b.mode === 'preview') {
    if (clicked && b.preview && clicked.id === b.preview.defender.id) { confirmPreview(G); return; }
    cancelSelection(G); return;
  }
  if (b.mode === 'act' && b.selected) {
    const t = currentTargets(G);
    const enemy = t.enemies.find(u => u.x === x && u.y === y);
    if (enemy) { openPreview(G, b.selected, enemy); return; }
    const ally = t.allies.find(u => u.x === x && u.y === y);
    if (ally) { doHeal(G, b.selected, ally); return; }
    if (x === b.selected.x && y === b.selected.y) { waitUnit(G, b.selected); return; }
    return;
  }
  if (b.mode === 'move' && b.selected) {
    const t = targetsFrom(G, b.selected, b.selected.x, b.selected.y);
    const enemyHere = t.enemies.find(u => u.x === x && u.y === y);
    if (enemyHere && x !== b.selected.x || enemyHere && y !== b.selected.y) { openPreview(G, b.selected, enemyHere); return; }
    if (b.moveRange && b.moveRange.has(x + ',' + y)) { moveSelectedTo(G, x, y); return; }
    if (clicked && clicked.team === 'player' && !clicked.acted) { selectUnit(G, clicked); return; }
    if (clicked) { b.inspect = clicked; clearSelection(G); return; }
    clearSelection(G); return;
  }
  // idle
  if (clicked && clicked.team === 'player' && !clicked.acted) selectUnit(G, clicked);
  else if (clicked) { b.inspect = clicked; sfx.select(); }
}

export function moveSelectedTo(G, x, y) {
  const b = G.battle, unit = b.selected;
  unit.x = x; unit.y = y; unit.moved = true;
  b.mode = 'act'; b.moveRange = null;
  G.cursor = { x, y };
  sfx.move();
  const t = currentTargets(G);
  if (!t.enemies.length && !t.allies.length) log(G, unit.name + ' moved. Click the unit again (or Wait) to end its turn.');
}

export function openPreview(G, attacker, defender) {
  const b = G.battle;
  b.preview = { attacker, defender, forecast: forecastAttack(b.map, attacker, attacker.x, attacker.y, defender) };
  b.mode = 'preview'; b.inspect = defender;
  sfx.select();
}

export function confirmPreview(G) {
  const b = G.battle;
  if (!b.preview) return;
  const { attacker, defender } = b.preview;
  b.preview = null;
  doAttack(G, attacker, defender, {});
  if (attacker.team === 'player') finishAction(G, attacker);
}

export function doHeal(G, healer, ally) {
  const amount = Math.min(classOf(healer).healPower, ally.maxHp - ally.hp);
  ally.hp += amount;
  addFloater(G, ally.x, ally.y, '+' + amount + ' HP', '#8fe388', true);
  log(G, healer.name + ' mends ' + ally.name + ' for ' + amount + '.');
  sfx.heal();
  finishAction(G, healer);
}

export function waitUnit(G, unit) {
  log(G, unit.name + ' holds position. Its Echo watches.');
  finishAction(G, unit);
}

function strikeOnce(G, attacker, defender, scale, label) {
  const b = G.battle;
  const f = forecastAttack(b.map, attacker, attacker.x, attacker.y, defender);
  const r = resolveStrike(b.rng, f, defender, scale);
  if (!r.hit) {
    addFloater(G, defender.x, defender.y, 'MISS', '#cfd6ff');
    log(G, (label || attacker.name) + ' misses ' + defender.name + ' (' + f.hit + '% hit).');
    sfx.miss();
  } else {
    addFloater(G, defender.x, defender.y, (r.crit ? 'CRIT ' : '') + '-' + r.dmg, r.crit ? '#ffd24a' : '#ff8a7a', r.crit);
    log(G, (label || attacker.name) + ' hits ' + defender.name + ' for ' + r.dmg + (r.crit ? ' — critical!' : '.'));
    if (r.crit) { G.shake = 7; sfx.crit(); } else sfx.hit();
    if (!defender.alive) onUnitDeath(G, defender);
  }
  return r;
}

export function doAttack(G, attacker, defender, opts) {
  const b = G.battle;
  const f = forecastAttack(b.map, attacker, attacker.x, attacker.y, defender);
  strikeOnce(G, attacker, defender, opts.scale || 1, opts.label);
  if (defender.alive && f.counter && !opts.noCounter && attacker.alive) {
    queueStep(G, 0.45, () => { if (defender.alive && attacker.alive) strikeOnce(G, defender, attacker, 1, defender.name + ' counters'); checkEnd(G); });
  }
  if (f.doubles && defender.alive && !opts.noDouble) {
    queueStep(G, 0.9, () => { if (attacker.alive && defender.alive) strikeOnce(G, attacker, defender, opts.scale || 1, attacker.name + ' strikes again'); checkEnd(G); });
  }
  checkEnd(G);
}

function onUnitDeath(G, unit) {
  const b = G.battle;
  addFloater(G, unit.x, unit.y, 'FALLEN', '#ffffff', true);
  log(G, unit.name + ' has fallen.');
  sfx.death();
  if (unit.team === 'player') b.unitsLost++; else b.kills++;
  b.echoes = b.echoes.filter(e => e.unitId !== unit.id);
}

export function finishAction(G, unit) {
  const b = G.battle;
  const origin = b.origin && b.selected && b.selected.id === unit.id ? b.origin : { x: unit.x, y: unit.y };
  leaveEcho(b.echoes, unit, origin.x, origin.y);
  const echo = b.echoes[b.echoes.length - 1];
  if (echo) echo.bornRound = b.round;
  addFloater(G, origin.x, origin.y, 'ECHO', '#7fe7ff');
  unit.acted = true; unit.moved = false;
  clearSelection(G);
  if (b.banner && unit.x === b.banner.x && unit.y === b.banner.y) { endBattle(G, true, 'The banner is seized!'); return; }
  if (checkEnd(G)) return;
  if (livingTeam(b, 'player').every(u => u.acted)) {
    log(G, 'All units have acted — enemy phase.');
    queueStep(G, 0.7, () => endPlayerTurn(G));
  }
}

export function endPlayerTurn(G) {
  const b = G.battle;
  if (!b || b.phase !== 'player' || b.result) return;
  clearSelection(G);
  b.phase = 'enemy'; b.mode = 'idle';
  log(G, '— Enemy phase, round ' + b.round + ' —');
  sfx.turn();
  const foes = livingTeam(b, 'enemy').slice().sort((a, c) => c.spd - a.spd);
  for (const foe of foes) {
    queueStep(G, 0.62, () => enemyAct(G, foe));
  }
  queueStep(G, 0.7, () => beginPlayerPhase(G));
}

function enemyAct(G, foe) {
  const b = G.battle;
  if (!foe.alive || b.result) return;
  const plan = chooseEnemyAction(b.map, b.units, b.echoes, foe);
  if (!plan) return;
  foe.x = plan.dest.x; foe.y = plan.dest.y;
  const dispelled = dispelEchoAt(b.echoes, foe.x, foe.y);
  if (dispelled) {
    addFloater(G, foe.x, foe.y, 'ECHO DISPELLED', '#ffb3a7', true);
    log(G, foe.name + ' stomps out ' + dispelled.name + "'s Echo!");
    sfx.dispel();
  }
  if (plan.target && plan.target.alive && inWeaponRange(b.map, foe, foe.x, foe.y, plan.target)) {
    doAttack(G, foe, plan.target, {});
  }
  checkEnd(G);
}

function beginPlayerPhase(G) {
  const b = G.battle;
  if (b.result) return;
  b.round++;
  if (b.meta.objective === 'survive' && b.round > b.meta.surviveRounds) {
    endBattle(G, true, 'You survived ' + b.meta.surviveRounds + ' rounds!'); return;
  }
  for (const u of b.units) {
    u.acted = false; u.moved = false;
    if (u.alive) {
      const heal = terrainAt(b.map, u.x, u.y).heal;
      if (heal && u.hp < u.maxHp) {
        const amt = Math.min(heal, u.maxHp - u.hp);
        u.hp += amt;
        if (u.team === 'player') addFloater(G, u.x, u.y, '+' + amt + ' (terrain)', '#8fe388');
      }
    }
  }
  b.phase = 'echo';
  const echoes = b.echoes.slice();
  b.echoes = [];
  if (echoes.length) {
    log(G, '— Round ' + b.round + ': the Echoes strike! —');
    sfx.echo();
    for (const echo of echoes) queueStep(G, 0.55, () => resolveEcho(G, echo));
  } else {
    log(G, '— Round ' + b.round + ': your move —');
  }
  queueStep(G, 0.5, () => {
    if (b.result) return;
    b.phase = 'player';
    const first = livingTeam(b, 'player').find(u => !u.acted);
    if (first) G.cursor = { x: first.x, y: first.y };
    checkEnd(G);
  });
}

function resolveEcho(G, echo) {
  const b = G.battle;
  const owner = b.units.find(u => u.id === echo.unitId);
  if (!owner || !owner.alive) return;
  const targets = echoTargets(b.map, echo, b.units);
  if (!targets.length) {
    addFloater(G, echo.x, echo.y, 'echo fades', '#7fe7ff');
    return;
  }
  const target = targets[0];
  if (echo.healer) {
    const amt = Math.min(Math.ceil(echo.healPower / 2), target.maxHp - target.hp);
    target.hp += amt;
    addFloater(G, target.x, target.y, 'ECHO +' + amt + ' HP', '#7fe7ff', true);
    log(G, echo.name + "'s Echo mends " + target.name + ' for ' + amt + '.');
    sfx.heal();
    return;
  }
  // The ghost strikes from its own tile at half damage, with the owner's stats.
  const ghost = { ...owner, x: echo.x, y: echo.y, atk: echo.atk, skl: echo.skl, spd: echo.spd, name: echo.name + "'s Echo" };
  const f = forecastAttack(b.map, ghost, echo.x, echo.y, target);
  const r = resolveStrike(b.rng, f, target, 0.5);
  addFloater(G, echo.x, echo.y, 'ECHO STRIKE', '#7fe7ff', true);
  if (!r.hit) {
    addFloater(G, target.x, target.y, 'MISS', '#cfd6ff');
    log(G, ghost.name + ' misses ' + target.name + '.');
    sfx.miss();
  } else {
    addFloater(G, target.x, target.y, '-' + r.dmg, '#7fe7ff', true);
    log(G, ghost.name + ' repeats the attack: ' + r.dmg + ' damage to ' + target.name + '.');
    sfx.echo();
    if (!target.alive) onUnitDeath(G, target);
  }
  checkEnd(G);
}

export function checkEnd(G) {
  const b = G.battle;
  if (!b || b.result) return !!b?.result;
  const players = livingTeam(b, 'player'), enemies = livingTeam(b, 'enemy');
  if (!players.length) { endBattle(G, false, 'The march has fallen silent.'); return true; }
  if (b.meta.objective === 'boss' && !enemies.some(u => classOf(u).boss)) {
    endBattle(G, true, 'Warlord Vesskar is defeated!'); return true;
  }
  if (!enemies.length) { endBattle(G, true, 'The enemy force is routed!'); return true; }
  return false;
}

export function battleRating(battle) {
  const score = 100 - (battle.round - 1) * 6 - battle.unitsLost * 18;
  return score >= 85 ? 'S' : score >= 65 ? 'A' : score >= 45 ? 'B' : 'C';
}

export function endBattle(G, won, reason) {
  const b = G.battle;
  if (b.result) return;
  b.result = { won, reason, rating: won ? battleRating(b) : '—', rounds: b.round, lost: b.unitsLost, kills: b.kills };
  b.phase = 'over'; clearSelection(G);
  if (won) {
    G.cleared[b.meta.index] = true; saveProgress(G); sfx.victory();
  } else sfx.defeat();
}

export function cycleUnit(G, dir) {
  const b = G.battle;
  if (!b || b.phase !== 'player') return;
  const ready = livingTeam(b, 'player').filter(u => !u.acted);
  if (!ready.length) return;
  const cur = b.selected ? ready.findIndex(u => u.id === b.selected.id) : -1;
  const next = ready[(cur + (dir || 1) + ready.length) % ready.length];
  selectUnit(G, next);
}

export function updateBattle(G, dt) {
  const b = G.battle;
  if (!b) return;
  b.bannerPulse += dt;
  for (const u of b.units) {
    u.drawX += (u.x - u.drawX) * Math.min(1, dt * 7);
    u.drawY += (u.y - u.drawY) * Math.min(1, dt * 7);
    if (u.flash > 0) u.flash = Math.max(0, u.flash - dt * 3);
  }
  for (const e of b.echoes) e.pulse += dt;
  b.floaters = b.floaters.filter(f => (f.t += dt) < f.life);
  if (b.queue.length) {
    b.queue[0].delay -= dt;
    if (b.queue[0].delay <= 0) { const step = b.queue.shift(); step.fn(); }
  }
}
