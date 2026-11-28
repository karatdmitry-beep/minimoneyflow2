const CACHE='zlab-v2';
const FILES=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
// Спершу мережа (щоб оновлення приходили одразу), але якщо інтернет поганий —
// через 3 секунди відкриваємо збережену копію, а свіжу версію кешуємо у фоні.
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  const net=fetch(e.request).then(r=>{if(r&&r.ok){const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp))}return r});
  const cached=()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('./index.html'));
  e.respondWith(new Promise(res=>{
    let done=false;const fin=r=>{if(!done&&r){done=true;res(r)}};
    const t=setTimeout(()=>cached().then(r=>r&&fin(r)),3000);
    net.then(r=>{clearTimeout(t);fin(r)}).catch(()=>{clearTimeout(t);cached().then(r=>fin(r||Response.error()))});
  }));
  e.waitUntil(net.catch(()=>{}));
});
