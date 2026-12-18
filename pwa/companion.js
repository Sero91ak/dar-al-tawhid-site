/* Android visitor shell. Reuse the canonical reader, search and audio session. */
(() => {
  'use strict';
  if (!window.__DAR_PWA_DEDICATED_APP || !location.pathname.startsWith('/pwa') || window.darPwaListening) return;
  const $ = sel => document.querySelector(sel);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const words = {
    de:'Weiterlesen|Weiterhören|Speicher und Bedienung|Qurʾān-Text offline sichern|Belegt|Beim Seitenwechsel weiterhören|Vibration beim Tippen|Pause|Fortsetzen|Schließen|Erneut versuchen|Offline verfügbar|Netz und Speicher prüfen',
    en:'Read on|Listen again|Storage and controls|Save Qurʾān text offline|Used|Keep listening across pages|Vibrate on tap|Pause|Resume|Close|Retry|Available offline|Check storage',
    tr:'Okumaya devam et|Dinlemeye devam et|Depolama ve kontroller|Kur’an metnini çevrimdışı kaydet|Kullanılan|Sayfa değişince dinlemeye devam et|Dokununca titreşim|Duraklat|Devam et|Kapat|Tekrar dene|Çevrimdışı kullanılabilir|Depolamayı kontrol et',
    ar:'تابع القراءة|تابع الاستماع|التخزين والتحكم|حفظ نص القرآن دون اتصال|المستخدم|متابعة الاستماع عند التنقل|الاهتزاز عند اللمس|إيقاف مؤقت|متابعة|إغلاق|إعادة المحاولة|متاح دون اتصال|فحص التخزين',
    bs:'Nastavi čitati|Nastavi slušati|Pohrana i kontrole|Sačuvaj tekst Kur’ana za čitanje bez interneta|Zauzeto|Nastavi slušati pri promjeni stranice|Vibracija na dodir|Pauza|Nastavi|Zatvori|Pokušaj ponovo|Dostupno bez interneta|Provjeri pohranu',
    fr:'Continuer à lire|Continuer à écouter|Stockage et commandes|Enregistrer le texte du Coran hors ligne|Utilisé|Poursuivre la lecture audio en naviguant|Vibrer au toucher|Pause|Reprendre|Fermer|Réessayer|Disponible hors ligne|Vérifier le stockage',
    es:'Seguir leyendo|Seguir escuchando|Almacenamiento y controles|Guardar el texto del Corán sin conexión|En uso|Seguir escuchando al cambiar de página|Vibrar al tocar|Pausa|Continuar|Cerrar|Reintentar|Disponible sin conexión|Revisar almacenamiento',
    ku:'Xwendinê bidomîne|Guhdarîyê bidomîne|Bîr û kontrol|Nivîsa Quranê bê înternet tomar bike|Bikaranîn|Di nav rûpelan de guhdarî bike|Lerizîn bi destdanê|Rawestîne|Bidomîne|Bigire|Dîsa biceribîne|Bê înternet amade ye|Bîrê kontrol bike',
    ckb:'درێژەی خوێندنەوە|درێژەی گوێگرتن|بیرگە و کۆنترۆڵ|دەقی قورئان بۆ بێ ئینتەرنێت پاشەکەوت بکە|بەکارهاتوو|لە گۆڕینی پەڕەدا گوێگرتن بەردەوام بێت|لەرین لە کاتی دەست لێدان|وەستان|بەردەوامبوون|داخستن|دووبارە هەوڵ بدە|بێ ئینتەرنێت بەردەستە|پشکنینی بیرگە'
  };
  const labels=()=> (words[document.documentElement.lang.split('-')[0]]||words.de).split('|');
  const pref=key=>{try{return localStorage.getItem('dar.pwa.'+key)==='1'}catch{return false}};
  let pinned=false, pending=false, lastRoute='', pack=null;
  const audio=()=>document.getElementById('darQuranPlayerAudio');
  const route=()=>String(location.hash.slice(1).replace(/^\//,'').split('/')[0]||'home');
  const reader=()=>route()==='quran-surah';
  const excluded=()=>/^(quiz|quran-learn|quran-player|academy|learn|video)/.test(route());
  window.darPwaListening=()=>pinned && pref('listen') && !excluded();
  const valid=(s,a)=>Number.isInteger(+s)&&s>=1&&s<=114&&Number.isInteger(+a)&&a>=1&&a<=286;
  function button(text,action){
    const b=document.createElement('button');
    b.type='button'; b.textContent=text; b.onclick=action;return b;
  }
  function resumeSection(){
    const section=$('#darHomeHtmlParityV1 .dhp-quran-section');
    if(!section)return;
    const mark=window.getPreferredQuranProgress?.();
    const snap=window.DARQuranPlayer?.learnResume?.();
    const read=mark&&valid(mark.surahNumber,mark.ayahNumber);
    const hear=snap&&valid(snap.surahNumber,snap.ayahNumber)&&
      (snap.audioUrl||snap.currentTime>0||snap.duration>0);
    const signature=[document.documentElement.lang,read&&mark.surahNumber,read&&mark.ayahNumber,
      read&&mark.scrollOffset,hear&&snap.surahNumber,hear&&snap.ayahNumber].join('/');
    const old=section.querySelector('.pwa-resume');
    if(old?.dataset.signature===signature)return;
    old?.remove();
    if(!read&&!hear)return;
    const row=document.createElement('div'); row.className='pwa-resume';row.dataset.signature=signature;
    function add(label,point,fn){
      const b=button(label,fn),ref=document.createElement('bdi');
      ref.dir='ltr';ref.textContent=point.surahNumber+':'+point.ayahNumber;
      b.append(ref);row.append(b);
    }
    const t=labels();
    if(read)add(t[0],mark,async()=>{
      await window.loadQuranIndex?.();
      if(row.isConnected&&['home','start'].includes(route()))window.openQuranSurah(mark.surahNumber,mark.ayahNumber,{scrollOffset:mark.scrollOffset||0});
    });
    if(hear)add(t[1],snap,()=>window.DARQuranPlayer.restoreLearning(true));
    section.append(row);
  }
  function refreshPlayer(){
    let bar=$('#darPwaListening');
    if(!window.darPwaListening()||reader()||!audio()){
      bar?.remove();document.body.classList.remove('pwa-has-audio');return;
    }
    const info=window.DARQuranPlayer?.store?.();
    if(!info?.isSessionActive){pinned=false;refreshPlayer();return}
    const t=labels();
    if(!bar){
      bar=document.createElement('aside');bar.id='darPwaListening';
      bar.setAttribute('aria-label','Qurʾān');
      const open=button('',()=>{
        const s=window.DARQuranPlayer.store();
        window.openQuranSurah(s.currentSurah,s.currentAyah);
      });
      const play=button('',()=>audio().paused?window.DARQuranAudio.resume():window.DARQuranAudio.pause());
      const close=button('×',()=>{pinned=false;window.DARQuranPlayer.stop();refreshPlayer()});
      close.setAttribute('aria-label',t[9]);const prev=button('‹',()=>window.DARQuranAudio.previousAyah());
      const next=button('›',()=>window.DARQuranAudio.nextAyah());
      prev.setAttribute('aria-label',lex()[6]);next.setAttribute('aria-label',lex()[7]);
      bar.append(open,prev,play,next,close);
      document.body.append(bar);document.body.classList.add('pwa-has-audio');
    }
    bar.style.bottom=Math.max(12,innerHeight-($('#bottomNav')?.getBoundingClientRect().top||innerHeight)+8)+'px';
    bar.children[0].textContent='Qurʾān · '+info.currentSurah+':'+info.currentAyah;
    bar.children[2].textContent=audio().paused?'▶':'Ⅱ';
    bar.children[2].setAttribute('aria-label',audio().paused?t[8]:t[7]);
  }
  function updatePack(){
    const message=$('#pwaPackStatus'),b=$('#pwaPackButton');
    if(!message||!pack)return;
    const t=labels();b.disabled=!!pack.busy;
    message.textContent=pack.busy?(pack.loaded||0)+' / '+(pack.total||115):
      (pack.ok?t[11]:t[10]+' · '+t[12])+' · '+(pack.loaded||0)+' / '+(pack.total||115);
  }
  function savePack(){
    const worker=navigator.serviceWorker?.controller;
    if(!worker||!navigator.onLine){pack={};updatePack();return}
    pack={busy:true};updatePack();
    const channel=new MessageChannel();
    let timeout;
    function finish(info){
      clearTimeout(timeout);channel.port1.close();pack=info;updatePack();storageInfo();
    }
    function arm(){clearTimeout(timeout);timeout=setTimeout(()=>finish({}),90000)}
    arm();
    channel.port1.onmessage=({data})=>{
      if(data.type==='OFFLINE_PREPARE_DONE'){finish(data);return}
      arm();pack={...data,busy:true};updatePack();
    };
    worker.postMessage({type:'DAR_QURAN_TEXT_V1'},[channel.port2]);
  }
  async function storageInfo(){
    const out=$('#pwaStorageInfo');
    if(!out)return;
    try{
      const data=await navigator.storage?.estimate?.();
      if(data?.quota)out.textContent=labels()[4]+' · '+Math.ceil(data.usage/1048576)+' / '+Math.floor(data.quota/1048576)+' MB';
    }catch{}
  }
  function settings(){
    const shell=$('#appView .dsh-home');
    if(!shell||shell.querySelector('.pwa-options'))return;
    const t=labels(),panel=document.createElement('details');
    panel.className='pwa-options';
    const title=document.createElement('summary');title.textContent=t[2];panel.append(title);
    for(const [key,name] of [['listen',t[5]],['touch',t[6]]]){
      if(key==='touch'&&!navigator.vibrate)continue;
      const label=document.createElement('label'),input=document.createElement('input');
      input.type='checkbox';input.checked=pref(key);
      input.onchange=()=>{
        try{localStorage.setItem('dar.pwa.'+key,input.checked?'1':'0')}catch{input.checked=false}
        if(key==='listen'&&!input.checked&&pinned){pinned=false;audio()?.pause();refreshPlayer()}
        if(key==='touch'&&input.checked)navigator.vibrate?.(9);
      };
      label.append(input,name);panel.append(label);
    }
    const info=document.createElement('div');info.id='pwaStorageInfo';panel.append(info);
    if('serviceWorker' in navigator){
      const b=button(t[3],savePack);b.id='pwaPackButton';
      const out=document.createElement('output');out.id='pwaPackStatus';
      const check=button(lex()[8],async()=>{
        if(pack?.busy)return;
        check.disabled=true;
        const worker=navigator.serviceWorker.controller;
        if(!worker){check.disabled=false;out.textContent=t[10];return}
        const channel=new MessageChannel();
        const done=count=>{
          channel.port1.close();check.disabled=false;
          if(!pack?.busy)out.textContent=count===null?t[10]:(count===115?t[11]+' · ':'')+count+' / 115';
        };
        const timeout=setTimeout(()=>done(null),30000);
        channel.port1.onmessage=e=>{clearTimeout(timeout);done(e.data.count)};
        worker.postMessage({type:'DAR_TEXT_CHECK'},[channel.port2]);
      });
      check.id='pwaCheck';panel.append(b,check,out);
    }
    panel.ontoggle=()=>{if(panel.open)storageInfo()};
    shell.insertBefore(panel,shell.querySelector(':scope > .dsh-note'));updatePack();
  }
  // Put exact destinations ahead of fuzzy matches. Check verse bounds
  // against the same index as the reader before offering a direct link.
  function prepareSearch(){
    const api=window.DarTestSmartSearchV48;
    if(!api?.find||api.pwaReady)return;
    const find=api.find,load=api.load;
    let index;
    api.pwaReady=true;
    api.load=()=>{
      index ||= window.loadQuranIndex?.();
      const catalog=load();
      return /^\s*\d{1,3}\s*[:/]\s*\d{1,3}\s*$/.test($('#dhpSearch')?.value||'')?index:catalog;
    };
    api.find=query=>{
      const q=String(query).toLowerCase().trim();
      const ref=q.match(/^(\d{1,3})\s*[:/]\s*(\d{1,3})$/);
      if(ref){
        const s=+ref[1],a=+ref[2],meta=window.quranSurahMeta?.(s);
        return valid(s,a)&&meta&&a<=meta.total_verses?
          [{label:meta.transliteration+' · '+s+':'+a,group:'Qurʾān',hash:'#quran-surah/'+s+'/'+a}]:[];
      }
      const hits=find(query);
      if(/^(gebet(s(zeit(en)?)?)?|salah|salat|namaz|prayer|صلاة)$/.test(q)){
        return [{label:'Gebetszeiten',route:'prayer',group:'Ṣalāh'},...hits.filter(h=>h.route!=='prayer'&&/gebet|ṣalāh|namaz|prayer|صلاة/i.test(h.label))];
      }
      return hits;
    };
  }
  const readerWords={
    de:'Meine Notizen|Nur auf diesem Gerät|Speichern|Gespeichert|Speichern fehlgeschlagen|Lesehilfe|Vorige Āya|Nächste Āya|Offline prüfen|Notiz entfernen',
    en:'My notes|On this device only|Save|Saved|Save failed|Reading guide|Previous verse|Next verse|Check offline files|Remove note',
    ar:'ملاحظاتي|على هذا الجهاز فقط|حفظ|تم الحفظ|تعذر الحفظ|دليل القراءة|الآية السابقة|الآية التالية|فحص الملفات المحفوظة|حذف الملاحظة',
    tr:'Notlarım|Yalnız bu cihazda|Kaydet|Kaydedildi|Kayıt başarısız|Okuma kılavuzu|Önceki ayet|Sonraki ayet|Çevrimdışı dosyaları denetle|Notu sil',
    fr:'Mes notes|Sur cet appareil uniquement|Enregistrer|Enregistré|Échec de l’enregistrement|Guide de lecture|Verset précédent|Verset suivant|Vérifier hors ligne|Supprimer la note',
    bs:'Moje bilješke|Samo na ovom uređaju|Sačuvaj|Sačuvano|Greška pri spremanju|Vodič za čitanje|Prethodni ajet|Sljedeći ajet|Provjeri preuzeto|Obriši bilješku',
    es:'Mis notas|Solo en este dispositivo|Guardar|Guardado|Error al guardar|Guía de lectura|Aleya anterior|Aleya siguiente|Verificar sin conexión|Borrar nota',
    ku:'Notên min|Tenê li ser vê amûrê|Tomar bike|Tomar bû|Tomar nebû|Rêbera xwendinê|Ayeta berê|Ayeta din|Pelan kontrol bike|Notê jê bibe',
    ckb:'تێبینییەکانم|تەنها لەم ئامێرە|پاشەکەوتکردن|پاشەکەوت کرا|پاشەکەوت نەکرا|ڕێبەری خوێندنەوە|ئایەتی پێشوو|ئایەتی دواتر|پشکنینی فایلەکان|سڕینەوەی تێبینی'
  };
  const lex=()=> (readerWords[document.documentElement.lang.split('-')[0]]||readerWords.de).split('|');
  const noteKey='dar.pwa.note.';
  function notes(){
    try{return Object.keys(localStorage).filter(k=>k.startsWith(noteKey))
      .map(k=>k.slice(noteKey.length)).filter(k=>/^\d{1,3}:\d{1,3}$/.test(k)&&valid(...k.split(':')))
      .sort((a,b)=>a.localeCompare(b,'en',{numeric:true}))}catch{return []}
  }
  function noteList(){
    const section=$('#darHomeHtmlParityV1 .dhp-quran-section');
    if(!section||section.querySelector('.pwa-notes'))return;
    const refs=notes();
    if(!refs.length)return;
    const list=document.createElement('details'),head=document.createElement('summary');
    list.className='pwa-notes';head.textContent=lex()[0]+' · '+refs.length;list.append(head);
    list.ontoggle=()=>{
      list.replaceChildren(head);
      if(!list.open)return;
      for(const ref of refs){
        const [s,a]=ref.split(':').map(Number);
        const b=button(ref,async()=>{
          await window.loadQuranIndex();
          if(!list.isConnected||!list.open)return;
          window.openQuranSurah(s,a);
        });
        b.dir='ltr';
        const snippet=document.createElement('span');snippet.dir='auto';
        snippet.textContent=(localStorage.getItem(noteKey+ref)||'').slice(0,100);
        b.append(snippet);list.append(b);
      }
    };
    section.append(list);
  }
  let guide,activeVerse,observedList,menuMount;
  function setGuide(){
    guide?.disconnect();
    activeVerse?.classList.remove('pwa-reading-here');
    activeVerse=null;
    if(!observedList||!pref('guide'))return;
    const visible=new Set();
    const line=Math.round(innerHeight*.38);
    guide=new IntersectionObserver(entries=>{
      for(const e of entries)e.isIntersecting?visible.add(e.target):visible.delete(e.target);
      const next=[...visible].find(el=>el.getBoundingClientRect().bottom>=line);
      if(next===activeVerse)return;
      activeVerse?.classList.remove('pwa-reading-here');
      activeVerse=next;next?.classList.add('pwa-reading-here');
    },{rootMargin:'-'+line+'px 0px -'+Math.max(0,innerHeight-line-24)+'px 0px'});
    observedList.querySelectorAll('.quran-ayah').forEach(el=>guide.observe(el));
  }
  function decorateMenu(){
    const sheet=$('#qrcAyahMenuBackdrop .qrc-sheet'),ref=$('#qrcAyahMenuTitle')?.textContent.trim();
    if(!sheet||sheet.querySelector('.pwa-study')||!/^\d{1,3}:\d{1,3}$/.test(ref)||!valid(...ref.split(':')))return;
    const t=lex(),key=noteKey+ref;
    const box=document.createElement('div'),editor=document.createElement('details'),head=document.createElement('summary');
    const area=document.createElement('textarea'),status=document.createElement('output');
    box.className='pwa-study';area.dir='auto';area.maxLength=2000;area.rows=4;
    area.placeholder=t[1];area.setAttribute('aria-label',t[0]+' · '+ref);
    try{area.value=localStorage.getItem(key)||''}catch{status.textContent=t[4]}
    const label=()=>{head.textContent=t[0]+' · '+ref+(area.value?' ✓':'')};
    label();
    const submit=button(t[2],()=>{
      if(!area.value.trim())return;
      try{localStorage.setItem(key,area.value);saved()}catch{status.textContent=t[4]}
    });
    const del=button(t[9],()=>{
      if(!confirm(t[9]+' · '+ref+'?'))return;
      try{localStorage.removeItem(key);area.value='';saved()}catch{status.textContent=t[4]}
    });
    function saved(){
      status.textContent=t[3];label();del.hidden=!area.value;
      $('.pwa-notes')?.remove();
    }
    del.hidden=!area.value;
    area.oninput=()=>{status.textContent='';submit.disabled=!area.value.trim()};
    const hint=document.createElement('small');hint.textContent=t[1];
    editor.append(head,hint,area,submit,del,status);
    editor.ontoggle=()=>{if(editor.open)area.focus()};
    const toggle=button(t[5],()=>{
      try{localStorage.setItem('dar.pwa.guide',pref('guide')?'0':'1')}catch{ return }
      toggle.setAttribute('aria-pressed',String(pref('guide')));setGuide();
    });
    toggle.setAttribute('aria-pressed',String(pref('guide')));
    box.append(toggle,editor);sheet.querySelector('.qrc-ayah-menu-head').after(box);
  }
  const menuObserver=new MutationObserver(decorateMenu);
  function bindStudy(){
    const mount=reader()?$('#qrcAyahMenuMount'):null;
    if(mount!==menuMount){
      menuObserver.disconnect();menuMount=mount;
      if(mount){menuObserver.observe(mount,{childList:true});decorateMenu()}
    }
    const list=reader()?$('.qrc-ayah-list'):null;
    if(list!==observedList){observedList=list;setGuide()}
  }
  window.addEventListener('resize',()=>{if(observedList)setGuide()},{passive:true});
  function refresh(){
    pending=false;
    const field=$('#dhpSearch');
    if(field){
      if(!field.dataset.pwaReady){
        field.dataset.pwaReady='1';
        field.addEventListener('focus',()=>{prepareSearch();window.DarTestSmartSearchV48?.load?.()},{once:true});
        field.addEventListener('input',()=>{
          prepareSearch();
          const list=$('#dhpResults');
          if(list){list.hidden=true;list.replaceChildren()}
        },true);
      }
    }
    const current=route();
    bindStudy();
    if(current==='home'||current==='start'){resumeSection();noteList()}
    if(current==='settings')settings();
    if(excluded()&&pinned){pinned=false;audio()?.pause()}
    refreshPlayer();
    const view=current==='home'?$('#darHomeHtmlParityV1'):$('#appView');
    if(lastRoute!==current&&view&&!reduce.matches&&view.animate){
      view.animate([{opacity:.76,translate:'0 5px'},{opacity:1,translate:'none'}],{duration:195,easing:'ease-out'});
    }
    lastRoute=current;
  }
  function queue(){
    $('#darHomeHtmlParityV1 .dhp-search-box:not([data-keep-tags="true"])')?.setAttribute('data-keep-tags','true');
    if(!pending){pending=true;requestAnimationFrame(refresh)}
  }
  document.addEventListener('play',e=>{
    if(e.target===audio())pinned=pref('listen')&&!excluded();
    else if(pinned&&e.target instanceof HTMLMediaElement){pinned=false;audio()?.pause()}
    queue();
  },true);
  for(const name of ['pause','ended','loadedmetadata','emptied'])document.addEventListener(name,e=>{
    if(e.target===audio()){if(name==='emptied'&&!audio()?.getAttribute('src'))pinned=false;queue()}
  },true);
  document.addEventListener('click',e=>{
    if(!e.target.closest?.('[data-bottom-nav],[data-dhp-route],.pwa-resume button'))return;
    if(pref('touch')&&e.isTrusted)navigator.vibrate?.(8);
  },true);
  for(const event of ['pageshow','hashchange','popstate','resize'])window.addEventListener(event,queue,{passive:true});
  const watch=new MutationObserver(queue);
  watch.observe(document.body,{childList:true});
  if($('#appView'))watch.observe($('#appView'),{childList:true});
  watch.observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  queue();
})();