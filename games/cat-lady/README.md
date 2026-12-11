# Cat Lady · A Little Room for Hope

Playable prototype 0.1: an original isometric cat rescue game inside After Hours Arcade. You are trapped in a house filled by hoarding. A cleared corner becomes a sanctuary as you rescue its cats.

## Play

Double-click `play.html` to play the self-contained export in a browser without a server. It embeds all game code and artwork. Its save is separate from the HTTP preview's save because browser storage is origin specific.

For the integrated arcade, serve the arcade root over HTTP and open `/games/cat-lady/`. In the parent Website workspace, `node serve-arcade.cjs` serves it at `http://localhost:8766/games/cat-lady/`. The modular `index.html` requires HTTP. There are no downloads, dependencies, or accounts.

- **Move:** WASD / arrows, click a floor tile, or use the touch direction pad. Keyboard directions match the screen.
- **E:** rescue cats, pet sanctuary cats, pick up tins, use doors. Hold E near loose piles to clear them; they have a gold marker.
- **F:** feed a nearby waiting cat, restoring 45 hunger. You carry four tins; food caches and the sanctuary replenish them.
- **Q:** listen for the nearest waiting cat. The hint gives a screen direction and marks the cat on the map.
- **M / J:** map / cat journal.
- **Escape:** pause and options. Sound starts muted and can be enabled in the top bar.

Carry up to two cats. Carried cats stop starving. Follow the mint trail back to the entrance and interact to deliver them. Bring all three cats home from a wing to unlock the next. The hallway, pantry, and attic use separate deterministic layouts. Rescue all nine to finish, then stay in the sanctuary to interact with them.

Hunger decreases only for waiting cats in the active wing. Menus, the sanctuary, and hidden browser tabs pause it. If a cat reaches zero hunger, the wing fails; retry resets its unrescued cats and clutter while retaining cats already delivered. There is no graphic harm.

Autosaves live at `cat-lady.save.v1` in browser local storage. A fresh story requires confirmation. Invalid saves fall back to a fresh game; unavailable storage is reported in-game. Saves are device/browser/origin specific.

## Structure

- `src/engine.js`: deterministic maze generation, collision, pathfinding, hunger, feeding, rescues, wing progression, retry, and save validation. No DOM dependencies.
- `src/renderer.js`: orthographic isometric projection; raised furniture and walls; depth-sorted pixel characters and cats; explored tiles; minimap; particles and sanctuary decorations. Artwork is drawn in code, with no remote assets.
- `src/game.js`: keyboard, pointer and touch input; context actions; modal focus management; pause; Web Audio effects; autosave; frame loop.
- `style.css` / `index.html`: responsive screen UI with keyboard-operable menus, live messages, and controls.
- `tests/engine.test.mjs`: 12 simulation checks, including a full nine-cat rescue route using collision-aware walking, clearing, deliveries, and progression.
- `build-standalone.mjs`: regenerate `play.html` after source edits with `node games/cat-lady/build-standalone.mjs` from the arcade root.

Run from the arcade root:

```sh
node --test games/cat-lady/tests/engine.test.mjs
```

This is a single chapter prototype. The cats, levels, and furniture are authored through deterministic code; the wider house, full story, long-term cleanup systems, and an unlimited cat population are future development. Keyboard and pointer play are intended for desktop; touch controls are included. The arcade's GitHub Pages workflow checks the rescue simulation and arcade links before deploying the game with the site.
