// 문법 단계 공용 틀: 각 단계의 data.js가 lesson({...})을 부르면 페이지 전체를 그려요
// sections: {t 제목, sub 설명, cards:[[제목, 문장, 뜻, 메모]]} 또는 {t, sub, head:[..], rows:[[설명, 문장, 뜻]]}, how 한 줄 정리
const ART = ["a","an","the","안 씀"];
// 정해진 보기 묶음에서 정답만 빼고 오답으로 쓰는 빈칸 문제
const choose = (k, set) => (sent, ko, a, why) => ({k, sent, ko, a, o:set.filter(x=>x!==a), why,
  done: a==="안 씀" ? sent.replace("＿＿ ","") : undefined});

function lesson(L){
  const secs=L.sections.map((s,i)=>`<div class="book" id="s${i+1}">
    <h2><span class="n">${i+1}</span>${s.t}</h2><p class="sub">${s.sub}</p>
    ${s.cards?`<div class="grid">${s.cards.map(([t,ex,ko,d])=>`<div class="card"><div class="m">${t}</div>${sent(ex,ko)}${d?`<div class="d">${d}</div>`:""}</div>`).join("")}</div>`:""}
    ${s.rows?`<table class="t"><tr>${s.head.map(h=>`<th>${h}</th>`).join("")}</tr>${s.rows.map(([r,ex,ko])=>`<tr><td>${r}</td><td>${sent(ex,ko)}</td></tr>`).join("")}</table>`:""}
    ${s.how?`<div class="how">${s.how}</div>`:""}</div>`).join("");
  const n=L.sections.length, no=["①","②","③","④","⑤","⑥"];
  document.querySelector(".wrap").innerHTML=`
  <div class="book"><div class="hello">${mascotBox("hi")}<div><h1>${L.step}단계 · ${L.title}</h1><p class="sub">${L.intro}</p></div></div>
    <div class="tabs">${L.sections.map((s,i)=>`<a href="#s${i+1}"><button>${no[i]} ${s.tab||s.t}</button></a>`).join("")}
      <a href="#pairs"><button>${no[n]} 헷갈리는 짝</button></a><a href="#quiz"><button class="main">${no[n+1]} 헷갈리는 문제 풀기</button></a>
      <button id="hintAll">뜻 모두 보기</button></div></div>
  ${secs}
  <div class="book" id="pairs"><h2><span class="n">${n+1}</span>헷갈리는 짝</h2><p class="sub">줄 그은 문장은 틀린 문장이에요.</p><div id="pairList"></div></div>
  <div class="book" id="quiz"></div>
  <div class="foot"><a href="../${L.prev[0]}/">← ${L.prev[1]}</a> · <a href="../${L.next[0]}/">다음: ${L.next[1]} →</a> · <a href="../">처음으로</a><br>숭이랑 기초 영어 · 기록은 이 기기 브라우저에만 저장돼요</div>`;
  renderPairs($("#pairList"), L.pairs);
  hintButton($("#hintAll"), "뜻");
  runQuiz({el:$("#quiz"), bank:L.bank, key:L.key, no:n+2, kinds:L.kinds, want:L.want,
    intro:L.quizIntro.map(([b,d])=>`<li><b>${b}</b> — ${d}</li>`).join("")});
}
