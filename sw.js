const V='suraqa-guide-v46';
const FILES=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable-512.png','./apple-touch-icon.png','./pimg/01.jpg','./pimg/02.jpg','./pimg/03.jpg','./pimg/04.jpg','./pimg/05.jpg','./pimg/06.jpg','./pimg/07.jpg','./pimg/08.jpg','./pimg/09.jpg','./pimg/10.jpg','./pimg/11.jpg','./pimg/12.jpg','./pimg/13.jpg','./pimg/14.jpg','./pimg/15.jpg','./pimg/16.jpg','./pimg/17.jpg','./pimg/18.jpg','./pimg/19.jpg','./pimg/20.jpg','./pimg/21.jpg','./pimg/22.jpg','./pimg/23.jpg','./pimg/24.jpg','./pimg/25.jpg','./pimg/26.jpg','./pimg/27.jpg','./pimg/28.jpg','./pimg/29.jpg','./pimg/30.jpg','./pimg/31.jpg','./pimg/32.jpg','./pimg/33.jpg','./pimg/34.jpg','./pimg/35.jpg'];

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
