const fs=require('fs');
const vm=require('vm');
const assert=require('assert');
const path=require('path');
const source=fs.readFileSync('kids/quiz-artwork-v1.js','utf8');
const createdImages=[];
const sandbox={window:{},Image:function(){createdImages.push(this);this.src='';}};
vm.createContext(sandbox);vm.runInContext(source,sandbox);
const map=sandbox.window.KidsQuizArtwork;
// Repeated dashboard rendering must not create redundant Image objects.
map.preload(['/test/a.webp','/test/a.webp','/test/b.webp']);
map.preload(['/test/a.webp','/test/b.webp']);
assert.equal(createdImages.length,2,'duplicate artwork preload');
createdImages[0].onerror();
map.preload(['/test/a.webp']);
assert.equal(createdImages.length,3,'failed artwork must be retryable');
const bank=JSON.parse(fs.readFileSync('kids/data/quiz-kids-public-450.json','utf8'));
assert.equal(bank.items.length,450);
const shells=['kids/index.html','kids/start.html','kids/shell.html'].map(file=>fs.readFileSync(file,'utf8'));
assert.equal(shells[0],shells[1],'Kids entry shells differ');
assert.equal(shells[1],shells[2],'Kids entry shells differ');
// The previously native-only gate was deliberately changed to a global
// startup screen. Exercise its behavior, not an obsolete implementation string.
const guard=shells[0].match(/<script id="kids-visitor-boot-guard">([\s\S]*?)<\/script>/);
assert.ok(guard,'Kids startup guard missing');
for(const [platform,flags,ua] of [
  ['iOS',{DAR_KIDS_IOS_APP:true,DAR_KIDS_NATIVE_START:true},'DarAlTawhidKids-iOS'],
  ['Android',{DAR_KIDS_NATIVE_START:true},'DarAlTawhidKids-Android'],
  ['web',{},'Mozilla/5.0']
]){
  const classes=new Set(),timeouts=[];
  const root={classList:{add:v=>classes.add(v),remove:v=>classes.delete(v)}};
  const context={window:{...flags},navigator:{userAgent:ua},document:{documentElement:root,getElementById:()=>null},setTimeout:(fn,ms)=>timeouts.push({fn,ms})};
  vm.runInNewContext(guard[1],context);
  assert.strictEqual(context.window.__DAR_KIDS_VISITOR_SPLASH_ACTIVE__,true,platform+' startup screen must be active');
  assert.ok(classes.has('kids-visitor-booting'),platform+' missing first-paint class');
  assert.ok(timeouts.length,platform+' missing startup watchdog');
}
assert.ok(!shells[0].includes('window.DAR_KIDS_NATIVE_START;'),'native start flag must not suppress the startup screen');
assert.ok(shells[0].includes('id="kids-visitor-boot"'),'Kids startup screen markup missing');
assert.ok(shells[0].includes('/kids/splash-visitor-v1.js'),'Kids startup progress controller missing');
const categories=new Set(bank.items.map(q=>q.category));
function webps(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(entry=>entry.isDirectory()?webps(path.join(dir,entry.name)):[entry.name]);}
const used=new Set();
const counts={};
for(const q of bank.items){
  const art=map.resolve(q);
  assert.ok(art.url.startsWith('/kids/assets/quiz-artwork/'),q.id+' external artwork');
  const file=path.join(process.cwd(),art.url.slice(1));
  assert.ok(fs.existsSync(file),q.id+' missing '+file);
  const bytes=fs.readFileSync(file);
  assert.equal(bytes.subarray(0,4).toString(),'RIFF',q.id+' non-RIFF');
  assert.equal(bytes.subarray(8,12).toString(),'WEBP',q.id+' non-WebP');
  assert.ok(art.candidates.includes(art.url));
  used.add(art.url);counts[q.category]=(counts[q.category]||0)+1;
}
for(const category of categories){assert.ok(map.categories[category],category+' category has no mapping')}
assert.equal(Object.keys(counts).length,29);
const water=bank.items.filter(q=>/wasser|regen|biene|honig/i.test(q.topic+' '+q.question));
for(const q of water){assert.notEqual(map.resolve(q).family,'salah',q.id+' water/creation incorrectly routed to prayer')}
const hajj=bank.items.find(q=>q.category==='Ḥaǧǧ');
assert.equal(map.resolve(hajj).family,'hero','Ḥaǧǧ must use neutral quiz art');
const allFiles=webps('kids/assets/quiz-artwork');
const excluded=allFiles.filter(n=>/entwurf|draft/i.test(n));
assert.deepEqual(excluded,[],'draft asset present in integration directory');
assert.equal(allFiles.length,23,'expected exactly the 23 optimized Drive WebP originals');
console.log('PASS quiz artwork:',bank.items.length,'questions /',categories.size,'categories /',used.size,'question motifs /',allFiles.length,'optimized WebP files');
