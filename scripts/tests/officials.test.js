const test = require('node:test');
const assert = require('node:assert/strict');
const { renderPage, renderHtml } = require('../render-templates');
const path = require('node:path');
const roster = require('../../data/officials.json');

test('the complete roster has dated official evidence and renders into every leadership page', () => {
  assert.equal(roster.councilors.length, 12);
  assert.equal(roster.ex_officio.length, 2);
  const elected = [roster.mayor, roster.vice_mayor, ...roster.councilors, ...roster.ex_officio];
  assert.equal(new Set(elected.map((p) => p.name)).size, 16);
  for (const p of [...elected, ...roster.departments.filter((p) => p.name)]) {
    assert.ok(p.name && p.title);
    assert.ok(p.source_ids.length);
    for (const id of p.source_ids) {
      const source = roster.sources[id];
      assert.match(source.url, /^https:\/\/www\.batangascity\.gov\.ph\//);
      assert.match(source.record_date, /^\d{4}-\d{2}-\d{2}$/);
      assert.equal(source.verified_date, roster.verified_date);
    }
  }
  for (const file of ['index.html', 'government/index.html', 'government/officials.html']) {
    const html = renderPage(path.resolve(__dirname, '../..', file));
    for (const p of file === 'index.html' ? elected.slice(0, 2) : elected) {
      assert.ok(html.includes(`data-official-name="${p.name}"`), `${file}: ${p.name}`);
    }
    assert.ok(!html.includes('assets/js/officials.js'));
  }
  assert.throws(
    () => renderHtml('<!-- include:officials typo -->', 'index.html'),
    /Unknown officials/
  );
});
