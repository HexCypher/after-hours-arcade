import fs from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

// A dependency-free export for opening the prototype directly from disk.
// Keep the normal ES modules as the source of truth for the arcade build.
const read = name => fs.readFile(new URL(name, import.meta.url), 'utf8');
const [html, css, ...modules] = await Promise.all([
  read('index.html'), read('style.css'),
  read('src/engine.js'), read('src/renderer.js'), read('src/mobile-controls.js'), read('src/game.js'),
]);
const script = modules.map(source => source
  .replace(/^import .* from .*;\r?\n/gm, '')
  .replace(/^export /gm, '')
).join('\n');
const standalone = html
  .replace('<link rel="icon" href="../../assets/icon.png">', '')
  .replace('<link rel="stylesheet" href="./style.css">', () => `<style>\n${css}\n</style>`)
  .replace('<script type="module" src="./src/game.js"></script>', () => `<script type="module">\n${script}\n</script>`)
  .replaceAll('href="../../"', 'href="../../index.html"');
const output = new URL('play.html', import.meta.url);
await fs.writeFile(output, standalone);
console.log(`Standalone game: ${fileURLToPath(output)}`);
