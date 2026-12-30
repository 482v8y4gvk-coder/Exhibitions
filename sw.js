// بيخلي البرنامج يفتح بدون إنترنت
const C='fair-cards-v2',FB='https://www.gstatic.com/firebasejs/10.12.2/';
const SHELL=['./','index.html','manifest.json','icon.png'];
const SDK=['firebase-app.js','firebase-auth.js','firebase-firestore-lite.js'].map(f=>FB+f);
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(async c=>{await c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})));await Promise.allSettled(SDK.map(u=>c.add(u)));self.skipWaiting()})));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('fair-cards-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
  const own=u.origin===location.origin&&u.href.startsWith(self.registration.scope),sdk=r.url.startsWith(FB);if(!own&&!sdk)return;
  e.respondWith(caches.open(C).then(async c=>{const hit=await c.match(r,{ignoreSearch:own});if(hit&&sdk)return hit;
    // وضع أوفلاين: من الذاكرة فقط، بدون أي طلب للنت
    const m=await caches.open('fair-mode').then(x=>x.match('mode'));if(m&&await m.text()==='off')return hit||(r.mode==='navigate'?fetch(r):Response.error());
    const net=fetch(r,own?{cache:'no-cache'}:{}).then(x=>{if(x.ok)c.put(r,x.clone());return x});
    if(hit){e.waitUntil(net.catch(()=>{}));return hit}
    return net}))});
