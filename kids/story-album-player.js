/* DĀR TAWḤĪD KIDS · Hörwelt / Geschichten-Player v5
   Eigene Player-Seite, geöffnet über die Kachel auf der Startseite.
   - Albumauswahl (Propheten, Ṣaḥābah, Ṣaḥābiyyāt, Salaf …) → Album-Ansicht mit Liste und Wiedergabe.
   - Am Ende einer Geschichte startet automatisch die nächste (ganzes Album).
   - Hintergrund = Bild der laufenden Geschichte (weich überblendet), Cover groß.
   - Media Session + native Now-Playing-Brücke mit dem Bild der aktuellen Geschichte.
   - Lebenszyklus: Sperren / App im Hintergrund → läuft weiter.
     Player-Seite verlassen (Zurück, Escape, Browser-Zurück, andere Geschichte geöffnet) → stoppt.
   - Kein angehefteter Player / Mini-Player irgendwo sonst. */
(() => {
  "use strict";
  const KEY="kids.storyAlbum.v2.";
  const NEXT_DELAY_MS=4000;
  const labels={prophets:"Die Propheten",sahaba:"Die Ṣaḥābah",sahabiyyat:"Die Ṣaḥābiyyāt",salaf:"Schätze der Salaf"};
  const blurbs={prophets:"Von Ādam an – eine Geschichte nach der anderen",sahaba:"Die Gefährten des Gesandten Allahs",sahabiyyat:"Starke Frauen der ersten Muslime",salaf:"Weise Geschichten der Gelehrten"};
  const adapters=new Map(),boundAdapters=new WeakSet();
  const $=(selector,root=document)=>root.querySelector(selector);
  const esc=value=>String(value==null?"":value).replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
  const ICON={
    back:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5.5L8.5 12l6.5 6.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    play:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.2v13.6a1 1 0 0 0 1.5.86l11-6.8a1 1 0 0 0 0-1.72l-11-6.8A1 1 0 0 0 8 5.2z" fill="currentColor"/></svg>',
    pause:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="4.5" width="4.4" height="15" rx="1.6" fill="currentColor"/><rect x="13.6" y="4.5" width="4.4" height="15" rx="1.6" fill="currentColor"/></svg>',
    prev:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="5" width="2.6" height="14" rx="1.2" fill="currentColor"/><path d="M19 5.8v12.4a.8.8 0 0 1-1.25.66l-8.6-6.2a.8.8 0 0 1 0-1.32l8.6-6.2A.8.8 0 0 1 19 5.8z" fill="currentColor"/></svg>',
    next:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="16.4" y="5" width="2.6" height="14" rx="1.2" fill="currentColor"/><path d="M5 5.8v12.4a.8.8 0 0 0 1.25.66l8.6-6.2a.8.8 0 0 0 0-1.32l-8.6-6.2A.8.8 0 0 0 5 5.8z" fill="currentColor"/></svg>',
    back15:'<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 6.5a10 10 0 1 1-9.4 6.7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M11.8 2.6L16 6.5l-4.2 3.9" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><text x="16" y="21.2" text-anchor="middle" font-size="10.5" font-weight="900" fill="currentColor" font-family="inherit">15</text></svg>',
    fwd15:'<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 6.5a10 10 0 1 0 9.4 6.7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M20.2 2.6L16 6.5l4.2 3.9" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><text x="16" y="21.2" text-anchor="middle" font-size="10.5" font-weight="900" fill="currentColor" font-family="inherit">15</text></svg>',
    phones:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 15v-3a7.5 7.5 0 0 1 15 0v3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><rect x="3.5" y="14" width="4.2" height="6.4" rx="1.8" fill="currentColor"/><rect x="16.3" y="14" width="4.2" height="6.4" rx="1.8" fill="currentColor"/></svg>',
    timer:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13.5" r="7.2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 9.6v4.2l2.6 1.6M9.6 3.2h4.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    repeat:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 11V9.6A3.6 3.6 0 0 1 8.6 6H19m0 0l-3-3m3 3l-3 3M19 13v1.4a3.6 3.6 0 0 1-3.6 3.6H5m0 0l3 3m-3-3l3-3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    eq:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect class="b1" x="4" y="8" width="3.2" height="10" rx="1.4" fill="currentColor"/><rect class="b2" x="10.4" y="4" width="3.2" height="14" rx="1.4" fill="currentColor"/><rect class="b3" x="16.8" y="10" width="3.2" height="8" rx="1.4" fill="currentColor"/></svg>'
  };
  let audio=null,session=null,player=null,tile=null,advanceTimer=0,countdownTimer=0,advanceGen=0,playGen=0,tickTimer=0,lastPersist=0,viewOpen=false,view="albums",seeking=false,lastFocus=null,bgUrl="",historyPushed=false,nativeAt=0;

  /* ---------- Hilfen ---------- */
  function readSaved(id){try{const value=JSON.parse(localStorage.getItem(KEY+id)||"null");return value&&typeof value==="object"?value:null}catch(_){return null}}
  function title(item){return String(item?.title||item?.name||"Geschichte")}
  function formatTime(seconds){const n=Math.max(0,Math.floor(Number(seconds)||0));return Math.floor(n/60)+":"+String(n%60).padStart(2,"0")}
  function itemsFor(id){const adapter=adapters.get(id);let list=[];try{list=adapter?adapter.getItems():[]}catch(_){list=[]}return (list||[]).filter(item=>item&&item.id&&item.url).map(item=>({...item,id:String(item.id),title:title(item)}))}
  function pendingId(){return session&&session.transitioning&&session.pendingIndex!=null?session.playlist[session.pendingIndex]:""}
  function displayId(){return pendingId()||session?.storyId||""}
  function currentItem(){const id=displayId();return session&&id?itemsFor(session.category).find(item=>item.id===id)||null:null}
  function artOf(item){return item?(item.hero||item.image||""):""}
  function absoluteUrl(src){try{return new URL(String(src||""),location.href).href}catch(_){return String(src||"")}}
  function labelOf(id){const adapter=adapters.get(id);return adapter?.label||labels[id]||"Geschichten"}
  function remainingMs(){if(!session||session.remainingMs==null)return null;if(session.deadline&&(session.running||session.transitioning))return Math.max(0,session.deadline-Date.now());return Math.max(0,session.remainingMs)}
  function selectedCategory(){return player?.dataset.category||adapters.keys().next().value||"prophets"}
  function save(force=false){if(!session||window.kidsProfileLeaving)return;const now=Date.now();if(!force&&now-lastPersist<1600)return;lastPersist=now;if(audio&&audio===adapters.get(session.category)?.audio&&!session.transitioning&&!session.priming)session.time=Math.max(0,Number(audio.currentTime)||0);session.remainingMs=remainingMs();const index=session.transitioning&&session.pendingIndex!=null?session.pendingIndex:session.index;const storyId=session.playlist[index]||session.storyId;const time=session.transitioning?0:session.time;try{localStorage.setItem(KEY+session.category,JSON.stringify({category:session.category,storyId,index,time,repeat:session.repeat,durationMinutes:session.durationMinutes,remainingMs:session.remainingMs,completed:!!session.completed,timerExpired:!!session.timerExpired,updatedAt:now}))}catch(_){}}
  function setIcon(button,running){if(!button)return;const state=running?"pause":"play";if(button.dataset.icon!==state){button.innerHTML=running?ICON.pause:ICON.play;button.dataset.icon=state}}
  function status(text){const node=$("[data-ksp-status]",player);if(node)node.textContent=text||""}

  /* ---------- Startseiten-Kachel ---------- */
  function tileArt(){const prophets=itemsFor("prophets");const special=prophets.find(item=>item.id==="muhammad");const any=special||prophets[0]||itemsFor(adapters.keys().next().value||"")[0];return artOf(any)}
  function ensureTile(){
    const home=document.querySelector("#view-today");if(!home)return;
    if(!tile){
      tile=document.createElement("button");tile.type="button";tile.id="kidsHoerweltTile";tile.className="kids-hoerwelt-tile kids-tap-card";
      tile.setAttribute("aria-label","Hörwelt öffnen: Geschichten-Player mit ganzen Alben");
      tile.innerHTML='<span class="khw-bg" aria-hidden="true"></span><span class="khw-copy"><small>HÖRWELT · GANZE ALBEN</small><strong>Geschichten-Player</strong><span>Propheten, Ṣaḥābah, Ṣaḥābiyyāt und Salaf – eine Geschichte nach der anderen hören.</span></span><span class="khw-go" aria-hidden="true">'+ICON.play+'</span>';
      tile.addEventListener("click",()=>openPlayer());
    }
    if(!tile.isConnected){const anchor=home.querySelector("#kidsAcademyPriority");if(anchor&&anchor.parentNode===home)anchor.insertAdjacentElement("afterend",tile);else{const grid=home.querySelector(".section-title");if(grid&&grid.parentNode===home)home.insertBefore(tile,grid);else home.appendChild(tile)}}
    const art=tileArt();if(art&&tile.dataset.art!==art){tile.dataset.art=art;tile.querySelector(".khw-bg").style.backgroundImage='url("'+absoluteUrl(art).replace(/"/g,'%22')+'")'}
    window.DARKidsPlayerTheme?.schedule?.();
  }

  /* ---------- Player-Seite ---------- */
  function ensureUi(){
    if(player||!document.body)return;
    player=document.createElement("section");player.id="kidsStoryPlayer";player.className="kids-story-player";player.hidden=true;player.setAttribute("aria-hidden","true");player.setAttribute("role","dialog");player.setAttribute("aria-modal","true");player.setAttribute("aria-labelledby","kidsStoryPlayerTitle");player.dataset.view="albums";
    player.innerHTML=
      '<div class="ksp-bg" aria-hidden="true"><span class="ksp-bg-layer is-on" data-ksp-bg="a"></span><span class="ksp-bg-layer" data-ksp-bg="b"></span><span class="ksp-bg-tint"></span></div>'+
      '<header class="ksp-top"><button type="button" class="ksp-icon" data-ksp-back aria-label="Zurück">'+ICON.back+'</button>'+
      '<div class="ksp-top-copy"><small data-ksp-top-kicker>HÖRWELT</small><strong id="kidsStoryPlayerTitle" data-ksp-top-title>Geschichten-Player</strong></div><span class="ksp-top-spacer" aria-hidden="true"></span></header>'+
      '<div class="ksp-views">'+
        '<section class="ksp-albums" data-ksp-albums aria-label="Album auswählen"><div class="ksp-albums-head"><h2>Wähle ein Album</h2><p>Tippe auf ein Album. Danach laufen alle Geschichten nacheinander.</p></div><div class="ksp-album-grid" data-ksp-album-grid></div></section>'+
        '<section class="ksp-album" data-ksp-album aria-label="Album">'+
          '<div class="ksp-now">'+
            '<figure class="ksp-art"><span class="ksp-art-img" data-ksp-art></span><span class="ksp-art-fallback" aria-hidden="true">'+ICON.phones+'</span></figure>'+
            '<div class="ksp-meta"><small data-ksp-kicker></small><h2 data-ksp-story-title></h2><p data-ksp-summary></p></div>'+
            '<div class="ksp-progress-row"><input data-ksp-seek type="range" min="0" max="1000" value="0" step="1" aria-label="Wiedergabeposition"><div class="ksp-times"><span data-ksp-current>0:00</span><span data-ksp-total>0:00</span></div></div>'+
            '<div class="ksp-main-controls">'+
              '<button type="button" class="ksp-ctl ksp-ctl-side" data-ksp-prev aria-label="Vorherige Geschichte">'+ICON.prev+'</button>'+
              '<button type="button" class="ksp-ctl ksp-ctl-skip" data-ksp-back15 aria-label="15 Sekunden zurück">'+ICON.back15+'</button>'+
              '<button type="button" class="ksp-ctl ksp-play" data-ksp-play aria-label="Album abspielen">'+ICON.play+'</button>'+
              '<button type="button" class="ksp-ctl ksp-ctl-skip" data-ksp-forward15 aria-label="15 Sekunden vor">'+ICON.fwd15+'</button>'+
              '<button type="button" class="ksp-ctl ksp-ctl-side" data-ksp-next aria-label="Nächste Geschichte">'+ICON.next+'</button>'+
            '</div>'+
            '<div class="ksp-album-tools">'+
              '<label class="ksp-pill"><span class="ksp-pill-icon">'+ICON.timer+'</span><span class="ksp-pill-label">Timer aus</span><select data-ksp-timer aria-label="Einschlaf-Timer"><option value="0">Ohne Timer</option><option value="5">5 Minuten</option><option value="10">10 Minuten</option><option value="15">15 Minuten</option><option value="20">20 Minuten</option><option value="30">30 Minuten</option></select></label>'+
              '<label class="ksp-pill"><span class="ksp-pill-icon">'+ICON.repeat+'</span><span class="ksp-pill-label">Einmal hören</span><select data-ksp-repeat aria-label="Am Ende des Albums"><option value="once">Einmal hören</option><option value="repeat">Album wiederholen</option></select></label>'+
            '</div>'+
            '<div class="ksp-status" data-ksp-status role="status" aria-live="polite"></div>'+
            '<section class="ksp-intro" data-ksp-intro hidden aria-live="polite"><span class="ksp-intro-img" data-ksp-next-art></span><div class="ksp-intro-copy"><small>ALS NÄCHSTES</small><strong data-ksp-next-title></strong><span data-ksp-countdown></span></div><button type="button" class="ksp-cta" data-ksp-now>Jetzt hören</button></section>'+
          '</div>'+
          '<section class="ksp-list" aria-label="Geschichten im Album"><div class="ksp-list-head"><small data-ksp-list-label></small><h3>Alle Geschichten</h3></div><div class="ksp-story-list" data-ksp-stories></div></section>'+
        '</section>'+
      '</div>';
    document.body.appendChild(player);
    window.DARKidsPlayerTheme?.sync();
    player.querySelector("[data-ksp-back]").addEventListener("click",goBack);
    player.querySelector("[data-ksp-play]").addEventListener("click",togglePlayback);
    player.querySelector("[data-ksp-prev]").addEventListener("click",()=>step(-1));player.querySelector("[data-ksp-next]").addEventListener("click",()=>step(1));
    player.querySelector("[data-ksp-back15]").addEventListener("click",()=>seek(-15));player.querySelector("[data-ksp-forward15]").addEventListener("click",()=>seek(15));
    player.querySelector("[data-ksp-now]").addEventListener("click",()=>beginNext());
    player.querySelector("[data-ksp-timer]").addEventListener("change",e=>{const minutes=Math.max(0,Math.min(30,Number(e.target.value)||0));if(session){session.durationMinutes=minutes;session.remainingMs=minutes?minutes*60000:null;session.deadline=session.running&&minutes?Date.now()+session.remainingMs:null;session.timerExpired=false;save(true)}renderPills()});
    player.querySelector("[data-ksp-repeat]").addEventListener("change",e=>{if(session){session.repeat=e.target.value==="repeat";save(true)}renderPills()});
    const seekBar=player.querySelector("[data-ksp-seek]");
    seekBar.addEventListener("input",e=>{if(session?.transitioning){cancelAdvance();openCurrent(0)}seeking=true;const d=Number(audio&&audio.duration);const r=Number(e.target.value)/1000;if(d)try{audio.currentTime=r*d}catch(_){}paintSeek(r);$("[data-ksp-current]",player).textContent=formatTime(r*(d||0))});
    seekBar.addEventListener("change",()=>{seeking=false;if(session){session.time=Number(audio?.currentTime)||0;save(true)}updateMedia(false)});
    document.addEventListener("keydown",e=>{if(e.key==="Escape"&&viewOpen){e.preventDefault();e.stopPropagation();closeAndStop()}},true);
    /* Fremdes Audio (Duʿāʾ, Quiz …) beendet den Player nicht, pausiert ihn aber. */
    document.addEventListener("play",e=>{if(session&&e.target!==audio&&session.running)pause()},{capture:true});
    /* App in den Hintergrund / Bildschirm gesperrt: NICHT pausieren, nur speichern. */
    document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden")save(true);else if(viewOpen)renderTrack()});
    window.addEventListener("pagehide",()=>save(true));
    /* Browser-/System-Zurück verlässt die Player-Seite → stoppen. */
    window.addEventListener("popstate",()=>{if(viewOpen&&historyPushed&&!(history.state&&history.state.kidsHoerwelt)){historyPushed=false;closeAndStop({fromHistory:true})}});
    new MutationObserver(()=>{if(viewOpen)renderAll();ensureTile()}).observe(document.querySelector(".app")||document.body,{attributes:true,attributeFilter:["data-gender","data-age"]});
  }
  function setView(next){view=next==="album"?"album":"albums";if(!player)return;player.dataset.view=view;const albumMode=view==="album";const kicker=$("[data-ksp-top-kicker]",player),top=$("[data-ksp-top-title]",player);kicker.textContent=albumMode?"ALBUM":"HÖRWELT";top.textContent=albumMode?labelOf(selectedCategory()):"Geschichten-Player";$("[data-ksp-back]",player).setAttribute("aria-label",albumMode?"Zurück zur Albumauswahl":"Player verlassen und beenden");$("[data-ksp-albums]",player).toggleAttribute("inert",albumMode);$("[data-ksp-album]",player).toggleAttribute("inert",!albumMode);renderAll();const scroller=albumMode?$("[data-ksp-album]",player):$("[data-ksp-albums]",player);try{scroller.scrollTop=0}catch(_){}}
  function visible(open){
    viewOpen=!!open;if(!player)return;player.hidden=!open;player.setAttribute("aria-hidden",String(!open));document.documentElement.classList.toggle("kids-story-player-open",open);
    const app=document.querySelector(".app"),nav=document.querySelector(".bottom-nav");[app,nav].forEach(node=>{if(!node)return;if(open){node.setAttribute("inert","");node.setAttribute("aria-hidden","true")}else{node.removeAttribute("inert");node.removeAttribute("aria-hidden")}});
    if(open){window.DARKidsPlayerTheme?.sync();try{if(!(history.state&&history.state.kidsHoerwelt)){history.pushState(Object.assign({},history.state||{},{kidsHoerwelt:true}),"");historyPushed=true}}catch(_){historyPushed=false}}
    else{try{if(lastFocus&&lastFocus.isConnected&&typeof lastFocus.focus==="function")lastFocus.focus({preventScroll:true})}catch(_){}}
  }
  function goBack(){if(view==="album"){setView("albums");return}closeAndStop()}
  function paintSeek(ratio){const bar=$("[data-ksp-seek]",player);if(bar)bar.style.setProperty("--ksp-fill",(Math.max(0,Math.min(1,ratio))*100).toFixed(2)+"%")}
  function setBackground(url){
    if(!player||url===bgUrl)return;bgUrl=url;
    const layers=player.querySelectorAll("[data-ksp-bg]"),on=player.querySelector(".ksp-bg-layer.is-on"),next=Array.from(layers).find(node=>node!==on)||layers[0];
    const apply=()=>{next.style.backgroundImage=url?'url("'+absoluteUrl(url).replace(/"/g,'%22')+'")':"none";requestAnimationFrame(()=>{next.classList.add("is-on");if(on&&on!==next)on.classList.remove("is-on")});player.dataset.bg=url?absoluteUrl(url):""};
    if(url&&typeof Image!=="undefined"){const img=new Image();img.onload=img.onerror=apply;img.src=absoluteUrl(url);setTimeout(()=>{if(player.dataset.bg!==absoluteUrl(url))apply()},1500)}else apply();
  }
  function renderAlbums(){
    const host=$("[data-ksp-album-grid]",player);if(!host)return;
    host.innerHTML=Array.from(adapters.values()).map(adapter=>{const list=itemsFor(adapter.id);const cover=adapter.id==="prophets"?artOf(list.find(i=>i.id==="muhammad")||list[0]):artOf(list[0]);const saved=readSaved(adapter.id);const playing=session&&session.category===adapter.id&&session.active;const badge=playing?'<em class="ksp-badge is-live">'+ICON.eq+'Läuft</em>':(saved&&saved.storyId&&!saved.completed&&list.some(i=>i.id===saved.storyId)?'<em class="ksp-badge">Weiterhören</em>':'');return'<button type="button" class="ksp-album-card'+(playing?' is-live':'')+'" data-ksp-category="'+esc(adapter.id)+'"'+(list.length?'':' disabled')+'><span class="ksp-album-cover" style="background-image:url(&quot;'+esc(absoluteUrl(cover))+'&quot;)"></span><span class="ksp-album-copy"><small>'+(list.length?list.length+" GESCHICHTEN":"WIRD GELADEN")+'</small><strong>'+esc(labelOf(adapter.id))+'</strong><span>'+esc(blurbs[adapter.id]||"")+'</span></span>'+badge+'<span class="ksp-album-go" aria-hidden="true">'+ICON.play+'</span></button>'}).join("");
    host.querySelectorAll("[data-ksp-category]").forEach(button=>button.addEventListener("click",()=>openAlbum(button.dataset.kspCategory)));
    if(view==="albums"){const live=session&&session.active?currentItem():null;setBackground(artOf(live)||tileArt())}
  }
  function renderStories(){
    const id=selectedCategory(),host=$("[data-ksp-stories]",player);if(!host)return;const list=itemsFor(id);
    $("[data-ksp-list-label]",player).textContent=list.length+" GESCHICHTEN · "+labelOf(id).toUpperCase();
    const activeId=session?.category===id?displayId():"";
    host.innerHTML=list.length?list.map((item,index)=>{const on=item.id===activeId;return'<button type="button" class="ksp-story-option'+(on?" active":"")+'" data-ksp-story="'+esc(item.id)+'"'+(on?' aria-current="true"':'')+'><span class="ksp-story-num">'+(index+1)+'</span><span class="ksp-story-thumb" style="background-image:url(&quot;'+esc(absoluteUrl(item.image||item.hero||""))+'&quot;)"></span><span class="ksp-story-copy"><strong>'+esc(item.title)+'</strong><em>'+esc(item.summary||item.intro||"")+'</em></span><i class="ksp-story-state" aria-hidden="true">'+(on&&session.running?ICON.eq:ICON.play)+'</i></button>'}).join(""):'<p class="ksp-empty">Die Geschichten werden geladen. Bitte gleich noch einmal öffnen.</p>';
    host.querySelectorAll("[data-ksp-story]").forEach(button=>button.addEventListener("click",()=>playStory(id,button.dataset.kspStory)));
  }
  function renderPills(){
    if(!player)return;const timer=$("[data-ksp-timer]",player),repeat=$("[data-ksp-repeat]",player);
    const left=remainingMs();const tOn=timer.value!=="0";const tl=timer.closest(".ksp-pill");tl.querySelector(".ksp-pill-label").textContent=tOn?(left!=null&&session&&session.category===selectedCategory()?"noch "+formatTime(left/1000):timer.value+" Min."):"Timer aus";tl.classList.toggle("is-on",tOn);
    const rOn=repeat.value==="repeat";const rl=repeat.closest(".ksp-pill");rl.querySelector(".ksp-pill-label").textContent=rOn?"Wiederholen":"Einmal hören";rl.classList.toggle("is-on",rOn);
  }
  function renderTrack(){
    if(!player)return;
    const id=selectedCategory(),mine=!!session&&session.category===id,item=mine?currentItem():null,list=itemsFor(id),shown=item||list[0]||null;
    const art=artOf(shown);const artNode=$("[data-ksp-art]",player);if(artNode.dataset.src!==art){artNode.dataset.src=art;artNode.style.backgroundImage=art?'url("'+absoluteUrl(art).replace(/"/g,'%22')+'")':"none";artNode.classList.remove("is-in");void artNode.offsetWidth;artNode.classList.add("is-in")}
    player.classList.toggle("has-art",!!art);
    if(view==="album")setBackground(art);
    $("[data-ksp-story-title]",player).textContent=item?item.title:(shown?labelOf(id):"Album");
    $("[data-ksp-summary]",player).textContent=item?(item.summary||item.intro||""):"Tippe auf Play – alle "+list.length+" Geschichten laufen nacheinander.";
    const shownIndex=mine?(session.transitioning&&session.pendingIndex!=null?session.pendingIndex:session.index):0;
    $("[data-ksp-kicker]",player).textContent=item?(labelOf(id)+" · "+(shownIndex+1)+" von "+session.playlist.length):"BEREIT";
    player.classList.toggle("is-running",!!(mine&&session.running));
    player.classList.toggle("is-transition",!!(mine&&session.transitioning));
    const playButton=$("[data-ksp-play]",player);setIcon(playButton,!!(mine&&session.running));playButton.setAttribute("aria-label",mine&&session.running?"Pause":(mine&&session.active?"Weiterhören":"Album abspielen"));playButton.disabled=!list.length;
    const holdAtZero=!!(mine&&(session.transitioning||session.priming));
    const currentTime=holdAtZero?0:(mine?Number(audio?.currentTime)||0:0);
    const duration=holdAtZero?0:(mine?Number(audio?.duration)||0:0);
    $("[data-ksp-total]",player).textContent=formatTime(duration);
    const seekBar=$("[data-ksp-seek]",player);
    if(!seeking){$("[data-ksp-current]",player).textContent=formatTime(currentTime);seekBar.value=String(duration?Math.round(currentTime/duration*1000):0);paintSeek(duration?currentTime/duration:0)}
    seekBar.disabled=!duration;seekBar.setAttribute("aria-valuetext",formatTime(currentTime)+" von "+formatTime(duration));
    ["prev","next","back15","forward15"].forEach(k=>{const b=$("[data-ksp-"+k+"]",player);if(b)b.disabled=!mine||!session.storyId});
    if(mine){const node=$("[data-ksp-status]",player);if(session.transitioning)node.textContent="Gleich geht es weiter.";else if(session.running)node.textContent="";else if(session.timerExpired)node.textContent="Deine Hörzeit ist um. Die Stelle ist gespeichert.";else if(session.completed)node.textContent="Das Album ist zu Ende.";else if(session.active)node.textContent="Pausiert · deine Hörposition ist gespeichert."}
    else status("");
    const listButtons=player.querySelectorAll(".ksp-story-option");listButtons.forEach(button=>{const on=mine&&button.dataset.kspStory===displayId();button.classList.toggle("active",on);if(on)button.setAttribute("aria-current","true");else button.removeAttribute("aria-current");const state=button.querySelector(".ksp-story-state");const want=on&&session.running?"eq":"play";if(state&&state.dataset.icon!==want){state.innerHTML=ICON[want];state.dataset.icon=want}});
    renderPills();
  }
  function renderAll(){if(!player)return;renderAlbums();if(view==="album"){renderStories();renderTrack()}}
  function openPlayer(category){
    ensureUi();lastFocus=document.activeElement;visible(true);
    if(category&&adapters.has(category)){player.dataset.category=category;setView("album")}
    else if(session&&session.active){player.dataset.category=session.category;setView("album")}
    else setView("albums");
    setTimeout(()=>$("[data-ksp-back]",player)?.focus({preventScroll:true}),0);
  }
  function openAlbum(category){
    if(!adapters.has(category))return;player.dataset.category=category;
    const saved=readSaved(category);const timer=$("[data-ksp-timer]",player),repeat=$("[data-ksp-repeat]",player);
    if(!session||session.category!==category){if(saved?.durationMinutes&&!saved.timerExpired)timer.value=String(saved.durationMinutes);repeat.value=saved?.repeat?"repeat":"once"}
    setView("album");
  }

  /* ---------- Media Session / Sperrbildschirm ---------- */
  function mediaArtwork(url){if(!url)return[];const src=absoluteUrl(url);const type=/\.png(?:$|\?)/i.test(src)?"image/png":/\.webp(?:$|\?)/i.test(src)?"image/webp":"image/jpeg";return[{src,sizes:"512x512",type}]}
  function postNative(payload,force){try{const h=window.webkit&&window.webkit.messageHandlers&&window.webkit.messageHandlers.darKidsNowPlaying;if(!h||typeof h.postMessage!=="function")return;const now=Date.now();if(!force&&now-nativeAt<900)return;nativeAt=now;h.postMessage(payload)}catch(_){}}
  function updateMedia(force){
    if(!session||!session.active)return;
    const item=currentItem();if(!item)return;
    const art=artOf(item),album="DĀR AL TAWḤĪD Kids · "+labelOf(session.category);
    window.DARKidsMediaOwner="album";
    if("mediaSession" in navigator){
      try{
        const md=navigator.mediaSession.metadata;
        if(force||!md||md.title!==item.title||md.album!==album)navigator.mediaSession.metadata=typeof MediaMetadata!=="undefined"?new MediaMetadata({title:item.title,artist:"DĀR AL TAWḤĪD Kids",album,artwork:mediaArtwork(art)}):null;
        navigator.mediaSession.playbackState=session.running?"playing":"paused";
        const d=Number(audio?.duration)||0,t=Number(audio?.currentTime)||0;if(d&&navigator.mediaSession.setPositionState)navigator.mediaSession.setPositionState({duration:d,position:Math.min(d,t),playbackRate:1});
      }catch(_){}
    }
    postNative({title:item.title,artist:"DĀR AL TAWḤĪD Kids",album,artwork:absoluteUrl(art),deepLink:"#hoerwelt",elapsed:Number(audio?.currentTime)||0,duration:Number(audio?.duration)||0,playing:!!session.running},!!force);
  }
  function installMedia(){
    window.DARKidsMediaOwner="album";
    window.DARKidsAudioRemote={play:()=>{if(session){session.active=true;void play()}},pause:()=>pause(),seekBy:value=>seek(Number(value)||0),seekTo:value=>{if(!audio)return;const d=Number(audio.duration)||Infinity;try{audio.currentTime=Math.max(0,Math.min(d,Number(value)||0))}catch(_){}},next:()=>step(1),previous:()=>step(-1),openCurrent:()=>openPlayer(session?.category),state:()=>({title:currentItem()?.title||"",playing:!!session?.running})};
    if(!("mediaSession" in navigator))return;
    const set=(name,handler)=>{try{navigator.mediaSession.setActionHandler(name,handler)}catch(_){}};
    set("play",()=>{if(session){session.active=true;void play()}});set("pause",()=>pause());set("stop",()=>pause());
    set("previoustrack",()=>step(-1));set("nexttrack",()=>step(1));
    set("seekbackward",d=>seek(-(Number(d?.seekOffset)||15)));set("seekforward",d=>seek(Number(d?.seekOffset)||15));
    set("seekto",d=>{if(audio&&Number.isFinite(Number(d?.seekTime)))try{audio.currentTime=Math.max(0,Math.min(Number(audio.duration)||Number(d.seekTime),Number(d.seekTime)))}catch(_){}});
  }
  function clearMedia(){
    if(window.DARKidsMediaOwner==="album"){window.DARKidsMediaOwner="";window.DARKidsMediaReleasedAt=Date.now()}
    if(window.DARKidsAudioRemote&&window.DARKidsAudioRemote.next)try{delete window.DARKidsAudioRemote}catch(_){window.DARKidsAudioRemote=undefined}
    if("mediaSession" in navigator){try{navigator.mediaSession.metadata=null;navigator.mediaSession.playbackState="none"}catch(_){}["play","pause","stop","previoustrack","nexttrack","seekbackward","seekforward","seekto"].forEach(name=>{try{navigator.mediaSession.setActionHandler(name,null)}catch(_){}})}
    postNative({clear:true},true);
    /* Späte pause-Ereignisse anderer Module dürfen den Sperrbildschirm nicht wieder füllen. */
    clearTimeout(clearMedia.t);clearMedia.t=setTimeout(()=>{if(session||window.DARKidsMediaOwner)return;try{if("mediaSession" in navigator){navigator.mediaSession.metadata=null;navigator.mediaSession.playbackState="none"}}catch(_){}postNative({clear:true},true)},450);
  }

  /* ---------- Wiedergabe-Engine ---------- */
  let seekGen=0;
  function dismissStory(adapter){try{adapter.dismissAlbumStory?.()}catch(error){console.warn("[DĀR Kids Player] Detailansicht konnte nicht geschlossen werden",error)}}
  function stopOtherAudio(category){adapters.forEach((adapter,id)=>{if(id!==category)try{adapter.stop()}catch(_){}})}
  function clearAdvanceTimers(){clearTimeout(advanceTimer);advanceTimer=0;clearInterval(countdownTimer);countdownTimer=0}
  function cancelAdvance(){
    advanceGen++;
    clearAdvanceTimers();
    if(audio)audio.muted=false;
    if(session){session.priming=false;session.transitioning=false;session.pendingIndex=null}
    hideIntro();
    if(player)player.classList.remove("is-transition");
  }
  function playStory(category,id){const list=itemsFor(category),index=list.findIndex(item=>item.id===String(id));if(index<0)return false;cancelAdvance();return startAlbum(category,{index})}
  function startAlbum(category,options={}){
    const adapter=adapters.get(category),list=itemsFor(category);if(!adapter||!list.length)return false;
    if(session)handoffSession();stopOtherAudio(category);audio=adapter.audio;
    const saved=options.resume?readSaved(category):null;let index=Number.isInteger(options.index)?options.index:(saved?list.findIndex(item=>item.id===saved.storyId):0);if(index<0||index>=list.length)index=0;
    const minutes=Math.max(0,Math.min(30,Number($("[data-ksp-timer]",player)?.value)||0));
    session={category,playlist:list.map(item=>item.id),index,storyId:list[index].id,time:saved?Math.max(0,Number(saved.time)||0):0,repeat:$("[data-ksp-repeat]",player)?.value==="repeat",durationMinutes:minutes,remainingMs:minutes?minutes*60000:null,deadline:null,running:false,transitioning:false,priming:false,pendingIndex:null,active:true,completed:false,timerExpired:false};
    player.dataset.category=category;installMedia();hideIntro();openCurrent(session.time);void play();save(true);startTick();renderAll();return true;
  }
  function armSeek(time){
    const el=audio;if(!el)return;const gen=++seekGen;
    if(el._kspSeek){el.removeEventListener("loadedmetadata",el._kspSeek);el._kspSeek=null}
    const apply=()=>{if(gen!==seekGen||!session||audio!==el)return;try{el.currentTime=Math.max(0,Math.min(Number(el.duration)||time,time))}catch(_){}};
    if(time>0){el._kspSeek=apply;el.addEventListener("loadedmetadata",apply);if(Number(el.readyState)>=1)apply()}
    else try{el.currentTime=0}catch(_){}
  }
  function openCurrent(time=0){
    if(!session)return;const adapter=adapters.get(session.category),id=session.playlist[session.index];if(!adapter||!id)return;
    audio=adapter.audio;session.storyId=id;session.time=Math.max(0,Number(time)||0);session.transitioning=false;session.pendingIndex=null;session.running=false;session.active=true;
    try{audio.setAttribute("playsinline","");audio.setAttribute("webkit-playsinline","")}catch(_){}
    let opened=false;try{const open=adapter.openAlbumStory||adapter.openStory||adapter.open;opened=open.call(adapter,id,{album:true})!==false;dismissStory(adapter)}catch(error){console.warn("[DĀR Kids Player] Geschichte konnte nicht geöffnet werden",error)}
    if(!opened){session.active=false;save(true);status("Diese Aufnahme ist gerade nicht verfügbar.");return}
    const item=itemsFor(session.category).find(entry=>entry.id===id);
    if(item?.url){let next="";try{next=new URL(item.url,location.href).href}catch(_){next=item.url}if((audio.currentSrc||"")!==next){audio.preload="auto";audio.src=item.url}}
    armSeek(session.time);save(true);updateMedia(true);
  }
  function unlockElement(el,gen){
    if(!el||!session)return;
    el.muted=true;session.priming=true;
    let pending;try{pending=el.play()}catch(_){el.muted=false;session.priming=false;return}
    const finish=()=>{const same=gen===advanceGen&&!!session?.transitioning;if(same){try{el.pause();el.currentTime=0}catch(_){}}el.muted=false;if(session)session.priming=false};
    if(pending&&typeof pending.then==="function")pending.then(finish,()=>{el.muted=false;if(session)session.priming=false});
    else finish();
  }
  function handoffSession(){
    if(!session)return;
    if(!session.transitioning)session.time=Math.max(0,Number(audio?.currentTime)||session.time);
    if(session.deadline)session.remainingMs=Math.max(0,session.deadline-Date.now());
    session.deadline=null;save(true);cancelAdvance();stopTick();
    const el=audio;session=null;hideIntro();
    try{if(el&&!el.paused)el.pause()}catch(_){}
  }
  function waitUntilPlayable(el,gen){
    return new Promise(resolve=>{
      if(!el||gen!==playGen){resolve(false);return}
      if(Number(el.readyState)>=2&&(el.currentSrc||el.src)){resolve(true);return}
      let settled=false;
      const done=ok=>{if(settled)return;settled=true;el.removeEventListener("canplay",onReady);el.removeEventListener("loadeddata",onReady);el.removeEventListener("error",onFail);resolve(!!ok&&gen===playGen)};
      const onReady=()=>done(true),onFail=()=>done(false);
      el.addEventListener("canplay",onReady);el.addEventListener("loadeddata",onReady);el.addEventListener("error",onFail);
      setTimeout(()=>done(Number(el.readyState)>=1),1800);
    });
  }
  async function play(){
    if(!session)return;const adapter=adapters.get(session.category);if(!adapter)return;audio=adapter.audio;
    if(session.timerExpired){session.timerExpired=false;const m=session.durationMinutes;session.remainingMs=m?m*60000:null}
    const gen=++playGen;session.priming=false;audio.muted=false;
    try{audio.setAttribute("playsinline","");audio.setAttribute("webkit-playsinline","")}catch(_){}
    if(!(audio.currentSrc||audio.src)&&currentItem()?.url){audio.preload="auto";audio.src=currentItem().url}
    if(session.time===0){try{if(audio.ended||audio.currentTime>0.05)audio.currentTime=0}catch(_){}}
    const start=async()=>{const pending=audio.play();if(pending&&typeof pending.then==="function")await pending};
    try{await start();if(gen!==playGen||!session)return}
    catch(error){
      if(gen!==playGen||!session)return;
      const retry=error&&(error.name==="AbortError"||error.name==="NotSupportedError"||error.name==="NotAllowedError");
      if(retry&&await waitUntilPlayable(audio,gen)){
        if(gen!==playGen||!session)return;
        try{audio.muted=false;await start();if(gen!==playGen||!session)return;return}catch(_){}
      }
      if(gen!==playGen||!session)return;session.running=false;status("Die Aufnahme konnte nicht gestartet werden. Tippe noch einmal auf Play.");save(true);renderTrack()
    }
  }
  function pause(){cancelAdvance();if(audio&&!audio.paused)audio.pause();if(session){session.running=false;if(session.deadline)session.remainingMs=Math.max(0,session.deadline-Date.now());session.deadline=null;save(true);updateMedia(false);if(viewOpen)renderTrack()}}
  function togglePlayback(){const id=selectedCategory();if(!session||session.category!==id){const saved=readSaved(id);startAlbum(id,{resume:!!(saved&&saved.storyId&&!saved.completed)});return}if(session.transitioning){beginNext();return}if(session.running)pause();else{session.active=true;void play()}}
  function closeAndStop(){if(session)stopSession(true);clearMedia();if(historyPushed&&history.state&&history.state.kidsHoerwelt){historyPushed=false;try{history.back()}catch(_){}}historyPushed=false;visible(false)}
  function stopSession(keepBookmark=true,options={}){
    if(!session)return;if(!session.transitioning)session.time=Math.max(0,Number(audio?.currentTime)||session.time);if(session.deadline)session.remainingMs=Math.max(0,session.deadline-Date.now());session.deadline=null;session.active=false;session.running=false;
    const adapter=adapters.get(session.category);if(keepBookmark)save(true);else if(!window.kidsProfileLeaving)try{localStorage.removeItem(KEY+session.category)}catch(_){}
    cancelAdvance();stopTick();
    try{audio.pause()}catch(_){}try{adapter?.stop()}catch(_){}
    session=null;hideIntro();if(!options.keepMedia)clearMedia();if(viewOpen)renderAll();
  }
  function seek(delta){if(session?.transitioning){cancelAdvance();openCurrent(session.time||0)}if(!audio||!Number(audio.duration))return;try{audio.currentTime=Math.max(0,Math.min(audio.duration,audio.currentTime+delta));if(session){session.time=audio.currentTime;save(true)}}catch(_){}updateMedia(false)}
  function step(delta){
    if(!session)return;const wasTransition=!!session.transitioning;cancelAdvance();
    let next=session.index+delta;if(next<0||next>=session.playlist.length){if(!session.repeat){if(wasTransition)openCurrent(0);return}next=(next+session.playlist.length)%session.playlist.length}
    hideIntro();session.index=next;session.storyId=session.playlist[next];session.time=0;session.completed=false;openCurrent(0);void play();renderAll();
  }
  function nextIndex(){if(!session)return-1;if(session.index+1<session.playlist.length)return session.index+1;return session.repeat?0:-1}
  function onEnded(){
    if(!session||session.transitioning||session.priming)return;
    const left=remainingMs();session.running=false;session.time=0;session.remainingMs=left;session.deadline=left==null?null:Date.now()+left;
    const next=nextIndex();if(next<0){session.completed=true;session.pendingIndex=null;session.active=true;save(true);updateMedia(false);renderAll();return}
    session.transitioning=true;session.pendingIndex=next;session.completed=false;
    const id=session.playlist[next];
    const adapter=adapters.get(session.category);
    audio=adapter?.audio||audio;
    let opened=false;
    try{const open=adapter?.openAlbumStory||adapter?.openStory||adapter?.open;if(open)opened=open.call(adapter,id,{album:true})!==false;dismissStory(adapter)}catch(error){console.warn("[DĀR Kids Player] Nächste Geschichte konnte nicht vorbereitet werden",error)}
    const item=itemsFor(session.category).find(entry=>entry.id===id);
    if(opened&&audio&&item?.url){let abs="";try{abs=new URL(item.url,location.href).href}catch(_){abs=item.url}if((audio.currentSrc||"")!==abs){try{audio.pause()}catch(_){}audio.preload="auto";audio.src=item.url}try{audio.currentTime=0}catch(_){}}
    else opened=false;
    if(!opened){session.transitioning=false;session.pendingIndex=null;status("Die nächste Aufnahme ist gerade nicht verfügbar.");save(true);renderAll();return}
    const gen=++advanceGen;unlockElement(audio,gen);save(true);showIntro();
    const started=Date.now();const countdown=$("[data-ksp-countdown]",player);
    const paint=()=>{if(!countdown)return;const leftMs=Math.max(0,NEXT_DELAY_MS-(Date.now()-started));countdown.textContent="Weiter in "+Math.max(1,Math.ceil(leftMs/1000))+" Sekunden"};
    paint();clearAdvanceTimers();
    countdownTimer=setInterval(()=>{if(gen!==advanceGen||!session?.transitioning){clearInterval(countdownTimer);countdownTimer=0;return}const l=remainingMs();if(l!=null&&l<=0){timerExpired();return}paint()},200);
    advanceTimer=setTimeout(()=>{if(gen!==advanceGen||!session?.transitioning)return;beginNext()},NEXT_DELAY_MS);
    renderAll();
  }
  function showIntro(){const next=currentItem(),intro=$("[data-ksp-intro]",player);if(!intro)return;intro.hidden=false;const img=$("[data-ksp-next-art]",player);img.style.backgroundImage=next?'url("'+absoluteUrl(next.image||next.hero||"").replace(/"/g,'%22')+'")':"none";$("[data-ksp-next-title]",player).textContent=next?.title||"Nächste Geschichte"}
  function hideIntro(){const intro=player&&$("[data-ksp-intro]",player);if(intro)intro.hidden=true}
  function beginNext(){
    if(!session?.transitioning||session.pendingIndex==null)return;
    if(session.remainingMs!=null&&remainingMs()<=0){timerExpired();return}
    const next=session.pendingIndex;session.remainingMs=remainingMs();advanceGen++;clearAdvanceTimers();
    if(audio)audio.muted=false;session.priming=false;session.transitioning=false;session.pendingIndex=null;hideIntro();
    session.index=next;session.storyId=session.playlist[next];session.time=0;session.completed=false;
    openCurrent(0);void play();renderAll();
  }
  function timerExpired(){if(!session)return;session.time=session.transitioning?0:Math.max(0,Number(audio?.currentTime)||session.time);session.remainingMs=0;session.deadline=null;session.timerExpired=true;pause();save(true);renderAll()}
  function startTick(){if(tickTimer)return;tickTimer=setInterval(()=>{if(!session)return;const l=remainingMs();if(l!=null&&l<=0&&(session.running||session.transitioning)){timerExpired();return}if(session.running&&audio&&!session.transitioning&&!session.priming){const d=Number(audio.duration)||0;if(d>1&&audio.currentTime>=d-0.2){onEnded();return}}if(viewOpen&&session.remainingMs!=null)renderPills();save(false)},1000)}
  function stopTick(){if(tickTimer){clearInterval(tickTimer);tickTimer=0}}

  /* ---------- Öffentliche Schnittstelle ---------- */
  /* Bibliotheken rufen mount() weiterhin auf: es gibt dort bewusst KEINEN Player-Einstieg mehr. */
  function mount(id,host){if(!host)return;host.innerHTML="";host.hidden=true;host.setAttribute("aria-hidden","true")}
  function refresh(){ensureTile();if(viewOpen)renderAll()}
  /* Eine Geschichte wird außerhalb der Hörwelt geöffnet → Hörwelt beenden. */
  function interrupt(){if(session||viewOpen)closeAndStop()}
  function register(adapter){
    if(!adapter||!adapter.id||!adapter.audio||typeof adapter.getItems!=="function")return;
    adapters.set(adapter.id,adapter);ensureUi();ensureTile();if(boundAdapters.has(adapter))return;boundAdapters.add(adapter);
    const isCurrent=()=>!!session&&session.category===adapter.id&&audio===adapter.audio;
    adapter.audio.addEventListener("loadedmetadata",()=>{if(isCurrent()&&!session.transitioning&&!session.priming){renderTrack();updateMedia(false)}});
    adapter.audio.addEventListener("timeupdate",()=>{
      if(!isCurrent()||session.transitioning||session.priming)return;
      const el=adapter.audio;const d=Number(el.duration)||0;
      session.time=el.currentTime;save(false);if(viewOpen)renderTrack();updateMedia(false);
      if(session.running&&d>1&&el.currentTime>=d-0.12)onEnded();
    });
    adapter.audio.addEventListener("play",()=>{if(session&&session.category!==adapter.id&&session.running)pause();if(!isCurrent()||session.transitioning||session.priming)return;session.running=true;session.active=true;session.completed=false;if(session.remainingMs!=null&&!session.deadline)session.deadline=Date.now()+session.remainingMs;installMedia();updateMedia(true);setTimeout(()=>{if(isCurrent()&&session.running)updateMedia(true)},60);save(true);if(viewOpen)renderAll()});
    adapter.audio.addEventListener("pause",()=>{if(!isCurrent()||session.transitioning||session.priming)return;if(!adapter.audio.paused)return;if(session.deadline)session.remainingMs=Math.max(0,session.deadline-Date.now());session.deadline=null;session.running=false;save(true);updateMedia(false);if(viewOpen)renderAll()});
    adapter.audio.addEventListener("ended",()=>{if(isCurrent()&&!session.transitioning&&!session.priming)onEnded()});
    adapter.audio.addEventListener("error",()=>{if(!isCurrent())return;session.running=false;status("Diese Aufnahme ist gerade nicht verfügbar. Deine Hörposition bleibt gespeichert.");save(true)});
  }
  window.DARKidsStoryAlbum=Object.freeze({register,mount,open:openPlayer,openAlbum:id=>{openPlayer(id)},start:(id,o)=>{openPlayer(id);return startAlbum(id,o||{})},interrupt,refresh,close:closeAndStop,isActive:id=>!!session&&session.category===id&&session.active,isOpen:()=>viewOpen,pauseForOtherAudio:pause,nextDelayMs:NEXT_DELAY_MS});
  document.addEventListener("DOMContentLoaded",()=>{ensureUi();ensureTile()},{once:true});
  window.addEventListener("load",()=>setTimeout(ensureTile,400),{once:true});
  if(location.hash==="#hoerwelt")window.addEventListener("load",()=>setTimeout(()=>openPlayer(),600),{once:true});
})();
