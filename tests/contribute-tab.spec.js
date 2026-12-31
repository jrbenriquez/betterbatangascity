const { test, expect } = require('@playwright/test');

test('simple contribution link stays visible and correctly spaced on desktop and mobile', async ({
  page,
}) => {
  await page.route('https://**', (route) => route.abort());
  for (const width of [1440, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await page.evaluate(() => TranslationEngine.switchLanguage('en'));
    const link = page.locator(width > 1024 ? '.main-nav .contribute-tab' : '.contribute-mobile');
    await expect(link).toBeInViewport();
    await expect(link).toHaveAttribute('href', width > 1024 ? './#contribute' : '#contribute');
    await expect(link).toHaveText('Contribute');
    await expect(link.locator('img')).toHaveCount(0);
    const bounds = await link.boundingBox();
    expect(bounds.height).toBeGreaterThanOrEqual(44);
    expect(bounds.height).toBeLessThanOrEqual(48);
    if (width > 1024) await expect(page.locator('.contribute-mobile')).toBeHidden();
    await link.click();
    await expect(page.locator('#contribute')).toBeInViewport();
    await expect(page.locator('#contribute .vol-popup-cta[href^="mailto:"]')).toHaveAttribute(
      'href',
      'mailto:contribute@betterbatangascity.org'
    );
    const actions = page.locator('#contribute .vol-popup-actions');
    const email = actions.locator('a[href^="mailto:"]');
    const facebook = actions.getByRole('link', { name: 'Send us a message on our page' });
    await expect(facebook).toHaveAttribute('href', 'https://www.facebook.com/betterbatangascity/');
    await expect(facebook).toHaveAttribute('target', '_blank');
    await expect(facebook).toHaveAttribute('rel', 'noopener noreferrer');
    for (const lang of ['en', 'fil']) {
      await page.evaluate((lang) => TranslationEngine.switchLanguage(lang), lang);
      const buttons = actions.locator('a');
      await expect(buttons).toHaveCount(2);
      await expect(buttons.nth(0)).toHaveText(
        lang === 'en' ? 'Contribute by email' : 'Mag-ambag sa email'
      );
      await expect(buttons.nth(1)).toHaveText(
        lang === 'en' ? 'Send us a message on our page' : 'Magpadala ng mensahe sa aming page'
      );
      const [first, second] = await Promise.all([
        buttons.nth(0).boundingBox(),
        buttons.nth(1).boundingBox(),
      ]);
      expect(Math.abs(first.width - second.width)).toBeLessThanOrEqual(1);
      expect(first.height).toBeGreaterThanOrEqual(48);
      expect(second.height).toBeGreaterThanOrEqual(48);
      if (width >= 768) {
        expect(Math.abs(first.y - second.y)).toBeLessThanOrEqual(1);
        expect(second.x).toBeGreaterThan(first.x + first.width);
      } else {
        expect(Math.abs(first.x - second.x)).toBeLessThanOrEqual(1);
        expect(second.y).toBeGreaterThan(first.y + first.height);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        width
      );
    }
    await email.focus();
    await page.keyboard.press('Tab');
    await expect(actions.locator('a').nth(1)).toBeFocused();
  }
});
