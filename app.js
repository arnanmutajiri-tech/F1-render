/* F1 Render: shared site script.
   Keeps every original feature (navigation, loader, media loading, countdown,
   counters, card tilt, scroll progress, parallax, pinned video, fan form) and
   adds GSAP + ScrollTrigger storytelling when those libraries are available.
   If GSAP fails to load, the original lightweight behaviour still runs. */
(() => {
  'use strict';
  const P = location.pathname.split('/').pop() || 'index.html';
  const B = document.body;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const smallScreen = matchMedia('(max-width: 800px)').matches;
  const G = window.gsap, ST = window.ScrollTrigger;
  const useGsap = !!(G && ST) && !reduce;
  if (useGsap) G.registerPlugin(ST);
  B.classList.toggle('gsap-on', useGsap);

  /* ---------- Navigation, skip link and footer ---------- */
  const L = [
    ['index.html', 'Home', [['#car', '3D car'], ['#story', 'The story'], ['#machine', 'The machine'], ['#night', 'Kigali night'], ['#founder', 'Founder']]],
    ['calendar.html', 'Calendar', [['#timeline', 'Timeline'], ['#lights', 'Lights out'], ['#weekend', 'Race weekend']]],
    ['drivers.html', 'Drivers & teams', [['#grid', 'Driver grid'], ['#teams', 'Teams'], ['#garage', 'Garage life']]],
    ['tickets.html', 'Tickets & fan zone', [['#seats', 'Where you could sit'], ['#buy', 'Where to buy'], ['#food', 'Food delivery'], ['#fanzone', 'Fan zone'], ['#join', 'Fan list']]],
    ['watch.html', 'Watch', [['#next', 'Next race'], ['#season', '2027 calendar'], ['#where', 'Where to follow'], ['#screens', 'Race-day screens']]],
    ['rwanda.html', 'Rwanda & track', [['#kigali', 'Kigali at night'], ['#facts', 'Track facts'], ['#world', 'Globe: road to Kigali'], ['#circuit-3d', '3D circuit'], ['#map', 'Circuit map'], ['#route', 'Fan route']]]
  ];
  // Each top link has a small button that opens a drop-down of that page's sections.
  const navItem = (l, i) => {
    const here = l[0] === P;
    return `<span class="nav-item"><a href="${l[0]}"${here ? ' class="on" aria-current="page"' : ''}>${l[1]}</a>` +
      `<button type="button" class="dd-btn" aria-expanded="false" aria-controls="dd-${i}" aria-label="${l[1]}: sections"><span aria-hidden="true"></span></button>` +
      `<span class="dd" id="dd-${i}" data-lenis-prevent><b class="dd-head">${l[1]}</b>` +
      l[2].map(s => `<a href="${here ? '' : l[0]}${s[0]}">${s[1]}</a>`).join('') + '</span></span>';
  };
  const main = document.querySelector('main');
  if (main) { if (!main.id) main.id = 'main'; main.setAttribute('tabindex', '-1'); }
  B.insertAdjacentHTML('afterbegin',
    '<a class="skip-link" href="#main">Skip to content</a>' +
    '<div id="scroll-progress" aria-hidden="true"></div>' +
    '<nav class="site-nav" aria-label="Main navigation"><a class="brand" href="index.html" aria-label="F1 Render home"><b>F1 <i>RENDER</i></b><small>Rwanda GP</small></a><div class="nav-links">' +
    L.map(navItem).join('') +
    '</div></nav>');
  B.insertAdjacentHTML('beforeend',
    '<footer><div class="foot-brand"><b>F1 <i>RENDER</i></b><p>The Formula 1 African Grand Prix in Rwanda, brought to life.</p>' +
    '<p class="foot-founder" data-tilt3d>Created by <span class="founder-3d founder-3d-sm" data-text="ARNAN">ARNAN</span> <small>Founder</small></p></div>' +
    '<nav class="foot-links" aria-label="Footer">' + L.map(l => `<a href="${l[0]}">${l[1]}</a>`).join('') + '<button type="button" class="report-open">Report an issue</button></nav>' +
    '<p class="foot-legal">arnan-project <small>· Not affiliated with Formula 1. Photos and trademarks belong to their owners.</small></p></footer>');
  const navEl = document.querySelector('.site-nav');
  B.insertAdjacentHTML('beforeend',
    '<button type="button" class="back-top" aria-label="Back to top"><svg viewBox="0 0 48 48" aria-hidden="true"><circle class="bt-track" cx="24" cy="24" r="21"/><circle class="bt-ring" cx="24" cy="24" r="21"/></svg><span aria-hidden="true">↑</span></button>');
  const backTop = document.querySelector('.back-top'), btRing = backTop.querySelector('.bt-ring');
  const RING = 2 * Math.PI * 21;
  btRing.style.strokeDasharray = RING; btRing.style.strokeDashoffset = RING;

  /* ---------- Smooth scrolling (Lenis), tied to GSAP's clock so ScrollTrigger stays in sync ---------- */
  let lenis = null;
  if (!reduce && typeof window.Lenis === 'function') {
    try {
      lenis = new window.Lenis({ lerp: 0.1, wheelMultiplier: 1, smoothWheel: true, autoRaf: !useGsap });
      window.f1Lenis = lenis;
      if (useGsap) {
        lenis.on('scroll', ST.update);
        G.ticker.add(t => lenis.raf(t * 1000));
        G.ticker.lagSmoothing(0);
      }
    } catch (_) { lenis = null; }
  }
  // One scroll helper for anchors, menus and the back-to-top button.
  const scrollToTarget = (target, opts = {}) => {
    // Lenis already respects the page's scroll-padding (80px for the nav), so no extra offset is needed.
    // If lazy images change the layout during the glide, it settles on the right spot at the end.
    if (lenis) lenis.scrollTo(target, { duration: 1.4, ...opts, offset: 0, onComplete: () => {
      if (target instanceof Element && Math.abs(target.getBoundingClientRect().top - 80) > 4) lenis.scrollTo(target, { immediate: true, offset: 0, force: true });
    } });
    else {
      const top = typeof target === 'number' ? target : target.getBoundingClientRect().top + scrollY - 80;
      window.scrollTo({ top, behavior: reduce || opts.immediate ? 'auto' : 'smooth' });
    }
  };

  /* ---------- Drop-down menus ---------- */
  const ddItems = [...navEl.querySelectorAll('.nav-item')];
  const closeAll = except => ddItems.forEach(it => { if (it !== except) { it.classList.remove('open'); it.querySelector('.dd-btn').setAttribute('aria-expanded', 'false'); } });
  ddItems.forEach(it => {
    const btn = it.querySelector('.dd-btn'), links = [...it.querySelectorAll('.dd a')];
    const setOpen = on => { closeAll(it); it.classList.toggle('open', on); btn.setAttribute('aria-expanded', on); };
    let byHover = false; // a mouse hover already opened it, so the click should keep it open
    btn.addEventListener('click', () => { setOpen(byHover || !it.classList.contains('open')); byHover = false; });
    btn.addEventListener('keydown', e => { if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); links[0].focus(); } });
    it.addEventListener('keydown', e => {
      if (e.target === btn) return;
      if (e.key === 'Escape' && it.classList.contains('open')) { setOpen(false); btn.focus(); }
      const i = links.indexOf(document.activeElement);
      if (i > -1 && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); links[(i + (e.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length].focus(); }
    });
    it.addEventListener('focusout', e => { if (!it.contains(e.relatedTarget)) setOpen(false); });
    if (fine) {
      let t;
      it.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { clearTimeout(t); if (!it.classList.contains('open')) byHover = true; setOpen(true); } });
      it.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') t = setTimeout(() => { byHover = false; if (!it.contains(document.activeElement)) setOpen(false); }, 220); });
    }
    links.forEach(a => a.addEventListener('click', () => setOpen(false)));
  });
  document.addEventListener('click', e => { if (!navEl.contains(e.target)) closeAll(); });

  // Same-page anchors glide to their section, then move focus there for keyboard users.
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href*="#"]');
    if (!a || a.classList.contains('skip-link') || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const url = new URL(a.href, location.href);
    if (url.pathname !== location.pathname || !url.hash) return;
    const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
    if (!target) return;
    e.preventDefault();
    history.pushState(null, '', url.hash);
    scrollToTarget(target);
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  });
  backTop.addEventListener('click', () => {
    scrollToTarget(0, { duration: 1.8 });
    const brand = navEl.querySelector('.brand'); if (brand) brand.focus({ preventScroll: true });
  });


  /* ---------- Report an issue: opens the visitor's email app, addressed to the site owner ---------- */
  // The address is assembled here (not written in the HTML) to cut down on spam bots.
  const ownerEmail = ['arnanmutajiri2005', 'gmail.com'].join('@');
  B.insertAdjacentHTML('beforeend',
    '<dialog class="report" data-lenis-prevent aria-labelledby="report-title"><form class="report-form" method="dialog">' +
    '<p class="k">Help us fix it</p><h2 id="report-title" class="no-split">Report an issue</h2>' +
    '<p>Spotted a bug, a broken link or a wrong fact? Tell us. Sending opens your email app with the message ready to go.</p>' +
    '<label for="r-type">What kind of issue?</label><select id="r-type"><option>Something looks broken</option><option>A link or video does not work</option><option>A fact looks wrong</option><option>Tickets or food links</option><option>Other</option></select>' +
    '<label for="r-msg">What happened?</label><textarea id="r-msg" rows="5" required placeholder="Tell us what you saw and on which device."></textarea>' +
    '<div class="report-actions"><button class="btn" type="submit" value="send">Open email to send</button><button class="btn-ghost" type="button" value="cancel" data-close>Cancel</button></div>' +
    `<p class="fine">Or email <a href="mailto:${ownerEmail}">${ownerEmail}</a> directly.</p>` +
    '</form></dialog>');
  const dlg = document.querySelector('dialog.report');
  document.querySelectorAll('.report-open').forEach(b => b.addEventListener('click', () => {
    if (typeof dlg.showModal === 'function') { dlg.showModal(); if (lenis) lenis.stop(); } else location.href = 'mailto:' + ownerEmail + '?subject=' + encodeURIComponent('F1 Render issue');
  }));
  dlg.querySelector('[data-close]').addEventListener('click', () => dlg.close());
  dlg.addEventListener('close', () => { if (lenis) lenis.start(); });
  dlg.querySelector('form').addEventListener('submit', e => {
    const msg = dlg.querySelector('#r-msg');
    if (!msg.value.trim()) { e.preventDefault(); msg.reportValidity(); return; }
    const type = dlg.querySelector('#r-type').value;
    const body = `Issue: ${type}\nPage: ${location.href}\nScreen: ${innerWidth}x${innerHeight}\n\n${msg.value.trim()}`;
    location.href = `mailto:${ownerEmail}?subject=${encodeURIComponent('F1 Render issue: ' + type)}&body=${encodeURIComponent(body)}`;
    msg.value = '';
  });

  /* ---------- Media loading with graceful fallback ---------- */
  const videoIO = 'IntersectionObserver' in window ? new IntersectionObserver(entries => entries.forEach(e => {
    const v = e.target;
    if (e.isIntersecting) { if (v.preload === 'none') v.preload = 'auto'; v.play().catch(() => {}); } else v.pause();
  }), { rootMargin: '150px' }) : null;

  document.querySelectorAll('[data-m]').forEach(e => {
    const f = e.dataset.m, isVideo = /\.mp4$/i.test(f), scrub = 'scrub' in e.dataset;
    const inHero = !!e.closest('.hero');
    const x = isVideo ? document.createElement('video') : new Image();
    let src = f;
    e.classList.add('m');
    e.dataset.n = f;
    if (isVideo) {
      // Phones get a lighter 960px encode (name-m.mp4); desktops get the full-quality file.
      const base = f.replace(/\.mp4$/i, '');
      if (smallScreen) src = base + '-m.mp4';
      x.poster = 'media/' + (e.dataset.poster || 'poster-' + base + '.jpg');
      x.muted = true; x.playsInline = true; x.loop = !scrub;
      x.preload = scrub || inHero || e.hasAttribute('data-eager') ? 'auto' : 'none';
      x.setAttribute('aria-hidden', 'true');
      x.setAttribute('muted', '');
      if (!scrub && !reduce) {
        if (inHero) { x.autoplay = true; x.addEventListener('canplay', () => x.play().catch(() => {}), { once: true }); }
        else if (videoIO && !(useGsap && e.closest('.intro-journey'))) videoIO.observe(x); // the intro plays its own scenes
      }
    } else {
      x.alt = e.dataset.alt || '';
      x.decoding = 'async';
      if (!inHero && !e.hasAttribute('data-eager')) x.loading = 'lazy';
    }
    // If the phone version is missing, fall back to the full file; if that fails, show the placeholder.
    x.onerror = () => { if (src !== f) { src = f; x.src = 'media/' + f; return; } e.classList.add('x'); x.remove(); };
    x.src = 'media/' + src;
    e.prepend(x);
  });

  /* ---------- Short branded loader, skipped on repeat visits ---------- */
  const ld = document.getElementById('ld');
  let loaderDone = Promise.resolve();
  if (ld) {
    if (sessionStorage.f1 || reduce) ld.remove();
    else loaderDone = new Promise(resolve => {
      let n = 0;
      const t = setInterval(() => {
        if (ld.children[n]) ld.children[n].classList.add('on');
        if (++n > 4) {
          clearInterval(t);
          setTimeout(() => { ld.style.opacity = 0; setTimeout(() => ld.remove(), 700); sessionStorage.f1 = '1'; resolve(); }, 350);
        }
      }, 260);
    });
  }

  /* ---------- Count-up stats and simple reveals ---------- */
  const countUp = el => {
    const total = Number(el.dataset.c), suffix = el.dataset.u || '';
    if (reduce) { el.textContent = total.toLocaleString('en') + suffix; return; }
    const start = performance.now(), duration = 1350;
    const step = now => { const p = Math.min((now - start) / duration, 1), ease = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(total * ease).toLocaleString('en') + suffix; if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target;
    el.classList.add('in');
    io.unobserve(el);
    if (el.style.transitionDelay) setTimeout(() => { el.style.transitionDelay = ''; }, 1400);
    if (el.dataset.c) countUp(el);
  }), { threshold: 0.18 });
  const revealSel = '.rv,[data-c],.feature-copy,.machine-copy,.night-copy,.closing-line' + (useGsap ? '' : ',.intro-section h2');
  document.querySelectorAll(revealSel).forEach(el => { el.classList.add('rv'); io.observe(el); });
  // More scroll reveals with different moves: copy slides from the side, panels zoom, lists blur in.
  const extraReveals = [
    ['.section-head > p:not(.k), .section-lede, .concept-banner, .food-copy, .split > div:not(.m), .circuit-panel', 'rv-left'],
    ['.food-media, .seat-map, .circuit-stage, .zoom-wrap', 'rv-zoom'],
    ['.circuit-features li, .tablist, .partner-tag, .foot-links a', 'rv-blur']
  ];
  extraReveals.forEach(([sel, cls]) => document.querySelectorAll(sel).forEach((el, i) => {
    if (el.classList.contains('rv') || el.closest('.hero, .intro-journey, .car3d, .kigali-pin, .ticket, dialog, .site-nav')) return;
    el.classList.add('rv', cls);
    if (cls === 'rv-blur') el.style.transitionDelay = (i % 6) * 0.06 + 's';
    io.observe(el);
  }));

  /* ---------- Concept countdown (not an official race date) ---------- */
  const days = document.getElementById('days');
  if (days) { const n = Math.ceil((new Date('2030-01-01T00:00:00').getTime() - Date.now()) / 86400000); days.textContent = Math.max(0, n).toLocaleString('en'); }

  /* ---------- Pointer effects: card tilt and mouse-reactive images ---------- */
  // Mouse and trackpad only: none of these run on touch screens or with reduced motion.
  const pointerFx = !reduce && fine;
  B.classList.toggle('fx-pointer', pointerFx);
  if (pointerFx) {
    // Tilt cards: cards, tickets, stat boxes and the circuit panel lean toward the pointer, with a light spot under it.
    document.querySelectorAll('.stats > div, .circuit-panel, .circuit-features li').forEach(el => el.setAttribute('data-tilt', ''));
    document.querySelectorAll('.card,.ticket,[data-tilt]').forEach(card => {
      card.classList.add('spot');
      const amt = card.matches('.card,.ticket') ? 7 : 5;
      let frame = 0, ev = null;
      const apply = () => {
        frame = 0;
        const r = card.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width - 0.5, y = (ev.clientY - r.top) / r.height - 0.5;
        card.style.setProperty('--mx', (x + 0.5) * 100 + '%'); card.style.setProperty('--my', (y + 0.5) * 100 + '%');
        if (!card.classList.contains('flipped')) card.style.transform = `perspective(900px) rotateY(${(x * amt).toFixed(2)}deg) rotateX(${(-y * amt).toFixed(2)}deg) translateY(-4px)`;
      };
      card.addEventListener('pointermove', e => { ev = e; if (!frame) frame = requestAnimationFrame(apply); });
      card.addEventListener('pointerenter', () => card.classList.add('tilting'));
      card.addEventListener('pointerleave', () => { cancelAnimationFrame(frame); frame = 0; card.classList.remove('tilting'); card.style.transform = ''; });
    });

    // Custom cursor (dot + ring) and a soft page spotlight that follow the pointer.
    B.insertAdjacentHTML('beforeend', '<div class="spotlight" aria-hidden="true"></div><div class="cursor-ring" aria-hidden="true"><span class="cursor-label"></span></div><div class="cursor-dot" aria-hidden="true"></div>');
    const dot = document.querySelector('.cursor-dot'), ring = document.querySelector('.cursor-ring'), spot = document.querySelector('.spotlight'), label = ring.firstChild;
    const cur = { x: innerWidth / 2, y: innerHeight / 2 }, rs = { x: cur.x, y: cur.y }, ss = { x: cur.x, y: cur.y };
    let running = false;
    const hotSel = 'a, button, [role="tab"], [data-zone], label, select, summary, .chip, [data-cursor]';
    const textSel = 'input, textarea, [contenteditable="true"]';
    const follow = () => {
      rs.x += (cur.x - rs.x) * 0.2; rs.y += (cur.y - rs.y) * 0.2;
      ss.x += (cur.x - ss.x) * 0.08; ss.y += (cur.y - ss.y) * 0.08;
      dot.style.transform = `translate3d(${cur.x}px,${cur.y}px,0)`;
      ring.style.transform = `translate3d(${rs.x.toFixed(1)}px,${rs.y.toFixed(1)}px,0)`;
      spot.style.transform = `translate3d(${ss.x.toFixed(1)}px,${ss.y.toFixed(1)}px,0)`;
      running = Math.abs(cur.x - ss.x) + Math.abs(cur.y - ss.y) > 0.3;
      if (running) requestAnimationFrame(follow);
    };
    const kick = () => { if (!running) { running = true; requestAnimationFrame(follow); } };
    document.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      cur.x = e.clientX; cur.y = e.clientY;
      B.classList.add('cursor-on');
      const t = e.target instanceof Element ? e.target : null;
      const hot = t && t.closest(hotSel), txt = t && t.closest(textSel);
      B.classList.toggle('cursor-hot', !!hot && !txt);
      B.classList.toggle('cursor-text', !!txt);
      const lab = t && t.closest('[data-cursor]');
      label.textContent = lab ? lab.dataset.cursor : '';
      B.classList.toggle('cursor-labelled', !!lab);
      kick();
    }, { passive: true });
    document.addEventListener('pointerdown', () => B.classList.add('cursor-down'));
    document.addEventListener('pointerup', () => B.classList.remove('cursor-down'));
    document.documentElement.addEventListener('pointerleave', () => B.classList.remove('cursor-on'));
    document.addEventListener('visibilitychange', () => B.classList.remove('cursor-on'));

    // Magnetic buttons: they lean toward the pointer, then spring back.
    document.querySelectorAll('.btn, .btn-ghost, .text-link, .back-top, .site-nav .brand, .report-open, .partner-go').forEach(el => {
      if (el.closest('.dd')) return;
      el.classList.add('magnetic');
      const pull = el.matches('.back-top') ? 0.45 : 0.3;
      el.addEventListener('pointermove', e => {
        if (e.pointerType !== 'mouse') return;
        const r = el.getBoundingClientRect();
        const x = (e.clientX - (r.left + r.width / 2)) * pull, y = (e.clientY - (r.top + r.height / 2)) * pull * 1.2;
        el.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
      });
      el.addEventListener('pointerleave', () => { el.style.translate = ''; });
    });

    // Parallax with the mouse: hero, band and food images join the drifting layers.
    document.querySelectorAll('.hero > .m, .band > .m, .food-media').forEach(el => { if (!el.hasAttribute('data-mouse')) el.setAttribute('data-mouse', '10'); });
    // Elements with data-mouse drift gently towards the pointer.
    const movers = [...document.querySelectorAll('[data-mouse]')];
    if (movers.length) {
      const state = movers.map(() => ({ x: 0, y: 0 }));
      let mx = 0, my = 0, ticking = false;
      const tick = () => {
        ticking = false;
        movers.forEach((el, i) => {
          const s = state[i], k = Number(el.dataset.mouse) || 14;
          s.x += (mx * k - s.x) * 0.08; s.y += (my * k - s.y) * 0.08;
          el.style.setProperty('--px', s.x.toFixed(2) + 'px'); el.style.setProperty('--py', s.y.toFixed(2) + 'px');
          if (Math.abs(mx * k - s.x) > 0.1 || Math.abs(my * k - s.y) > 0.1) ticking = true;
        });
        if (ticking) requestAnimationFrame(tick);
      };
      window.addEventListener('pointermove', e => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; if (!ticking) { ticking = true; requestAnimationFrame(tick); } }, { passive: true });
    }
  }

  /* ---------- Hover and press feedback: a ripple spreads from where you click ---------- */
  if (!reduce) document.addEventListener('pointerdown', e => {
    const el = e.target instanceof Element && e.target.closest('.btn, .btn-ghost, .back-top, [role="tab"], .chip, [data-filter-group] button, .partner-go');
    if (!el) return;
    const r = el.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2.2;
    const rip = document.createElement('span');
    rip.className = 'ripple'; rip.setAttribute('aria-hidden', 'true');
    rip.style.setProperty('--rx', (e.clientX - r.left) + 'px'); rip.style.setProperty('--ry', (e.clientY - r.top) + 'px'); rip.style.setProperty('--rd', d + 'px');
    el.classList.add('has-ripple');
    el.appendChild(rip);
    rip.addEventListener('animationend', () => rip.remove());
    setTimeout(() => rip.remove(), 900);
  });

  /* ---------- Scroll progress, parallax and the pinned story video ---------- */
  const progress = document.getElementById('scroll-progress');
  const pin = document.querySelector('.pin'), vid = pin && pin.querySelector('video'), caps = pin ? [...pin.querySelectorAll('.cap')] : [];
  const scrubVideo = p => {
    // The video plays on its own; scrolling only changes the captions.
    const active = Math.min(caps.length - 1, Math.floor(p * caps.length * 0.999));
    caps.forEach((c, i) => c.classList.toggle('on', i === active));
  };
  let queued = false, lastY = scrollY;
  const update = () => {
    queued = false;
    const max = document.documentElement.scrollHeight - innerHeight, p = max > 0 ? scrollY / max : 0;
    if (progress) progress.style.transform = `scaleX(${p})`;
    if (navEl) {
      navEl.classList.toggle('scrolled', scrollY > 40);
      // Sticky nav: slides away while you scroll down, comes back as soon as you scroll up.
      const dy = scrollY - lastY;
      const busy = navEl.contains(document.activeElement) || navEl.querySelector('.nav-item.open');
      if (scrollY < 120 || dy < -4 || busy) navEl.classList.remove('nav-hidden');
      else if (dy > 6) { navEl.classList.add('nav-hidden'); closeAll(); }
      lastY = scrollY;
    }
    // Back-to-top button: appears after the first screen, its ring fills with progress.
    backTop.classList.toggle('show', scrollY > innerHeight * 0.8);
    btRing.style.strokeDashoffset = (RING * (1 - p)).toFixed(1);
    if (useGsap || reduce) return;
    // Fallback path without GSAP.
    document.querySelectorAll('[data-s]').forEach(el => { const r = el.parentNode.getBoundingClientRect(), f = Number(el.dataset.s) || 0; el.style.transform = `translate3d(0,${(r.top + r.height / 2 - innerHeight / 2) * f}px,0) scale(1.06)`; });
    if (pin) { const r = pin.getBoundingClientRect(), range = Math.max(1, r.height - innerHeight); scrubVideo(Math.max(0, Math.min(1, -r.top / range))); }
  };
  const onScroll = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();


  /* ---------- Founder signature: 3D tilt toward the pointer ---------- */
  if (!reduce && fine) document.querySelectorAll('[data-tilt3d]').forEach(el => {
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      el.style.setProperty('--rx', (-y * 18).toFixed(2) + 'deg'); el.style.setProperty('--ry', (x * 24).toFixed(2) + 'deg');
      el.style.setProperty('--gx', (x + 0.5) * 100 + '%');
    });
    el.addEventListener('pointerleave', () => { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
  });


  /* ---------- Full view mode (Fullscreen API) ---------- */
  // Whole site: press F to go full view, F or Esc to leave. The 3D circuit viewer has its own button.
  // Browsers leave full screen whenever a new page loads, so while in full view the
  // site opens other pages inside a full-size frame. Full view then stays on until
  // the visitor turns it off (F or Esc).
  let topWin = window;
  try { if (window.top !== window && window.top.document && window.top.f1FullView) topWin = window.top; } catch (_) { topWin = window; }
  const framed = topWin !== window;
  const TD = topWin.document;
  const fsOK = !!(TD.fullscreenEnabled || TD.webkitFullscreenEnabled);
  const fsElOf = d => d.fullscreenElement || d.webkitFullscreenElement;
  const fsEl = () => fsElOf(document);
  const enterFs = el => (el.requestFullscreen || el.webkitRequestFullscreen).call(el);
  const exitFsOf = d => (d.exitFullscreen || d.webkitExitFullscreen).call(d);
  const safe = fn => { try { const r = fn(); if (r && r.catch) r.catch(() => {}); } catch (_) { /* blocked by the browser */ } };
  // Whole-site full view always lives on the top page.
  const siteFull = () => !!fsElOf(TD);
  const toggleSite = () => safe(() => (siteFull() ? exitFsOf(TD) : enterFs(TD.documentElement)));
  const toggleEl = el => safe(() => (fsEl() === el ? exitFsOf(document) : enterFs(el)));
  if (!fsOK) B.classList.add('no-fullscreen');
  if (!framed) window.f1FullView = { toggle: toggleSite };
  document.querySelectorAll('[data-fullscreen]').forEach(btn => btn.addEventListener('click', () => {
    if (!btn.dataset.fullscreen) return toggleSite();
    const target = document.querySelector(btn.dataset.fullscreen);
    if (target) toggleEl(target);
  }));
  document.addEventListener('keydown', e => {
    if ((e.key === 'f' || e.key === 'F') && !e.ctrlKey && !e.metaKey && !e.altKey && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) && fsOK) toggleSite();
  });
  const fsChange = () => {
    const on = siteFull();
    B.classList.toggle('is-fullscreen', on);
    document.querySelectorAll('[data-fullscreen]').forEach(b => {
      const mine = b.dataset.fullscreen ? !!fsEl() && fsEl() === document.querySelector(b.dataset.fullscreen) : on;
      b.setAttribute('aria-pressed', mine);
      const lab = b.querySelector('.fs-label'); if (lab) lab.textContent = mine ? 'Exit full view' : 'Full view';
    });
    window.dispatchEvent(new Event('resize'));
    if (lenis) lenis.resize();
    if (window.ScrollTrigger) setTimeout(() => window.ScrollTrigger.refresh(), 300);
  };
  document.addEventListener('fullscreenchange', fsChange);
  document.addEventListener('webkitfullscreenchange', fsChange);
  if (framed) { TD.addEventListener('fullscreenchange', fsChange); TD.addEventListener('webkitfullscreenchange', fsChange); fsChange(); }

  // Top page only: while in full view, open site pages in the full-size frame.
  if (!framed) {
    let frame = null;
    const frameURL = () => { try { return frame.contentWindow.location.href; } catch (_) { return frame.src; } };
    const openInFrame = href => {
      if (!frame) {
        frame = document.createElement('iframe');
        frame.className = 'fs-frame'; frame.title = 'F1 Render';
        frame.setAttribute('allow', 'fullscreen');
        frame.addEventListener('load', () => {
          try {
            const w = frame.contentWindow;
            history.replaceState(null, '', w.location.href);
            document.title = w.document.title;
            w.focus();
          } catch (_) { /* not same-site: leave as is */ }
        });
        B.appendChild(frame);
        B.classList.add('fs-framed');
        if (lenis) lenis.stop();
        document.querySelectorAll('video').forEach(v => { v.muted = true; v.pause(); });
        window.dispatchEvent(new Event('f1:framed'));
      }
      frame.src = href;
    };
    document.addEventListener('click', e => {
      if (!siteFull() || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target.closest('a[href]');
      if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || !/\.html$|\/$/.test(url.pathname) || (url.pathname === location.pathname && url.hash)) return;
      e.preventDefault();
      openInFrame(url.href);
    }, true);
    // Leaving full view: load the page the visitor is on, as a normal page.
    const leave = () => { if (frame && !siteFull()) location.replace(frameURL()); };
    document.addEventListener('fullscreenchange', leave);
    document.addEventListener('webkitfullscreenchange', leave);
  }

  /* ---------- Fan zone explorer (tickets): pick a spot and the picture zooms in ---------- */
  const fzBox = document.querySelector('[data-fz]');
  if (fzBox) {
    // Spot centres in % of the picture, with zoom and a short description.
    const SPOTS = [
      { x: 66, y: 27, s: 2.6, name: 'Live music', text: 'The main stage, with speakers either side of the screen' },
      { x: 13, y: 70, s: 2.4, name: 'Food', text: 'Rwandan food trucks and the grill' },
      { x: 33, y: 62, s: 2.6, name: 'Simulators', text: 'Show car and simulator rigs' },
      { x: 54, y: 28, s: 2.3, name: 'Big screens', text: 'Every session live on the big screen' },
    ];
    const pan = fzBox.querySelector('.fz-pan'), spots = [...fzBox.querySelectorAll('.fz-spot')];
    const label = fzBox.querySelector('.fz-label'), back = fzBox.querySelector('.fz-back');
    const tabs = [...document.querySelectorAll('#fanzone [role="tab"]')];
    spots.forEach((b, i) => { b.style.left = SPOTS[i].x + '%'; b.style.top = SPOTS[i].y + '%'; });
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    let current = -1;
    const zoomTo = i => {
      current = i;
      const sp = SPOTS[i];
      if (!sp) {
        pan.style.transform = '';
        fzBox.classList.remove('zoomed');
        label.textContent = 'Pick a spot to explore the fan zone';
        back.hidden = true;
      } else {
        const tx = clamp(50 - sp.x * sp.s, 100 - 100 * sp.s, 0), ty = clamp(50 - sp.y * sp.s, 100 - 100 * sp.s, 0);
        pan.style.transform = `translate(${tx}%, ${ty}%) scale(${sp.s})`;
        fzBox.classList.add('zoomed');
        label.innerHTML = `<b>${sp.name}</b> ${sp.text}`;
        back.hidden = false;
      }
      spots.forEach((b, n) => b.classList.toggle('on', n === i));
    };
    spots.forEach((b, i) => b.addEventListener('click', () => { if (tabs[i]) tabs[i].click(); else zoomTo(i); }));
    tabs.forEach((t, i) => t.addEventListener('click', () => zoomTo(i)));
    back.addEventListener('click', () => zoomTo(-1));
  }

  /* ---------- Engine sound on the home intro ---------- */
  // Browsers only allow sound after the visitor clicks, taps or presses a key, so
  // the intro starts muted and the engine sound comes in on that first gesture.
  // The sound button turns it off (remembered on this device).
  const audioVids = [...document.querySelectorAll('[data-audio] video')];
  const introSec = document.querySelector('.intro-journey');
  if (audioVids.length && introSec) {
    let want = localStorage.getItem('f1Sound') !== 'off', unlocked = false, introOn = true;
    B.insertAdjacentHTML('beforeend', '<button type="button" class="sound-btn" aria-pressed="false"><span class="eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="sound-label">Sound off</span></button>');
    const btn = document.querySelector('.sound-btn'), lab = btn.querySelector('.sound-label');
    const fade = (v, to) => {
      if (reduce || !useGsap) { v.volume = to; v.muted = to === 0; return; }
      if (to > 0) v.muted = false;
      G.to(v, { volume: to, duration: 0.6, overwrite: true, onComplete: () => { if (to === 0) v.muted = true; } });
    };
    const apply = () => {
      const live = want && unlocked && introOn && !B.classList.contains('fs-framed');
      const scene = introSec.dataset.scene || 'grid';
      audioVids.forEach(v => {
        const mine = live && v.closest('.ij-' + scene);
        if (mine) { if (v.muted) v.volume = 0; fade(v, 0.7); v.play().catch(() => {}); } else if (!v.muted) fade(v, 0);
      });
      const on = want && unlocked;
      btn.setAttribute('aria-pressed', on);
      btn.classList.toggle('on', on);
      lab.textContent = on ? 'Sound on' : want ? 'Tap for sound' : 'Sound off';
      btn.classList.toggle('hide', !introOn);
    };
    const unlock = () => { if (unlocked) return; unlocked = true; apply(); };
    ['pointerdown', 'keydown', 'touchstart'].forEach(t => window.addEventListener(t, e => { if (!btn.contains(e.target)) unlock(); }, { once: true, passive: true }));
    btn.addEventListener('click', () => {
      unlocked = true;
      want = !(want && btn.classList.contains('on'));
      localStorage.setItem('f1Sound', want ? 'on' : 'off');
      apply();
    });
    // The intro is very tall, so check how much of the screen it fills, not how much of it is visible.
    const checkIntro = () => { const r = introSec.getBoundingClientRect(); const on = r.top < innerHeight * 0.5 && r.bottom > innerHeight * 0.5; if (on !== introOn) { introOn = on; apply(); } };
    window.addEventListener('scroll', checkIntro, { passive: true });
    checkIntro();
    window.addEventListener('f1:scene', apply);
    window.addEventListener('f1:framed', () => { audioVids.forEach(v => { v.muted = true; }); btn.classList.add('hide'); });
    apply();
  }

  /* ---------- Interactive components ---------- */
  // Tabs: [data-tabs] containing [role=tab] buttons and [role=tabpanel] panels.
  document.querySelectorAll('[data-tabs]').forEach(box => {
    const tabs = [...box.querySelectorAll('[role="tab"]')], panels = [...box.querySelectorAll('[role="tabpanel"]')];
    const select = (i, focus, animate) => {
      tabs.forEach((t, n) => { t.setAttribute('aria-selected', n === i); t.tabIndex = n === i ? 0 : -1; });
      panels.forEach((p, n) => { p.hidden = n !== i; if (n === i && animate && useGsap) G.fromTo(p.children, { y: 24, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.06, duration: 0.6, ease: 'power3.out' }); });
      if (focus) tabs[i].focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(i, false, true));
      t.addEventListener('keydown', e => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); select((i + 1) % tabs.length, true, true); }
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); select((i - 1 + tabs.length) % tabs.length, true, true); }
      });
    });
    select(0);
  });

  // Filter chips on the drivers page.
  document.querySelectorAll('[data-filter-group]').forEach(group => {
    const target = document.querySelector(group.dataset.filterGroup);
    if (!target) return;
    const btns = [...group.querySelectorAll('button')];
    btns.forEach(b => b.addEventListener('click', () => {
      btns.forEach(x => x.setAttribute('aria-pressed', x === b));
      const team = b.dataset.team, cards = [...target.children];
      cards.forEach(c => { c.hidden = !(team === 'all' || c.dataset.team === team); c.classList.add('in'); });
      if (useGsap) G.fromTo(cards.filter(c => !c.hidden), { y: 30, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.05, duration: 0.5, ease: 'power3.out', clearProps: 'transform,opacity' });
      const live = document.getElementById(group.dataset.live);
      if (live) live.textContent = `Showing ${cards.filter(c => !c.hidden).length} drivers`;
      if (useGsap) ST.refresh();
    }));
  });

  // Ticket cards flip to show what each concept tier includes.
  document.querySelectorAll('.ticket').forEach(card => {
    const btns = card.querySelectorAll('[data-flip]');
    btns.forEach(btn => btn.addEventListener('click', () => {
      const on = card.classList.toggle('flipped');
      card.style.transform = '';
      btns.forEach(b => b.setAttribute('aria-expanded', on));
      const front = card.querySelector('.ticket-front'), back = card.querySelector('.ticket-back');
      front.inert = on; back.inert = !on;
      (on ? back : front).querySelector('[data-flip]').focus({ preventScroll: true });
    }));
    const back = card.querySelector('.ticket-back');
    if (back) back.inert = true;
  });

  // Seating map zones highlight the matching ticket card.
  const zones = [...document.querySelectorAll('[data-zone]')];
  zones.forEach(z => {
    const go = () => {
      zones.forEach(o => { o.classList.toggle('on', o === z); o.setAttribute('aria-pressed', o === z); });
      document.querySelectorAll('.ticket').forEach(t => t.classList.toggle('picked', t.id === z.dataset.zone));
      const out = document.getElementById('zone-out');
      if (out) out.textContent = 'Selected: ' + z.getAttribute('aria-label');
      // Tell the 3D seat view (tickets page) to fly to this zone.
      window.f1Zone = z.dataset.zone;
      document.dispatchEvent(new CustomEvent('f1:zone', { detail: z.dataset.zone }));
    };
    z.addEventListener('click', go);
    z.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  });

  // Concept fan-list form: nothing is sent or stored.
  const form = document.getElementById('f');
  if (form) form.addEventListener('submit', e => {
    e.preventDefault();
    form.innerHTML = '<p role="status">Thanks for your interest. Sign-ups are not open yet, so your details have not been sent or stored.</p>';
  });

  /* ---------- Lazy-load the 3D scenes when they come near the screen ---------- */
  const loadedScripts = new Set(); // two sections can share one bundle (Rwanda page)
  document.querySelectorAll('[data-script]').forEach(sec => {
    const load = () => {
      if (sec.dataset.loaded) return;
      sec.dataset.loaded = '1';
      if (loadedScripts.has(sec.dataset.script)) return;
      loadedScripts.add(sec.dataset.script);
      const s = document.createElement('script');
      s.src = sec.dataset.script;
      s.async = true;
      s.onerror = () => { sec.classList.add('no-webgl'); };
      document.body.appendChild(s);
    };
    if (!('IntersectionObserver' in window)) return load();
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { load(); o.disconnect(); } }, { rootMargin: '150% 0px' });
    o.observe(sec);
  });

  /* ---------- GSAP storytelling ---------- */
  if (!useGsap) return;

  // Split headings into words so they can rise into view, keeping inner markup.
  const splitWords = el => {
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            const w = document.createElement('span'); w.className = 'w'; w.setAttribute('aria-hidden', 'true');
            const inner = document.createElement('span'); inner.textContent = part; w.appendChild(inner); frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
      });
    };
    walk(el);
    return el.querySelectorAll('.w > span');
  };

  const hero = document.querySelector('.hero');
  const heroHeading = hero && hero.querySelector('h1');
  document.querySelectorAll('h1, h2:not(.no-split)').forEach(h => {
    if (h.closest('.car3d, .kigali-pin, .cap, .lights-out, .intro-journey')) return;
    const words = splitWords(h);
    h.classList.add('is-split');
    if (h === heroHeading) {
      G.set(words, { yPercent: 115 });
      loaderDone.then(() => G.to(words, { yPercent: 0, duration: 1.2, stagger: 0.08, ease: 'expo.out', delay: 0.1 }));
      return;
    }
    G.fromTo(words, { yPercent: 115 }, { yPercent: 0, duration: 1, stagger: 0.06, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 88%' } });
  });

  // Particle headline (home): once the title has risen, it turns into dots that
  // scatter away from the mouse and drift back. Desktop mouse only.
  const ph = document.querySelector('.hero-home h1');
  if (ph && pointerFx && innerWidth > 900) loaderDone.then(() => setTimeout(() => particleTitle(ph), 1700));
  function particleTitle(h) {
    const cv = document.createElement('canvas'), ctx = cv.getContext('2d');
    if (!ctx) return;
    cv.className = 'ph-canvas'; cv.setAttribute('aria-hidden', 'true');
    const PAD = 60, dpr = Math.min(devicePixelRatio || 1, 2);
    let W, H, pts = [], mx = -1e4, my = -1e4, raf = 0, visible = true;
    const build = () => {
      const r = h.getBoundingClientRect();
      W = Math.ceil(r.width + PAD * 2); H = Math.ceil(r.height + PAD * 2);
      cv.width = W * dpr; cv.height = H * dpr;
      cv.style.width = W + 'px'; cv.style.height = H + 'px'; cv.style.left = -PAD + 'px'; cv.style.top = -PAD + 'px';
      // Draw each word where it sits on the page, in its own colour, then sample the pixels.
      const off = document.createElement('canvas'); off.width = W; off.height = H;
      const o = off.getContext('2d');
      o.textBaseline = 'middle';
      h.querySelectorAll('.w > span').forEach(w => {
        const cs = getComputedStyle(w), wr = w.getBoundingClientRect();
        o.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
        if ('letterSpacing' in o) o.letterSpacing = cs.letterSpacing;
        o.textAlign = 'center';
        o.fillStyle = cs.color;
        // Squeeze or stretch so the dots line up exactly with the real word.
        const mw = o.measureText(w.textContent).width || 1;
        o.save(); o.translate(wr.left - r.left + wr.width / 2 + PAD, wr.top - r.top + wr.height / 2 + PAD);
        o.scale(Math.min(1.3, Math.max(0.7, wr.width / mw)), 1); o.fillText(w.textContent, 0, 0); o.restore();
      });
      const data = o.getImageData(0, 0, W, H).data, gap = 3, old = pts;
      pts = [];
      for (let y = 0; y < H; y += gap) for (let x = 0; x < W; x += gap) {
        const i = (y * W + x) * 4;
        if (data[i + 3] > 140) {
          const p = old[pts.length];
          pts.push({ hx: x, hy: y, x: p ? p.x : x, y: p ? p.y : y, vx: 0, vy: 0, c: `rgb(${data[i]},${data[i + 1]},${data[i + 2]})` });
        }
      }
    };
    const frame = () => {
      raf = 0;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const rect = cv.getBoundingClientRect(), lx = mx - rect.left, ly = my - rect.top;
      let moving = false, last = '';
      for (const p of pts) {
        const dx = p.x - lx, dy = p.y - ly, d2 = dx * dx + dy * dy;
        if (d2 < 9000) { const f = (9000 - d2) / 9000 * 6, d = Math.sqrt(d2) || 1; p.vx += dx / d * f; p.vy += dy / d * f; }
        p.vx += (p.hx - p.x) * 0.06; p.vy += (p.hy - p.y) * 0.06;
        p.vx *= 0.82; p.vy *= 0.82; p.x += p.vx; p.y += p.vy;
        if (Math.abs(p.vx) + Math.abs(p.vy) > 0.05 || Math.abs(p.hx - p.x) > 0.3) moving = true;
        if (p.c !== last) { ctx.fillStyle = p.c; last = p.c; }
        ctx.fillRect(p.x - 1, p.y - 1, 2, 2);
      }
      if ((moving || d2Near()) && visible) raf = requestAnimationFrame(frame);
    };
    const d2Near = () => { const r = cv.getBoundingClientRect(); return mx > r.left && mx < r.right && my > r.top && my < r.bottom; };
    const kickP = () => { if (!raf && visible) raf = requestAnimationFrame(frame); };
    build();
    h.appendChild(cv);
    h.classList.add('ph-on');
    // Start from a burst so the swap from text to dots reads as an effect.
    pts.forEach(p => { p.vx = (Math.random() - 0.5) * 18; p.vy = (Math.random() - 0.5) * 18; });
    kickP();
    window.addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; if (d2Near()) kickP(); }, { passive: true });
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) kickP(); }).observe(h);
    let rt; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { build(); kickP(); }, 200); });
  }

  // Scroll-lit text: words in story paragraphs brighten one by one as you scroll.
  document.querySelectorAll('.section-lede, .feature-copy > p:not(.k), .night-copy > p:not(.k), [data-lit]').forEach(p => {
    if (p.closest('.hero, .car3d, .kigali-pin')) return;
    const words = [];
    [...p.childNodes].forEach(n => {
      if (n.nodeType !== 3) { if (n.nodeType === 1) { n.classList.add('lw'); words.push(n); } return; }
      const frag = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(part => {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
        const w = document.createElement('span'); w.className = 'lw'; w.textContent = part; frag.appendChild(w); words.push(w);
      });
      n.replaceWith(frag);
    });
    p.classList.add('lit-text');
    G.fromTo(words, { opacity: 0.16 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: p, start: 'top 85%', end: 'bottom 50%', scrub: true } });
  });

  // Animated gradient: slow-moving brand colours behind key bands.
  document.querySelectorAll('.final-band, .hospitality-band, .closing-line, .nr-card').forEach(el => {
    const a = document.createElement('span'); a.className = 'aurora'; a.setAttribute('aria-hidden', 'true'); el.prepend(a);
  });

  // Hero intro: supporting copy settles in after the loader, then the media
  // drifts and the copy lifts away as you scroll (depth effect).
  if (hero) {
    const bits = hero.querySelectorAll('.k, .hero-lede, .hero-actions, .hero-count, .hero > p:not(.k), .hero-index, .concept-tag');
    G.set(bits, { y: 30, opacity: 0 });
    loaderDone.then(() => G.to(bits, { y: 0, opacity: 1, duration: 1, stagger: 0.08, ease: 'power3.out', delay: 0.35 }));
    const media = hero.querySelector(':scope > .m');
    if (media) G.to(media, { yPercent: 18, scale: 1.08, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
    G.to(hero.querySelectorAll('.hero-copy, :scope > h1, :scope > p'), { yPercent: -40, opacity: 0.15, ease: 'none', scrollTrigger: { trigger: hero, start: 'center center', end: 'bottom top', scrub: true } });
  }

  // Parallax layers marked with data-s (same attribute as the original site).
  document.querySelectorAll('[data-s]').forEach(el => {
    const f = Number(el.dataset.s) || 0.06;
    G.fromTo(el, { yPercent: -f * 120, scale: 1.08 }, { yPercent: f * 120, scale: 1.02, ease: 'none', scrollTrigger: { trigger: el.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  // Depth parallax: pictures inside cards and split sections move slower than their frames.
  document.querySelectorAll('.card .m, .split .m:not(.clean-media), .food-media').forEach(m => {
    m.classList.add('depth');
    G.fromTo(m, { '--dy': '-7%' }, { '--dy': '7%', ease: 'none', scrollTrigger: { trigger: m, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  // Section headings drift a little slower than the page for a layered feel.
  document.querySelectorAll('.section-head, .intro-section > h2').forEach(el => {
    if (el.classList.contains('rv')) return;
    G.fromTo(el, { y: 40 }, { y: -40, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  // Card and section images zoom out gently as they enter.
  document.querySelectorAll('.card .m, .split .m:not(.clean-media), .zoom-in').forEach(m => {
    G.fromTo(m, { '--zoom': 1.2 }, { '--zoom': 1, ease: 'none', scrollTrigger: { trigger: m, start: 'top bottom', end: 'center center', scrub: true } });
  });

  // Machine section: the car image slides across as the copy reveals.
  const machine = document.querySelector('.machine-visual');
  if (machine) G.fromTo(machine, { xPercent: 12 }, { xPercent: -4, ease: 'none', scrollTrigger: { trigger: machine.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } });

  // Pinned story video, scrubbed by ScrollTrigger.
  if (pin) ST.create({ trigger: pin, start: 'top top', end: 'bottom bottom', onUpdate: st => scrubVideo(st.progress) });

  // Section transitions: a red wipe line draws across.
  document.querySelectorAll('.wipe').forEach(w => G.fromTo(w, { scaleX: 0 }, { scaleX: 1, ease: 'power2.inOut', duration: 1.2, scrollTrigger: { trigger: w, start: 'top 92%' } }));

  // Calendar timeline: the red line draws and each stop lights up when passed.
  const tl = document.querySelector('.tl');
  if (tl) {
    B.classList.add('tl-anim');
    G.fromTo('.tl-line i', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: tl, start: 'top 70%', end: 'bottom 60%', scrub: true } });
    tl.querySelectorAll('li').forEach(li => ST.create({ trigger: li, start: 'top 65%', onEnter: () => li.classList.add('lit'), onLeaveBack: () => li.classList.remove('lit') }));
  }

  // Five start lights switch on with scroll, then go out together.
  const lights = document.querySelector('.lights-out');
  if (lights) {
    const bulbs = lights.querySelectorAll('.bulbs i'), msg = lights.querySelector('.lights-msg');
    const on = { backgroundColor: '#ed1734', boxShadow: '0 0 50px #ed1734, 0 0 0 6px #ed173433', duration: 0.15 };
    const t = G.timeline({ scrollTrigger: { trigger: lights, start: 'top top', end: '+=150%', scrub: true, pin: true } });
    bulbs.forEach((b, i) => t.to(b, on, i * 0.25));
    t.to(bulbs, { backgroundColor: '#1d1f24', boxShadow: '0 0 0 0 #0000', duration: 0.05 }, '+=0.35')
      .fromTo(msg, { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.4 }, '<');
  }

  // Kigali night: pinned cinematic sequence on the Rwanda page.
  const kp = document.querySelector('.kigali-pin');
  if (kp) {
    B.classList.add('kp-anim');
    const lines = kp.querySelectorAll('.kp-line');
    const t = G.timeline({ scrollTrigger: { trigger: kp, start: 'top top', end: '+=260%', scrub: 0.6, pin: true } });
    t.fromTo(kp.querySelector('.kp-media'), { clipPath: 'inset(16% 20% 16% 20% round 8px)', scale: 1.3 }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', scale: 1.06, duration: 1, ease: 'power2.inOut' })
      .fromTo(kp.querySelector('.kp-glow'), { opacity: 0 }, { opacity: 1, duration: 0.8 }, 0.3)
      .fromTo(kp.querySelectorAll('.kp-streak'), { xPercent: -130, opacity: 0 }, { xPercent: 130, opacity: 1, duration: 1.6, stagger: 0.2, ease: 'none' }, 0.5);
    lines.forEach((l, i) => {
      t.fromTo(l, { y: 60, opacity: 0, filter: 'blur(8px)' }, { y: 0, opacity: 1, filter: 'blur(0px)', duration: 0.5 }, 0.8 + i * 0.8);
      if (i < lines.length - 1) t.to(l, { y: -40, opacity: 0, duration: 0.4 }, 1.4 + i * 0.8);
    });
    t.to(kp.querySelector('.kp-media'), { scale: 1.16, yPercent: -3, duration: 2.4, ease: 'none' }, 0.9);
  }

  // Staggered grids: cards rise in sequence (CSS .rv handles the motion).
  document.querySelectorAll('.grid, .stats, .ticket-grid').forEach(grid => {
    [...grid.children].forEach((c, i) => { c.style.transitionDelay = (i % 4) * 0.08 + 's'; });
  });


  // Extra scroll effects ------------------------------------------------
  // Kickers: a short red line draws in before each section label.
  document.querySelectorAll('section .k').forEach(k => {
    if (k.closest('.hero, .intro-journey, .car3d, .kigali-pin, .cap, .ticket, .circuit-panel')) return;
    k.classList.add('k-line');
    ST.create({ trigger: k, start: 'top 90%', once: true, onEnter: () => k.classList.add('k-in') });
  });
  // Images unveil with a wipe as they enter.
  document.querySelectorAll('.card .m, .ticket-front .m, .split .m, .zoom-in').forEach(m => {
    G.fromTo(m, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: m, start: 'top 90%' } });
  });
  // Marquee bands move with scroll, faster when you scroll faster.
  document.querySelectorAll('.marquee-track').forEach((track, i) => {
    G.fromTo(track, { xPercent: i % 2 ? -50 : 0 }, { xPercent: i % 2 ? 0 : -50, ease: 'none', scrollTrigger: { trigger: track.parentNode, start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
  });
  // Velocity skew: grids lean slightly with scroll speed, then settle.
  const skewers = [...document.querySelectorAll('.grid, .ticket-grid, .stats')];
  if (skewers.length) {
    const setSkew = G.quickTo(skewers, 'skewY', { duration: 0.5, ease: 'power3' });
    ST.create({ onUpdate: st => setSkew(G.utils.clamp(-2.5, 2.5, st.getVelocity() / -700)) });
  }
  // Founder mark: letters rise and the 3D depth grows as it enters.
  const fm = document.querySelector('.founder-mark');
  if (fm) G.fromTo(fm, { '--depth': 0, rotateX: 50, opacity: 0, y: 80 }, { '--depth': 1, rotateX: 0, opacity: 1, y: 0, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: fm, start: 'top 85%' } });
  // Footer rises into place.
  const foot = document.querySelector('footer');
  if (foot) G.from(foot.children, { y: 40, opacity: 0, stagger: 0.1, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: foot, start: 'top 95%' } });

  // Re-measure after media loads so pinned sections line up.
  // If the page was opened at a section (for example from a drop-down menu), land there once pins are measured.
  window.addEventListener('load', () => {
    ST.refresh();
    const t = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (t) setTimeout(() => scrollToTarget(t, { immediate: true }), 60);
  });
})();
