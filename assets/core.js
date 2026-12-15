// 숭이랑 기초 영어 — 공용 도구: 소리, 문장 표기, 숨긴 글 보기, 숭이 그림, 문제 엔진
// 문장 표기: [ ] = 형광펜(이번에 배우는 부분), ＿＿ = 빈칸
const $ = s => document.querySelector(s);
const shuffle = a => { a=a.slice(); for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]];} return a; };
function store(k,v){ try{ if(v===undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k,JSON.stringify(v)); }catch(e){ return null; } }
const attr = s => String(s).replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;");

// ───────── 소리 ─────────
// 기기에 있는 영어 음성 중 사람 같은 음성을 먼저 고르고, 사용자가 직접 고른 음성·빠르기는 기억해요
const BAD_VOICE=/David|Zira|Mark|Hazel|George|Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Good News|Jester|Organ|Superstar|Trinoids|Whisper|Wobble|Zarvox|Fred|Junior|Ralph|Kathy|Grandma|Grandpa|Rocko|Shelley|Flo|Eddy|Reed|Sandy/i;
function voiceScore(v){
  let s=0;
  if(/en[-_]US/i.test(v.lang)) s+=10; else if(/en[-_](GB|AU|CA|IE|NZ)/i.test(v.lang)) s+=6; else s+=2;
  if(/Natural|Neural/i.test(v.name)) s+=60;               // 엣지의 Aria·Jenny 등 (사람 목소리에 가장 가까움)
  if(/Premium|Enhanced|향상|고품질/i.test(v.name)) s+=55;   // 아이폰·맥에서 내려받은 고음질 음성
  if(/Google/i.test(v.name)) s+=40;                       // 크롬·안드로이드 구글 음성
  if(/Online/i.test(v.name)) s+=20;
  if(/Samantha|Ava|Allison|Susan|Aria|Jenny|Guy|Michelle|Emma|Brian|Andrew|Zoe|Evan|Nicky|Karen|Daniel|Serena/i.test(v.name)) s+=15;
  if(BAD_VOICE.test(v.name)) s-=80;                       // 옛날 로봇 음성·장난 음성
  return s;
}
function enVoices(){ try{ return speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang)).sort((a,b)=>voiceScore(b)-voiceScore(a)); }catch(e){ return []; } }
function pickVoice(){ const vs=enVoices(), want=store("en-voice"); return vs.find(v=>v.name===want) || vs[0] || null; }
function speak(t, rate){
  try{
    const u=new SpeechSynthesisUtterance(t.replace(/\s*[→·\/]\s*/g,", ")); u.lang="en-US";
    u.rate=Math.min(1.6,(rate||.9)*(store("en-speed")||1));
    const v=pickVoice(); if(v){ u.voice=v; u.lang=v.lang; }
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  }catch(e){}
}
// 오른쪽 아래 '목소리' 버튼: 음성 고르기 + 빠르기 + 미리 듣기
// ───────── 원어민 재생창 ─────────
// YouGlish 공식 위젯. 조건: 비상업용, 'Powered by YouGlish' 표시, 유튜브 약관 링크, 영상이 가려지지 않고 200px 이상 보이기
let ngBox=null, ngW=null, ngQ="", ngFull="", ngSlow=false, ngTimer=0, ngArmed=false, ngHit=null;
// 찾은 말이 끝나면 한 번만 멈추기 (그 뒤 ▶를 누르면 계속 볼 수 있어요)
const ngStop = () => { if(ngArmed){ ngArmed=false; ngW.pause(); } };
const ngAgain = () => { ngArmed=true; ngW.replay(); };
function nativePlay(q, full){
  try{ speechSynthesis.cancel(); }catch(e){}
  ngQ=q; ngFull=full;
  if(!ngBox) buildNative();
  ngBox.hidden=false; document.body.classList.add("ng-open");
  ngBox.querySelector(".ng-q").textContent=q;
  ngSay("원어민 장면을 찾고 있어요…");
  ngBox.querySelector(".ng-out").href=`https://youglish.com/pronounce/${encodeURIComponent(q)}/english`;
  clearTimeout(ngTimer); ngTimer=setTimeout(()=>ngSay("재생기가 늦어지고 있어요. 안 나오면 아래 'YouGlish에서 보기'를 눌러 주세요."),12000);
  if(ngW) ngW.fetch(q,"english");
}
const ngSay = t => { ngBox.querySelector(".ng-msg").textContent=t; };
function buildNative(){
  ngBox=document.createElement("div"); ngBox.className="ng"; ngBox.setAttribute("role","dialog"); ngBox.setAttribute("aria-label","원어민 발음 듣기");
  ngBox.innerHTML=`<div class="ng-top"><b class="ng-q en"></b><button data-ng="close" aria-label="닫기">✕</button></div>
    <p class="ng-msg" role="status"></p><div class="ng-ctl"><button class="main" data-ng="replay">🔁 다시</button><button data-ng="next">다른 사람 →</button><button data-ng="slow" aria-pressed="false">🐢 느리게</button></div><div class="ng-v"><div id="ngWidget"></div></div>
    <p class="ng-by">Powered by <a href="https://youglish.com" target="_blank" rel="noopener">YouGlish.com</a> · <a class="ng-out" target="_blank" rel="noopener">YouGlish에서 보기</a> · <a href="https://www.youtube.com/t/terms" target="_blank" rel="noopener">YouTube 약관</a> · <a href="https://policies.google.com/privacy" target="_blank" rel="noopener">Google 개인정보</a></p>`;
  document.body.append(ngBox);
  ngBox.onclick=e=>{
    const b=e.target.closest("[data-ng]"); if(!b) return; const k=b.dataset.ng;
    if(k==="close"){ try{ ngW&&ngW.pause(); }catch(x){} clearTimeout(ngTimer); ngBox.hidden=true; document.body.classList.remove("ng-open"); return; }
    if(!ngW) return;
    if(k==="replay") ngAgain();
    if(k==="next") ngW.next();
    if(k==="slow"){ ngSlow=!ngSlow; b.setAttribute("aria-pressed",ngSlow); ngW.setSpeed(ngSlow?.75:1); ngAgain(); }
  };
  // 처음 누를 때만 위젯을 불러와요 (안 쓰면 외부 접속 없음)
  window.onYouglishAPIReady=()=>{
    ngW=new YG.Widget("ngWidget",{ width:Math.min(460,ngBox.clientWidth-24), components:8, autoStart:1, events:{
      onFetchDone:e=>{ clearTimeout(ngTimer);
        ngBox.classList.toggle("none",!+e.totalResult);
        if(+e.totalResult) ngSay(`원어민 장면 ${e.totalResult}개 · 소리가 안 나면 영상의 ▶를 눌러 주세요`);
        else { ngSay("이 표현은 원어민 장면이 없어서 기기 음성으로 읽어 드려요."); speak(ngFull); } },
      onVideoChange:()=>{ ngArmed=true; ngHit=null; if(ngSlow) ngW.setSpeed(.75); },
      onCaptionChange:e=>{ if(decodeURIComponent(e.caption||"").includes("[[[")) ngHit=e.id; else if(ngHit) ngStop(); },
      onCaptionConsumed:e=>{ if(e.id===ngHit) ngStop(); },
      onError:()=>{ clearTimeout(ngTimer); ngSay("재생이 안 됐어요. '다른 사람 →'을 누르거나 'YouGlish에서 보기'로 들어 주세요."); } } });
    ngW.fetch(ngQ,"english");
  };
  const t=document.createElement("script"); t.src="https://youglish.com/public/emb/widget.js"; t.async=true;
  t.onerror=()=>{ clearTimeout(ngTimer); ngSay("재생기를 불러오지 못했어요. 인터넷 연결을 확인해 주세요."); };
  document.head.append(t);
}
// 첫 설명 아래에 버튼 안내
document.addEventListener("DOMContentLoaded",()=>{ const h=$(".hello .sub"); if(h) h.insertAdjacentHTML("afterend",'<p class="sub legend">🔊 바로 듣기 · 🎬 원어민 = 실제 원어민이 그 표현을 말하는 장면을 바로 재생</p>'); });
function voicePicker(){
  if(!("speechSynthesis" in window)) return;
  const st=document.createElement("style");
  st.textContent=`.vp-btn{position:fixed;right:14px;bottom:14px;z-index:50;box-shadow:0 4px 14px rgba(60,40,20,.18);background:#fff}
  .vp{position:fixed;right:14px;bottom:62px;z-index:50;width:min(330px,calc(100vw - 28px));background:#fff;border:1px solid var(--rule);border-radius:16px;padding:12px 14px;box-shadow:0 10px 30px rgba(60,40,20,.2);font-size:14px}
  .vp[hidden]{display:none}.vp b{display:block;margin-bottom:6px}.vp select{width:100%;font:inherit;padding:6px;border-radius:10px;border:1px solid var(--rule)}
  .vp .row{margin-top:8px}.vp input[type=range]{flex:1}.vp small{color:var(--soft);display:block;margin-top:8px;line-height:1.5}`;
  document.head.appendChild(st);
  const btn=document.createElement("button"); btn.className="vp-btn"; btn.textContent="🗣 목소리";
  const box=document.createElement("div"); box.className="vp"; box.hidden=true;
  box.innerHTML=`<b>읽어 주는 목소리</b><select id="vpSel" aria-label="목소리"></select>
    <div class="row"><span>빠르기</span><input id="vpSpd" type="range" min="0.6" max="1.3" step="0.05" aria-label="빠르기"><span id="vpSpdT"></span></div>
    <div class="row"><button class="main" id="vpTry">▶ 미리 듣기</button><button id="vpClose">닫기</button></div>
    <small>⭐ = 사람 목소리에 가까운 음성. 목록은 기기마다 달라요. PC는 엣지의 'Natural' 음성이 제일 자연스럽고, 아이폰은 설정 → 손쉬운 사용 → 읽기 및 말하기 → 음성에서 '향상됨' 음성을 받으면 여기에 나와요.</small>`;
  document.body.append(btn,box);
  const sel=box.querySelector("#vpSel"), spd=box.querySelector("#vpSpd"), spdT=box.querySelector("#vpSpdT");
  function fill(){
    const vs=enVoices(); if(!vs.length){ sel.innerHTML=`<option>이 브라우저에는 영어 음성이 없어요</option>`; return; }
    const cur=pickVoice();
    sel.innerHTML=vs.map(v=>`<option value="${attr(v.name)}" ${cur&&v.name===cur.name?"selected":""}>${voiceScore(v)>=40?"⭐ ":""}${attr(v.name.replace(/^Microsoft |Online \(Natural\) - .*$/g,"").trim())} (${v.lang})</option>`).join("");
  }
  const showSpd=()=>spdT.textContent=`${Math.round(spd.value*100)}%`;
  spd.value=store("en-speed")||1; showSpd();
  sel.onchange=()=>{ store("en-voice",sel.value); speak("Hi! I'm your English buddy."); };
  spd.oninput=()=>{ store("en-speed",+spd.value); showSpd(); };
  spd.onchange=()=>speak("How does this sound?");
  box.querySelector("#vpTry").onclick=()=>speak("Hi! Nice to meet you. How's it going?");
  box.querySelector("#vpClose").onclick=()=>box.hidden=true;
  btn.onclick=()=>{ fill(); box.hidden=!box.hidden; };
  fill(); try{ speechSynthesis.addEventListener("voiceschanged",fill); }catch(e){}
}
document.addEventListener("DOMContentLoaded",voicePicker);
const plain = s => s.replace(/[\[\]]/g,"").replace(/＿＿/g,"…");
const hl = s => s.replace(/\[([^\]]+)\]/g,'<span class="p">$1</span>').replace(/＿＿/g,'<span class="blank"></span>');
// 문장 하나: 영어(누르면 소리) + 흐린 글(뜻이나 발음, 누르면 보임)
const sent = (s, hint, wrong) => `<span class="s" data-say="${attr(plain(s))}"><span class="h">${hl(s)}</span>${wrong||s.includes("＿＿")?"":soundButtons(s)}${hint?`<span class="r">${hint}</span>`:""}</span>`;
// 문장 옆 버튼: 🔊 기기 음성으로 바로 듣기 / 🎬 실제 원어민이 그 표현을 말하는 장면을 페이지 안에서 재생
function soundButtons(s){
  const q=nativePhrase(s);
  return `<span class="sb"><button class="spk" aria-label="소리 듣기">🔊</button>${q?`<button class="nat" data-q="${attr(q)}" data-full="${attr(plain(s))}">🎬 원어민</button>`:""}</span>`;
}
// 원어민 영상에서 찾을 말: 긴 문장은 그대로 나오는 영상이 드물어서 핵심 여섯 단어까지만
// 통째로는 영상이 거의 없는 문장 → 영상이 많은 핵심 표현
const NATIVE = {"she is my sister":"is my sister",
  "it is cold today":"it is cold",
  "they are my friends":"are my friends",
  "they aren't students":"they aren't",
  "is he a doctor":"is he a",
  "my friend is kind":"my friend is",
  "my friends are kind":"my friends are",
  "these are my bags":"these are my",
  "my parents are at home":"my parents are",
  "tom is from canada":"is from Canada",
  "he is not a teacher":"he is not a",
  "he isn't busy":"he isn't",
  "she likes coffee":"she likes",
  "we live in seoul":"we live in",
  "my mom lives in busan":"my mom lives",
  "he doesn't eat meat":"he doesn't eat",
  "does she like cats":"does she like",
  "she doesn't like fish":"she doesn't like",
  "does he play soccer":"does he play",
  "he watches tv":"he watches",
  "she studies english":"she studies",
  "my brother works here":"my brother works",
  "my brothers work here":"my brothers",
  "she drinks coffee every morning":"she drinks",
  "i live in seoul":"I live in",
  "he watches tv after dinner":"he watches",
  "my sister studies english":"she studies",
  "they play soccer on sundays":"they play soccer",
  "tom has a dog":"has a dog",
  "she goes to work by bus":"she goes to work",
  "we don't like spicy food":"we don't like",
  "does she work here":"does she work",
  "does he like coffee":"does he like",
  "she doesn't eat meat":"she doesn't eat",
  "they don't live here":"they don't live",
  "she knows korean":"she knows",
  "i ate an apple":"an apple",
  "the cat was black":"the cat was",
  "he goes to a university":"a university",
  "she eats an apple every day":"an apple every day",
  "goes to a university in seoul":"a university in",
  "can you close the door":"close the door",
  "i play soccer on sundays":"I play soccer",
  "i had breakfast at seven":"I had breakfast",
  "i go to bed at eleven":"I go to bed",
  "there are three boxes":"three boxes",
  "the two babies are sleeping":"two babies",
  "many people live here":"many people live",
  "i need some information":"some information",
  "how much water do you drink":"how much water",
  "how many books do you have":"how many books",
  "i am eating dinner":"eating dinner",
  "i am eating dinner now":"eating dinner",
  "i'm meeting tom tomorrow":"I'm meeting",
  "i drink coffee every day":"I drink coffee",
  "i am drinking coffee now":"drinking coffee",
  "she works at a bank":"she works at",
  "she is working now":"she is working",
  "she is talking on the phone":"talking on the phone",
  "they are playing soccer now":"playing soccer",
  "he drinks coffee every morning":"he drinks",
  "we go to school every day":"go to school every day",
  "i am not sleeping":"not sleeping",
  "my parents are watching tv now":"watching TV",
  "i was tired yesterday":"I was tired",
  "she watched a movie":"watched a movie",
  "she watched a movie yesterday":"watched a movie",
  "i went to busan":"I went to",
  "i went to busan last week":"I went to",
  "did you eat lunch":"did you eat",
  "i wasn't busy":"I wasn't",
  "he lived in seoul":"he lived in",
  "i came here three days ago":"three days ago",
  "they were at home last night":"at home last night",
  "we ate pizza last night":"we ate",
  "did you sleep well last night":"did you sleep well",
  "were you busy yesterday":"were you busy",
  "where did you go yesterday":"where did you go",
  "she was not at work yesterday":"she was not",
  "i was busy yesterday":"I was busy",
  "the movie was fun":"the movie was",
  "i'm going to visit japan":"I'm going to visit",
  "you must not park here":"you must not",
  "i'm going to move next month":"I'm going to move",
  "you must not go":"you must not",
  "i will be able to come":"I will be able to",
  "she can speak english well":"she can speak English",
  "it will rain tomorrow":"it will rain",
  "i'm going to visit my grandma":"I'm going to visit",
  "you should see a doctor":"see a doctor",
  "he has to work on saturdays":"he has to work",
  "he will come tomorrow":"he will come",
  "i get up at seven":"I get up at",
  "i was born in july":"I was born in",
  "i run in the morning":"in the morning",
  "i'm at the bus stop":"at the bus stop",
  "i'm waiting at the bus stop":"at the bus stop",
  "it's in the box":"in the box",
  "finish it by friday":"by Friday",
  "please finish it by friday":"by Friday",
  "i waited until six":"I waited until",
  "i waited for him until six":"I waited for him",
  "i slept for eight hours":"for eight hours",
  "i slept during the movie":"during the movie",
  "he fell asleep during the movie":"he fell asleep",
  "i go to work by bus":"by bus",
  "come back by six":"come back by",
  "stay here until six":"stay here until",
  "she married tom":"she married",
  "i arrived in busan":"I arrived in",
  "i can't sleep at night":"can't sleep at night",
  "i drink coffee in the morning":"coffee in the morning",
  "had a party on my birthday":"on my birthday",
  "it's very hot in summer":"in summer",
  "let's meet at noon":"at noon",
  "i live in korea":"live in Korea",
  "your phone is on the table":"on the table",
  "is a picture on the wall":"on the wall",
  "the keys are in my bag":"in my bag",
  "room is on the second floor":"on the second floor",
  "i stayed at home yesterday":"stayed at home",
  "went to the airport by taxi":"went to the airport",
  "i studied for two hours":"for two hours",
  "we discussed the plan":"we discussed",
  "i exercise every day":"I exercise",
  "i'm craving pizza":"I'm craving",
  "i low-key want pizza":"low key",
  "this café has a good vibe":"good vibe",
  "pretty good you":"pretty good",
  "i'm staying for five days":"I'm staying for",
  "where can i get a taxi":"where can I get",
  "i have a reservation under kim":"I have a reservation",
  "can i check in early":"check in early",
  "could i get some extra towels":"could I get some",
  "the wi-fi isn't working":"isn't working",
  "a table for two":"table for two",
  "can i get this without onions":"can I get this",
  "could we get the check":"get the check",
  "can i pay by card":"pay by card",
  "is it within walking distance":"within walking distance",
  "my english isn't great":"my English",
  "can i get a latte":"get a latte",
  "do you have":"do you have this in",
  "i have fomo":"FOMO",
  "that's so cringe":"so cringe",
  "he ghosted me":"ghosted me",
  "can i take a rain check":"take a rain check",
  "let's split the bill":"split the bill",
  "could i get":"could I get some"};
