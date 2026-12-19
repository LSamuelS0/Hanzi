const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const c=vm.createContext({C:{pilotLexicon:{},cpy:{}},PUNCT:/^[！？。，]$/,esc:String,shuffle:x=>[...x].reverse()});
vm.runInContext(fs.readFileSync('src/module1_pilot.js','utf8'),c);
let q=0,voice=0,blind=0,lessons=0;const unique=new Set();
for(const f of fs.readdirSync('src').filter(f=>/^module1_(?:pilot|lesson\d+)\.json$/.test(f))){
 const d=JSON.parse(fs.readFileSync('src/'+f)),l={pilot:d};lessons++;Object.keys(d.words).filter(w=>!d.contextWords?.includes(w)).forEach(w=>unique.add(w));
 for(const u of c.pilotUnits(l)){
  const steps=c.pilotSteps(l,u);assert.equal(new Set(steps.map(s=>s.pid)).size,steps.length);
  if(u.kind==='pg'){
   u.words.forEach((w,i)=>{const cycle=steps.slice(i*4,i*4+4);assert.deepEqual(Array.from(cycle,s=>s.pilot),['learnWord','identify','listenMeaning','voice']);assert(cycle.every(s=>s.focus===w));assert.equal(cycle[3].word,w);assert.equal(cycle[3].q,undefined);const example=c.pilotWordExample(l,cycle[0]);if(example)assert(d.phrases[example.key].tokens.some(t=>t[0]===w));});
   assert.equal(steps[u.words.length*4].pilot,'learn');
  }
  for(const s of steps){
   if(s.q==='pilot')q++;
   if(s.pilot==='voice'){voice++;if(s.blind)blind++;assert(s.word?d.words[s.word]:d.phrases[s.key]);}
   if(s.pilot==='identify'||s.pilot==='listenMeaning'){
    assert(s.data.options.length>=2);assert.equal(s.data.options[s.data.correct],d.words[s.data.word][1]);assert.equal(new Set(s.data.options).size,s.data.options.length);
    const shuffled=c.pilotShuffleQ(s.data);assert.equal(shuffled.options[shuffled.correct],d.words[s.data.word][1]);
   }
   if(s.pilot==='fill'||s.pilot==='build')assert(d.phrases[s.data].tokens.some(([w,py])=>py));
   if(s.pilot==='reply'){assert(d.phrases[s.data.prompt]);assert(s.data.options.every(k=>d.phrases[k]));}
  }
 }
}
assert.equal(lessons,27);assert.equal(unique.size,141);assert.equal(q,861);assert.equal(voice,549);assert.equal(blind,54);
console.log('generated data:',{lessons,unique:unique.size,q,voice,blind});
