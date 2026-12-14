// Title, campaign map and victory screens v5: every screen carries
// soldiers, scale claims and a filled frame — no empty colour fields.
import { VIEW_W, VIEW_H, PAPER, BIOMES, TOTAL_MISSIONS, TOTAL_VARIANTS, DIFFICULTIES } from './config.js';
import { allMissions } from './campaign.js';
import { drawSprite } from './render-units.js';

function backdrop(ctx, top, bottom) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Distant ridge + marching silhouettes along the bottom.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.moveTo(0, VIEW_H - 150);
  for (let x = 0; x <= VIEW_W; x += 80) {
    ctx.lineTo(x + 40, VIEW_H - 150 - 46 - ((x * 37) % 53));
    ctx.lineTo(x + 80, VIEW_H - 150);
  }
  ctx.lineTo(VIEW_W, VIEW_H);
  ctx.lineTo(0, VIEW_H);
  ctx.closePath();
  ctx.fill();
}

const PARADE = ['blade', 'spear', 'archer', 'mage', 'cleric', 'rider', 'shield', 'rogue', 'bard', 'warden'];

function parade(ctx, y, scale) {
  PARADE.forEach((classId, i) => {
    const unit = {
      id: i + 3, classId, side: i % 3 === 2 ? 'enemy' : 'player',
      x: i, y: 0, hp: 30, maxHp: 30, boss: i === 5,
    };
    drawSprite(ctx, unit, 190 + i * 100, y, scale);
    if (i % 2 === 0) {
      drawSprite(ctx, unit, 190 + i * 100 + 34, y + 4, scale * 0.92, true);
    }
  });
}

export function drawTitle(ctx, progress) {
  backdrop(ctx, '#1a2233', '#3d2c14');
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 74px Georgia, serif';
  ctx.fillText('ECHOES OF THE', VIEW_W / 2, 128);
  ctx.fillText('FALLEN MARCH', VIEW_W / 2, 208);
  ctx.fillStyle = PAPER;
  ctx.font = 'italic 29px Georgia, serif';
  ctx.fillText('Every soldier fights twice: their ghost repeats last round’s attack.', VIEW_W / 2, 272);
  ctx.font = 'bold 22px sans-serif';
  ctx.fillStyle = '#8fd8ff';
  ctx.fillText(
    `${TOTAL_VARIANTS} mission variants · 12 chapters · 12 classes · 9 terrains · 4 objectives`,
    VIEW_W / 2, 322);
  ctx.font = '20px sans-serif';
  ctx.fillStyle = '#d8c9a3';
  ctx.fillText(
    `Progress: ${progress.cleared}/${TOTAL_MISSIONS} missions cleared · ` +
    `Difficulty: ${DIFFICULTIES[progress.difficulty].name} (keys 1/2/3) · C for campaign map`,
    VIEW_W / 2, 358);

  ctx.fillStyle = 'rgba(16,13,18,0.88)';
  ctx.strokeStyle = '#ffe9a8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(VIEW_W / 2 - 220, 396, 440, 74, 14);
  ctx.fill();
  ctx.stroke();
  ctx.lineWidth = 1;
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 31px sans-serif';
  ctx.fillText('▶  BEGIN THE MARCH', VIEW_W / 2, 434);
  ctx.font = '18px sans-serif';
  ctx.fillStyle = '#d8c9a3';
  ctx.fillText('Click a soldier · blue = move · red = strike · violet ECHO = ghost lands here', VIEW_W / 2, 506);

  parade(ctx, 700, 1.55);
  ctx.fillStyle = 'rgba(232,220,188,0.85)';
  ctx.font = 'italic 17px Georgia, serif';
  ctx.fillText('the living march in front — their echoes march beside them', VIEW_W / 2, 748);
}

