import { Chess, type Move } from "chess.js";
export type Level = "easy" | "medium" | "hard";
export const budgets: Record<Level, number> = {
  easy: 80,
  medium: 350,
  hard: 1000,
};
const value = { p: 100, n: 320, b: 335, r: 500, q: 900, k: 0 };
export function evaluate(g: Chess): number {
  let score = 0;
  for (const row of g.board())
    for (const p of row)
      if (p) {
        const file = p.square.charCodeAt(0) - 97,
          rank = Number(p.square[1]) - 1;
        const center = 3.5 - (Math.abs(file - 3.5) + Math.abs(rank - 3.5)) / 2;
        const advance = p.color === "w" ? rank : 7 - rank;
        const positional =
          p.type === "p"
            ? advance * 8 + center * 3
            : p.type === "k"
              ? -center * 8
              : center * 12;
        score += (p.color === "w" ? 1 : -1) * (value[p.type] + positional);
      }
  return score * (g.turn() === "w" ? 1 : -1);
}
const ordered = (g: Chess) =>
  g
    .moves({ verbose: true })
    .sort(
      (a, b) =>
        (b.captured ? value[b.captured] : 0) -
        (a.captured ? value[a.captured] : 0),
    );
export function chooseMove(
  g: Chess,
  level: Level,
  random = Math.random,
): Move | null {
  const legal = g.moves({ verbose: true });
  if (!legal.length || g.isGameOver()) return null;
  if (level === "easy") return legal[Math.floor(random() * legal.length)];
  const deadline = performance.now() + budgets[level];
  let nodes = 0;
  function search(
    depth: number,
    alpha: number,
    beta: number,
    ply: number,
  ): number {
    if ((++nodes & 31) === 0 && performance.now() > deadline)
      throw new Error("timeout");
    if (g.isCheckmate()) return -100000 + ply;
    if (g.isDraw()) return 0;
    if (!depth) return evaluate(g);
    for (const m of ordered(g)) {
      g.move(m);
      let v: number;
      try {
        v = -search(depth - 1, -beta, -alpha, ply + 1);
      } finally {
        g.undo();
      }
      if (v >= beta) return beta;
      if (v > alpha) alpha = v;
    }
    return alpha;
  }
  let best = legal[0];
  const maxDepth = level === "medium" ? 2 : 5;
  for (let depth = 1; depth <= maxDepth; depth++) {
    let candidate = best,
      score = -Infinity;
    try {
      const moves = ordered(g);
      moves.sort(
        (a, b) => Number(b.lan === best.lan) - Number(a.lan === best.lan),
      );
      for (const m of moves) {
        g.move(m);
        let v: number;
        try {
          v = -search(depth - 1, -Infinity, -score, 1);
        } finally {
          g.undo();
        }
        if (v > score) {
          score = v;
          candidate = m;
        }
      }
      best = candidate;
    } catch {
      break;
    }
    if (performance.now() > deadline) break;
  }
  return best;
}
