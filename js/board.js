/* F1 Render: local board. Listings are checked by the site owner and added to LISTINGS by hand.
   The sign-up form only opens the visitor's email app; nothing is stored or sent by the site. */
(() => {
  'use strict';
  const OWNER = ['arnanmutajiri2005', 'gmail.com'].join('@');
  const TYPES = [
    { id: 'stay', name: 'Places to stay', ico: '🛏' },
    { id: 'guide', name: 'Guides and tours', ico: '🧭' },
    { id: 'transport', name: 'Drivers and transport', ico: '🚐' },
    { id: 'food', name: 'Food and drinks', ico: '🍢' },
    { id: 'volunteer', name: 'Volunteers', ico: '🤝' }
  ];
  // Approved listings only, e.g. { type: 'stay', name: '...', area: 'Nyamata', about: '...', phone: '+250...' }
  const LISTINGS = [];

  const grid = document.getElementById('bd-grid'), filter = document.getElementById('bd-filter');
  if (!grid) return;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let current = 'all';
  const render = () => {
    const show = TYPES.filter(t => current === 'all' || t.id === current);
    grid.innerHTML = show.map(t => {
      const items = LISTINGS.filter(l => l.type === t.id);
      const body = items.length
        ? items.map(l => `<div class="bd-item"><b>${esc(l.name)}</b><span>${esc(l.area)}</span><p>${esc(l.about)}</p>${l.phone ? `<a href="tel:${esc(l.phone.replace(/\s/g, ''))}">${esc(l.phone)}</a>` : ''}</div>`).join('')
        : `<p class="bd-empty">No listings yet. Be the first.</p><a class="text-link" href="#join-board" data-type="${t.id}">List here <span aria-hidden="true">→</span></a>`;
      return `<div class="card bd-card"><h3><span aria-hidden="true">${t.ico}</span> ${t.name}</h3>${body}</div>`;
    }).join('');
  };
  filter.innerHTML = '<button type="button" aria-pressed="true" data-f="all">All</button>' + TYPES.map(t => `<button type="button" aria-pressed="false" data-f="${t.id}">${t.name}</button>`).join('');
  filter.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    current = b.dataset.f;
    filter.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
    render();
  });
  const form = document.getElementById('bd-form'), type = document.getElementById('bd-type');
  type.innerHTML = TYPES.map(t => `<option value="${t.id}">${t.name}</option>`).join('');
  grid.addEventListener('click', e => { const a = e.target.closest('[data-type]'); if (a) type.value = a.dataset.type; });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const msg = document.getElementById('bd-msg');
    if (!form.checkValidity()) { form.reportValidity(); return; }
    const d = Object.fromEntries(new FormData(form));
    const tname = TYPES.find(t => t.id === d.type).name;
    const body = `Please add me to the F1 Render local board.\n\nName or business: ${d.name}\nType: ${tname}\nArea: ${d.area}\nPhone or WhatsApp: ${d.phone}\nWhat I offer: ${d.about}\n\nI agree that these details can be shown on the F1 Render website.`;
    location.href = `mailto:${OWNER}?subject=${encodeURIComponent('F1 Render local board: ' + d.name)}&body=${encodeURIComponent(body)}`;
    msg.textContent = 'Your email app should open with your details. Press send there. We will check your listing and add it soon.';
  });
  render();
})();
