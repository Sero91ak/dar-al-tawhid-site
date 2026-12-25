/* DĀR AL TAWḤĪD KIDS Academy V11: sequential school-mode progression.
 * Each learner has ONE unfinished lesson. Future subjects show titles only.
 * Same-device progress is profile+age scoped. No claim of cloud syncing.
 * Workdays Mon/Tue/Thu/Fri unlock one NEW lesson after previous completion;
 * Wed/Sat are review, Sun is voluntary; no shortcut via direct deep links.
 */
(function(root){
 "use strict";
 function currentHostname(){
  try{
   const loc=typeof location!=="undefined"?location:null;
   return String(loc&&loc.hostname||"").toLowerCase();
  }catch(_){return "";}
 }
 const LIVE_REVIEW_UNLOCK_BLOCKED_HOSTS=Object.freeze(["dar-al-tawhid.de","www.dar-al-tawhid.de"]);
 const REVIEW_UNLOCK_HOSTS=Object.freeze([
  "dar-al-tawhid-kids-creator.sero91ak.workers.dev",
  "dar-al-tawhid-test.sero91ak.workers.dev"
 ]);
 function isLiveUnlockBlockedHost(host){
  return LIVE_REVIEW_UNLOCK_BLOCKED_HOSTS.includes(String(host||"").toLowerCase());
 }
 function isReviewUnlockAll(){
  const host=currentHostname();
  if(!host||isLiveUnlockBlockedHost(host))return false;
  if(REVIEW_UNLOCK_HOSTS.includes(host))return true;
  try{
   const w=typeof window!=="undefined"?window:typeof globalThis!=="undefined"?globalThis:null;
   if(w&&w.DAR_KIDS_TEST_CONTAINER===true)return true;
   if(typeof document!=="undefined"&&document.documentElement
     &&document.documentElement.getAttribute("data-kids-container")==="creator-test")return true;
  }catch(_){}
  return false;
 }

 const WEEK=Object.freeze({
  0:{mode:"free",label:"Freies Lernen oder Pause"},
  1:{mode:"new",label:"Neues Thema"},
  2:{mode:"new",label:"Neues Thema"},
  3:{mode:"review",label:"Wiederholung"},
  4:{mode:"new",label:"Neues Thema"},
  5:{mode:"new",label:"Neues Thema"},
  6:{mode:"review",label:"Wiederholung"}
 });
 function dayKey(date){
  const d=date instanceof Date?date:new Date(date);
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
 }
 const AGES=Object.freeze(["4-5","6-8","9-10"]);
 function validStamp(value){
  const n=Number(value);
  return Number.isFinite(n)&&n>0?n:null;
 }
 function completionStamp(record){
  return validStamp(record?.firstCompletedAt)||validStamp(record?.completedAt)||null;
 }
 function mergeAgeRecords(current,others){
  if(current)return current;
  const list=(Array.isArray(others)?others:[]).filter(item=>item&&typeof item==="object");
  if(!list.length)return null;
  let first=null,latest=null,base=list[0];
  for(const item of list){
   const start=validStamp(item.firstCompletedAt)||validStamp(item.completedAt);
   const done=validStamp(item.completedAt)||validStamp(item.firstCompletedAt);
   if(start&&(first===null||start<first))first=start;
   if(done&&(latest===null||done>latest)){latest=done;base=item}
  }
  const merged={...base};
  if(first)merged.firstCompletedAt=first;
  if(latest)merged.completedAt=latest;
  return merged;
 }
 function sequence(topics){
  const groups=["akhlaq","adab","fiqh","aqidah"],ordered=[],seen=new Set();
  // Stable historical course positions are a child-progress contract:
  // inserting newly released subject topics into the old round-robin would
  // shift completed lesson numbers and make the next unlock unpredictable.
  // Each new *verified* pack is explicitly appended after all prior lessons.
  const extension=[
   ...(Array.isArray(root.DARKidsAcademyCurriculumV22?.ids)?root.DARKidsAcademyCurriculumV22.ids:[]),
   ...(Array.isArray(root.DARKidsAcademyCurriculumV25?.ids)?root.DARKidsAcademyCurriculumV25.ids:[]),
   ...(Array.isArray(root.DARKidsAcademyCurriculumV26?.ids)?root.DARKidsAcademyCurriculumV26.ids:[]),
   ...(Array.isArray(root.DARKidsAcademyCurriculumV27?.ids)?root.DARKidsAcademyCurriculumV27.ids:[]),
   ...(Array.isArray(root.DARKidsAcademyCurriculumV28?.ids)?root.DARKidsAcademyCurriculumV28.ids:[]),
   ...(Array.isArray(root.DARKidsAcademyCurriculumV29?.ids)?root.DARKidsAcademyCurriculumV29.ids:[])
  ];
  const extra=new Set(extension);
  const lists=groups.map(g=>(topics[g]||[]).filter(id=>!extra.has(id)));
  for(let i=0;i<Math.max(...lists.map(a=>a.length));i++){
   for(const group of lists){
    const id=group[i];
    if(id&&!seen.has(id)){seen.add(id);ordered.push(id)}
   }
  }
  for(const id of extension){
   if(!seen.has(id)&&groups.some(g=>(topics[g]||[]).includes(id))){
    seen.add(id);ordered.push(id);
   }
  }
  return ordered;
 }
 const PACE_PREFIX="kids.academy.pace.v1.";
 function paceKey(profileId){return PACE_PREFIX+String(profileId||"guest")}
 function readPace(profileId){
  try{
   const stored=typeof localStorage!=="undefined"?localStorage.getItem(paceKey(profileId)):null;
   return stored==="strict"?"strict":"voluntary";
  }catch(_){return "voluntary"}
 }
 function writePace(profileId,pace){
  const value=pace==="strict"?"strict":"voluntary";
  try{if(typeof localStorage!=="undefined")localStorage.setItem(paceKey(profileId),value)}catch(_){}
  return value;
 }
 function evaluate({topics,records={},drafts={},now=new Date(),forceFirst=true,voluntaryContinue=true}){
  const ids=sequence(topics);
  const date=now instanceof Date?now:new Date(now);
  const today=dayKey(date), weekday=date.getDay(),mode=WEEK[weekday].mode;
  const complete=ids.filter(x=>!!records[x]);
  const fresh=ids.find(x=>!records[x])||null;
  const firstIndex=fresh?ids.indexOf(fresh):-1;
  const prerequisite=firstIndex>0?ids[firstIndex-1]:null;
  const prerequisiteRecord=prerequisite?records[prerequisite]:null;
  const previousAt=completionStamp(prerequisiteRecord);
  const previousDay=previousAt?dayKey(new Date(previousAt)):null;
  const hasPrior=firstIndex===0||!!prerequisiteRecord;
  // Missing or broken timestamps must not keep the next lesson locked forever.
  const newDay=firstIndex===0||(hasPrior&&(previousDay===null||today>previousDay));
  // A child's first class can start immediately on any weekday.
  const unlockAll=isReviewUnlockAll();
  const weeklyOpen=!!fresh&&hasPrior&&newDay&&(firstIndex===0&&forceFirst||mode==="new");
  const sequentialOpen=!!fresh&&hasPrior;
  // Default pace lets the child open only the next sequential lesson at any time.
  // Strict parent pace restores the Mo/Di/Do/Fr one-new-lesson day gate.
  const canOpenNew=unlockAll?!!fresh:(voluntaryContinue?sequentialOpen:weeklyOpen);
  // A saved draft is resumable only if it belongs to the NEXT unfinished
  // lesson in the canonical sequence. An older draft of a later lesson must
  // never bypass unfinished prerequisites or unlock several classes.
  const resumeDraft=fresh?drafts[fresh]:null;
  const validDraft=!!resumeDraft&&Number.isFinite(Number(resumeDraft.savedAt))
   &&Number(resumeDraft.savedAt)>0&&Number(resumeDraft.savedAt)<=date.getTime()
   &&(Number(resumeDraft.step)>0||Number(resumeDraft.qIndex)>0)
   &&hasPrior&&(firstIndex===0||!previousAt||Number(resumeDraft.savedAt)>=previousAt);
  const resumeId=validDraft?fresh:null;
  const nextId=resumeId||fresh;
  const accessibleNew=resumeId||canOpenNew?nextId:null;
  const due=complete.filter(x=>Number(records[x].nextDue)>0&&Number(records[x].nextDue)<=date.getTime())
   .sort((a,b)=>Number(records[a].nextDue)-Number(records[b].nextDue));
  const reviewId=due[0]||complete.slice().sort((a,b)=>Number(records[a]?.completedAt||0)-Number(records[b]?.completedAt||0))[0]||null;
  const weeklyActive=unlockAll?accessibleNew:(resumeId||weeklyOpen?nextId:null);
  const voluntaryNext=(!unlockAll&&voluntaryContinue&&accessibleNew&&!weeklyActive&&firstIndex>0)?accessibleNew:null;
  const recommendation=weeklyActive||reviewId||accessibleNew||null;
  const kind=weeklyActive?"new":due.length?"due":reviewId?"review":accessibleNew?"new":fresh?"locked":"none";
  function access(lessonId){
   if(!ids.includes(lessonId))return "unknown";
   if(records[lessonId])return "review";
   if(unlockAll){
    const draft=drafts[lessonId];
    const valid=!!draft&&Number.isFinite(Number(draft.savedAt))&&Number(draft.savedAt)>0
     &&Number(draft.savedAt)<=date.getTime()&&(Number(draft.step)>0||Number(draft.qIndex)>0);
    return valid?"resume":"new";
   }
   if(lessonId===accessibleNew)return resumeId===lessonId?"resume":"new";
   return "locked";
  }
  return {ids,today,mode,weekday,completed:complete.length,total:ids.length,upcoming:fresh,
   active:accessibleNew,resumeId,canOpenNew,recommendation,kind,dueCount:due.length,
   unlockAll,weeklyOpen,weeklyActive,voluntaryNext,pace:voluntaryContinue?"voluntary":"strict",
   nextUnlockHint:unlockAll?"Hörprüfung: alle Lektionen in der Test-App freigeschaltet":
    voluntaryContinue?"Freiwillig weiterlernen ist aktiv. Das nächste Thema öffnet sich Schritt für Schritt.":
    mode==="new"&&!newDay?"Nach Abschluss frühestens am nächsten neuen Unterrichtstag":
    mode!=="new"&&firstIndex>0?"Am nächsten neuen Unterrichtstag (Mo, Di, Do oder Fr)":"Nach Abschluss der vorherigen Lektion",
   access};
 }
 root.DARKidsAcademySchool=Object.freeze({version:"v11-20261010",WEEK,AGES,dayKey,sequence,evaluate,completionStamp,mergeAgeRecords,paceKey,readPace,writePace,isReviewUnlockAll,isLiveUnlockBlockedHost,REVIEW_UNLOCK_HOSTS,LIVE_REVIEW_UNLOCK_BLOCKED_HOSTS});
})(typeof window!=="undefined"?window:globalThis);
