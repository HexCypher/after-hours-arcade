# Whiplash: Big Rig Edition

A portrait browser racing game with an old blue Kenworth sleeper tractor, a four-lane perspective highway, rival drivers, civilian traffic, weapons, and a persistent truck-stop shop. The player drives the tractor alone.

## Play

Launch the Whiplash cabinet in After Hours Arcade, serve this directory over HTTP, or open `play.html` directly. The standalone export has no network dependencies. The normal arcade version optionally loads Google Fonts and falls back to system fonts.

- Touch the lower-left driving area to place the floating joystick. Drag horizontally to steer. Pull downward to brake. Release to center the steering. Acceleration is automatic.
- Hold the right-hand boost button for extra speed; boost regenerates when released. Use the weapon button to fire or drop equipment, and tap the weapon name to cycle unlocked weapons.
- Use the pause button before leaving a race. Switching tabs or losing window focus pauses the simulation and clears held controls.
- All menus, upgrades, route permits, equipment selection, and results work with touch. Keyboard fallback: arrows or A/D steer, down or S brakes, Shift boosts, Space fires, E changes weapon, Escape pauses.

Finish races to earn cash based on finishing position, remaining condition, close calls, and rival takedowns. At the truck stop, repair the tractor, buy three levels each of engine/grip/armor, and unlock a bolt cannon or smoke screen. Oil slicks are standard equipment. Ammunition refills free each race. Finishing a route qualifies the next route permit for purchase. There are desert, sunset, and night routes.

Money, equipment, upgrades, condition, sound preference, tutorial state, route permits, and best finishes save locally under `whiplash-profile-v1`. Race progress itself is not saved. A free recovery repair restores a minimum of 55% condition after any completed or wrecked run. Leaving a race discards that run without changing the existing profile. Storage failures fall back to the current tab and display a save limitation in the shop/results.

## Source and checks

- `src/engine.js`: seeded simulation, collision/combat, rivals, progression, save validation, and purchase rules.
- `src/renderer.js`: original code-drawn pixel artwork, perspective road, tractor/civilian sprites, roadside scenery, and route palettes.
- `src/input.js`: independent pointer capture for simultaneous joystick, boost, and weapon input.
- `src/audio.js`: optional synthesized engine and effects, enabled with the sound control.
- `src/game.js`: fixed-step loop, touch menus, results, lifecycle, and local saving.

From the arcade root:

```sh
node --test games/whiplash/tests/*.test.mjs
node games/whiplash/build-standalone.mjs
node scripts/verify-arcade.mjs
```

Regenerate `play.html` whenever the game source or styles change. This is a mobile browser prototype; device-specific performance, audio, and multitouch should also be checked on actual phones before release.
