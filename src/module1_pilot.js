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
  return '<div class="pilot-phrase">'+pilotLine(p)+'<div class="row"><button class="play sm" data-pa="'+esc(key)+'">▶ Ouvir</button><button class="play sm" data-pt>Tradução</button></div><div class="pilot-translation" hidden>'+esc(p.pt)+'</div></div>';
}
function pilotBind(root,l){
  root.querySelectorAll("[data-pt]").forEach(b=>b.onclick=()=>{const p=b.closest(".pilot-phrase"),v=p.querySelector(".pilot-translation");v.hidden=!v.hidden;b.textContent=v.hidden?"Tradução":"Ocultar tradução";});
  root.querySelectorAll("[data-pa]").forEach(b=>b.onclick=()=>pilotAudio(pilotText(pilotPhrase(l,b.dataset.pa)),b));
}
async function pilotAudio(text,button){
  if(button.disabled)return false;
  if(recOn||starting){const status=button.closest(".stepcard")?.querySelector("[data-audio-state]");if(status)status.textContent="Encerre a gravação antes de ouvir o modelo.";return false;}
  button.disabled=true;const old=button.textContent;button.textContent="Reproduzindo…";
  let ok=false, timer;
  try{const promise=saySentence(text,false,true),gen=audioEpoch;ok=await Promise.race([promise,new Promise(r=>timer=setTimeout(()=>{if(gen===audioEpoch)stopAll();r(false);},15000))]);}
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
    {k:"pd",t:"Prática com diálogo",ic:"说",cls:"u-s",kind:"pd"}
  ];
}
function pilotSteps(l,u){
  if(u.kind==="pg"){
    const b=l.pilot.blocks[u.block];
    return [{pilot:"learn",block:u.block},{pilot:"identify",q:"pilot",data:b.identify},{pilot:"listen",q:"pilot",data:b.listen},{pilot:"build",q:"pilot",data:b.build},...b.compare.map(data=>({pilot:"compare",q:"pilot",data}))];
  }
  if(u.kind==="w")return u.chars.map(ch=>({q:"write",ch,w:ch}));
  return ["listen","A","B","both"].map(mode=>({pilot:"dialogue",mode}));
}
function pilotGrade(ok,feedback){
  SS.ok+=ok?1:0;if(ok)SS.xp+=10;
  S.log.unshift({id:"l"+SS.l.id,h:SS.l.t,m:SS.u.t,ok,t:Date.now()});S.log=S.log.slice(0,200);save();
  barState(ok?"good":"bad",'<div class="fbt">'+(ok?"Resposta correta!":"Resposta incorreta — vamos revisar.")+'</div><div class="fbi">'+esc(feedback)+'</div>',"Continuar",nextStep);
}
function pilotOptions(root,options,correct,feedback){
  const buttons=[...root.querySelectorAll("[data-pchoice]")];root.dataset.pilotAnswered="0";
  buttons.forEach((b,i)=>b.onclick=()=>{
    if(root.dataset.pilotAnswered==="1"||b.disabled)return;
    root.dataset.pilotAnswered="1";const skip=root.querySelector("[data-skip]");if(skip)skip.hidden=true;
    buttons.forEach((x,j)=>{x.disabled=true;if(j===correct)x.classList.add("right");});if(i!==correct)b.classList.add("wrong");pilotGrade(i===correct,feedback);
  });
}
function pilotStatus(){return '<div class="small" role="status" data-audio-state></div><div class="small">Áudio do acervo ou voz do dispositivo; não é avaliação automática de pronúncia.</div>';}
function pilotBlockAudio(root,text){
  const play=root.querySelector("[data-play]"),skip=root.querySelector("[data-skip]"),choices=root.querySelectorAll("[data-pchoice]");
  choices.forEach(b=>b.disabled=true);
  play.onclick=async()=>{const ss=SS,step=SS.steps[SS.i];const ok=await pilotAudio(text,play);if(!SS||SS!==ss||SS.steps[SS.i]!==step||root.dataset.pilotAnswered==="1")return;if(ok){choices.forEach(b=>b.disabled=false);skip.hidden=true;}else skip.hidden=false;};
  skip.onclick=()=>{if(skip.hidden||root.dataset.pilotAnswered==="1")return;root.dataset.pilotAnswered="1";SS.scored=Math.max(0,SS.scored-1);nextStep();};
}
function pilotBuildMatches(p,answer){
  return answer===p.tokens.filter(([w,py])=>py).map(t=>t[0]).join("")||(p.alternatives||[]).some(a=>a.join("")===answer);
}
function renderPilot(s){
  const l=SS.l,root=$("sesBody"),d=l.pilot;
  if(s.pilot==="learn"){
    const b=d.blocks[s.block];
    root.innerHTML='<div class="stepcard"><div class="kicker">Aprenda as palavras e experimente as frases</div><div class="pilot-line">'+b.words.map(pilotWord).join("")+'</div><div class="notebox pilot-rule">'+pilotRule(l,b.rule)+'</div>'+b.examples.map(k=>pilotPhraseCard(pilotPhrase(l,k),k)).join("")+pilotStatus()+'</div>';
    pilotBind(root,l);barState("","","Praticar",nextStep);return;
  }
  if(s.pilot==="identify"){
    const q=s.data;
    root.innerHTML='<div class="stepcard"><div class="kicker">Identifique a palavra</div>'+pilotWord(q.word)+'<div class="opts one">'+q.options.map(x=>'<button class="opt" data-pchoice>'+esc(x)+'</button>').join("")+'</div></div>';
    pilotOptions(root,q.options,q.correct,pilotInfo(q.word)[1]);return;
  }
  if(s.pilot==="listen"){
    const q=s.data,sound=q.audioWord||pilotText(pilotPhrase(l,q.audioPhrase));
    root.innerHTML='<div class="stepcard"><div class="kicker">Ouça e selecione o que foi falado</div><button class="play" data-play>▶ Ouvir</button>'+pilotStatus()+'<div class="pilot-options">'+q.options.map((op,i)=>'<div class="pilot-option"><div class="pilot-line">'+pilotOption(l,op)+'</div><button class="opt" data-pchoice>Selecionar '+(i+1)+'</button></div>').join("")+'</div><button class="btn" data-skip hidden>Áudio indisponível — seguir sem avaliar</button></div>';
    pilotOptions(root,q.options,q.correct,q.audioWord?pilotInfo(q.audioWord)[1]:pilotPhrase(l,q.audioPhrase).pt);pilotBlockAudio(root,sound);return;
  }
  if(s.pilot==="build"){
    const p=pilotPhrase(l,s.data),tokens=p.tokens.filter(([w,py])=>py),order=shuffle(tokens.map((_,i)=>i)),chosen=[];
    root.innerHTML='<div class="stepcard"><div class="kicker">Monte a frase</div><div class="ptbig">'+esc(p.pt)+'</div><div class="build pilot-line" id="pbChosen"></div><div class="pilot-options" id="pbPool">'+order.map(i=>'<div class="pilot-option">'+pilotToken(...tokens[i])+'<button class="opt" data-padd="'+i+'">Adicionar</button></div>').join("")+'</div></div>';
    let done=false;
    function sync(){ $("pbChosen").innerHTML=chosen.map((i,j)=>'<div>'+pilotToken(...tokens[i])+'<button class="play sm" data-prm="'+j+'">Remover</button></div>').join("");
      root.querySelectorAll("[data-prm]").forEach(b=>b.onclick=()=>{if(done)return;chosen.splice(+b.dataset.prm,1);sync();});
      root.querySelectorAll("[data-padd]").forEach(b=>b.disabled=done||chosen.includes(+b.dataset.padd));
      barState("","","Conferir",chosen.length===tokens.length?()=>{if(done)return;done=true;root.querySelectorAll("[data-prm],[data-padd]").forEach(b=>b.disabled=true);const answer=chosen.map(i=>tokens[i][0]).join("");pilotGrade(pilotBuildMatches(p,answer),p.p+" — "+p.pt);}:null);
    }
    root.querySelectorAll("[data-padd]").forEach(b=>b.onclick=()=>{if(!done){chosen.push(+b.dataset.padd);sync();}});sync();return;
  }
  if(s.pilot==="compare"){
    const q=s.data,a=pilotPhrase(l,q.audio),p=pilotPhrase(l,q.text);
    root.innerHTML='<div class="stepcard"><div class="kicker">Verdadeiro ou falso?</div><p>O áudio corresponde exatamente à frase escrita?</p>'+pilotLine(p)+'<button class="play" data-play>▶ Ouvir</button>'+pilotStatus()+'<div class="opts"><button class="opt" data-pchoice>Verdadeiro</button><button class="opt" data-pchoice>Falso</button></div><button class="btn" data-skip hidden>Áudio indisponível — seguir sem avaliar</button></div>';
    pilotOptions(root,[true,false],q.correct?0:1,"Gabarito: "+(q.correct?"Verdadeiro":"Falso")+". Áudio: "+a.p+" — "+a.pt+" | Texto: "+p.p+" — "+p.pt);pilotBlockAudio(root,pilotText(a));return;
  }
  if(s.pilot==="dialogue"){
    const name=role=>d.dialogue.find(x=>x.role===role)?.name||role;const labels={listen:"Ouça a conversa inteira",A:"Você é "+name("A")+" — fale as falas de A",B:"Você é "+name("B")+" — fale as falas de B",both:"Agora fale todas as falas"};
    root.innerHTML='<div class="stepcard"><div class="kicker">'+labels[s.mode]+'</div><p class="muted">'+esc(d.context)+'</p>'+d.dialogue.map(line=>'<div class="pilot-dialog '+(s.mode===line.role||s.mode==="both"?"mine":"")+'"><b>'+esc(line.name)+' · '+line.role+'</b>'+pilotPhraseCard(pilotPhrase(l,line.phrase),line.phrase)+(s.mode===line.role||s.mode==="both"?'<div class="small">Sua vez: fale em voz alta.</div><button class="play sm" data-dialog-practice="'+esc(line.phrase)+'">🎙 Praticar esta fala</button>':'')+'</div>').join("")+(s.mode==="listen"?'<button class="play" data-dialog-all>▶ Ouvir diálogo completo</button>':"")+pilotStatus()+'<div id="pilotSpeechPanel"></div><div class="small">Pratique os dois papéis. A gravação e a verificação das palavras são opcionais e não impedem o avanço.</div></div>';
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
    const all=root.querySelector("[data-dialog-all]");if(all)all.onclick=async()=>{const session=SS;for(const line of d.dialogue){if(SS!==session||SS.steps[SS.i]!==s)break;const ok=await pilotAudio(pilotText(pilotPhrase(l,line.phrase)),all);if(!ok)break;}};barState("","",s.mode==="listen"?"Praticar papel A":s.mode==="A"?"Pratiquei A":s.mode==="B"?"Pratiquei B":"Pratiquei os dois papéis",nextStep);return;
  }
}
function pilotConsult(i){
  const l=LESSONS[i],v=$("lessonView");LP=i;LS={i};stopAll();$("trilhaHome").hidden=true;$("sessionView").hidden=true;v.hidden=false;scrollStudyTop();
  v.innerHTML='<button class="back" id="cBack">← Voltar à lição</button><div class="panel"><h2>'+esc(l.t)+'</h2><p>'+esc(l.goal)+'</p>'+l.pilot.blocks.map((b,i)=>'<h3>Gramática '+(i+1)+'</h3><div class="pilot-line">'+b.words.map(pilotWord).join("")+'</div><div class="notebox pilot-rule">'+pilotRule(l,b.rule)+'</div>'+b.examples.map(k=>pilotPhraseCard(pilotPhrase(l,k),k)).join("")).join("")+'</div>';
  $("cBack").onclick=()=>openLessonPage(i);pilotBind(v,l);
}
