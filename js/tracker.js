/* F1 Render: build tracker. Update MILESTONES when news comes in, and CHECKED. */
(() => {
  'use strict';
  const CHECKED = '20 December 2026';
  // state: done | next. tag: confirmed | reported | next.
  const MILESTONES = [
    { date: 'December 2024', state: 'done', tag: 'confirmed', title: 'Rwanda bids for a Grand Prix',
      text: 'At the FIA meetings in Kigali, President Kagame announces that Rwanda wants to bring Formula 1 back to Africa.' },
    { date: 'October 2026', state: 'done', tag: 'confirmed', title: 'Ten-year deal signed',
      text: 'Formula 1 confirms a 10-year deal for a Rwanda Grand Prix, the first race in Africa since South Africa in 1993. The ten years start with the first race.' },
    { date: 'October 2026', state: 'done', tag: 'confirmed', title: 'Site chosen: Bugesera',
      text: 'A new circuit about 40 km south of Kigali, next to the new international airport, built to FIA Grade 1, the level needed for F1.' },
    { date: 'October 2026', state: 'done', tag: 'reported', title: 'Designers at work',
      text: 'Reports say WurzDesign, led by former F1 driver Alex Wurz, is drawing the layout with Tilke Engineers. The final layout is not public yet.' },
    { date: 'Around 2028', state: 'next', tag: 'reported', title: 'New airport opens',
      text: 'Bugesera International Airport, next to the circuit, is expected to open around 2028.' },
    { date: 'To be announced', state: 'next', tag: 'next', title: 'Final layout revealed', text: 'The track map, length and corners become official.' },
    { date: 'To be announced', state: 'next', tag: 'next', title: 'Ground breaks', text: 'Construction of the circuit starts.' },
    { date: 'To be announced', state: 'next', tag: 'next', title: 'FIA inspection', text: 'The FIA checks the finished track before it can get its Grade 1 licence.' },
    { date: 'To be announced', state: 'next', tag: 'next', title: 'Race date and tickets', text: 'Formula 1 puts the race on the calendar and tickets go on sale.' },
    { date: 'Early 2030s', state: 'next', tag: 'next', title: 'Lights out in Rwanda', text: 'The first Rwanda Grand Prix.' }
  ];
  const TAG = { confirmed: 'Confirmed', reported: 'Reported', next: 'Coming up' };
  const line = document.getElementById('tr-line');
  if (!line) return;
  line.innerHTML = MILESTONES.map(m => `<li class="tr-step is-${m.state}"><span class="tr-dot" aria-hidden="true"></span><div><p class="tr-date">${m.date} <span class="tr-tag is-${m.tag}">${TAG[m.tag]}</span></p><h3>${m.title}</h3><p>${m.text}</p></div></li>`).join('');
  const done = MILESTONES.filter(m => m.state === 'done').length;
  const bar = document.getElementById('tr-bar');
  bar.setAttribute('aria-valuemax', MILESTONES.length);
  bar.setAttribute('aria-valuenow', done);
  bar.setAttribute('aria-valuetext', `${done} of ${MILESTONES.length} milestones done`);
  bar.firstElementChild.style.width = (done / MILESTONES.length * 100) + '%';
  line.style.setProperty('--done', ((done - 0.5) / MILESTONES.length * 100) + '%');
  document.getElementById('tr-summary').textContent = `${done} of ${MILESTONES.length} milestones done. Next up: ${MILESTONES.find(m => m.state === 'next').title.toLowerCase()}.`;
  document.getElementById('tr-checked').textContent = `Last checked ${CHECKED}. Spotted news we missed? Use "Report an issue" at the bottom of the page.`;
})();
