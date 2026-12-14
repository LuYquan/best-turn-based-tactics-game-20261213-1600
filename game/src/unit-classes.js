// Twelve classes. Range is [min, max] in tiles; every class leaves an
// echo, but echo strength varies — that is the game's one big idea.
export const CLASSES = [
  { id: 'blade',   name: 'Blade',   hp: 24, atk: 9,  def: 4, move: 5, range: [1, 1], glyph: '⚔', echo: 1.0 },
  { id: 'lance',   name: 'Lance',   hp: 26, atk: 10, def: 5, move: 6, range: [1, 1], glyph: '♞', echo: 0.9 },
  { id: 'archer',  name: 'Archer',  hp: 18, atk: 8,  def: 2, move: 5, range: [2, 3], glyph: '➶', echo: 1.1 },
  { id: 'mage',    name: 'Mage',    hp: 16, atk: 12, def: 1, move: 4, range: [1, 2], glyph: '✦', echo: 1.2 },
  { id: 'cleric',  name: 'Cleric',  hp: 19, atk: 5,  def: 3, move: 5, range: [1, 2], glyph: '✚', echo: 0.7, heals: 8 },
  { id: 'shield',  name: 'Shield',  hp: 34, atk: 6,  def: 8, move: 4, range: [1, 1], glyph: '⛨', echo: 0.8 },
  { id: 'rogue',   name: 'Rogue',   hp: 20, atk: 11, def: 2, move: 7, range: [1, 1], glyph: '🗡', echo: 1.15 },
  { id: 'rider',   name: 'Rider',   hp: 25, atk: 9,  def: 4, move: 8, range: [1, 1], glyph: '🐎', echo: 0.95 },
  { id: 'spear',   name: 'Spear',   hp: 23, atk: 8,  def: 5, move: 5, range: [1, 2], glyph: '†', echo: 1.0 },
  { id: 'bard',    name: 'Bard',    hp: 18, atk: 6,  def: 2, move: 6, range: [1, 2], glyph: '♪', echo: 0.85, inspires: true },
  { id: 'warden',  name: 'Warden',  hp: 28, atk: 7,  def: 6, move: 4, range: [1, 1], glyph: '♟', echo: 0.9 },
  { id: 'oracle',  name: 'Oracle',  hp: 17, atk: 10, def: 2, move: 5, range: [2, 3], glyph: '◉', echo: 1.3 },
];
export const classById = (id) => CLASSES.find((c) => c.id === id) || CLASSES[0];

const GIVEN = ['Aldric', 'Bryn', 'Cato', 'Dessa', 'Emric', 'Fenna', 'Garrick', 'Hilde',
  'Ivo', 'Junia', 'Kaspar', 'Liora', 'Marek', 'Nessa', 'Orin', 'Petra',
  'Quill', 'Rhea', 'Soren', 'Tamsin', 'Ulric', 'Vera', 'Wystan', 'Yara'];

export function makeUnit(rng, side, classId, x, y, level) {
  const c = classById(classId);
  const growth = Math.max(0, level - 1);
  return {
    id: `${side}-${x}-${y}-${rng.int(1000, 9999)}`,
    side, classId, x, y,
    name: side === 'player' ? rng.pick(GIVEN) : `${c.name} ${rng.int(2, 99)}`,
    maxHp: c.hp + growth * 2,
    hp: c.hp + growth * 2,
    atk: c.atk + Math.floor(growth * 0.8),
    def: c.def + Math.floor(growth * 0.5),
    move: c.move,
    range: c.range,
    level,
    acted: false,
    lastAttack: null, // {x, y, power} — what the echo will repeat
  };
}
