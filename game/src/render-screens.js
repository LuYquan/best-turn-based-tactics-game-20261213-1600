// Title, campaign map and victory screens.
import { VIEW_W, VIEW_H, PAPER, BIOMES, TOTAL_MISSIONS, TOTAL_VARIANTS, DIFFICULTIES } from './config.js';
import { allMissions } from './campaign.js';

function backdrop(ctx, top, bottom) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
}

export function drawTitle(ctx, progress) {
  backdrop(ctx, '#241a10', '#4a3418');
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 72px Georgia, serif';
  ctx.fillText('ECHOES OF THE', VIEW_W / 2, 190);
  ctx.fillText('FALLEN MARCH', VIEW_W / 2, 272);
  ctx.fillStyle = PAPER;
  ctx.font = 'italic 28px Georgia, serif';
  ctx.fillText('Every soldier fights twice: their ghost repeats last round’s attack.', VIEW_W / 2, 336);
  ctx.font = '22px sans-serif';
  ctx.fillStyle = '#d8c9a3';
  ctx.fillText(`${TOTAL_VARIANTS} mission variants · 12 chapters · 12 classes · 9 terrains · 4 objectives`, VIEW_W / 2, 392);
  ctx.fillText(`Progress: ${progress.cleared}/${TOTAL_MISSIONS} missions cleared · Difficulty: ${DIFFICULTIES[progress.difficulty].name} (keys 1/2/3)`, VIEW_W / 2, 432);

  ctx.fillStyle = 'rgba(18,14,10,0.75)';
  ctx.strokeStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.roundRect(VIEW_W / 2 - 210, 486, 420, 72, 14);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('▶  BEGIN THE MARCH', VIEW_W / 2, 532);
  ctx.font = '18px sans-serif';
  ctx.fillStyle = '#d8c9a3';
  ctx.fillText('Click a soldier · blue move · red strike · mind the ECHO tiles', VIEW_W / 2, 612);
}

export function drawCampaign(ctx, progress) {
  backdrop(ctx, '#1c1712', '#33261a');
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 40px Georgia, serif';
  ctx.fillText('THE LONG MARCH — 96 MISSIONS', 48, 64);
  ctx.font = '19px sans-serif';
  ctx.fillStyle = '#d8c9a3';
  ctx.fillText(`12 chapters × 8 missions × 3 difficulties = ${TOTAL_VARIANTS} variants · cleared ${progress.cleared}/96`, 48, 98);

  const missions = allMissions();
  const colW = (VIEW_W - 96) / 4;
  const rowH = 196;
  for (let chapter = 0; chapter < 12; chapter++) {
    const cx = 48 + (chapter % 4) * colW;
    const cy = 128 + Math.floor(chapter / 4) * rowH;
    const biome = BIOMES[chapter];
    ctx.fillStyle = 'rgba(18,14,10,0.7)';
    ctx.strokeStyle = biome.accent;
    ctx.beginPath();
    ctx.roundRect(cx + 6, cy, colW - 12, rowH - 18, 12);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = biome.accent;
    ctx.font = 'bold 19px sans-serif';
    ctx.fillText(`Ch.${chapter + 1} ${biome.name}`, cx + 20, cy + 32);
    for (let slot = 0; slot < 8; slot++) {
      const m = missions[chapter * 8 + slot];
      const dx = cx + 34 + (slot % 4) * 62;
      const dy = cy + 78 + Math.floor(slot / 4) * 62;
      const cleared = m.index < progress.cleared;
      const current = m.index === progress.cleared;
      ctx.fillStyle = cleared ? '#7dd87d' : current ? '#ffe9a8' : '#5a5148';
      ctx.beginPath();
      ctx.arc(dx, dy, current ? 17 : 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#14100c';
      ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(m.boss ? '♜' : `${slot + 1}`, dx, dy + 5);
      ctx.textAlign = 'left';
    }
    ctx.fillStyle = '#d8c9a3';
    ctx.font = '14px sans-serif';
    ctx.fillText(missions[chapter * 8].objective + ' → ' + missions[chapter * 8 + 7].objective, cx + 20, cy + rowH - 34);
  }
}

export function drawVictory(ctx, state, progress) {
  backdrop(ctx, '#2a1f0e', '#57401c');
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 84px Georgia, serif';
  ctx.fillText(state.result === 'victory' ? 'VICTORY' : 'THE MARCH ENDS', VIEW_W / 2, 240);
  ctx.fillStyle = PAPER;
  ctx.font = '27px Georgia, serif';
  ctx.fillText(
    state.result === 'victory'
      ? `${state.meta.name} is yours. The echoes fall silent — for now.`
      : `${state.meta.name} claims another banner.`,
    VIEW_W / 2, 310);
  ctx.font = '22px sans-serif';
  ctx.fillStyle = '#d8c9a3';
  ctx.fillText(`Rounds: ${state.round} · Survivors: ${state.units.filter((u) => u.side === 'player' && u.hp > 0).length}`, VIEW_W / 2, 368);
  ctx.fillText(`Campaign: ${progress.cleared}/96 missions · ${TOTAL_VARIANTS} variants in all`, VIEW_W / 2, 408);
  ctx.fillStyle = 'rgba(18,14,10,0.75)';
  ctx.strokeStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.roundRect(VIEW_W / 2 - 230, 470, 460, 72, 14);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText(state.result === 'victory' ? '▶  NEXT MISSION' : '↻  MARCH AGAIN', VIEW_W / 2, 516);
}
