const fs = require('node:fs');
const path = require('node:path');

const esc = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
  );
const label = (key, text) => `<span data-i18n="${key}">${text}</span>`;

function renderOfficials(mode) {
  if (!['home', 'elected', 'departments'].includes(mode)) {
    throw new Error(`Unknown officials template mode: ${mode}`);
  }
  const roster = JSON.parse(
    fs.readFileSync(path.join(__dirname, '../data/officials.json'), 'utf8')
  );
  const executive = [roster.mayor, roster.vice_mayor];
  const card = (person, home = false) =>
    `<article class="${home ? 'home-leader-card' : 'councilor-card card'}" data-official-name="${esc(person.name)}"><h3>${esc(person.name)}</h3><p>${label(person.titleKey, esc(person.title))}</p></article>`;
  const evidence = `<p class="officials-evidence">${label('roster-verified', 'Verified 7 December 2026.')} <a href="${esc(roster.sources.roster.url)}">${label('roster-source', 'Official city roster (27 November 2025)')}</a> · <a href="${esc(roster.sources.minutes.url)}">${label('roster-minutes', 'Council record (21 September 2026), p. 5')}</a></p>`;
  if (mode === 'home') {
    return `<div class="home-leadership-grid">${executive.map((p) => card(p, true)).join('')}</div>${evidence}`;
  }
  if (mode === 'departments') {
    return `<section class="section bg-alt officials-departments"><div class="container"><h2 data-i18n="roster-departments">Department Heads &amp; Key Offices</h2><p>${label('roster-verified', 'Verified 7 December 2026.')} <a href="${esc(roster.sources.departments.url)}">${label('roster-dept-source', 'Official department directory (17 November 2026)')}</a></p><div class="grid grid-3">${roster.departments.map((p) => `<article class="dept-card"><div class="dept-card-content"><h3>${label(p.officeKey, esc(p.office))}</h3>${p.name ? `<p data-official-name="${esc(p.name)}">${esc(p.name)}</p><p>${label(p.titleKey, esc(p.title))}</p>` : `<p data-i18n="roster-head-gap">Current head could not be verified in the city directory.</p>`}${p.service_path ? `<a href="{{root}}${esc(p.service_path)}" data-i18n="gov-view-services">View Services</a>` : ''}</div></article>`).join('')}</div></div></section>`;
  }
  return `<section class="section officials-leadership"><div class="container"><h2 data-i18n="section-leadership">City Leadership</h2><div class="grid grid-2">${executive.map((p) => card(p)).join('')}</div>${evidence}</div></section><section class="section bg-alt officials-council"><div class="container"><h2 data-i18n="roster-council">Sangguniang Panlungsod Members</h2><div class="grid grid-3">${[...roster.councilors, ...roster.ex_officio].map((p) => card(p)).join('')}</div><p data-i18n="roster-ipmr-gap">IPMR: no current appointment could be verified in the cited city roster or council record. No officeholder is listed here.</p></div></section>`;
}

module.exports = { renderOfficials };
