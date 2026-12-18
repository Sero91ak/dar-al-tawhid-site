/* DĀR AL TAWḤĪD — isolated Android PWA service worker. Scope /pwa/ only.
 * Adult language parity v5: preserve existing v3 cache but prefer fresh
 * shared visitor shell on every online PWA launch, with fast offline fallback.
 * Mutable content stays online-first with offline fallback.
 * No root website, Kids, iOS or OneSignal handlers are changed.
 */
const CACHE_PREFIX='dar-al-tawhid-pwa-';
// IMPORTANT: Retain v3 storage key; upgrading must not erase users' offline data.
const CACHE_VERSION=CACHE_PREFIX+'v3';
const SHELL_URL='/pwa/?pwa=1';
const SHELL_META='/pwa/__cached_shell_freshness_v1';
const SHELL_NETWORK_BUDGET_MS=420;
async function storeShell(response,previous){
  if(!response||!response.ok||response.redirected)return;
  const revision=String(response.headers.get('X-Dar-PWA-Revision')||'');
  const prior=previous?String(previous.headers.get('X-Dar-PWA-Revision')||''):'';
  const cache=await caches.open(CACHE_VERSION);
  await cache.put(SHELL_URL,response);
  await cache.put(SHELL_META,new Response(String(Date.now()),{
    headers:{'Content-Type':'text/plain','Cache-Control':'no-store'}
  }));
  // Existing installations may have opened cached HTML before this new
  // network response completed. Notify them only when a new release lands.
  // Never wipe the offline v3 cache or automatically reload a user's notes.
  if(previous&&revision&&revision!==prior){
    try{
      const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});
      for(const client of windows){
        if(new URL(client.url).pathname.startsWith('/pwa'))
          client.postMessage({type:'DAR_PWA_VISITOR_SHELL_UPDATED',revision});
      }
    }catch(_){}
  }
}
// Online-first canonical visitor shell. A timed offline/cache fallback retains
// fast launches and preserves every existing downloaded page or audio file.
function freshShellWithOfflineFallback(request,event){
  // Race the current shell against a short, bounded wait for repeat launches.
  // Reserve worker lifetime synchronously, including writes after the response.
  const stored=caches.open(CACHE_VERSION).then(c=>c.match(SHELL_URL)).catch(()=>null);
  const network=fetch(request,{cache:'no-store'}).then(response=>
    response.ok && !response.redirected ? response : null).catch(()=>null);
  const saving=network.then(response=>{
    if(!response)return;
    const copy=response.clone();
    return stored.then(previous=>storeShell(copy,previous));
  });
  event.waitUntil(saving.catch(()=>{}));
  return (async()=>{
    const fallback=await stored;
    if(!fallback)return (await network)||Response.error();
    const timeout=new Promise(resolve=>setTimeout(resolve,SHELL_NETWORK_BUDGET_MS));
    return (await Promise.race([network,timeout]))||fallback;
  })();
}
// Small background package for the first offline visit. Never prefetch
// streaming media, whole libraries or gigabytes of application projects.
const CORE_OFFLINE_URLS=[
  '/pwa/companion.js?v=2',
  '/pwa/companion.css?v=2',
  '/assets/app-soft-boot.css?v=668',
  '/assets/app-soft-boot.js?v=678',
  '/watermark-my-logo-full.png',
  '/content/quran/surahs.json',
  '/content/duas/duas.json',
  '/data/offline-content-manifest.json',
  '/assets/html2canvas.min.js'
];
async function prewarmCore(){
  const cache=await caches.open(CACHE_VERSION);
  // Limit work and use cached copies whenever possible.
  for(const path of CORE_OFFLINE_URLS){
    try{
      if(await cache.match(path))continue;
      const live=await fetch(path,{cache:'no-store'});
      if(!live||!live.ok||live.redirected||live.type==='opaque')continue;
      const length=Number(live.headers&&live.headers.get('content-length')||0);
      if(length>1500000)continue;
      await cache.put(path,live.clone());
    }catch(error){}
  }
}
self.addEventListener('install',event=>{
  // Never prefetch the 2.5 MB shell during installation.
  event.waitUntil(self.skipWaiting());
});
self.addEventListener('activate',event=>{
  // Do NOT wipe older caches here: preserve downloaded pages and audio.
  event.waitUntil(self.clients.claim());
});
// Only explicit public reading data can be prepared. No credentials, admin,
// private profiles, third-party URLs or media are accepted from the message.
let preparation=null;
let progress=null;
function readingPath(raw){
  if(typeof raw!=='string'||raw.length>600||!raw.startsWith('/'))return null;
  try{
    const u=new URL(raw,self.location.origin);
    if(u.origin!==self.location.origin||u.username||u.password||u.hash)return null;
    if(!/^\/(?:content\/(?:duas|quran|quran-translit|tafsir\/de|quran-athar\/de|posts)\/[^/]+\.(?:json|md)|data\/(?:quran-search-(?:index|keywords)|quiz-questions|frauen-[\w-]+)\.json)$/.test(u.pathname))return null;
    if(u.search&&!/^\?v=[a-zA-Z0-9._-]{1,60}$/.test(u.search))return null;
    return u.pathname+u.search;
  }catch(_){return null}
}
function report(source,type,extra={}){
  try{source.postMessage({type,...extra})}catch(_){}
}
// The first navigation precedes worker activation. Include the launch page
// and its reader dependencies before reporting a usable offline download.
async function ensureReader(cache){
  if(!await cache.match(SHELL_URL)){
    const shell=await fetch(SHELL_URL,{cache:'no-store',credentials:'omit',redirect:'error',signal:AbortSignal.timeout(20000)});
    if(!shell.ok||!shell.headers.get('X-Dar-PWA-Revision'))throw Error('shell');
    await storeShell(shell,null);
  }
  for(const path of [
    '/pwa/companion.js?v=2','/pwa/companion.css?v=2',
    '/assets/app-soft-boot.css?v=668','/assets/app-soft-boot.js?v=678',
    '/assets/dar-fuzzy-search-core-visitor.js?v=20261030-test-parity-v1',
    '/assets/dar-fuzzy-search-api-visitor.js?v=20261030-test-parity-v1',
    '/assets/live-boot.js?v=892','/assets/dar-quran-player.js?v=1111-pwa1',
    '/assets/dar-quran-player.css?v=1111',
    '/assets/dar-home-test-parity-visitor.js?v=20261126-single-home-landscape-v1'
  ]){
    if(await cache.match(path))continue;
    const r=await fetch(path,{credentials:'omit',redirect:'error',signal:AbortSignal.timeout(15000)});
    if(!r.ok||/text\/html/i.test(r.headers.get('content-type')||''))throw Error('reader');
    await cache.put(path,r);
  }
}
async function validText(path,response){
  if(!response?.ok)return false;
  try{
    const doc=await response.clone().json();
    if(path.endsWith('/surahs.json'))return doc?.surahs?.length===114;
    const number=Number(path.split('/').pop().split('.')[0]);
    return doc?.id===number&&Array.isArray(doc.verses)&&doc.verses.length===doc.total_verses&&doc.verses.length>0;
  }catch{return false}
}
async function prepareReading(source,data){
  const paths=[...new Set(data.urls.map(readingPath).filter(Boolean))];
  const total=paths.length;
  let loaded=0,failed=0,bytes=0,next=0,stop=false;
  const snapshot=()=>({loaded,failed,bytes,total,percent:total?Math.floor(loaded*100/total):0,updatedAt:new Date().toISOString()});
  progress=snapshot();
  report(source,'OFFLINE_PREPARE_START',progress);
  try{
    const cache=await caches.open(CACHE_VERSION);
    if(data.textOnly)await ensureReader(cache);
    const est=await self.navigator.storage?.estimate?.().catch(()=>null);
    const budget=est?.quota?Math.min(96*1024*1024,Math.max(0,est.quota-(est.usage||0)-16*1024*1024)):64*1024*1024;
    async function run(){
      while(!stop&&next<total){
        const path=paths[next++];
        try{
          const cached=await cache.match(path);
          if(!cached||(data.textOnly&&!await validText(path,cached))){
            const response=await fetch(path,{credentials:'omit',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(20000)});
            if(!response.ok||response.redirected||/text\/html/i.test(response.headers.get('content-type')||''))throw Error('response');
            if(data.textOnly&&!await validText(path,response))throw Error('text');
            const size=(await response.clone().arrayBuffer()).byteLength;
            if(size+bytes>budget){stop=true;throw Error('budget')}
            bytes+=size;
            await cache.put(path,response);
          }
          loaded++;
        }catch(e){failed++;if(e.name==='QuotaExceededError')stop=true}
        progress=snapshot();
        if((loaded+failed)%8===0)report(source,'OFFLINE_PREPARE_PROGRESS',progress);
      }
    }
    await Promise.all([run(),run(),run()]);
  }finally{
    progress=snapshot();
    report(source,'OFFLINE_PREPARE_DONE',{...progress,ok:total>0&&loaded===total});
  }
}
function textPaths(){return ['/content/quran/surahs.json',...Array.from({length:114},(_,i)=>'/content/quran/'+String(i+1).padStart(3,'0')+'.json?v=laut-1')];}
self.addEventListener('message',event=>{
  const data=event.data||{};
  if(data.type==='DAR_TEXT_CHECK'){
    const port=event.ports?.[0];
    if(!port||!event.source?.url?.startsWith(self.location.origin+'/pwa/'))return;
    event.waitUntil((async()=>{
      const cache=await caches.open(CACHE_VERSION);
      let count=0;
      for(const path of textPaths())if(await validText(path,await cache.match(path)))count++;
      port.postMessage({count});
    })().catch(()=>port.postMessage({count:null})));
    return;
  }
  if(data.type==='DAR_QURAN_TEXT_V1'){
    const port=event.ports?.[0];
    if(!port||!event.source?.url?.startsWith(self.location.origin+'/pwa/'))return;
    if(preparation){report(port,'OFFLINE_PREPARE_DONE',{ok:false,total:115});return}
    const urls=textPaths();
    preparation=prepareReading(port,{urls,textOnly:true}).catch(()=>{}).finally(()=>{preparation=null;progress=null});
    event.waitUntil(preparation);return;
  }
  if(data.type==='OFFLINE_PREPARE_STATUS'||data.type==='OFFLINE_PREPARE'||data.type==='OFFLINE_PREPARE_RESUME'){
    if(!event.source?.url?.startsWith(self.location.origin+'/pwa/'))return;
    if(data.type==='OFFLINE_PREPARE_STATUS'||preparation){
      report(event.source,'OFFLINE_PREPARE_STATUS',{running:!!preparation,progress});return;
    }
    if(!Array.isArray(data.urls)||data.urls.length>12000){
      report(event.source,'OFFLINE_PREPARE_DONE',{ok:false,total:0});return;
    }
    preparation=prepareReading(event.source,data).catch(()=>{}).finally(()=>{preparation=null});
    event.waitUntil(preparation);return;
  }
  const type=String(event.data&&event.data.type||'');
  if(type==='SKIP_WAITING')self.skipWaiting();
  if(type==='PWA_WARM_CORE')event.waitUntil(prewarmCore().catch(()=>null));
  if(type==='CLEAR_PWA_CACHE')event.waitUntil(caches.keys().then(keys=>
    Promise.all(keys.filter(key=>key.startsWith(CACHE_PREFIX)).map(key=>caches.delete(key)))));
});
function cacheable(u,request){
  if(request.method!=='GET'||u.origin!==self.location.origin||request.headers.has('range'))return false;
  if(u.pathname.startsWith('/admin/')||u.pathname.startsWith('/kids/')||u.pathname.startsWith('/test/')||u.pathname.startsWith('/push/onesignal/'))return false;
  return /^(?:\/assets\/|\/content\/|\/data\/|\/q\/|\/quellen\/|\/widgets\/|\/apple-tv\/)/.test(u.pathname)||
    /\.(?:css|js|json|png|jpe?g|webp|svg|woff2?|mp3|m4a|aac|ogg)$/i.test(u.pathname);
}
function liveLocaleAsset(u){
  if(String(u.pathname||"").indexOf("/assets/i18n/")===0)return true;
  return new Set([
    '/assets/i18n/adult-language-picker-v1.js',
    '/assets/i18n/adult-ui-translate.js',
    '/assets/i18n/adult-ui-de-tr.json',
    '/assets/dar-more-v15.js'
  ]).has(u.pathname);
}
/* Global adult dashboard assets must never be permanently frozen by
 * previously installed Android PWA cache-first behavior. Keep the v3 cache
 * and user offline files; go network-first with cached fallback for UI only. */
