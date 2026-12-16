// Capture the actual built feature and make a self-contained local review gallery.
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { chromium } = require('playwright');
const root = path.resolve(__dirname, '..');
const built = path.join(root, 'dist');
const output = path.join(root, 'review-artifacts/know-your-barangay');
fs.mkdirSync(output, { recursive: true });
const types = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
};
const server = http.createServer((request, response) => {
  const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
  const file = path.resolve(built, '.' + pathname + (pathname.endsWith('/') ? 'index.html' : ''));
  if (!file.startsWith(built + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    response.writeHead(404);
    return response.end();
  }
  response.setHeader('Content-Type', types[path.extname(file)] || 'application/octet-stream');
  fs.createReadStream(file).pipe(response);
});
(async () => {
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({
    executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || '/usr/bin/chromium',
    headless: true,
  });
  try {
    for (const width of [1440, 390]) {
      const page = await browser.newPage({
        viewport: { width, height: 2200 },
        reducedMotion: 'reduce',
        serviceWorkers: 'block',
      });
      await page.route('https://**', (route) => route.abort());
      await page.goto(base);
      await page.evaluate(() => document.fonts.ready);
      await page.addStyleTag({ content: 'html { scroll-behavior: auto !important; }' });
      const capture = (step, selector) =>
        page
          .locator(selector)
          .screenshot({ path: path.join(output, `${step}-${width}.png`), animations: 'disabled' });
      await capture('1-home', '.bgy-home');
      await page.locator('.bgy-home a').click();
      await page.locator('#bgy-search').fill('Bolbok');
      await page.locator('[data-bgy-choice="bolbok"]').click();
      await page.evaluate(() => document.fonts.ready);
      await page.addStyleTag({ content: 'html { scroll-behavior: auto !important; }' });
      await capture('2-profile', '.bgy-explorer');
      const quiz = page.locator('#bgy-quiz');
      await quiz.getByRole('button', { name: '105', exact: true }).click();
      await quiz.getByRole('button', { name: 'Next question →' }).click();
      await quiz.getByRole('button', { name: 'Bolbok', exact: true }).click();
      await capture('3-quiz', '.bgy-quiz-section');
      await quiz.getByRole('button', { name: 'Next question →' }).click();
      await quiz.getByRole('button', { name: '1 July 2024', exact: true }).click();
      await quiz.getByRole('button', { name: 'See my result' }).click();
      await capture('4-result', '.bgy-quiz-section');
      await page.close();
    }
    const steps = [
      'Homepage invitation',
      'Search and barangay profile',
      'Quiz answer and official source',
      'Result and replay',
    ];
    const files = ['1-home', '2-profile', '3-quiz', '4-result'];
    fs.writeFileSync(
      path.join(output, 'index.html'),
      `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Know Your Barangay — browser flow</title><style>body{font:16px/1.6 system-ui;background:#edf4e9;color:#173726;max-width:1400px;margin:auto;padding:32px}h1{font-size:2.5rem}section{margin:48px 0}figure{margin:0;background:white;border:1px solid #cbd9c1;border-radius:16px;padding:16px}img{width:100%;height:auto;display:block}a{color:#245a37}.pair{display:grid;grid-template-columns:minmax(0,3fr) minmax(220px,1fr);gap:24px;align-items:start}@media(max-width:800px){.pair{grid-template-columns:1fr}}</style><h1>Know Your Barangay</h1><p>Actual browser captures of the implemented homepage → search → profile → quiz → result flow. Desktop: 1440px. Mobile: 390px. All 105 names and population counts verified against the official PSA table. Office addresses verified against the 2026 Citizen’s Charter, 3rd Edition, pp. 1133–1135. Verified 16 December 2026 through Parallel.</p><nav>${steps.map((s, i) => `<a href="#step-${i}">${i + 1}. ${s}</a>`).join(' · ')}</nav>${steps.map((s, i) => `<section id="step-${i}"><h2>${i + 1}. ${s}</h2><div class="pair">${[1440, 390].map((w) => `<figure><figcaption>${w === 1440 ? 'Desktop' : 'Mobile'} · ${w}px</figcaption><a href="${files[i]}-${w}.png"><img src="${files[i]}-${w}.png" alt="${s}, ${w}px"></a></figure>`).join('')}</div></section>`).join('')}</html>`
    );
    console.log(`Captured 8 flow screenshots and gallery: ${output}/index.html`);
  } finally {
    await browser.close();
    server.close();
  }
})().catch((error) => {
  console.error(error);
  server.close();
  process.exitCode = 1;
});
