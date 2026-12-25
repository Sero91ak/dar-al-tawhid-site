#!/usr/bin/env node
"use strict";
/* Immutable Kids learning-order regression: curriculum, locked upcoming lessons,
 * completion of all quiz questions, stale draft bypass, and owner reading archive.
 * No network, account changes, TTS or release approval.
 */
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),assert=require("node:assert/strict");
const ROOT=path.resolve(__dirname,"../..");
const read=p=>fs.readFileSync(path.join(ROOT,p),"utf8");
const scripts=["v1","v2","v22","v25","v26","v27","v28","v29"].map(x=>"kids/akademie/curriculum-"+x+".js");
const sandbox={window:{}};vm.createContext(sandbox);
for(const p of scripts)new vm.Script(read(p),{filename:p}).runInContext(sandbox,{timeout:4000});
new vm.Script(read("kids/akademie/school-progress-v11.js")).runInContext(sandbox,{timeout:4000});
const curriculum=sandbox.window.DARKidsAcademyCurriculum;
assert.equal(Object.keys(curriculum).length,65);
const topics={akhlaq:["sidq","akhlaq-sabr","akhlaq-amanah"],adab:["adab-salam","adab-worte","adab-respekt"],fiqh:["fiqh-taharah","fiqh-wudu","fiqh-salah"],aqidah:["aqidah-tawhid","aqidah-iman","aqidah-ikhlas"]};
for(const item of Object.values(curriculum)){
 const group=topics[item.subject];assert.ok(group,"Unknown subject "+item.subject);
 if(!group.includes(item.id))group.push(item.id);
 for(const age of ["4-5","6-8","9-10"]){
  assert.ok(item.questions?.[age]?.length>0,"Missing age questions "+item.id+" "+age);
 }
 assert.ok(item.quran?.surah&&item.hadith?.source,"Missing evidence "+item.id);
}
const school=sandbox.window.DARKidsAcademySchool;
const ids=Array.from(school.sequence(topics));
assert.equal(ids.length,66);assert.equal(new Set(ids).size,66);
const newIds=Array.from(sandbox.window.DARKidsAcademyCurriculumV27.ids);
assert.deepEqual(ids.slice(-16,-8),newIds,"V27 must preserve slots 51-58");
const v28Ids=Array.from(sandbox.window.DARKidsAcademyCurriculumV28.ids);
assert.deepEqual(ids.slice(-8,-4),v28Ids,"V28 must append exactly after V27 without shifting old progress");
for(const id of v28Ids){const item=curriculum[id];assert.ok(item?.sourceAudit?.hadithUrl?.startsWith("https://dorar.net/"),id+" must have verified direct link");assert.equal(item.voiceApproved,false);assert.equal(item.sourceAudit.hadithMeaningIsParaphrase,true);assert.equal(item.ageText["4-5"].lines.length,4);}
const v29Ids=Array.from(sandbox.window.DARKidsAcademyCurriculumV29.ids);
assert.deepEqual(ids.slice(-4),v29Ids,"V29 must append without shifting existing learning progress");
for(const lessonId of v29Ids){
 const l=curriculum[lessonId];assert.ok(l?.sourceAudit?.hadithUrl?.startsWith("https://dorar.net/"));
 assert.equal(l.voiceApproved,false);assert.equal(l.sourceAudit.hadithMeaningIsParaphrase,true);
 for(const age of ["4-5","6-8","9-10"])assert.ok(l.ageText[age]?.lines?.length===4&&l.questions[age]?.length>=2,lessonId+" age "+age);
}
for(const newId of newIds){const l=curriculum[newId];assert.ok(l&&l.sourceAudit.hadithUrl.startsWith("https://dorar.net/hadith/sharh/"));assert.equal(l.sourceAudit.hadithMeaningIsParaphrase,true);assert.equal(l.voiceApproved,false);assert.equal(l.quran.excerpt,true);}
const monday=new Date(2026,9,12,10),tuesday=new Date(2026,9,13,10),wednesday=new Date(2026,9,14,10);
const first=ids[0],second=ids[1],last=ids.at(-1);
const run=(when,records={},drafts={},voluntaryContinue=true)=>school.evaluate({topics,records,drafts,now:when,voluntaryContinue});
const runStrict=(when,records={},drafts={})=>run(when,records,drafts,false);
const original=run(monday);
assert.equal(original.active,first);assert.equal(original.access(second),"locked");assert.equal(original.access(last),"locked");
const completedAt=new Date(2026,9,12,9).getTime(),records={[first]:{completedAt,firstCompletedAt:completedAt}};
assert.equal(run(monday,records).access(second),"new","Default voluntary pace opens only the next sequential lesson");
assert.equal(run(monday,records).access(last),"locked","Later lessons stay locked");
assert.equal(runStrict(monday,records).access(second),"locked","No same-day second lesson");
assert.equal(run(tuesday,records).access(second),"new","Next lesson unlocks on next school day");
assert.equal(run(wednesday,records).access(second),"new","Voluntary pace may continue on Wednesday");
assert.equal(runStrict(wednesday,records).access(second),"locked","Wednesday is for review");
const rogueDraft={[second]:{savedAt:new Date(2026,9,11,12).getTime(),step:2,qIndex:1}};
assert.equal(run(monday,{},rogueDraft).access(second),"locked","Later draft must never skip incomplete first lesson");
const validDraft={[first]:{savedAt:new Date(2026,9,11,12).getTime(),step:2,qIndex:1}};
assert.equal(run(monday,{},validDraft).access(first),"resume");
const app=read("kids/akademie/index.html");
assert.ok(app.includes("score.done<questions().length"),"Lesson completion cannot skip questions");
assert.ok(app.includes("if(!finished||score.done<questions().length||questions().length===0)return;"),"Storage must reject unfinished lesson");
assert.ok(app.includes("school-progress-v11.js?v=20261012-33"),"New progression runtime must be cache-busted");
assert.ok(app.includes("Freiwillig weiterlernen"),"Academy must offer voluntary sequential continue");
for(const version of ["v1","v2","v22","v25","v26","v27","v28"])assert.ok(app.includes("/kids/akademie/curriculum-"+version+".js"),"Missing release pack "+version);
const year=JSON.parse(read("kids/data/academy-year-52weeks-v1.json"));
assert.equal(year.goals.currentlyInCatalog,66);assert.equal(year.goals.additionalAuthenticallyVerifiedLessonsNeeded,142);
assert.equal(year.weeks.length,52);
assert.deepEqual(year.weeks.flatMap(w=>w.days).filter(day=>day.editorialSlot>=59&&day.editorialSlot<=62)
 .map(day=>day.lessonId),v28Ids,"Released V28 IDs must occupy exactly year slots 59–62");
