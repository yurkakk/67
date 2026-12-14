const version='miasto67-20261214.2'
self.oninstall=e=>e.waitUntil(caches.open(version).then(c=>c.addAll(['./','index.html','game.js','cover.png','tiles.png','app.webmanifest','icon.svg'])))
self.onfetch=e=>{if(e.request.url.startsWith(self.registration.scope))e.respondWith(caches.open(version).then(c=>c.match(e.request)).then(r=>r||fetch(e.request)))}
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('miasto67-')&&k!==version).map(k=>caches.delete(k)))))
