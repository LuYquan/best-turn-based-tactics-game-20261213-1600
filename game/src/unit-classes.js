// unit-classes.js — twelve unit classes, each with its own stats, weapon and silhouette.
export const CLASSES = {
  blade:   { name: 'Blade',    weapon: 'Marching Sword', hp: 26, atk: 11, def: 6, spd: 8,  skl: 9,  move: 5, rangeMin: 1, rangeMax: 1, acc: 90, crit: 10, glyph: 'sword' },
  spear:   { name: 'Spear',    weapon: 'Long Pike',      hp: 28, atk: 10, def: 8, spd: 6,  skl: 8,  move: 5, rangeMin: 1, rangeMax: 1, acc: 88, crit: 5,  glyph: 'spear', guard: true },
  archer:  { name: 'Archer',   weapon: 'Yew Longbow',    hp: 20, atk: 10, def: 4, spd: 9,  skl: 11, move: 5, rangeMin: 2, rangeMax: 2, acc: 92, crit: 12, glyph: 'bow' },
  mage:    { name: 'Mage',     weapon: 'Ember Tome',     hp: 19, atk: 13, def: 3, spd: 7,  skl: 10, move: 5, rangeMin: 1, rangeMax: 2, acc: 86, crit: 8,  glyph: 'tome', magic: true },
  cleric:  { name: 'Cleric',   weapon: 'Dawn Staff',     hp: 21, atk: 7,  def: 4, spd: 8,  skl: 9,  move: 5, rangeMin: 1, rangeMax: 2, acc: 84, crit: 0,  glyph: 'staff', healer: true, healPower: 12 },
  rider:   { name: 'Rider',    weapon: 'Cavalry Lance',  hp: 27, atk: 11, def: 6, spd: 11, skl: 8,  move: 7, rangeMin: 1, rangeMax: 1, acc: 87, crit: 8,  glyph: 'horse', mounted: true },
  rogue:   { name: 'Rogue',    weapon: 'Twin Daggers',   hp: 22, atk: 9,  def: 4, spd: 13, skl: 12, move: 6, rangeMin: 1, rangeMax: 1, acc: 94, crit: 25, glyph: 'hood', swift: true },
  golem:   { name: 'Golem',    weapon: 'Stone Fist',     hp: 38, atk: 13, def: 11, spd: 3, skl: 6,  move: 4, rangeMin: 1, rangeMax: 1, acc: 80, crit: 5,  glyph: 'golem' },
  brute:   { name: 'Brute',    weapon: 'Crude Axe',      hp: 30, atk: 12, def: 5, spd: 5,  skl: 6,  move: 5, rangeMin: 1, rangeMax: 1, acc: 82, crit: 8,  glyph: 'axe' },
  hexer:   { name: 'Hexer',    weapon: 'Grave Hex',      hp: 20, atk: 12, def: 3, spd: 7,  skl: 9,  move: 5, rangeMin: 1, rangeMax: 2, acc: 85, crit: 10, glyph: 'hex', magic: true },
  wraith:  { name: 'Wraith',   weapon: 'Soul Chill',     hp: 21, atk: 11, def: 4, spd: 10, skl: 10, move: 6, rangeMin: 1, rangeMax: 2, acc: 88, crit: 15, glyph: 'wraith', flyer: true, magic: true },
  warlord: { name: 'Warlord',  weapon: 'Crownbreaker',   hp: 42, atk: 15, def: 9, spd: 8,  skl: 11, move: 5, rangeMin: 1, rangeMax: 1, acc: 90, crit: 15, glyph: 'crown', boss: true },
};
export const CLASS_KEYS = Object.keys(CLASSES);

export const PLAYER_NAMES = {
  blade: 'Ser Brann', spear: 'Mira Pike', archer: 'Tova Reed', mage: 'Ilya Ember',
  cleric: 'Sister Wren', rider: 'Cass Vale', rogue: 'Pip Shadow', golem: 'Old Granite',
};
export const ENEMY_NAMES = ['Ash Raider', 'Fen Marauder', 'Grave Sworn', 'Thorn Cultist', 'Dusk Reaver', 'Iron Jackal'];

let nextUnitId = 1;
export function makeUnit(classKey, team, x, y, level, nameOverride) {
  const c = CLASSES[classKey];
  const lv = level || 1;
  const maxHp = c.hp + (lv - 1) * 2;
  return {
    id: nextUnitId++, classKey, team, x, y, level: lv,
    name: nameOverride || (team === 'player' ? PLAYER_NAMES[classKey] : c.name),
    hp: maxHp, maxHp,
    atk: c.atk + Math.floor((lv - 1) * 0.8),
    def: c.def + Math.floor((lv - 1) * 0.5),
    spd: c.spd, skl: c.skl,
    acted: false, moved: false, alive: true,
    flash: 0, shakeX: 0, drawX: x, drawY: y,
  };
}
export function classOf(unit) { return CLASSES[unit.classKey]; }
