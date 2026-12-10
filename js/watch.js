/* Watch page: 2027 season (official calendar), next-race countdown, filters,
   "add to calendar" (.ics made in the browser) and the race-day tower. */
(() => {
  'use strict';
  // [round, name, venue, country code, first day (Fri), last day (Sun), sprint]
  // Source: the 2027 calendar published by Formula 1 (announced Dec 2026).
  const R = [
    [1, 'Bahrain', 'Sakhir', 'BH', '2027-03-12', '2027-03-14', 1], [2, 'Saudi Arabia', 'Jeddah', 'SA', '2027-03-19', '2027-03-21', 0],
    [3, 'Australia', 'Melbourne', 'AU', '2027-04-02', '2027-04-04', 1], [4, 'Japan', 'Suzuka', 'JP', '2027-04-09', '2027-04-11', 1],
    [5, 'China', 'Shanghai', 'CN', '2027-04-16', '2027-04-18', 0], [6, 'Miami', 'Miami', 'US', '2027-04-30', '2027-05-02', 0],
    [7, 'Canada', 'Montreal', 'CA', '2027-05-21', '2027-05-23', 1], [8, 'Monaco', 'Monte Carlo', 'MC', '2027-06-04', '2027-06-06', 1],
    [9, 'Portugal', 'Portimão', 'PT', '2027-06-18', '2027-06-20', 0], [10, 'Great Britain', 'Silverstone', 'GB', '2027-07-02', '2027-07-04', 1],
    [11, 'Austria', 'Spielberg', 'AT', '2027-07-09', '2027-07-11', 0], [12, 'Belgium', 'Spa-Francorchamps', 'BE', '2027-07-23', '2027-07-25', 0],
    [13, 'Hungary', 'Budapest', 'HU', '2027-07-30', '2027-08-01', 0], [14, 'Italy', 'Monza', 'IT', '2027-09-03', '2027-09-05', 1],
    [15, 'Spain', 'Madrid', 'ES', '2027-09-10', '2027-09-12', 0], [16, 'Azerbaijan', 'Baku', 'AZ', '2027-09-24', '2027-09-26', 0],
    [17, 'Türkiye', 'Istanbul', 'TR', '2027-10-01', '2027-10-03', 0], [18, 'Singapore', 'Marina Bay', 'SG', '2027-10-08', '2027-10-10', 0],
    [19, 'United States', 'Austin', 'US', '2027-10-22', '2027-10-24', 0], [20, 'Mexico', 'Mexico City', 'MX', '2027-10-29', '2027-10-31', 0],
    [21, 'Brazil', 'São Paulo', 'BR', '2027-11-05', '2027-11-07', 1], [22, 'Las Vegas', 'Las Vegas', 'US', '2027-11-18', '2027-11-20', 0],
    [23, 'Qatar', 'Lusail', 'QA', '2027-12-03', '2027-12-05', 1], [24, 'Abu Dhabi', 'Yas Marina', 'AE', '2027-12-10', '2027-12-12', 1]
  ].map(r => ({ round: r[0], name: r[1], venue: r[2], cc: r[3], start: new Date(r[4] + 'T00:00:00Z'), end: new Date(r[5] + 'T23:59:59Z'), from: r[4], to: r[5], sprint: !!r[6] }));

  const flag = cc => cc.replace(/./g, c => String.fromCodePoint(127397 + c.charCodeAt(0)));
  const fmt = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short', timeZone: 'UTC' });
  const range = r => `${fmt.format(r.start)} – ${fmt.format(r.end)}`;
  const now = () => Date.now();
  const state = r => now() > r.end ? 'done' : now() >= r.start ? 'live' : 'next';
  const nextRace = () => R.find(r => state(r) !== 'done');

  // ---- Season grid
  const grid = document.getElementById('season-grid');
  const upcoming = nextRace();
  grid.innerHTML = R.map(r => {
    const s = state(r), tag = s === 'live' ? '<span class="tag tag-live">This weekend</span>' : r === upcoming ? '<span class="tag tag-next">Next</span>' : s === 'done' ? '<span class="tag tag-done">Finished</span>' : '';
    return `<li class="race-card spot ${s}" data-sprint="${r.sprint}" data-state="${s}"><span class="rc-round">R${String(r.round).padStart(2, '0')}</span>` +
      `<span class="rc-flag" aria-hidden="true">${flag(r.cc)}</span><h3>${r.name}</h3><p>${r.venue}</p><p class="rc-date">${range(r)}</p>` +
      `<div class="rc-tags">${r.sprint ? '<span class="tag tag-sprint">Sprint</span>' : ''}${tag}</div>` +
      `<button type="button" class="rc-ics" data-round="${r.round}" aria-label="Add the ${r.name} Grand Prix to my calendar">+ Calendar</button></li>`;
  }).join('');

  // ---- Filters
  const fbtns = [...document.querySelectorAll('[data-season-filter] button')];
  fbtns.forEach(b => b.addEventListener('click', () => {
    fbtns.forEach(x => x.setAttribute('aria-pressed', x === b));
    [...grid.children].forEach(li => {
      const f = b.dataset.f;
      li.hidden = f === 'sprint' ? li.dataset.sprint !== 'true' : f === 'upcoming' ? li.dataset.state === 'done' : false;
    });
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();
  }));

  // ---- Add to calendar: an all-day event file made in the browser, nothing is sent anywhere.
  const ics = r => {
    const d = s => s.replace(/-/g, '');
    const endPlus = new Date(r.end.getTime() + 1000).toISOString().slice(0, 10);
    const txt = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//F1 Render//Watch//EN', 'BEGIN:VEVENT',
      `UID:f1render-2027-r${r.round}@f1render`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`,
      `DTSTART;VALUE=DATE:${d(r.from)}`, `DTEND;VALUE=DATE:${d(endPlus)}`,
      `SUMMARY:F1 ${r.name} Grand Prix${r.sprint ? ' (Sprint weekend)' : ''}`, `LOCATION:${r.venue}`,
      'DESCRIPTION:Race weekend. Check formula1.com for session times.', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([txt], { type: 'text/calendar' }));
    a.download = `f1-2027-${r.name.toLowerCase().replace(/[^a-z]+/g, '-')}.ics`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  grid.addEventListener('click', e => { const b = e.target.closest('.rc-ics'); if (b) ics(R[b.dataset.round - 1]); });

  // ---- Next race countdown
  const nr = nextRace();
  const $ = id => document.getElementById(id);
  if (!nr) {
    $('nr-name').textContent = '2027 season complete'; $('nr-count').hidden = true; $('nr-ics').hidden = true;
  } else {
    $('nr-name').textContent = `${flag(nr.cc)} ${nr.name} Grand Prix`;
    $('nr-where').textContent = `Round ${nr.round} · ${nr.venue} · ${range(nr)}${nr.sprint ? ' · Sprint weekend' : ''}`;
    $('nr-ics').addEventListener('click', () => ics(nr));
    const units = { d: 86400, h: 3600, m: 60, s: 1 };
    const cells = [...document.querySelectorAll('#nr-count b')];
    const tick = () => {
      let left = Math.max(0, Math.floor((nr.start - now()) / 1000));
      if (state(nr) === 'live') { $('nr-state').textContent = 'Live this weekend'; document.body.classList.add('race-live'); $('nr-note').textContent = 'The race weekend is on now. Follow it on the official links below.'; }
      cells.forEach(c => { const u = units[c.dataset.u]; const v = Math.floor(left / u); left -= v * u; c.textContent = String(v).padStart(2, '0'); });
    };
    tick(); setInterval(tick, 1000);
  }

  // ---- Race-day tower: the next few rounds, like a timing tower.
  const tower = document.querySelector('.mv-tower');
  if (tower) {
    const i = Math.max(0, R.indexOf(nr || R[R.length - 1]));
    tower.innerHTML = R.slice(i, i + 8).map((r, n) => `<li><b>${n + 1}</b><span>${r.cc}</span><em>${fmt.format(r.start)}</em></li>`).join('');
  }
})();