export function drawCampaign(ctx, progress) {
  backdrop(ctx, '#141a26', '#2c2114');
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 42px Georgia, serif';
  ctx.fillText('THE LONG MARCH — 96 MISSIONS', 48, 52);
  ctx.font = 'bold 20px sans-serif';
  ctx.fillStyle = '#8fd8ff';
  ctx.fillText(
    `12 chapters × 8 missions × 3 difficulties = ${TOTAL_VARIANTS} variants · cleared ${progress.cleared}/96`,
    48, 92);

  const missions = allMissions();
  const colW = (VIEW_W - 96) / 4;
  const rowH = 204;
  for (let chapter = 0; chapter < 12; chapter++) {
    const cx = 48 + (chapter % 4) * colW;
    const cy = 118 + Math.floor(chapter / 4) * rowH;
    const biome = BIOMES[chapter];
    ctx.fillStyle = 'rgba(16,13,18,0.85)';
    ctx.strokeStyle = biome.accent;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(cx + 6, cy, colW - 12, rowH - 16, 12);
    ctx.fill();
    ctx.stroke();
    ctx.lineWidth = 1;
    // Biome ground strip inside the card header.
    ctx.fillStyle = biome.ground;
    ctx.fillRect(cx + 18, cy + 44, colW - 36, 10);
    ctx.fillStyle = biome.alt;
    for (let i = 0; i < 7; i++) ctx.fillRect(cx + 18 + i * 38, cy + 44, 19, 10);
    ctx.fillStyle = biome.accent;
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(`Ch.${chapter + 1} ${biome.name}`, cx + 20, cy + 26);
    for (let slot = 0; slot < 8; slot++) {
      const m = missions[chapter * 8 + slot];
      const dx = cx + 42 + (slot % 4) * 66;
      const dy = cy + 92 + Math.floor(slot / 4) * 56;
      const cleared = m.index < progress.cleared;
      const current = m.index === progress.cleared;
      if (current) {
        ctx.strokeStyle = '#ffd94d';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(dx, dy, 21, 0, Math.PI * 2);
        ctx.stroke();
        ctx.lineWidth = 1;
      }
      ctx.fillStyle = cleared ? '#7dd87d' : current ? '#ffe9a8' : '#5a5148';
      ctx.beginPath();
      ctx.arc(dx, dy, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#14100c';
      ctx.font = 'bold 15px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(m.boss ? '♜' : `${slot + 1}`, dx, dy + 1);
      ctx.textAlign = 'left';
    }
    ctx.fillStyle = '#d8c9a3';
    ctx.font = '15px sans-serif';
    ctx.fillText(
      `${missions[chapter * 8].objective} → ${missions[chapter * 8 + 7].objective}` +
      (chapter * 8 + 7 < progress.cleared ? '   ✓ chapter cleared' : ''),
      cx + 20, cy + rowH - 34);
  }
}

export function drawVictory(ctx, state, progress) {
  const won = state.result === 'victory';
  backdrop(ctx, won ? '#1d2a1a' : '#2a1414', won ? '#4a3a14' : '#33150e');
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Panel over the ridge, like a dispatch nailed to the war table.
  ctx.fillStyle = 'rgba(16,13,18,0.9)';
  ctx.strokeStyle = '#ffe9a8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(VIEW_W / 2 - 380, 84, 760, 470, 18);
  ctx.fill();
  ctx.stroke();
  ctx.lineWidth = 1;

  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 86px Georgia, serif';
  ctx.fillText(won ? 'VICTORY' : 'THE MARCH ENDS', VIEW_W / 2, 168);
  ctx.fillStyle = PAPER;
  ctx.font = '27px Georgia, serif';
  ctx.fillText(
    won
      ? `${state.meta.name} is yours. The echoes fall silent — for now.`
      : `${state.meta.name} claims another banner. The ghosts keep marching.`,
    VIEW_W / 2, 232);

  const survivors = state.units.filter((u) => u.side === 'player' && u.hp > 0);
  const fallen = state.units.filter((u) => u.side === 'player' && u.hp <= 0).length;
  const rating = !won ? '—' : fallen === 0 && state.round <= 7 ? 'S'
    : fallen <= 1 ? 'A' : fallen <= 3 ? 'B' : 'C';
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.arc(VIEW_W / 2, 322, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#14100c';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.fillText(rating, VIEW_W / 2, 324);
  ctx.fillStyle = '#d8c9a3';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('RATING', VIEW_W / 2, 384);

  ctx.fillStyle = PAPER;
  ctx.font = 'bold 23px sans-serif';
  ctx.fillText(
    `Rounds: ${state.round}    Survivors: ${survivors.length}    Fallen: ${fallen}`,
    VIEW_W / 2, 428);
  ctx.font = '20px sans-serif';
  ctx.fillStyle = '#8fd8ff';
  ctx.fillText(
    `Campaign: ${progress.cleared}/96 missions · ${TOTAL_VARIANTS} variants in all`,
    VIEW_W / 2, 464);

  ctx.fillStyle = 'rgba(64,170,255,0.16)';
  ctx.strokeStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.roundRect(VIEW_W / 2 - 230, 572, 460, 74, 14);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 29px sans-serif';
  ctx.fillText(won ? '▶  NEXT MISSION' : '↻  MARCH AGAIN', VIEW_W / 2, 610);

  // Survivors (and their ghosts) march across the bottom.
  const row = survivors.length ? survivors : state.units.filter((u) => u.side === 'player');
  row.slice(0, 9).forEach((u, i) => {
    const x = VIEW_W / 2 + (i - (Math.min(row.length, 9) - 1) / 2) * 104;
    drawSprite(ctx, u, x, 742, 1.5);
    drawSprite(ctx, u, x + 36, 746, 1.35, true);
  });
}
