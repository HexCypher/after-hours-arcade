// Cabinet bounds use percentages of the room artwork, from its upper-left corner.
export const games = [
  {
    id: 'vesper',
    title: 'Vesper',
    subtitle: 'The Black Bell',
    genre: 'Survival bullet hell',
    status: 'Playable · v0.6.0',
    entry: './games/vesper/',
    thumbnail: 'games/vesper/preview.webp',
    theme: 'amber',
    cabinet: { x: 68.5, y: 23, width: 12.5, height: 62.5 },
    cabinetArt: 'games/vesper/cabinet.webp',
    portfolio: {
      description: 'Choose a covenant, gather souls in a seeded cathedral, and survive long enough to face the Bellkeeper.',
      architecture: 'Native JavaScript modules separate the fixed-step simulation, procedural generation, input, rendering, and profile storage.',
      technologies: ['JavaScript', 'Canvas 2D', 'Web Audio', 'HTML', 'CSS'],
      history: ['Imported the playable v0.6.0 build into After Hours Arcade.'],
      source: 'https://github.com/HexCypher/browserGame_Prototype/tree/41c29a636e1da62ee5dbe82c3fca4182e66b71c6',
    },
  },
  {
    id: 'whiplash',
    title: 'Whiplash',
    subtitle: 'Big Rig Edition',
    genre: 'Highway combat racing',
    status: 'Playable · Mobile prototype 0.1',
    entry: './games/whiplash/',
    thumbnail: 'games/whiplash/preview.webp',
    theme: 'pink',
    cabinet: { x: 35.8, y: 21.5, width: 14, height: 64 },
    portfolio: {
      description: 'Race Old Blue, a Kenworth sleeper tractor, through four-lane highways while rival drivers fight for your lane. Earn cash, repair your rig, and buy upgrades at the truck stop.',
      architecture: 'Portrait Canvas game with a seeded fixed-step simulation, independent touch controls, a persistent shop, and an offline standalone export.',
      technologies: ['JavaScript', 'Canvas 2D', 'Web Audio', 'HTML', 'CSS'],
      history: ['Mobile prototype 0.1: three routes, five rival drivers, floating joystick, weapons, truck upgrades, and local saves.'],
    },
  },
  {
    id: 'cat-lady',
    title: 'Cat Lady',
    subtitle: 'A Little Room for Hope',
    genre: '2.5D rescue adventure',
    status: 'Playable · Mobile prototype 0.2',
    entry: './games/cat-lady/',
    thumbnail: 'games/cat-lady/preview.webp',
    theme: 'lime',
    cabinet: { x: 50.3, y: 21.5, width: 14, height: 64 },
    portfolio: {
      description: 'Trapped in a home filled with forgotten things, navigate three isometric mazes and rescue nine hungry cats. Bring them to a cleared sanctuary, where each one has a name, a personality, and a place to belong.',
      architecture: 'A dependency-free JavaScript simulation, depth-sorted isometric Canvas renderer, and accessible HTML interface. Local autosaves preserve rescue progress.',
      technologies: ['JavaScript', 'Canvas 2D', 'Web Audio', 'HTML', 'CSS'],
      history: ['Prototype 0.1: three wings, nine cats, hunger and feeding, clearable clutter, and an interactive sanctuary.', 'Prototype 0.2: mobile-only controls, a floating joystick, contextual action cards, and fullscreen.'],
    },
  },
];

export function getGame(id) {
  return games.find(game => game.id === id);
}

export function gameLink(game, label) {
  const link = document.createElement('a');
  link.href = game.entry;
  link.className = 'action';
  link.textContent = label;
  link.setAttribute('aria-label', `${label} — ${game.title}: ${game.subtitle}`);
  link.dataset.action = 'launch';
  link.dataset.id = game.id;
  return link;
}
