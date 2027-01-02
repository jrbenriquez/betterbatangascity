const fs = require('node:fs');
const path = require('node:path');
const holidays = JSON.parse(
  fs.readFileSync(path.join(__dirname, '../data/holidays-2027.json'), 'utf8')
);
const escape = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
  );
const displayDate = (date) =>
  new Intl.DateTimeFormat('en-PH', {
    timeZone: 'Asia/Manila',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    weekday: 'short',
  }).format(new Date(date + 'T00:00:00+08:00'));
function renderHolidays(modifier) {
  if (modifier === 'widget')
    return `<aside class="holiday-widget" aria-labelledby="holiday-widget-title"><div class="container holiday-widget-inner"><div class="holiday-widget-heading"><div><span class="holiday-eyebrow">PLAN AHEAD · 2027</span><h2 id="holiday-widget-title">Upcoming holidays</h2></div><a href="{{root}}holidays/" class="holiday-widget-link">View full 2027 calendar <span aria-hidden="true">→</span></a></div><ul class="holiday-preview-list" aria-label="Next three holidays" data-holiday-preview></ul><p class="holiday-widget-status" data-holiday-status role="status">See the full calendar for national and Batangas City holidays.</p><noscript><p>Open the full calendar to see all dates and official sources.</p></noscript></div><script id="holiday-widget-data" type="application/json">${JSON.stringify(holidays).replace(/</g, '\\u003c')}</script></aside>`;
  if (modifier === 'calendar')
    return `<div class="holiday-table-wrap" role="region" aria-label="2027 holiday calendar" tabindex="0"><table class="holiday-table"><caption>2027 national and Batangas City holiday calendar</caption><thead><tr><th scope="col">Date</th><th scope="col">Holiday</th><th scope="col">Type &amp; coverage</th><th scope="col">Reference</th></tr></thead><tbody>${holidays.map((h) => `<tr data-holiday-date="${h.date}" data-holiday-name="${escape(h.name)}" data-holiday-type="${h.type}" data-holiday-scope="${h.scope}"><td><time datetime="${h.date}">${displayDate(h.date)}</time></td><th scope="row">${escape(h.name)}</th><td><span class="holiday-badge${h.type.startsWith('Unverified') ? ' holiday-badge--unverified' : h.type.includes('working') && !h.type.includes('non-working') ? ' holiday-badge--working' : ''}">${h.type}</span><small>${h.scope}</small></td><td><a href="${escape(h.source)}" target="_blank" rel="noopener noreferrer" aria-label="${h.sourceLabel ? escape(h.sourceLabel) + ' for ' + escape(h.name) : 'Official source for ' + escape(h.name)}">${escape(h.sourceLabel || 'Source')} <i class="bi bi-box-arrow-up-right" aria-hidden="true"></i></a></td></tr>`).join('')}</tbody></table></div>`;
  throw new Error('Unknown holidays include: ' + modifier);
}
module.exports = { renderHolidays };
