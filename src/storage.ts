import { Chess, type Color } from "chess.js";
import type { Level } from "./engine";
export type Settings = { color: Color; level: Level };
export const defaults: Settings = { color: "w", level: "medium" };
export function restore(raw: string | null): {
  game: Chess;
  settings: Settings;
  invalid: boolean;
} {
  try {
    if (!raw)
      return { game: new Chess(), settings: { ...defaults }, invalid: false };
    const data = JSON.parse(raw);
    if (
      data.version !== 1 ||
      !["w", "b"].includes(data.settings.color) ||
      !["easy", "medium", "hard"].includes(data.settings.level) ||
      typeof data.pgn !== "string"
    )
      throw Error();
    const game = new Chess();
    if (data.pgn) game.loadPgn(data.pgn);
    if (game.header().SetUp || game.header().FEN) throw Error();
    return { game, settings: data.settings, invalid: false };
  } catch {
    return { game: new Chess(), settings: { ...defaults }, invalid: true };
  }
}
export function serialize(game: Chess, settings: Settings) {
  return JSON.stringify({ version: 1, pgn: game.pgn(), settings });
}
