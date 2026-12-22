const V="sala-b124b20c67",ARQ=["./","index.html","config.js","nuvem.js","dados-leis.js","dados-plano.js","dados-questoes.js","dados-aulas.js","dados-teoria1.js","dados-teoria2.js","dados-revisao.js","dados-voz.js","video.js","app.js","manifest.webmanifest","icone-192.png"];
addEventListener("install",e=>{skipWaiting();e.waitUntil(caches.open(V).then(c=>c.addAll(ARQ.map(u=>new Request(u,{cache:"reload"})))))});
addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("sala-")&&x!=V).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!="GET")return;
 if(u.origin==location.origin)e.respondWith(caches.open(V).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)));
 else if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))e.respondWith(caches.open("fontes").then(async c=>{const r=await c.match(e.request);if(r)return r;const n=await fetch(e.request);c.put(e.request,n.clone());return n}))});
