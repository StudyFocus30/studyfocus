// StudyFocus - final JS: todos + planner + timer (customizable) + progress + motivation
document.addEventListener('DOMContentLoaded', function(){
  // Footer year
  const yearEls = document.querySelectorAll('#year');
  yearEls.forEach(el => el.textContent = new Date().getFullYear());

  // Nav toggle for small screens
  const navToggle = document.querySelector('.nav-toggle');
  const mainNav = document.querySelector('.main-nav');
  if(navToggle){
    navToggle.addEventListener('click', ()=> {
      if(getComputedStyle(mainNav).display === 'none' || mainNav.style.display === '') mainNav.style.display = 'flex';
      else mainNav.style.display = 'none';
    });
  }

  // ----------- TODOS -------------
  const todoInput = document.getElementById('todo-input');
  const addBtn = document.getElementById('add-btn');
  const todoList = document.getElementById('todo-list');
  let todos = JSON.parse(localStorage.getItem('sf_todos')||'[]');

  function renderTodos(){
    if(!todoList) return;
    todoList.innerHTML = '';
    todos.forEach((t, i)=>{
      const li = document.createElement('li');
      const left = document.createElement('div');
      left.style.display='flex'; left.style.alignItems='center'; left.style.gap='8px';
      const chk = document.createElement('input'); chk.type='checkbox'; chk.checked = !!t.done; chk.dataset.i = i; chk.className='todo-check';
      const span = document.createElement('span'); span.textContent = t.text;
      left.appendChild(chk); left.appendChild(span);
      const right = document.createElement('div');
      right.style.display='flex'; right.style.gap='8px';
      const edit = document.createElement('button'); edit.className='btn small'; edit.textContent='Edit'; edit.dataset.i=i;
      const del = document.createElement('button'); del.className='btn small'; del.textContent='Delete'; del.dataset.i=i;
      right.appendChild(edit); right.appendChild(del);
      li.appendChild(left); li.appendChild(right);
      todoList.appendChild(li);
    });
  }

  function saveTodos(){ localStorage.setItem('sf_todos', JSON.stringify(todos)); renderTodos(); updateProgress(); }

  if(addBtn){
    addBtn.addEventListener('click', ()=>{
      const val = todoInput.value.trim();
      if(!val) return;
      todos.push({text: val, done: false});
      todoInput.value='';
      saveTodos();
    });
  }

  if(todoList){
    todoList.addEventListener('click', (e)=>{
      const i = e.target.dataset.i;
      if(e.target.textContent === 'Delete'){
        todos.splice(i,1); saveTodos();
      } else if(e.target.textContent === 'Edit'){
        const newText = prompt('Yangilash:', todos[i].text);
        if(newText!==null){ todos[i].text = newText.trim(); saveTodos(); }
      }
    });
    todoList.addEventListener('change', (e)=>{
      if(e.target.classList.contains('todo-check')){
        const i = e.target.dataset.i; todos[i].done = e.target.checked; saveTodos();
      }
    });
  }
  renderTodos();

  // ----------- PLANNER -------------
  const plannerFormBtn = document.getElementById('planner-add');
  const plannerInput = document.getElementById('planner-input');
  const plannerDay = document.getElementById('planner-day');
  const plannerLists = document.getElementById('planner-lists');
  let planner = JSON.parse(localStorage.getItem('sf_planner')||'[]');

  function renderPlanner(){
    if(!plannerLists) return;
    const days = {};
    planner.forEach(item=>{ if(!days[item.day]) days[item.day]=[]; days[item.day].push(item); });
    const order = ['today','mon','tue','wed','thu','fri','sat','sun'];
    plannerLists.innerHTML='';
    order.forEach(k=>{
      const list = days[k]||[];
      if(list.length){
        const wrap = document.createElement('div'); wrap.className='panel';
        const titleMap = {today:'Bugun', mon:'Dushanba', tue:'Seshanba', wed:'Chorshanba', thu:'Payshanba', fri:'Juma', sat:'Shanba', sun:'Yakshanba'};
        wrap.innerHTML = `<h3>${titleMap[k]||k}</h3><ul class="list"></ul>`;
        const ul = wrap.querySelector('ul');
        list.forEach(item=>{
          const li = document.createElement('li');
          li.innerHTML = `<label><input type="checkbox" ${item.done?'checked':''} data-id="${item.id}" class="planner-check"> <span>${escapeHtml(item.title)}</span></label> <div><button class="btn small edit" data-id="${item.id}">Edit</button> <button class="btn small del" data-id="${item.id}">Delete</button></div>`;
          ul.appendChild(li);
        });
        plannerLists.appendChild(wrap);
      }
    });
  }

  function savePlanner(){ localStorage.setItem('sf_planner', JSON.stringify(planner)); renderPlanner(); updateProgress(); }

  if(plannerFormBtn){
    plannerFormBtn.addEventListener('click', ()=>{
      const title = plannerInput.value.trim(); const day = plannerDay.value;
      if(!title) return;
      planner.push({id:Date.now(), title, day, done:false});
      plannerInput.value=''; savePlanner();
    });
  }

  if(plannerLists){
    plannerLists.addEventListener('click', (e)=>{
      const id = e.target.dataset.id;
      if(!id) return;
      if(e.target.classList.contains('del')){
        planner = planner.filter(x=>String(x.id)!==String(id)); savePlanner();
      } else if(e.target.classList.contains('edit')){
        const item = planner.find(x=>String(x.id)===String(id));
        const newT = prompt('Yangilash:', item.title);
        if(newT!==null){ item.title=newT.trim(); savePlanner(); }
      }
    });
    plannerLists.addEventListener('change', (e)=>{
      if(e.target.classList.contains('planner-check')){
        const id = e.target.dataset.id; const item = planner.find(x=>String(x.id)===String(id)); if(item){ item.done = e.target.checked; savePlanner(); }
      }
    });
  }
  renderPlanner();

  // ----------- PROGRESS -------------
  function updateProgress(){
    const p = JSON.parse(localStorage.getItem('sf_planner')||'[]');
    const t = JSON.parse(localStorage.getItem('sf_todos')||'[]');
    const plannerRatio = p.length ? p.filter(x=>x.done).length / p.length : 0;
    const todoRatio = t.length ? t.filter(x=>x.done).length / t.length : 0;
    const percent = Math.round(((plannerRatio + todoRatio) / ((p.length||t.length)?2:1)) * 100);
    const fills = document.querySelectorAll('.progress-fill');
    const texts = document.querySelectorAll('#home-progress-percent, #progress-percent');
    fills.forEach(f=> f.style.width = percent + '%');
    texts.forEach(tx => tx.textContent = percent + '%');
  }
  updateProgress();

  const resetProgressBtn = document.getElementById('reset-progress');
  if(resetProgressBtn){
    resetProgressBtn.addEventListener('click', ()=>{
      if(confirm('Progressni tiklamoqchimisiz?')){
        planner = planner.map(x=>({...x,done:false}));
        todos = todos.map(x=>({...x,done:false}));
        savePlanner(); saveTodos();
      }
    });
  }

  // ----------- TIMER -------------
  const startBtn = document.getElementById('start-timer');
  const pauseBtn = document.getElementById('pause-timer');
  const resetBtn = document.getElementById('reset-timer');
  const minEl = document.getElementById('timer-min');
  const secEl = document.getElementById('timer-sec');
  const customMinInput = document.getElementById('custom-min');
  const applyMinBtn = document.getElementById('apply-min');
  let timerInterval = null;
  let savedMinutes = parseInt(localStorage.getItem('sf_timer_minutes')||'25',10);
  let remaining = savedMinutes * 60;

  function updateTimerDisplay(){
    const m = Math.floor(remaining/60); const s = remaining%60;
    if(minEl) minEl.textContent = String(m).padStart(2,'0');
    if(secEl) secEl.textContent = String(s).padStart(2,'0');
  }
  if(customMinInput) customMinInput.value = savedMinutes;
  if(applyMinBtn){
    applyMinBtn.addEventListener('click', ()=>{
      const val = parseInt(customMinInput.value,10);
      if(!isNaN(val) && val>0){
        savedMinutes = val;
        localStorage.setItem('sf_timer_minutes', String(savedMinutes));
        remaining = savedMinutes * 60;
        updateTimerDisplay();
        alert('Saqlandi: ' + savedMinutes + ' daqiqa');
      } else alert('Iltimos musbat son kiriting.');
    });
  }

  function playBeep(){
    try{
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const o = ctx.createOscillator(); const g = ctx.createGain();
      o.type='sine'; o.frequency.value=880; o.connect(g); g.connect(ctx.destination); g.gain.value=0.05;
      o.start(); setTimeout(()=>{ o.stop(); ctx.close(); }, 600);
    }catch(e){ console.log('Audio error', e); }
  }

  if(startBtn){
    startBtn.addEventListener('click', ()=>{
      if(timerInterval) return;
      timerInterval = setInterval(()=>{
        remaining--;
        if(remaining<=0){ clearInterval(timerInterval); timerInterval=null; playBeep(); alert('Taymer tugadi!'); remaining = savedMinutes * 60; updateTimerDisplay(); }
        updateTimerDisplay();
      },1000);
    });
  }
  if(pauseBtn){ pauseBtn.addEventListener('click', ()=>{ if(timerInterval){ clearInterval(timerInterval); timerInterval=null; } }); }
  if(resetBtn){ resetBtn.addEventListener('click', ()=>{ if(timerInterval){ clearInterval(timerInterval); timerInterval=null; } remaining = savedMinutes * 60; updateTimerDisplay(); }); }
  updateTimerDisplay();

  // ----------- MOTIVATION -------------
  const quotes = [
    "Har kuni kichik bir qadam katta o'zgarishga olib keladi.",
    "Tizimli o'rganish — muvaffaqiyatning siri.",
    "Bugun qilingan ish — kelajak uchun sarmoya.",
    "Xatoliklar — o'qish jarayonining bir qismi.",
    "Ko'p mehnat va sabr — natijani beradi."
  ];
  const quoteEl = document.getElementById('quote');
  const newQuoteBtn = document.getElementById('new-quote');
  function setRandomQuote(){ if(quoteEl) quoteEl.textContent = quotes[Math.floor(Math.random()*quotes.length)]; }
  if(newQuoteBtn) newQuoteBtn.addEventListener('click', setRandomQuote);
  setRandomQuote();

  // helper
  function escapeHtml(s){ return String(s).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }

  // make sure initial render and storage sync
  renderTodos(); renderPlanner(); updateProgress();
});
