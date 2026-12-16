const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.route('https://**', (route) => route.abort());
});

test('service title and summary are readable in a compact introduction', async ({ page }) => {
  for (const width of [1440, 694, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/service-details/business-permits-licensing.html');
    const header = page.locator('.page-header');
    await expect(header.getByRole('heading', { level: 1 })).toHaveText(
      'Business Permits and Licensing Office'
    );
    await expect(header).toHaveCSS('background-color', 'rgb(237, 244, 233)');
    await expect(header.locator('h1')).toHaveCSS('color', 'rgb(15, 42, 31)');
    await expect(header.locator('p')).toHaveCSS('color', 'rgb(15, 42, 31)');
    await expect(header).toHaveCSS('padding-top', '16px');
    await expect(header).toHaveCSS('padding-bottom', '24px');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width
    );
  }
});

test('narrow search uses an accessible icon and retains search behavior', async ({ page }) => {
  for (const width of [1440, 694, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await page.locator('.lang-btn[data-lang="en"]').click();
    const button = page.locator('.home-search-box .search-submit-btn');
    await expect(button).toHaveAccessibleName('Search');
    if (width <= 768) {
      await expect(button.locator('svg')).toBeVisible();
      await expect(button.locator('.search-submit-label')).toBeHidden();
      const box = await button.boundingBox();
      expect(box.width).toBe(52);
      expect(box.height).toBe(52);
    } else {
      await expect(button.locator('svg')).toBeHidden();
      await expect(button.locator('.search-submit-label')).toBeVisible();
    }
    await page.locator('#hero-search').fill('birth certificate');
    await expect(page.locator('.search-result-item').first()).toBeVisible();
    await page.locator('.lang-btn[data-lang="fil"]').click();
    await expect(button).toHaveAccessibleName('Hanapin');
  }
});
