/* Avaliação formativa: a curva F0 não identifica fonemas nem garante pronúncia. */
function strictToneRuns(st,n){
  if(!n)return null;
  const runs=[];let a=-1,last=-1;
  for(let i=0;i<st.length;i++)if(st[i]!=null){
    if(a<0||i-last>3){if(a>=0&&last-a+1>=8)runs.push([a,last+1]);a=i;}last=i;
  }
  if(a>=0&&last-a+1>=8)runs.push([a,last+1]);
  if(runs.length!==n)return null;
  return runs.every(([a,b])=>st.slice(a,b).filter(v=>v!=null).length>=8&&(b-a)<=st.length)?runs:null;
}
function toneEvidence(pts,ref,expected,single){
  const p=pts.filter(v=>v!=null);if(p.length<8)return "inconclusive";
  const q=Math.max(2,Math.floor(p.length/4)),s=median(p.slice(0,q)),e=median(p.slice(-q));
  const mid=median(p.slice(q,-q)),delta=e-s,dip=Math.min(s,e)-mid;
  const rise=delta>=2.5,fall=delta<=-2.5,level=Math.max(s,e,mid)-Math.min(s,e,mid)<=1.5;
  if(expected===1&&level)return single||s>=ref-1?"compatible":"inconclusive";
  if(expected===2&&rise)return "compatible";
  if(expected===3&&(dip>=1.3||(!single&&Math.min(mid,e)<=ref-1.3&&!rise)))return "compatible";
  if(expected===4&&fall)return "compatible";
  if(expected===3||(!rise&&!fall))return "inconclusive";
  if((expected===2&&fall)||(expected===4&&rise)||(expected===1&&(rise||fall)))return "review";
  return "inconclusive";
}
function scoreSpeech(t,you){
  const N=t.chars.length,exp=spokenTones(t.tones),runs=you.voiced>=8&&!you.clipped?strictToneRuns(you.st,N):null;
  const res=t.chars.map((c,i)=>{
    const w=t.tones[i],e=exp[i];let status=e===5?"neutral":"inconclusive";
    if(runs&&e>=1&&e<=4){
      const options=[e];
      // Sandhi de terceiro tom depende do agrupamento; aceitar a forma lexical também.
      if(w!==e)options.push(w);
      if(c==="一"&&t.tones[i+1]>=1&&t.tones[i+1]<=4)options.push(t.tones[i+1]===4?2:4);
      if(c==="不"&&t.tones[i+1]===4)options.push(2);
      const states=options.map(v=>toneEvidence(you.st.slice(...runs[i]),you.ref,v,N===1));
      status=states.includes("compatible")?"compatible":states.every(v=>v==="review")?"review":"inconclusive";
    }
    return {c,w,e,status};
  });
  return {res,silent:you.voiced<8,aligned:!!runs,clipped:!!you.clipped};
}
function speechAssessmentHtml(t,you){
  const sc=scoreSpeech(t,you),labels={compatible:"curva compatível",review:"compare e tente novamente",inconclusive:"inconclusivo",neutral:"neutro · sem nota"};
  const msg=sc.silent?"Não houve voz suficiente para analisar.":sc.clipped?"O áudio ficou saturado. Tente afastar um pouco o microfone.":!sc.aligned?"Não consegui separar as sílabas com segurança. Isso não significa que você errou.":sc.res.some(r=>r.status==="review")?"Algumas curvas parecem diferentes. Ouça o modelo e compare sem se preocupar com nota.":"Compare sua voz com o modelo. A curva tonal é uma indicação, não uma confirmação da pronúncia.";
  const pys=typeof pinyinSyllables==="function"?pinyinSyllables(t.p):null;
  const chips=sc.res.map((r,i)=>'<span class="syl '+(r.status==="compatible"?"ok":"skip")+'"><span class="hz">'+esc(r.c)+'</span><small>'+esc(pys?.length===sc.res.length?pys[i].py:(t.k==="syl"?t.p:""))+'</small>'+toneChipInner(r.w,r.e)+'<small>'+labels[r.status]+'</small></span>').join("");
  return '<div class="notebox"><b>Melodia da voz</b><p>'+msg+'</p><div class="sylrow">'+chips+'</div><div class="small">Esta análise não reconhece palavras nem avalia o tom neutro. Você pode continuar mesmo sem resultado.</div></div>'+(typeof speechAuditPanel==="function"?speechAuditPanel(t,you):"");
}
// ASR may render a spoken numeral as Arabic digits. Accept representational
// equivalents for 0–99 (not different values); preserve decimal punctuation.
function normalizeSpeech(s,numberMode=false){
  const raw=String(s||"").normalize("NFKC").replace(/\s/gu,"");
  const digits={"零":"0","〇":"0","一":"1","二":"2","两":"2","三":"3","四":"4","五":"5","六":"6","七":"7","八":"8","九":"9"};
  const convert=m=>{
    if(m.includes("点")){
      const pieces=m.split("点");if(pieces.length===2&&pieces.every(Boolean)&&[...pieces[1]].every(c=>digits[c]!==undefined)){
        const first=normalizeSpeech(pieces[0],true);if(/^\d+$/.test(first))return first+"."+[...pieces[1]].map(c=>digits[c]).join("");
      }
      return m;
    }
    if(m.includes("十")){
      const parts=m.split("十");if(parts.length!==2||parts.some(x=>x.length>1)||(parts[0]&&digits[parts[0]]===undefined)||(parts[1]&&digits[parts[1]]===undefined))return m;
      return String((parts[0]?Number(digits[parts[0]]):1)*10+(parts[1]?Number(digits[parts[1]]):0));
    }
    return [...m].map(c=>digits[c]).join("");
  };return (numberMode?raw.replace(/[零〇一二两三四五六七八九十点]+/gu,convert):raw).replace(/(\d)\.(?=\d)/g,"$1DECIMALPOINT").replace(/[\s\p{P}\p{S}]/gu,"").replace(/DECIMALPOINT/g,".").toLowerCase();
}
function transcriptMatches(expected,actual){
  const e=normalizeSpeech(expected),a=normalizeSpeech(actual);
  if(!e||!a)return false;if(e===a)return true;
  // Restrict numeral equivalence to clearly numeric targets; 一起/一点 do not
  // become accepted as "1起"/"1点" when their meaning is not a number.
  const numeric=/(?:[零〇一二两三四五六七八九十点\d]+(?:公斤|号|台|件|伏|安|瓦))|^(?:编号是)?[零〇一二两三四五六七八九十点\d.]+$/u.test(e);
  return numeric&&/\d/.test(a+e)&&normalizeSpeech(expected,true)===normalizeSpeech(actual,true);
}
var speechRecognitionActive=null;
function cancelSpeechRecognition(){
  const x=speechRecognitionActive;if(!x)return;speechRecognitionActive=null;clearTimeout(x.timer);
  try{x.rec.abort();}catch(e){}x.button.disabled=false;x.status.textContent="Verificação cancelada.";
}
function bindSpeechRecognition(root){
  if(root.id==="cvMic"||root.querySelector("[data-asr]"))return;
  root.insertAdjacentHTML("beforeend",'<div class="notebox" data-asr><b>Verificar palavras</b><div class="small">Reconhecimento do navegador em mandarim; pode enviar a voz ao serviço do navegador. Não armazenamos a transcrição. É uma tentativa separada da gravação local.</div><label class="small"><input type="checkbox" data-consent> Aceito usar o reconhecimento do navegador.</label><div class="row"><button class="play" data-recognize disabled>🎙 Verificar frase</button></div><div class="small" data-asr-status role="status" aria-live="polite"></div></div>');
  const consent=root.querySelector("[data-consent]"),button=root.querySelector("[data-recognize]"),status=root.querySelector("[data-asr-status]");
  const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!Recognition){consent.disabled=true;status.textContent="Reconhecimento indisponível neste navegador. Continue com a gravação local.";return;}
  consent.onchange=()=>{if(!consent.checked&&speechRecognitionActive?.button===button)cancelSpeechRecognition();button.disabled=!consent.checked;};
  button.onclick=()=>{
    if(!consent.checked)return;
    const t=MIC?.root===root?MIC.t:root.id==="micDefault"?fkCur:null;
    if(!t||t.k==="syl"){status.textContent="Use a verificação em palavras ou frases, não sílabas isoladas.";return;}
    if(recOn||starting){status.textContent="Encerre a gravação local antes de verificar as palavras.";return;}
    cancelSpeechRecognition();stopAll();if(typeof listenGen!=="undefined")listenGen++;try{mineSrc?.stop();}catch(e){}
    let rec;try{rec=new Recognition();}catch(e){status.textContent="Reconhecimento indisponível.";return;}
    const x={rec,button,status,t,timer:null};speechRecognitionActive=x;button.disabled=true;status.textContent="Fale a frase completa em mandarim agora.";
    const finish=msg=>{if(speechRecognitionActive!==x)return;speechRecognitionActive=null;clearTimeout(x.timer);button.disabled=!consent.checked;status.textContent=msg;};
    rec.lang="zh-CN";rec.interimResults=false;rec.continuous=false;rec.maxAlternatives=3;
    rec.onresult=e=>{if(speechRecognitionActive!==x)return;const rows=Array.from(e.results||[]);if(!rows.length||rows.some(row=>row.isFinal===false))return;
      const actual=rows.map(row=>row[0]?.transcript||"").join("");const matched=transcriptMatches(t.h,actual);
      finish(actual?"O navegador entendeu: "+actual+" — "+(matched?"o texto corresponde à frase esperada (números podem aparecer em algarismos). Isso não confirma os tons.":"texto não confirmado; tente novamente ou continue. O reconhecimento pode falhar."):"Sem transcrição confiável. Continue normalmente.");
      if(actual&&MIC?.root===root&&MIC.t===t&&typeof MIC.onTranscript==="function")MIC.onTranscript(matched);
      try{rec.stop();}catch(err){}
    };
    rec.onerror=()=>finish("Reconhecimento indisponível ou inconclusivo. Você pode continuar e usar a gravação local.");
    rec.onend=()=>finish("Não foi possível confirmar as palavras. Você pode continuar.");
    x.timer=setTimeout(()=>{finish("Tempo de reconhecimento encerrado. Tente novamente ou continue.");try{rec.abort();}catch(e){}},15000);
    try{rec.start();}catch(e){finish("Não foi possível iniciar o reconhecimento. Continue com a gravação local.");}
  };
}
