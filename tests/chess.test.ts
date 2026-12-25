import { describe, it, expect } from "vitest";
import { Chess } from "chess.js";
import { chooseMove } from "../src/engine";
import { restore, serialize } from "../src/storage";
describe("rules used by the game", () => {
  it("castles, moves rook, and rejects castling through check", () => {
    let g = new Chess("r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1");
    g.move("O-O");
    expect(g.get("f1")?.type).toBe("r");
    g = new Chess("r3k2r/8/8/8/8/5r2/8/R3K2R w KQkq - 0 1");
    expect(g.moves()).not.toContain("O-O");
  });
  it("en passant removes the bypassed pawn", () => {
    const g = new Chess();
    for (const m of ["e4", "a6", "e5", "d5", "exd6"]) g.move(m);
    expect(g.get("d5")).toBeUndefined();
    expect(g.get("d6")?.color).toBe("w");
  });
  it("offers four promotions", () => {
    const g = new Chess("7k/P7/8/8/8/8/8/7K w - - 0 1");
    expect(
      g
        .moves({ verbose: true })
        .filter((m) => m.from === "a7")
        .map((m) => m.promotion)
        .sort(),
    ).toEqual(["b", "n", "q", "r"]);
    g.move({ from: "a7", to: "a8", promotion: "n" });
    expect(g.get("a8")?.type).toBe("n");
  });
  it("detects mate, stalemate, material, repetition and 50 moves", () => {
    const g = new Chess();
    for (const m of ["f3", "e5", "g4", "Qh4#"]) g.move(m);
    expect(g.isCheckmate()).toBe(true);
    expect(new Chess("7k/5Q2/6K1/8/8/8/8/8 b - - 0 1").isStalemate()).toBe(
      true,
    );
    expect(
      new Chess("7k/8/6K1/8/8/8/8/8 w - - 0 1").isInsufficientMaterial(),
    ).toBe(true);
    const r = new Chess();
    for (let i = 0; i < 2; i++)
      for (const m of ["Nf3", "Nf6", "Ng1", "Ng8"]) r.move(m);
    expect(r.isThreefoldRepetition()).toBe(true);
    expect(
      new Chess("7k/8/6K1/8/8/8/8/R7 w - - 100 80").isDrawByFiftyMoves(),
    ).toBe(true);
  });
  it("excludes pinned-piece moves exposing the king", () => {
    const g = new Chess("4r1k1/8/8/8/8/8/4R3/4K3 w - - 0 1");
    expect(
      g.moves({ square: "e2", verbose: true }).every((m) => m.to[0] === "e"),
    ).toBe(true);
  });
});
describe("bot", () => {
  for (const level of ["easy", "medium", "hard"] as const)
    it(`${level} returns a legal move, bounded and without mutating the game`, () => {
      const g = new Chess();
      g.move("e4");
      const before = g.pgn(),
        start = performance.now();
      const move = chooseMove(g, level, () => 0);
      expect(g.moves()).toContain(move?.san);
      expect(g.pgn()).toBe(before);
      expect(performance.now() - start).toBeLessThan(1800);
    });
  for (const level of ["medium", "hard"] as const)
    it(`${level} finds mate in one`, () => {
      const g = new Chess();
      for (const m of ["f3", "e5", "g4"]) g.move(m);
      expect(chooseMove(g, level)?.san).toBe("Qh4#");
    });
  it("returns no move in a finished game", () => {
    expect(
      chooseMove(new Chess("7k/5Q2/6K1/8/8/8/8/8 b - - 0 1"), "hard"),
    ).toBeNull();
  });
});
describe("storage", () => {
  it("roundtrips history and repetition", () => {
    const g = new Chess();
    for (let i = 0; i < 2; i++)
      for (const m of ["Nf3", "Nf6", "Ng1", "Ng8"]) g.move(m);
    const r = restore(serialize(g, { color: "b", level: "hard" }));
    expect(r.game.isThreefoldRepetition()).toBe(true);
    expect(r.settings.color).toBe("b");
  });
  it("recovers safely from corrupt or incompatible state", () => {
    for (const raw of [
      "{",
      "{}",
      '{"version":2}',
      JSON.stringify({
        version: 1,
        settings: { color: "w", level: "easy" },
        pgn: "1. nonsense",
      }),
    ]) {
      expect(restore(raw).invalid).toBe(true);
      expect(restore(raw).game.history()).toHaveLength(0);
    }
  });
});
