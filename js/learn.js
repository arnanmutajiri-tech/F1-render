/* F1 Render: "What is F1?" in Kinyarwanda, English and French.
   Runs before app.js so the chosen language is in place before the headings animate.
   Texts are fixed strings written here (no visitor input), so innerHTML is safe. */
(() => {
  'use strict';
  const T = {
    en: {}, // English is the page's own text; filled in from the page below.
    rw: {
      eyebrow: 'Fan hub · F1 kuri bose',
      h1: 'F1 <span class="red-word">ni iki?</span>',
      lede: 'Isiganwa ryawe rya mbere, risobanuwe mu buryo bworoshye. Hitamo ururimi.',
      k1: '01', basicsH: 'Iby\'ingenzi',
      b1: 'amakipe, buri imwe ifite imodoka ebyiri n\'abashoferi babiri.',
      b2: 'abashoferi, abihuta kurusha abandi ku isi.',
      b3: 'amasiganwa mu mwaka, ku migabane itanu.',
      b4: 'ibikombe buri mwaka: kimwe cy\'umushoferi mwiza, ikindi cy\'ikipe nziza.',
      wkH: 'Impera z\'icyumweru z\'isiganwa',
      w1h: 'Ku wa Gatanu · Imyitozo', w1: 'Amakipe agerageza imodoka zayo kandi yiga umuhanda. Nta kintu kibarwa.',
      w2h: 'Ku wa Gatandatu · Gushaka imyanya', w2: 'Buri mushoferi akora uruziga rwihuta, mu byiciro bitatu. Uwihuta kurusha abandi ahaguruka imbere ku cyumweru: ni pole position.',
      w3h: 'Ku cyumweru · Isiganwa', w3: 'Amatara atanu atukura araka, hanyuma akazima, isiganwa rigatangira. Ni nka kilometero 300, akenshi munsi y\'amasaha abiri. Uwambuka mbere ibendera ry\'amabara abiri aratsinda.',
      flH: 'Amabendera', flL: 'Abakozi b\'umuhanda bazunguza amabendera kugira ngo bavugane n\'abashoferi.',
      fg: 'Icyatsi', fgT: 'Umuhanda nta kibazo. Isiganwa rirakomeje.',
      fy: 'Umuhondo', fyT: 'Hari akaga imbere. Gabanya umuvuduko, ntawe urenga undi.',
      fr: 'Umutuku', frT: 'Isiganwa rihagaze. Bose basubira buhoro aho bahindurira amapine.',
      fb: 'Ubururu', fbT: 'Imodoka yihuta igiye kukurenga. Yireke ihite.',
      fk: 'Umukara', fkT: 'Wavanywe mu isiganwa. Injira mu rugo rw\'ikipe.',
      fc: 'Ry\'amabara abiri', fcT: 'Isiganwa rirarangiye. Imodoka ya mbere iribonye iratsinda.',
      flSC: 'Imodoka y\'umutekano: iyo habaye impanuka, iyi modoka iyobora izindi buhoro kandi nta muntu wemerewe kurenga undi.',
      ptH: 'Guhagarara no guhindura amapine',
      pt1: 'Pit stop ni igihe imodoka iza guhindurirwa amapine. Abakozi b\'ikipe bahindura amapine ane mu masegonda abiri cyangwa atatu.',
      pt2: 'Hari ubwoko butatu bw\'amapine y\'igihe cy\'izuba: soft (yihuta cyane, ashira vuba), medium na hard (atinda, aramba). Iyo nta mvura, buri mushoferi agomba gukoresha nibura ubwoko bubiri. Guhitamo igihe cyo guhagarara byitwa strategy.',
      otH: 'Uko barenga abandi', otL: 'Guhera mu 2026 DRS yakuweho. Imodoka zifite ibikoresho bishya.',
      o1h: 'Overtake mode', o1: 'Umushoferi uri inyuma y\'undi ku isegonda rimwe cyangwa munsi abona imbaraga z\'amashanyarazi z\'inyongera ku ruziga rukurikira kugira ngo amurenge.',
      o2h: 'Boost', o2: 'Umushoferi wese ashobora gukanda buto agahabwa imbaraga zose, yaba agiye kurenga cyangwa yirwanaho, igihe cyose bateri ifite umuriro.',
      o3h: 'Amababa yimuka', o3: 'Ku mihanda igororotse amababa arafunguka kugira ngo umwuka utabangamira imodoka yihute, hanyuma agafunga mu makorosi.',
      pH: 'Amanota', pL: 'Abashoferi 10 ba mbere muri buri siganwa babona amanota. Ufite amanota menshi ku iherezo ry\'umwaka atwara igikombe.',
      pS: 'Impera z\'icyumweru zimwe zigira na Sprint, isiganwa rigufi ku wa Gatandatu, riha amanota abashoferi 8 ba mbere (8 ku watsinze kugeza kuri 1).',
      aH: 'Impamvu u Rwanda ari ingenzi',
      a1: 'Afurika ntiyongeye kwakira isiganwa rya Formula 1 kuva muri Afurika y\'Epfo mu 1993. Mu Ukwakira 2026 u Rwanda rwasinye amasezerano na Formula 1 yo kugarura iri siganwa, isiganwa rya mbere rikaba riteganyijwe mu ntangiriro z\'imyaka ya 2030 ku muhanda mushya i Bugesera.',
      aCta: 'Tegura impera z\'icyumweru z\'isiganwa'
    },
    fr: {
      eyebrow: 'Espace fans · La F1 pour tous',
      h1: 'C\'est quoi la <span class="red-word">F1 ?</span>',
      lede: 'Ta première course, expliquée simplement. Choisis ta langue.',
      k1: '01', basicsH: 'Les bases',
      b1: 'équipes, chacune avec deux voitures et deux pilotes.',
      b2: 'pilotes, les plus rapides du monde.',
      b3: 'courses par saison, sur cinq continents.',
      b4: 'titres chaque année : un pour le meilleur pilote, un pour la meilleure équipe.',
      wkH: 'Le week-end de course',
      w1h: 'Vendredi · Essais libres', w1: 'Les équipes règlent leurs voitures et apprennent la piste. Rien ne compte encore.',
      w2h: 'Samedi · Qualifications', w2: 'Un tour rapide à la fois, en trois manches. Le plus rapide part en tête dimanche : c\'est la pole position.',
      w3h: 'Dimanche · La course', w3: 'Cinq feux rouges s\'allument puis s\'éteignent, et la course démarre. Environ 300 km, en général moins de deux heures. Le premier sous le drapeau à damier gagne.',
      flH: 'Les drapeaux', flL: 'Les commissaires agitent des drapeaux pour parler aux pilotes.',
      fg: 'Vert', fgT: 'La piste est libre. On court.',
      fy: 'Jaune', fyT: 'Danger devant. Ralentis, pas de dépassement.',
      fr: 'Rouge', frT: 'Séance arrêtée. Tout le monde rentre doucement aux stands.',
      fb: 'Bleu', fbT: 'Une voiture plus rapide va te prendre un tour. Laisse-la passer.',
      fk: 'Noir', fkT: 'Disqualifié. Rentre aux stands.',
      fc: 'À damier', fcT: 'C\'est fini. La première voiture à le voir gagne.',
      flSC: 'Voiture de sécurité : après un accident, elle mène le peloton lentement et personne ne peut dépasser.',
      ptH: 'Arrêts aux stands et pneus',
      pt1: 'Un arrêt aux stands, c\'est quand une voiture rentre changer de pneus. L\'équipe change les quatre en deux à trois secondes environ.',
      pt2: 'Il y a trois pneus pour le sec : tendre (le plus rapide, s\'use vite), médium et dur (plus lent, dure plus longtemps). Sur piste sèche, chaque pilote doit en utiliser au moins deux. Choisir quand s\'arrêter, c\'est la stratégie.',
      otH: 'Comment on dépasse', otL: 'Depuis 2026, le DRS a disparu. Les voitures ont de nouveaux outils.',
      o1h: 'Mode dépassement', o1: 'Un pilote à moins d\'une seconde de la voiture devant reçoit plus de puissance électrique au tour suivant pour attaquer.',
      o2h: 'Boost', o2: 'Tout pilote peut appuyer sur un bouton pour avoir la puissance maximale, pour attaquer ou défendre, tant que la batterie est chargée.',
      o3h: 'Ailerons mobiles', o3: 'En ligne droite, les ailerons s\'ouvrent pour réduire la résistance de l\'air et aller plus vite, puis se referment pour les virages.',
      pH: 'Les points', pL: 'Les 10 premiers de chaque course marquent des points. Celui qui en a le plus à la fin de la saison gagne le titre.',
      pS: 'Certains week-ends ont aussi une course Sprint le samedi, qui donne des points aux 8 premiers (8 pour le vainqueur jusqu\'à 1).',
      aH: 'Pourquoi le Rwanda compte',
      a1: 'L\'Afrique n\'a plus accueilli de course de Formule 1 depuis l\'Afrique du Sud en 1993. En octobre 2026, le Rwanda a signé un accord avec la Formule 1 pour la faire revenir, avec une première course prévue au début des années 2030 sur un nouveau circuit à Bugesera.',
      aCta: 'Prépare ton week-end de course'
    }
  };
  const els = [...document.querySelectorAll('[data-t]')];
  els.forEach(el => { T.en[el.dataset.t] = el.innerHTML; });
  const LANG = { en: 'en', rw: 'rw', fr: 'fr' };
  const btns = [...document.querySelectorAll('[data-lang]')];

  const apply = lang => {
    if (!T[lang]) lang = 'en';
    document.documentElement.lang = LANG[lang];
    els.forEach(el => {
      const v = T[lang][el.dataset.t];
      if (v == null) return;
      el.innerHTML = v;
      if (el.hasAttribute('aria-label')) el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    });
    btns.forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === lang));
    try { localStorage.setItem('f1Lang', lang); } catch (_) { /* private mode */ }
  };

  let start = 'en';
  try { start = new URLSearchParams(location.search).get('lang') || localStorage.getItem('f1Lang') || 'en'; } catch (_) { /* ignore */ }
  if (start !== 'en') apply(start); else btns.forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === 'en'));
  btns.forEach(b => b.addEventListener('click', () => apply(b.dataset.lang)));
})();
