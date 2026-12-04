/* DĀR TAWḤĪD KIDS · one album session shared by the released story libraries. */
(() => {
  "use strict";
  const KEY="kids.storyAlbum.v1.";
  const adapters=new Map();
  const switchingAdapters=new WeakSet();
  const boundAdapters=new WeakSet();
  const $=(selector,root=document)=>root.querySelector(selector);
  const esc=value=>String(value==null?"":value).replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
  let session=null,transitionTimer=0,tickTimer=0,pendingSeek=null,lastPersist=0;
  let hud=null,transition=null;

  function readSaved(id){try{const value=JSON.parse(localStorage.getItem(KEY+id)||"null");return value&&typeof value==="object"?value:null}catch(_){return null}}
  function writeSaved(state){try{localStorage.setItem(KEY+state.category,JSON.stringify({...state,updatedAt:Date.now()}))}catch(_){}}
  function ensureLayers(){
    if(!document.body)return;
    if(!hud){
      hud=document.createElement("aside");hud.id="kidsAlbumHud";hud.className="kids-album-hud";hud.hidden=true;hud.setAttribute("aria-live","polite");
      hud.innerHTML='<span class="kids-album-hud-mark" aria-hidden="true">♫</span><span class="kids-album-hud-copy"><strong data-album-hud-title></strong><small data-album-hud-meta></small></span><button type="button" data-album-stop>Album stoppen</button>';
      document.body.appendChild(hud);
      hud.querySelector("[data-album-stop]").addEventListener("click",()=>stopSession({keepBookmark:true}));
    }
    if(!transition){
      transition=document.createElement("section");transition.id="kidsAlbumTransition";transition.className="kids-album-transition";transition.hidden=true;transition.setAttribute("role","dialog");transition.setAttribute("aria-modal","true");transition.setAttribute("aria-labelledby","kidsAlbumTransitionTitle");
      transition.innerHTML='<div class="kids-album-transition-card"><img data-album-transition-image alt=""><div class="kids-album-transition-copy"><small data-album-transition-kicker></small><h2 id="kidsAlbumTransitionTitle"></h2><p data-album-transition-body></p><strong class="kids-album-countdown" data-album-transition-countdown></strong><div class="kids-album-transition-actions"><button type="button" data-album-now>Jetzt hören</button><button type="button" data-album-finish>Album beenden</button></div></div></div>';
      document.body.appendChild(transition);
      transition.querySelector("[data-album-now]").addEventListener("click",()=>{
        if(transition.dataset.mode==="next")beginNext(true);
        else if(transition.dataset.mode==="complete"&&session)startAlbum(session.category,{minutes:session.durationMinutes,repeat:session.repeat});
      });
      transition.querySelector("[data-album-finish]").addEventListener("click",()=>{
        if(transition.dataset.mode==="next")stopSession({keepBookmark:true,closeTransition:true});
        else hideTransition();
      });
    }
  }
  function titleFor(adapter,item){return String(adapter.title(item)||"Geschichte")}
  function currentTime(adapter){return Math.max(0,Number(adapter.audio?.currentTime)||0)}
  function currentItem(adapter){return adapter.getItems().find(item=>String(item.id)===String(adapter.getCurrentId()))||null}
  function normalizeItems(adapter){return adapter.getItems().filter(item=>item&&item.id&&item.url).map(item=>({...item,id:String(item.id),title:titleFor(adapter,item)}))}
  function formatTime(seconds){const n=Math.max(0,Math.floor(Number(seconds)||0));return Math.floor(n/60)+":"+String(n%60).padStart(2,"0")}
  function remainingMs(){
    if(!session||session.remainingMs==null)return null;
    if(session.deadline&&((session.running)||session.transitioning))return Math.max(0,session.deadline-Date.now());
    return Math.max(0,session.remainingMs);
  }
  function persist(force=false){
    if(!session)return;
    const now=Date.now();if(!force&&now-lastPersist<1800)return;lastPersist=now;
    const adapter=adapters.get(session.category);
    const current=adapter?currentItem(adapter):null;
    const t=adapter&&!session.transitioning?currentTime(adapter):Number(session.time)||0;
    session.time=t;
    session.remainingMs=remainingMs();
    if(adapter&&current&&!session.transitioning)session.storyId=current.id;
    writeSaved({category:session.category,storyId:session.storyId,index:session.index,time:session.time,repeat:session.repeat,
      durationMinutes:session.durationMinutes,remainingMs:session.remainingMs,completed:!!session.completed,timerExpired:!!session.timerExpired});
    updateHud();
  }
  function renderHud(){
    ensureLayers();if(!hud)return;
    if(!session||!session.active){hud.hidden=true;return}
    const adapter=adapters.get(session.category),item=session.transitioning?adapter?.getItems().find(entry=>String(entry.id)===session.storyId):currentItem(adapter),total=session.playlist.length;
    const left=remainingMs();
    hud.hidden=false;
    const toggle=$("[data-album-toggle]",hud);toggle.textContent=session.running?"Pause":"Weiterhören";toggle.hidden=session.transitioning;
    $("[data-album-hud-title]",hud).textContent=(adapter?.label||"Geschichtenalbum")+" · "+Math.min(session.index+1,total)+" von "+total;
    $("[data-album-hud-meta]",hud).textContent=(session.running?"Läuft":"Pausiert")+(item?" · "+titleFor(adapter,item):"")+(left==null?"":" · Timer "+formatTime(left/1000));
  }
  function updateHud(){renderHud()}
  function renderControls(id,host){
    const adapter=adapters.get(id);if(!adapter||!host)return;
    const items=normalizeItems(adapter),saved=readSaved(id),hasResume=saved&&saved.storyId&&!saved.completed&&items.some(item=>item.id===saved.storyId);
    host.innerHTML='<section class="kids-album-panel" data-kids-album="'+esc(id)+'"><div class="kids-album-panel-head"><span class="kids-album-disc" aria-hidden="true">♫</span><span><small>GESCHICHTENALBUM · '+items.length+' HÖRBARE GESCHICHTEN</small><strong>Eine Geschichte nach der anderen</strong></span></div><div class="kids-album-options"><label>Hördauer<select data-album-duration><option value="0">Ohne Timer</option><option value="5">5 Minuten</option><option value="10">10 Minuten</option><option value="15">15 Minuten</option><option value="20">20 Minuten</option><option value="25">25 Minuten</option><option value="30">30 Minuten</option></select></label><label>Am Ende<select data-album-repeat><option value="once">Einmal abspielen</option><option value="repeat">Wiederholen</option></select></label></div><div class="kids-album-panel-actions"><button type="button" data-album-start '+(items.length?'':'disabled')+'>▶ Album starten</button>'+(hasResume?'<button type="button" data-album-resume>Weiterhören · '+esc(saved.time>0?formatTime(saved.time):titleFor(adapter,items.find(item=>item.id===saved.storyId)))+'</button>':'')+'</div><p data-album-status role="status" aria-live="polite">'+(items.length?"Die nächste Geschichte wird mit Bild und kurzer Einführung angekündigt.":"Für diese Geschichten sind noch keine freigegebenen Aufnahmen verfügbar.")+'</p></section>';
    const panel=host.querySelector(".kids-album-panel");
    if(saved?.repeat)panel.querySelector("[data-album-repeat]").value="repeat";
    if(saved?.durationMinutes)panel.querySelector("[data-album-duration]").value=String(saved.durationMinutes);
    panel.querySelector("[data-album-start]").addEventListener("click",()=>startAlbum(id,{minutes:Number(panel.querySelector("[data-album-duration]").value)||0,repeat:panel.querySelector("[data-album-repeat]").value==="repeat"}));
    panel.querySelector("[data-album-resume]")?.addEventListener("click",()=>startAlbum(id,{resume:true,minutes:Number(panel.querySelector("[data-album-duration]").value)||0,repeat:panel.querySelector("[data-album-repeat]").value==="repeat"}));
  }
  function interrupt(id){if(session&&(!id||session.category===id))stopSession({keepBookmark:true,closeTransition:true})}
  function startAlbum(id,options={}){
    const adapter=adapters.get(id),items=adapter?normalizeItems(adapter):[];if(!adapter||!items.length)return false;
    if(session)stopSession({keepBookmark:true,closeTransition:true});
    adapters.forEach((other,key)=>{if(key!==id)try{other.stop()}catch(_){}});
    const saved=options.resume?readSaved(id):null;
    let index=saved?items.findIndex(item=>item.id===saved.storyId):-1;
    if(index<0)index=0;
    const minutes=Math.max(0,Math.min(30,Number(options.minutes)||0));
    let left=minutes?minutes*60000:null;
    if(saved&&!saved.timerExpired&&Number(options.minutes)===Number(saved.durationMinutes)&&saved.remainingMs!=null)left=Math.max(0,Number(saved.remainingMs)||0);
    session={category:id,playlist:items.map(item=>item.id),index,storyId:items[index].id,time:saved?Math.max(0,Number(saved.time)||0):0,
      repeat:!!options.repeat,durationMinutes:minutes,remainingMs:left,deadline:null,running:false,transitioning:false,active:true,completed:false,timerExpired:false};
    openCurrent({autoplay:true,time:session.time});
    persist(true);startTick();updateHud();return true;
  }
  function openCurrent({autoplay=false,time=0}={}){
    if(!session)return;
    const adapter=adapters.get(session.category),id=session.playlist[session.index];if(!adapter||!id)return;
    session.storyId=id;session.index=Math.max(0,session.playlist.indexOf(id));session.time=Math.max(0,Number(time)||0);
    session.transitioning=false;session.running=false;session.active=true;
    clearTimeout(transitionTimer);transitionTimer=0;hideTransition();
    switchingAdapters.add(adapter);
    const openStory=adapter.openAlbumStory||adapter.openStory||adapter.open;
    let opened=false;
    try{opened=openStory.call(adapter,id,{album:true})}catch(error){console.warn("[DĀR Kids Album] Story konnte nicht geöffnet werden",error)}finally{switchingAdapters.delete(adapter)}
    if(opened===false){showNotice("audio-error",null,"Diese Aufnahme ist gerade nicht verfügbar. Deine Stelle wurde gespeichert.");stopSession({keepBookmark:true,closeTransition:false});return}
    pendingSeek={category:session.category,id,time:session.time};
    persist(true);updateHud();
    if(autoplay){
      try{const result=adapter.play();if(result&&typeof result.catch==="function")result.catch(()=>playFailed(session?.category,id))}catch(_){playFailed(session.category,id)}
    }
  }
  function playFailed(category,id){
    if(!session||session.category!==category||session.storyId!==id)return;
    session.running=false;session.active=false;session.deadline=null;persist(true);
    showNotice("audio-error",null,"Die Aufnahme konnte nicht gestartet werden. Deine Hörposition bleibt gespeichert.");refreshControls(category);
  }
  function onMetadata(adapter){
    if(!pendingSeek||pendingSeek.category!==adapter.id||String(adapter.getCurrentId())!==pendingSeek.id)return;
    const target=pendingSeek.time;pendingSeek=null;
    try{adapter.audio.currentTime=Math.max(0,Math.min(Number(adapter.audio.duration)||target,target))}catch(_){}
  }
  function onPlay(adapter){
    if(!session||session.category!==adapter.id||!session.active||switchingAdapters.has(adapter)||session.timerExpired)return;
    session.active=true;session.running=true;session.transitioning=false;
    if(session.remainingMs!=null)session.deadline=Date.now()+Math.max(0,session.remainingMs);
    updateHud();persist(true);
  }
  function onPause(adapter){
    if(!session||session.category!==adapter.id||switchingAdapters.has(adapter)||adapter.audio.ended||session.transitioning)return;
    if(session.deadline)session.remainingMs=Math.max(0,session.deadline-Date.now());
    session.deadline=null;session.running=false;persist(true);
  }
  function onTime(adapter){
    if(!session||session.category!==adapter.id||String(adapter.getCurrentId())!==session.storyId)return;
    session.time=currentTime(adapter);persist(false);
  }
  function nextIndex(){
    if(!session)return-1;
    if(session.index+1<session.playlist.length)return session.index+1;
    return session.repeat?0:-1;
  }
  function onEnded(adapter){
    if(!session||session.category!==adapter.id||!session.active||session.transitioning||String(adapter.getCurrentId())!==session.storyId)return;
    const left=remainingMs();session.running=false;session.remainingMs=left;session.deadline=session.remainingMs==null?null:Date.now()+Math.max(0,session.remainingMs);
    const at=nextIndex();
    if(at<0){finishAlbum(adapter);return}
    session.index=at;session.storyId=session.playlist[at];session.time=0;session.transitioning=true;
    const next=normalizeItems(adapter).find(item=>item.id===session.storyId);
    persist(true);showNotice("next",next,"Gleich beginnt die nächste Geschichte. Hör die kurze Einführung und entdecke, was als Nächstes geschieht.");
    let seconds=10;
    const count=$("[data-album-transition-countdown]",transition);count.textContent="Weiter in "+seconds+" Sekunden";
    clearInterval(transitionTimer);transitionTimer=setInterval(()=>{
      if(!session||!session.transitioning){clearInterval(transitionTimer);transitionTimer=0;return}
      const left=remainingMs();if(left!=null&&left<=0){timerExpired();return}
      seconds=Math.max(0,seconds-1);count.textContent="Weiter in "+seconds+" Sekunden";
      if(seconds<=0)beginNext(false);
    },1000);
  }
  function showNotice(mode,item,message){
    ensureLayers();if(!transition)return;
    const adapter=session?adapters.get(session.category):null;
    const img=$("[data-album-transition-image]",transition),kicker=$("[data-album-transition-kicker]",transition),title=$("#kidsAlbumTransitionTitle",transition),body=$("[data-album-transition-body]",transition),count=$("[data-album-transition-countdown]",transition),now=$("[data-album-now]",transition),finish=$("[data-album-finish]",transition);
    transition.dataset.mode=mode;transition.hidden=false;
    if(mode==="next"&&item){img.src=item.image||"";img.alt="";kicker.textContent=(adapter?.label||"GESCHICHTENALBUM")+" · ALS NÄCHSTES";title.textContent=item.title;body.textContent=item.intro||item.summary||message;count.textContent="Weiter in 10 Sekunden";now.hidden=false;now.textContent="Jetzt hören";finish.hidden=false;finish.textContent="Album beenden"}
    else{img.src=item?.image||"";img.alt="";kicker.textContent=mode==="complete"?"GESCHICHTENALBUM · GESCHAFFT":mode==="timer"?"DEINE HÖRZEIT":"HÖRBUCH";title.textContent=mode==="complete"?"Das Album ist zu Ende":mode==="timer"?"Dein Timer ist abgelaufen":"Wiedergabe pausiert";body.textContent=message;count.textContent="";now.hidden=mode!=="complete";now.textContent="Noch einmal hören";finish.hidden=false;finish.textContent=mode==="timer"?"Weiterhören später":"Fertig"}
    transition.setAttribute("aria-hidden","false");
  }
  function hideTransition(){if(!transition)return;transition.hidden=true;transition.setAttribute("aria-hidden","true");transition.removeAttribute("data-mode")}
  function beginNext(skipIntro){
    if(!session||!session.transitioning)return;
    if(session.remainingMs!=null&&remainingMs()<=0){timerExpired();return}
    session.remainingMs=remainingMs();session.deadline=null;
    clearInterval(transitionTimer);transitionTimer=0;session.transitioning=false;session.running=false;
    hideTransition();openCurrent({autoplay:true,time:0});
  }
  function finishAlbum(adapter){
    session.running=false;session.transitioning=false;session.active=false;session.completed=true;session.time=Number(adapter.audio.duration)||currentTime(adapter);persist(true);stopTick();
    showNotice("complete",currentItem(adapter),"Du hast alle Geschichten dieses Bereichs gehört. Möchtest du das Album noch einmal von vorn starten?");
  }
  function timerExpired(){
    if(!session)return;
    const adapter=adapters.get(session.category),wasTransitioning=session.transitioning;
    const item=adapter?(wasTransitioning?normalizeItems(adapter).find(entry=>entry.id===session.storyId):currentItem(adapter)):null;
    session.time=adapter&&!wasTransitioning?currentTime(adapter):(Number(session.time)||0);session.remainingMs=0;session.deadline=null;session.running=false;session.transitioning=false;session.active=false;session.timerExpired=true;
    clearInterval(transitionTimer);transitionTimer=0;
    try{adapter?.audio?.pause()}catch(_){}
    persist(true);stopTick();refreshControls(session.category);
    showNotice("timer",item,"Deine Hörposition ist gespeichert. Beim nächsten Mal kannst du hier weiterhören.");
    transition.querySelector("[data-album-now]").hidden=true;
  }
  function stopSession({keepBookmark=true,closeTransition=true}={}){
    if(!session)return;
    const adapter=adapters.get(session.category);
    session.time=adapter?currentTime(adapter):session.time;
    if(session.deadline)session.remainingMs=Math.max(0,session.deadline-Date.now());
    session.deadline=null;session.active=false;session.running=false;session.transitioning=false;
    clearInterval(transitionTimer);transitionTimer=0;stopTick();
    const category=session.category;
    if(keepBookmark)persist(true);else{try{localStorage.removeItem(KEY+category)}catch(_){}}
    try{adapter?.audio?.pause()}catch(_){}
    if(closeTransition)hideTransition();renderHud();if(keepBookmark)refreshControls(category);
  }
  function startTick(){if(tickTimer)return;tickTimer=setInterval(()=>{
    if(!session)return;
    const left=remainingMs();if(left!=null&&left<=0&&(session.running||session.transitioning)){timerExpired();return}
    updateHud();persist(false);
  },1000)}
  function stopTick(){if(tickTimer){clearInterval(tickTimer);tickTimer=0}}
  function refreshControls(id){
    const host=Array.from(document.querySelectorAll("[data-kids-album-host]")).find(node=>node.dataset.kidsAlbumHost===id);
    if(host)renderControls(id,host);
  }
  function register(adapter){
    if(!adapter||!adapter.id||!adapter.audio||typeof adapter.getItems!=="function")return;
    adapters.set(adapter.id,adapter);ensureLayers();
    if(boundAdapters.has(adapter))return;boundAdapters.add(adapter);
    adapter.audio.addEventListener("loadedmetadata",()=>onMetadata(adapter));
    adapter.audio.addEventListener("timeupdate",()=>onTime(adapter));
    adapter.audio.addEventListener("play",()=>onPlay(adapter));
    adapter.audio.addEventListener("pause",()=>onPause(adapter));
    adapter.audio.addEventListener("ended",()=>onEnded(adapter));
    adapter.audio.addEventListener("error",()=>{if(session&&session.category===adapter.id&&session.active)playFailed(adapter.id,session.storyId)});
  }
  document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden")persist(true)});
  window.addEventListener("pagehide",()=>persist(true));
  window.DARKidsStoryAlbum=Object.freeze({register,mount:renderControls,start:startAlbum,interrupt,refresh:refreshControls,isActive:id=>!!session&&session.category===id&&session.active});
})();
