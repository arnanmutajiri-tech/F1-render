/* F1 Render service worker. Generated: do not edit the lists by hand.
   Pages, scripts, 3D and pictures are saved on the first visit; the videos for
   the visitor's screen size are saved a little later, so the site works offline. */
var VERSION = 'e4f0976af0';
var CORE = 'f1-core-' + VERSION;
var VIDEO = 'f1-video-' + VERSION;
var CORE_FILES = [
"./",
"app.js",
"board.html",
"calendar.html",
"drivers.html",
"favicon.svg",
"index.html",
"learn.html",
"manifest.webmanifest",
"passport.html",
"plan.html",
"rwanda.html",
"style.css",
"tickets.html",
"tracker.html",
"watch.html",
"js/board.js",
"js/car3d.js",
"js/circuit3d.js",
"js/intro.js",
"js/learn.js",
"js/passport.js",
"js/plan.js",
"js/pwa.js",
"js/rwanda3d.js",
"js/tracker.js",
"js/watch.js",
"media/car-front.jpg",
"media/car-red-side.jpg",
"media/car-rwanda.jpg",
"media/driver-antonelli.jpg",
"media/driver-hadjar-illustration.jpg",
"media/driver-hadjar.jpg",
"media/driver-hamilton-illustration.jpg",
"media/driver-hamilton.jpg",
"media/driver-leclerc.jpg",
"media/driver-norris.jpg",
"media/driver-piastri.jpg",
"media/driver-russell.jpg",
"media/driver-verstappen.jpg",
"media/fanzone-night.jpg",
"media/garage.jpg",
"media/gen-admission.jpg",
"media/grandstand.jpg",
"media/helmet.jpg",
"media/hills.jpg",
"media/kigali-night.jpg",
"media/kivu.jpg",
"media/pit-wall.jpg",
"media/poster-hero-car.jpg",
"media/poster-hero-kigali.jpg",
"media/poster-hero-night-car.jpg",
"media/poster-intro-arrival.jpg",
"media/poster-intro-descent.jpg",
"media/poster-intro-grid.jpg",
"media/poster-intro-onboard.jpg",
"media/poster-race-start.jpg",
"media/team-astonmartin.jpg",
"media/team-ferrari.jpg",
"media/team-mclaren.jpg",
"media/team-mercedes.jpg",
"media/team-redbull.jpg",
"media/track-aerial.jpg",
"media/track-map.jpg",
"media/vip-lounge.jpg",
"media/volcanoes.jpg",
"media/icons/apple-touch-icon.png",
"media/icons/icon-192.png",
"media/icons/icon-512.png",
"media/icons/icon-maskable-512.png",
"vendor/ScrollTrigger.min.js",
"vendor/gsap.min.js",
"vendor/lenis.min.js"
];
var VIDEOS_BIG = ["media/hero-car.mp4", "media/hero-kigali.mp4", "media/hero-night-car.mp4", "media/intro-arrival.mp4", "media/intro-descent.mp4", "media/intro-grid.mp4", "media/intro-onboard.mp4", "media/race-start.mp4"];
var VIDEOS_SMALL = ["media/hero-car-m.mp4", "media/hero-kigali-m.mp4", "media/hero-night-car-m.mp4", "media/intro-arrival-m.mp4", "media/intro-descent-m.mp4", "media/intro-grid-m.mp4", "media/intro-onboard-m.mp4", "media/race-start-m.mp4"];

self.addEventListener('install', function(e){
  e.waitUntil(caches.open(CORE).then(function(c){ return c.addAll(CORE_FILES); }).then(function(){ return self.skipWaiting(); }));
});

self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){ return k.indexOf('f1-') === 0 && k !== CORE && k !== VIDEO; })
      .map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});

self.addEventListener('message', function(e){
  var d = e.data || {};
  if (d.cache !== 'videos') return;
  var list = d.small ? VIDEOS_SMALL : VIDEOS_BIG;
  e.waitUntil(caches.open(VIDEO).then(function(c){
    return list.reduce(function(p, f){
      return p.then(function(){
        return c.match(f).then(function(hit){ return hit || c.add(f).catch(function(){}); });
      });
    }, Promise.resolve());
  }));
});

// Videos ask for byte ranges; answer them from the saved full file.
function fromRange(req, res){
  var range = req.headers.get('range');
  if (!range) return res;
  return res.blob().then(function(blob){
    var m = /bytes=(\d*)-(\d*)/.exec(range) || [];
    var size = blob.size;
    var start = m[1] ? parseInt(m[1], 10) : 0;
    var end = m[2] ? parseInt(m[2], 10) : size - 1;
    if (start >= size) return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + size } });
    end = Math.min(end, size - 1);
    return new Response(blob.slice(start, end + 1), { status: 206, headers: {
      'Content-Type': 'video/mp4', 'Content-Length': String(end - start + 1),
      'Content-Range': 'bytes ' + start + '-' + end + '/' + size, 'Accept-Ranges': 'bytes' } });
  });
}

self.addEventListener('fetch', function(e){
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== location.origin) return;

  if (/\.mp4$/i.test(url.pathname)) {
    e.respondWith(caches.match(url.pathname.replace(/^\//, ''), { cacheName: VIDEO }).then(function(hit){
      return hit ? fromRange(req, hit) : fetch(req);
    }));
    return;
  }

  if (req.mode === 'navigate') {
    // Pages: fresh from the network when online, the saved copy when offline.
    e.respondWith(fetch(req).then(function(res){
      if (res.ok) { var copy = res.clone(); caches.open(CORE).then(function(c){ c.put(req, copy); }); }
      return res;
    }).catch(function(){
      return caches.match(req, { ignoreSearch: true }).then(function(hit){
        return hit || caches.match(url.pathname === '/' ? './' : 'index.html');
      });
    }));
    return;
  }

  e.respondWith(caches.match(req, { ignoreSearch: true }).then(function(hit){
    if (hit) return hit;
    return fetch(req).then(function(res){
      if (res.ok && res.type === 'basic') { var copy = res.clone(); caches.open(CORE).then(function(c){ c.put(req, copy); }); }
      return res;
    });
  }));
});
