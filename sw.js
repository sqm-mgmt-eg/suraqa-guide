const V='suraqa-guide-v50';
const FILES=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable-512.png','./apple-touch-icon.png','./ptile/01.jpg','./ptile/02.jpg','./ptile/03.jpg','./ptile/04.jpg','./ptile/05.jpg','./ptile/06.jpg','./ptile/07.jpg','./ptile/08.jpg','./ptile/09.jpg','./ptile/10.jpg','./ptile/11.jpg','./ptile/12.jpg','./ptile/13.jpg','./ptile/14.jpg','./ptile/15.jpg','./ptile/16.jpg','./ptile/17.jpg','./ptile/18.jpg','./ptile/19.jpg','./ptile/20.jpg','./ptile/21.jpg','./ptile/22.jpg','./ptile/23.jpg','./ptile/24.jpg','./ptile/25.jpg','./ptile/26.jpg','./ptile/27.jpg','./ptile/28.jpg','./ptile/29.jpg','./ptile/30.jpg','./ptile/31.jpg','./ptile/32.jpg','./ptile/33.jpg','./ptile/34.jpg','./ptile/35.jpg'];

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
