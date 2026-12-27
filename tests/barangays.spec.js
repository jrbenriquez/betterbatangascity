const { test, expect } = require('@playwright/test');
const fs = require('node:fs');
const data = require('../data/barangays.json');

test('census register matches the existing PSA-cited source table exactly', () => {
  const source = fs.readFileSync('statistics/index.html', 'utf8');
  const section = source.slice(
    source.indexOf('10 largest barangays'),
    source.indexOf('<h2 data-i18n="city-stats-households"')
  );
  const rows = [...section.matchAll(/<th scope="row">([^<]+)<\/th>\s*<td>([\d,]+)<\/td>/g)].map(
    (m) => [m[1], Number(m[2].replaceAll(',', ''))]
  );
  expect(data.barangays).toHaveLength(105);
  expect(new Set(data.barangays.map((b) => b.id)).size).toBe(105);
  expect(data.barangays.reduce((sum, b) => sum + b.population, 0)).toBe(358267);
  expect(data.barangays.map((b) => [b.name, b.population]).sort()).toEqual(rows.sort());
});

test('every census value and PSGC code matches the archived official PSA extraction', () => {
  const source = fs.readFileSync('docs/reviews/barangays/psa-2024-extract.md', 'utf8');
  const rows = [
    ...source.matchAll(
      /\|\[([^\]]+)\]\(https:\/\/psa.gov.ph\/classification\/psgc\/brgydetail\/(\d+)\)\s*\|\d+\s*\|\d+\s*\|(?:Urban|Rural)\s*\|(\d+)\s*\|/g
    ),
  ];
  expect(rows).toHaveLength(105);
  const primary = Object.fromEntries(
    rows.map((row) => [row[1], { code: row[2], population: Number(row[3]) }])
  );
  for (const b of data.barangays)
    expect({ code: b.psgcCode, population: b.population }).toEqual(primary[b.name]);
  const crypto = require('node:crypto');
  expect(crypto.createHash('sha256').update(source).digest('hex')).toBe(
    data.census.extractedTextSha256
  );
  const directory = fs.readFileSync(
    'docs/reviews/barangays/charter-2026-third-edition-directory.md',
    'utf8'
  );
  expect(crypto.createHash('sha256').update(directory).digest('hex')).toBe(
    data.officeSource.extractedDirectorySha256
  );
  const pages = [...directory.matchAll(/### ~ (\d+) ~/g)].map((m) => Number(m[1]));
  for (const page of Object.values(data.officeSource.directoryPages)) expect(pages).toContain(page);
});

test('every office and quiz citation uses the reviewed record and page', async ({ page }) => {
  const review = require('../data/service-review.json');
  expect(data.officeSource.verifiedOn).toBe('2026-12-16');
  expect(data.officeSource.title).toContain('3rd Edition');
  await page.goto('/government/barangays.html#bolbok');
  expect(
    await page.locator('#bgy-data').evaluate((node) => JSON.parse(node.textContent).officeSource)
  ).toEqual(data.officeSource);
  for (const barangay of data.barangays) {
    const profile = page.locator(`[data-barangay="${barangay.id}"]`);
    await expect(profile.locator('.bgy-source')).toHaveAttribute('href', data.census.url);
    await expect(profile.locator('.bgy-offices li')).toHaveCount(barangay.officeIds.length);
    for (const [i, id] of barangay.officeIds.entries()) {
      const office = review.offices[id];
      const row = profile.locator('.bgy-offices li').nth(i);
      expect(office.address.toLowerCase()).toContain(barangay.name.toLowerCase());
      await expect(row).toContainText(office.name);
      await expect(row).toContainText(office.address);
      if (office.locationNote) await expect(row).toContainText(office.locationNote);
      await expect(row.locator('a')).toHaveAttribute(
        'href',
        `${data.officeSource.url}#page=${data.officeSource.directoryPages[id]}`
      );
    }
  }
});

for (const width of [1440, 390]) {
  test(`homepage to profile, search, quiz and share at ${width}px`, async ({ page, context }) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.route('https://**', (route) => route.abort());
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('/');
    await page.locator('.bgy-home').scrollIntoViewIfNeeded();
    await page
      .locator('.bgy-home')
      .screenshot({ path: `test-results/barangays-home-${width}.png` });
    await page.locator('.bgy-home a').click();
    await expect(page).toHaveURL(/government\/barangays.html/);
    const search = page.getByRole('searchbox', { name: 'Search by name' });
    await expect(page.locator('.bgy-list a')).toHaveCount(105);
    await search.fill('Bolbok');
    await expect(page.locator('.bgy-results')).toHaveText('1 barangay');
    await page.locator('[data-bgy-choice="bolbok"]').click();
    const profile = page.locator('[data-barangay="bolbok"]');
    await expect(profile).toBeVisible();
    await expect(profile).toContainText('13,260');
    await expect(profile).toContainText('Sang Virgen Street');
    await expect(profile.locator('.bgy-source')).toHaveAttribute('href', data.census.url);
    await expect(profile.locator('.bgy-offices li')).toHaveCount(3);
    await expect(page).toHaveURL(/#bolbok$/);
    await search.fill('not-a-barangay');
    await expect(page.locator('.bgy-empty')).toBeVisible();
    await expect(profile).toBeVisible();
    await search.fill('');
    await page.locator('.lang-btn[data-lang="fil"]').click();
    await expect(page.locator('h1')).toHaveText('Isang lungsod. 105 barangay.');
    await expect(profile).toContainText('13,260');
    await expect(profile.getByRole('heading', { level: 2 })).toHaveText('Bolbok');
    await page.locator('.lang-btn[data-lang="en"]').click();
    await page.locator('h1').scrollIntoViewIfNeeded();
    await page
      .locator('.bgy-explorer')
      .screenshot({ path: `test-results/barangays-profile-${width}.png` });
    // A denied clipboard must leave a selectable, correct permalink.
    await page.evaluate(() => {
      Object.defineProperty(navigator, 'share', { configurable: true, value: undefined });
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: { writeText: () => Promise.reject(new Error('denied')) },
      });
    });
    await profile.getByRole('button', { name: /Share this barangay/ }).click();
    await expect(page.locator('#bgy-share-link')).toHaveValue(/#bolbok$/);
    await page.reload();
    await expect(profile).toBeVisible();
    await expect(page.locator('.bgy-profile:visible')).toHaveCount(1);
    const quiz = page.locator('#bgy-quiz');
    await quiz.getByRole('button', { name: '95', exact: true }).click();
    await expect(quiz.locator('.bgy-feedback')).toContainText('The answer is 105.');
    await expect(quiz.getByRole('link')).toHaveAttribute('href', data.census.url);
    await quiz.getByRole('button', { name: 'Next question →' }).click();
    await quiz.getByRole('button', { name: 'Bolbok', exact: true }).click();
    await expect(quiz.locator('.bgy-feedback')).toContainText('That’s right.');
    await expect(quiz.getByRole('link')).toHaveAttribute('href', /#page=1135$/);
    await page.locator('#barangay-quiz').scrollIntoViewIfNeeded();
    await page
      .locator('.bgy-quiz-section')
      .screenshot({ path: `test-results/barangays-quiz-${width}.png` });
    await quiz.getByRole('button', { name: 'Next question →' }).click();
    await quiz.getByRole('button', { name: '1 July 2024', exact: true }).click();
    await quiz.getByRole('button', { name: 'See my result' }).click();
    await expect(quiz.locator('.bgy-score')).toHaveText('2 / 3');
    await page
      .locator('.bgy-quiz-section')
      .screenshot({ path: `test-results/barangays-result-${width}.png` });
    await page.locator('.lang-btn[data-lang="fil"]').click();
    await expect(quiz.locator('.bgy-score')).toHaveText('2 / 3');
    await quiz.getByRole('button', { name: 'Subukan muli' }).click();
    await expect(quiz.locator('.bgy-quiz-progress')).toHaveText('Tanong 1 sa 3');
    await page.locator('#bgy-surprise').click();
    await expect(page.locator('.bgy-profile:visible')).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width
    );
    expect(errors).toEqual([]);
  });
}

test('keyboard, invalid links, and all census profiles without JavaScript', async ({
  page,
  browser,
}) => {
  await page.goto('/government/barangays.html#unknown');
  await expect(page.locator('.bgy-profile:visible')).toHaveCount(1);
  const choice = page.locator('[data-bgy-choice="alangilan"]');
  await choice.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-barangay="alangilan"] h2')).toBeFocused();
  const fallback = await browser.newPage({ javaScriptEnabled: false });
  await fallback.goto('/government/barangays.html#bolbok');
  await expect(fallback.locator('.bgy-profile')).toHaveCount(105);
  await expect(fallback.locator('[data-barangay="bolbok"]')).toContainText('13,260');
  await expect(fallback.locator('[data-barangay="bolbok"] .bgy-source')).toHaveAttribute(
    'href',
    data.census.url
  );
  await fallback.close();
});

test('explorer has no automated WCAG A/AA violations', async ({ page }) => {
  await page.goto('/government/barangays.html#bolbok');
  await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
  const violations = await page.evaluate(
    async () =>
      (
        await axe.run(document.querySelector('.bgy-page'), {
          runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] },
        })
      ).violations
  );
  expect(violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target) }))).toEqual([]);
});
