// Run with node tests/test_pilot_flow.js; no browser or audio claims.
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const data=JSON.parse(fs.readFileSync("src/module1_pilot.json","utf8"));
const src=fs.readFileSync("src/module1_pilot.js","utf8");
const context=vm.createContext({console, PUNCT:/^[！？。，]$/, esc:String, C:{pilotLexicon:data.words}});
vm.runInContext(src,context);
const lesson={pilot:data};
const units=context.pilotUnits(lesson);
assert.deepEqual(Array.from(units,u=>u.t),["Gramática 1","Gramática 2","Escrita","Prática com diálogo","Escute e fale"]);
for(const u of units.slice(0,2)){
  const steps=context.pilotSteps(lesson,u);
  assert.equal(steps.filter(s=>s.pilot==="identify").length,u.words.length);
  assert.equal(steps.filter(s=>s.pilot==="listenMeaning").length,u.words.length);
  assert.ok(steps.some(s=>s.pilot==="voice"));
  assert.equal(steps.filter(s=>s.pilot==="compare").length,2);
}
assert.deepEqual(Array.from(context.pilotSteps(lesson,units[2]),s=>s.ch),data.characters);
assert.equal(context.pilotSteps(lesson,units[3]).length,data.dialogue.length+1);
assert.equal(context.pilotSteps(lesson,units[4]).filter(s=>s.blind).length,2);
const markup=context.pilotLine(data.phrases.welcome);
assert.match(markup,/<span>不<\/span><small>bú<\/small>/);
assert.match(markup,/<span>客气<\/span><small>kèqi<\/small>/);
assert.ok(!markup.includes("De nada"));
console.log("OK: cinco etapas, tipos variados de exercício em cada Gramática, dois papéis, pinyin contextual e tradução não revelada.");
// Validate each added lesson against the same rendering and oral flow.
const tpl=fs.readFileSync("src/app.tpl.html","utf8");
const content=JSON.parse(fs.readFileSync("src/ctest.json","utf8"));
const toneContext=vm.createContext({C:content});
vm.runInContext(tpl.match(/const MARKS=([^;]+);/)[0]+tpl.slice(tpl.indexOf("const SYLL="),tpl.indexOf("let ACtx=")),toneContext);
for(const f of fs.readdirSync("src").filter(f=>/^module1_(?:pilot|lesson\d+)\.json$/.test(f))){
  const d=JSON.parse(fs.readFileSync("src/"+f,"utf8")),l={pilot:d};
  context.C.pilotLexicon={...context.C.pilotLexicon,...d.words};context.C.cpy=content.cpy;
  const units=context.pilotUnits(l);
  assert.equal(units.length,5);
  for(const u of units.slice(0,2)){
    const steps=context.pilotSteps(l,u);
    assert.equal(steps.filter(x=>x.pilot==="identify").length,u.words.length);
    assert.equal(steps.filter(x=>x.pilot==="listenMeaning").length,u.words.length);
    assert.ok(steps.some(x=>x.pilot==="voice"));
    const rule=context.pilotRule(l,d.blocks[u.block].rule);
    if(/[一-鿿]/.test(d.blocks[u.block].rule))assert.match(rule,/pilot-token/);
    assert.doesNotMatch(rule,/<small><\/small>/);
  }
  assert.equal(context.pilotSteps(l,units[3]).length,d.dialogue.length+1);
  assert.equal(context.pilotSteps(l,units[4]).filter(x=>x.blind).length,2);
  for(const p of Object.values(d.phrases)){
    toneContext.p=p.p;toneContext.h=p.tokens.map(x=>x[0]).join("");
    assert(vm.runInContext("pinyinTones(p)?.length===hanChars(h).length",toneContext),p.p);
  }
}
console.log("OK: conteúdo, gramática interativa, pinyin/tons e diálogo de todos os pilotos M1.");
