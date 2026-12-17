const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const tpl=fs.readFileSync("src/app.tpl.html","utf8"),moduleSrc=fs.readFileSync("src/speech_assessment.js","utf8");
const part=(a,b)=>tpl.slice(tpl.indexOf(a),tpl.indexOf(b));
const ctx=vm.createContext({S:{noiseFilter:false},console});
vm.runInContext(part("function biquad","/* separa os trechos")+part("function median","/* classifica")+part("function spokenTones","const hanChars")+moduleSrc,ctx);
function run(s){return vm.runInContext(s,ctx);}
ctx.samples=Float32Array.from({length:16000},(_,i)=>.05*Math.sin(i*2*Math.PI*150/16000));
const voiced=run("pitchTrack(samples).filter(v=>v!=null)");
assert(voiced.length>90,"steady tone without silence must survive");
assert(Math.abs(voiced[40]-12*Math.log2(1.5))<.5,"pitch close to 150Hz");
ctx.samples.fill(0);assert.equal(run("pitchTrack(samples).filter(v=>v!=null).length"),0);
function score(st,tones,chars=tones.map(()=> "你"),clipped=false){
 ctx.t={tones,chars};ctx.you={st,ref:20,voiced:st.filter(x=>x!=null).length,clipped};return run("scoreSpeech(t,you)");
}
const flat=Array(16).fill(20),rising=Array.from({length:20},(_,i)=>17+i*.35),falling=[...rising].reverse();
assert.equal(score(flat,[1]).res[0].status,"compatible");
assert.equal(score(flat,[3]).res[0].status,"inconclusive");
assert.equal(score(flat,[5]).res[0].status,"neutral");
assert.equal(score(flat,[null]).res[0].status,"inconclusive");
assert.equal(score(rising,[2]).res[0].status,"compatible");
assert.equal(score(falling,[4]).res[0].status,"compatible");
assert.equal(score(rising,[4]).res[0].status,"review");
assert.equal(score(flat,[1,1]).aligned,false);
assert.equal(score(flat,[1],["你"],true).res[0].status,"inconclusive");
assert.equal(score([...rising,null,null,null,...Array(16).fill(17)],[3,3]).res[0].status,"compatible");
assert.equal(score([...rising,null,null,null,...falling],[4,4],["不","客"]).res[0].status,"compatible");
assert.equal(run('transcriptMatches("请帮我。","请 帮我！")'),true);
assert.equal(run('transcriptMatches("我帮你","你帮我")'),false);
assert.equal(run('transcriptMatches("","")'),false);
assert(!("main" in score(flat,[1])));
console.log("speech: pitch, conservative tones, sandhi, transcript matching OK");
// Mock browser recognition lifecycle; no actual microphone or network.
let instance,timeoutFn;
const controls={};
for(const k of ["consent","recognize","asr-status"])controls[k]={checked:false,disabled:false,textContent:""};
const root={id:"micDefault",querySelector:k=>controls[k.slice(6,-1)]||null,insertAdjacentHTML(){}};
class FakeRecognition{constructor(){instance=this;}start(){this.started=true;}stop(){this.stopped=true;}abort(){this.aborted=true;}}
Object.assign(ctx,{window:{SpeechRecognition:FakeRecognition},MIC:null,fkCur:{k:"sent",h:"请帮我"},recOn:false,starting:false,stopAll(){},mineSrc:null,
 root,setTimeout:fn=>{timeoutFn=fn;return 1;},clearTimeout(){}});
run("bindSpeechRecognition(root)");
const consent=controls.consent,button=controls.recognize,status=controls["asr-status"];
consent.checked=true;consent.onchange();button.onclick();
assert.equal(instance.lang,"zh-CN");assert(instance.started);assert(button.disabled);
instance.onresult({results:[Object.assign([{transcript:"请帮我。"}],{isFinal:true})]});
assert.match(status.textContent,/texto corresponde/);assert.equal(button.disabled,false);
button.onclick();instance.onresult({results:[[{transcript:"你好"}]]});assert.match(status.textContent,/não confirmado/);
button.onclick();instance.onerror({error:"network"});assert.match(status.textContent,/inconclusivo/);
button.onclick();const stale=instance;run("cancelSpeechRecognition()");assert(stale.aborted);
stale.onresult({results:[[{transcript:"请帮我"}]]});assert.match(status.textContent,/cancelada/);
button.onclick();timeoutFn();assert(instance.aborted);assert.match(status.textContent,/Tempo/);
console.log("speech: mocked browser lifecycle OK");
assert.equal(run('transcriptMatches("十二公斤。","12 公斤")'),true);
assert.equal(run('transcriptMatches("十二公斤。","19公斤")'),false);
assert.equal(run('transcriptMatches("编号是二零五。","编号是205")'),true);
assert.equal(run('transcriptMatches("二点五伏","2.5伏")'),true);
assert.equal(run('transcriptMatches("二点五伏","25伏")'),false);
assert.equal(run('transcriptMatches("一起去吃饭","1起去吃饭")'),false);
assert.equal(run('transcriptMatches("慢一点","慢1点")'),false);
assert.equal(run('transcriptMatches("十八","18")'),true);
assert.equal(run('transcriptMatches("十八","80")'),false);
console.log("speech: restricted numeric equivalence and differing values OK");
