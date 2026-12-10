// 상주원 근태 변환기: 오프라인 실행 + 공유받기
const V="gt-v3";const FILES=["./","./index.html","./manifest.webmanifest","./icon-192.png","./icon-512.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!=="gt-share").map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);
  if(e.request.method==="POST"&&u.pathname.endsWith("/share-target")){e.respondWith((async()=>{
    const f=await e.request.formData();const c=await caches.open("gt-share");let i=0;
    for(const file of f.getAll("photos")){if(!file||!file.size)continue;await c.put(new Request("./shared/"+(i++)+"/"+encodeURIComponent(file.name||"photo.jpg")),new Response(file,{headers:{"Content-Type":file.type||"image/jpeg"}}))}
    return Response.redirect("./?share=1",303)})());return}
  if(e.request.method!=="GET"||u.origin!==location.origin)return;
  // 새 버전 우선, 인터넷이 없으면 저장본
  e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(V).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match("./index.html"))))});
