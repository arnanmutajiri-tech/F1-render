/* F1 Render: Race Weekend Planner.
   Everything runs in the browser. Nothing is sent anywhere.
   Prices are planning estimates in USD; official fees are dated and sourced in comments. */
(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const form = $('#pl-form');
  if (!form) return;

  // Per person, per night or day, in USD. Estimates for planning only.
  const STYLE = {
    budget:  { name: 'Budget',  stay: [30, 70],   food: [10, 20], move: [5, 15],   note: 'guesthouses and hostels, buses and moto taxis' },
    comfort: { name: 'Comfort', stay: [90, 200],  food: [25, 50], move: [20, 40],  note: 'mid-range hotels, taxis and shuttles' },
    luxury:  { name: 'Luxury',  stay: [300, 700], food: [60, 120], move: [60, 120], note: 'top hotels and a private driver' }
  };

  // Visitor groups for official fees.
  // rw/eac: Rwandan and East African citizens. af: other Africans. intl: everyone else.
  const GROUP = { rw: 'local', eac: 'local', af: 'africa', eu: 'intl', me: 'intl', am: 'intl', oc: 'intl' };

  // Gorilla permit (Rwanda Development Board): $1,500 international; promotional $500 other
  // Africans / African residents and $200 Rwandans / EAC citizens, extended to end of 2026,
  // not valid June to October (The New Times / AllAfrica, Jan 2026).
  // Akagera day entry (African Parks 2025 price list): $100 international, $50 other Africans,
  // about $16 (15,000 RWF) Rwandan / EAC citizens. Game drives cost extra.
  const EXTRAS = {
    kigali:   { days: 1, title: 'Kigali city day', fee: { local: 0, africa: 0, intl: 0 },
      text: 'Kigali Genocide Memorial (free entry, give time to it), Kimironko market, coffee and brochettes in Nyamirambo, sunset at Mount Kigali.' },
    gorillas: { days: 2, title: 'Mountain gorillas', fee: { local: 200, africa: 500, intl: 1500 },
      text: 'Drive about 2.5 hours north to Musanze and stay the night. Trek in Volcanoes National Park early the next morning, then drive back. Permits are limited: book months ahead with the Rwanda Development Board.' },
    akagera:  { days: 1, title: 'Akagera safari', fee: { local: 16, africa: 50, intl: 100 },
      text: 'Leave Kigali before dawn, about 2.5 hours east. Game drive for the Big Five, boat trip on Lake Ihema, back after dark. Vehicle and guide cost extra.' },
    kivu:     { days: 2, title: 'Lake Kivu', fee: { local: 0, africa: 0, intl: 0 },
      text: 'About 3.5 hours west to Rubavu. Beaches, a boat to the islands, fish dinners by the lake. Drive back the next afternoon.' }
  };

  const FLY = {
    rw:  'No flight needed. Plan the road trip to Bugesera instead (see below).',
    eac: 'Short direct flights to Kigali from Nairobi, Entebbe, Dar es Salaam, Bujumbura and more. Buses also run from Kampala and Nairobi.',
    af:  'RwandAir and other African airlines fly to Kigali from many African capitals, often direct or with one stop in Nairobi, Addis Ababa or Johannesburg.',
    eu:  'Usually one stop, for example via Brussels, Amsterdam, Istanbul, Doha or Addis Ababa. Some routes from London are direct.',
    me:  'Direct from Dubai and Doha, or one stop via those hubs or Addis Ababa from most of Asia.',
    am:  'Usually two stops, for example via Europe, Doha, Dubai or Addis Ababa.',
    oc:  'Usually two stops, for example via Dubai, Doha or Johannesburg.'
  };

  const RACE = [
    { title: 'Friday: practice', text: 'Get to the circuit early to explore the fan zone. Two practice sessions in the afternoon.' },
    { title: 'Saturday: qualifying', text: 'Final practice and qualifying, where the grid is set. Fan zone music in the evening.' },
    { title: 'Sunday: race day', text: 'Leave very early. Driver parade, then lights out. Stay for the podium, then let the traffic clear.' }
  ];

  let style = 'comfort';
  const fmt = n => '$' + Math.round(n).toLocaleString('en-US');
  const range = (a, b) => (a === b ? fmt(a) : fmt(a) + ' to ' + fmt(b));

  const read = () => ({
    from: $('#pl-from').value,
    cw: $('#pl-cw').checked,
    nights: +$('#pl-nights').value,
    style,
    extras: [...form.querySelectorAll('input[name="x"]:checked')].map(i => i.value)
  });

  const visaText = s => {
    if (s.from === 'rw') return 'No visa needed.';
    if (s.from === 'eac') return 'Free for East African Community citizens, given at the border.';
    if (s.from === 'af' || s.cw) return 'Rwanda waives the visa fee for citizens of African Union, Commonwealth and La Francophonie countries (free single entry, 30 days). Check your passport with Irembo / Rwanda migration before you travel.';
    return 'Tourist visa US$50 single entry (US$70 multiple), on arrival or online before you go. Check Rwanda migration for your country.';
  };

  const build = () => {
    const s = read(), st = STYLE[s.style], g = GROUP[s.from];
    const days = [];
    const arrive = { title: 'Arrive in Kigali', text: s.from === 'rw' ? 'Settle in near Kigali or Bugesera. Pick up anything you need for the weekend.' : 'Land at Kigali International Airport, get a local SIM and mobile money, rest up.' };
    days.push(arrive);
    let spare = s.nights - 4; // arrival night plus the three race-weekend nights
    const before = [], after = [];
    const chosen = s.extras.slice().sort((a, b) => (b === 'kigali') - (a === 'kigali')).map(k => Object.assign({ key: k }, EXTRAS[k]));
    const dropped = [];
    chosen.forEach((x, i) => {
      if (x.days > spare) { dropped.push(x.title); return; }
      spare -= x.days;
      (x.key === 'kigali' ? before : after).push(x);
    });
    before.forEach(x => days.push({ title: x.title, text: x.text, extra: true }));
    RACE.forEach(r => days.push(r));
    after.forEach(x => {
      for (let d = 0; d < x.days; d++) days.push({ title: x.title + (x.days > 1 ? (d === 0 ? ' (day 1)' : ' (day 2)') : ''), text: d === 0 ? x.text : 'Slow morning, then travel back to Kigali.', extra: true });
    });
    while (spare-- > 0) days.push({ title: 'Free day', text: 'Rest, shop for Made in Rwanda crafts, or add one of the trips above.' });
    days.push({ title: 'Fly home', text: s.from === 'rw' ? 'Head home.' : 'Leave plenty of time: the day after a race is the busiest at the airport.' });

    // Days in the list are calendar days; the last day is departure.
    $('#pl-days').innerHTML = days.map((d, i) => `<li class="pl-day${d.extra ? ' is-extra' : ''}${/^(Friday|Saturday|Sunday)/.test(d.title) ? ' is-race' : ''}"><span class="pl-n">Day ${i + 1}</span><h3>${d.title}</h3><p>${d.text}</p></li>`).join('');

    const warn = $('#pl-warn');
    warn.hidden = !dropped.length;
    if (dropped.length) warn.textContent = `Not enough nights for: ${dropped.join(', ')}. Add more nights to fit them in.`;

    const n = s.nights, lines = [];
    const stay = [st.stay[0] * n, st.stay[1] * n];
    const food = [st.food[0] * (n + 1), st.food[1] * (n + 1)];
    const move = [st.move[0] * (n + 1), st.move[1] * (n + 1)];
    lines.push([`Stay, ${n} nights (${st.note})`, stay]);
    lines.push(['Food and drinks', food]);
    lines.push(['Getting around', move]);
    let fees = 0;
    chosen.filter(x => !dropped.includes(x.title)).forEach(x => { const f = x.fee[g]; if (f) { fees += f; lines.push([x.title + ' (official fee)', [f, f]]); } });
    const visa = s.from === 'rw' || s.from === 'eac' || s.from === 'af' || s.cw ? 0 : 50;
    if (visa) lines.push(['Visa', [visa, visa]]);
    const lo = lines.reduce((a, l) => a + l[1][0], 0), hi = lines.reduce((a, l) => a + l[1][1], 0);
    $('#pl-total').textContent = range(lo, hi);
    $('#pl-lines').innerHTML = lines.map(l => `<li><span>${l[0]}</span><b>${range(l[1][0], l[1][1])}</b></li>`).join('');
    $('#pl-visa').textContent = visaText(s);
    $('#pl-fly').textContent = FLY[s.from] + (s.from === 'rw' ? '' : ' Bugesera International Airport, next to the circuit, is expected to open around 2028. Book early: race weekends fill flights and hotels fast.');
    if (s.extras.includes('gorillas') && !dropped.includes('Mountain gorillas') && g !== 'intl') {
      $('#pl-lines').insertAdjacentHTML('beforeend', '<li class="pl-note">Reduced gorilla permit prices are promotional and are not valid June to October.</li>');
    }

    // Shareable link (no personal data).
    const q = new URLSearchParams({ from: s.from, n: s.nights, s: s.style, x: s.extras.join('.'), cw: s.cw ? 1 : 0 });
    history.replaceState(null, '', '#' + q.toString());
    lastText = ['F1 Render · Rwanda Grand Prix weekend plan', '', `From: ${$('#pl-from').selectedOptions[0].text}`, `Nights: ${n} · Style: ${st.name}`, '',
      ...days.map((d, i) => `Day ${i + 1} · ${d.title}\n  ${d.text}`), '', `Budget per person (estimate, USD, without flights or tickets): ${range(lo, hi)}`,
      ...lines.map(l => `  - ${l[0]}: ${range(l[1][0], l[1][1])}`), '', 'Visa: ' + visaText(s), '', 'Flights: ' + FLY[s.from], '',
      'Estimates only. Check official sources before you book.', location.href].join('\n');
  };
  let lastText = '';

  // Restore a shared plan.
  try {
    const q = new URLSearchParams(location.hash.slice(1));
    if (q.get('from') && $('#pl-from').querySelector(`option[value="${CSS.escape(q.get('from'))}"]`)) $('#pl-from').value = q.get('from');
    if (q.get('n')) $('#pl-nights').value = Math.min(12, Math.max(4, +q.get('n') || 5));
    if (STYLE[q.get('s')]) style = q.get('s');
    if (q.get('cw') === '1') $('#pl-cw').checked = true;
    if (q.has('x')) { const xs = q.get('x').split('.'); form.querySelectorAll('input[name="x"]').forEach(i => { i.checked = xs.includes(i.value); }); }
  } catch (_) { /* ignore a broken link */ }

  const styleBtns = [...form.querySelectorAll('[data-style]')];
  const setStyle = v => { style = v; styleBtns.forEach(b => b.setAttribute('aria-checked', b.dataset.style === v)); build(); };
  styleBtns.forEach((b, i) => {
    b.addEventListener('click', () => setStyle(b.dataset.style));
    b.addEventListener('keydown', e => {
      const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
      if (!d) return; e.preventDefault();
      const nb = styleBtns[(i + d + styleBtns.length) % styleBtns.length]; nb.focus(); setStyle(nb.dataset.style);
    });
  });
  const nOut = $('#pl-nights-out');
  form.addEventListener('input', () => { nOut.textContent = $('#pl-nights').value; build(); });
  form.addEventListener('change', build);
  form.addEventListener('submit', e => e.preventDefault());

  $('#pl-save').addEventListener('click', () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([lastText], { type: 'text/plain' }));
    a.download = 'rwanda-gp-plan.txt';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  });
  const shareBtn = $('#pl-share');
  shareBtn.addEventListener('click', () => {
    const done = () => { shareBtn.textContent = 'Link copied'; setTimeout(() => { shareBtn.textContent = 'Copy link'; }, 2000); };
    if (navigator.clipboard) navigator.clipboard.writeText(location.href).then(done, () => {});
  });

  nOut.textContent = $('#pl-nights').value;
  setStyle(style);
})();
