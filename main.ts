// Starfall Survey — the hand-in program (Node 22, standard library only).
// It copies this repository's game/ and screenshots/ into the output
// directory and writes /output/dossier.json, the summary the judge reads,
// using the vendored make.fun library. Run it locally with:
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// In the grader MAKEFUN_OUTPUT_DIR is unset and /output is used.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps: only text_max_bytes shapes the dossier bytes;
// the rest refuse an entry the scorer would refuse anyway.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyTree(source: string, target: string): void {
  mkdirSync(target, { recursive: true });
  if (existsSync(source)) cpSync(source, target, { recursive: true });
}

copyTree(join(repoRoot, 'game'), join(outputDir, 'game'));
copyTree(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'));

try {
  writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, caps));
  console.log('dossier written to', join(outputDir, 'dossier.json'));
} catch (error) {
  if (!(error instanceof DossierError)) throw error;
  console.error('dossier refused:');
  for (const line of explainRefusal(outputDir, caps, error)) console.error('  ' + line);
  process.exitCode = 1;
}

// ---- refusal explainer (own code, same idea as the kit's starter) ----

// Walk a directory and count every entry, its bytes and its longest path,
// so a refusal can name what is over which cap instead of just failing.
function walkStats(dir: string, prefix: string): { entries: number; bytes: number; longest: string } {
  let entries = 0;
  let bytes = 0;
  let longest = '';
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    const rel = prefix ? prefix + '/' + name : name;
    const info = statSync(path);
    entries += 1;
    if (rel.length > longest.length) longest = rel;
    if (info.isDirectory()) {
      const child = walkStats(path, rel);
      entries += child.entries;
      bytes += child.bytes;
      if (child.longest.length > longest.length) longest = child.longest;
    } else {
      bytes += info.size;
    }
  }
  return { entries, bytes, longest };
}

function explainRefusal(out: string, caps: DossierCaps, error: DossierError): string[] {
  const lines: string[] = [`${error.limit ?? 'dossier'}: ${error.message}`];
  const gameDir = join(out, 'game');
  if (existsSync(gameDir)) {
    const stats = walkStats(gameDir, '');
    lines.push(`game/: ${stats.entries} entries, ${stats.bytes} bytes (caps ${caps.game_max_files} entries, ${caps.game_max_bytes} bytes)`);
    if (stats.longest.length > 1000) lines.push(`longest game path is ${stats.longest.length} bytes: ${stats.longest}`);
    const index = join(gameDir, 'index.html');
    if (existsSync(index)) {
      const size = statSync(index).size;
      if (size > INDEX_HTML_MAX_BYTES) lines.push(`game/index.html is ${size} bytes (cap ${INDEX_HTML_MAX_BYTES})`);
    }
  }
  const shotsDir = join(out, 'screenshots');
  if (existsSync(shotsDir)) {
    for (const name of readdirSync(shotsDir).sort()) {
      const size = statSync(join(shotsDir, name)).size;
      if (size > 262144) lines.push(`screenshots/${name} is ${size} bytes (cap 262144)`);
    }
  }
  lines.push(`dossier cap: ${DOSSIER_MAX_BYTES} bytes`);
  lines.push(`path cap: ${GAME_PATH_MAX_BYTES} bytes`);
  return lines;
}
