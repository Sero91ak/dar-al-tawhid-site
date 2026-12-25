#!/usr/bin/env node
"use strict";
const fs=require("node:fs");
const vm=require("node:vm");
const assert=require("node:assert/strict");
const path=require("node:path");
const ROOT=path.resolve(__dirname,"..");
const read=(p)=>fs.readFileSync(path.join(ROOT,p),"utf8");
const sandbox=vm.createContext({window:{}});
for(const src of ["kids/akademie/curriculum-v1.js","kids/akademie/curriculum-v2.js","kids/akademie/curriculum-v22.js","kids/akademie/curriculum-v25.js","kids/akademie/curriculum-v26.js","kids/akademie/curriculum-v27.js","kids/akademie/school-progress-v11.js"])
 new vm.Script(read(src),{filename:src}).runInContext(sandbox,{timeout:1500});
const curriculum=sandbox.window.DARKidsAcademyCurriculum;
const school=sandbox.window.DARKidsAcademySchool;
assert.equal(school.version,"v11-20261010");
const topics={akhlaq:["sidq","akhlaq-sabr","akhlaq-amanah"],adab:["adab-salam","adab-worte","adab-respekt"],fiqh:["fiqh-taharah","fiqh-wudu","fiqh-salah"],aqidah:["aqidah-tawhid","aqidah-iman","aqidah-ikhlas"]};
for(const [lessonId,lesson] of Object.entries(curriculum))
 if(!topics[lesson.subject].includes(lessonId))topics[lesson.subject].push(lessonId);
const ids=Array.from(school.sequence(topics));
assert.equal(ids.length,58);
assert.deepEqual(ids.slice(45,50),Array.from(sandbox.window.DARKidsAcademyCurriculumV26.ids));
assert.deepEqual(ids.slice(-8),Array.from(sandbox.window.DARKidsAcademyCurriculumV27.ids));
assert.equal(new Set(ids).size,58);
assert.deepEqual(ids.slice(0,4),["sidq","adab-salam","fiqh-taharah","aqidah-tawhid"]);
assert.deepEqual(ids.slice(38,45),Array.from(sandbox.window.DARKidsAcademyCurriculumV25.ids),
 "New verified lesson packs must be APPENDED after every existing V22 lesson");
const day=(day,month=9)=>new Date(2026,month,day,12,0,0);
const run=(date,records={},drafts={})=>school.evaluate({topics,records,drafts,now:date});
const sunday=run(day(11));
assert.equal(sunday.mode,"free");
assert.equal(sunday.active,ids[0],"First lesson is immediately open even on Sunday");
assert.equal(sunday.access(ids[0]),"new");
assert.equal(sunday.access(ids[1]),"locked");
assert.equal(sunday.access(ids[2]),"locked");
assert.equal(sunday.completed,0);
const firstDone={id:"kid-A",age:"4-5",lessonId:ids[0],firstCompletedAt:day(11).getTime(),completedAt:day(11).getTime(),nextDue:day(12).getTime()};
const progressA={[ids[0]]:firstDone};
const completedSunday=run(day(11),progressA);
assert.equal(completedSunday.active,null,"No second class in one day");
assert.equal(completedSunday.access(ids[0]),"review");
assert.equal(completedSunday.access(ids[1]),"locked");
assert.equal(completedSunday.recommendation,ids[0],"After completing class, only review remains");
const monday=run(day(12),progressA);
assert.equal(monday.mode,"new");
assert.equal(monday.active,ids[1]);
assert.equal(monday.access(ids[1]),"new");
assert.equal(monday.access(ids[2]),"locked");
const secondDone={lessonId:ids[1],firstCompletedAt:day(12).getTime(),completedAt:day(12).getTime(),nextDue:day(13).getTime()};
const progressB={...progressA,[ids[1]]:secondDone};
assert.equal(run(day(12),progressB).access(ids[2]),"locked","Second newly completed lesson cannot unlock third on same Monday");
const tuesday=run(day(13),progressB);
assert.equal(tuesday.active,ids[2],"Tuesday unlocks the next lesson");
const thirdDone={lessonId:ids[2],firstCompletedAt:day(13).getTime(),completedAt:day(13).getTime()};
const progressC={...progressB,[ids[2]]:thirdDone};
assert.equal(run(day(14),progressC).mode,"review");
assert.equal(run(day(14),progressC).access(ids[3]),"locked","Wednesday reviews, no new lesson");
assert.equal(run(day(15),progressC).access(ids[3]),"new","Thursday starts next new unit");
const repeated={...firstDone,completedAt:day(15).getTime()};
assert.equal(run(day(15),{...progressB,[ids[0]]:repeated}).access(ids[2]),"new",
 "Reviewing the first topic must not reset graduation to a future date");