function nativePhrase(s){ const q=corePhrase(s); return NATIVE[q.toLowerCase()] || q; }
function corePhrase(s){
  if(/→/.test(s)) return "";
  const parts=s.split(/\s+[\/—·]\s+|(?<=[.!?])\s+/).filter(Boolean);
  const p=parts.find(x=>x.includes("[")) || parts[0];
  const clean=x=>x.replace(/[\[\].!?"]/g,"").replace(/,?\s*(please|thanks)$/i,"").replace(/^(excuse me|sorry|oh no),\s*/i,"").replace(/,/g,"").trim();
  const tidy=w=>w.join(" ").replace(/(\s(a|an|the|my|this|in|of))+$/i,"");   // 끝에 어정쩡하게 남은 말 떼기
  const words=clean(p).split(/\s+/);
  if(words.length<=6) return words.join(" ");
  const chunk=(p.match(/(?:^|\s)\[([^\]]+)\]/)||[])[1];
  if(!chunk) return tidy(words.slice(0,6));
  const len=clean(chunk).split(/\s+/).length, at=clean(p.slice(0,p.indexOf("[")+1)).split(/\s+/).filter(Boolean).length;
  const from=Math.max(0,Math.min(at-1,words.length-6));
  return tidy(words.slice(from,from+Math.max(6,len)));
}
const fill = (s,a) => s.replace("＿＿", `[${a}]`);

document.addEventListener("click",e=>{
  if(e.target.closest("button[data-k]")) return;                                  // 문제 보기 버튼은 엔진이 처리
  const nb=e.target.closest("button.nat"); if(nb) return nativePlay(nb.dataset.q, nb.dataset.full);  // 원어민 재생창
  const r=e.target.closest(".s .r"); if(r){ r.classList.toggle("on"); return; }    // 흐린 글: 보이기/가리기
  const s=e.target.closest("[data-say]"); if(s) speak(s.dataset.say);              // 영어: 소리
});
function hintButton(btn, label){
  btn.onclick=()=>{ const on=document.body.classList.toggle("hint-all");
    btn.textContent = on ? `${label} 모두 가리기` : `${label} 모두 보기`; };
}

// 숭이 (이 사이트 마스코트, 직접 그린 원숭이). mood: hi 보통 / ok 기쁨 / no 아쉬움
function mascot(mood){
  const ink="#3a2618";
  const eyes = mood==="ok"
    ? `<path d="M33 48 Q38 42 43 48" fill="none" stroke="${ink}" stroke-width="3.5" stroke-linecap="round"/><path d="M57 48 Q62 42 67 48" fill="none" stroke="${ink}" stroke-width="3.5" stroke-linecap="round"/>`
    : `<ellipse cx="38" cy="48" rx="4.5" ry="5.5" fill="${ink}"/><ellipse cx="62" cy="48" rx="4.5" ry="5.5" fill="${ink}"/>
       <circle cx="39.5" cy="46" r="1.7" fill="#fff"/><circle cx="63.5" cy="46" r="1.7" fill="#fff"/>`;
  const brows = mood==="no" ? `<path d="M31 40 L43 36" stroke="${ink}" stroke-width="3" stroke-linecap="round"/><path d="M69 40 L57 36" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>` : "";
  const mouth = mood==="ok" ? `<path d="M41 68 Q50 79 59 68 Z" fill="#c0504d"/>`
    : mood==="no" ? `<path d="M43 73 Q50 67 57 73" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>`
    : `<path d="M43 69 Q50 75 57 69" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>`;
  const cheeks = mood==="ok" ? `<ellipse cx="30" cy="62" rx="5.5" ry="3.5" fill="#f4a0a0"/><ellipse cx="70" cy="62" rx="5.5" ry="3.5" fill="#f4a0a0"/>` : "";
  return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <circle cx="13" cy="52" r="12" fill="#8a5a3b"/><circle cx="87" cy="52" r="12" fill="#8a5a3b"/>
    <circle cx="13" cy="52" r="7" fill="#f2b9a0"/><circle cx="87" cy="52" r="7" fill="#f2b9a0"/>
    <circle cx="50" cy="54" r="38" fill="#8a5a3b"/>
    <path d="M44 17 Q50 8 52 18 Q56 11 57 19" fill="none" stroke="#8a5a3b" stroke-width="4" stroke-linecap="round"/>
    <circle cx="38" cy="48" r="14" fill="#f7d9bd"/><circle cx="62" cy="48" r="14" fill="#f7d9bd"/>
    <ellipse cx="50" cy="68" rx="26" ry="18" fill="#f7d9bd"/>
    ${eyes}${brows}${cheeks}
    <ellipse cx="46.5" cy="61" rx="1.8" ry="1.4" fill="${ink}"/><ellipse cx="53.5" cy="61" rx="1.8" ry="1.4" fill="${ink}"/>
    ${mouth}
  </svg>`;
}
const mascotBox = mood => `<span class="mascot">${mascot(mood||"hi")}</span>`;
document.querySelectorAll("[data-mascot]").forEach(el=>el.innerHTML=mascot(el.dataset.mascot||"hi"));

// ───────── 문제 엔진 ─────────
// 문제 하나: k 종류, q 물음, sent 빈칸 문장(＿＿), ko 해석, show 크게 보여줄 말, listen 들려줄 말,
//           a 정답, o 오답 3개, why 해설, kor true면 보기가 한국어, done 정답 뒤 보여줄 문장
function runQuiz(cfg){
  const app=cfg.el, N=cfg.N||15;
  let Q=null;
  function pickSet(){ // 종류가 고루 섞이게
    const by={}; shuffle(cfg.bank).forEach(b=>(by[b.k]=by[b.k]||[]).push(b));
    const out=[]; for(const k in cfg.want) out.push(...(by[k]||[]).slice(0,cfg.want[k]));
    return shuffle(out).slice(0,N);
  }
  function start(list){ Q={list:list.map(b=>({b, opts:shuffle([b.a,...b.o])})), i:0, picked:null, right:0, wrong:[]}; show(); app.scrollIntoView({behavior:"smooth"}); }
  function home(){
    const best=store(cfg.key);
    app.innerHTML=`<h2><span class="n">${cfg.no||"★"}</span>${cfg.title||"헷갈리는 문제 풀기"}</h2>
      <p class="sub">한 번에 ${N}문제. 풀 때마다 바로 정답과 이유를 알려줘요. 숫자키 1~4로도 고를 수 있어요.</p>
      <ul class="kinds">${cfg.intro}</ul>
      <div class="row"><button class="main" id="qgo">문제 풀기 시작</button><a href="${cfg.back||"#pairs"}"><button>${cfg.backLabel||"헷갈리는 짝 먼저 보기"}</button></a></div>
      <p class="best">${best!=null?`최고 점수 ${best} / ${N}`:"아직 기록이 없어요"}</p>`;
    $("#qgo").onclick=()=>start(pickSet());
  }
  const final = b => b.done || (b.sent ? fill(b.sent,b.a) : (b.kor||b.listen ? null : b.a));
  function show(){
    const it=Q.list[Q.i], b=it.b, n=Q.list.length, done=Q.picked!=null, ok=done&&it.opts[Q.picked]===b.a;
    let body=`<p class="ask">${b.q || (b.sent ? "빈칸에 알맞은 말은?" : "")}</p>`;
    if(b.listen) body+=`<div class="listen"><button id="qlisten">🔊 다시 듣기</button></div>${b.ko?`<p class="ko-q">${done?b.ko:"힌트: 소리를 잘 듣고 골라요"}</p>`:""}`;
    if(b.show) body+=`<div class="bigw"${b.show.length>14?' style="font-size:27px"':""}>${hl(b.show)}</div>`;
    if(b.sent) body+=`<div class="sent">${sent(b.sent)}</div><p class="ko-q">${b.ko}</p>`;
    else if(b.ko && !b.listen) body+=`<p class="ko-q">${b.ko}</p>`;
    const wide = !b.kor && it.opts.some(o=>o.length>14);
    const f = final(b);
    app.innerHTML=`<div class="top"><span>${Q.i+1} / ${n} · 맞힘 ${Q.right}</span><button id="qquit" style="font-size:12px;padding:3px 10px">그만하기</button></div>
      <div class="bar"><i style="width:${(Q.i+(done?1:0))/n*100}%"></i></div>
      <span class="tag">${cfg.kinds[b.k]}</span>${body}
      <div class="opts ${wide?"wide":""}">${it.opts.map((o,k)=>{ let c=""; if(done){ if(o===b.a) c="right"; else if(k===Q.picked) c="wrong"; }
        return `<button class="${c}" data-k="${k}" ${done?"disabled":""}><span class="${b.kor?"kt":"pt"}">${o}</span></button>`; }).join("")}</div>
      ${done?`<div class="fb ${ok?"":"no"}" role="status">${mascotBox(ok?"ok":"no")}
        <div><b>${ok?"⭕ 정답! Good job!":"❌ 아쉬워요 — 정답은 "+b.a}</b>
        ${f?`<div>${sent(f)}</div>`:""}<div class="why">${b.why}</div></div></div>
        <div class="next"><button class="main" id="qnext">${Q.i+1<n?"다음 문제":"결과 보기"}</button></div>`:""}`;
    $("#qquit").onclick=()=>{ Q=null; home(); };
    if(b.listen){ $("#qlisten").onclick=()=>speak(b.listen,.75); if(!done) setTimeout(()=>speak(b.listen,.75),250); }
    app.querySelector(".opts").onclick=e=>{ const x=e.target.closest("button[data-k]"); if(x) answer(+x.dataset.k); };
    if(done){ $("#qnext").onclick=next; $("#qnext").focus({preventScroll:true}); }
  }
  function answer(k){
    if(Q.picked!=null) return; Q.picked=k;
    const it=Q.list[Q.i], b=it.b;
    if(it.opts[k]===b.a) Q.right++; else Q.wrong.push({b, mine:it.opts[k]});
    const f=final(b); speak(b.listen || (f?plain(f):""));
    show();
  }
  function next(){ Q.i++; Q.picked=null; if(Q.i>=Q.list.length) result(); else show(); }
  function result(){
    const n=Q.list.length, r=Q.right, rate=r/n;
    if(n===N) store(cfg.key, Math.max(store(cfg.key)||0, r));
    const msg = rate>=.9?"완벽해요! Perfect!":rate>=.7?"잘했어요! 틀린 것만 다시 보면 완벽해요.":"괜찮아요, 헷갈리는 짝을 한 번 더 보고 다시 도전!";
    const qTxt = b => [b.q, b.sent?plain(b.sent):"", b.listen?`(들은 말: ${b.listen})`:"", b.ko&&!b.listen?b.ko:""].filter(Boolean).join(" · ");
    app.innerHTML=`<div class="result">${mascotBox(rate>=.7?"ok":"no")}
      <div class="score">${r}<small> / ${n}</small></div><p><b>${msg}</b></p>
      <div class="center">${Q.wrong.length?`<button class="main" id="qretry">틀린 ${Q.wrong.length}문제 다시</button>`:""}<button id="qagain">새 문제</button><button id="qhome">처음으로</button></div>
      <div class="review">${Q.wrong.length?`<h3>틀린 문제</h3>`+Q.wrong.map(w=>`<div class="rv"><div class="q">${qTxt(w.b)}</div>
        <div>정답 <span class="a">${w.b.a}</span> · 내 답 <span class="a" style="color:var(--bad)">${w.mine}</span></div><div class="q">${w.b.why}</div></div>`).join(""):`<div class="allok">전부 맞았어요! 💮</div>`}</div></div>`;
    if($("#qretry")) $("#qretry").onclick=()=>start(Q.wrong.map(w=>w.b));
    $("#qagain").onclick=()=>start(pickSet());
    $("#qhome").onclick=()=>{ Q=null; home(); };
    app.scrollIntoView({behavior:"smooth"});
  }
  document.addEventListener("keydown",e=>{
    if(!Q||e.ctrlKey||e.metaKey||e.altKey||Q.i>=Q.list.length) return;
    if(Q.picked==null && /^[1-4]$/.test(e.key)){ e.preventDefault(); answer(+e.key-1); }
  });
  home();
}

// 헷갈리는 짝 그리기: a·b = [문장, 해석, 틀린 문장이면 true]
function renderPairs(el, pairs){
  const side = ([j,k,x]) => `<div class="${x?"x":""}">${sent(j,"",x)}<div class="ko">${x?"❌ ":""}${k}</div></div>`;
  el.innerHTML = pairs.map(p=>`<div class="pair"><h3>${p.t}</h3>
    <div class="vs">${side(p.a)}${side(p.b)}</div><div class="tip">💡 ${p.tip}</div></div>`).join("");
}
