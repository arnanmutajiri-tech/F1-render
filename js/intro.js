/* F1 Render: scroll intro "From the grid to Bugesera".
   Start lights -> launch -> view through the halo -> lift into the clouds ->
   map of Africa (Kyalami 1993 -> Rwanda) -> Kigali -> Bugesera -> descent -> arrival.
   Uses GSAP + ScrollTrigger (scrubbed timeline on a sticky stage).
   Without GSAP, or with reduced motion, a calm static version is shown. */
(() => {
  'use strict';
  const sec = document.querySelector('[data-intro]');
  if (!sec) return;
  const $ = (s) => sec.querySelector(s), $$ = (s) => [...sec.querySelectorAll(s)];
  const G = window.gsap, ST = window.ScrollTrigger;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hero = document.getElementById('home-hero');

  // ---- Map camera: translate/scale a <g>, keeping pins and labels a constant size.
  const camG = $('.ij-cam');
  const pins = $$('.ij-pin');
  const car = $('.ij-car');
  const arc = $('.ij-arc');
  const cam = { x: 500, y: 520, s: 0.9 };
  const applyCam = () => {
    camG.setAttribute('transform', `translate(500 500) scale(${cam.s}) translate(${-cam.x} ${-cam.y})`);
    const k = 1 / cam.s;
    pins.forEach(p => p.setAttribute('transform', `translate(${p.dataset.x} ${p.dataset.y}) scale(${k})`));
    car.setAttribute('r', 5 * k);
  };
  // Point on the Kyalami -> Kigali arc for the travelling car dot.
  const arcPts = (arc.getAttribute('d').match(/-?\d+(\.\d+)?/g) || []).map(Number);
  const onArc = (t) => {
    const [x0, y0, cx, cy, x1, y1] = arcPts, u = 1 - t;
    return [u * u * x0 + 2 * u * t * cx + t * t * x1, u * u * y0 + 2 * u * t * cy + t * t * y1];
  };
  const carState = { t: 0 };
  const applyCar = () => { const [x, y] = onArc(carState.t); car.setAttribute('cx', x); car.setAttribute('cy', y); };

  const toHero = () => {
    if (!hero) return;
    const top = hero.getBoundingClientRect().top + window.scrollY;
    // With smooth scrolling on, jump through Lenis so it does not pull the page back.
    if (window.f1Lenis) window.f1Lenis.scrollTo(top, { immediate: true, force: true });
    else window.scrollTo({ top, behavior: 'instant' });
    hero.querySelector('a, button')?.focus({ preventScroll: true });
  };
  $('.ij-continue').addEventListener('click', toHero);

  // ---- Static version (reduced motion or GSAP missing).
  if (!G || !ST || reduce) {
    sec.classList.add('ij-static');
    Object.assign(cam, { x: 655, y: 545, s: 6 });
    applyCam();
    return;
  }
  G.registerPlugin(ST);
  applyCam(); applyCar();

  // ---- The intro videos play and loop on their own; scrolling only moves between scenes.
  const caps = $$('.ij-cap');
  const showCap = (tl, i, at, len) => {
    tl.fromTo(caps[i], { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: 'power3.out' }, at)
      .to(caps[i], { autoAlpha: 0, y: -30, duration: 0.3, ease: 'power2.in' }, at + len);
  };
  const bulbs = $$('.ij-lights i');
  const bulbOn = { backgroundColor: '#ed1734', boxShadow: '0 0 40px #ed1734, 0 0 0 5px #ed173433', duration: 0.08 };

  const tl = G.timeline({ defaults: { ease: 'none' } });
  // 1. Title and start lights (car waits on the grid)
  tl.set([...caps, '.ij-final', '.ij-onboard', '.ij-map', '.ij-descent', '.ij-arrival', '.ij-speed'], { autoAlpha: 0 })
    .to('.ij-grid .m', { scale: 1.08, duration: 1.65 }, 0);
  bulbs.forEach((b, i) => tl.to(b, bulbOn, 0.25 + i * 0.25));
  tl.to('.ij-cue', { autoAlpha: 0, duration: 0.2 }, 0.2)
  // 2. Lights out: flash, title flies off, the car launches past
    .to(bulbs, { backgroundColor: '#1d1f24', boxShadow: '0 0 0 0 #0000', duration: 0.03 }, 1.65)
    .to('.ij-lights', { autoAlpha: 0, y: -40, duration: 0.25 }, 1.75)
    .fromTo('.ij-flash', { autoAlpha: 0 }, { autoAlpha: 0.7, duration: 0.06 }, 1.68).to('.ij-flash', { autoAlpha: 0, duration: 0.35 }, 1.74)
    .to('.ij-title', { autoAlpha: 0, scale: 1.25, filter: 'blur(10px)', duration: 0.35, ease: 'power2.in' }, 1.66)
    .to('.ij-grid', { autoAlpha: 0, duration: 0.3 }, 2.45)
  // 3. Onboard, through the halo, up into the sky
    .to('.ij-onboard', { autoAlpha: 1, duration: 0.3 }, 2.45)
    .fromTo('.ij-onboard .m', { scale: 1.12 }, { scale: 1, duration: 0.6, ease: 'power3.out' }, 2.45)
    .to('.ij-speed', { autoAlpha: 0.6, duration: 0.3 }, 2.6);
  showCap(tl, 0, 2.6, 1.2);
  // 4. Straight from the onboard view to the map of Africa (no clouds)
  tl.to('.ij-speed', { autoAlpha: 0, duration: 0.3 }, 3.7)
    .to('.ij-onboard', { autoAlpha: 0, duration: 0.45 }, 4.0)
  // 5. Map of Africa
    .to('.ij-map', { autoAlpha: 1, duration: 0.45 }, 4.0)
    .fromTo(cam, { x: 500, y: 520, s: 0.85 }, { x: 520, y: 560, s: 1.05, duration: 1.2, ease: 'power1.inOut', onUpdate: applyCam }, 4.4)
    .fromTo('.ij-africa', { fillOpacity: 0.4 }, { fillOpacity: 1, duration: 0.6 }, 4.6)
    .fromTo('.ij-pin-kyalami', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 }, 5.0);
  showCap(tl, 1, 4.9, 0.8);
  // 6. The arc north, Kyalami -> Kigali
  tl.fromTo(arc, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.0, ease: 'power1.inOut' }, 6.0)
    .fromTo(car, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.1 }, 6.0)
    .fromTo(carState, { t: 0 }, { t: 1, duration: 1.0, ease: 'power1.inOut', onUpdate: applyCar }, 6.0)
    .to(cam, { x: 600, y: 650, s: 1.35, duration: 1.0, ease: 'power1.inOut', onUpdate: applyCam }, 6.0);
  showCap(tl, 2, 6.0, 1.0);
  // 7. East Africa, Rwanda lights up
  tl.to(cam, { x: 655, y: 545, s: 5, duration: 1.0, ease: 'power2.inOut', onUpdate: applyCam }, 7.1)
    .to('.ij-pin-kyalami', { autoAlpha: 0, duration: 0.2 }, 7.2)
    .to(car, { autoAlpha: 0, duration: 0.2 }, 7.6)
    .fromTo('.ij-rwanda', { fill: '#3a3f4a' }, { fill: '#ed1734', duration: 0.4 }, 7.6);
  showCap(tl, 3, 7.3, 0.85);
  // 8. Kigali -> Bugesera
  tl.to(cam, { x: 657.6, y: 543, s: 46, duration: 1.0, ease: 'power2.inOut', onUpdate: applyCam }, 8.2)
    .to('.ij-rwanda', { fillOpacity: 0.35, duration: 0.5 }, 8.6)
    .to(arc, { autoAlpha: 0, duration: 0.3 }, 8.3)
    .fromTo('.ij-pin-kigali', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 }, 8.8)
    .fromTo('.ij-route', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.6 }, 9.0)
    .fromTo('.ij-pin-bugesera', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 }, 9.5);
  showCap(tl, 4, 8.8, 1.1);
  // 9. Zoom into Rwanda and straight down into the hills
  tl.to(cam, { x: 658.2, y: 544.9, s: 160, duration: 0.8, ease: 'power2.in', onUpdate: applyCam }, 10.0)
    .to('.ij-map', { autoAlpha: 0, duration: 0.4 }, 10.4)
    .fromTo('.ij-descent', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4 }, 10.4);
  showCap(tl, 5, 10.7, 1.0);
  // 10. Arrival and final card
  tl.fromTo('.ij-arrival', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4 }, 12.0)
    .fromTo('.ij-final', { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power3.out' }, 12.4)
    .to({}, { duration: 0.6 });

  ST.create({
    trigger: sec, start: 'top top', end: 'bottom bottom', scrub: 0.8, animation: tl,
    onUpdate: (st) => {
      G.set('.ij-progress i', { scaleX: st.progress });
      sec.classList.toggle('ij-done', st.progress > 0.97);
    },
  });
  // Engine sound follows the scene on screen (see app.js for the sound switch).
  const scenes = ['.ij-grid', '.ij-onboard', '.ij-descent', '.ij-arrival'].map(q => $(q));
  scenes.forEach((el, i) => { const v = el.querySelector('video'); if (v) v.preload = i < 2 ? 'auto' : 'metadata'; });
  // Start loading the next scenes once the visitor begins scrolling the intro.
  ST.create({ trigger: sec, start: 'top+=10 top', once: true, onEnter: () => scenes.forEach(el => { const v = el.querySelector('video'); if (v) v.preload = 'auto'; }) });
  const pickScene = () => {
    let best = null, top = 0.35;
    scenes.forEach(el => { const o = Number(G.getProperty(el, 'opacity')); if (o > top) { top = o; best = el; } });
    sec.dataset.scene = best ? best.className.replace(/.*ij-(grid|onboard|descent|arrival).*/, '$1') : '';
    // Only the scene on screen plays, which keeps 1080p video smooth on a PC.
    const inView = ST.isInViewport(sec);
    scenes.forEach(el => {
      const v = el.querySelector('video'); if (!v) return;
      if (el === best && inView && !document.hidden) { if (v.paused) v.play().catch(() => {}); } else if (!v.paused) v.pause();
    });
    window.dispatchEvent(new Event('f1:scene'));
  };
  ST.create({ trigger: sec, start: 'top bottom', end: 'bottom top', onUpdate: pickScene, onToggle: pickScene });
  pickScene();
  window.addEventListener('load', () => ST.refresh());
})();
