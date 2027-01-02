const { test, expect } = require('@playwright/test');
const holidays = require('../data/holidays-2027.json');
async function calendarAt(page, instant) {
  await page.clock.install({ time: new Date(instant) });
  await page.route('https://**/*', (route) => route.abort());
  await page.goto('/');
}
test('homepage shows the next three holidays and links to the complete sourced calendar', async ({
  page,
}) => {
  await calendarAt(page, '2027-01-02T00:00:00+08:00');
  await expect(page.locator('.holiday-preview-card')).toHaveCount(3);
  await expect(page.locator('.holiday-preview-name')).toHaveText([
    'Batangas City Fiesta (Santo Niño)',
    'Chinese New Year',
    'EDSA People Power Revolution Anniversary',
  ]);
  await expect(page.locator('.holiday-preview-card').first()).toContainText(
    'Unverified — non-working status pending'
  );
  await expect(page.locator('.holiday-table')).toHaveCount(0);
  await page.locator('.holiday-widget-link').click();
  await expect(page).toHaveURL(/\/holidays\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('2027 holiday calendar');
  const rows = await page.locator('tr[data-holiday-date]').evaluateAll((rows) =>
    rows.map((row) => ({
      date: row.dataset.holidayDate,
      name: row.dataset.holidayName,
      type: row.dataset.holidayType,
      scope: row.dataset.holidayScope,
      source: row.querySelector('a').href,
    }))
  );
  expect(rows).toEqual(
    holidays.map(({ date, name, type, scope, source }) => ({ date, name, type, scope, source }))
  );
  const fiesta = page.locator('tr[data-holiday-date="2027-01-16"]');
  await expect(fiesta).toContainText('Unverified — non-working status pending');
  await expect(fiesta).toContainText('Batangas City only');
  await expect(fiesta.getByRole('link')).toHaveText('2026 proclamation (reference only)');
});
test('uses Manila midnight and updates all preview cards after a holiday', async ({ page }) => {
  await calendarAt(page, '2027-02-05T16:00:00Z');
  await expect(page.locator('.holiday-preview-card').first()).toContainText('Today');
  await expect(page.locator('.holiday-preview-card').first()).toContainText('Chinese New Year');
  await page.clock.setSystemTime(new Date('2027-02-06T16:00:00Z'));
  await page.clock.runFor(60000);
  await expect(page.locator('.holiday-preview-name').first()).toHaveText(
    'EDSA People Power Revolution Anniversary'
  );
  await expect(page.locator('.holiday-preview-card').first()).toContainText('Special working day');
});
test('includes local dates, fewer remaining holidays, and a year-end empty state', async ({
  page,
}) => {
  await calendarAt(page, '2027-07-23T00:00:00+08:00');
  await expect(page.locator('.holiday-preview-name')).toHaveText([
    'Mabini Day',
    'Batangas City Foundation Day',
    'Ninoy Aquino Day',
  ]);
  await page.clock.setSystemTime(new Date('2027-12-31T00:00:00+08:00'));
  await page.clock.runFor(60000);
  await expect(page.locator('.holiday-preview-card')).toHaveCount(1);
  await page.clock.setSystemTime(new Date('2028-01-01T00:00:00+08:00'));
  await page.clock.runFor(60000);
  await expect(page.locator('.holiday-preview-card')).toHaveCount(0);
  await expect(page.locator('[data-holiday-status]')).toContainText(
    '2027 holiday calendar is complete'
  );
});
test('mobile preview scrolls inside its row without overflowing the page', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await calendarAt(page, '2027-01-02T00:00:00+08:00');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(
    await page.locator('.holiday-preview-list').evaluate((el) => el.scrollWidth > el.clientWidth)
  ).toBe(true);
  await page.locator('.holiday-widget-link').click();
  await expect(page.locator('.holiday-table')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
test('full calendar and sources remain accessible without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/holidays/');
  await expect(page.locator('tbody tr')).toHaveCount(holidays.length);
  await expect(page.locator('tbody a')).toHaveCount(holidays.length);
  await context.close();
});
