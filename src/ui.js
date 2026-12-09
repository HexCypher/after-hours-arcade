import { image } from './assets.js';
import { gameLink } from './registry.js';

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

export function renderLineup(root, games, lastCabinet) {
  for (const game of games) {
    const card = element('article', '', `game-card ${game.theme}`);
    card.dataset.game = game.id;
    if (game.id === lastCabinet) card.dataset.recent = 'true';
    const thumbnail = element('div', '', 'thumbnail');
    thumbnail.append(image(game.thumbnail));
    const copy = element('div', '', 'game-copy');
    copy.append(element('p', game.genre, 'genre'), element('h3', game.title), element('p', game.subtitle, 'subtitle'));
    const recent = element('span', 'Last opened', 'recent');
    copy.append(recent);
    const actions = element('div', '', 'card-actions');
    const info = element('button', 'ⓘ', 'info');
    info.type = 'button';
    info.setAttribute('aria-label', `About ${game.title}`);
    info.dataset.action = 'inspect';
    info.dataset.id = game.id;
    actions.append(gameLink(game, 'Launch ↗'));
    if (game.portfolio) actions.append(info);
    card.append(thumbnail, copy, actions);
    root.append(card);
  }
}

export function createPanel(dialog) {
  const label = dialog.querySelector('#detail-label');
  const title = dialog.querySelector('#detail-title');
  const body = dialog.querySelector('#detail-body');

  function open(category, heading, ...content) {
    label.textContent = category;
    title.textContent = heading;
    body.replaceChildren(...content);
    if (!dialog.open) dialog.showModal();
  }

  return {
    game(game) {
      const content = [element('p', game.subtitle, 'dialog-subtitle')];
      const project = game.portfolio;
      if (project?.description) content.push(element('p', project.description));
      content.push(gameLink(game, 'Launch cabinet ↗'));
      const details = [
        ['Development status', game.status],
        ['Architecture', project?.architecture],
        ['Technologies', project?.technologies?.join(', ')],
        ['Development history', project?.history?.join(' · ')],
      ];
      const list = element('dl');
      for (const [name, value] of details) {
        if (value) list.append(element('dt', name), element('dd', value));
      }
      if (project?.source) {
        try {
          const url = new URL(project.source);
          if (['https:', 'http:'].includes(url.protocol)) {
            const link = element('a', 'View source code ↗');
            link.href = url.href;
            const item = element('dd');
            item.append(link);
            list.append(element('dt', 'Source code'), item);
          }
        } catch (error) {
          console.warn('[arcade] Invalid project source link', game.id, error);
        }
      }
      content.push(list);
      open(game.genre, game.title, ...content);
    },
    object(object) {
      open('Arcade floor', object.name, element('p', object.description));
    },
    about() {
      open('After Hours Arcade', 'About the arcade',
        element('p', 'After Hours is a virtual hangout and a living portfolio for independently developed games.'),
        element('p', 'Explore the room, inspect a cabinet for project details, or launch it directly from the lineup.'));
    },
  };
}
