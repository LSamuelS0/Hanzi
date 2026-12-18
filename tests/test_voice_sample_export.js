// Synthetic local samples only; verifies the export bytes, manual download and current-attempt guard.
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const tpl=fs.readFileSync("src/app.tpl.html","utf8"),assessment=fs.readFileSync("src/speech_assessment.js","utf8");
const part=(a,b)=>tpl.slice(tpl.indexOf(a),tpl.indexOf(b));
let click,download=null,shown="",status={textContent:""},serial=0,revoked=[],objects=new Map();
const controls=[{},{}];
const ctx=vm.createContext({
  document:{addEventListener:(kind,fn)=>{if(kind==="click")click=fn;},querySelectorAll:()=>controls,
    body:{appendChild(){}},createElement:()=>({click(){download=this.href;},remove(){}})},
  URL:{createObjectURL:b=>{const url="blob:local-"+(++serial);objects.set(url,b);return url;},revokeObjectURL:u=>revoked.push(u)},
  Blob,btoa,console,setTimeout:()=>{},
  S:{noiseFilter:false},lastRecSamples:null,lastRecUrl:null,recGeneration:1,MIC:null,
  fkCur:{k:"word",h:"你",p:"nǐ",tones:[3],chars:["你"]},
  M:()=>({textContent:""}),stopAll(){},esc:s=>String(s),toneChipInner:()=>"",
  analyze:async x=>({st:Array(16).fill(x.some(v=>v!==0)?20:null),ref:20,voiced:x.some(v=>v!==0)?16:0,clipped:x.some(v=>Math.abs(v)>=.99)}),
  renderResult:(t,you)=>{shown=ctx.speechAssessmentHtml(t,you);},
  cancelRec(){ctx.recGeneration++;ctx.clearSpeechAudit();},
  decode16k:async()=>Float32Array.from([.01,0,-.01])
});
vm.runInContext(part("function median","/* classifica")+part("function spokenTones","const hanChars")+assessment+
  part("function wavBuffer","function cleanupRec")+part("/* ---------- auditoria voluntária","bindMic(document.getElementById(\"micDefault\"")+
  part("async function handleSamples","function renderResult"),ctx);
const run=s=>vm.runInContext(s,ctx);
const button=(token,discard=false)=>({dataset:discard?{auditDiscard:String(token)}:{speechAudit:String(token)},
  hasAttribute:k=>discard&&k==="data-audit-discard",closest:k=>k===".speech-audit-panel"?{querySelector:()=>status}:null});
const event=b=>({target:{closest:()=>b}});
(async()=>{
  assert.equal(run("speechAuditSample"),null);
  assert.equal(ctx.speechAuditPanel(ctx.fkCur,{}),"");
  await ctx.handleSamples(new Float32Array(0));assert.equal(run("speechAuditSample"),null);
  // Low signal / silent real samples must be exportable without invented tones.
  await ctx.handleSamples(new Float32Array(16000));
  const a=run("speechAuditSample");assert(a);assert(shown.includes("data-speech-audit"));
  assert.equal(download,null,"capture does not trigger a download");
  click(event(button(a.token)));
  const data=JSON.parse(await objects.get(download).text());
  assert.equal(data.schema,"hanzi-voice-audit/1");
  assert.equal(data.target.hanzi,"你");
  assert.equal(data.audio.sampleCount,16000);
  assert.equal(data.capture.durationMs,1000);
  assert.equal(data.quality.silent,true);
  assert.equal(data.quality.peak,0);
  assert.equal(data.analysis.tones[0].status,"inconclusive");
  assert.equal(data.analysis.asrIncluded,false);
  assert(!("user" in data));assert(!("transcript" in data.analysis));
  const wav=Buffer.from(data.audio.wavBase64,"base64");
  assert.equal(wav.toString("ascii",0,4),"RIFF");assert.equal(wav.toString("ascii",8,12),"WAVE");
  assert.equal(wav.readUInt32LE(24),16000);assert.equal(wav.readUInt16LE(22),1);assert.equal(wav.readUInt16LE(34),16);
  assert.equal(wav.readUInt32LE(40),32000);assert.equal(wav.readInt16LE(44),0);
  const firstDownload=download;
  await ctx.handleSamples(Float32Array.from([.01,-.01,.999,-.999]));
  const next=run("speechAuditSample");assert(next.token!==a.token);
  click(event(button(a.token)));assert.equal(download,firstDownload,"stale button cannot export the later recording");
  click(event(button(next.token)));
  const second=JSON.parse(await objects.get(download).text());
  const wav2=Buffer.from(second.audio.wavBase64,"base64");
  assert.equal(wav2.readInt16LE(44),327,"low signal remains low; no boost");
  assert.equal(wav2.readInt16LE(46),-327);
  assert.equal(second.quality.clippedSamples,2);
  click(event(button(next.token,true)));
  assert.equal(run("speechAuditSample"),null);assert.equal(ctx.lastRecSamples,null);
  assert(controls.every(b=>b.disabled));assert.match(status.textContent,/apagada/);
  await ctx.handleRecording(new Blob(["fake"]));assert.equal(run("speechAuditSample.source"),"local-file");
  ctx.cancelRec();assert.equal(run("speechAuditSample"),null);
  assert.equal(ctx.rememberSpeechAudit(ctx.fkCur,{st:[],voiced:0},new Float32Array(16000*31)),null);
  console.log("voice audit: private WAV, true silence/clipping, manual download, stale-attempt guard and discard OK");
})().catch(e=>{console.error(e);process.exitCode=1});
