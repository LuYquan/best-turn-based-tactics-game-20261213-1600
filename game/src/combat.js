// combat.js — damage forecast, hit/crit resolution and counterattacks.
import { clamp, manhattan } from './config.js';
import { terrainAt } from './terrain.js';
import { classOf } from './unit-classes.js';

export function effectiveRangeMax(map, unit, x, y) {
  return classOf(unit).rangeMax + terrainAt(map, x, y).rangeBonus;
}
export function inWeaponRange(map, attacker, ax, ay, target) {
  const cls = classOf(attacker);
  const d = manhattan(ax, ay, target.x, target.y);
  return d >= cls.rangeMin && d <= effectiveRangeMax(map, attacker, ax, ay);
}

// The numbers the damage-preview panel shows before the player commits.
export function forecastAttack(map, attacker, ax, ay, defender) {
  const aCls = classOf(attacker), dCls = classOf(defender);
  const aTerr = terrainAt(map, ax, ay), dTerr = terrainAt(map, defender.x, defender.y);
  let dmg = attacker.atk + 3 - (aCls.magic ? Math.floor(defender.def / 2) : defender.def) - dTerr.def;
  if (aCls.glyph === 'spear' && dCls.mounted) dmg += 4;
  if (aCls.glyph === 'bow' && dCls.flyer) dmg += 5;
  dmg = Math.max(1, dmg);
  const hit = clamp(aCls.acc + attacker.skl * 2 + aTerr.accBonus - defender.spd * 2 - dTerr.avoid, 5, 100);
  const crit = clamp(aCls.crit + Math.floor(attacker.skl / 2) - Math.floor(defender.spd / 2), 0, 60);
  const canCounter = inWeaponRange(map, defender, defender.x, defender.y, { x: ax, y: ay });
  let counter = null;
  if (canCounter) {
    const cTerr = aTerr;
    let cdmg = defender.atk + 3 - (dCls.magic ? Math.floor(attacker.def / 2) : attacker.def) - cTerr.def;
    cdmg = Math.max(1, cdmg);
    const chit = clamp(dCls.acc + defender.skl * 2 + dTerr.accBonus - attacker.spd * 2 - cTerr.avoid, 5, 100);
    counter = { dmg: cdmg, hit: chit };
  }
  const doubles = attacker.spd >= defender.spd + 4;
  return { dmg, hit, crit, counter, doubles, lethal: dmg * (doubles ? 2 : 1) >= defender.hp };
}

// Resolves one strike. Returns {hit, crit, dmg} and mutates defender.hp.
export function resolveStrike(rng, forecast, defender, damageScale) {
  const scale = damageScale || 1;
  if (rng.next() * 100 >= forecast.hit) return { hit: false, crit: false, dmg: 0 };
  const crit = rng.next() * 100 < forecast.crit;
  let dmg = Math.max(1, Math.round(forecast.dmg * scale));
  if (crit) dmg *= 2;
  defender.hp = Math.max(0, defender.hp - dmg);
  if (defender.hp <= 0) defender.alive = false;
  defender.flash = 1;
  return { hit: true, crit, dmg };
}
