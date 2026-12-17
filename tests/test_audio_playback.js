// Playback lifecycle using browser substitutes (no real playback).
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const tpl=fs.readFileSync("src/app.tpl.html","utf8");
const code=tpl.slice(tpl.indexOf("let curAudio=null"),tpl.indexOf("/* ---------- tempo de estudo"));
let clip,utterance,voices=[],stops=0;
class Audio{constructor(){clip=this;}play(){return Promise.resolve();}pause(){stops++;}}
class Utterance{constructor(text){this.text=text;utterance=this;}}
const ctx=vm.createContext({Audio,SpeechSynthesisUtterance:Utterance,AUDIO:{"f:你好":"b64"},S:{rate:1},cancelSpeechRecognition(){},speechSynthesis:{getVoices:()=>voices,cancel(){},speak(){}},console});
vm.runInContext(code,ctx);
(async()=>{
 let p=ctx.saySentence("你好",false,true);clip.onended();assert.equal(await p,true);
 p=ctx.saySentence("你好",false,true);ctx.stopAll();assert.equal(await p,false);assert(stops>0);
 assert.equal(await ctx.saySentence("新句子",false,true),false,"no Mandarin voice, no graded audio");
 voices=[{name:"Mandarin",lang:"zh-CN"}];p=ctx.saySentence("新句子",false,true);assert.equal(utterance.lang,"zh-CN");utterance.onend();assert.equal(await p,true);
 p=ctx.saySentence("新句子",false,true);ctx.stopAll();assert.equal(await p,false);
 console.log("audio: completed playback, stop and missing Mandarin voice handled");
})().catch(e=>{console.error(e);process.exitCode=1});
