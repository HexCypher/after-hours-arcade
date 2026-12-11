import { image } from './assets.js';
import { ceilingLights } from './procedural.js';

export const roomObjects = [
  { id: 'lounge', name: 'The Lounge', icon: '◇', x: 8, y: 51, width: 25, height: 32,
    description: 'Take a breather on the couch and watch the neon spill across the floor.' },
  { id: 'annex', name: 'Expansion Bay', icon: '+', x: 81.5, y: 25, width: 8.5, height: 57,
    description: 'The shutter marks space for future cabinets and rooms.' },
  { id: 'vending', name: 'Vending Machine', icon: '▪', x: 90, y: 32, width: 9.5, height: 50,
    description: 'Rows of neon sodas glow behind the glass.' },
];

function hotspot(bounds, { id, label, action, marker, theme, art }) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = `hotspot ${theme ?? 'neutral'}`;
  button.dataset.action = action;
  button.dataset.id = id;
  button.setAttribute('aria-label', label);
  for (const [name, value] of Object.entries(bounds)) {
    button.style.setProperty(`--${name}`, `${value}%`);
  }
  if (art) {
    const cabinet = image(art);
    cabinet.className = 'cabinet-art';
    button.append(cabinet);
  }
  const tag = document.createElement('span');
  tag.textContent = marker;
  tag.className = 'hotspot-tag';
  tag.setAttribute('aria-hidden', 'true');
  button.append(tag);
  return button;
}

export function renderEnvironment(root, games) {
  const backdrop = image('assets/arcade.webp');
  backdrop.className = 'room-art';
  root.append(backdrop);
  for (const light of ceilingLights(412, 12)) {
    const particle = document.createElement('i');
    particle.className = 'particle';
    particle.style.left = `${light.x}%`;
    particle.style.top = `${light.y}%`;
    particle.style.animationDelay = `${light.delay}s`;
    root.append(particle);
  }
  for (const game of games) {
    if (!game.cabinet) continue;
    root.append(hotspot(game.cabinet, {
      id: game.id, label: `Inspect ${game.title} cabinet`, action: 'inspect',
      marker: game.title, theme: game.theme, art: game.cabinetArt,
    }));
  }
  for (const object of roomObjects) {
    const { id, name, icon, x, y, width, height } = object;
    root.append(hotspot({ x, y, width, height }, {
      id, label: `Explore ${name}`, action: 'explore', marker: icon,
    }));
  }
}
