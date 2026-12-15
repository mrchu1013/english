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
const sent = (s, hint) => `<span class="s" data-say="${attr(plain(s))}"><span class="h">${hl(s)}</span>${hint?`<span class="r">${hint}</span>`:""}</span>`;
const fill = (s,a) => s.replace("＿＿", `[${a}]`);

document.addEventListener("click",e=>{
  if(e.target.closest("button[data-k]")) return;                                  // 문제 보기 버튼은 엔진이 처리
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
  const side = ([j,k,x]) => `<div class="${x?"x":""}">${sent(j)}<div class="ko">${x?"❌ ":""}${k}</div></div>`;
  el.innerHTML = pairs.map(p=>`<div class="pair"><h3>${p.t}</h3>
    <div class="vs">${side(p.a)}${side(p.b)}</div><div class="tip">💡 ${p.tip}</div></div>`).join("");
}
