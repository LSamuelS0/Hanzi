// Geometric UI regression: node tests/test_layout_browser.js
// Needs Playwright + Chromium (npx playwright install chromium, or CHROMIUM_PATH).
// Serves the generated index locally and blocks external traffic; no real account/audio required.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const http = require("node:http");
const root = path.resolve(__dirname,"..");

const viewports = [
  [320,568],[360,740],[393,852],[430,932],[740,360],[768,1024],[1366,768],
];
const eps = 2;
async function geometry(page,session=false){
  const g=await page.evaluate(()=>{
    const box=q=>{const e=document.querySelector(q),r=e.getBoundingClientRect();
      return {top:r.top,bottom:r.bottom,left:r.left,right:r.right,width:r.width,height:r.height,scrollWidth:e.scrollWidth,clientWidth:e.clientWidth};};
    return {width:innerWidth,height:innerHeight,compact:document.body.classList.contains("compact-viewport"),app:box(".app"),nav:box(".tabs"),...(document.querySelector("#sesBody")?{head:box(".sestop"),study:box("#sesBody"),foot:box("#sesBar"),go:box("#sesGo")}: {})};
  });
  assert(g.app.scrollWidth<=g.app.clientWidth+eps,"no horizontal content overflow: "+JSON.stringify(g));
  assert(g.app.bottom<=g.height+eps,"app within viewport");
  if(!session){
    assert(g.nav.height>=44&&g.nav.top>=g.app.bottom-eps,"navigation never intersects scroll area");
    assert(g.nav.bottom<=g.height+eps,"nav fits viewport");
  }else{
    assert(g.nav.height===0,"navigation hidden during guided session");
    assert(g.head.bottom<=g.study.top+eps,"session heading outside study area");
    assert(g.study.bottom<=g.foot.top+eps,"footer never covers questions");
    assert(g.study.scrollWidth<=g.study.clientWidth+eps,"no horizontal exercise overflow");
    assert(g.go.bottom<=g.foot.bottom+eps,"advance button inside footer");
    if(!g.compact)assert(g.foot.bottom<=g.height+eps,"footer fits visible area");
  }
}
async function reachable(page,locator,container){
  await locator.scrollIntoViewIfNeeded();
  const result=await locator.evaluate((e,selector)=>{
    const r=e.getBoundingClientRect(),v=document.querySelector(selector).getBoundingClientRect();
    const points=[[.5,.5],[.2,.25],[.8,.75]].map(([x,y])=>document.elementFromPoint(r.x+r.width*x,r.y+r.height*y));
    return {top:r.top,bottom:r.bottom,left:r.left,right:r.right,viewportTop:Math.max(0,v.top),viewportBottom:Math.min(innerHeight,v.bottom),viewportLeft:Math.max(0,v.left),viewportRight:Math.min(innerWidth,v.right),hit:points.every(p=>p&&(e===p||e.contains(p)))};
  },container);
  assert(result.hit, "element covered: "+JSON.stringify(result));
  assert(result.top>=result.viewportTop-eps&&result.bottom<=result.viewportBottom+eps,"control clipped vertically: "+JSON.stringify(result));
  assert(result.left>=result.viewportLeft-eps&&result.right<=result.viewportRight+eps,"control clipped horizontally: "+JSON.stringify(result));
}
async function punctuation(page){
  const bad=await page.locator("#lessonView .pilot-punct").evaluateAll(nodes=>nodes.filter(e=>{
    const p=e.previousElementSibling;
    if(!e.parentElement.classList.contains("token-chunk")||!p)return true;
    const a=e.getBoundingClientRect(),b=p.getBoundingClientRect();
    return a.top>=b.bottom||a.bottom<=b.top;
  }).length);
  assert.equal(bad,0,"punctuation stays with previous token");
}
// These test helpers use an isolated local app state. They verify the real rendering and
// event handlers; synthetic playback is deliberately not a claim about real microphone/audio.
async function currentContent(page){
  return await page.evaluate(()=>document.body.classList.contains("compact-viewport"))?".app":"#sesBody";
}
async function currentFooter(page){
  return await page.evaluate(()=>document.body.classList.contains("compact-viewport"))?".app":"#sessionView";
}
async function verifyControls(page,scope,container){
  const controls=page.locator(scope+" button:visible");
  for(let i=0,n=await controls.count();i<n;i++)await reachable(page,controls.nth(i),container);
}
async function verifySpeeds(page){
  const speeds=page.locator("#sesBody [data-speed]:visible");
  await speeds.first().waitFor();
  assert(await speeds.count()>=2,"different playback speeds visible");
  const container=await currentContent(page);
  for(let i=0,n=await speeds.count();i<n;i++)await reachable(page,speeds.nth(i),container);
  const overlap=await speeds.evaluateAll(nodes=>nodes.some((a,i)=>{
    const r=a.getBoundingClientRect();
    return nodes.slice(i+1).some(b=>{const s=b.getBoundingClientRect();return Math.min(r.right,s.right)-Math.max(r.left,s.left)>1&&Math.min(r.bottom,s.bottom)-Math.max(r.top,s.top)>1;});
  }));
  assert(!overlap,"playback speed buttons do not overlap when wrapped");
  await speeds.first().click();
  await geometry(page,true);
}
async function waitNext(page){
  const next=page.locator("#sesGo");
  await next.waitFor();
  await reachable(page,next,await currentFooter(page));
  await next.click();
}
async function grammarReviewSummary(page){
  // Start from an already-open p1 lesson and advance through identify, listen,
  // build and compare. One deliberate bad answer causes review before summary.
  await page.evaluate(()=>{saySentence=async()=>true;Math.random=()=>0.999999;});
  let intentionallyWrong=false,sawReview=false,sawSpeeds=false;
  for(let attempts=0;attempts<70;attempts++){
    const summary=page.locator("#sesBody [data-exercise-summary]:visible");
    if(await summary.count()){
      assert(intentionallyWrong&&sawReview&&sawSpeeds,"review and speed controls exercised");
      await geometry(page,true);
      assert(await summary.locator("[data-summary-result]").count()>0,"individual exercise results shown");
      assert.match(await summary.innerText(),/Erros:\s*1/,"the first wrong response appears in the summary");
      assert.match(await summary.innerText(),/Corrigidas na revisão:\s*1\/1/,"successful retry does not erase original error");
      const results=summary.locator("[data-summary-result]:visible");
      for(let i=0,n=await results.count();i<n;i++){
        await results.nth(i).scrollIntoViewIfNeeded();
        const controls=results.nth(i).locator("button:visible");
        for(let j=0,m=await controls.count();j<m;j++)await reachable(page,controls.nth(j),await currentContent(page));
      }
      await verifyControls(page,"#sesBody [data-exercise-summary]",await currentContent(page));
      await reachable(page,page.locator("#sesGo"),await currentFooter(page));
      await reachable(page,page.locator("#sesBack"),await currentFooter(page));
      return;
    }
    if(await page.locator("#sesBody [data-review-exercise]:visible").count()){
      sawReview=true;await geometry(page,true);
      await verifyControls(page,"#sesBody [data-review-exercise]",await currentContent(page));
      await waitNext(page);continue;
    }
    const step=await page.evaluate(()=>{const s=SS.steps[SS.i];return s?{pilot:s.pilot,data:s.data,audio:s.audio}:null;});
    assert(step,"grammar must reach individual summary");
    if(["learn","learnWord"].includes(step.pilot)){await waitNext(page);continue;}
    if(step.pilot==="voice"){await verifySpeeds(page);await waitNext(page);continue;}
    if(step.pilot==="build"){
      if(step.audio){await verifySpeeds(page);sawSpeeds=true;}
      const add=page.locator("#sesBody [data-padd]");
      const order=(await add.evaluateAll(nodes=>nodes.map(x=>Number(x.dataset.padd)))).sort((a,b)=>a-b);
      for(const i of order)await page.locator('#sesBody [data-padd="'+i+'"]').click();
      await waitNext(page);await geometry(page,true);await waitNext(page);continue;
    }
    if(["listen","listenMeaning","compare","fill"].includes(step.pilot)){
      await verifySpeeds(page);sawSpeeds=true;
      await page.waitForFunction(()=>[...document.querySelectorAll("#sesBody [data-pchoice]")].some(b=>!b.disabled));
    }
    const choices=page.locator("#sesBody [data-pchoice]:visible");
    const correct=await page.evaluate(()=>{
      const s=SS.steps[SS.i],d=SS.l.pilot,buttons=[...document.querySelectorAll("#sesBody [data-pchoice]")];
      if(s.pilot==="compare")return s.data.correct?0:1;
      if(s.pilot==="identify"||s.pilot==="listenMeaning")return buttons.findIndex(b=>b.textContent===s.data.options[s.data.correct]);
      const words=k=>d.phrases[k].tokens.filter(([w,py])=>py).map(([w])=>w).join("");
      let target;
      if(s.pilot==="fill"){const ts=d.phrases[s.data].tokens.filter(([w,py])=>py);target=ts[Math.floor(ts.length/2)][0];}
      else if(s.pilot==="reply")target=words(s.data.options[s.data.correct]);
      else{const op=s.data.options[s.data.correct];target=Array.isArray(op)?op.join(""):op;}
      return buttons.findIndex(b=>[...b.parentElement.querySelectorAll("[data-w]")].map(x=>x.dataset.w).join("")===target);
    });assert(correct>=0,"correct option visible");
    const i=(!intentionallyWrong&&step.pilot==="identify")?(correct+1)%await choices.count():correct;
    if(!intentionallyWrong&&step.pilot==="identify")intentionallyWrong=true;
    await reachable(page,choices.nth(i),await currentContent(page));await choices.nth(i).click();
    await geometry(page,true);await waitNext(page);
  }
  assert.fail("grammar flow did not reach summary");
}
async function voiceNoLegend(page){
  // Jump directly to the optional final voice step using the test fixture state.
  await page.evaluate(()=>{startUnit(0,"po");});
  await page.locator("#sesBody .stepcard").waitFor();
  assert(await page.locator("#pilotVoiceText .pilot-token").count()>0,"guided voice shows the model");
  await verifySpeeds(page);
  await page.locator("#pilotMic").waitFor();
  await verifyControls(page,"#pilotMic",await currentContent(page));
  // Synthetic local recording exercises the voluntary export UI, without collecting
  // anyone's voice or enabling browser speech recognition.
  assert.equal(await page.locator("#sesBody [data-speech-audit]:visible").count(),0,"export is not offered before recording");
  await page.evaluate(()=>{
    const t=MIC.t,st=t.chars.flatMap(()=>[...Array(22).fill(52),...Array(5).fill(null)]);
    const you={st,ref:52,dur:st.length/100,voiced:st.filter(v=>v!=null).length,clipped:false};
    const samples=Float32Array.from({length:16000},(_,i)=>Math.sin(i/12)*0.18);
    rememberSpeechAudit(t,you,samples,"microphone");
    MIC.onResult(t,you);
  });
  const exportButton=page.locator("#sesBody button[data-speech-audit]:visible");
  await exportButton.waitFor();
  assert(await page.locator("#sesBody .speech-audit-panel:visible").count()>0,"voluntary local-export panel appears with review");
  assert(await exportButton.isEnabled(),"export offered for synthetic recorded sample");
  await geometry(page,true);
  await reachable(page,exportButton,await currentContent(page));
  await reachable(page,page.locator("#sesGo"),await currentFooter(page));
  // Advance with the actual continue/skip actions; exporting is not required.
  await waitNext(page); await waitNext(page);
  const hidden=page.locator("#sesBody [data-listening-hidden]");
  await hidden.waitFor();
  await geometry(page,true);
  assert.equal(await page.locator("#pilotVoiceText").innerText(),"","neither model nor translation visible before response");
  assert.equal(await page.locator("#pilotMic").isVisible(),false,"mic unavailable before listening");
  await verifySpeeds(page);
  await page.locator("#pilotMic").waitFor();
  assert.equal(await page.locator("#pilotVoiceText").innerText(),"","listening alone does not reveal the answer");
  await verifyControls(page,"#sesBody",await currentContent(page));
  // Exercise the real rendering callback with a synthetic word-recognition result.
  await page.evaluate(()=>MIC.onTranscript(true));
  assert.equal(await hidden.count(),0,"model revealed after response");
  assert(await page.locator("#pilotVoiceText .pilot-token").count()>0,"hanzi and pinyin shown for correction");
  await geometry(page,true);
  await verifyControls(page,"#sesBody",await currentContent(page));
  await reachable(page,page.locator("#sesGo"),await currentFooter(page));
}
async function testViewport(browser,origin,width,height){
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:width<=430?2:1,isMobile:width<=430||height<=360,hasTouch:width<=430,reducedMotion:"reduce",colorScheme:width<=430?"dark":"light",serviceWorkers:"block"});
  const errors=[];page.on("pageerror",e=>errors.push(e.message));
  await page.route("**/*",route=>route.request().url().startsWith(origin)?route.continue():route.abort());
  try{
    await page.goto(origin,{waitUntil:"domcontentloaded"});
    await page.locator(".node").first().click();
    await page.locator("#lpRef").click();
    await geometry(page);
    const first=page.locator("#lessonView [data-pt]").first(),last=page.locator("#lessonView [data-pt]").last();
    await first.click();await last.click();
    await reachable(page,last,".app");
    await reachable(page,page.locator("#lessonView .pilot-translation").last(),".app");
    await punctuation(page);
    const token=page.locator("#lessonView .pilot-phrase .pilot-token").last();
    await token.click();
    await page.locator("#wpop").waitFor();
    const popup=await page.locator("#wpop").boundingBox(), nav=await page.locator(".tabs").boundingBox();
    assert(popup.y>=-eps&&popup.y+popup.height<=nav.y+eps,"word popup fits above nav");
    await reachable(page,page.locator("#wpX"),"#wpop");await page.locator("#wpX").click();
    await page.locator("#cBack").click();
    assert(await page.evaluate(()=>document.querySelector(".app").scrollTop<=2),"back resets scroll");
    await page.locator("#lpGo").click();
    await page.locator("#sesBody [data-pt]").first().waitFor();
    await geometry(page,true);
    await reachable(page,page.locator("#sesBody [data-pt]").last(),height<420?".app":"#sesBody");
    await page.locator("#sesGo").click();
    assert(await page.evaluate(()=>studyScroller().scrollTop<=2),"step resets correct scroll area");
    await page.locator("[data-pchoice]").first().click();
    await page.locator("#sesFb").waitFor();
    await geometry(page,true);
    await reachable(page,page.locator("#sesGo"),height<420?".app":"#sessionView");
    // Force a long feedback variant to exercise dynamic footer size (without changing app data).
    await page.evaluate(()=>barState("bad","<div class=fbi>"+("Confira a resposta e a tradução. ".repeat(50))+"</div>","Continuar",nextStep));
    await geometry(page,true);
    await reachable(page,page.locator("#sesGo"),height<420?".app":"#sessionView");
    await page.locator("#sesX").click();
    await page.locator("#lpRef").waitFor();await geometry(page);
    // Run the actual updated flow: bad answer, review, retry, individual summary.
    await page.locator("#lpGo").click();
    await page.locator("#sesBody .stepcard").waitFor();
    await grammarReviewSummary(page);
    await page.locator("#sesX").click();
    await page.locator("#lpRef").waitFor();
    // Final voice stage has no written legend before the audio response.
    await voiceNoLegend(page);
    await page.locator("#sesX").click();
    await page.locator("#lpRef").waitFor();await geometry(page);
    // Open dialog at a shortened viewport (keyboard/landscape approximation, not actual keyboard).
    await page.setViewportSize({width,height:Math.min(height,320)});
    await page.locator("#openSettings").click();
    await reachable(page,page.locator("#closeSettings"),"#settings");
    await page.locator("#closeSettings").click();
    assert.deepEqual(errors,[],"no uncaught errors");
    console.log("OK layout "+width+"x"+height);
  }finally{await page.close();}
}
(async()=>{
  const server=http.createServer((req,res)=>{
    const pathname=decodeURIComponent(new URL(req.url,"http://localhost").pathname);
    const f=path.resolve(root,"."+ (pathname==="/"?"/index.html":pathname));
    if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404);res.end();return;}
    const types={".html":"text/html;charset=utf-8",".js":"text/javascript;charset=utf-8",".json":"application/json",".png":"image/png"};
    res.setHeader("Content-Type",types[path.extname(f)]||"application/octet-stream");fs.createReadStream(f).pipe(res);
  });
  await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
  let browser;
  try{
    browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
    const origin="http://127.0.0.1:"+server.address().port;
    for(const [w,h] of viewports)await testViewport(browser,origin,w,h);
  }finally{if(browser)await browser.close();server.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
