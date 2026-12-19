/* DĀR AL TAWḤĪD KIDS · Hören shortcuts V1350
 * Only links existing child-facing experiences. No new navigation logic.
 */
(function(){
  "use strict";
  function bind(){
    var dua=document.getElementById("kidsListenDuaEntry");
    if(!dua||dua.dataset.kidsListenBound==="1")return;
    dua.dataset.kidsListenBound="1";
    dua.addEventListener("click",function(){
      var existing=document.getElementById("openDuaButton");
      if(existing)existing.click();
    });
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",bind,{once:true});
  else bind();
})();

/* Search only the current child libraries. No index, query log or network requests. */
(function(){
  "use strict";
  const view=document.getElementById("view-stories");
  const hero=view?.querySelector(".stories-world-head");
  if(!hero||view.querySelector(".kl-find"))return;
  const panel=document.createElement("section");
  panel.className="kl-find";
  panel.setAttribute("aria-label","Deine Hörbücher");
  panel.innerHTML='<button type="button" hidden class="kl-resume"></button>'+
    '<input type="search" enterkeyhint="search" maxlength="80" autocomplete="off" spellcheck="false" aria-label="Geschichten und Lektionen suchen" placeholder="Name oder Thema suchen">'+
    '<button type="button" class="kl-clear" hidden>Suche leeren</button>'+
    '<div role="status" aria-live="polite"></div><div class="kl-hits"></div>';
  hero.after(panel);
  const input=panel.querySelector("input"),hits=panel.lastElementChild;
  const status=hits.previousElementSibling,resume=panel.firstElementChild,clear=panel.querySelector(".kl-clear");
  const sources=[
    ["prophet","Propheten","DARKidsProphetStories","data-ps-id"],
    ["sahabi","Ṣaḥābah","DARKidsMubashshirun","data-ms-id"],
    ["sahabiyyah","Ṣaḥābiyyāt","DARKidsSahabiyyat","data-sy-id"],
    ["deen","Dīn","DARKidsDeenLessons"],
    ["salaf","Schätze der Salaf","DARKidsSalafLibrary"]
  ];
  function fold(value){
    return String(value||"").toLowerCase().replace(/ǧ/g,"j").replace(/ḫ/g,"kh").normalize("NFKD").replace(/\p{M}|ـ/gu,"")
      .replace(/ß/g,"ss").replace(/ى/g,"ي").replace(/[^\p{L}\p{N}]+/gu,"");
  }
  function age(){return (document.querySelector(".app")?.dataset.age||"6–8").replace("–","-")}
  let pending=false;
  function library(){
    pending=false;
    const rows=[];
    for(const [kind,label,name,attr] of sources){
      const api=window[name];
      if(!api?.getItems){pending=true;continue}
      const cards=attr?new Map(Array.from(document.querySelectorAll("button["+attr+"]"),b=>[b.getAttribute(attr),b])):null;
      const items=api.getItems();
      if(!items.length)pending=true;
      for(const item of items){
        const id=String(item.id||""),title=item.title||item.name;
        if(!id||!title||(cards&&!cards.has(id))||(kind==="salaf"&&!item.url))continue;
        if((age()==="4-5"&&!item.url)||item.hidden||item.draft||/^(draft|retired|blocked|unpublished)$/i.test(item.status))continue;
        const key=kind+":"+id+(kind==="salaf"?"":":"+age());
        rows.push({kind,id,key,title,label,url:item.url,api,
          words:fold([title,id,item.nameAr,item.person,item.summary,label].join(" "))});
      }
    }
    return rows;
  }
  function visible(){return view.classList.contains("active")&&!view.closest("[inert]")}
  /* Weiterhören skips the usual Bereich → Liste path. Remember the origin
     so one Zurück returns there instead of walking the skipped layers. */
  let resumeOrigin=null;
  const STORY_BACK="#psClose,#msClose,#syClose,#dlClose,.salaf-back";
  const LIBRARY_APIS=["DARKidsProphetStories","DARKidsMubashshirun","DARKidsSahabiyyat","DARKidsDeenLessons"];
  function storyOpen(){
    return !!(document.querySelector("#psModal.open,#msModal.open,#syModal.open,#dlModal.open")||
      document.querySelector("#salafDetail[data-open='yes'],.salaf-detail[data-open='yes']"));
  }
  function followReaderOpen(){return !!document.querySelector(".kids-follow-reader.open")}
  function closeResumeLibraries(){
    for(const name of LIBRARY_APIS){
      try{window[name]?.closeLibrary?.()}catch(_){}
    }
  }
  function goResumeOrigin(origin){
    const tab=origin==="today"?"today":origin==="parents"?"parents":"stories";
    document.querySelector('.nav-btn[data-target="'+tab+'"]')?.click();
  }
  function finishResumeReturn(){
    if(!resumeOrigin||storyOpen()||followReaderOpen())return;
    const origin=resumeOrigin;
    clearResume();
    closeResumeLibraries();
    goResumeOrigin(origin);
  }
  let openingResume=false;
  function armResume(origin){resumeOrigin=origin||"stories"}
  function clearResume(){resumeOrigin=null}
  function openSalaf(id){
    openingResume=true;
    try{
      if(!document.getElementById("view-salaf")?.classList.contains("active")){
        const go=document.querySelector('[data-go="salaf"]');
        if(go)go.click();
      }
      return window.DARKidsSalafLibrary?.openStory?.(id);
    }finally{openingResume=false}
  }
  function open(row){
    if(!visible()){clearResume();return}
    const fresh=library().find(x=>x.key===row.key);
    if(!fresh){clearResume();search();refresh();return}
    input.blur();
    if(fresh.kind==="salaf")openSalaf(fresh.id);
    else if(fresh.kind==="deen")fresh.api.openReadyLesson(fresh.id);
    else{fresh.api.openLibrary();setTimeout(()=>fresh.api.open(fresh.id),0)}
  }
  document.addEventListener("click",event=>{
    const target=event.target;
    if(!target||!target.closest)return;
    if(openingResume||target.closest(".kids-home-listening,.kl-resume,#kidsParentResumeOpen"))return;
    if(target.closest("#psProphetEntry,#msEntry,#syEntry,#deenEntry,[data-ps-id],[data-ms-id],[data-sy-id],[data-dl-id],[data-dl-lesson],[data-story-id],[data-go='salaf']")){
      clearResume();
    }
  },true);
  document.addEventListener("click",event=>{
    if(!resumeOrigin||!event.target?.closest?.(STORY_BACK))return;
    setTimeout(finishResumeReturn,0);
  },true);
  document.addEventListener("keydown",event=>{
    if(event.key!=="Escape"||!resumeOrigin||followReaderOpen()||!storyOpen())return;
    setTimeout(finishResumeReturn,0);
  },true);
  document.addEventListener("click",event=>{
    if(event.target?.closest?.("#kidsParentResumeOpen"))armResume("parents");
  },true);
  function fill(button,label,title){
    const small=document.createElement("small"),strong=document.createElement("strong");
    small.textContent=label;strong.textContent=title;strong.dir="auto";
    button.replaceChildren(small,strong);
  }
  function lastListening(){
    try{
      const last=JSON.parse(localStorage.getItem("kids.storyNowPlaying.v2"));
      if(!last?.key)return null;
      const saved=JSON.parse(localStorage.getItem("kids.storyAudioProgress.v2."+last.key));
      const time=Number(saved?.time),duration=Number(saved?.duration);
      if(!Number.isFinite(time)||time<0.5||(duration>0&&time>=duration-1.5))return null;
      const row=library().find(x=>x.key===last.key&&x.url);
      return row?{row,time}:null;
    }catch(_){return null}
  }
  function timeLabel(time){return Math.floor(time/60)+":"+String(Math.floor(time%60)).padStart(2,"0")}
  function refresh(){
    if(!visible())return;
    resume.hidden=true;resume.onclick=null;
    const last=lastListening();
    if(!last)return;
    fill(resume,"Weiterhören · "+last.row.label+" · "+timeLabel(last.time),last.row.title);
    resume.onclick=()=>{armResume("stories");open(last.row)};resume.hidden=false;
  }
  // Home uses the same validated catalog and the existing profile-local reader state.
  const home=document.getElementById("view-today");
  const homeAnchor=document.getElementById("resumeButton");
  const homeButton=document.createElement("button");
  homeButton.type="button";homeButton.className="resume kids-home-listening";homeButton.hidden=true;
  if(homeAnchor)homeAnchor.after(homeButton);
  function refreshHome(){
    if(!home||!homeAnchor)return;
    const last=lastListening();homeButton.hidden=!last;
    if(!last)return;
    const icon=document.createElement("div"),copy=document.createElement("span"),label=document.createElement("small"),title=document.createElement("strong"),detail=document.createElement("span");
    icon.className="resume-icon";icon.setAttribute("aria-hidden","true");
    copy.className="resume-copy";label.className="resume-kicker";label.textContent="DEIN HÖRBUCH";
    title.textContent="Weiterhören";detail.textContent=last.row.title+" · "+last.row.label+" · "+timeLabel(last.time);
    copy.append(label,title,detail);homeButton.replaceChildren(icon,copy);
    homeButton.setAttribute("data-resume-kind","story");
    homeButton.onclick=()=>{
      const current=lastListening();if(!current){refreshHome();return}
      armResume("today");
      document.querySelector('.nav-btn[data-target="stories"]')?.click();
      setTimeout(()=>{if(visible())open(current.row);else clearResume()},0);
    };
  }
  function search(){
    hits.replaceChildren();status.textContent="";clear.hidden=!input.value;
    const terms=input.value.trim().split(/\s+/).map(fold).filter(Boolean);
    if(!terms.length)return;
    const rows=library().filter(r=>terms.every(t=>r.words.includes(t)));
    rows.sort((a,b)=>Number(fold(b.title).startsWith(terms[0]))-Number(fold(a.title).startsWith(terms[0])));
    status.textContent=rows.length?rows.length+" Treffer":"Noch nichts gefunden. Versuche einen kürzeren Namen.";
    let index=0;
    function more(){
      const start=index;
      for(const row of rows.slice(index,index+6)){
        const button=document.createElement("button");button.type="button";
        fill(button,row.label+" · "+(row.url?"Hören":"Lesen"),row.title);
        button.onclick=()=>open(row);hits.append(button);index++;
      }
      if(start)hits.children[start]?.focus();
      if(index<rows.length){
        const next=document.createElement("button");next.type="button";next.textContent="Mehr zeigen";
        next.onclick=()=>{next.remove();more()};hits.append(next);
      }
    }
    more();
  }
  clear.addEventListener("click",()=>{input.value="";enter();input.focus()});
  input.addEventListener("keydown",event=>{
    if(event.key==="Escape"&&input.value){event.preventDefault();event.stopPropagation();input.value="";enter()}
  });
  input.addEventListener("input",enter);
  input.addEventListener("focus",search);
  let retry;
  function enter(){
    clearTimeout(retry);
    if(!visible()){input.value="";clear.hidden=true;hits.replaceChildren();status.textContent="";return}
    refresh();refreshHome();search();
    // Libraries register asynchronously on cold starts.
    let attempts=0;
    function retryPending(){
      if(!visible())return;
      refresh();
      if(input.value&&!hits.contains(document.activeElement))search();
      if(pending&&++attempts<4)retry=setTimeout(retryPending,600*2**attempts);
    }
    if(!pending)return;
    if(!input.value){
      try{if(!resume.hidden||!localStorage.getItem("kids.storyNowPlaying.v2"))return}catch(_){return}
    }
    retry=setTimeout(retryPending,600);
  }
  new MutationObserver(enter).observe(view,{attributes:true,attributeFilter:["class"]});
  new MutationObserver(enter).observe(document.querySelector(".app"),{attributes:true,attributeFilter:["data-age","inert"]});
  let homeRetry;
  function refreshHomeWhenReady(){
    clearTimeout(homeRetry);refreshHome();
    if(!homeButton.hidden||!pending)return;
    try{if(!localStorage.getItem("kids.storyNowPlaying.v2"))return}catch(_){return}
    let attempts=0;
    function retry(){
      refreshHome();
      if(homeButton.hidden&&pending&&++attempts<4)homeRetry=setTimeout(retry,1200*attempts);
    }
    homeRetry=setTimeout(retry,1200);
  }
  window.addEventListener("pageshow",()=>{enter();refreshHomeWhenReady()});
  window.addEventListener("pagehide",()=>clearTimeout(homeRetry));
  let lastRefresh=0;
  window.addEventListener("dar-kids-story-resume",()=>{
    refreshHome();
    if(!visible())return;
    const now=Date.now();
    if(resume.hidden||now-lastRefresh>=1500){lastRefresh=now;refresh()}
  });
  enter();refreshHome();
})();
