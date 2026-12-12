import { expect, test } from "@playwright/test";

for (const locale of ['en', 'tr']) {
  for (const width of [320, 390, 1280]) {
    test(`${locale}: static identity and both actions at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(`/${locale}`);
      await expect(page.getByRole('heading', { name: 'KUASAR', level: 1 })).toBeVisible();
      await expect(page.getByRole('region', { name: 'KUASAR' }).getByText('Koç University Association of Space & Rocketry')).toBeVisible();
      const logo = page.locator('h1 svg');
      const box = await logo.boundingBox();
      expect(box!.width).toBeGreaterThanOrEqual(120);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await expect(page.locator('section a')).toHaveCount(2);
      await expect(page.locator('section a').first()).toBeVisible();
      await expect(page.locator('section a').last()).toBeVisible();
      // Without JavaScript the picture is the first still; the canvas never draws.
      await expect(page.locator('section img').first()).toBeVisible();
      expect((await page.request.get('/hero/quasar-seed-wide.webp')).ok()).toBe(true);
      await expect(page.locator('section canvas')).toHaveCSS('opacity', '0');
      // The mark must take the heading's ink colour rather than external SVG black.
      expect(await logo.evaluate((el) => getComputedStyle(el).color)).toBe(await page.locator('h1').evaluate((el) => getComputedStyle(el).color));
      expect(await logo.evaluate((el) => getComputedStyle(el).color)).not.toBe('rgb(0, 0, 0)');
    });
  }
  test(`${locale}: keyboard actions work without JavaScript`, async ({ page }) => {
    await page.goto(`/${locale}`);
    const actions = page.locator('section a');
    await actions.first().focus();
    await expect(actions.first()).toBeFocused();
    await expect(actions.first()).toHaveCSS('outline-style', 'solid');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(new RegExp(locale === 'tr' ? '/tr/gorevler$' : '/en/missions$'));
    await page.goto(`/${locale}`);
    await actions.first().focus();
    await page.keyboard.press('Tab');
    await expect(actions.last()).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(new RegExp(`/${locale}/connect-fixture$`));
  });
  test(`${locale}: reduced motion shows the finished quasar as a still image`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(`/${locale}`);
    await expect(page.locator('section canvas')).toBeHidden();
    await expect(page.locator('section picture').last()).toHaveCSS('opacity', '1');
    const animated = await page.locator('section, section *').evaluateAll((els) => els.filter((el) => {
      const s = getComputedStyle(el);
      return s.animationName !== 'none' || s.transitionDuration.split(',').some((d) => parseFloat(d) > 0.01);
    }).map((el) => `${el.tagName}.${el.className}`));
    expect(animated).toEqual([]);
    await expect(page.getByRole('heading', { name: 'KUASAR', level: 1 })).toBeVisible();
  });
}

for (const locale of ['en', 'tr']) {
  test(`${locale}: shared shell skip link and language switch remain available`, async ({ page }) => {
    await page.goto(`/${locale}`);
    await page.keyboard.press('Tab');
    const skip = page.locator('a[href="#main-content"]');
    await expect(skip).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('main')).toBeFocused();
    await expect(page.locator('main')).toHaveCount(1);
    await expect(page.locator('h1')).toHaveCount(1);
    const other = locale === 'tr' ? 'en' : 'tr';
    await expect(page.locator(`a[hreflang="${other}"]`)).toHaveAttribute('href', `/${other}/`);
  });
}
