// Neutral notice + dynamic quiz + timer + neon bg
(() => {
  // URL params
  const qs = new URLSearchParams(location.search);
  const name = qs.get('name') || 'Участник';
  const assessor = qs.get('assessor') || 'оценка';
  const requestedTotal = Math.max(1, Number(qs.get('q_total') || 10)); // сколько вопросов просим
  const limitMin = Number(qs.get('limit') || 0); // 0 = без лимита

  // Bind
  const $ = id => document.getElementById(id);
  const userEl = $('user'); const caseEl = $('case'); const leadCount = $('leadCount');
  const notice = $('notice'); const acceptBtn = $('acceptRules'); const agreeChk = $('agreeChk'); const limitText = $('limitText');
  const start = $('start'); const quiz = $('quiz'); const result = $('result');
  const beginBtn = $('begin'); const nextBtn = $('next');
  const qnum = $('qnum'); const bar = $('bar'); const qtext = $('qtext'); const answers = $('answers');
  const errorsEl = $('errors'); const scoreEl = $('score'); const totalEl = $('q_total');
  const share = $('share'); const tleftEl = $('tleft'); const yearEl = $('year');
  const finalTitle = $('finalTitle'); const finalSummary = $('finalSummary');

  yearEl.textContent = new Date().getFullYear();
  userEl.textContent = name; caseEl.textContent = assessor;
  leadCount.textContent = requestedTotal;
  limitText.textContent = limitMin > 0 ? `${limitMin} мин` : 'без ограничения';

  // --- Notice gating ---
  agreeChk.addEventListener('change', () => { acceptBtn.disabled = !agreeChk.checked; });
  acceptBtn.addEventListener('click', () => { notice.classList.remove('show'); beginBtn.disabled = false; beginBtn.focus(); });

  // --- Questions pool ---
  const POOL = [
    {q:'HTTP — это протокол какого уровня модели OSI?', a:['Прикладного','Канального','Транспортного'], correct:0},
    {q:'Какой код состояния означает «ОК»?', a:['404','200','500'], correct:1},
    {q:'Сколько бит в одном байте?', a:['8','16','32'], correct:0},
    {q:'Команда Git для создания ветки?', a:['git branch feature','git new','git fork'], correct:0},
    {q:'CSS свойство для Flex‑контейнера?', a:['display:flex','position:flex','flex:container'], correct:0},
    {q:'JS: typeof null → ?', a:['"object"','"null"','"undefined"'], correct:0},
    {q:'SQL: выбор всех столбцов?', a:['SELECT * FROM table;','GET ALL table;','FETCH table ALL;'], correct:0},
    {q:'CDN — это…', a:['Сеть доставки контента','Локальная БД','Тип шифрования'], correct:0},
    {q:'Формат цвета в CSS?', a:['rgb/rgba','ycbcr','lab-only'], correct:0},
    {q:'Тег заголовка первого уровня?', a:['<header>','<h1>','<title>'], correct:1},
    {q:'Порт по умолчанию у HTTPS?', a:['443','80','22'], correct:0},
    {q:'Команда для просмотра состояния в Git?', a:['git status','git state','git info'], correct:0},
    {q:'Какая БД относится к NoSQL?', a:['MongoDB','PostgreSQL','SQLite'], correct:0},
    {q:'Как подключить внешний CSS?', a:['<link rel="stylesheet" href="...">','<style src="...">','<script href="...">'], correct:0},
    {q:'Что делает Array.map в JS?', a:['Возвращает новый массив','Изменяет исходный','Сортирует'], correct:0}
  ];
  const N = Math.min(requestedTotal, POOL.length);
  const QUESTIONS = shuffle(POOL).slice(0, N);

  // --- Quiz runtime ---
  let i = 0, errors = 0, tickId = null, deadline = null;
  function render(){
    qnum.textContent = `Вопрос ${i+1}/${N}`;
    bar.style.width = ((i)/N*100)+'%';
    const cur = QUESTIONS[i];
    qtext.textContent = cur.q;
    answers.innerHTML = '';
    cur.a.forEach((t, idx) => {
      const id = `opt_${i}_${idx}`;
      const label = document.createElement('label');
      label.innerHTML = `<input type="radio" name="a" value="${idx}" aria-labelledby="${id}"><span id="${id}">${t}</span>`;
      answers.appendChild(label);
    });
  }
  function pick(){ const el = answers.querySelector('input[name="a"]:checked'); return el ? Number(el.value) : null; }

  beginBtn.addEventListener('click', () => {
    start.classList.add('hidden'); quiz.classList.remove('hidden'); render();
    if (limitMin > 0){ deadline = Date.now() + limitMin*60*1000; tickId = setInterval(tick, 250); }
  });

  nextBtn.addEventListener('click', () => {
    const p = pick(); if (p==null){ nextBtn.classList.add('shake'); setTimeout(()=>nextBtn.classList.remove('shake'), 280); return; }
    if (p !== QUESTIONS[i].correct) errors++;
    i++; if (i< N){ render(); return; }
    finish();
  });

  function tick(){
    const left = Math.max(0, deadline - Date.now());
    const mm = String(Math.floor(left/60000)).padStart(2,'0');
    const ss = String(Math.floor((left%60000)/1000)).padStart(2,'0');
    tleftEl.textContent = `${mm}:${ss}`;
    if (left <= 0){ clearInterval(tickId); finish(); }
  }

  function finish(){
    quiz.classList.add('hidden'); result.classList.remove('hidden');
    totalEl.textContent = N; errorsEl.textContent = errors;
    const score = Math.round(100*(N-errors)/N); scoreEl.textContent = score + '%';
    finalTitle.textContent = 'Тестирование завершено, результат ' + (score >= 85 ? 'отличный' : score >= 60 ? 'удовлетворительный' : 'ниже порога');
    finalSummary.textContent = 'Сформировано автоматически по вашим ответам.';

    const url = new URL(location.href); url.searchParams.set('q_total', String(N)); url.searchParams.set('errors', String(errors));
    share.href = url.toString();
    share.addEventListener('click', (e)=>{ e.preventDefault(); navigator.clipboard?.writeText(url.toString()); share.textContent='Скопировано'; setTimeout(()=>share.textContent='Скопировать ссылку с результатом',1200); });
  }

  // helpers
  function shuffle(a){ const arr=a.slice(); for(let j=arr.length-1;j>0;j--){ const k=Math.floor(Math.random()*(j+1)); [arr[j],arr[k]]=[arr[k],arr[j]];} return arr; }

  // Neon grid background
  const canvas = document.getElementById('fx'); const ctx = canvas.getContext('2d'); const DPR = Math.min(2, window.devicePixelRatio||1);
  function resize(){ canvas.width = innerWidth*DPR; canvas.height = innerHeight*DPR; } window.addEventListener('resize', resize); resize();
  let t = 0; (function loop(){ t+=0.01; const w=canvas.width,h=canvas.height; ctx.clearRect(0,0,w,h); ctx.save(); ctx.globalAlpha = .6;
    const cols=24,rows=14; for(let y=0;y<=rows;y++){ const yy=h*(y/rows);
      for(let x=0;x<=cols;x++){ const xx=w*(x/cols); const osc=Math.sin((x+y+t)*0.7)*3; const gx=xx+osc*DPR, gy=yy+osc*DPR;
        if(x<cols){ const nx=w*((x+1)/cols); gradLine(ctx,gx,gy,nx+Math.sin((x+1+y+t)*0.7)*3*DPR,gy); }
        if(y<rows){ const ny=h*((y+1)/rows); gradLine(ctx,gx,gy,gx,ny+Math.sin((x+y+1+t)*0.7)*3*DPR); } } } ctx.restore(); requestAnimationFrame(loop); })();
  function gradLine(c,x1,y1,x2,y2){ const g=c.createLinearGradient(x1,y1,x2,y2); g.addColorStop(0,'rgba(0,255,163,0.12)'); g.addColorStop(1,'rgba(0,212,255,0.10)'); c.strokeStyle=g; c.lineWidth=1; c.beginPath(); c.moveTo(x1,y1); c.lineTo(x2,y2); c.stroke(); }
})();