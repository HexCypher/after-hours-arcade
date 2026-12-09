// Cabinet bounds use percentages of the room artwork, from its upper-left corner.
export const games = [
  {
    id: 'whiplash',
    title: 'Whiplash',
    subtitle: 'Big Rig Edition',
    genre: 'Driving',
    status: 'In development',
    entry: './games/whiplash/',
    thumbnail: 'games/whiplash/preview.webp',
    theme: 'pink',
    cabinet: { x: 35.8, y: 21.5, width: 14, height: 64 },
    portfolio: {
      description: 'A big-rig driving game concept about wrestling a heavy truck through the unexpected.',
      architecture: 'Standalone browser project with its own static entry page.',
      technologies: ['HTML', 'CSS'],
      history: ['Initial concept added to the arcade lineup.'],
    },
  },
  {
    id: 'cat-lady',
    title: 'Cat Lady',
    subtitle: 'Hoarding Simulator',
    genre: 'Simulation',
    status: 'In development',
    entry: './games/cat-lady/',
    thumbnail: 'games/cat-lady/preview.webp',
    theme: 'lime',
    cabinet: { x: 50.3, y: 21.5, width: 14, height: 64 },
    portfolio: {
      description: 'A collection sim concept about cats, curiosities, and the fine art of finding room for one more thing.',
      architecture: 'Standalone browser project with its own static entry page.',
      technologies: ['HTML', 'CSS'],
      history: ['Initial concept added to the arcade lineup.'],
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
