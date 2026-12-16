const { test, expect } = require('@playwright/test');

test('simple contribution link stays visible and correctly spaced on desktop and mobile', async ({
  page,
}) => {
  await page.route('https://**', (route) => route.abort());
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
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
    await expect(page.locator('#contribute .vol-popup-cta')).toHaveAttribute(
      'href',
      'mailto:contribute@betterbatangascity.org'
    );
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width
    );
  }
});
