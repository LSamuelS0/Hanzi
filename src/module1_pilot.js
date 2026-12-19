/* M1: primeiro incremento da nova metodologia. */
const pilotPhrase=(l,key)=>l.pilot.phrases[key];
const pilotText=p=>p.tokens.map(x=>x[0]).join("");
function pilotToken(w,py){
  if(PUNCT.test(w))return '<span class="pilot-punct">'+esc(w)+'</span>';
  return '<button type="button" class="pilot-token" data-w="'+esc(w)+'" data-py="'+esc(py)+'"><span>'+esc(w)+'</span><small>'+esc(py)+'</small></button>';
}
// A closing punctuation mark must travel with the preceding token, never wrap alone.
function groupTrailingPunct(tokens,render,isPunct=t=>PUNCT.test(t)){
  const groups=[];
  tokens.forEach((t,i)=>{const html=render(t,i);if(isPunct(t)&&groups.length)groups[groups.length-1].push(html);else groups.push([html]);});
  return groups.map(g=>g.length>1?'<span class="token-chunk">'+g.join("")+'</span>':g[0]).join("");
}
function pilotLine(p){return '<div class="pilot-line">'+groupTrailingPunct(p.tokens,([w,py])=>pilotToken(w,py),([w])=>PUNCT.test(w))+'</div>';}
function activePilot(){
  if(typeof SS!=="undefined"&&SS?.l?.pilot)return SS.l.pilot;
  if(typeof LS!=="undefined"&&LS&&typeof LESSONS!=="undefined")return LESSONS[LS.i]?.pilot||null;
  return null;
}
function pilotInfo(w){
  const d=activePilot(),direct=d?.words[w]||C.pilotLexicon[w];if(direct)return direct;
  if(w.length===1&&d){for(const entries of Object.values(d.parts))for(const [c,py,m] of entries)if(c===w)return [py,m,"Significado do caractere individual."];}
  return null;
}
function pilotRule(l,rule){
  const vocab=[...new Set([...Object.keys(l.pilot.words),...Object.keys(C.pilotLexicon||{})])].sort((a,b)=>b.length-a.length);
  return rule.split(/([\u4e00-\u9fff]+)/g).map(part=>{
    if(!/^[\u4e00-\u9fff]+$/.test(part))return esc(part);
    let out="",pos=0;
    while(pos<part.length){const w=vocab.find(x=>part.startsWith(x,pos))||part[pos];out+=pilotToken(w,l.pilot.words[w]?.[0]||C.pilotLexicon?.[w]?.[0]||C.cpy?.[w]||"");pos+=w.length;}
    return out;
  }).join("");
}
function pilotWord(w){return pilotToken(w,pilotInfo(w)?.[0]||C.cpy?.[w]||"");}
function pilotOption(l,op){
  const words=Array.isArray(op)?op:[op];
  const phrase=Object.values(l.pilot.phrases).find(p=>p.tokens.filter(([w,py])=>py).map(([w])=>w).join("")===words.join(""));
  const tokens=phrase?.tokens.filter(([w,py])=>py);
  return tokens&&tokens.length===words.length&&tokens.every(([w],i)=>w===words[i])?tokens.map(([w,py])=>pilotToken(w,py)).join(""):words.map(pilotWord).join("");
}
function pilotPhraseCard(p,key){
  return '<div class="pilot-phrase">'+pilotLine(p)+'<div class="row"><button class="play sm" data-pa="'+esc(key)+'">▶ Ouvir</button><button class="play sm" data-pa="'+esc(key)+'" data-rate="0.8">Lenta</button><button class="play sm" data-pa="'+esc(key)+'" data-rate="1.2">Rápida</button><button class="play sm" data-pt>Tradução</button></div><div class="pilot-translation" hidden>'+esc(p.pt)+'</div></div>';
}
function pilotBind(root,l){
  root.querySelectorAll("[data-pt]").forEach(b=>b.onclick=()=>{const p=b.closest(".pilot-phrase"),v=p.querySelector(".pilot-translation");v.hidden=!v.hidden;b.textContent=v.hidden?"Tradução":"Ocultar tradução";});
  root.querySelectorAll("[data-pa]").forEach(b=>b.onclick=()=>pilotAudio(pilotText(pilotPhrase(l,b.dataset.pa)),b,Number(b.dataset.rate)||1,b.closest(".pilot-dialog")?.dataset.narratorRole));
}
// Use the approved pair only when both voices are exposed by the device.
function pilotNarrator(role,session=typeof SS==="undefined"?null:SS,random=Math.random){
  if(typeof voices!=="function")return null;
  const list=voices(),find=name=>list.find(v=>v.name.toLowerCase().includes(name)&&/natural|neural|online/i.test(v.name)&&(/microsoft/i.test(v.name)||/^zh-CN-(Xiaoxiao|Yunxi)Neural$/i.test(v.name)));
  const female=find("xiaoxiao"),male=find("yunxi");
  if(!female||!male)return null;
  if(session&&(role==="A"||role==="B")){
    if(typeof session.pilotFemaleA!=="boolean")session.pilotFemaleA=random()<0.5;
    return (role==="A"?session.pilotFemaleA:!session.pilotFemaleA)?female:male;
  }
  return random()<0.5?female:male;
}
async function pilotAudio(text,button,rate=1,role){
  if(button.disabled)return false;
  if(recOn||starting||typeof speechRecognitionActive!=="undefined"&&speechRecognitionActive){const status=button.closest(".stepcard")?.querySelector("[data-audio-state]");if(status)status.textContent="Encerre a gravação antes de ouvir o modelo.";return false;}
  button.disabled=true;const old=button.textContent;button.textContent="Reproduzindo…";
  let ok=false, timer;
  try{const voice=pilotNarrator(role);const promise=voice?tts(text,Math.max(.5,Math.min(1.5,(Number(S.rate)||1)*rate)),true,voice):saySentence(text,false,true,rate),gen=audioEpoch;ok=await Promise.race([promise,new Promise(r=>timer=setTimeout(()=>{if(gen===audioEpoch)stopAll();r(false);},15000))]);}
  catch(e){ok=false;}
  finally{clearTimeout(timer);button.disabled=false;button.textContent=old;}
  const st=button.closest(".stepcard")?.querySelector("[data-audio-state]");
  if(st)st.textContent=ok?"Áudio reproduzido.":"Áudio indisponível. Verifique a voz em mandarim do dispositivo e tente novamente.";
  return !!ok;
}
function pilotUnits(l){
  return [
    {k:"p1",t:"Gramática 1",ic:"法",cls:"u-v",kind:"pg",words:l.pilot.blocks[0].words,block:0},
    {k:"p2",t:"Gramática 2",ic:"语",cls:"u-g",kind:"pg",words:l.pilot.blocks[1].words,block:1},
    {k:"pw",t:"Escrita",ic:"写",cls:"u-w",kind:"w",chars:l.pilot.characters},
    {k:"pd",t:"Prática com diálogo",ic:"说",cls:"u-s",kind:"pd"},
    {k:"po",t:"Escute e fale",ic:"听",cls:"u-s",kind:"po"}
  ];
}
function pilotSteps(l,u){
  const d=l.pilot, steps=[];
  if(u.kind==="pg"){
    const b=d.blocks[u.block], words=b.words;
    // Teach and practice each word before introducing the next.
    for(const [wordIndex,w] of words.entries()){
      steps.push({pilot:"learnWord",block:u.block,word:w,wordIndex,focus:w});
      const correct=d.words[w][1],other=[...new Set(words.filter(x=>x!==w).map(x=>d.words[x][1]))].filter(x=>x!==correct);
      steps.push({pilot:"identify",q:"pilot",data:{word:w,options:[correct,...other.slice(0,3)],correct:0},focus:w},
        {pilot:"listenMeaning",q:"pilot",data:{word:w,options:[correct,...other.slice(0,3)],correct:0},focus:w},
        {pilot:"voice",word:w,focus:w});
    }
    steps.push({pilot:"learn",block:u.block}, {pilot:"listen",q:"pilot",data:b.listen,focus:b.listen.audioWord||b.listen.audioPhrase},
      {pilot:"fill",q:"pilot",data:b.build,focus:b.build},
      {pilot:"build",q:"pilot",data:b.build,focus:b.build},
      {pilot:"build",q:"pilot",data:b.examples.find(k=>k!==b.build)||b.build,audio:true,focus:b.examples.find(k=>k!==b.build)||b.build},
      ...b.compare.map(data=>({pilot:"compare",q:"pilot",data,focus:data.audio})),
      ...(b.reply?[{pilot:"reply",q:"pilot",data:b.reply,focus:b.reply.options[b.reply.correct]}]:[]),
      {pilot:"voice",key:b.build,focus:b.build});
  }else if(u.kind==="w")steps.push(...u.chars.map(ch=>({q:"write",ch,w:ch,focus:ch})));
  else if(u.kind==="pd"){
    steps.push({pilot:"dialogue",mode:"listen"},...d.dialogue.map(line=>({pilot:"voice",key:line.phrase,role:line.name,narratorRole:line.role,focus:line.phrase})));
  }else{
    const keys=[...new Set([...d.blocks.map(b=>b.build),...d.dialogue.map(x=>x.phrase),...Object.keys(d.phrases)])];
    const guided=keys.slice(0,2),remaining=keys.slice(2).sort((a,b)=>pilotText(d.phrases[b]).length-pilotText(d.phrases[a]).length);
    steps.push(...guided.map(key=>({pilot:"voice",key,focus:key})),...remaining.slice(0,2).map(key=>({pilot:"voice",key,blind:true,focus:key})));
  }
  return steps.map((s,i)=>({...s,pid:i}));
}
function pilotFocus(s,l=SS.l){
  const k=s?.focus,p=l.pilot.phrases[k];
  const part=Object.values(l.pilot.parts||{}).flat().find(x=>x[0]===k),info=l.pilot.words[k]||[part?.[1]||C.cpy?.[k]||"",part?.[2]||""];
  return p?{h:pilotText(p),p:p.p,pt:p.pt}:{h:k||"",p:info[0],pt:info[1]};
}
function pilotRecord(status,kind,detail=""){
  const s=SS.steps[SS.i];if(!s)return false;
  const list=SS.pilotResults||(SS.pilotResults=[]),retry=!!s.retry;
  const old=list.find(x=>x.pid===s.pid&&x.kind===kind&&x.retry===retry);
  if(old)return false; // first submitted result, not repeated clicks
  const focus=pilotFocus(s);list.push({pid:s.pid,kind,status,retry,detail,focus});
  // Existing spaced repetition items: bring persistent difficulties forward.
  if(retry&&(status==="wrong"||status==="review")&&typeof S!=="undefined"&&S.srs){
    const id=(SS.l.pilot.words[focus.h]?"w:":"s:")+focus.h;
    if(kind!=="writing"&&focus.h)S.srs[id]={...(S.srs[id]||{lv:0,n:0,miss:0}),due:Date.now(),last:Date.now()};
  }
  return true;
}
function pilotReviewQueue(session){
  const ids=new Set((session.pilotResults||[]).filter(x=>!x.retry&&(x.status==="wrong"||x.status==="review")).map(x=>x.pid));
  return session.steps.filter(s=>!s.retry&&ids.has(s.pid)).map(s=>({...s,retry:true}));
}
function pilotReviewIfNeeded(){
  if(!SS.l.pilot||SS.pilotReviewAdded)return false;
  SS.pilotReviewAdded=true;const retry=pilotReviewQueue(SS);
  if(!retry.length)return false;
  SS.steps.push({pilot:"review",count:retry.length},...retry);return true;
}
function pilotReport(session){
  const rows=session.pilotResults||[],first=rows.filter(x=>!x.retry&&x.kind==="question"),reviews=rows.filter(x=>x.retry);
  const wrong=first.filter(x=>x.status==="wrong"),hit=first.filter(x=>x.status==="correct");
  const fixed=reviews.filter(x=>x.kind==="question"&&x.status==="correct").length;
  const voiceFixed=reviews.filter(x=>x.kind==="words"&&x.status==="correct"&&rows.some(y=>!y.retry&&y.pid===x.pid&&y.kind==="words"&&y.status==="review")).length;
  const writingFixed=reviews.filter(x=>x.kind==="writing"&&x.status==="correct").length;
  const focus=new Map();
  for(const r of rows.filter(x=>x.status==="wrong"||x.status==="review")){
    const k=r.focus.h+"|"+r.kind,prev=focus.get(k)||{...r,n:0};prev.n++;focus.set(k,prev);
  }
  const issues=[...focus.values()].sort((a,b)=>b.n-a.n).slice(0,3);
  const voice=rows.filter(x=>!x.retry&&x.kind==="voice"),asr=rows.filter(x=>!x.retry&&x.kind==="words"),writing=rows.filter(x=>!x.retry&&x.kind==="writing");
  return {correct:hit.length,wrong:wrong.length,skipped:rows.filter(x=>!x.retry&&x.status==="skip").length,fixed,voiceFixed,writingFixed,issues,voice:voice.filter(x=>x.status!=="skip").length,confirmed:asr.filter(x=>x.status==="correct").length,unconfirmed:asr.filter(x=>x.status==="review").length,voiceReview:voice.filter(x=>x.status==="review").length,voiceInconclusive:voice.filter(x=>x.status==="inconclusive").length,writes:writing.filter(x=>x.status!=="skip").length,writeErrors:writing.filter(x=>x.status==="wrong").length};
}
function pilotSummaryHtml(session){
  const r=pilotReport(session),e=esc;
  return '<div class="panel" data-exercise-summary style="width:100%;min-width:0;overflow-wrap:anywhere"><h3>Resultado deste exercício</h3>'+
    '<div data-summary-result>'+(session.u.kind==='pg'?'Acertos de primeira: <b>'+r.correct+'</b> · Erros: <b>'+r.wrong+'</b> · ':'')+'Sem avaliação: '+r.skipped+'</div>'+
    (r.wrong?'<p>Corrigidas na revisão: '+r.fixed+'/'+r.wrong+'</p>':'')+
    (r.voice||r.confirmed||r.unconfirmed?'<p>Gravações locais: '+r.voice+' · Textos confirmados: '+r.confirmed+' · Textos não confirmados: '+r.unconfirmed+' · Curvas tonais para comparar: '+r.voiceReview+' · Análises inconclusivas: '+r.voiceInconclusive+'. A confirmação de texto não certifica os tons.</p>'+(r.voiceFixed?'<p>Textos confirmados após revisão: '+r.voiceFixed+'</p>':''):'')+
    (r.writes?'<p>Caracteres escritos: '+r.writes+' · Sem erros de traço: '+(r.writes-r.writeErrors)+' · Com erros de traço: '+r.writeErrors+'</p>'+(r.writingFixed?'<p>Corrigidos na revisão: '+r.writingFixed+'</p>':''):'')+
    '<h3>O que reforçar</h3>'+ (r.issues.length?r.issues.map(x=>'<div class="notebox">'+(Object.values(session.l.pilot.phrases).find(p=>pilotText(p)===x.focus.h)?pilotLine(Object.values(session.l.pilot.phrases).find(p=>pilotText(p)===x.focus.h)):pilotToken(x.focus.h,x.focus.p))+'<div>'+e(x.focus.pt)+'</div><div>'+e(x.detail||"Reforce esta questão.")+' · '+x.n+' tentativa(s) com dificuldade</div></div>').join(""):'<p>Nenhuma dificuldade identificada nas respostas avaliadas.</p>')+
    '</div>';
}
function pilotGrade(ok,feedback){
  const s=SS.steps[SS.i];if(!pilotRecord(ok?"correct":"wrong","question",s.pilot==="build"?"Ordem da frase":s.pilot==="compare"?"Comparação entre áudio e texto":s.pilot==="fill"?"Palavra na frase":s.pilot==="reply"?"Resposta apropriada":(s.pilot==="listen"||s.pilot==="listenMeaning")?"Compreensão auditiva":"Significado da palavra"))return;
  if(!s.retry&&ok){SS.ok++;SS.xp+=10;}
  if(typeof pilotSound==="function")pilotSound(ok?"correct":"wrong");
  S.log.unshift({id:"l"+SS.l.id,h:pilotFocus(s).h,m:SS.u.t,ok,t:Date.now()});S.log=S.log.slice(0,200);save();
  const f=pilotFocus(s),p=SS.l.pilot.phrases[s.focus],answer=p?pilotLine(p):pilotToken(f.h,f.p);
  barState(ok?"good":"bad",'<div class="fbt">'+(ok?"Resposta correta!":s.retry?"Ainda precisa de reforço.":"Resposta incorreta — vamos revisar.")+'</div>'+answer+'<div class="fbi">'+esc(feedback)+'</div>',"Continuar",nextStep);
}
function pilotOptions(root,options,correct,feedback){
  const buttons=[...root.querySelectorAll("[data-pchoice]")];root.dataset.pilotAnswered="0";
  buttons.forEach((b,i)=>b.onclick=()=>{
    if(root.dataset.pilotAnswered==="1"||b.disabled)return;
    root.dataset.pilotAnswered="1";const skip=root.querySelector("[data-skip]");if(skip)skip.hidden=true;
    buttons.forEach((x,j)=>{x.disabled=true;if(j===correct)x.classList.add("right");});if(i!==correct)b.classList.add("wrong");pilotGrade(i===correct,feedback);
  });
}
function pilotShuffleQ(q){const order=shuffle(q.options.map((_,i)=>i));return {...q,options:order.map(i=>q.options[i]),correct:order.indexOf(q.correct)};}
function pilotSpeeds(){return '<div class="row" style="justify-content:center;flex-wrap:wrap"><button class="play" data-play data-speed="1">▶ Normal</button><button class="play" data-speed="0.8">Lenta</button><button class="play" data-speed="1.2">Rápida</button></div>';}
function pilotBindSpeeds(root,text,after,role){
  root.querySelectorAll("[data-speed]").forEach(button=>button.onclick=async()=>{
    const session=SS,step=SS.steps[SS.i],buttons=[...root.querySelectorAll("[data-speed]")];buttons.filter(b=>b!==button).forEach(b=>b.disabled=true);const ok=await pilotAudio(text,button,Number(button.dataset.speed),role);buttons.forEach(b=>b.disabled=false);
    if(SS===session&&SS.steps[SS.i]===step)after(ok);
  });
}
function pilotStatus(){return '<div class="small" role="status" data-audio-state></div><div class="small">Áudio do acervo ou voz do dispositivo; não é avaliação automática de pronúncia.</div>';}
function pilotBlockAudio(root,text){
  const play=root.querySelector("[data-play]"),skip=root.querySelector("[data-skip]"),choices=root.querySelectorAll("[data-pchoice]");
  choices.forEach(b=>b.disabled=true);
  const onPlayed=ok=>{if(root.dataset.pilotAnswered==="1")return;if(ok){choices.forEach(b=>b.disabled=false);skip.hidden=true;}else skip.hidden=false;};
  if(play.dataset?.speed)pilotBindSpeeds(root,text,onPlayed);
  else play.onclick=async()=>{const ss=SS,step=SS.steps[SS.i];const ok=await pilotAudio(text,play);if(SS===ss&&SS.steps[SS.i]===step)onPlayed(ok);};
  skip.onclick=()=>{if(skip.hidden||root.dataset.pilotAnswered==="1")return;root.dataset.pilotAnswered="1";if(!SS.steps[SS.i]?.retry)SS.scored=Math.max(0,SS.scored-1);if(SS.l?.pilot)pilotRecord("skip","question","Áudio indisponível");nextStep();};
}
function pilotBuildMatches(p,answer){
  return answer===p.tokens.filter(([w,py])=>py).map(t=>t[0]).join("")||(p.alternatives||[]).some(a=>a.join("")===answer);
}
function renderPilotVoice(s,root,l){
  const info=s.word?l.pilot.words[s.word]:null;
  const p=s.word?{tokens:[[s.word,info[0]]],p:info[0],pt:info[1]}:pilotPhrase(l,s.key),t=makeTarget({k:s.word?"word":"sent",h:pilotText(p),p:p.p,m:p.pt});
  root.innerHTML='<div class="stepcard" '+(s.blind?'data-listening-hidden':'')+'><div class="kicker">'+(s.role?esc(s.role)+' · ':'')+(s.blind?"Escute e repita sem legenda":s.word?"Escute e pronuncie a palavra":"Escute e repita a frase")+'</div><div id="pilotVoiceText">'+(s.blind?"":pilotLine(p)+'<div class="small">'+esc(p.pt)+'</div>')+'</div>'+pilotSpeeds()+pilotStatus()+'<div id="pilotMic" hidden>'+micHtml()+'</div><div id="pilotSpeechResult"></div></div>';
  const mic=$("pilotMic"),result=$("pilotSpeechResult");
  const reveal=()=>{if(s.blind){$("pilotVoiceText").innerHTML=pilotLine(p)+'<div class="small">'+esc(p.pt)+'</div>';root.querySelector("[data-listening-hidden]")?.removeAttribute("data-listening-hidden");}};
  const recorded=()=>{reveal();barState("","","Continuar",nextStep);};
  const ctx={root:mic,t,onResult:(tt,you)=>{
    if(SS?.steps[SS.i]!==s)return;
    const sc=scoreSpeech(tt,you);
    if(s.blind&&(sc.silent||sc.clipped)){result.innerHTML="<p>Gravação sem voz suficiente ou saturada. Tente novamente.</p>"+(typeof speechAuditPanel==="function"?speechAuditPanel(tt,you):"");keepAboveBar(result);return;}
    if(!sc.silent&&!sc.clipped){
      const trouble=sc.res.filter(x=>x.status==="review");pilotRecord(trouble.length?"review":!sc.aligned||sc.res.some(x=>x.status==="inconclusive")?"inconclusive":"practiced","voice",trouble.length?"Compare a melodia de "+trouble.map(x=>x.c).join("、"):"Gravação local; tom não certificado");
      recorded();
    }
    result.innerHTML=speechAssessmentHtml(tt,you)+'<button class="play" id="pilotMine">▶ Minha voz</button>';
    $("pilotMine").onclick=playMine;keepAboveBar(result);
  },onTranscript:(matched)=>{
    if(SS?.steps[SS.i]!==s)return;
    pilotRecord(matched?"correct":"review","words",matched?"Texto confirmado":"Palavras não confirmadas pelo reconhecimento; tente novamente");
    recorded();
  }};
  MIC=ctx;bindMic(mic);
  barState("","","Pular sem avaliar",()=>{pilotRecord("skip","voice","Não houve avaliação");nextStep();});
  pilotBindSpeeds(root,t.h,ok=>{if(ok){mic.hidden=false;keepAboveBar(mic);}},s.narratorRole);
}
function pilotWordExample(l,s){
  const d=l.pilot,b=d.blocks[s.block],known=new Set([...d.blocks.slice(0,s.block).flatMap(x=>x.words),...b.words.slice(0,s.wordIndex+1),...(d.reviewWords||[])]);
  const keys=[...new Set([...b.examples,...Object.keys(d.phrases)])].filter(k=>d.phrases[k].tokens.some(([w,py])=>py&&w===s.word));
  const key=keys.find(k=>d.phrases[k].tokens.every(([w,py])=>!py||known.has(w)))||keys[0];
  return key?{key,preview:d.phrases[key].tokens.some(([w,py])=>py&&!known.has(w))}:null;
}
function renderPilot(s){
  const l=SS.l,root=$("sesBody"),d=l.pilot;
  if(s.pilot==="review"){
    root.innerHTML='<div class="stepcard" data-review-exercise><h2>Vamos reforçar o que você errou</h2><p>Você vai tentar novamente '+s.count+' questão(ões). As respostas da primeira tentativa continuam no relatório.</p></div>';
    barState("","","Revisar",nextStep);return;
  }
  if(s.pilot==="voice"){renderPilotVoice(s,root,l);return;}
  if(s.pilot==="learnWord"){
    const b=d.blocks[s.block],info=d.words[s.word],ex=pilotWordExample(l,s);
    root.innerHTML='<div class="stepcard" data-learn-word="'+esc(s.word)+'"><div class="kicker">Palavra '+(s.wordIndex+1)+' de '+b.words.length+'</div><div class="pilot-line">'+pilotWord(s.word)+'</div><div class="bigm">'+esc(info[1])+'</div>'+pilotSpeeds()+(info[2]?'<div class="notebox pilot-rule">'+pilotRule(l,info[2])+'</div>':'')+(ex?'<div class="kicker">'+(ex.preview?"Exemplo de uso — as outras palavras serão ensinadas depois":"Exemplo de uso")+'</div>'+pilotPhraseCard(pilotPhrase(l,ex.key),ex.key):'')+pilotStatus()+'</div>';
    pilotBind(root,l);pilotBindSpeeds(root,s.word,()=>{});barState("","","Praticar palavra",nextStep);return;
  }
  if(s.pilot==="learn"){
    const b=d.blocks[s.block];
    root.innerHTML='<div class="stepcard"><div class="kicker">Vamos combinar o que você aprendeu</div><div class="notebox pilot-rule">'+pilotRule(l,b.rule)+'</div>'+(b.examples.length?pilotPhraseCard(pilotPhrase(l,b.examples[0]),b.examples[0]):'')+pilotStatus()+'</div>';
    pilotBind(root,l);barState("","","Praticar frases",nextStep);return;
  }
  if(s.pilot==="identify"){
    const q=pilotShuffleQ(s.data);
    root.innerHTML='<div class="stepcard"><div class="kicker">Identifique a palavra</div>'+pilotWord(q.word)+'<div class="opts one">'+q.options.map(x=>'<button class="opt" data-pchoice>'+esc(x)+'</button>').join("")+'</div></div>';
    pilotOptions(root,q.options,q.correct,pilotInfo(q.word)[1]);return;
  }
  if(s.pilot==="listenMeaning"){
    const q=pilotShuffleQ(s.data);
    root.innerHTML='<div class="stepcard"><div class="kicker">Qual é o significado da palavra ouvida?</div>'+pilotSpeeds()+pilotStatus()+'<div class="opts one">'+q.options.map(x=>'<button class="opt" data-pchoice>'+esc(x)+'</button>').join("")+'</div><button class="btn" data-skip hidden>Áudio indisponível — seguir sem avaliar</button></div>';
    pilotOptions(root,q.options,q.correct,pilotInfo(q.word)[1]);pilotBlockAudio(root,q.word);return;
  }
  if(s.pilot==="listen"){
    const q=pilotShuffleQ(s.data),sound=q.audioWord||pilotText(pilotPhrase(l,q.audioPhrase));
    root.innerHTML='<div class="stepcard"><div class="kicker">Ouça e selecione o que foi falado</div>'+pilotSpeeds()+pilotStatus()+'<div class="pilot-options">'+q.options.map((op,i)=>'<div class="pilot-option"><div class="pilot-line">'+pilotOption(l,op)+'</div><button class="opt" data-pchoice>Selecionar '+(i+1)+'</button></div>').join("")+'</div><button class="btn" data-skip hidden>Áudio indisponível — seguir sem avaliar</button></div>';
    pilotOptions(root,q.options,q.correct,q.audioWord?pilotInfo(q.audioWord)[1]:pilotPhrase(l,q.audioPhrase).pt);pilotBlockAudio(root,sound);return;
  }
  if(s.pilot==="reply"){
    const q=pilotShuffleQ(s.data),prompt=pilotPhrase(l,q.prompt);
    root.innerHTML='<div class="stepcard"><div class="kicker">Escolha a resposta mais adequada</div>'+pilotLine(prompt)+'<div class="pilot-options">'+q.options.map((key,i)=>'<div class="pilot-option">'+pilotLine(pilotPhrase(l,key))+'<button class="opt" data-pchoice>Selecionar '+(i+1)+'</button></div>').join("")+'</div></div>';
    const p=pilotPhrase(l,q.options[q.correct]);pilotOptions(root,q.options,q.correct,p.p+" — "+p.pt);return;
  }
  if(s.pilot==="fill"){
    const p=pilotPhrase(l,s.data),tokens=p.tokens,indices=tokens.map(([w,py],i)=>py?i:-1).filter(i=>i>=0),idx=indices[Math.floor(indices.length/2)],w=tokens[idx][0];
    const options=shuffle([w,...l.pilot.blocks[SS.u.block].words.filter(x=>x!==w).slice(0,3)]),correct=options.indexOf(w);
    root.innerHTML='<div class="stepcard"><div class="kicker">Ouça e complete a frase</div>'+pilotSpeeds()+pilotStatus()+'<div class="pilot-line">'+tokens.map((t,i)=>i===idx?'<span class="notebox">____</span>':pilotToken(...t)).join("")+'</div><div class="pilot-options">'+options.map((op,i)=>'<div class="pilot-option">'+pilotWord(op)+'<button class="opt" data-pchoice>Selecionar '+(i+1)+'</button></div>').join("")+'</div><button class="btn" data-skip hidden>Áudio indisponível — seguir sem avaliar</button></div>';
    pilotOptions(root,options,correct,p.p+" — "+p.pt);pilotBlockAudio(root,pilotText(p));return;
  }
  if(s.pilot==="build"){
    const p=pilotPhrase(l,s.data),tokens=p.tokens.filter(([w,py])=>py),order=shuffle(tokens.map((_,i)=>i)),chosen=[];
    root.innerHTML='<div class="stepcard"><div class="kicker">'+(s.audio?"Ouça e monte a frase":"Monte a frase")+'</div>'+(s.audio?pilotSpeeds()+pilotStatus()+'<button class="btn" data-skip hidden>Áudio indisponível — seguir sem avaliar</button>':'<div class="ptbig">'+esc(p.pt)+'</div>')+'<div class="build pilot-line" id="pbChosen"></div><div class="pilot-options" id="pbPool">'+order.map(i=>'<div class="pilot-option">'+pilotToken(...tokens[i])+'<button class="opt" data-padd="'+i+'">Adicionar</button></div>').join("")+'</div></div>';
    let done=false,ready=!s.audio;
    function sync(){ $("pbChosen").innerHTML=chosen.map((i,j)=>'<div>'+pilotToken(...tokens[i])+'<button class="play sm" data-prm="'+j+'">Remover</button></div>').join("");
      root.querySelectorAll("[data-prm]").forEach(b=>b.onclick=()=>{if(done)return;chosen.splice(+b.dataset.prm,1);sync();});
      root.querySelectorAll("[data-padd]").forEach(b=>b.disabled=!ready||done||chosen.includes(+b.dataset.padd));
      barState("","","Conferir",ready&&chosen.length===tokens.length?()=>{if(done)return;done=true;root.querySelectorAll("[data-prm],[data-padd]").forEach(b=>b.disabled=true);const answer=chosen.map(i=>tokens[i][0]).join("");pilotGrade(pilotBuildMatches(p,answer),p.p+" — "+p.pt);}:null);
    }
    root.querySelectorAll("[data-padd]").forEach(b=>b.onclick=()=>{if(ready&&!done){chosen.push(+b.dataset.padd);sync();}});sync();
    if(s.audio){const skip=root.querySelector("[data-skip]");pilotBindSpeeds(root,pilotText(p),ok=>{if(done)return;if(ok){ready=true;skip.hidden=true;sync();}else skip.hidden=false;});skip.onclick=()=>{if(done)return;done=true;pilotRecord("skip","question","Áudio indisponível");if(!s.retry)SS.scored--;nextStep();};}return;
  }
  if(s.pilot==="compare"){
    const q=s.data,a=pilotPhrase(l,q.audio),p=pilotPhrase(l,q.text);
    root.innerHTML='<div class="stepcard"><div class="kicker">Verdadeiro ou falso?</div><p>O áudio corresponde exatamente à frase escrita?</p>'+pilotLine(p)+''+pilotSpeeds()+pilotStatus()+'<div class="opts"><button class="opt" data-pchoice>Verdadeiro</button><button class="opt" data-pchoice>Falso</button></div><button class="btn" data-skip hidden>Áudio indisponível — seguir sem avaliar</button></div>';
    pilotOptions(root,[true,false],q.correct?0:1,"Gabarito: "+(q.correct?"Verdadeiro":"Falso")+". Áudio: "+a.p+" — "+a.pt+" | Texto: "+p.p+" — "+p.pt);pilotBlockAudio(root,pilotText(a));return;
  }
  if(s.pilot==="dialogue"){
    const name=role=>d.dialogue.find(x=>x.role===role)?.name||role;const labels={listen:"Ouça a conversa inteira",A:"Você é "+name("A")+" — fale as falas de A",B:"Você é "+name("B")+" — fale as falas de B",both:"Agora fale todas as falas"};
    root.innerHTML='<div class="stepcard"><div class="kicker">'+labels[s.mode]+'</div><p class="muted">'+esc(d.context)+'</p>'+d.dialogue.map(line=>'<div class="pilot-dialog '+(s.mode===line.role||s.mode==="both"?"mine":"")+'" data-narrator-role="'+esc(line.role)+'"><b>'+esc(line.name)+' · '+line.role+'</b>'+pilotPhraseCard(pilotPhrase(l,line.phrase),line.phrase)+(s.mode===line.role||s.mode==="both"?'<div class="small">Sua vez: fale em voz alta.</div><button class="play sm" data-dialog-practice="'+esc(line.phrase)+'">🎙 Praticar esta fala</button>':'')+'</div>').join("")+(s.mode==="listen"?'<button class="play" data-dialog-all>▶ Ouvir diálogo completo</button>':"")+pilotStatus()+'<div id="pilotSpeechPanel"></div><div class="small">Pratique os dois papéis. A gravação e a verificação das palavras são opcionais e não impedem o avanço.</div></div>';
    pilotBind(root,l);
    root.querySelectorAll("[data-dialog-practice]").forEach(b=>b.onclick=()=>{
      cancelRec();stopAll();const p=pilotPhrase(l,b.dataset.dialogPractice),panel=$("pilotSpeechPanel");
      const t=makeTarget({k:"sent",h:pilotText(p),p:p.p,m:p.pt});
      panel.innerHTML='<div class="panel"><h3>Pratique esta fala</h3>'+pilotLine(p)+'<div class="small">'+esc(p.pt)+'</div><button class="play" id="pilotModel">▶ Ouvir modelo</button><div id="pilotMic">'+micHtml()+'</div><div id="pilotSpeechResult"></div></div>';
      MIC={root:$("pilotMic"),t,onResult:(tt,you)=>{
        $("pilotSpeechResult").innerHTML=speechAssessmentHtml(tt,you)+'<button class="play" id="pilotMine">▶ Minha voz</button>';
        $("pilotMine").onclick=playMine;
      }};
      bindMic($("pilotMic"));if($("pilotModel"))$("pilotModel").onclick=()=>pilotAudio(pilotText(p),$("pilotModel"));panel.scrollIntoView({block:"center",behavior:"smooth"});
    });
    const all=root.querySelector("[data-dialog-all]");if(all)all.onclick=async()=>{const session=SS;for(const line of d.dialogue){if(SS!==session||SS.steps[SS.i]!==s)break;const ok=await pilotAudio(pilotText(pilotPhrase(l,line.phrase)),all,1,line.role);if(!ok)break;}};barState("","",s.mode==="listen"?"Praticar as falas":s.mode==="A"?"Pratiquei A":s.mode==="B"?"Pratiquei B":"Pratiquei os dois papéis",nextStep);return;
  }
}
function pilotConsult(i){
  const l=LESSONS[i],v=$("lessonView");LP=i;LS={i};stopAll();$("trilhaHome").hidden=true;$("sessionView").hidden=true;v.hidden=false;scrollStudyTop();
  v.innerHTML='<button class="back" id="cBack">← Voltar à lição</button><div class="panel"><h2>'+esc(l.t)+'</h2><p>'+esc(l.goal)+'</p>'+l.pilot.blocks.map((b,i)=>'<h3>Gramática '+(i+1)+'</h3><div class="pilot-line">'+b.words.map(pilotWord).join("")+'</div><div class="notebox pilot-rule">'+pilotRule(l,b.rule)+'</div>'+b.examples.map(k=>pilotPhraseCard(pilotPhrase(l,k),k)).join("")).join("")+'</div>';
  $("cBack").onclick=()=>openLessonPage(i);pilotBind(v,l);
}
