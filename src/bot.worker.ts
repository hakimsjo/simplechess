import { Chess } from "chess.js";
import { chooseMove, type Level } from "./engine";
self.onmessage = (
  event: MessageEvent<{ pgn: string; level: Level; id: number }>,
) => {
  const { pgn, level, id } = event.data;
  try {
    const game = new Chess();
    if (pgn) game.loadPgn(pgn);
    const m = chooseMove(game, level);
    self.postMessage({
      id,
      move: m ? { from: m.from, to: m.to, promotion: m.promotion } : null,
    });
  } catch {
    self.postMessage({ id, error: true });
  }
};
