import { test, expect } from "@playwright/test";
test("legal markers, bot strengths, undo, keyboard, restore and restart cancellation", async ({
  page,
}, info) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await page.locator('[data-square="e2"]').click();
  await expect(page.locator(".legal")).toHaveCount(2);
  await expect(page.locator('[data-square="e4"]')).toHaveClass(/legal/);
  await page.locator('[data-square="e4"]').click();
  await expect(page.locator(".move-row").first()).toContainText("e4");
  await expect(page.locator(".move-row").first()).not.toContainText("·", {
    timeout: 5000,
  });
  await page.reload();
  await expect(page.locator(".move-row")).toHaveCount(1);
  await page.getByRole("button", { name: /Ångra drag/ }).click();
  await expect(page.locator(".move-row")).toHaveCount(0);
  await page.locator('[data-square="a1"]').focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator('[data-square="b1"]')).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator(".legal")).toHaveCount(2);
  await page.keyboard.press("Escape");
  await expect(page.locator(".legal")).toHaveCount(0);
  for (const level of ["easy", "medium", "hard"]) {
    await page.getByRole("button", { name: /Nytt parti/ }).click();
    await page.locator(`input[value="${level}"]`).check();
    await page.getByRole("button", { name: "Börja spela" }).click();
    await page.locator('[data-square="e2"]').click();
    await page.locator('[data-square="e4"]').click();
    await expect(page.locator(".move-row").first()).not.toContainText("·", {
      timeout: 5000,
    });
  }
  await page.getByRole("button", { name: /Nytt parti/ }).click();
  await page.locator('input[value="b"]').check();
  await page.getByRole("button", { name: "Börja spela" }).click();
  await page.getByRole("button", { name: /Nytt parti/ }).click();
  await page.locator('input[value="w"]').check();
  await page.getByRole("button", { name: "Börja spela" }).click();
  await page.waitForTimeout(1400);
  await expect(page.locator(".move-row")).toHaveCount(0);
  await expect(page.locator("#status")).toHaveText("Din tur");
  await page.screenshot({
    path: `evidence/${info.project.name}.png`,
    fullPage: true,
  });
  expect(errors).toEqual([]);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
test("production service worker controls offline reload and bot play", async ({
  page,
  context,
}) => {
  await page.goto("/");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.reload();
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  expect(
    await page.evaluate(async () => {
      const cache = await caches.keys();
      return cache.length;
    }),
  ).toBeGreaterThan(0);
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator("#connection")).toContainText("Offline");
  await page.locator('[data-square="d2"]').click();
  await expect(page.locator(".legal")).toHaveCount(2);
  await page.locator('[data-square="d4"]').click();
  await expect(page.locator(".move-row").first()).not.toContainText("·", {
    timeout: 5000,
  });
  await context.setOffline(false);
});
test("capture markers, promotion choice and checkmate restoration", async ({
  page,
}) => {
  await page.goto("/");
  const seed = async (pgn: string) => {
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
  };
  await seed("1. a4 h5 2. a5 h4 3. a6 h3 4. axb7 hxg2");
  await page.locator('[data-square="b7"]').click();
  await expect(page.locator('[data-square="a8"]')).toHaveClass(/capture/);
  await page.locator('[data-square="a8"]').click();
  await expect(page.locator("#promotion-options button")).toHaveCount(4);
  await page.getByRole("button", { name: "springare", exact: true }).click();
  await expect(page.locator('[data-square="a8"]')).toHaveAttribute(
    "aria-label",
    /vit springare/,
  );
  await page.getByRole("button", { name: /Ångra drag/ }).click();
  await expect(page.locator('[data-square="b7"]')).toHaveAttribute(
    "aria-label",
    /vit bonde/,
  );
  await seed("1. f3 e5 2. g4 Qh4#");
  await expect(page.locator("#status")).toContainText("Schackmatt");
  await expect(page.locator('[data-square="e1"]')).toHaveClass(/check/);
  await expect(page.locator(".legal")).toHaveCount(0);
});
