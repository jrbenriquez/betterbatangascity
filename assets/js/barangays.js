/* Census explorer: progressively enhances source-cited static profiles. */
(() => {
  'use strict';
  const lang = () => (document.documentElement.lang === 'fil' ? 'fil' : 'en');
  const t = (en, fil) => (lang() === 'fil' ? fil : en);
  function translate() {
    document.querySelectorAll('[data-bgy-en]').forEach((el) => {
      el.textContent = el.dataset[lang() === 'fil' ? 'bgyFil' : 'bgyEn'];
    });
  }
  translate();
  document.addEventListener('languageChanged', translate);
  const payload = document.getElementById('bgy-data');
  if (!payload) return;
  const data = JSON.parse(payload.textContent);
  const records = data.barangays;
  const profiles = [...document.querySelectorAll('[data-barangay]')];
  const links = [...document.querySelectorAll('[data-bgy-choice]')];
  const input = document.getElementById('bgy-search');
  const result = document.querySelector('.bgy-results');
  const status = document.querySelector('.bgy-shared-status');
  const fallback = document.querySelector('.bgy-link-fallback');
  let selected;
  function select(id, { focus = false, update = true } = {}) {
    const record = records.find((b) => b.id === id);
    if (!record) return false;
    selected = record;
    profiles.forEach((p) => (p.hidden = p.dataset.barangay !== id));
    links.forEach((a) => {
      if (a.dataset.bgyChoice === id) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
    status.textContent = '';
    fallback.hidden = true;
    if (update) history.replaceState(null, '', '#' + id);
    document.querySelector('.bgy-selection-status').textContent =
      record.name + t(' selected.', ' ang napili.');
    if (focus) document.querySelector(`[data-barangay="${id}"] h2`).focus({ preventScroll: false });
    return true;
  }
  function filter() {
    const query = input.value
      .trim()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
    links.forEach(
      (a) =>
        (a.hidden = !a.textContent
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .toLowerCase()
          .includes(query))
    );
    const count = links.filter((a) => !a.hidden).length;
    result.textContent = `${count} ${t(count === 1 ? 'barangay' : 'barangays', 'barangay')}`;
    document.querySelector('.bgy-empty').hidden = count !== 0;
  }
  input.disabled = false;
  input.addEventListener('input', filter);
  links.forEach((a) =>
    a.addEventListener('click', (e) => {
      // Preserve native open-in-new-tab gestures and source links.
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      select(a.dataset.bgyChoice, { focus: true });
    })
  );
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Manila',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());
  const part = (type) => Number(parts.find((p) => p.type === type).value);
  const dayIndex = Math.floor(Date.UTC(part('year'), part('month') - 1, part('day')) / 86400000);
  const daily = records[dayIndex % records.length];
  select(location.hash.slice(1), { update: false }) || select(daily.id, { update: false });
  window.addEventListener('hashchange', () => select(location.hash.slice(1), { update: false }));
  const surprise = document.getElementById('bgy-surprise');
  surprise.hidden = false;
  surprise.addEventListener('click', () => {
    const alternatives = records.filter((b) => b.id !== selected.id);
    const random = new Uint32Array(1);
    crypto.getRandomValues(random);
    input.value = '';
    filter();
    select(alternatives[random[0] % alternatives.length].id, { focus: true });
  });
  document.querySelectorAll('.bgy-profile-actions').forEach((el) => (el.hidden = false));
  document.querySelectorAll('.bgy-share').forEach((button) =>
    button.addEventListener('click', async () => {
      const id = selected.id;
      const name = selected.name;
      const url = new URL(location.href);
      url.hash = id;
      const shareData = {
        title: `${name} · Know Your Barangay`,
        text: `${name}, Batangas City · ${selected.population.toLocaleString('en-PH')} ${t('people in the July 2024 census.', 'katao sa census ng Hulyo 2024.')}`,
        url: url.href,
      };
      try {
        if (navigator.share) {
          await navigator.share(shareData);
          if (selected.id === id)
            status.textContent = t('Share sheet opened.', 'Binuksan ang pagbabahagi.');
        } else {
          await navigator.clipboard.writeText(url.href);
          if (selected.id === id)
            status.textContent = t(
              'Link copied. Share a little local knowledge.',
              'Nakopya ang link. Ibahagi ang kaalaman.'
            );
        }
      } catch (error) {
        if (error.name === 'AbortError' || selected.id !== id) return;
        fallback.hidden = false;
        const field = document.getElementById('bgy-share-link');
        field.value = url.href;
        field.focus();
        field.select();
      }
    })
  );

  const questions = [
    {
      prompt: [
        'How many barangays make up Batangas City?',
        'Ilang barangay ang bumubuo sa Batangas City?',
      ],
      options: ['95', String(records.length), '115'],
      answer: 1,
      explanation: [
        'The PSA-cited city register lists 105 barangays. Every one is included in this explorer.',
        'May 105 barangay sa talaang may sanggunian sa PSA. Kasama ang lahat sa explorer na ito.',
      ],
      url: data.census.url,
      source: 'PSA · PSGC / 2024 POPCEN',
    },
    {
      prompt: [
        'Which barangay is the City Social Welfare and Development Office located in?',
        'Saang barangay matatagpuan ang City Social Welfare and Development Office?',
      ],
      options: ['Alangilan', 'Bolbok', 'Barangay 14'],
      answer: 1,
      explanation: [
        'The 2026 Citizen’s Charter lists its office on Sang Virgen Street, Barangay Bolbok.',
        'Ayon sa Citizen’s Charter 2026, nasa Sang Virgen Street, Barangay Bolbok ang tanggapan.',
      ],
      url: data.officeSource.url + '#page=' + data.officeSource.directoryPages.cswdo,
      source: `Citizen’s Charter 2026 (3rd ed.) · p. ${data.officeSource.directoryPages.cswdo}`,
    },
    {
      prompt: [
        'When were the population figures in this explorer counted?',
        'Kailan ang petsa ng census ng populasyon sa explorer na ito?',
      ],
      options: [
        t('1 July 2024', '1 Hulyo 2024'),
        t('Today', 'Ngayong araw'),
        t('1 January 2026', '1 Enero 2026'),
      ],
      answer: 0,
      explanation: [
        'These are July 2024 census counts. They describe a point in time, not today’s live population.',
        'Bilang ito mula sa census ng Hulyo 2024. Hindi ito kasalukuyang bilang ng populasyon.',
      ],
      url: data.census.url,
      source: 'PSA · 2024 POPCEN',
    },
  ];
  const quiz = document.getElementById('bgy-quiz');
  let step = 0;
  const answers = [];
  const el = (tag, text, className) => {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  };
  function renderQuiz(focus = false) {
    quiz.replaceChildren();
    quiz.hidden = false;
    const heading = el('h3');
    heading.tabIndex = -1;
    if (step === questions.length) {
      const score = answers.filter((a, i) => a === questions[i].answer).length;
      heading.textContent = t(
        'A little more connected to your city.',
        'Mas kilala mo na ang iyong lungsod.'
      );
      quiz.append(
        el('div', `${score} / 3`, 'bgy-score'),
        heading,
        el(
          'p',
          t(
            'Every answer is a chance to learn. Explore another barangay and keep discovering.',
            'Bawat sagot ay pagkakataong matuto. Tuklasin ang isa pang barangay.'
          )
        )
      );
      const restart = el('button', t('Try again', 'Subukan muli'), 'bgy-button');
      restart.type = 'button';
      restart.onclick = () => {
        step = 0;
        answers.length = 0;
        renderQuiz(true);
      };
      quiz.append(restart);
    } else {
      const q = questions[step];
      const l = lang() === 'fil' ? 1 : 0;
      const progress = el(
        'div',
        t(`Question ${step + 1} of 3`, `Tanong ${step + 1} sa 3`),
        'bgy-quiz-progress'
      );
      heading.textContent = q.prompt[l];
      const options = el('div', '', 'bgy-answers');
      options.setAttribute('role', 'group');
      options.setAttribute('aria-label', heading.textContent);
      const answered = answers[step] !== undefined;
      q.options.forEach((option, i) => {
        if (step === 2)
          option = [
            t('1 July 2024', '1 Hulyo 2024'),
            t('Today', 'Ngayong araw'),
            t('1 January 2026', '1 Enero 2026'),
          ][i];
        const button = el('button', option, 'bgy-answer');
        button.type = 'button';
        if (answered) {
          button.disabled = true;
          button.setAttribute('aria-pressed', String(answers[step] === i));
          if (i === q.answer) button.dataset.correct = 'true';
          if (i === answers[step] && i !== q.answer) button.dataset.wrong = 'true';
        }
        button.onclick = () => {
          answers[step] = i;
          renderQuiz();
          quiz.querySelector('.bgy-feedback').focus();
        };
        options.append(button);
      });
      quiz.append(progress, heading, options);
      if (answered) {
        const feedback = el('div', '', 'bgy-feedback');
        feedback.tabIndex = -1;
        feedback.append(
          el(
            'strong',
            answers[step] === q.answer
              ? t('That’s right.', 'Tama!')
              : t(`The answer is ${q.options[q.answer]}.`, `Ang sagot ay ${q.options[q.answer]}.`)
          ),
          el('p', q.explanation[l])
        );
        const source = el('a', q.source + ' →');
        source.href = q.url;
        source.target = '_blank';
        source.rel = 'noopener';
        feedback.append(source);
        const next = el(
          'button',
          step === 2
            ? t('See my result', 'Tingnan ang resulta')
            : t('Next question →', 'Susunod na tanong →'),
          'bgy-button'
        );
        next.type = 'button';
        next.onclick = () => {
          step++;
          renderQuiz(true);
        };
        quiz.append(feedback, next);
      }
    }
    if (focus) heading.focus();
  }
  renderQuiz();
  filter();
  document.addEventListener('languageChanged', () => {
    filter();
    renderQuiz();
  });
})();
