const V='suraqa-guide-v14';
const FILES=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable-512.png','./apple-touch-icon.png'];

self.addEventListener('install',function(e){
  e.waitUntil(caches.open(V).then(function(c){ return c.addAll(FILES); }).then(function(){ return self.skipWaiting(); }));
});

self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){ return k!==V; }).map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});

self.addEventListener('fetch',function(e){
  var req=e.request;
  if(req.method!=='GET') return;
  var url;
  try{ url=new URL(req.url); }catch(err){ return; }
  if(url.origin!==self.location.origin) return;

  /* pages: answer from the cache instantly, refresh it in the background */
  if(req.mode==='navigate'){
    e.respondWith(caches.match('./index.html').then(function(hit){
      var net=fetch(req).then(function(n){
        if(n&&n.ok){ var cp=n.clone(); caches.open(V).then(function(c){ c.put('./index.html',cp); }); }
        return n;
      }).catch(function(){ return hit; });
      return hit||net;
    }));
    return;
  }

  /* assets: cache first, then network, and keep a copy */
  e.respondWith(caches.match(req,{ignoreSearch:true}).then(function(hit){
    if(hit) return hit;
    return fetch(req).then(function(n){
      if(n&&n.ok){ var cp=n.clone(); caches.open(V).then(function(c){ c.put(req,cp); }); }
      return n;
    }).catch(function(){ return caches.match('./index.html'); });
  }));
});
