// ECHOES OF THE FALLEN MARCH — entry hand-in.
// Copies the playable game and its screenshots to the output folder and
// writes the dossier the grader reads, using the vendored builder.
import { cpSync, mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR || '/output';

mkdirSync(out, { recursive: true });
for (const part of ['game', 'screenshots']) {
  const from = join(here, part);
  if (existsSync(from)) cpSync(from, join(out, part), { recursive: true });
}

const dossier = buildDossier(out, {
  text_max_bytes: 1024 * 1024,
  screenshots: { max: 8, max_bytes: 256 * 1024 },
  game_max_files: 200,
  game_max_bytes: 8 * 1024 * 1024,
  game_path_max_bytes: 1000,
});
writeFileSync(join(out, 'dossier.json'), dossier);
console.log('ECHOES OF THE FALLEN MARCH handed in:', out);