const oldDrafts={[ids[4]]:{savedAt:day(11).getTime(),step:2,qIndex:1}};
const resume=run(day(15),progressA,oldDrafts);
assert.equal(resume.active,ids[1],"The first unfinished prerequisite must stay active");
assert.equal(resume.access(ids[4]),"locked","Old later draft cannot bypass prerequisites");
assert.equal(resume.access(ids[5]),"locked");
assert.equal(run(day(1,11),progressA,oldDrafts).access(ids[4]),"locked","A later draft remains locked even after a long delay");
assert.equal(run(day(12)).access(ids[1]),"locked","Different child cannot inherit an earlier child's unlocks");
const full=Object.fromEntries(ids.map(lessonId=>[lessonId,{lessonId,completedAt:day(11).getTime(),nextDue:day(12).getTime()}]));
const graduate=run(day(13),full);
assert.equal(graduate.active,null);
assert.equal(graduate.upcoming,null);
assert.equal(graduate.access(ids[57]),"review");
const html=read("kids/akademie/index.html");
assert.match(html,/school-progress-v11\.js\?v=20261012-\d+/, "Missing versioned visitor school-progress runtime");
assert.ok(html.includes('data-preview-release="V17.0-voice-sandbox-20261011"')||html.includes('data-preview-release="V12.0-voicepilot-20261010"')||html.includes('data-preview-release="V11.0-20261010"'),"Supported sequential school release marker");
assert.ok(html.includes('academySchoolState().access(chosen)'));
assert.ok(html.includes('card.disabled=locked'));
assert.ok(html.includes('firstCompletedAt:Number(prev?.firstCompletedAt||prev?.completedAt||Date.now())'));
assert.ok(!html.includes("elapsed>7*86400000"),"Unfinished lessons never expire");
const brokenStamp=run(day(12),{[ids[0]]:{lessonId:ids[0],firstCompletedAt:"kaputt",completedAt:null}});
assert.equal(brokenStamp.access(ids[1]),"new","Broken timestamps must not keep the next lesson locked");
const onlyCompleted=run(day(12),{[ids[0]]:{lessonId:ids[0],completedAt:day(11).getTime()}});
assert.equal(onlyCompleted.access(ids[1]),"new","completedAt remains a valid fallback stamp");
const kept={lessonId:ids[0],age:"6-8",firstCompletedAt:day(12).getTime(),completedAt:day(12).getTime()};
assert.equal(school.mergeAgeRecords(kept,[{lessonId:ids[0],age:"4-5",firstCompletedAt:day(11).getTime(),completedAt:day(13).getTime()}]),kept,
 "Current age records must not be overwritten");
const adopted=school.mergeAgeRecords(null,[
 {lessonId:ids[0],age:"4-5",firstCompletedAt:day(13).getTime(),completedAt:day(13).getTime()},
 {lessonId:ids[0],age:"9-10",firstCompletedAt:day(11).getTime(),completedAt:day(15).getTime()}
]);
assert.equal(adopted.firstCompletedAt,day(11).getTime());
assert.equal(adopted.completedAt,day(15).getTime());
assert.ok(html.includes("adoptAcademyAgeProgress"));
assert.ok(html.includes('Heute: "')||html.includes('label=review?"Wiederholung"'));
assert.ok(html.includes("if(!locked)window.DARKidsItemDownloads?.academy"));
assert.ok(html.includes('body[data-profile="boy"] .academy-school-hint'));
const inline=[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)]
 .map(match=>match[1]).find(code=>code.includes("academySchoolState().access(chosen)"));
assert.ok(inline,"Academy primary inline script must exist");
new vm.Script(inline);
console.log("KIDS SCHOOL V11 PASSED: 58 lessons, one active at a time, next-day gate, Wed/Sat review, indefinite resume, locked deep links.");
