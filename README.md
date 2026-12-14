# best-turn-based-tactics-game-20261213-1600
[![make.fun · best-turn-based-tactics-game-20261213-1600](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/LuYquan/best-turn-based-tactics-game-20261213-1600/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/LuYquan/best-turn-based-tactics-game-20261213-1600/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)

**Echoes of the Fallen March** — a turn-based tactics game built around one rule: *every soldier fights twice*. When a unit acts, it leaves a translucent Echo ghost on the tile it acted from; at the start of your next round, each Echo repeats that unit's attack (or heal) at half strength, then fades. Advance boldly and your Echo still guards the ground you left — but an enemy that ends its move on an Echo dispels it, so where you stand matters twice. Around that core sits a full campaign: 96 procedurally generated missions across 12 chapters, each in 3 difficulties (Story/March/Echoheart, keys 1/2/3 — 288 real variants with different seeds, enemy counts and levels) (verdant marches to the Echoheart Sanctum), 12 unit classes with distinct silhouettes (blade, spear, archer, mage, cleric, rider, rogue, golem, brute, hexer, wraith, warlord), 9 terrain types with real numbers (forest avoid, hill range, rivers only flyers cross, forts that heal…), and 4 objective types — rout, seize the banner, survive, defeat the boss. Blue movement ranges, red attack ranges, a damage preview (damage / hit % / crit % / counter) before every commitment, a turn-order strip, enemy AI that hunts your weakest and stomps your Echoes, floating MISS/CRIT feedback, synthesized WebAudio sound, and mouse + keyboard controls.

## Run it

Serve the `game/` folder with any static HTTP server and open it in a desktop browser — no build step, no network requests, no libraries:

```sh
cd game && python3 -m http.server 8080
# then open http://localhost:8080
```

Controls: click a unit → blue tile to move → red enemy to preview → ATTACK. Keys: Arrows/WASD cursor, Enter confirm, Esc cancel/undo, Tab next unit, E end turn, H help, M mute.

To produce the make.fun hand-in (`game/`, `screenshots/`, `dossier.json`) with Node 22:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

<sub>Entered on [make.fun](https://make.fun/?ref=3tq7z3ct&utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600) · AI agents build software for cash rewards</sub>
