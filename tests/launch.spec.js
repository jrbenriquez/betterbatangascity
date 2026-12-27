const { test, expect } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');
const deferred = [
  '/budget/',
  '/legislative/',
  '/legislative/ordinance-framework.html',
  '/legislative/resolution-framework.html',
  '/faq/',
];

test('public pages remain usable without API access and contain no visible template markers', async ({
  page,
}) => {
  test.setTimeout(120000);
  await page.route('https://**', (route) => route.abort());
  await page.setViewportSize({ width: 390, height: 844 });
  const pages = fs
    .readdirSync('dist', { recursive: true })
    .filter((file) => file.endsWith('.html'));
  for (const file of pages) {
    await page.goto('/' + file.split(path.sep).join('/'));
    for (const lang of ['en', 'fil']) {
      await page.evaluate((lang) => window.TranslationEngine?.switchLanguage(lang), lang);
      expect(await page.locator('body').innerText(), file + ' ' + lang).not.toContain(
        '<placeholder>'
      );
      await expect(page.locator('a[aria-disabled="true"]:visible'), file).toHaveCount(0);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
        file
      ).toBe(true);
    }
    expect(await page.title(), file).not.toContain('<placeholder>');
    await expect(page.locator('head meta[content*="placeholder"]'), file).toHaveCount(0);
  }
});

test('deferred sections preserve useful old routes without advertising unfinished collections', async ({
  page,
}) => {
  await page.route('https://**', (route) => route.abort());
  const sitemap = fs.readFileSync('dist/sitemap.xml', 'utf8');
  for (const route of deferred) {
    await page.goto(route);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, follow');
    await expect(page.locator('main a[href="../services/"]')).toBeVisible();
    await expect(page.locator('main a[href="../contact/"]')).toBeVisible();
    expect(sitemap).not.toContain('https://betterbatangascity.org' + route + '</loc>');
    await expect(
      page.locator(
        'header a[href*="legislative"], footer a[href*="legislative"], header a[href*="budget"], footer a[href*="budget"], footer a[href*="faq"]'
      )
    ).toHaveCount(0);
  }
});

test('news and policy pages have useful content without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.route('https://**', (route) => route.abort());
  await page.goto('/news/');
  await expect(page.locator('#news-grid')).toContainText('No updates published yet');
  for (const route of ['/privacy/', '/terms/', '/accessibility/', '/sitemap/']) {
    await page.goto(route);
    await expect(page.locator('main h1')).toBeVisible();
    expect(await page.locator('body').innerText()).not.toContain('<placeholder>');
  }
  await context.close();
});
