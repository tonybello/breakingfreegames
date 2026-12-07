export function normalizeVector(x: number, y: number): { x: number; y: number } {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return { x: 0, y: 0 };
  const magnitude = Math.hypot(x, y);
  if (magnitude < 0.12) return { x: 0, y: 0 };
  if (magnitude > 1) return { x: x / magnitude, y: y / magnitude };
  return { x, y };
}

export function combineAxes(
  keyboard: { x: number; y: number },
  pointer: { x: number; y: number },
): { x: number; y: number } {
  return normalizeVector(keyboard.x + pointer.x, keyboard.y + pointer.y);
}
