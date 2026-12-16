const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const data = JSON.parse(fs.readFileSync(path.join(root, 'data/barangays.json'), 'utf8'));
const review = JSON.parse(fs.readFileSync(path.join(root, 'data/service-review.json'), 'utf8'));
const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
  );
const label = (en, fil, tag = 'span') =>
  `<${tag} data-bgy-en="${esc(en)}" data-bgy-fil="${esc(fil)}">${esc(en)}</${tag}>`;

function renderBarangays(modifier) {
  const population = data.barangays.reduce((sum, b) => sum + b.population, 0);
  if (
    data.barangays.length !== 105 ||
    population !== data.census.cityPopulation ||
    new Set(data.barangays.map((b) => b.id)).size !== 105 ||
    new Set(data.barangays.map((b) => b.name)).size !== 105 ||
    data.barangays.some(
      (b) =>
        !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(b.id) ||
        !Number.isSafeInteger(b.population) ||
        b.population < 0
    )
  )
    throw new Error('Barangay census does not reconcile');
  if (!data.officeSource.verifiedOn || !data.census.verifiedOn)
    throw new Error('Barangay evidence requires a verification date');
  for (const b of data.barangays) {
    for (const id of b.officeIds) {
      const office = review.offices[id];
      if (
        !office ||
        !office.address.toLowerCase().includes(b.name.toLowerCase()) ||
        !Number.isInteger(data.officeSource.directoryPages[id]) ||
        data.officeSource.directoryPages[id] < 1 ||
        data.officeSource.directoryPages[id] > data.officeSource.pages
      )
        throw new Error(`Invalid barangay office reference: ${b.id}/${id}`);
    }
  }
  if (modifier === 'home')
    return `<section class="bgy-home" aria-labelledby="bgy-home-title"><div class="container"><div class="bgy-home-card"><div><p class="bgy-eyebrow">${label('YOUR CITY, A LITTLE CLOSER', 'MAS KILALA, MAS MALAPIT')}</p><h2 id="bgy-home-title">${label('Know your barangay.', 'Kilalanin ang iyong barangay.')}</h2><p>${label('105 communities. One Batangas City. Discover the people behind the numbers, then put your local knowledge to the test.', '105 barangay. Iisang Batangas City. Alamin ang datos ng populasyon at subukan ang iyong kaalaman.')}</p><a class="bgy-button" href="{{root}}government/barangays.html">${label('Explore the barangays', 'Tuklasin ang mga barangay')} <span aria-hidden="true">→</span></a></div><div class="bgy-home-art" aria-hidden="true"><span>BATANGAS CITY</span><strong>105</strong><div class="bgy-dot-grid">${'<i></i>'.repeat(105)}</div><small>2024 CENSUS · PSA</small></div></div></div></section>`;
  if (modifier) throw new Error('Unknown barangay include modifier');
  const profiles = data.barangays
    .map(
      (b) =>
        `<article class="bgy-profile" id="${b.id}" data-barangay="${b.id}"><div class="bgy-profile-top"><p class="bgy-eyebrow">${label('ONE OF 105 COMMUNITIES', 'ISA SA 105 BARANGAY')}</p><span class="bgy-record">PSA · 2024</span></div><h2 tabindex="-1">${esc(b.name)}</h2><p class="bgy-location">Batangas City, Batangas</p><div class="bgy-facts"><div><span class="bgy-population">${b.population.toLocaleString('en-PH')}</span>${label('people counted', 'taong nabilang', 'p')}<small>${label('Census reference: 1 July 2024', 'Petsa ng census: 1 Hulyo 2024')}</small></div><div class="bgy-share-stat"><strong>${((b.population / population) * 100).toFixed(2)}%</strong>${label('of the city’s census population', 'ng populasyon ng lungsod sa census', 'p')}</div></div><p class="bgy-census-note">${label('A census snapshot, not a live population estimate.', 'Datos mula sa census, hindi kasalukuyang pagtataya ng populasyon.')}</p><a class="bgy-source" href="${data.census.url}" target="_blank" rel="noopener">${label('Read the PSA source', 'Basahin ang sanggunian ng PSA')} →</a><div class="bgy-offices"><h3>${label('Public offices in this barangay', 'Mga tanggapan sa barangay na ito')}</h3>${
          b.officeIds.length
            ? `<ul>${b.officeIds
                .map((id) => {
                  const o = review.offices[id];
                  return `<li><strong>${esc(o.name)}</strong><p>${esc(o.address)}</p>${o.locationNote ? `<p class="bgy-office-note">${esc(o.locationNote)}</p>` : ''}<a href="${data.officeSource.url}#page=${data.officeSource.directoryPages[id]}" target="_blank" rel="noopener">Citizen’s Charter 2026 (3rd ed.) · p. ${data.officeSource.directoryPages[id]} →</a></li>`;
                })
                .join('')}</ul>`
            : `<p>${label('Office locations for this barangay have not yet been documented in this explorer.', 'Wala pang naitalang lokasyon ng tanggapan para sa barangay na ito sa explorer.')}</p><a href="{{root}}services/verified-directory.html">${label('Browse the city office directory', 'Tingnan ang direktoryo ng mga tanggapan')} →</a>`
        }</div><div class="bgy-profile-actions" hidden><button class="bgy-button bgy-share" type="button">${label('Share this barangay', 'Ibahagi ang barangay')} →</button><a class="bgy-text-link" href="#barangay-quiz">${label('Try the city quiz', 'Subukan ang pagsusulit')} ↓</a></div></article>`
    )
    .join('');
  return `<section class="bgy-explorer container" id="explorer"><aside class="bgy-picker" aria-labelledby="bgy-picker-title"><h2 id="bgy-picker-title">${label('Find your barangay', 'Hanapin ang iyong barangay')}</h2><div class="bgy-search"><label for="bgy-search">${label('Search by name', 'Maghanap gamit ang pangalan')}</label><input id="bgy-search" type="search" autocomplete="off" placeholder="e.g. Bolbok" disabled></div><p class="bgy-results" role="status" aria-live="polite">105 barangays</p><nav class="bgy-list" aria-label="Barangays">${data.barangays.map((b) => `<a href="#${b.id}" data-bgy-choice="${b.id}"><span>${esc(b.name)}</span><span aria-hidden="true">→</span></a>`).join('')}</nav><p class="bgy-empty" hidden>${label('No matches. Try another name.', 'Walang tugma. Subukan ang ibang pangalan.')}</p></aside><div class="bgy-detail"><p class="bgy-selection-status sr-only" role="status" aria-live="polite"></p><div class="bgy-shared-status" role="status" aria-live="polite"></div>${profiles}<div class="bgy-link-fallback" hidden><label for="bgy-share-link">${label('Copy this link to share', 'Kopyahin ang link na ito')}</label><input id="bgy-share-link" readonly></div></div></section><section class="bgy-quiz-section container" id="barangay-quiz" aria-labelledby="bgy-quiz-title"><div class="bgy-quiz-intro"><p class="bgy-eyebrow">${label('A LITTLE LOCAL KNOWLEDGE', 'KAALAMAN TUNGKOL SA ATING LUNGSOD')}</p><h2 id="bgy-quiz-title">${label('Taga-rito ka. Alam mo ba ’to?', 'Taga-rito ka. Alam mo ba ’to?')}</h2><p>${label('Three questions. Every answer has a source. Learn something new about the city we share.', 'Tatlong tanong. May sanggunian ang bawat sagot. May bagong matututuhan tungkol sa ating lungsod.')}</p></div><div class="bgy-quiz-card"><noscript>Enable JavaScript for the interactive quiz. All census profiles and source links above remain available.</noscript><div id="bgy-quiz" hidden></div></div></section><section class="container bgy-evidence"><details><summary>${label('Where do these facts come from?', 'Saan galing ang mga datos?')}</summary><p>${label('All 105 names and population counts were checked against the official PSA 2024 census table on 16 December 2026. The records total 358,267 people. Population shares are calculated from those counts.', 'Sinuri ang pangalan at populasyon ng 105 barangay gamit ang opisyal na talahanayan ng PSA noong 16 Disyembre 2026. Ang kabuuan ay 358,267 katao mula sa census ng Hulyo 2024. Kinuwenta mula rito ang porsiyento ng populasyon.')}</p><p><a href="${data.census.url}">PSA · 2024 POPCEN / PSGC</a> · <a href="${data.census.referenceDateSource}">PSA · Census workbook (1 July 2024)</a> · <a href="{{root}}statistics/#stat-population">${label('Full city statistics', 'Buong estadistika ng lungsod')}</a></p><p>${label('Office addresses were checked against the city’s 2026 Citizen’s Charter (3rd Edition), directory pp. 1133–1135, on 16 December 2026. Selected offices are documented in five barangays; this is not a complete facility directory. Headquarters are not necessarily service venues.', 'Sinuri ang mga address ng tanggapan gamit ang Citizen’s Charter 2026 (3rd Edition), pp. 1133–1135, noong 16 Disyembre 2026. May naitalang piling tanggapan sa limang barangay; hindi ito kumpletong direktoryo. Maaaring iba ang lugar ng mismong serbisyo.')}</p><p>${label('Population, office locations and source dates are the extent of this edition. Boundary maps and historical stories will be added only with supporting records.', 'Populasyon, lokasyon ng tanggapan, at petsa ng sanggunian ang saklaw ng edisyong ito. Magdaragdag lamang ng mapa ng hangganan at kasaysayan kapag may sapat na sanggunian.')}</p></details></section><script type="application/json" id="bgy-data">${JSON.stringify({ census: data.census, officeSource: data.officeSource, barangays: data.barangays }).replace(/</g, '\\u003c')}</script>`;
}
module.exports = { renderBarangays };
