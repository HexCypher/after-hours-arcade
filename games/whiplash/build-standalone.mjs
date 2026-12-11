import fs from 'node:fs/promises';
const read=name=>fs.readFile(new URL(name,import.meta.url),'utf8');
const [html,css,...modules]=await Promise.all(['index.html','style.css','src/engine.js','src/renderer.js','src/input.js','src/audio.js','src/game.js'].map(read));
const script=modules.map(source=>source.replace(/^import .* from .*;\r?\n/gm,'').replace(/^export /gm,'')).join('\n');
const standalone=html.replace('<link rel="stylesheet" href="./style.css">',()=>`<style>\n${css.replace(/^@import .*;\r?\n/gm,'')}\n</style>`).replace('<script type="module" src="./src/game.js"></script>',()=>`<script type="module">\n${script}\n</script>`).replaceAll('href="../../"','href="../../index.html"');
await fs.writeFile(new URL('play.html',import.meta.url),standalone);
console.log('Built games/whiplash/play.html (self-contained, no network dependencies).');
