/* SK MC flyer printing PWA: network first, local saved data stays in IndexedDB. */
'use strict';
const CACHE='sk-mc-flyer-pwa-v1';
const FALLBACK='./index.html';
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(k=>k.startsWith('sk-mc-flyer-pwa-')&&k!==CACHE).map(k=>caches.delete(k)));
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET'||req.mode!=='navigate')return;
  const target=new URL(req.url);
  if(target.origin!==self.location.origin||!target.href.startsWith(self.registration.scope))return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    try {
      const response=await fetch(req);
      if(response.ok && target.pathname.endsWith('/index.html') || response.ok && target.pathname===new URL('./',self.registration.scope).pathname){
        try {await cache.put(FALLBACK,response.clone())} catch(e){}
      }
      return response;
    } catch(e) {
      return (await cache.match(FALLBACK)) ||
        new Response('<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>연결 확인</title><body style="font-family:sans-serif;padding:24px"><h2>인터넷 연결을 확인해주세요.</h2><p>처음 실행할 때는 인터넷 연결이 필요합니다.</p><button onclick="location.reload()">다시 시도</button></body></html>',{status:503,headers:{'Content-Type':'text/html;charset=utf-8'}});
    }
  })());
});
