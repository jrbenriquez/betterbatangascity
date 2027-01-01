const { createHash } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const { renderOfficials } = require('./render-officials');
const { renderBarangays } = require('./render-barangays');
const { renderHolidays } = require('./render-holidays');
const {
  renderServiceReview,
  renderServiceDirectory,
  renderServiceCategory,
  renderServiceGuide,
} = require('./render-service-review');
const partials = new Set(['header', 'footer', 'notice', 'info-bar', 'city-hotlines']);

// Version local stylesheets so cached assets and newly deployed HTML use the same palette.
function versionStylesheets(html, relative) {
  return html.replace(
    /(<link\b[^>]*?\bhref=)(["'])([^"']+\.css)(\?[^"']*)?\2/g,
    (link, attribute, quote, href, query) => {
      if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(href)) return link;
      const asset = path.posix.resolve('/', path.posix.dirname(relative), href);
      if (!asset.startsWith('/assets/')) return link;
      const contents = fs.readFileSync(path.join(root, asset.slice(1)));
      const version = createHash('sha256').update(contents).digest('hex').slice(0, 12);
      const params = new URLSearchParams(query);
      params.set('v', version);
      return `${attribute}${quote}${href}?${params}${quote}`;
    }
  );
}

function renderPage(file) {
  const relative = path.relative(root, file).split(path.sep).join('/');
  return renderHtml(fs.readFileSync(file, 'utf8'), relative);
}

function renderHtml(source, relative) {
  const prefix = (path.posix.relative(path.posix.dirname(relative), '.') || '.') + '/';
  const section = relative === 'index.html' ? 'home' : relative.split('/')[0];
  const active =
    section === 'service-details' ? 'services' : section === 'budget' ? 'transparency' : section;
  const content = source.replace(
    /<!--\s*include:([^\s]+)(?:\s+([^\s]+))?\s*-->/g,
    (_, name, modifier) => {
      if (name === 'officials') return renderOfficials(modifier);
      if (name === 'barangays') return renderBarangays(modifier);
      if (name === 'holidays') return renderHolidays(modifier);
      const serviceRenderers = {
        'service-review': renderServiceReview,
        'service-directory': renderServiceDirectory,
        'service-category': renderServiceCategory,
        'service-guide': renderServiceGuide,
      };
      if (Object.hasOwn(serviceRenderers, name)) {
        if (modifier) throw new Error('Service includes do not accept modifiers');
        return serviceRenderers[name](relative);
      }
      if (!partials.has(name)) throw new Error(`Unknown shared template "${name}" in ${relative}`);
      if (modifier && !(name === 'footer' && modifier === 'no-margin-top')) {
        throw new Error(`Unknown template modifier "${modifier}" in ${relative}`);
      }
      const partial = fs.readFileSync(path.join(root, 'templates', name + '.html'), 'utf8').trim();
      return modifier
        ? partial.replace('class="site-footer"', 'class="site-footer no-margin-top"')
        : partial;
    }
  );
  const html = content
    .replace(
      '</head>',
      `<link rel="stylesheet" href="${prefix}assets/vendor/bootstrap-icons.css"><link rel="stylesheet" href="${prefix}assets/css/interface.css"><link rel="stylesheet" href="${prefix}assets/css/redesign.css"><link rel="stylesheet" href="${prefix}assets/css/barangays.css"><link rel="preload" as="font" type="font/woff2" crossorigin href="${prefix}assets/fonts/schibsted-grotesk-latin-variable.woff2"><link rel="preload" as="font" type="font/woff2" crossorigin href="${prefix}assets/fonts/atkinson-hyperlegible-next-latin-variable.woff2"></head>`
    )
    .replace(/<body\b([^>]*)>/, `<body$1 data-section="${section}">`)
    .replace('</body>', `<script defer src="${prefix}assets/js/interface.js"></script></body>`)
    .replace(/\{\{root\}\}/g, prefix)
    .replace(/\bdata-nav="([a-z-]+)"/g, (_, target) => {
      if (target !== active) return '';
      const exact = relative === 'index.html' || relative === section + '/index.html';
      return `class="active" aria-current="${exact ? 'page' : 'location'}"`;
    });
  return versionStylesheets(html, relative);
}

module.exports = { renderPage, renderHtml };