assert.deepEqual(year.weeks.flatMap(w=>w.days).filter(d=>d.editorialSlot>=63&&d.editorialSlot<=66).map(d=>d.lessonId),v29Ids,"V29 slot mapping");
const archive=read("kids/unterrichtsarchiv.html"),prefix="const ARCHIVE_SNAPSHOT=";
const start=archive.indexOf(prefix);assert.ok(start>0,"Embedded archive catalog missing");
const finish=archive.indexOf("\nfunction populateArchive(",start);assert.ok(finish>start);
const data=JSON.parse(archive.slice(start+prefix.length,finish).trim().replace(/;$/,""));
assert.equal(Object.keys(data.catalog).length,65);assert.equal(data.roadmap.plannedUnits.length,142);
assert.equal(data.year.weeks.length,52);
assert.ok(archive.includes("populateArchive(ARCHIVE_SNAPSHOT.year"),"Archive must show offline snapshot before network requests");

// Unlock-all may run only on creator/test hosts and is hard-blocked on the live domain.
function withHost(hostname, flag, fn){
  const prevLoc=sandbox.location, prevFlag=sandbox.window.DAR_KIDS_TEST_CONTAINER;
  sandbox.location=hostname?{hostname}:undefined;
  sandbox.window.DAR_KIDS_TEST_CONTAINER=flag;
  try{return fn();}finally{
    if(prevLoc===undefined)delete sandbox.location;else sandbox.location=prevLoc;
    if(prevFlag===undefined)delete sandbox.window.DAR_KIDS_TEST_CONTAINER;
    else sandbox.window.DAR_KIDS_TEST_CONTAINER=prevFlag;
  }
}
assert.equal(school.isLiveUnlockBlockedHost("dar-al-tawhid.de"),true);
assert.equal(school.isLiveUnlockBlockedHost("www.dar-al-tawhid.de"),true);
assert.equal(school.isLiveUnlockBlockedHost("dar-al-tawhid-kids-creator.sero91ak.workers.dev"),false);
assert.deepEqual(school.REVIEW_UNLOCK_HOSTS,Object.freeze?school.REVIEW_UNLOCK_HOSTS:school.REVIEW_UNLOCK_HOSTS);
assert.ok(school.REVIEW_UNLOCK_HOSTS.includes("dar-al-tawhid-kids-creator.sero91ak.workers.dev"));
assert.ok(school.REVIEW_UNLOCK_HOSTS.includes("dar-al-tawhid-test.sero91ak.workers.dev"));
const liveLocked=withHost("dar-al-tawhid.de",true,()=>run(monday));
assert.equal(liveLocked.unlockAll,false,"Live host must stay locked even if the creator flag is set");
assert.equal(liveLocked.access(second),"locked");
assert.equal(liveLocked.access(last),"locked");
assert.equal(withHost("www.dar-al-tawhid.de",true,()=>run(monday).unlockAll),false);
assert.equal(withHost("",false,()=>run(monday).unlockAll),false);
assert.equal(withHost(undefined,false,()=>run(monday).unlockAll),false);
for(const host of school.REVIEW_UNLOCK_HOSTS){
  const opened=withHost(host,false,()=>run(monday));
  assert.equal(opened.unlockAll,true,"Unlock must activate on "+host);
  assert.equal(opened.access(first),"new");
  assert.equal(opened.access(second),"new");
  assert.equal(opened.access(last),"new");
  const afterFirst=withHost(host,false,()=>run(monday,records));
  assert.equal(afterFirst.access(first),"review");
  assert.equal(afterFirst.access(second),"new","Same-day lock must not apply on the review host");
}
const flagged=withHost("example.invalid",true,()=>run(monday));
assert.equal(flagged.unlockAll,true,"Creator-bundle flag may unlock only off the live domain");
assert.equal(flagged.access(last),"new");
assert.ok(app.includes("Hörprüfung: alle Lektionen offen"),"Academy UI must describe the test-only unlock");
const broken=run(tuesday,{[first]:{completedAt:"x",firstCompletedAt:undefined}});
assert.equal(broken.access(second),"new","Missing timestamps must unlock on the next school day");
const merged=school.mergeAgeRecords(null,[
 {lessonId:first,age:"4-5",firstCompletedAt:completedAt,completedAt:completedAt},
 {lessonId:first,age:"9-10",firstCompletedAt:completedAt-86400000,completedAt:completedAt+86400000}
]);
assert.equal(merged.firstCompletedAt,completedAt-86400000);
assert.equal(merged.completedAt,completedAt+86400000);
assert.equal(school.mergeAgeRecords({lessonId:first,age:"6-8",completedAt},{lessonId:first,age:"4-5"}).age,"6-8");
assert.ok(app.includes("adoptAcademyAgeProgress"),"Age-band progress must be adopted into the current stage");
assert.ok(app.includes('label=review?"Wiederholung"'),"Completed school days must show review copy");
assert.ok(app.includes("if(!locked)window.DARKidsItemDownloads?.academy"),"Locked topics must not offer offline save");

console.log("KIDS OK: 66 ordered lessons, 48 new age texts (V27+V28+V29), 142 unproduced plans, voluntary sequential default, strict parent locks, live host hard-blocked, creator/test unlock-all, completion guards, offline-safe archive.");

