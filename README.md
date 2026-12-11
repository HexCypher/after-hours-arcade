# After Hours Arcade

A browser-based retro arcade and portfolio for independent game projects. The landing page includes three interactive cabinets, a lounge, a vending machine, and an expansion bay. Vesper, Cat Lady, and Whiplash are playable. Each game page links back to the arcade.

## Run locally

From the project root, serve the files over HTTP:

```sh
python3 -m http.server 3000
```

Visit `http://localhost:3000/`. The game entries also work when opened directly at `/games/whiplash/` and `/games/cat-lady/`. Select a room object with a mouse or touch, or use Tab and Enter. The lineup offers direct launch links and optional project details. Escape closes the details panel.

## Host on GitHub Pages

Select GitHub Actions as the Pages source for this repository. The included workflow deploys static site files on pushes to `main` and supports manual deployment. The root includes `.nojekyll` and uses relative paths, including the return links, so the same files work at a project subpath. No build step, service credentials, or backend are required.

## Architecture

| System | Files | Responsibility |
| --- | --- | --- |
| Environment | `src/environment.js` | Renders the room artwork, positions accessible hotspots, and defines the initial room objects. |
| Input | `src/input.js` | Converts native mouse, touchscreen, and keyboard activation into action objects. A future controller adapter can produce the same action objects. |
| Game registry and launch | `src/registry.js`, `games/*/index.html` | Defines game metadata and generates ordinary links to separate entry pages. |
| Assets | `src/assets.js`, `assets/` | Resolves artwork URLs and logs load failures. Runtime artwork uses WebP. |
| Procedural generation | `src/procedural.js` | Places seeded ambient lights within the ceiling strip. Reduced-motion preferences disable light animation. |
| State and persistence | `src/state.js` | Stores the last launched cabinet in versioned local storage. Invalid or inaccessible storage falls back to defaults. |
| Shared UI | `src/ui.js`, `src/style.css` | Renders the lineup, project information, and room-object panels. |
| Application assembly | `src/main.js` | Connects input actions, rendering, and state. |

## Add a game

1. Add a directory under `games/` with an independent HTML entry page and any game-specific files. Include a return link to the arcade.
2. Add its entry to `src/registry.js`. Set its unique ID, title, subtitle, genre, status, relative entry URL, thumbnail, and accent theme. Add cabinet bounds if it has a place in the room.
3. If the project has portfolio information, include its description, architecture, technologies, development history, or an HTTP(S) source code link. Empty fields are omitted.

Cabinet bounds use percentages of the room artwork. Update the room artwork and registry bounds together, or supply an optional `cabinetArt` overlay. The lineup also supports registry entries without a physical cabinet.

## Design decisions and future development

The first room uses a single illustrated backdrop with native interactive controls over it. This keeps the landing page small and allows later rooms or an explorable renderer to use the same registry and action interface. The atmosphere uses constrained, deterministic light placement. Furniture and expansion objects have their own room definitions.

Games run through static URLs and have no dependency on the arcade runtime. Each game keeps its styles and artwork in its own directory. Portfolio metadata is optional and opens on demand.

Add movement and avatars when the room needs them. If the world expands, move room art and object definitions into room-specific data. NPC behavior, events, multiplayer, durable profiles, achievements, and cartoon animation can each introduce their own state and lifecycle as requirements emerge. The arcade stores its last-opened cabinet; individual games maintain their own save keys. No cross-device or cross-game storage contract is assumed.

## Whiplash: Big Rig Edition

The Whiplash cabinet opens a portrait highway combat racer at `games/whiplash/`. Drive an old blue Kenworth sleeper tractor with a floating joystick and touchscreen weapon/boost buttons. Race five rivals across three unlockable routes, then spend winnings on repairs, engine/grip/armor upgrades, and weapons. Progress saves in this browser. The self-contained `games/whiplash/play.html` also opens directly from disk.

Run `node --test games/whiplash/tests/*.test.mjs` for the simulation and progression checks. Regenerate the offline export with `node games/whiplash/build-standalone.mjs` after changing the source. See [the Whiplash README](games/whiplash/README.md) for controls, save behavior, and architecture.

## Vesper: The Black Bell

The Vesper cabinet runs the playable v0.6.0 static build under `games/vesper/`. The port uses [upstream commit `41c29a6`](https://github.com/HexCypher/browserGame_Prototype/tree/41c29a636e1da62ee5dbe82c3fca4182e66b71c6). The game remains playable through its own entry URL. Its title, pause, upgrade, and results menus link back to the arcade. The standalone game and the arcade copy share Vesper’s saved preferences and records when both are served from the same origin.

To refresh the port, run `npm run check` and `npm run build` in the Vesper repository and bring over the static build’s HTML, JavaScript, and CSS. Preserve the return links in `index.html`, the anchor selector in the overlay keyboard focus loop, and the `.arcade-return` styles. The port’s preview and cabinet artwork are stored beside the game.

## Cat Lady: A Little Room for Hope

The Cat Lady cabinet now opens a playable 2.5D rescue adventure at `games/cat-lady/`. Explore three cluttered wings, rescue nine named cats before their food runs out, and bring them to a furnished sanctuary. You can carry two cats, feed waiting cats, find food caches, clear loose piles, follow a return trail, and pet rescued cats. Progress saves locally in this browser.

Cat Lady uses a mobile-only interface: drag the floating joystick to move, tap nearby action cards, and hold Clear path to move clutter. Listen, Map, Cats, and Menu are touch buttons. Fullscreen is available in the top bar and menu where the browser supports it. The sanctuary, menus, and background tabs pause hunger. Each wing starts its timer only when entered. Failed wings can be retried without losing cats already home.

No build or dependencies are required. See [the Cat Lady README](games/cat-lady/README.md) for architecture and checks. From the arcade root, run:

```sh
node --test games/cat-lady/tests/*.test.mjs
node scripts/verify-arcade.mjs
```

The GitHub Pages workflow runs both checks before publishing. The arcade check validates all cabinet assets, relative game links, return links, and Vesper smoke simulations. After changing Cat Lady's source, regenerate its offline export with `node games/cat-lady/build-standalone.mjs`.
