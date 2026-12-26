import { test, expect } from "@playwright/test";
test("expanded board fallback fits viewports, restores focus and keeps promotion and game", async ({
  page,
}, info) => {
  await page.addInitScript(() => {
    HTMLElement.prototype.requestFullscreen = () =>
      Promise.reject(new Error("unavailable"));
  });
  await page.goto("./");
  await page.evaluate(() =>
    localStorage.setItem(
      "simplechess",
      JSON.stringify({
        version: 1,
        pgn: "1. a4 h5 2. a5 h4 3. a6 h3 4. axb7 hxg2",
        settings: { color: "w", level: "hard" },
      }),
    ),
  );
  await page.reload();
  const saved = await page.evaluate(() => localStorage.getItem("simplechess"));
  await page.getByRole("button", { name: "Helskärm", exact: true }).click();
  await expect(page.locator("#exit-fullscreen")).toBeFocused();
  for (const [width, height] of [
    [375, 667],
    [844, 390],
    [1360, 1000],
  ]) {
    await page.setViewportSize({ width, height });
    const r = await page.locator(".board-frame").boundingBox();
    expect(r!.x).toBeGreaterThanOrEqual(0);
    expect(r!.y).toBeGreaterThanOrEqual(0);
    expect(r!.x + r!.width).toBeLessThanOrEqual(width);
    expect(r!.y + r!.height).toBeLessThanOrEqual(height);
    expect(Math.abs(r!.width - r!.height)).toBeLessThan(1);
    await page.screenshot({
      path: `evidence/fullscreen-${info.project.name}-${width}x${height}.png`,
    });
  }
  expect(await page.evaluate(() => localStorage.getItem("simplechess"))).toBe(
    saved,
  );
  await page.locator('[data-square="b7"]').click();
  await page.locator('[data-square="a8"]').click();
  await expect(page.locator("#promotion-dialog")).toBeVisible();
  await page.getByRole("button", { name: "springare", exact: true }).click();
  await expect(page.locator('[data-square="a8"]')).toHaveAttribute(
    "aria-label",
    /vit springare/,
  );
  await page.locator("#exit-fullscreen").click();
  await expect(page.locator("#fullscreen")).toBeFocused();
  await expect(page.locator("#bot-level")).toHaveText("Svårighetsgrad: Skarp");
  await page.locator("#fullscreen").click();
  await page.keyboard.press("Escape");
  await expect(page.locator("body")).not.toHaveClass(/board-expanded/);
  await page.reload();
  await expect(page.locator('[data-square="a8"]')).toHaveAttribute(
    "aria-label",
    /vit springare/,
  );
});
test("fullscreen board follows the chosen theme", async ({ page }, info) => {
  await page.addInitScript(() => {
    HTMLElement.prototype.requestFullscreen = () =>
      Promise.reject(new Error("unavailable"));
  });
  const prefix = process.env.PAGES_BUILD ? "pages-" : "";
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("./");
  await page.getByRole("radio", { name: "Mörkt" }).click();
  await page.getByRole("button", { name: "Helskärm", exact: true }).click();
  const backdrop = () =>
    page.locator("#app").evaluate((n) => getComputedStyle(n).backgroundColor);
  expect(await backdrop()).toBe("rgb(20, 37, 31)");
  await expect(page.locator("#exit-fullscreen")).toBeVisible();
  await page.screenshot({
    path: `evidence/${prefix}theme-dark-fullscreen-${info.project.name}.png`,
  });
  await page.locator("#exit-fullscreen").click();
  await page.getByRole("radio", { name: "Ljust" }).click();
  await page.emulateMedia({ colorScheme: "dark" });
  await page.getByRole("button", { name: "Helskärm", exact: true }).click();
  expect(await backdrop()).toBe("rgb(245, 242, 234)");
  await page.screenshot({
    path: `evidence/${prefix}theme-light-fullscreen-${info.project.name}.png`,
  });
});
test("native fullscreen exits synchronize the board toggle", async ({
  page,
}) => {
  await page.goto("./");
  await page.locator("#fullscreen").click();
  await expect(page.locator("body")).toHaveClass(/board-expanded/);
  const native = await page.evaluate(() => !!document.fullscreenElement);
  if (native) await page.evaluate(() => document.exitFullscreen());
  else await page.locator("#exit-fullscreen").click();
  await expect(page.locator("body")).not.toHaveClass(/board-expanded/);
  await expect(page.locator("#fullscreen")).toHaveAttribute(
    "aria-expanded",
    "false",
  );
  await expect(page.locator("#fullscreen")).toBeFocused();
});
test("system theme changes live and dark board remains playable", async ({
  page,
}, info) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("./");
  const background = () =>
    page.evaluate(
      () => getComputedStyle(document.documentElement).backgroundColor,
    );
  expect(await background()).toBe("rgb(245, 242, 234)");
  await page.emulateMedia({ colorScheme: "dark" });
  await expect.poll(background).toBe("rgb(20, 37, 31)");
  expect(
    await page.locator('meta[name="theme-color"]').getAttribute("content"),
  ).toBe("#14251f");
  await page.locator('[data-square="e2"]').click();
  await expect(page.locator(".legal")).toHaveCount(2);
  await page.screenshot({
    path: `evidence/${process.env.LIVE_URL ? "live-" : process.env.PAGES_BUILD ? "pages-" : ""}dark-${info.project.name}.png`,
    fullPage: true,
  });
  await page.locator('[data-square="e4"]').click();
  await expect(page.locator(".move-row").first()).not.toContainText("·");
  await expect(page.locator(".last")).toHaveCount(2);
  await page.getByRole("button", { name: /Nytt parti/ }).click();
  expect(
    await page
      .locator("dialog[open]")
      .evaluate((n) => getComputedStyle(n).backgroundColor),
  ).toBe("rgb(30, 50, 42)");
  await page.getByRole("button", { name: "Tillbaka", exact: true }).click();
  await page.emulateMedia({ colorScheme: "light" });
  await expect.poll(background).toBe("rgb(245, 242, 234)");
  await expect(page.locator(".move-row")).toHaveCount(1);
});
test("theme switcher: system default, manual choice, persistence and no overflow", async ({
  page,
}, info) => {
  const prefix = process.env.LIVE_URL
    ? "live-"
    : process.env.PAGES_BUILD
      ? "pages-"
      : "";
  const scheme = () =>
    page.evaluate(() => document.documentElement.dataset.scheme);
  const bg = () =>
    page.evaluate(
      () => getComputedStyle(document.documentElement).backgroundColor,
    );
  const meta = () =>
    page.locator('meta[name="theme-color"]').getAttribute("content");
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("./");
  await expect(page.getByRole("radio", { name: "System" })).toHaveAttribute(
    "aria-checked",
    "true",
  );
  expect(await scheme()).toBe("dark");
  await page.emulateMedia({ colorScheme: "light" });
  await expect.poll(scheme).toBe("light");
  expect(await meta()).toBe("#203d36");
  await page.getByRole("radio", { name: "Mörkt" }).click();
  expect(await scheme()).toBe("dark");
  expect(await meta()).toBe("#14251f");
  expect(await bg()).toBe("rgb(20, 37, 31)");
  await page.reload();
  expect(await scheme()).toBe("dark");
  await expect(page.getByRole("radio", { name: "Mörkt" })).toHaveAttribute(
    "aria-checked",
    "true",
  );
  await page.emulateMedia({ colorScheme: "dark" });
  await page.getByRole("radio", { name: "Ljust" }).click();
  expect(await scheme()).toBe("light");
  await page.reload();
  expect(await scheme()).toBe("light");
  await page.screenshot({
    path: `evidence/${prefix}theme-light-forced-${info.project.name}.png`,
    fullPage: true,
  });
  await page.getByRole("radio", { name: "System" }).click();
  await expect.poll(scheme).toBe("dark");
  await page.reload();
  expect(
    await page.evaluate(() => localStorage.getItem("simplechess-theme")),
  ).toBeNull();
  for (const mode of ["light", "dark"] as const) {
    await page
      .getByRole("radio", { name: mode === "light" ? "Ljust" : "Mörkt" })
      .click();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
});
test("calm bot pacing, animated moves and cancellation during response delay", async ({
  page,
}) => {
  await page.goto("./");
  await page.getByRole("button", { name: /Nytt parti/ }).click();
  await page.locator('input[value="easy"]').check();
  await page.getByRole("button", { name: "Börja spela" }).click();
  await page.evaluate(() => {
    const samples = { human: 0, bot: 0 };
    Object.assign(window, { pacingSamples: samples });
    document.addEventListener(
      "click",
      (event) => {
        if (
          (event.target as HTMLElement).closest('[data-square="e4"]') &&
          !samples.human
        )
          samples.human = performance.now();
      },
      { capture: true },
    );
    new MutationObserver(() => {
      const text = document.querySelector("#history")!.textContent!;
      if (
        text.includes("e4") &&
        samples.human &&
        !text.includes("·") &&
        !samples.bot
      )
        samples.bot = performance.now();
    }).observe(document.querySelector("#history")!, {
      childList: true,
      subtree: true,
    });
  });
  const play = async () => {
    await page.locator('[data-square="e2"]').click();
    await page.locator('[data-square="e4"]').click();
  };
  await play();
  await page.waitForTimeout(200);
  await expect(page.locator(".move-row").first()).toContainText("·");
  await expect(page.locator("body")).toHaveClass(/thinking/);
  expect(
    await page
      .locator(".sprite")
      .first()
      .evaluate((n) => getComputedStyle(n).transitionDuration),
  ).toBe("0.5s, 0.5s, 0.5s");
  await expect(page.locator(".move-row").first()).not.toContainText("·");
  const elapsed = await page.evaluate(() => {
    const s = (
      window as unknown as { pacingSamples: { human: number; bot: number } }
    ).pacingSamples;
    return s.bot - s.human;
  });
  expect(elapsed).toBeGreaterThanOrEqual(700);
  expect(elapsed).toBeLessThan(2500);
  expect(
    await page
      .locator(".sprite")
      .evaluateAll((nodes) =>
        nodes.some((n) =>
          n.getAnimations().some((a) => a.playState === "running"),
        ),
      ),
  ).toBe(true);
  await page.getByRole("button", { name: /Ångra drag/ }).click();
  for (const action of ["undo", "restart"]) {
    await play();
    await expect(page.locator("#status")).toHaveText(
      "Boten förbereder sitt drag…",
    );
    if (action === "undo")
      await page.getByRole("button", { name: /Ångra drag/ }).click();
    else {
      await page.getByRole("button", { name: /Nytt parti/ }).click();
      await page.getByRole("button", { name: "Börja spela" }).click();
    }
    await page.waitForTimeout(900);
    await expect(page.locator(".move-row")).toHaveCount(0);
    await expect(page.locator("#status")).toHaveText("Din tur");
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(
    await page
      .locator(".sprite")
      .first()
      .evaluate((n) => getComputedStyle(n).transitionDuration),
  ).toBe("0s");
});
test("manifest, assets, home link and service worker stay within build base", async ({
  page,
}) => {
  const base = process.env.LIVE_URL
    ? new URL(process.env.LIVE_URL).pathname
    : process.env.PAGES_BUILD
      ? "/simplechess/"
      : "/";
  await page.goto("./");
  expect(await page.evaluate(() => window.isSecureContext)).toBe(true);
  if (process.env.LIVE_URL) {
    expect(new URL(page.url()).protocol).toBe("https:");
    const source = await (await page.request.get("./source.json")).json();
    expect(source.source_sha).toBe(process.env.DEPLOYED_SOURCE_SHA);
  }
  await expect(page.locator(".brand")).toHaveAttribute("href", base);
  const manifestURL = await page
    .locator('link[rel="manifest"]')
    .getAttribute("href");
  expect(manifestURL).toBe(`${base}manifest.webmanifest`);
  const manifest = await (await page.request.get(manifestURL!)).json();
  expect(manifest.start_url).toBe(base);
  expect(manifest.scope).toBe(base);
  for (const icon of manifest.icons) {
    expect(icon.src.startsWith(base)).toBe(true);
    expect((await page.request.get(icon.src)).ok()).toBe(true);
  }
  const scope = await page.evaluate(
    async () => (await navigator.serviceWorker.ready).scope,
  );
  expect(new URL(scope).pathname).toBe(base);
  await page.locator(".brand").click();
  await expect(page).toHaveURL(new RegExp(`${base}$`));
});
test("legal markers, bot strengths, undo, keyboard, restore and restart cancellation", async ({
  page,
}, info) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("./");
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
  await expect(page.locator(".empty-history p")).toHaveText(/börjar\s+med/);
  await expect(page.locator("#status")).toHaveText("Din tur");
  await page.screenshot({
    path: `evidence/${process.env.LIVE_URL ? "live-" : process.env.PAGES_BUILD ? "pages-" : ""}${info.project.name}.png`,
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
  await page.goto("./");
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
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("./");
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

test("difficulty stays visible through new games, cancellation and saved games", async ({
  page,
}) => {
  await page.goto("./");
  await expect(page.locator("#bot-level")).toHaveText("Svårighetsgrad: Klurig");
  await expect(page.locator(".difficulty")).toHaveCount(0);
  await expect(page.locator(".playerline > div").first()).toContainText(
    "Svårighetsgrad: Klurig",
  );
  for (const [level, name] of [
    ["easy", "Lugn"],
    ["medium", "Klurig"],
    ["hard", "Skarp"],
  ]) {
    await page.getByRole("button", { name: /Nytt parti/ }).click();
    await page.locator(`input[value="${level}"]`).check();
    await page.getByRole("button", { name: "Börja spela" }).click();
    await expect(page.locator("#bot-level")).toHaveText(
      `Svårighetsgrad: ${name}`,
    );
    await page.locator(`[data-square="e2"]`).click();
    await page.locator(`[data-square="e4"]`).click();
    await expect(page.locator(".move-row").first()).not.toContainText("·");
    await page.reload();
    await expect(page.locator("#bot-level")).toHaveText(
      `Svårighetsgrad: ${name}`,
    );
    await expect(page.locator(".move-row")).toHaveCount(1);
    await page.getByRole("button", { name: /Nytt parti/ }).click();
    await expect(page.locator(`input[value="${level}"]`)).toBeChecked();
    await page
      .locator(`input[value="${level === "easy" ? "hard" : "easy"}"]`)
      .check();
    await page.getByRole("button", { name: "Tillbaka", exact: true }).click();
    await expect(page.locator("#bot-level")).toHaveText(
      `Svårighetsgrad: ${name}`,
    );
  }
});

test("board fits common phone viewports and aside aligns with desktop board", async ({
  page,
}, info) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("./");
  for (const [width, height] of [
    [320, 568],
    [375, 667],
    [390, 844],
    [760, 1024],
    [1024, 768],
    [1360, 1000],
  ]) {
    await page.setViewportSize({ width, height });
    const layout = await page.evaluate(() => {
      const rect = (selector: string) => {
        const r = document.querySelector(selector)!.getBoundingClientRect();
        return {
          top: r.top,
          bottom: r.bottom,
          width: r.width,
          height: r.height,
        };
      };
      return {
        board: rect(".board-frame"),
        aside: rect("aside"),
        difficulty: rect("#bot-level"),
        overflow: document.documentElement.scrollWidth > innerWidth,
      };
    });
    expect(layout.overflow).toBe(false);
    expect(Math.abs(layout.board.width - layout.board.height)).toBeLessThan(1);
    if (width <= 390) {
      expect(layout.board.bottom + 5).toBeLessThanOrEqual(height);
      expect(layout.difficulty.top).toBeGreaterThan(0);
      expect(layout.difficulty.bottom).toBeLessThan(layout.board.top);
    }
    if (width > 760)
      expect(Math.abs(layout.aside.top - layout.board.top)).toBeLessThan(1);
    await info.attach(`layout-${width}x${height}`, {
      body: JSON.stringify(layout, null, 2),
      contentType: "application/json",
    });
    if ([375, 390, 1360].includes(width))
      await page.screenshot({
        path: `evidence/${process.env.PAGES_BUILD ? "pages-" : ""}layout-${info.project.name}-${width}x${height}.png`,
        fullPage: true,
      });
  }
});
