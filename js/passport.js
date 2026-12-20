/* F1 Render: fan passport. Answer a question per stop to earn its stamp.
   Progress and name stay in localStorage on this device. */
(() => {
  'use strict';
  const STOPS = [
    { id: 'kigali', place: 'Kigali', ico: '◉', q: 'Rwanda\'s capital, home of the glowing Convention Centre dome, is…', a: ['Kigali', 'Huye', 'Musanze'], ok: 0 },
    { id: 'bugesera', place: 'Bugesera circuit', ico: '🏁', q: 'About how far south of Kigali is the planned circuit?', a: ['About 4 km', 'About 40 km', 'About 400 km'], ok: 1 },
    { id: 'volcanoes', place: 'Volcanoes National Park', ico: '▲', q: 'Which famous animal do visitors trek to see in Volcanoes National Park?', a: ['Mountain gorillas', 'Polar bears', 'Kangaroos'], ok: 0 },
    { id: 'kivu', place: 'Lake Kivu', ico: '≈', q: 'Lake Kivu lies on Rwanda\'s border with…', a: ['Kenya', 'DR Congo', 'Egypt'], ok: 1 },
    { id: 'akagera', place: 'Akagera National Park', ico: '✦', q: 'Akagera has the Big Five. Which one is NOT in the Big Five?', a: ['Lion', 'Rhino', 'Giraffe', 'Elephant'], ok: 2 },
    { id: 'lights', place: 'The start', ico: '●', q: 'How many red lights come on before a Formula 1 race starts?', a: ['Three', 'Five', 'Ten'], ok: 1 },
    { id: 'points', place: 'The podium', ico: '25', q: 'How many points does the race winner get?', a: ['10', '25', '100'], ok: 1 },
    { id: 'flags', place: 'The marshals', ico: '⚑', q: 'Which flag tells a driver that a faster car is about to lap them?', a: ['Blue', 'Green', 'Chequered'], ok: 0 }
  ];
  const KEY = 'f1Passport';
  const $ = id => document.getElementById(id);
  const grid = $('pp-grid');
  if (!grid) return;
  let got = [];
  try { got = JSON.parse(localStorage.getItem(KEY) || '[]').filter(id => STOPS.some(s => s.id === id)); } catch (_) { got = []; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(got)); } catch (_) { /* private mode */ } };
  const nameIn = $('pp-name');
  try { nameIn.value = localStorage.getItem(KEY + 'Name') || ''; } catch (_) { /* ignore */ }

  const render = () => {
    grid.innerHTML = STOPS.map((s, i) => {
      const has = got.includes(s.id);
      return `<button type="button" class="pp-stamp${has ? ' has' : ''}" data-i="${i}" aria-label="${s.place}: ${has ? 'stamp collected' : 'answer to collect the stamp'}">` +
        `<span class="pp-ring" aria-hidden="true"><span class="pp-ico">${s.ico}</span></span><b>${s.place}</b><small>${has ? 'Collected' : 'Answer to collect'}</small></button>`;
    }).join('');
    $('pp-count').textContent = got.length;
    $('pp-total').textContent = STOPS.length;
    const all = got.length === STOPS.length;
    $('pp-download').disabled = !all;
    $('pp-card-state').textContent = all ? 'All stamps collected. Add your name and download your card.' : `Collect all ${STOPS.length} stamps to unlock your card. ${STOPS.length - got.length} to go.`;
    draw();
  };

  // Question dialog
  const dlg = $('pp-dialog'), answers = $('pp-answers'), fb = $('pp-feedback');
  let cur = null;
  const open = i => {
    cur = STOPS[i];
    $('pp-q-place').textContent = cur.place;
    $('pp-q-title').textContent = cur.q;
    fb.textContent = got.includes(cur.id) ? 'You already have this stamp.' : '';
    answers.innerHTML = cur.a.map((t, n) => `<button type="button" class="btn-ghost" data-n="${n}">${t}</button>`).join('');
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    if (window.f1Lenis) window.f1Lenis.stop();
    answers.querySelector('button').focus();
  };
  const close = () => { if (dlg.open) dlg.close(); };
  dlg.addEventListener('close', () => { if (window.f1Lenis) window.f1Lenis.start(); });
  $('pp-close').addEventListener('click', close);
  answers.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || !cur) return;
    if (+b.dataset.n === cur.ok) {
      b.classList.add('right');
      fb.textContent = 'Correct! Stamp collected.';
      if (!got.includes(cur.id)) { got.push(cur.id); save(); }
      render();
      setTimeout(close, 900);
    } else {
      b.classList.add('wrong'); b.disabled = true;
      fb.textContent = 'Not quite. Try again.';
    }
  });
  grid.addEventListener('click', e => { const b = e.target.closest('.pp-stamp'); if (b) open(+b.dataset.i); });
  $('pp-reset').addEventListener('click', () => { got = []; save(); render(); });
  nameIn.addEventListener('input', () => { try { localStorage.setItem(KEY + 'Name', nameIn.value); } catch (_) { /* ignore */ } draw(); });

  // Fan card on a canvas
  const cv = $('pp-canvas'), cx = cv.getContext('2d');
  function draw() {
    const W = cv.width, H = cv.height, all = got.length === STOPS.length;
    const g = cx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#16181d'); g.addColorStop(1, '#07080a');
    cx.fillStyle = g; cx.fillRect(0, 0, W, H);
    cx.fillStyle = '#ed1734'; cx.fillRect(0, 0, W, 18); cx.fillRect(0, H - 18, W, 18);
    cx.save(); cx.globalAlpha = .08; cx.fillStyle = '#ed1734';
    cx.beginPath(); cx.moveTo(W * .55, 0); cx.lineTo(W, 0); cx.lineTo(W, H * .5); cx.closePath(); cx.fill(); cx.restore();
    cx.textBaseline = 'alphabetic';
    cx.fillStyle = '#fff'; cx.font = '900 64px "Barlow Condensed", Impact, sans-serif';
    cx.fillText('F1', 80, 140); cx.fillStyle = '#ed1734'; cx.fillText('RENDER', 80 + cx.measureText('F1 ').width, 140);
    cx.fillStyle = '#a8adb5'; cx.font = '700 30px "Barlow Condensed", sans-serif';
    cx.fillText('RWANDA GRAND PRIX · FAN PASSPORT', 80, 190);
    cx.fillStyle = '#fff'; cx.font = '900 120px "Barlow Condensed", Impact, sans-serif';
    const nm = (nameIn.value.trim() || 'YOUR NAME').toUpperCase();
    let size = 120; while (size > 60 && cx.measureText(nm).width > W - 160) { size -= 6; cx.font = `900 ${size}px "Barlow Condensed", Impact, sans-serif`; }
    cx.fillText(nm, 80, 360);
    cx.fillStyle = all ? '#ed1734' : '#a8adb5'; cx.font = '800 36px "Barlow Condensed", sans-serif';
    cx.fillText(all ? 'F1 RENDER SUPERFAN · ALL STAMPS COLLECTED' : `${got.length} OF ${STOPS.length} STAMPS`, 80, 420);
    const cols = 4, r = 92, gx = (W - 160) / cols;
    STOPS.forEach((s, i) => {
      const x = 80 + gx * (i % cols) + gx / 2, y = 600 + Math.floor(i / cols) * 300, has = got.includes(s.id);
      cx.save(); cx.translate(x, y); cx.rotate((i % 2 ? 1 : -1) * 0.12);
      cx.lineWidth = 6; cx.strokeStyle = has ? '#ed1734' : '#ffffff26'; cx.setLineDash(has ? [] : [10, 10]);
      cx.beginPath(); cx.arc(0, 0, r, 0, Math.PI * 2); cx.stroke();
      cx.setLineDash([]); cx.lineWidth = 2; cx.beginPath(); cx.arc(0, 0, r - 14, 0, Math.PI * 2); cx.stroke();
      cx.fillStyle = has ? '#ed1734' : '#ffffff40'; cx.textAlign = 'center';
      cx.font = '900 52px "Barlow Condensed", sans-serif'; cx.fillText(s.ico, 0, 16);
      cx.restore();
      cx.textAlign = 'center'; cx.fillStyle = has ? '#fff' : '#ffffff55'; cx.font = '700 24px "Barlow Condensed", sans-serif';
      cx.fillText(s.place.toUpperCase(), x, y + r + 44);
      cx.textAlign = 'left';
    });
    cx.fillStyle = '#a8adb5'; cx.font = '600 26px Barlow, sans-serif';
    cx.fillText('Bugesera · Rwanda · First race expected in the early 2030s', 80, H - 110);
    cx.fillStyle = '#6b7079'; cx.font = '500 22px Barlow, sans-serif';
    cx.fillText('f1-render · arnan-project · Not affiliated with Formula 1', 80, H - 64);
  }
  $('pp-download').addEventListener('click', () => {
    draw();
    cv.toBlob(b => {
      if (!b) return;
      const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'f1-render-fan-card.png';
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    }, 'image/png');
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
  render();
})();
