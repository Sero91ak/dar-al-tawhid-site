/* Central, answer-safe artwork selection for the Kids quiz. Questions and
   answer data remain the sole authority for quiz behavior and content. */
(function(){
  "use strict";
  var root="/kids/assets/quiz-artwork/originals/";
  var files={
    greeting:"quiz_adab_begruessung_jungen.webp", helping:"quiz_akhlaq_ihsan_hilfsbereitschaft.webp",
    sharing:"quiz_akhlaq_teilen.webp", water:"quiz_akhlaq_wasser_teilen.webp",
    fruit:"quiz_dankbarkeit_fruechte.webp", oasis:"quiz_dankbarkeit_oase.webp",
    provision:"quiz_dankbarkeit_sawm_vorrat.webp", creationOasis:"quiz_dankbarkeit_schoepfung_oase.webp",
    dua:"quiz_dua_abend.webp", dhikr:"quiz_dua_dhikr_sonnenuntergang.webp", hero:"quiz_hero_allgemein_nacht.webp",
    elders:"quiz_ihsan_aelteren_helfen.webp", ikhlas:"quiz_ikhlas_heimliche_hilfe.webp",
    iman:"quiz_iman_tawhid_sternenhimmel.webp", quran:"quiz_quran_wissen_lesestunde.webp",
    guidance:"quiz_rechtleitung_tawakkul_morgenpfad.webp", sabr:"quiz_sabr_olivenbaum.webp",
    charity:"quiz_sadaqah_zakah_oasenmarkt.webp", salah:"quiz_salah_fiqh_moscheehof.webp",
    nature:"quiz_schoepfung_natur.webp", tazkiyyah:"quiz_tazkiyyah_wissen_lesegarten.webp",
    knowledge:"quiz_wissen_dawah_gelehrtenstunde.webp", sunnah:"quiz_wissen_sunnah_lernhof.webp"
  };
  var categories={
    "Adab":["greeting","helping","water"],"Aḫlāq":["helping","sharing","elders","water"],"Dankbarkeit":["fruit","oasis","creationOasis"],
    "Daʿwah":["knowledge","greeting"],"Dhikr":["dhikr","dua"],"Duʿāʾ":["dua","dhikr"],"Dīn":["iman","hero"],
    "Fiqh":["salah","knowledge"],"Ikhlāṣ":["ikhlas","helping"],"Islam":["iman","hero"],"Iḥsān":["helping","elders","water"],
    "Qurʾān":["quran","knowledge"],"Rechtleitung":["guidance","hero"],"Schöpfung":["nature","creationOasis","oasis"],
    "Sunnah":["sunnah","knowledge"],"Taqwā":["iman","guidance"],"Tawakkul":["guidance","oasis"],"Tawbah":["dua","guidance"],
    "Tawḥīd":["iman","nature"],"Tazkiyyah":["tazkiyyah","sabr"],"Wissen":["knowledge","quran"],"Zakāh":["charity","sharing"],
    "Ākhirah":["iman","guidance"],"Īmān":["iman","nature"],"Ḥaǧǧ":["hero"],"Ṣabr":["sabr","guidance"],
    "Ṣadaqah":["charity","sharing","helping"],"Ṣalāh":["salah","iman"],"Ṣawm":["provision","dua"]
  };
  var topics=[
    [/regen|wasser|quelle|fluss|meer|biene|honig|pflanz|tote erde|trinkwasser/i,["nature","creationOasis"]],
    [/regen|pflanz|schöpf|wasser|quelle|fluss|meer|biene|honig|garten|tag und nacht|sterne|sonne|mond/i,["nature","creationOasis","oasis"]],
    [/frucht|obst|nahrung|essen|gabe|versorg|trinkwasser/i,["fruit","provision","oasis"]],
    [/begrüß|salām|gute worte|freundlich|erlaubnis|eintreten|eltern|anvertrau/i,["greeting","helping"]],
    [/teilen|spende|zakāh|ṣadaqah|geben|bedürftig|armut/i,["sharing","charity"]],
    [/geduld|ṣabr|unglück|belastung|ayyūb|standhaft/i,["sabr","guidance"]],
    [/duʿāʾ|bittgebet|dhikr|gedenken|lobpreis|yūnus|mūsās du/i,["dua","dhikr"]],
    [/qurʾān|sūra|āya|rezitation|laylat al-qadr/i,["quran","knowledge"]],
    [/ṣalāh|gebet|qiblah|wuḍūʾ|waschung|moschee/i,["salah","iman"]],
    [/sunnah|gesandten folgen|prophet muḥammad/i,["sunnah","knowledge"]],
    [/wissen|lernen|fragen|gelehrt|unwissen|weisheit/i,["knowledge","quran"]],
    [/aufrichtig|ikhlāṣ|lob|schau|riya|heimlich/i,["ikhlas","helping"]],
    [/helfen|unterstütz|versöhn|verzeih|barmherzig|mitgefühl|ihsān/i,["helping","elders","sharing"]],
    [/tawḥīd|einer|erschaffung|anbet|schöpfer|īmān|engel|jüngsten tag/i,["iman","nature"]],
    [/ḫaǧǧ|ḥaǧǧ|pilger/i,["hero"]]
  ];
  function hash(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
  function unique(a){return a.filter(function(x,i){return x&&a.indexOf(x)===i})}
  function resolve(q){
    q=q||{};
    var text=[q.topic,q.question,q.explanation].join(" ").normalize("NFC");
    var found=[];
    topics.some(function(rule){if(rule[0].test(text)){found=rule[1];return true}return false});
    var choices=unique(found.concat(categories[String(q.category||"")]||[]));
    if(!choices.length)choices=["hero"];
    var ix=hash(String(q.id||q.number||q.category||"quiz"))%choices.length;
    return {url:root+files[choices[ix]],position:"50% 50%",family:choices[ix],candidates:choices.map(function(k){return root+files[k]})};
  }
  // Do not create another Image for every repeated topic/dashboard render.
  // A failed preload remains retryable; no decoded image objects are retained.
  var preloaded=new Set();
  function preload(urls){
    unique(urls||[]).slice(0,4).forEach(function(url){
      if(preloaded.has(url))return;
      preloaded.add(url);
      var i=new Image();i.decoding="async";
      i.onerror=function(){preloaded.delete(url)};
      i.src=url;
    });
  }
  window.KidsQuizArtwork={version:1,files:files,categories:categories,resolve:resolve,preload:preload};
})();
