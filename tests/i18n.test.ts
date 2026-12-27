import { afterEach, describe, expect, it, vi } from "vitest";
import { english, persistLanguage, readLanguage, translate } from "../src/i18n";

afterEach(() => vi.unstubAllGlobals());
describe("language preferences and messages", () => {
  it("keeps Swedish as default, rejects unknown values and restores English", () => {
    for (const [saved, expected] of [
      [null, "sv"],
      ["fr", "sv"],
      ["en", "en"],
      ["sv", "sv"],
    ]) {
      vi.stubGlobal("localStorage", { getItem: () => saved });
      expect(readLanguage()).toBe(expected);
    }
  });
  it("persists independently of saved games", () => {
    const setItem = vi.fn();
    vi.stubGlobal("localStorage", { setItem });
    expect(persistLanguage("en")).toBe(true);
    expect(setItem).toHaveBeenCalledExactlyOnceWith(
      "simplechess-language",
      "en",
    );
  });
  it("handles unavailable storage", () => {
    vi.stubGlobal("localStorage", {
      getItem() {
        throw new Error("blocked");
      },
      setItem() {
        throw new Error("blocked");
      },
    });
    expect(readLanguage()).toBe("sv");
    expect(persistLanguage("en")).toBe(false);
  });
  it("keeps interpolation complete in both languages", () => {
    for (const [source, target] of Object.entries(english)) {
      expect(target.length).toBeGreaterThan(0);
      expect(target.match(/\{\w+\}/g) ?? []).toEqual(
        source.match(/\{\w+\}/g) ?? [],
      );
    }
    expect(translate("en", "Svårighetsgrad: {level}", { level: "Sharp" })).toBe(
      "Difficulty: Sharp",
    );
    expect(translate("sv", "{count} drag", { count: 3 })).toBe("3 drag");
  });
});
