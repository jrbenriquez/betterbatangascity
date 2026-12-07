const { test, expect } = require('@playwright/test');
const roster = require('../data/officials.json');
const fs = require('node:fs');
const vm = require('node:vm');
const sandbox = {
  module: { exports: {} },
  document: { readyState: 'loading', addEventListener() {} },
};
vm.runInNewContext(fs.readFileSync(require.resolve('../assets/js/translations'), 'utf8'), sandbox);
const { translations } = sandbox.module.exports;

for (const width of [1440, 390]) {
  for (const route of ['/', '/government/', '/government/officials.html']) {
    test(`verified leadership at ${route}, ${width}px, in both languages`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.route('https://**', (request) => request.abort());
      const errors = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await page.goto(route);
      const people = [roster.mayor, roster.vice_mayor];
      if (route !== '/') people.push(...roster.councilors, ...roster.ex_officio);
      const scope = page.locator(
        route === '/' ? '.home-leadership-section' : '.officials-leadership, .officials-council'
      );
      for (const lang of ['en', 'fil', 'en']) {
        await page.locator(`.lang-selector [data-lang="${lang}"]`).click();
        await expect(scope.locator('[data-official-name]')).toHaveCount(people.length);
        for (const person of people) {
          const card = scope.locator(`[data-official-name="${person.name}"]`);
          await expect(card).toBeVisible();
          await expect(card).toContainText(person.name);
          await expect(card).toContainText(translations[lang][person.titleKey]);
        }
        expect(await scope.allInnerTexts()).not.toEqual(
          expect.arrayContaining([
            expect.stringMatching(/<placeholder>|municipal|bayan|SB Member/i),
          ])
        );
        await expect(
          scope.locator('a[href^="mailto:"], a[href^="tel:"], [aria-disabled]')
        ).toHaveCount(0);
        if (route === '/government/') {
          const departments = page.locator('.officials-departments');
          await expect(departments.locator('.dept-card')).toHaveCount(17);
          await expect(
            departments.getByRole('link', {
              name: translations[lang]['gov-view-services'],
              exact: true,
            })
          ).toHaveCount(16);
          for (const person of roster.departments.filter((p) => p.name)) {
            const name = departments.locator(`[data-official-name="${person.name}"]`);
            await expect(name).toBeVisible();
            await expect(name.locator('..')).toContainText(translations[lang][person.titleKey]);
          }
          await expect(departments.locator('[data-i18n="roster-head-gap"]')).toBeVisible();
          expect(await departments.innerText()).not.toMatch(
            /<placeholder>|Municipal|MSWDO|MDRRMO|SEEDO/
          );
        }
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
          width
        );
      }
      await page.screenshot({
        path: `test-results/officials-${route === '/' ? 'home' : route.endsWith('.html') ? 'directory' : 'government'}-${width}.png`,
        fullPage: true,
      });
      expect(errors).toEqual([]);
    });
  }
}

test('leadership remains available without JavaScript', async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  for (const route of ['/', '/government/', '/government/officials.html']) {
    await page.goto(route);
    await expect(page.getByRole('heading', { name: roster.mayor.name, exact: true })).toBeVisible();
    if (route !== '/')
      await expect(page.locator('.officials-council [data-official-name]')).toHaveCount(14);
  }
  await page.close();
});

test('leadership navigation and retained service links open built pages', async ({ page }) => {
  await page.route('https://**', (request) => request.abort());
  await page.goto('/');
  await page.locator('.home-leadership-section .home-section-link').click();
  await expect(page).toHaveURL(/\/government\/$/);
  const links = await page
    .locator('.officials-departments a[href^="../"]')
    .evaluateAll((nodes) => nodes.map((node) => node.href));
  expect(links).toHaveLength(16);
  for (const url of links) expect((await page.request.get(url)).status(), url).toBe(200);
  await page.goto('/government/officials.html');
  await page.locator('.breadcrumbs a[href="./"]').click();
  await expect(page).toHaveURL(/\/government\/$/);
});
