'use strict';
const ROOT=self.registration.scope, prefix='emmaus-v2:'+ROOT+':', cache=prefix+'readings-20261229-1';
const allAssets=['./index.html','./manifest.webmanifest','./icons/icon-180.png','./icons/icon-192.png','./icons/icon-512.png','./icons/maskable-512.png','./canada.js','./canadian-days.js','./app.js','./style.css','./lectio.css','./lectio.js'];
const assets=allAssets.filter(s=>!s.includes('/icons/'))
const absolute=s=>new URL(s,ROOT).href;
const links=new Set(allAssets.map(absolute))
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const shelf=await caches.open(cache)
 await shelf.addAll(assets.map(path=>new Request(absolute(path),{cache:'reload'})))
 await Promise.allSettled(allAssets.filter(s=>s.includes('/icons/')).map(p=>shelf.add(absolute(p))))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await Promise.all((await caches.keys()).filter(x=>x.startsWith(prefix)&&x!==cache).map(x=>caches.delete(x)))
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url)
 if(r.method!=='GET'||!r.url.startsWith(ROOT))return
 const url=u.origin+u.pathname
 const entry=(url===ROOT||url===absolute('index.html'))&&r.mode==='navigate'
 if(!entry&&!links.has(url))return
 e.respondWith((async()=>{
 const key=entry?absolute('index.html'):url
 const shelf=await caches.open(cache)
 if(key===absolute('canadian-days.js')){
  const ctrl=new AbortController(),limit=setTimeout(()=>ctrl.abort(),4200)
  try{
   const fresh=await fetch(r,{cache:'no-store',signal:ctrl.signal})
   if(fresh.ok){
    await shelf.put(key,fresh.clone()).catch(()=>{})
    return fresh
   }
  }catch{/* A previously fetched day can be used only if its date matches. */}
  finally{clearTimeout(limit)}
 }
 return await shelf.match(key)||fetch(r)
 })())
})
