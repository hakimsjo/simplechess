import { test, expect, type Page } from "@playwright/test";

async function seed(page: Page, pgn: string) {
  await page.evaluate(
    (pgn) =>
      localStorage.setItem(
        "simplechess",
        JSON.stringify({
          version: 1,
          pgn,
          settings: { color: "w", level: "hard" },
        }),
      ),
    pgn,
  );
  await page.reload();
}

test("switches the complete interface live and persists without changing the game", async ({
  page,
}, info) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("./");
  await expect(page.locator("html")).toHaveAttribute("lang", "sv");
  await expect(page.locator("footer, #offline-state")).toHaveCount(0);
  await page.locator('[data-square="e2"]').click();
  await page.getByLabel("Språk", { exact: true }).selectOption("en");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page).toHaveTitle("Simplechess · A moment of chess");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "A moment of chess.",
  );
  await expect(
    page.getByRole("radiogroup", { name: "Appearance" }),
  ).toBeVisible();
  await expect(
    page.getByRole("radio", { name: "Dark", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("group", { name: /^Chessboard\./ }),
  ).toBeVisible();
  await expect(page.locator('[data-square="e2"]')).toHaveAttribute(
    "aria-label",
    "e2, white pawn",
  );
  await expect(page.locator('[data-square="e4"]')).toHaveAttribute(
    "aria-label",
    "e4, empty, legal move",
  );
  await expect(page.locator("#bot-level")).toHaveText("Difficulty: Clever");
  await expect(page.locator("#status")).toHaveText("Your turn");
  await expect(page.locator("#move-count")).toHaveText("0 moves");
  await page.locator('[data-square="e4"]').click();
  await expect(page.locator(".move-row").first()).not.toContainText("·");
  await expect(page.locator("#move-count")).toHaveText("1 move");
  const saved = await page.evaluate(() => localStorage.getItem("simplechess"));
  await page.getByLabel("Language", { exact: true }).selectOption("sv");
  await expect(page.locator("#status")).toHaveText("Din tur");
  expect(await page.evaluate(() => localStorage.getItem("simplechess"))).toBe(
    saved,
  );
  await page.getByLabel("Språk", { exact: true }).selectOption("en");
  await page.reload();
  await expect(page.getByLabel("Language", { exact: true })).toHaveValue("en");
  await expect(page.locator(".move-row")).toHaveCount(1);
  await page.getByRole("button", { name: /New game/ }).click();
  await expect(
    page.getByRole("heading", { name: "Time for a new game?" }),
  ).toBeVisible();
  await expect(
    page.getByRole("group", { name: "Choose your challenge" }),
  ).toContainText("Searches deeper, up to 1 s");
  await page.getByRole("button", { name: "Back", exact: true }).click();
  await page.getByText("How to play & install", { exact: true }).click();
  await expect(page.locator(".help")).toContainText(
    "Escape clears the selection.",
  );
  await expect(page.locator("#install-help")).toContainText(
    "Install using your browser",
  );
  for (const [width, height] of [
    [320, 568],
    [375, 667],
    [390, 844],
    [760, 1024],
    [1024, 768],
    [1360, 1000],
  ]) {
    await page.setViewportSize({ width, height });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    const board = await page.locator(".board-frame").boundingBox();
    if (width <= 390)
      expect(board!.y + board!.height + 5).toBeLessThanOrEqual(height);
    if ([375, 1360].includes(width))
      await page.screenshot({
        path: `evidence/${process.env.PAGES_BUILD ? "pages-" : ""}english-${info.project.name}-${width}.png`,
        fullPage: true,
      });
  }
  expect(errors).toEqual([]);
});

test("English promotion, checkmate, restoration warnings and bot failure are translated", async ({
  page,
}) => {
  await page.goto("./");
  await page.getByLabel("Språk", { exact: true }).selectOption("en");
  await seed(page, "1. a4 h5 2. a5 h4 3. a6 h3 4. axb7 hxg2");
  await page.locator('[data-square="b7"]').click();
  await page.locator('[data-square="a8"]').click();
  await expect(
    page.getByRole("heading", { name: "Choose your new piece" }),
  ).toBeVisible();
  for (const name of ["queen", "rook", "bishop", "knight"])
    await expect(page.getByRole("button", { name, exact: true })).toBeVisible();
  await page.getByRole("button", { name: "knight", exact: true }).click();
  await expect(page.locator('[data-square="a8"]')).toHaveAttribute(
    "aria-label",
    /white knight/,
  );
  await seed(page, "1. f3 e5 2. g4 Qh4#");
  await expect(page.locator("#status")).toHaveText("Checkmate. Well played!");
  await expect(page.locator("#turn-label")).toHaveText("GAME OVER");
  await expect(page.locator('[data-square="e1"]')).toHaveAttribute(
    "aria-label",
    "e1, white king, check",
  );
  await page.evaluate(() => localStorage.setItem("simplechess", "broken"));
  await page.reload();
  await expect(page.locator("#notice")).toHaveText(
    "The saved game could not be read. A new game has been created.",
  );
  await page.addInitScript(() => {
    window.Worker = class {
      constructor() {
        throw new Error("unavailable");
      }
    } as unknown as typeof Worker;
  });
  await page.reload();
  await page.locator('[data-square="e2"]').click();
  await page.locator('[data-square="e4"]').click();
  await expect(page.locator("#status")).toHaveText("The bot needs a restart");
});

test("language stays usable with blocked storage", async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.getItem = () => {
      throw new Error("blocked");
    };
    Storage.prototype.setItem = () => {
      throw new Error("blocked");
    };
  });
  await page.goto("./");
  await page.getByLabel("Språk", { exact: true }).selectOption("en");
  await expect(page.locator("#status")).toHaveText("Your turn");
  await expect(page.locator("#notice")).toContainText(
    "Your language choice could not be saved.",
  );
  await page.locator('[data-square="e2"]').click();
  await page.locator('[data-square="e4"]').click();
  await expect(page.locator("#notice")).toContainText(
    "The browser cannot save your game.",
  );
});

test("English install manifest and offline reload work without the footer", async ({
  page,
  context,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("./");
  await page.getByLabel("Språk", { exact: true }).selectOption("en");
  const href = await page.locator('link[rel="manifest"]').getAttribute("href");
  const manifest = await (await page.request.get(href!)).json();
  expect(manifest.lang).toBe("en");
  expect(manifest.description).toBe(
    "Play chess at your own pace, even offline.",
  );
  const base = process.env.PAGES_BUILD ? "/simplechess/" : "/";
  expect(manifest.start_url).toBe(base);
  expect(manifest.scope).toBe(base);
  expect(manifest.id).toBe(base);
  for (const icon of manifest.icons)
    expect((await page.request.get(icon.src)).ok()).toBe(true);
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.reload();
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator("#connection")).toHaveText(
    "Offline · keep playing",
  );
  await expect(page.locator("footer")).toHaveCount(0);
  await page.getByLabel("Language", { exact: true }).selectOption("sv");
  await expect(page.locator("#connection")).toHaveText(
    "Offline · spela vidare",
  );
  await page.getByLabel("Språk", { exact: true }).selectOption("en");
  await page.locator('[data-square="d2"]').click();
  await page.locator('[data-square="d4"]').click();
  await expect(page.locator(".move-row").first()).not.toContainText("·");
  await context.setOffline(false);
  await expect(page.locator("#connection")).toHaveText("Just you & the board");
  expect(errors).toEqual([]);
});
