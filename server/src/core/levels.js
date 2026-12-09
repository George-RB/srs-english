export const LEVELS = Object.freeze(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']);

export function isValidLevel(level) {
  return LEVELS.includes(level);
}