const key = 'after-hours:arcade:v1';

export function loadState() {
  try {
    const parsed = JSON.parse(localStorage.getItem(key));
    return { lastCabinet: typeof parsed?.lastCabinet === 'string' ? parsed.lastCabinet : null };
  } catch (error) {
    console.warn('[arcade] Local preferences could not be read', error);
    return { lastCabinet: null };
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(key, JSON.stringify(state));
  } catch (error) {
    console.warn('[arcade] Local preferences could not be saved', error);
  }
}
