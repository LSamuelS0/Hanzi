/* Executes real exercise handlers against minimal DOM doubles; no audio hardware. */
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const src=fs.readFileSync("src/module1_pilot.js","utf8");
const ctx=vm.createContext({console,esc:String,PUNCT:/^[！？。，]$/,C:{pilotLexicon:{}}});
vm.runInContext(src,ctx);
let results=[],skipped=0;
Object.assign(ctx,{SS:{steps:[{}],i:0,scored:5},nextStep:()=>skipped++,report:(ok,feedback)=>results.push({ok,feedback})});
vm.runInContext("pilotGrade=report",ctx);
function root(n){
  const buttons=Array.from({length:n},()=>({disabled:false,classList:{add(){}},onclick:null}));
  const play={disabled:false},skip={hidden:true};
  const r={dataset:{},querySelectorAll:k=>buttons,querySelector:k=>k==="[data-play]"?play:k==="[data-skip]"?skip:null};
  return {r,buttons,play,skip};
}
let total=0;
for(const file of fs.readdirSync("src").filter(f=>/^module1_(?:pilot|lesson\d+)\.json$/.test(f))){
  const d=JSON.parse(fs.readFileSync("src/"+file,"utf8"));
  for(const b of d.blocks){
    // Each choice: correct exactly on the indicated option, and no double grading.
    for(const q of [b.identify,b.listen,...b.compare.map(c=>({options:[true,false],correct:c.correct?0:1}))]){
      for(let i=0;i<q.options.length;i++){
        const {r,buttons}=root(q.options.length);results=[];
        ctx.pilotOptions(r,q.options,q.correct,"feedback");
        buttons[i].onclick();buttons[i].onclick();
        assert.equal(results.length,1);assert.equal(results[0].ok,i===q.correct,d.id);
      }
      total++;
    }
    const p=d.phrases[b.build],words=p.tokens.filter(([w,py])=>py).map(([w])=>w);
    assert(ctx.pilotBuildMatches(p,words.join("")));
    assert(!ctx.pilotBuildMatches(p,words.join("")+"错"));
    for(const alt of p.alternatives||[]){assert.deepEqual([...alt].sort(),[...words].sort());assert(ctx.pilotBuildMatches(p,alt.join("")));}
    total++;
  }
}
assert.equal(total,270);
(async()=>{
  // Audio gates: no answer before playback; replay after grading never reopens answers.
  let {r,buttons,play,skip}=root(2);results=[];ctx.pilotOptions(r,[true,false],0,"VF");
  ctx.playMock=async()=>true;vm.runInContext("pilotAudio=playMock",ctx);
  ctx.pilotBlockAudio(r,"请帮我");
  assert(buttons.every(x=>x.disabled));buttons[0].onclick();assert.equal(results.length,0);
  await play.onclick();assert(buttons.every(x=>!x.disabled));buttons[0].onclick();assert.equal(results.length,1);
  await play.onclick();assert(buttons.every(x=>x.disabled));buttons[1].onclick();assert.equal(results.length,1);
  // Playback failure never counts as incorrect and allows skip.
  ({r,buttons,play,skip}=root(2));ctx.pilotOptions(r,[true,false],0,"VF");
  ctx.playMock=async()=>false;vm.runInContext("pilotAudio=playMock",ctx);ctx.SS.scored=5;ctx.pilotBlockAudio(r,"请帮我");
  await play.onclick();assert.equal(skip.hidden,false);assert(buttons.every(x=>x.disabled));skip.onclick();skip.onclick();assert.equal(ctx.SS.scored,4);assert.equal(skipped,1);
  // A completion from a previous question must not unlock the current question.
  ({r,buttons,play,skip}=root(2));ctx.pilotOptions(r,[true,false],1,"VF");let resolve;
  ctx.playMock=()=>new Promise(r=>resolve=r);vm.runInContext("pilotAudio=playMock",ctx);ctx.pilotBlockAudio(r,"你是谁");
  const promise=play.onclick();ctx.SS={steps:[{}],i:0,scored:5};resolve(true);await promise;assert(buttons.every(x=>x.disabled));
  console.log("270 exercícios originais: gabaritos, corretas/incorretas, montagem, replay bloqueado, falha e resposta atrasada OK");
})().catch(e=>{console.error(e);process.exitCode=1});