const ADULT_VISITOR_LIVE_UI=new Set([
 '/assets/i18n/adult-home-welcome-v1.js',
 '/assets/dar-home-test-parity-visitor.js',
 '/assets/dar-visitor-smart-profile-v1.js',
 '/assets/dar-visitor-smart-profile-v1.css',
 '/assets/dar-visitor-profile-picker-v1.js',
 '/assets/dar-visitor-profile-picker-v1.css',
 '/assets/dar-visitor-daily-hub-v1.js',
 '/assets/dar-visitor-daily-hub-v1.css',
 '/assets/dar-pwa-release-notice-v1.js',
 '/assets/dar-pwa-release-notice-v1.css',
 '/assets/dar-visitor-onboarding-v1.js',
 '/assets/dar-visitor-onboarding-v1.css',
 '/assets/dar-adult-brand-header-v2.js',
 '/assets/dar-adult-brand-header-v2.css',
 '/assets/dar-visitor-header-language-v1.js',
 '/assets/dar-visitor-header-language-v1.css',
 '/assets/header-icons/language-classic-v7.png',
 '/assets/dar-noble-3d-icons.js',
 '/assets/dar-noble-3d-icons.css'
]);
function isAdultVisitorLiveUiAsset(u){return ADULT_VISITOR_LIVE_UI.has(u.pathname)}
function staticVersionedAsset(u){
  // Only cache-first assets with explicit version keys: a changed URL
  // receives fresh files. Mutable data and media remain network-first.
  if(!/\.(?:css|js|png|jpe?g|webp|svg|woff2?)$/i.test(u.pathname))return false;
  return u.searchParams.has('v')||u.searchParams.has('ver')||
    /\/assets\/app-icons\//.test(u.pathname)||
    /\/watermark-my-logo-full\.png$/.test(u.pathname);
}
self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET')return;
  const u=new URL(request.url);
  if(request.mode==='navigate'){
    if(u.pathname==='/pwa/install'||u.pathname.startsWith('/pwa/install/'))return;
    if(!u.pathname.startsWith('/pwa'))return;
    // IOS_PWA_BLOCK_V1: old iPhone/iPad visitor PWA shortcuts may still have
    // a cached Android shell. Never return that shell on Apple devices.
    // Keep all Android caches and offline functionality unchanged.
    var workerUA=String(self.navigator&&self.navigator.userAgent||'');
    var workerPlatform=String(self.navigator&&self.navigator.platform||'');
    var appleMobile=/iPhone|iPad|iPod/i.test(workerUA)||
      (workerPlatform==='MacIntel'&&Number(self.navigator&&self.navigator.maxTouchPoints||0)>1);
    var officialNative=/DarAlTawhid-iOS|DarAlTawhidOfficialIOS|DarAlTawhidAndroid/i.test(workerUA);
    if(appleMobile&&!officialNative){
      event.respondWith(Response.redirect(new URL('/',self.location.origin).href,307));
      return;
    }

    event.respondWith(freshShellWithOfflineFallback(request,event));
    return;
  }
  if(u.pathname==='/manifest.json'||u.pathname==='/version.json'){
    event.respondWith(fetch(request,{cache:'no-store'}));
    return;
  }
  if(!cacheable(u,request))return;
  // waitUntil must be registered before the first async cache lookup.
  let finish;
  event.waitUntil(new Promise(resolve=>{finish=resolve}));
  let write=Promise.resolve();
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE_VERSION).catch(()=>null);
    if(!cache)return fetch(request);
    // Previously opened, versioned CSS, JS and images open immediately offline.
    const staticAsset=staticVersionedAsset(u)&&!liveLocaleAsset(u)&&!isAdultVisitorLiveUiAsset(u);
    if(staticAsset){
      const stored=await cache.match(request);
      if(stored)return stored;
    }
    try{
      const live=await fetch(request,{cache:'no-store'});
      if(isAdultVisitorLiveUiAsset(u)&&(!live||!live.ok))return (await cache.match(request))||live||Response.error();
      if(live&&live.ok&&live.type!=='opaque'){
        // A cache write must never hold up the returned resource.
        write=cache.put(request,live.clone()).catch(()=>null);
      }
      return live;
    }catch(error){
      return (await cache.match(request))||Response.error();
    }
  })().finally(()=>{write.then(finish,finish)}));
});
