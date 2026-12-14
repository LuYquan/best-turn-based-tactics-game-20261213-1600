// Nine terrains. Cost slows movement, cover blunts incoming damage,
// height adds accuracy, water and walls block some classes entirely.
export const TERRAINS = {
  plain:  { name: 'Plain',  cost: 1, cover: 0, glyph: '',  tone: 0 },
  road:   { name: 'Road',   cost: 1, cover: 0, glyph: '=', tone: 1 },
  forest: { name: 'Forest', cost: 2, cover: 2, glyph: '♣', tone: -1 },
  hill:   { name: 'Hill',   cost: 2, cover: 1, glyph: '▲', tone: 1, height: 1 },
  fort:   { name: 'Fort',   cost: 1, cover: 3, glyph: '♜', tone: 0, heals: 2 },
  water:  { name: 'Water',  cost: 3, cover: 0, glyph: '≈', tone: -2, wet: true },
  marsh:  { name: 'Marsh',  cost: 3, cover: 1, glyph: '≋', tone: -1 },
  ruin:   { name: 'Ruin',   cost: 2, cover: 2, glyph: '⌂', tone: 0 },
  wall:   { name: 'Wall',   cost: 99, cover: 0, glyph: '█', tone: -2, blocked: true },
};
export const TERRAIN_KEYS = Object.keys(TERRAINS);

export function terrainAt(board, x, y) {
  return TERRAINS[board[y][x]] || TERRAINS.plain;
}

// Scatter terrain with a biome flavour: each chapter leans on two types.
const FLAVOUR = [
  ['forest', 'ruin'], ['water', 'marsh'], ['hill', 'plain'], ['forest', 'marsh'],
  ['wall', 'ruin'], ['hill', 'road'], ['water', 'hill'], ['ruin', 'wall'],
  ['forest', 'fort'], ['marsh', 'water'], ['road', 'hill'], ['fort', 'ruin'],
];

export function generateBoard(rng, chapter, cols, rows) {
  const [a, b] = FLAVOUR[chapter % FLAVOUR.length];
  const board = [];
  for (let y = 0; y < rows; y++) {
    const row = [];
    for (let x = 0; x < cols; x++) {
      const r = rng.next();
      if (r < 0.52) row.push('plain');
      else if (r < 0.66) row.push(a);
      else if (r < 0.78) row.push(b);
      else if (r < 0.86) row.push('road');
      else if (r < 0.93) row.push('forest');
      else row.push('hill');
    }
    board.push(row);
  }
  // Deployment lanes stay walkable so both armies can always form up.
  for (let y = 0; y < rows; y++) {
    board[y][0] = 'plain'; board[y][1] = 'plain';
    board[y][cols - 1] = 'plain'; board[y][cols - 2] = 'plain';
  }
  // One fort near the middle: a prize worth marching for.
  board[Math.floor(rows / 2)][Math.floor(cols / 2)] = 'fort';
  return board;
}
