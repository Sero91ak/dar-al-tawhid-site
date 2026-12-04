#!/usr/bin/env node
"use strict";

const fs=require("node:fs");
const path=require("node:path");
const vm=require("node:vm");
const assert=require("node:assert/strict");
const file=path.join(__dirname,"index.html");
const html=fs.readFileSync(file,"utf8");

// Parse every inline script so navigation edits cannot introduce a page syntax error.
for(const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)){
  if(/\bsrc\s*=/.test(match[1])||/\btype\s*=\s*["'](?:application\/json|application\/ld\+json)/i.test(match[1]))continue;
  new vm.Script(match[2],{filename:"kids/akademie/index.html"});
}

const functionStart=html.indexOf("function scrollLessonToTop(stageNumber=step){");
const functionEnd=html.indexOf("\nfunction focusMove(",functionStart);
assert(functionStart>=0&&functionEnd>functionStart,"Lesson transition scroll helper missing");
const helper=html.slice(functionStart,functionEnd);
const makeHarness=(reduced=false)=>{
  const calls={scroll:null,focus:null};
  const heading={
    attrs:new Set(),
    hasAttribute(name){return this.attrs.has(name)},
    setAttribute(name,value){this.attrs.add(name);this[name]=value},
    focus(options){calls.focus=options}
  };
  const viewport={
    scrollTop:120,
    rect:{top:20},
    getBoundingClientRect(){return this.rect},
    scrollTo(options){calls.scroll=options;this.scrollTop=options.top}
  };
  const stage={
    getBoundingClientRect(){return {top:50}},
    querySelector(){return heading}
  };
  const context={
    step:1,stages:[null,stage],calls,window:{matchMedia:()=>({matches:reduced})},
    $:selector=>selector==="#stageSurface"?viewport:{hidden:false}
  };
  vm.createContext(context);
  vm.runInContext(helper,context);
  return {context,calls,heading,viewport};
};

const normal=makeHarness(false);
normal.context.scrollLessonToTop(1);
assert.equal(normal.calls.scroll.top,150,"Align the destination step inside its own scrollport");
assert.equal(normal.calls.scroll.behavior,"smooth");
assert.equal(normal.calls.focus.preventScroll,true,"Focus must not trigger a second browser scroll");
assert.equal(normal.heading.tabindex,"-1","The destination heading must be programmatically focusable");

const reduced=makeHarness(true);
reduced.context.scrollLessonToTop(1);
assert.equal(reduced.calls.scroll.behavior,"auto","Reduced motion must not animate");

const hidden=makeHarness(false);
hidden.context.$=selector=>selector==="#stageSurface"?hidden.viewport:{hidden:true};
hidden.context.scrollLessonToTop(1);
assert.equal(hidden.calls.scroll,null,"Do not scroll when the lesson view is hidden");

assert(!/window\.scrollTo/.test(html.slice(html.indexOf("function scrollAcademyViewTop"),html.indexOf("function hideLesson"))),
  "Academy view changes must not scroll the iframe window");
const lockedBranch=html.slice(html.indexOf("const access=academySchoolState().access(chosen);"),html.indexOf("academyOverviewScroll.subjectKey=enteredSubjectKey;"));
assert(/if\(!\["new","resume","review"\]\.includes\(access\)\)\{\s*return;\s*\}/.test(lockedBranch),
  "A locked lesson must leave the current view and scroll position untouched");
assert(html.includes('openCategory(key,{preserveScroll:true})'),"Back navigation must restore the saved overview position");
assert(/function showStep\(n,scroll=true\)\{\s*if\(n<0\|\|n>unlocked\|\|n>=5\)return;\s*if\(n<step\)focusPages\[n\]=0;/.test(html),
  "Backward navigation through either controls or the step rail must start at the target step");

const salaf=fs.readFileSync(path.join(__dirname,"../salaf-library-v1.js"),"utf8");
assert(salaf.includes("var returnOverviewScroll=0,returnStoryId=\"\";")&&
       salaf.includes("shell.scrollTo({top:returnOverviewScroll,left:0,behavior:\"auto\"})"),
  "Salaf story detail must return to the saved overview scroll position");

console.log("PASS: academy scripts parse; step transitions use the iframe scrollport, avoid focus scrolling, honor reduced motion, preserve overview scroll, and leave locked actions untouched; Salaf detail restores its overview position.");
