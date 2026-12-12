/* Offline support: register the service worker. After a short wait, and only
   on a good connection, it also saves the videos this screen size uses. */
(function(){
  if (!('serviceWorker' in navigator) || location.protocol === 'file:') return;
  window.addEventListener('load', function(){
    navigator.serviceWorker.register('sw.js').then(function(){
      var c = navigator.connection || {};
      if (c.saveData || /(^|-)(2g|3g)$/.test(c.effectiveType || '')) return;
      var small = matchMedia('(max-width: 800px)').matches;
      setTimeout(function(){
        navigator.serviceWorker.ready.then(function(r){ r.active && r.active.postMessage({ cache: 'videos', small: small }); });
      }, 8000);
    }).catch(function(){});
  });
})();
