(function(){
  "use strict";

  var manifest={entries:{}}
  var spokenIndex={};
  var entryPriority={};
  var loaded=false;
  var pending=null;
  var playbackEpoch=0;
  var player=new Audio();
  var playerAttached=false;
  var preloadCache=new Map();
  var preloadOrder=[];
  var MAX_PRELOAD=18;
  player.preload="auto";
  player.setAttribute("playsinline","");
  player.setAttribute("webkit-playsinline","");
  player.setAttribute("disableremoteplayback","");
  player.volume=1;
  player.muted=false;

  function ensurePlayerAttached(){
    if(playerAttached&&player.isConnected)return;
    var attach=function(){
      if(!document.body)return;
      if(!player.isConnected){
        player.style.display="none";
        player.setAttribute("aria-hidden","true");
        document.body.appendChild(player);
      }
      playerAttached=true;
    };
    if(document.body)attach();
    else document.addEventListener("DOMContentLoaded",attach,{once:true});
  }
  ensurePlayerAttached();

  function normalize(text){
    return String(text||"").normalize("NFC").replace(/\s+/g," ").trim();
  }
  function stopNativeSpeech(){
    try{if(window.speechSynthesis)window.speechSynthesis.cancel()}catch(e){}
  }
  function preload(text){
    var entry=entryFor(text);
    var url=String(entry&&entry.url||"");
    if(!url)return false;
    if(preloadCache.has(url))return true;
    try{
      var audio=new Audio();
      audio.preload="auto";
      audio.setAttribute("playsinline","");
      audio.src=url;
      audio.load();
      preloadCache.set(url,audio);
      preloadOrder.push(url);
      while(preloadOrder.length>MAX_PRELOAD){
        var old=preloadOrder.shift();
        var node=preloadCache.get(old);
        preloadCache.delete(old);
        try{if(node){node.pause();node.removeAttribute("src");node.load()}}catch(e){}
      }
      return true;
    }catch(e){return false}
  }
  function entryFor(text){
    var key=normalize(text);
    var entries=manifest.entries||{};
    // Older Quiz UI versions append a second period to completed answer
    // sentences ("Antwort 1: ... machen..", "... wissen?."). Prefer the
    // already-generated, correctly punctuated German Flash clip when it exists.
    // Never alter original source text or synthesize an audio file on playback.
    if(key.indexOf("Antwort 1:")!==-1&&/[.!?؟]\./.test(key)){
      var clean=key.replace(/([.!?؟])\.+(?=\s|$)/g,"$1");
      if(clean!==key&&entries[clean])return entries[clean];
    }
    if(entries[key])return entries[key];
    var stripped=key.replace(/^Antwort\s+\d+\s*:\s*/,"");
    if(stripped&&stripped!==key&&entries[stripped])return entries[stripped];
    if(spokenIndex[key])return spokenIndex[key];
    if(stripped&&stripped!==key&&spokenIndex[stripped])return spokenIndex[stripped];
    return null;
  }
  function emitMissing(text,source){
    try{
      window.dispatchEvent(new CustomEvent("dar-kids-owner-voice-missing",{detail:{
        text:normalize(text),source:String(source||"kids"),at:Date.now()
      }}));
    }catch(e){}
  }
  function stop(){
    playbackEpoch++;
    pending=null;
    stopNativeSpeech();
    try{player.onended=null;player.onerror=null;player.pause();player.onloadedmetadata=null;player.removeAttribute("src");player.load()}catch(e){}
  }
  function playNow(text,options){
    options=options||{};
    var key=normalize(text);
    var entry=entryFor(key);
    if(!entry||!entry.url){
      emitMissing(key,options.source);
      if(typeof options.onerror==="function")options.onerror(new Error("owner-voice-missing"));
      return false;
    }
    stopNativeSpeech();
    ensurePlayerAttached();
    try{player.pause()}catch(e){}
    player.muted=false;
    player.volume=1;
    var token=++playbackEpoch;
    player.onended=function(){if(token===playbackEpoch&&typeof options.onended==="function")options.onended()};
    player.onerror=function(){
      if(token!==playbackEpoch)return;
      emitMissing(key,options.source||"asset-error");
      if(typeof options.onerror==="function")options.onerror(new Error("owner-voice-playback"));
    };
    // Scribe-aligned, already-paid answer originals include a spoken "Antwort N"
    // prefix. Seek past ONLY that prefix so the shuffled child choices speak
    // their actual answer, without a false visual-order number or new TTS.
    var introCut=Number(entry.playbackStartSeconds||0);
    if(!Number.isFinite(introCut)||introCut<0||introCut>3)introCut=0;
    player.onloadedmetadata=introCut>0?function(){
      var maxDur=Number(player.duration);
      if(Number.isFinite(maxDur)&&maxDur>0&&introCut>=maxDur-.12){
        emitMissing(key,"source-timing-invalid");
        if(typeof options.onerror==="function")options.onerror(new Error("owner-voice-invalid-answer-cut"));
        return;
      }
      try{player.currentTime=introCut;}catch(e){
        emitMissing(key,"source-timing-seek");
        if(typeof options.onerror==="function")options.onerror(e);
      }
    }:null;
    player.src=String(entry.url);
    player.currentTime=0;
    try{player.load()}catch(e){}
    var rate=Number(options.rate||1);
    if(!Number.isFinite(rate))rate=1;
    player.playbackRate=Math.max(.68,Math.min(1.12,rate));
    var p;
    try{p=player.play()}catch(e){
      if(typeof options.onerror==="function")options.onerror(e);
      return false;
    }
    if(p&&typeof p.catch==="function")p.catch(function(err){
      if(token!==playbackEpoch)return;
      if(typeof options.onerror==="function")options.onerror(err);
    });
    return true;
  }
  function flushPendingIfReady(){
    if(!pending)return;
    var queued=pending;
    if(!entryFor(queued.text))return;
    pending=null;
    playNow(queued.text,queued.options);
  }
  function play(text,options){
    var key=normalize(text);
    if(!key)return false;

    // Spezialisierte Quiz-/Duʿāʾ-Manifeste dürfen sofort spielen, sobald
    // ihr kleiner JSON-Pack geladen ist. Nicht mehr auf das große allgemeine
    // Owner-Voice-Manifest warten.
    if(entryFor(key))return playNow(key,options);

    if(!loaded){
      pending={text:key,options:options||{}};
      stopNativeSpeech();
      return true;
    }
    emitMissing(key,(options||{}).source);
    if(options&&typeof options.onerror==="function")options.onerror(new Error("owner-voice-missing"));
    return false;
  }
  function merge(data,priority){
    if(!data||!data.entries)return;
    Object.keys(data.entries).forEach(function(k){
      var key=normalize(k);
      if(!key)return;
      var current=Number(entryPriority[key]||0);
      if(current>Number(priority||0))return;
      manifest.entries[key]=data.entries[k];
      entryPriority[key]=Number(priority||0);
      var spoken=normalize((data.entries[k]&&data.entries[k].spokenText)||"");
      if(spoken&&!manifest.entries[spoken]) spokenIndex[spoken]=data.entries[k];
    });
    flushPendingIfReady();
  }
  function loadManifest(url,priority,validator){
    return fetch(url,{cache:"no-store"})
      .then(function(r){return r.ok?r.json():null})
      .then(function(data){
        if(data&&typeof validator==="function"&&!validator(data))return null;
        merge(data,priority);
        return data;
      })
      .catch(function(){return null});
  }
  function isSerhatV4DuaArabic(data){
    return !!(data&&
      data.modelId==="eleven_v4"&&
      data.voiceProfileId==="serhat-owner-voice-2026"&&
      /Serhat Abu Malik/i.test(String(data.speaker||"")));
  }
  function isMasterEntry(entry){
    return !!(entry&&entry.url&&entry.voiceProfileId==="serhat-owner-voice-2026"&&entry.sourceVoice==="authorized-owner-voice"&&
      (entry.sourceSpeaker==="Serhat Abu Malik"||entry.sourceType==="local-owner-generated"));
  }
  function finishLoad(){
    loaded=true;
    try{
      window.dispatchEvent(new CustomEvent("dar-kids-owner-voice-ready",{detail:{count:Object.keys(manifest.entries||{}).length}}));
    }catch(e){}
    if(pending){
      var queued=pending;
      pending=null;
      if(!playNow(queued.text,queued.options))emitMissing(queued.text,(queued.options||{}).source);
    }
  }

  // Priorität ist absichtlich unabhängig von Netzwerk-Reihenfolge:
  // allgemeiner Pack < Quiz < Duʿāʾ. So überschreibt nie wieder ein alter
  // generischer Clip einen frisch gerenderten Bereichs-Clip.
  // Akademie-Minipack wird vor den großen Archiven unabhängig freigegeben.
  var academyPublic=loadManifest("/kids/data/academy-audio.json?v=20261210-t72-audio",5,function(data){
    return !!(data&&data.id==="KIDS_ACADEMY_SERHAT_MASTER_V1"&&
      data.voiceProfileId==="serhat-owner-voice-2026"&&
      data.speaker==="Serhat Abu Malik"&&
      data.entries&&Object.keys(data.entries).every(function(k){return isMasterEntry(data.entries[k])}));
  });
  // Explicit, temporary adult listening preview: NOT a public Academy audio release.
  // Exact Serhat V4 kids_story audio can be tried only with ?voicePilot=1.
  var pilotMode=false;
  try{
    var previewParams=new URLSearchParams(location.search);
    // V19: unapproved staging may ONLY load inside the explicit isolated owner
    // sandbox. A voicePilot=1 URL attached to a real child profile is insufficient.
    pilotMode=location.pathname.indexOf("/kids/akademie/")!==-1&&
      previewParams.get("voicePilot")==="1"&&
      previewParams.get("creatorSandbox")==="1"&&
      previewParams.get("previewProfil")==="maedchen"&&
      previewParams.get("previewAlter")==="4-5"&&
      document.body.dataset.academyChildMode==="demo"&&
      document.body.dataset.profile==="girl"&&
      document.body.dataset.kidsAge==="4-5";
  }catch(e){}
  var pilotReady=pilotMode?loadManifest(
    "/kids/data/academy-audio-staging-v9.json?v=pilot-v12-20261010",6,function(data){
      return !!(data&&data.stagingOnly===true&&data.pilotFirstLesson===true&&
        data.modelId==="eleven_v4"&&data.voiceSettingsProfile==="kids_story"&&
        data.voiceProfileId==="serhat-owner-voice-2026"&&
        data.entries&&Object.keys(data.entries).length<=4&&
        Object.keys(data.entries).every(function(key){
          var entry=data.entries[key];
          return isMasterEntry(entry)&&entry.voiceId==="DkU7j9uO4ZEtLD2iRZSH"&&
            entry.modelId==="eleven_v4"&&entry.voiceSettingsProfile==="kids_story"&&
            entry.approvedForPlayback===false&&entry.qaStatus==="technical-passed-awaiting-human-review";
        }));
    }):Promise.resolve(null);
  var academyReady=Promise.allSettled([academyPublic,pilotReady]);
  var loadCompletion=Promise.allSettled([
    academyReady,
    loadManifest("/kids/data/owner-voice-audio.json?v=2",1),
    loadManifest("/kids/data/dua-audio.json?v=8",3),
    loadManifest("/kids/data/dua-arabic-audio.json?v=8",4,isSerhatV4DuaArabic)
  ]).then(finishLoad).catch(finishLoad);

  window.DARKidsOwnerVoice={
    play:play,
    stop:stop,
    preload:preload,
    has:function(text){return !!entryFor(text)},
    hasMaster:function(text){return isMasterEntry(entryFor(text))},
    masterEntry:function(text){var e=entryFor(text);return isMasterEntry(e)?e:null},
    whenReady:function(){return loadCompletion},
    whenAcademyReady:function(){return academyReady},
    isLoaded:function(){return loaded},
    isReady:function(){return loaded&&Object.keys(manifest.entries||{}).length>0},
    count:function(){return Object.keys(manifest.entries||{}).length},
    entry:function(text){return entryFor(text)}
  };

  window.quizSpeak=function(text,options){
    options=options||{};
    // KIDS QUIZ V4-ONLY (27.10.2026): never play legacy Flash, mixed,
    // generic Owner-Voice or browser TTS in the children Quiz.
    var modal=document.getElementById("quizModal");
    var inQuiz=!!(modal&&modal.classList.contains("open"));
    var v4=window.DARKidsQuizV4Approved;
    if(options.quizId&&options.quizPart){
      var pool=Array.isArray(window.kidsQuizPool)?window.kidsQuizPool:
        window.DARKidsQuizPack450&&window.DARKidsQuizPack450.items;
      var q=options.quizQuestion&&options.quizQuestion.id===options.quizId?options.quizQuestion:null;
      if(!q&&Array.isArray(pool))q=pool.find(function(item){return item&&item.id===options.quizId});
      if(q&&v4&&typeof v4.has==="function"&&v4.has(q,options.quizPart)){
        return v4.play(q,options.quizPart,{onended:options.onended,onerror:options.onerror});
      }
      if(v4&&typeof v4.stop==="function")v4.stop();
      if(typeof options.onerror==="function")options.onerror(new Error("kids-quiz-v4-awaits-audio-approval"));
      return false;
    }
    // E.g. a generic completion sound while Quiz is open must not revive
    // the old quiz-audio catalog behind the explicit question/part router.
    if(inQuiz){
      if(v4&&typeof v4.stop==="function")v4.stop();
      if(typeof options.onerror==="function")options.onerror(new Error("kids-quiz-v4-only"));
      return false;
    }
    return play(text,{source:String(options.source||"kids-ui"),onended:options.onended,onerror:options.onerror});
  };
  window.stopKidsOwnerVoice=stop;
})();
