// Réseau d'abord : on charge toujours la dernière version de l'app quand il y a du réseau,
// et on garde une copie pour l'ouvrir même avec un réseau faible ou absent.
// Les horaires (API) ne sont jamais mis en cache : ils doivent rester frais.
var CACHE = 'quai-v58';
var SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icon.svg', 'icon-192.png'];
/* fichiers de données qui changent rarement : servis depuis le cache, revérifiés au plus une fois par jour en arrière-plan.
   Ils ne sont téléchargés que s'ils servent (rame.json, crowd.json, en.js) et gardés d'une version de Quai à l'autre. */
var DATA = 'quai-data';
var STATIC = /\/(rame\.json|crowd\.json|en\.js|icon[^/]*\.(png|svg))$/;

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL); }));
  self.skipWaiting();
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== CACHE && k !== DATA; }).map(function (k) { return caches.delete(k); }));
  }));
  self.clients.claim();
});

function save(cacheName, req, r) {
  /* on ne garde que les vraies réponses (pas les erreurs 404/500) */
  if (r && r.ok && r.type === 'basic') { var copy = r.clone(); caches.open(cacheName).then(function (c) { c.put(req, copy); }); }
  return r;
}

self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== self.location.origin) return;
  if (STATIC.test(u.pathname)) {
    e.respondWith(caches.open(DATA).then(function (c) {
      return c.match(e.request).then(function (hit) {
        var age = hit ? Date.now() - new Date(hit.headers.get('date') || 0).getTime() : Infinity;
        var net = function () { return fetch(e.request).then(function (r) { return save(DATA, e.request, r); }); };
        if (hit) { if (age > 864e5) e.waitUntil(net().catch(function () {})); return hit; }
        return net().catch(function () { return caches.match(e.request); });
      });
    }));
    return;
  }
  e.respondWith(
    fetch(e.request).then(function (r) { return save(CACHE, e.request, r); })
      .catch(function () { return caches.match(e.request); })
  );
});

/* notification touchée : on rouvre Quai */
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (cs) {
    for (var i = 0; i < cs.length; i++) { if ('focus' in cs[i]) return cs[i].focus(); }
    return self.clients.openWindow('./');
  }));
});
