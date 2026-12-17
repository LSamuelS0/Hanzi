// Check gating without changing any existing lesson IDs or progress.
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const tpl=fs.readFileSync("src/app.tpl.html","utf8");
const source=tpl.slice(tpl.indexOf("const started=l=>"),tpl.indexOf("function streakDays()"));
const news=Array.from({length:26},(_,i)=>({id:54+i,mod:1,pilot:{},added:true}));
const old=[1,50,2,51,3,52,16,4,8,25,53].map(id=>({id,mod:1,added:[50,51,52,53].includes(id)}));
const ctx=vm.createContext({LESSONS:[...news,...old,{id:5,mod:2}],S:{lessons:{},units:{}}});
vm.runInContext("const lessonDone=l=>!!S.lessons[l.id]?.done;"+source,ctx);
const done=id=>ctx.S.lessons[id]={done:true};
assert(ctx.lOpen(0));assert(!ctx.lOpen(1));assert(!ctx.lOpen(37));
done(54);assert(ctx.lOpen(1));assert(!ctx.lOpen(2));
for(const l of news)done(l.id);
assert(vm.runInContext("M1DONE()",ctx));assert(ctx.lOpen(26));assert(ctx.lOpen(36));assert(ctx.lOpen(37));
ctx.S.lessons={};for(const l of old.filter(l=>!l.added))done(l.id);ctx.S.units[5]={v1:{done:true}};
assert(ctx.lOpen(37),"preserve existing learners past M1");
console.log("navigation: 26 required lessons, 11 optional legacy reviews, previous progress preserved");
