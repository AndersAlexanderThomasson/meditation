/* Offline-Hülle. Netzwerk zuerst, sonst Cache.
   Neue CACHE-Version verwirft alte Einträge, skipWaiting übernimmt sofort,
   damit installierte Handys beim nächsten Öffnen die neue Seite laden. */
var CACHE = "meditation-v5-bloecke-20261201";
var FILES = ["./", "index.html", "manifest.json", "icon-192.png", "icon-512.png", "icon-maskable-512.png"];

self.addEventListener("install", function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(FILES); }).then(function(){ return self.skipWaiting(); }));
});

self.addEventListener("activate", function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){ return k !== CACHE; }).map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});

self.addEventListener("fetch", function(e){
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  e.respondWith(fetch(req).then(function(res){
    if (res && res.ok) {
      var copy = res.clone();
      caches.open(CACHE).then(function(c){ c.put(req, copy); });
    }
    return res;
  }).catch(function(){
    return caches.match(req, {ignoreSearch:true}).then(function(hit){
      if (hit) return hit;
      return caches.match("./").then(function(dir){ return dir || caches.match("index.html"); });
    });
  }));
});
