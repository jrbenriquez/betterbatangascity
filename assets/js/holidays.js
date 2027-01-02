/* Upcoming dates follow Philippine time, independent of the visitor's timezone. */
(function () {
  var list = document.querySelector('[data-holiday-preview]');
  var data = document.getElementById('holiday-widget-data');
  var status = document.querySelector('[data-holiday-status]');
  if (!list || !data || !status) return;
  var holidays = JSON.parse(data.textContent);
  function element(tag, className, text) {
    var node = document.createElement(tag);
    node.className = className;
    node.textContent = text;
    return node;
  }
  function refreshHolidays() {
    var parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Manila',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(new Date());
    function part(type) {
      return parts.find(function (p) {
        return p.type === type;
      }).value;
    }
    var today = part('year') + '-' + part('month') + '-' + part('day');
    var upcoming = holidays
      .filter(function (h) {
        return h.date >= today;
      })
      .slice(0, 3);
    list.replaceChildren();
    upcoming.forEach(function (holiday) {
      var card = element('li', 'holiday-preview-card', '');
      card.dataset.holidayDate = holiday.date;
      var date = element(
        'time',
        'holiday-preview-date',
        (holiday.date === today ? 'Today · ' : '') +
          new Intl.DateTimeFormat('en-PH', {
            timeZone: 'Asia/Manila',
            month: 'short',
            day: 'numeric',
            weekday: 'short',
          }).format(new Date(holiday.date + 'T00:00:00+08:00'))
      );
      date.dateTime = holiday.date;
      var name = element('h3', 'holiday-preview-name', holiday.name);
      var type = element('span', 'holiday-preview-type', holiday.type);
      if (holiday.type.indexOf('Unverified') === 0) {
        type.classList.add('holiday-preview-type--unverified');
      }
      var scope = element('span', 'holiday-preview-scope', holiday.scope);
      card.append(date, name, type, scope);
      list.appendChild(card);
    });
    status.hidden = upcoming.length > 0;
    status.textContent = upcoming.length
      ? ''
      : 'The 2027 holiday calendar is complete. Check back for the next calendar.';
  }
  refreshHolidays();
  setInterval(refreshHolidays, 60000);
  document.addEventListener('visibilitychange', refreshHolidays);
})();
