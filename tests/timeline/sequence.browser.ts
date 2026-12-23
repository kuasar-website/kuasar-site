import { expect, test, type Page } from "@playwright/test";

const routes = { en: "/en/timeline", tr: "/tr/zaman-cizelgesi" } as const;

/** Resolves to true once the page has downloaded the library. `scrollerProxy` is a name only
    ScrollTrigger itself contains; the page's own code never mentions it. */
function watchForLibrary(page: Page) {
  const bodies: Promise<boolean>[] = [];

  page.on("response", (response) => {
    if (response.request().resourceType() !== "script") return;
    bodies.push(
      response.text().then(
        (text) => text.includes("scrollerProxy"),
        () => false,
      ),
    );
  });

  return async () => (await Promise.all(bodies)).some(Boolean);
}

const trackX = (page: Page) =>
  page
    .locator("[data-timeline-stage] ol")
    .evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m41);

for (const [locale, route] of Object.entries(routes)) {
  test(`${locale}: scrolling down moves the list into the past, and back`, async ({ page }) => {
    const loaded = watchForLibrary(page);

    await page.goto(route);
    await expect(page.locator('[data-sequence="on"]')).toHaveCount(1);
    await expect(page.locator(".pin-spacer")).toHaveCount(1);
    expect(await loaded()).toBe(true);

    await page.mouse.wheel(0, 900);
    await expect.poll(() => trackX(page)).toBeLessThan(-300);
    const middle = await trackX(page);
    // The stage is held: its top stays on screen while the list moves.
    const top = await page.locator("[data-timeline-stage]").evaluate((el) => el.getBoundingClientRect().top);
    expect(top).toBeGreaterThanOrEqual(0);

    await page.mouse.wheel(0, -600);
    await expect.poll(() => trackX(page)).toBeGreaterThan(middle + 100);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });

  test(`${locale}: the keyboard reaches every entry while the sequence runs`, async ({ page }) => {
    await page.goto(route);
    await expect(page.locator(".pin-spacer")).toHaveCount(1);

    const entries = page.locator("[data-timeline-stage] li");
    const inView = (index: number) =>
      entries.nth(index).evaluate((el) => {
        const box = el.getBoundingClientRect();

        return box.left >= 0 && box.left < innerWidth && box.top >= 0 && box.top < innerHeight;
      });

    await page.locator('[data-timeline-stage] [role="region"]').focus();
    for (let index = 0; index < 8; index++) {
      await page.keyboard.press("Tab");
      await expect(entries.nth(index)).toBeFocused();
      await expect.poll(() => inView(index)).toBe(true);
    }

    await entries.last().focus();
    await expect(entries.last()).toBeFocused();
    await expect.poll(() => entries.last().evaluate((el) => el.getBoundingClientRect().right <= innerWidth)).toBe(true);
    await expect(page.locator(".pin-spacer")).toHaveCount(1);

    const before = await page.evaluate(() => scrollY);
    await page.keyboard.press("ArrowLeft");
    await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(before);
  });

  for (const mode of ["phone", "reduced motion", "fragment", "short window"] as const) {
    test(`${locale}: ${mode} keeps the plain strip and downloads no library`, async ({ page }) => {
      const loaded = watchForLibrary(page);

      if (mode === "phone") await page.setViewportSize({ width: 390, height: 844 });
      if (mode === "short window") await page.setViewportSize({ width: 1280, height: 200 });
      if (mode === "reduced motion") await page.emulateMedia({ reducedMotion: "reduce" });

      await page.goto(route + (mode === "fragment" ? "#timeline-entry-fixture-3" : ""));
      await page.waitForLoadState("networkidle");

      await expect(page.locator("[data-sequence]")).toHaveCount(0);
      await expect(page.locator(".pin-spacer")).toHaveCount(0);
      await expect(page.locator('[data-timeline-stage] [role="region"]')).toHaveCSS("overflow-x", "auto");
      await expect(page.locator("[data-timeline-stage] li")).toHaveCount(50);
      expect(await loaded()).toBe(false);
    });
  }

  test(`${locale}: a visitor who scrolls on before the library arrives keeps the plain strip`, async ({ page }) => {
    let release = () => {};
    let asked = () => {};
    const held = new Promise<void>((resolve) => (release = resolve));
    const requested = new Promise<void>((resolve) => (asked = resolve));

    await page.route("**/_next/static/chunks/**", async (route) => {
      const response = await route.fetch();

      if ((await response.text()).includes("scrollerProxy")) {
        asked();
        await held;
      }
      await route.fulfill({ response });
    });
    // Not "load": a browser may hold that event until the delayed script arrives.
    await page.goto(route, { waitUntil: "domcontentloaded" });
    await requested;
    await page.evaluate(() => window.scrollTo(0, 600));
    release();
    await page.waitForLoadState("networkidle");

    await expect(page.locator(".pin-spacer")).toHaveCount(0);
    await expect(page.locator("[data-sequence]")).toHaveCount(0);
    expect(await page.evaluate(() => scrollY)).toBe(600);
  });

  test(`${locale}: turning reduced motion on mid-visit gives the plain strip back`, async ({ page }) => {
    await page.goto(route);
    await expect(page.locator(".pin-spacer")).toHaveCount(1);
    const plain = locale === "tr" ? /sağa kaydırın/ : /Scroll right/;

    await expect(page.locator('[id$="-instructions"]')).not.toHaveText(plain);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(page.locator(".pin-spacer")).toHaveCount(0);
    await expect(page.locator("[data-sequence]")).toHaveCount(0);
    await expect(page.locator("[data-timeline-stage] ol")).toHaveCSS("transform", "none");
    await expect(page.locator('[data-timeline-stage] [role="region"]')).toHaveCSS("overflow-x", "auto");
    await expect(page.locator('[id$="-instructions"]')).toHaveText(plain);

    await page.emulateMedia({ reducedMotion: "no-preference" });
    await expect(page.locator(".pin-spacer")).toHaveCount(1);
  });

  test(`${locale}: without JavaScript the plain page is whole`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
    const page = await context.newPage();

    await page.goto(route);
    await expect(page.locator("[data-timeline-stage] li")).toHaveCount(50);
    await expect(page.locator('[data-timeline-stage] [role="region"]')).toHaveCSS("overflow-x", "auto");
    await context.close();
  });
}
