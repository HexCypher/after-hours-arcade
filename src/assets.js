export function artwork(file) {
  return new URL(`../${file}`, import.meta.url).href;
}

export function image(file, alt = '') {
  const element = document.createElement('img');
  element.alt = alt;
  element.src = artwork(file);
  element.addEventListener('error', () => {
    console.warn('[arcade] Artwork unavailable', file);
    element.hidden = true;
  });
  return element;
}
