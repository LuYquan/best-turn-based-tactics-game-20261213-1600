// Main loop and turn flow: select, move, strike, end turn, echoes resolve,
// enemy phase, echoes resolve, next round. The ghost rule drives it all.
import { VIEW_W, VIEW_H, TOTAL_MISSIONS } from './config.js';
import { loadProgress, saveProgress, newMission, alive, checkResult } from './state.js';
import { reachableTiles, attackTiles, targetsFrom, key } from './pathfinding.js';
import { forecast, strike, healAlly } from './combat.js';
import { resolveEchoes, echoThreatTiles } from './echoes.js';
import { runEnemyPhase } from './enemy-ai.js';
import { drawBoard } from './render-board.js';
import { drawUnits } from './render-units.js';
import { drawHud } from './render-hud.js';
import { drawTitle, drawCampaign, drawVictory } from './render-screens.js';
import { stageShot } from './showcase.js';
import { bindInput } from './input.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
canvas.width = VIEW_W;
canvas.height = VIEW_H;
const ctx = canvas.getContext('2d');

let progress = loadProgress();
let screen = 'title';
let state = null;
let view = { selected: null, move: null, attack: null, hover: null, forecast: null, echoThreats: new Set() };

const shot = new URLSearchParams(location.search).get('shot');
if (shot) {
  const staged = stageShot(shot, progress);
  screen = staged.screen;
  state = staged.state || null;
  if (staged.progress) progress = staged.progress;
  if (staged.view) view = { ...view, ...staged.view };
}

function refreshView() {
  view.echoThreats = state ? echoThreatTiles(state, 'enemy') : new Set();
  if (view.selected && view.selected.hp > 0 && !view.selected.acted) {
    view.move = reachableTiles(state, view.selected);
    view.attack = attackTiles(state, view.selected, view.move);
  } else {
    view.move = null;
    view.attack = null;
  }
  view.forecast = null;
  if (view.selected && view.hover) {
    const foe = state.units.find((u) => u.hp > 0 && u.side === 'enemy' &&
      u.x === view.hover.x && u.y === view.hover.y);
    if (foe && targetsFrom(state, view.selected, view.selected.x, view.selected.y).includes(foe)) {
      view.forecast = forecast(state, view.selected, foe);
    }
  }
}

function startMission(index) {
  state = newMission(Math.min(index, TOTAL_MISSIONS - 1), progress.difficulty);
  screen = 'battle';
  view.selected = null;
  refreshView();
}

function finishIfDone() {
  const result = checkResult(state);
  if (!result) return false;
  state.result = result;
  screen = 'victory';
  if (result === 'victory') {
    progress.cleared = Math.max(progress.cleared, state.meta.index + 1);
    saveProgress(progress);
    sfx.victory();
  } else sfx.defeat();
  return true;
}

function endPlayerTurn() {
  if (screen !== 'battle' || state.phase !== 'player') return;
  view.selected = null;
  state.phase = 'enemy';
  // Enemy ghosts repeat first, then the enemy marches.
  const events = resolveEchoes(state, 'enemy', state.log);
  if (events.some((e) => e.hit)) sfx.echo();
  if (finishIfDone()) return;
  runEnemyPhase(state);
  if (finishIfDone()) return;
  // Player ghosts repeat as the new round opens.
  state.round += 1;
  const mine = resolveEchoes(state, 'player', state.log);
  if (mine.some((e) => e.hit)) sfx.echo();
  for (const u of alive(state, 'player')) {
    u.acted = false;
    if (state.board[u.y][u.x] === 'fort') u.hp = Math.min(u.maxHp, u.hp + 2);
  }
  state.phase = 'player';
  state.log.push(`Round ${state.round} — your move. Ghosts have spoken.`);
  finishIfDone();
  refreshView();
}

function clickBattle(tile) {
  if (!tile || state.phase !== 'player') return;
  const clicked = state.units.find((u) => u.hp > 0 && u.x === tile.x && u.y === tile.y);
  const sel = view.selected;

  if (sel && !sel.acted) {
    // Strike a foe in range from the current tile.
    if (clicked && clicked.side === 'enemy' &&
        targetsFrom(state, sel, sel.x, sel.y).includes(clicked)) {
      strike(state, sel, clicked, state.log);
      sfx.hit();
      sel.acted = true;
      view.selected = null;
      finishIfDone();
      refreshView();
      return;
    }
    // Cleric mends an adjacent ally instead of leaving an echo.
    if (clicked && clicked.side === 'player' && clicked !== sel &&
        sel.classId === 'cleric' &&
        Math.abs(clicked.x - sel.x) + Math.abs(clicked.y - sel.y) <= 2) {
      healAlly(state, sel, clicked, state.log);
      sfx.heal();
      sel.acted = true;
      view.selected = null;
      refreshView();
      return;
    }
    // Move, staying ready to strike afterwards.
    if (view.move && view.move.has(key(tile.x, tile.y)) && !clicked) {
      sel.x = tile.x; sel.y = tile.y;
      sfx.move();
      refreshView();
      return;
    }
  }
  if (clicked && clicked.side === 'player' && !clicked.acted) {
    view.selected = clicked;
    sfx.select();
  } else if (clicked) {
    view.selected = clicked;
  } else {
    view.selected = null;
  }
  refreshView();
}

bindInput(canvas, {
  hover(tile) {
    view.hover = tile;
    if (screen === 'battle' && state) refreshView();
  },
  click(tile, event) {
    if (screen === 'title') { startMission(progress.cleared); return; }
    if (screen === 'campaign') { startMission(progress.cleared); return; }
    if (screen === 'victory') {
      startMission(state.result === 'victory' ? state.meta.index + 1 : state.meta.index);
      return;
    }
    // End-turn button zone, bottom right of the board.
    const rect = canvas.getBoundingClientRect();
    const px = (event.clientX - rect.left) * (VIEW_W / rect.width);
    const py = (event.clientY - rect.top) * (VIEW_H / rect.height);
    if (px > VIEW_W - 372 && py > VIEW_H - 190 && py < VIEW_H - 110) {
      endPlayerTurn();
      return;
    }
    clickBattle(tile);
  },
  key(k) {
    if (k === '1' || k === '2' || k === '3') {
      progress.difficulty = Number(k) - 1;
      saveProgress(progress);
      if (screen === 'battle') startMission(state.meta.index);
    }
    if (k === 'e' || k === 'enter') endPlayerTurn();
    if (k === 'c') screen = screen === 'campaign' ? 'title' : 'campaign';
    if (k === 'escape') { view.selected = null; refreshView(); }
  },
});

function frame() {
  if (screen === 'title') drawTitle(ctx, progress);
  else if (screen === 'campaign') drawCampaign(ctx, progress);
  else if (screen === 'victory') drawVictory(ctx, state, progress);
  else {
    drawBoard(ctx, state, view);
    drawUnits(ctx, state, view);
    drawHud(ctx, state, view);
    // End turn button.
    ctx.fillStyle = 'rgba(18,14,10,0.85)';
    ctx.strokeStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.roundRect(VIEW_W - 372, VIEW_H - 190, 336, 72, 12);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('END TURN  (E)', VIEW_W - 204, VIEW_H - 146);
  }
  requestAnimationFrame(frame);
}
refreshView();
frame();
