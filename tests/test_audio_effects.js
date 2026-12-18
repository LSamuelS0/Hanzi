// Isolated playback/effects tests; the browser audio primitives are replaced by mocks.
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const tpl=fs.readFileSync("src/app.tpl.html","utf8");
const code=tpl.slice(tpl.indexOf("let curAudio=null"),tpl.indexOf("/* ---------- tempo de estudo"));
let clip,utterance,fx,stops=0,saves=0,resumeFx=null;
const storage=new Map();
class FakeAudio {
  constructor(){clip=this;this.paused=true;this.ended=false;}
  play(){this.paused=false;return Promise.resolve();}
  pause(){this.paused=true;stops++;}
  done(){this.ended=true;this.paused=true;this.onended();}
}
class FakeUtterance {constructor(text){this.text=text;utterance=this;}}
class FakeOscillator {
  constructor(){this.freq=null;this.starts=[];this.stops=[];this.frequency={setValueAtTime:(v)=>this.freq=v};}
  connect(){} disconnect(){} start(t){this.starts.push(t);} stop(t){this.stops.push(t);}
}
class FakeFX {
  constructor(){fx=this;this.state="running";this.currentTime=1;this.destination={};this.notes=[];}
  createOscillator(){const o=new FakeOscillator();this.notes.push(o);return o;}
  createGain(){return {gain:{setValueAtTime(){},linearRampToValueAtTime(){}},connect(){},disconnect(){}};}
  resume(){return new Promise(r=>resumeFx=()=>{this.state="running";r();});}
}
const ctx=vm.createContext({
  Audio:FakeAudio,SpeechSynthesisUtterance:FakeUtterance,AUDIO:{"f:你好":"b64"},S:{rate:.85,soundMuted:false},
  recOn:false,starting:false,speechRecognitionActive:null,mineSrc:null,window:{AudioContext:FakeFX},
  localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},save:()=>saves++,
  cancelSpeechRecognition(){},speechSynthesis:{getVoices:()=>[{name:"Mandarin",lang:"zh-CN"}],cancel(){},speak(){}},console
});
vm.runInContext(code,ctx);
(async()=>{
  for(const rate of [.8,1,1.2]){
    const p=ctx.saySentence("你好",false,true,rate);
    assert.equal(clip.playbackRate,rate);
    assert.equal(clip.preservesPitch,true);
    clip.done();assert.equal(await p,true);
    const q=ctx.saySentence("新句子",false,true,rate);
    assert.equal(utterance.lang,"zh-CN");
    assert(Math.abs(utterance.rate-.85*rate)<1e-9);
    utterance.onend();assert.equal(await q,true);
  }
  const sounds={};for(const kind of ["correct","wrong","exercise","module"]){
    const i=fx?.notes.length??0;assert.equal(await ctx.pilotSound(kind),true);
    sounds[kind]=fx.notes.slice(i).map(o=>o.freq);
  }
  assert.equal(new Set(Object.values(sounds).map(JSON.stringify)).size,4);
  assert.equal(sounds.module.length,4);
  const old=fx.notes.at(-1);
  const p=ctx.saySentence("你好",false,true,1);
  assert(old.stops.includes(undefined),"starting speech cancels an effect");
  assert.equal(await ctx.pilotSound("wrong"),false,"effects do not overlap the model audio");
  clip.done();assert.equal(await p,true);
  assert.equal(await ctx.pilotSound("ok"),true);
  ctx.setSoundMuted(true);
  assert.equal(saves,1);
  assert.equal(ctx.soundMuted(),true);
  assert.equal(await ctx.pilotSound("wrong"),false);
  ctx.S={rate:.85,soundMuted:false};assert.equal(ctx.soundMuted(),true,"device mute persists independently of progress");
  ctx.setSoundMuted(false);assert.equal(await ctx.pilotSound("exercise"),true);
  for(const field of ["recOn","starting","speechRecognitionActive"]){
    ctx[field]=true;
    assert.equal(await ctx.pilotSound("correct"),false);
    assert.equal(await ctx.saySentence("你好",false,true),false);
    assert.equal(await ctx.sayWord("你好"),false);
    assert.equal(await ctx.playSeq(["f:你好"]),false);
    ctx[field]=false;
  }
  fx.state="suspended";
  const suspended=ctx.pilotSound("correct");
  ctx.stopAll();resumeFx();
  assert.equal(await suspended,false,"cancel during AudioContext resume cannot play a stale effect");
  ctx.window={};
  assert.equal(await ctx.pilotSound("module"),false,"unsupported browser fails without blocking progress");
  console.log("audio effects: rates, four sounds, mute persistence, cancellation and recording exclusion OK");
})().catch(e=>{console.error(e);process.exitCode=1});
