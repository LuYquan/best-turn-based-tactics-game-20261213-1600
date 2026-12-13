// terrain.js — the nine terrain types and their real tactical effects.
// moveCost: cost to enter (99 = impassable on foot). avoid: hit% penalty for attackers.
// def: flat damage reduction. heal: HP restored at phase start. rangeBonus: +attack range.
export const TERRAIN = {
  plain:    { name: 'Plain',    moveCost: 1,  avoid: 0,  def: 0, heal: 0, rangeBonus: 0, accBonus: 0,
              blurb: 'Open ground. No bonus.' },
  forest:   { name: 'Forest',   moveCost: 2,  avoid: 20, def: 1, heal: 0, rangeBonus: 0, accBonus: 0,
              blurb: '+20 avoid, +1 DEF. Costs 2 move.' },
  hill:     { name: 'Hill',     moveCost: 2,  avoid: 10, def: 1, heal: 0, rangeBonus: 1, accBonus: 10,
              blurb: '+1 range, +10 hit, +10 avoid, +1 DEF.' },
  mountain: { name: 'Mountain', moveCost: 3,  avoid: 25, def: 2, heal: 0, rangeBonus: 1, accBonus: 10,
              blurb: '+25 avoid, +2 DEF, +1 range. Costs 3.' },
  water:    { name: 'River',    moveCost: 99, avoid: 0,  def: 0, heal: 0, rangeBonus: 0, accBonus: 0,
              blurb: 'Impassable except for flyers.' },
  bridge:   { name: 'Bridge',   moveCost: 1,  avoid: -10, def: 0, heal: 0, rangeBonus: 0, accBonus: 0,
              blurb: 'Crosses water. Exposed: -10 avoid.' },
  fort:     { name: 'Fort',     moveCost: 1,  avoid: 15, def: 2, heal: 4, rangeBonus: 0, accBonus: 0,
              blurb: '+15 avoid, +2 DEF, heals 4 HP/round.' },
  village:  { name: 'Village',  moveCost: 1,  avoid: 10, def: 1, heal: 3, rangeBonus: 0, accBonus: 0,
              blurb: '+10 avoid, +1 DEF, heals 3 HP/round.' },
  marsh:    { name: 'Marsh',    moveCost: 3,  avoid: 5,  def: 0, heal: 0, rangeBonus: 0, accBonus: -10,
              blurb: 'Costs 3 move, -10 hit from here.' },
};
export const TERRAIN_KEYS = Object.keys(TERRAIN);

export function terrainAt(map, x, y) { return TERRAIN[map[y][x]]; }
export function moveCostFor(map, x, y, unitClass) {
  const key = map[y][x];
  if (unitClass.flyer) return 1;
  if (unitClass.mounted && (key === 'forest' || key === 'mountain')) return TERRAIN[key].moveCost + 1;
  return TERRAIN[key].moveCost;
}
export function isPassable(map, x, y, unitClass) { return moveCostFor(map, x, y, unitClass) < 99; }
