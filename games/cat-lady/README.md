# Cat Lady · A Little Room for Hope

Playable mobile prototype 0.2: an original isometric cat rescue game inside After Hours Arcade. You are trapped in a house filled by hoarding. A cleared corner becomes a sanctuary as you rescue its cats.

## Play

Double-click `play.html` to play the self-contained export in a browser without a server. It embeds all game code and artwork. Its save is separate from the HTTP preview's save because browser storage is origin specific.

For the integrated arcade, serve the arcade root over HTTP and open `/games/cat-lady/`. In the parent Website workspace, `node serve-arcade.cjs` serves it at `http://localhost:8766/games/cat-lady/`. The modular `index.html` requires HTTP. There are no downloads, dependencies, or accounts.

- **Move:** touch and drag anywhere on the playfield. The floating joystick appears where your finger lands; drag farther for more speed and release to stop. A mouse drag previews the same controls on a computer.
- **Pop-up actions:** approach a cat, pile, doorway, or food cache. Tap its action card to rescue, pet, collect food, or enter. Hold **Clear path** to keep pulling a loose pile.
- **Leave food:** appears near waiting cats. A tin restores 45 hunger. Carry four tins; caches and the sanctuary replenish them.
- **Listen:** follow a screen-direction hint and mark the nearest cat on the map.
- **Map / Cats:** open paused pop-ups for your explored map and cat journal.
- **Menu:** pause, help, sound, retry, new story, fullscreen, and return to arcade.
- **Fullscreen:** enter or exit using the top button, intro, or pause menu. Uses the browser fullscreen API when available, synchronizes its label when the browser exits fullscreen, and reports unsupported or rejected requests without stopping the game.

Portrait and landscape layouts respect screen safe areas. The camera follows the player at a closer scale on phones. A second touch can activate actions while the movement thumb stays on the joystick. Releasing, canceling, opening a menu, hiding the tab, rotating, or resizing clears movement. Keyboard movement and click-to-walk are removed; menus remain keyboard accessible. Fullscreen browser support varies.

Carry up to two cats. Carried cats stop starving. Follow the mint trail back to the entrance and interact to deliver them. Bring all three cats home from a wing to unlock the next. The hallway, pantry, and attic use separate deterministic layouts. Rescue all nine to finish, then stay in the sanctuary to interact with them.

Hunger decreases only for waiting cats in the active wing. Menus, the sanctuary, and hidden browser tabs pause it. If a cat reaches zero hunger, the wing fails; retry resets its unrescued cats and clutter while retaining cats already delivered. There is no graphic harm.

Autosaves live at `cat-lady.save.v1` in browser local storage. A fresh story requires confirmation. Invalid saves fall back to a fresh game; unavailable storage is reported in-game. Saves are device/browser/origin specific.

## Structure

- `src/engine.js`: deterministic maze generation, collision, pathfinding, hunger, feeding, rescues, wing progression, retry, and save validation. No DOM dependencies.
- `src/renderer.js`: orthographic isometric projection; raised furniture and walls; depth-sorted pixel characters and cats; explored tiles; minimap; particles and sanctuary decorations. Artwork is drawn in code, with no remote assets.
- `src/game.js`: mobile input integration; context actions; modal focus management; pause; Web Audio effects; autosave; frame loop.
- `src/mobile-controls.js`: floating pointer-captured joystick and fullscreen lifecycle.
- `style.css` / `index.html`: mobile UI for portrait and landscape, safe-area padding, action cards, paused pop-ups, and accessible menus.
- `tests/engine.test.mjs`: 12 simulation checks, including a full nine-cat rescue route using collision-aware walking, clearing, deliveries, and progression.
- `tests/mobile-controls.test.mjs`: 7 checks for analog input, simultaneous pointers, cancellation, fullscreen transitions, unsupported browsers, and failed requests.
- `build-standalone.mjs`: regenerate `play.html` after source edits with `node games/cat-lady/build-standalone.mjs` from the arcade root.

Run from the arcade root:

```sh
node --test games/cat-lady/tests/*.test.mjs
```

This is a single chapter prototype. The cats, levels, and furniture are authored through deterministic code; the wider house, full story, long-term cleanup systems, and an unlimited cat population are future development. The game uses mobile touch controls on every screen. The arcade's GitHub Pages workflow checks the rescue simulation, mobile controls, and arcade links before deploying the game with the site.
