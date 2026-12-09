import { renderEnvironment, roomObjects } from './environment.js';
import { connectInput } from './input.js';
import { games, getGame } from './registry.js';
import { loadState, saveState } from './state.js';
import { createPanel, renderLineup } from './ui.js';

const floor = document.querySelector('#floor');
const lineup = document.querySelector('#lineup');
const panel = createPanel(document.querySelector('#details'));
const state = loadState();

renderEnvironment(floor, games);
renderLineup(lineup, games, state.lastCabinet);
const cabinets = games.filter(game => game.cabinet).length;
document.querySelector('#room-count').textContent = `${cabinets} ${cabinets === 1 ? 'CABINET' : 'CABINETS'}`;
document.querySelector('#lineup-count').textContent = `${games.length} ${games.length === 1 ? 'TITLE' : 'TITLES'}`;
document.querySelector('#about').dataset.action = 'about';

connectInput(document, ({ type, id }) => {
  const game = getGame(id);
  if (type === 'inspect' && game) panel.game(game);
  if (type === 'about') panel.about();
  if (type === 'explore') {
    const object = roomObjects.find(item => item.id === id);
    if (object) panel.object(object);
  }
  if (type === 'launch' && game) {
    state.lastCabinet = game.id;
    saveState(state);
    for (const card of lineup.children) card.dataset.recent = String(card.dataset.game === game.id);
  }
});
