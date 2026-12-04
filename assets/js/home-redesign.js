/* Progressive interactions for the home page. */
(() => {
  const emergency = document.querySelector('.home-emergency');
  const toggle = emergency.querySelector('button');
  const panel = document.getElementById(toggle.getAttribute('aria-controls'));
  function setEmergencyOpen(open) {
    panel.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    if (!open && panel.contains(document.activeElement)) toggle.focus();
  }
  toggle.addEventListener('click', () => setEmergencyOpen(panel.hidden));
  document.addEventListener('click', (event) => {
    if (!panel.hidden && !emergency.contains(event.target)) setEmergencyOpen(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !panel.hidden) {
      setEmergencyOpen(false);
      toggle.focus();
    }
  });

  const timeline = document.querySelector('.history-timeline');
  const entries = [...timeline.querySelectorAll('.timeline-item[data-year]')];
  const years = document.createElement('div');
  years.className = 'history-year-controls';
  const yearButtons = entries.map((entry, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = entry.dataset.year;
    entry.id = 'history-year-' + entry.dataset.year;
    button.setAttribute('aria-controls', entry.id);
    button.addEventListener('click', () => selectYear(index));
    years.append(button);
    return button;
  });
  function selectYear(selected) {
    entries.forEach((entry, index) => {
      entry.hidden = index !== selected;
      yearButtons[index].setAttribute('aria-pressed', String(index === selected));
    });
  }
  timeline.prepend(years);
  selectYear(0);

  const map = document.getElementById('map-container');
  const activate = map.querySelector('button');
  const frame = map.querySelector('iframe');
  activate.setAttribute('aria-pressed', 'false');
  activate.addEventListener('click', () => {
    const active = map.classList.toggle('map-is-active');
    activate.setAttribute('aria-pressed', String(active));
    frame.tabIndex = active ? 0 : -1;
  });

  const main = document.querySelector('main');
  const quiz = main.querySelector('.quiz-cta-btn');
  if (quiz && !quiz.getAttribute('href')) {
    const message = document.createElement('p');
    message.dataset.i18n = 'redesign-quiz-unavailable';
    const copy = window.TranslationEngine?.getTranslation(message.dataset.i18n);
    message.textContent = copy || 'Quiz unavailable';
    quiz.before(message);
    quiz.hidden = true;
  }

  const placeholder = '<placeholder>';
  const fields = main.querySelectorAll(
    '.home-leader-card h3, .home-leader-contacts a, .home-contact-v2-value, .home-contact-v2-note, ' +
      '.home-stat-card-value, .home-stat-card-source, .quiz-cta-description'
  );
  const cardSelectors = {
    'home-contact-v2-value': '.home-contact-v2-card',
    'home-stat-card-value': '.home-stat-card',
  };
  function hidePlaceholders() {
    fields.forEach((field) => {
      const selector = Object.keys(cardSelectors).find((name) => field.classList.contains(name));
      const card = selector ? field.closest(cardSelectors[selector]) : field;
      card.hidden = field.textContent.trim() === placeholder;
    });
    main.querySelectorAll('.home-leader-card').forEach((card) => {
      card.hidden = card.querySelector('h3').hidden;
    });
    main.querySelectorAll('.template-placeholder').forEach((field) => {
      field.hidden = field.textContent.trim() === placeholder;
    });
  }
  hidePlaceholders();
  new MutationObserver(hidePlaceholders).observe(main, {
    subtree: true,
    childList: true,
    characterData: true,
  });
})();
