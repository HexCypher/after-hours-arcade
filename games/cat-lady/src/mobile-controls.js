// Screen-space input, with a radial dead zone and a circular speed limit.
export function joystickVector(dx, dy, radius = 42, deadZone = .14) {
  if (![dx, dy, radius, deadZone].every(Number.isFinite) || radius <= 0 || deadZone < 0 || deadZone >= 1) return { x: 0, y: 0 };
  const length = Math.hypot(dx, dy);
  if (length <= radius * deadZone) return { x: 0, y: 0 };
  const strength = (Math.min(1, length / radius) - deadZone) / (1 - deadZone);
  return { x: dx / length * strength, y: dy / length * strength };
}

export function createFloatingJoystick({ surface, container, base, thumb, canStart, onStart = () => {} }) {
  let pointer = null;
  let origin = { x: 0, y: 0 };
  let vector = { x: 0, y: 0 };
  const radius = 42;

  function clear() {
    const previous = pointer;
    pointer = null;
    vector = { x: 0, y: 0 };
    base.hidden = true;
    thumb.style.transform = 'translate(-50%, -50%)';
    if (previous !== null && surface.hasPointerCapture(previous)) surface.releasePointerCapture(previous);
  }

  function move(event) {
    if (event.pointerId !== pointer) return;
    event.preventDefault();
    const dx = event.clientX - origin.x, dy = event.clientY - origin.y;
    vector = joystickVector(dx, dy, radius);
    const length = Math.hypot(dx, dy), clamp = length > radius ? radius / length : 1;
    thumb.style.transform = `translate(-50%, -50%) translate(${dx * clamp}px, ${dy * clamp}px)`;
  }

  function start(event) {
    if (pointer !== null || event.button !== 0 || !canStart()) return;
    event.preventDefault();
    const bounds = container.getBoundingClientRect();
    origin = { x: event.clientX, y: event.clientY };
    base.style.left = `${origin.x - bounds.left}px`;
    base.style.top = `${origin.y - bounds.top}px`;
    base.hidden = false;
    pointer = event.pointerId;
    surface.setPointerCapture(pointer);
    onStart();
    move(event);
  }

  function end(event) { if (event.pointerId === pointer) clear(); }
  const listeners = { pointerdown: start, pointermove: move, pointerup: end, pointercancel: end, lostpointercapture: end };
  for (const [name, handler] of Object.entries(listeners)) surface.addEventListener(name, handler);
  return {
    read: () => ({ ...vector }),
    clear,
    dispose() {
      clear();
      for (const [name, handler] of Object.entries(listeners)) surface.removeEventListener(name, handler);
    },
  };
}

// Browser state is authoritative: only fullscreenchange changes the button state.
export function createFullscreenControl({ element, document: doc, onChange, onUnavailable }) {
  const isActive = () => doc.fullscreenElement === element || doc.webkitFullscreenElement === element;
  const sync = () => onChange(isActive());
  const unsupported = 'Fullscreen is not available in this browser. You can keep playing here.';
  let busy = false;
  async function toggle() {
    if (busy) return;
    const active = isActive();
    const operation = active ? doc.exitFullscreen || doc.webkitExitFullscreen : element.requestFullscreen || element.webkitRequestFullscreen;
    if (!operation || (!active && (doc.fullscreenEnabled === false || doc.webkitFullscreenEnabled === false))) {
      onUnavailable(unsupported);
      return;
    }
    busy = true;
    try {
      await operation.call(active ? doc : element);
      sync();
    } catch {
      onUnavailable('The browser could not open fullscreen. Try opening the game directly in your mobile browser.');
    } finally {
      busy = false;
    }
  }
  for (const event of ['fullscreenchange', 'webkitfullscreenchange']) doc.addEventListener(event, sync);
  sync();
  return { toggle, isActive };
}
