import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { config } from '../games/vesper/src/config.js';
import { generateCathedral } from '../games/vesper/src/generation/cathedral.js';
import { createRun, stepRun } from '../games/vesper/src/simulation/run.js';
import { chooseBlessing } from '../games/vesper/src/simulation/upgrades.js';
import { games } from '../src/registry.js';

const root = fileURLToPath(new URL('../', import.meta.url));
async function walk(dir) {
  const files = [];
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || entry.name === 'scripts') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...await walk(full));
    else files.push(full);
  }
  return files;
}

let references = 0;
for (const file of await walk(root)) {
  if (!/\.(js|html)$/.test(file)) continue;
  const source = await fs.readFile(file, 'utf8');
  const pattern = file.endsWith('.js')
    ? /(?:from\s*|import\s*\()(['"])(\.[^'"]+)\1/g
    : /(?:href|src)=["']([^"']+)["']/g;
  for (const match of source.matchAll(pattern)) {
    const target = file.endsWith('.js') ? match[2] : match[1];
    if (/^(?:[a-z]+:|#)/i.test(target)) continue;
    assert(!target.startsWith('/'), `Use a relative URL for GitHub Pages: ${file}: ${target}`);
    await fs.access(path.resolve(path.dirname(file), target.split(/[?#]/)[0]));
    references++;
  }
}

assert.equal(new Set(games.map(game => game.id)).size, games.length, 'Cabinet IDs must be unique');
for (const game of games) {
  for (const field of ['entry', 'thumbnail', 'cabinetArt']) {
    if (game[field]) await fs.access(path.resolve(root, game[field]));
  }
  const entry = path.resolve(root, game.entry, 'index.html');
  assert.match(await fs.readFile(entry, 'utf8'), /href=["']\.\.\/\.\.\/(?:index\.html)?["']/, `${game.title} needs a return link`);
}
for (const id of ['vesper', 'cat-lady', 'whiplash']) {
  assert(games.find(game => game.id === id)?.status.includes('Playable'), `${id} must be playable`);
}

const simulations = [];
for (const seed of ['the-black-bell', 'arcade-smoke-test']) {
  const { world } = generateCathedral(seed, config.world);
  assert.equal(world.shrines.length, 4);
  for (const character of ['penitent', 'oracle', 'exile']) {
    const state = createRun(world, character);
    state.status = 'playing';
    for (let frame = 0; frame < 1800; frame++) {
      if (state.status === 'upgrade') chooseBlessing(state, state.choices[0]);
      if (state.status !== 'playing') break;
      stepRun(state, world, { x: Math.cos(frame / 90), y: Math.sin(frame / 90) }, config.fixedDelta);
      assert(Number.isFinite(state.player.x) && Number.isFinite(state.player.y));
      assert(Number.isFinite(state.player.hp) && Number.isFinite(state.time));
    }
    assert(state.time >= 5, 'Run stopped before smoke test completed');
    simulations.push({ seed, character, seconds: Math.round(state.time), status: state.status });
  }
}
console.log(JSON.stringify({ games: games.map(game => game.id), references, simulations }, null, 2));
