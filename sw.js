const version='miasto67-20261214.1'
self.oninstall=e=>e.waitUntil(caches.open(version).then(c=>c.addAll(['./','index.html','game.js','cover.png','tiles.png','app.webmanifest','icon.svg'])))
self.onfetch=e=>{if(e.request.url.startsWith(self.registration.scope))e.respondWith(caches.open(version).then(c=>c.match(e.request)).then(r=>r||fetch(e.request)))}
