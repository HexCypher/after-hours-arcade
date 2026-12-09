// Seeded ambient light placement. Positions stay within the ceiling strip.
export function ceilingLights(seed, count) {
  let state = seed >>> 0;
  const next = () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
  return Array.from({ length: count }, (_, index) => ({
    x: 4 + (index + next() * 0.6) * (92 / count),
    y: 4 + next() * 10,
    delay: -next() * 12,
  }));
}
