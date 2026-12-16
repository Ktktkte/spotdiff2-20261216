// main.ts — hand-in program for "The Glasshouse at Dusk — Spot the Difference"
// (make.fun best-spot-the-difference-game-20261216-0400, Node 22, stdlib only).
//
// The game itself is the static, offline site in game/ (index.html + ES
// modules, procedural Canvas 2D art, WebAudio sounds, no network requests).
// This program copies game/ and screenshots/ from beside this file into the
// output directory (/output in the grader, MAKEFUN_OUTPUT_DIR elsewhere) and
// writes dossier.json there with the vendored make.fun library.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Play locally with `node serve.ts`, then open http://localhost:8080.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

// Resolve every path from this file's own location — never process.cwd().
const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

if (!existsSync(join(here, 'game', 'index.html'))) {
  console.error('main.ts: game/index.html is missing beside main.ts — nothing to hand in');
  process.exit(1);
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's caps: text_max_bytes shapes dossier.json; the rest refuse an
// entry the scorer would refuse (screenshot count/bytes, game tree size).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(`main.ts: wrote ${join(out, 'dossier.json')} (${dossier.length} bytes)`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: buildDossier refuses this entry: ${err.message}`);
  if (err.limit) console.error(`main.ts: cap exceeded: ${err.limit}`);
  process.exitCode = 1;
}
