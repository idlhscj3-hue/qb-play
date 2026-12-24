const prefix='qb-lock-'+self.registration.scope,cacheName=prefix+'667c43c98d4aab99'
const root=new URL(self.registration.scope)
const assets=['index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png']
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(cacheName)
 await Promise.all(assets.map(async name=>{
  const url=new URL(name,root)
  const res=await fetch(url,{cache:'reload'})
  if(!res.ok||res.redirected)throw Error('Incomplete release')
  if(name==='index.html'&&!(await res.clone().text()).includes('data-build="667c43c98d4aab99"'))throw Error('Release mismatch')
  await cache.put(url,res)
 }))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await self.clients.claim()
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==cacheName)await caches.delete(k)
})()))
self.addEventListener('message',e=>e.ports[0]?.postMessage('667c43c98d4aab99'))
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url)
 if(e.request.method!=='GET'||url.origin!==root.origin||!url.pathname.startsWith(root.pathname))return
 const path=url.pathname.slice(root.pathname.length)
 const asset=(!path||path==='open.html')?'index.html':path
 if(assets.includes(asset))e.respondWith((async()=>{
  const cached=await caches.match(new URL(asset,root),{cacheName})
  return cached||fetch(e.request)
 })())
})

