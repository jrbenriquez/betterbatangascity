const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.route('https://**', (route) => route.abort());
  await page.goto('/');
});

test('emergency panel shares the hotline band numbers and works with the keyboard', async ({
  page,
}) => {
  const toggle = page.locator('.home-emergency-toggle');
  const panel = page.locator('#emergency-panel');
  const band = page.locator('.home-emergency-band');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(panel).toBeHidden();
  await toggle.focus();
  expect(await toggle.evaluate((el) => getComputedStyle(el).outlineStyle)).not.toBe('none');
  await page.keyboard.press('Enter');
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(panel).toBeVisible();
  const numbers = (scope) =>
    scope.locator('a[href^="tel:"]').evaluateAll((links) => links.map((link) => link.href));
  expect(await numbers(panel)).toEqual(await numbers(band));
  await expect(panel.getByRole('link', { name: '0999-222-6626', exact: true })).toHaveAttribute(
    'href',
    'tel:+639992226626'
  );
  await page.keyboard.press('Tab');
  await expect(panel.getByRole('link', { name: '0999-222-6626', exact: true })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
  await expect(toggle).toBeFocused();
});

test('history, map and inline contribution work at phone width', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  const history = page.locator('.history-section');
  await history.getByRole('button', { name: '1969' }).click();
  await expect(history.getByRole('button', { name: '1969' })).toHaveAttribute(
    'aria-pressed',
    'true'
  );
  await expect(history.locator('#history-year-1969')).toBeVisible();
  await expect(history.locator('#history-year-1581')).toBeHidden();
  await expect(history.getByRole('link')).toHaveAttribute('href', /historical-background/);
  const map = page.locator('#map-container');
  const activate = map.getByRole('button');
  await expect(map.locator('iframe')).toHaveCSS('pointer-events', 'none');
  await activate.click();
  await expect(map.locator('iframe')).not.toHaveCSS('pointer-events', 'none');
  await activate.click();
  await expect(map.locator('iframe')).toHaveCSS('pointer-events', 'none');

  const contribute = page.locator('#contribute');
  await expect(contribute.getByRole('heading')).toHaveText('A better site, built together.');
  await expect(contribute.locator('.vol-popup-lead strong')).toHaveText('Batangueños');
  await expect(contribute.locator('[role="listitem"]')).toHaveCount(5);
  await expect(contribute.getByRole('link', { name: 'I Want to Contribute' })).toHaveAttribute(
    'href',
    'mailto:contribute@betterbatangascity.org'
  );
  await expect(page.getByRole('dialog')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});

test('service search and category links retain their existing destinations', async ({ page }) => {
  const search = page.locator('#hero-search');
  await search.fill('birth certificate');
  await expect(page.locator('.search-result-item').first()).toBeVisible();
  await expect(page.locator('[data-search-status]')).toContainText('results');
  await search.fill('zzzxxyyqq');
  await expect(page.locator('.search-no-results')).toContainText('No services found');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('link', { name: 'Starting a business' })).toHaveAttribute(
    'href',
    'services/business.html'
  );
  await page.locator('.lang-btn[data-lang="fil"]').click();
  await expect(page.locator('main h1')).toHaveText('Ano ang kailangan mo ngayon?');
  await expect(page.locator('.home-emergency-toggle')).toContainText('Mga emergency hotline');
});
