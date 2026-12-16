// Run with node tests/test_pilot_flow.js; no browser or audio claims.
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const data=JSON.parse(fs.readFileSync("src/module1_pilot.json","utf8"));
const src=fs.readFileSync("src/module1_pilot.js","utf8");
const context=vm.createContext({console, PUNCT:/^[！？。，]$/, esc:String, C:{pilotLexicon:data.words}});
vm.runInContext(src,context);
const lesson={pilot:data};
const units=context.pilotUnits(lesson);
assert.deepEqual(Array.from(units,u=>u.t),["Gramática 1","Gramática 2","Escrita","Prática com diálogo"]);
for(const u of units.slice(0,2)){
  const steps=context.pilotSteps(lesson,u);
  assert.deepEqual(Array.from(steps,s=>s.pilot),["learn","identify","listen","build","compare","compare"]);
  assert.equal(steps.filter(s=>s.q).length,5);
}
assert.deepEqual(Array.from(context.pilotSteps(lesson,units[2]),s=>s.ch),data.characters);
assert.deepEqual(Array.from(context.pilotSteps(lesson,units[3]),s=>s.mode),["listen","A","B","both"]);
const markup=context.pilotLine(data.phrases.welcome);
assert.match(markup,/<span>不<\/span><small>bú<\/small>/);
assert.match(markup,/<span>客气<\/span><small>kèqi<\/small>/);
assert.ok(!markup.includes("De nada"));
console.log("OK: quatro etapas, quatro tipos de exercício em cada Gramática, dois papéis, pinyin contextual e tradução não revelada.");
