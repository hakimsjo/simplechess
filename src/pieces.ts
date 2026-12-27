import type { PieceSymbol, Color } from "chess.js";
// Original vector silhouettes, rendered locally without fonts or external assets.
const shapes: Record<PieceSymbol, string> = {
  p: '<circle cx="30" cy="15" r="7"/><path d="M26 23h8l3 17H23zM20 43h20l3 7H17z"/>',
  r: '<path d="M18 10h6v7h4v-7h4v7h4v-7h6v15l-6 4 2 13H22l2-13-6-4zM19 44h22l3 6H16z"/>',
  n: '<path d="m21 41 3-12-9 3-3-7 12-15 13 3 8 15-6 14zM18 44h25l3 6H15z"/><path d="m24 10-1-6 8 8"/><circle cx="27" cy="20" r="1.7" fill="currentColor" stroke="none"/>',
  b: '<path d="M30 7c-4 5-12 11-11 17 0 5 5 8 7 9l-5 9h18l-5-9c4-3 7-6 7-10 0-5-6-11-11-16zM19 44h22l3 6H16z"/><path d="m32 15-7 10" fill="none"/>',
  q: '<path d="m16 20 6 6 8-12 8 12 6-6-5 22H21zM18 44h24l3 6H15z"/><circle cx="15" cy="17" r="3"/><circle cx="30" cy="10" r="3"/><circle cx="45" cy="17" r="3"/>',
  k: '<path d="M27 8h6v5h5v5h-5v7h-6v-7h-5v-5h5zM21 25q9-7 18 0l-3 17H24zM19 44h22l3 6H16z"/>',
};
export const pieceName = {
  p: "bonde",
  r: "torn",
  n: "springare",
  b: "löpare",
  q: "dam",
  k: "kung",
} as const satisfies Record<PieceSymbol, string>;
export function svg(type: PieceSymbol, color: Color) {
  return `<svg viewBox="0 0 60 60" aria-hidden="true" class="piece ${color}"><g fill="${color === "w" ? "#fffcf2" : "#243b35"}" stroke="${color === "w" ? "#455b51" : "#0f2722"}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${shapes[type]}</g></svg>`;
}
