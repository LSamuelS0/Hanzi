// Check gating without changing any existing lesson IDs or progress.
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const tpl=fs.readFileSync("src/app.tpl.html","utf8");
const source=tpl.slice(tpl.indexOf("const started=l=>"),tpl.indexOf("function streakDays()"));
const news=[80,62,55,57,58,54,56,59,60,61,...Array.from({length:17},(_,i)=>63+i)].map(id=>({id,mod:1,pilot:{},added:true}));
const old=[1,50,2,51,3,52,16,4,8,25,53].map(id=>({id,mod:1,added:[50,51,52,53].includes(id)}));
const ctx=vm.createContext({LESSONS:[...news,...old,{id:5,mod:2}],S:{lessons:{},units:{}}});
vm.runInContext("const lessonDone=l=>!!S.lessons[l.id]?.done;"+source,ctx);
const done=id=>ctx.S.lessons[id]={done:true};
assert(ctx.lOpen(0));assert(!ctx.lOpen(1));assert(!ctx.lOpen(37));
done(80);assert(ctx.lOpen(1));assert(!ctx.lOpen(2));
for(const l of news)done(l.id);
assert(vm.runInContext("M1DONE()",ctx));assert(ctx.lOpen(27));assert(ctx.lOpen(37));assert(ctx.lOpen(38));
ctx.S.lessons={};for(const l of old.filter(l=>!l.added))done(l.id);ctx.S.units[5]={v1:{done:true}};
assert(ctx.lOpen(38),"preserve existing learners past M1");
ctx.S.lessons={};ctx.S.units={};for(const l of news.filter(x=>x.id!==80))done(l.id);assert(ctx.lOpen(38),"preserve completion from version 43");
console.log("navigation: 27 new lessons, 11 optional legacy reviews, previous progress preserved");
