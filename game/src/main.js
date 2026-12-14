// main.js — entry point: canvas setup, screen routing, the render loop, action dispatch.
import { VIEW_W, VIEW_H, clamp } from './config.js';
import {
  newGameState, startMission, confirmTile, cancelSelection, confirmPreview,
  waitUnit, endPlayerTurn, cycleUnit, updateBattle,
} from './state.js';
import { drawBoard } from './render-board.js';
import { drawTopBar, drawSidePanel, drawBottomBar } from './render-hud.js';
import { drawBackdrop, drawTitleScreen, drawCampaignScreen, drawHelpOverlay, drawResultOverlay, unlockedUpTo } from './render-screens.js';
import { attachInput } from './input.js';
import { stageShot } from './showcase.js';
import { toggleMute, sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const G = newGameState();
G.buttons = [];
G.frozen = false;
window.__echoesGame = G; // exposed for automated playtesting

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
  canvas.style.width = Math.floor(VIEW_W * scale) + 'px';
  canvas.style.height = Math.floor(VIEW_H * scale) + 'px';
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

const params = new URLSearchParams(window.location.search);
const shot = parseInt(params.get('shot') || '0', 10);
if (shot >= 1 && shot <= 4) stageShot(G, shot);

function handleButton(id) {
  if (id === 'help') { G.help = true; sfx.select(); return; }
  if (id === 'close-help') { G.help = false; return; }
  if (id === 'mute') { toggleMute(); return; }
  if (id === 'to-campaign') { G.screen = 'campaign'; G.help = false; sfx.select(); return; }
  if (id === 'to-title') { G.screen = 'title'; return; }
  if (id === 'quick-battle') { startMission(G, unlockedUpTo(G)); return; }
  if (id.startsWith('mission-')) { startMission(G, parseInt(id.slice(8), 10)); return; }
  if (!G.battle) return;
  if (id === 'next-mission') startMission(G, Math.min(47, G.battle.meta.index + 1));
  else if (id === 'retry') startMission(G, G.battle.meta.index);
  else if (id === 'end-turn') endPlayerTurn(G);
  else if (id === 'wait' && G.battle.selected) waitUnit(G, G.battle.selected);
  else if (id === 'confirm-attack') confirmPreview(G);
  else if (id === 'cancel') cancelSelection(G);
}

function handleKey(key) {
  const k = key.toLowerCase();
  if (k === 'h') { G.help = !G.help; return; }
  if (k === 'm') { toggleMute(); return; }
  if (['1','2','3'].includes(k)) { localStorage.setItem('echoes-difficulty', String(Number(k) - 1)); return; } // difficulty for next mission
  if (G.help) { if (key === 'Escape' || key === 'Enter') G.help = false; return; }
  if (G.screen === 'title') {
    if (key === 'Enter' || key === ' ') G.screen = 'campaign';
    return;
  }
  if (G.screen === 'campaign') {
    if (key === 'Escape') G.screen = 'title';
    if (key === 'Enter') startMission(G, unlockedUpTo(G));
    return;
  }
  if (G.screen !== 'battle' || !G.battle) return;
  const b = G.battle;
  if (b.result) {
    if (key === 'Enter') handleButton(b.result.won && b.meta.index < 95 ? 'next-mission' : 'retry');
    if (key === 'Escape') G.screen = 'campaign';
    return;
  }
  const moves = { arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1], arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0] };
  if (moves[k]) {
    G.mouse.x = -1; G.mouse.y = -1;
    G.cursor.x = clamp(G.cursor.x + moves[k][0], 0, 15);
    G.cursor.y = clamp(G.cursor.y + moves[k][1], 0, 10);
  } else if (key === 'Enter' || key === ' ') confirmTile(G, G.cursor.x, G.cursor.y);
  else if (key === 'Escape') cancelSelection(G);
  else if (key === 'Tab') cycleUnit(G, 1);
  else if (k === 'e') endPlayerTurn(G);
}

attachInput(canvas, G, {
  button: handleButton,
  tile: (x, y) => { if (G.screen === 'battle' && !G.help) confirmTile(G, x, y); },
  key: handleKey,
});

function draw() {
  G.buttons = [];
  if (G.screen === 'title') drawTitleScreen(ctx, G);
  else if (G.screen === 'campaign') drawCampaignScreen(ctx, G);
  else if (G.screen === 'battle' && G.battle) {
    drawBackdrop(ctx, G, G.battle.meta.chapter);
    drawBoard(ctx, G);
    drawTopBar(ctx, G);
    drawSidePanel(ctx, G);
    drawBottomBar(ctx, G);
    if (G.battle.result) drawResultOverlay(ctx, G);
  }
  if (G.help) drawHelpOverlay(ctx, G);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  G.time += dt;
  if (G.shake > 0) G.shake = Math.max(0, G.shake - dt * 26);
  if (!G.frozen && G.screen === 'battle') updateBattle(G, dt);
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
