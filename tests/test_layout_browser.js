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
    const c=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
    return {top:r.top,bottom:r.bottom,left:r.left,right:r.right,viewportTop:Math.max(0,v.top),viewportBottom:Math.min(innerHeight,v.bottom),viewportLeft:Math.max(0,v.left),viewportRight:Math.min(innerWidth,v.right),hit:e===c||e.contains(c)};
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
async function testViewport(browser,origin,width,height){
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:width<=430?2:1,isMobile:width<=430||height<=360,hasTouch:width<=430,reducedMotion:"reduce"});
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
