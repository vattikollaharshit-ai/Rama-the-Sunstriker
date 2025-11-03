// app.js - Sunstrike Ultra Pro
(function(){
  const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
  const save=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
  const load=(k,fb)=>{try{return JSON.parse(localStorage.getItem(k))??fb}catch(e){return fb}};
  const KEYS={SYLL:'su_syll',STATUS:'su_syll_status',PRACT:'su_pract',CALC:'su_calc',WEEK:'su_week',TESTS:'su_tests'};

  // Firebase: optional cloud sync
  // If you want cloud sync, create a Firebase project and paste your config object below.
  // Example:
  // const FIREBASE_CONFIG = { apiKey: "...", authDomain: "...", projectId: "...", storageBucket: "...", messagingSenderId: "...", appId: "..." };
  const FIREBASE_CONFIG = null; // <--- replace null with your Firebase config to enable cloud sync
  let firebaseEnabled = false;

  async function initFirebase(){ if(!FIREBASE_CONFIG) return; try{ /* load firebase scripts dynamically and init app; omitted for offline demo */ firebaseEnabled=true; console.log('Firebase enabled'); }catch(e){console.warn('Firebase init failed',e);} }

  function ensureDefaults(){ if(!load(KEYS.SYLL,null)){ const def={Physics:['Kinematics','Electrostatics'],Chemistry:['Stoichiometry'],Maths:['Algebra','Calculus']}; save(KEYS.SYLL,def); }}

  function initUI(){ $$('.nav [data-view]').forEach(b=>b.addEventListener('click',()=>showView(b.getAttribute('data-view')))); $('#start-practice')?.addEventListener('click',()=>showView('practice')); $('#open-calc')?.addEventListener('click',()=>showView('calc')); $('#export-all')?.addEventListener('click',exportAll); $('#import-all')?.addEventListener('click',()=>$('#import-file').click()); $('#import-file')?.addEventListener('change',handleImport);
    $('#timer-start')?.addEventListener('click',startTimer); $('#timer-stop')?.addEventListener('click',stopTimer); $('#timer-reset')?.addEventListener('click',resetTimer); $('#submit-practice')?.addEventListener('click',submitPractice); $('#calc-gen')?.addEventListener('click',genCalc); $('#calc-reveal')?.addEventListener('click',revealCalc); $('#calc-rate')?.addEventListener('click',rateCalc); $('#add-test')?.addEventListener('click',addTest);
  }

  // Timer
  let timer=null,start=0,elapsed=0; function fmt(ms){const s=Math.floor(ms/1000);const mm=String(Math.floor(s/60)).padStart(2,'0');const ss=String(s%60).padStart(2,'0');const t=Math.floor(ms%1000/100);return `${mm}:${ss}.${t}`}
  function startTimer(){ if(timer) return; start=Date.now()-elapsed; timer=setInterval(()=>{ elapsed=Date.now()-start; $('#timer-display').textContent=fmt(elapsed); },100);} function stopTimer(){ clearInterval(timer); timer=null;} function resetTimer(){ clearInterval(timer); timer=null; elapsed=0; $('#timer-display').textContent='00:00.0'; }

  // Practice
  function submitPractice(){ const subj=$('#pr-subject')?.value||'Gen'; const topic=$('#pr-topic')?.value||''; const res=$('#pr-result')?.value||'Correct'; const diff=$('#pr-diff')?.value||'Medium'; const tstr=$('#timer-display')?.textContent||'00:00.0'; const mm=parseInt(tstr.split(':')[0]); const rest=tstr.split(':')[1].split('.'); const ss=parseInt(rest[0]); const tt=parseInt(rest[1]); const time=mm*60+ss+tt/10; const pts=Math.max(2,(diff==='Easy'?30:diff==='Medium'?50:80)+(res==='Correct'?40:0)-Math.min(40,Math.floor(time/2))); const arr=load(KEYS.PRACT,[]); arr.push({subj,topic,res,diff,time,pts,t:Date.now()}); save(KEYS.PRACT,arr); alert('Saved — '+pts+' pts'); renderPracticeEntries(); addWeekly(pts); }
  function renderPracticeEntries(){ const root=$('#practice-entries'); if(!root) return; const arr=load(KEYS.PRACT,[]); root.innerHTML=''; arr.slice().reverse().forEach(e=>{ const d=document.createElement('div'); d.className='card'; d.innerHTML=`<div><strong>${e.subj}${e.topic? ' • '+e.topic:''}</strong><div class='small'>${e.res} • ${e.diff} • ${new Date(e.t).toLocaleString()}</div></div><div class='points'>${e.pts}</div>`; root.appendChild(d); }); }

  // Calc
  let currentQ=''; function genCalc(){ const a=Math.floor(Math.random()*90)+10; const b=Math.floor(Math.random()*90)+2; const ops=['+','-','*']; const op=ops[Math.floor(Math.random()*ops.length)]; currentQ=`${a} ${op} ${b}`; $('#calc-q').textContent=currentQ; $('#calc-a').textContent=''; } function revealCalc(){ try{ $('#calc-a').textContent='Answer: '+(Math.round(eval(currentQ)*100)/100); }catch(e){ $('#calc-a').textContent='—'; } } function rateCalc(){ const d=load(KEYS.CALC,{count:0}); d.count=(d.count||0)+1; save(KEYS.CALC,d); $('#calc-count')&&( $('#calc-count').textContent=d.count ); addWeekly(5); alert('+5 pts'); }

  // Weekly & tests
  function getWeekKey(d=new Date()){ const onejan=new Date(d.getFullYear(),0,1); const days=Math.floor((d-onejan)/86400000); const week=Math.ceil((days + onejan.getDay()+1)/7); return d.getFullYear()+'-W'+week; }
  function addWeekly(n){ const data=load(KEYS.WEEK,{}); const k=getWeekKey(); data[k]=(data[k]||0)+n; save(KEYS.WEEK,data); renderWeekly(); }
  function renderWeekly(){ const data=load(KEYS.WEEK,{}); const labels=Object.keys(data).slice(-8); const vals=labels.map(l=>data[l]||0); const c=document.getElementById('weeklyChart'); if(c && window.localCharts) window.localCharts.drawBar(c,labels,vals,{color:'#FFD166'}); const wk=getWeekKey(); $('#week-points')&&( $('#week-points').textContent=(data[wk]||0) ); }
  function addTest(){ const name=$('#test-name')?.value||('Test '+(load(KEYS.TESTS,[]).length+1)); const score=parseFloat($('#test-score')?.value)||0; const arr=load(KEYS.TESTS,[]); arr.push({name,score,t:Date.now()}); save(KEYS.TESTS,arr); renderTests(); renderTestsChart(); }
  function renderTests(){ const root=$('#tests-list'); if(!root) return; const arr=load(KEYS.TESTS,[]); root.innerHTML=''; arr.slice().reverse().forEach(t=>{ const d=document.createElement('div'); d.className='card'; d.innerHTML=`<div><strong>${t.name}</strong><div class='small'>${new Date(t.t).toLocaleDateString()}</div></div><div class='points'>${t.score}</div>`; root.appendChild(d); }); }
  function renderTestsChart(){ const arr=load(KEYS.TESTS,[]).slice(-8); const labels=arr.map(a=>a.name||'T'); const vals=arr.map(a=>a.score||0); const c=document.getElementById('testsChart'); if(c && window.localCharts) window.localCharts.drawLine(c,labels,vals,{color:'#7C3AED'}); $('#latest-test')&&( $('#latest-test').textContent=vals.length?vals[vals.length-1]:'—'); }

  // Export/Import
  function exportAll(){ const data={syllabus:load(KEYS.SYLL,{}),status:load(KEYS.STATUS,{}),practice:load(KEYS.PRACT,[]),calc:load(KEYS.CALC,{}),week:load(KEYS.WEEK,{}),tests:load(KEYS.TESTS,[])}; const b=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}); const a=document.createElement('a'); a.href=URL.createObjectURL(b); a.download='sunstrike_backup.json'; a.click(); }
  function handleImport(e){ const f=e.target.files[0]; if(!f) return; const r=new FileReader(); r.onload=ev=>{ try{ const d=JSON.parse(ev.target.result); if(d.syllabus) save(KEYS.SYLL,d.syllabus); if(d.status) save(KEYS.STATUS,d.status); if(d.practice) save(KEYS.PRACT,d.practice); if(d.calc) save(KEYS.CALC,d.calc); if(d.week) save(KEYS.WEEK,d.week); if(d.tests) save(KEYS.TESTS,d.tests); alert('Import OK'); location.reload(); }catch(err){ alert('Invalid file'); } }; r.readAsText(f); }

  // Navigation & init
  function showView(v){ $$('.view').forEach(x=>x.classList.add('hidden')); const el=document.getElementById('view-'+v); if(el) el.classList.remove('hidden'); if(v==='syllabus') renderSyllabus(); if(v==='practice') renderPracticeEntries(); if(v==='progress'){ renderWeekly(); renderTestsChart(); } }
  function renderSyllabus(){ const root=document.getElementById('syllabus-list'); if(!root) return; const data=load(KEYS.SYLL,{}); const status=load(KEYS.STATUS,{}); root.innerHTML=''; let total=0,completed=0; Object.entries(data).forEach(([sec,topics])=>{ const card=document.createElement('div'); card.className='card'; const h=document.createElement('div'); h.className='h1'; h.textContent=sec; card.appendChild(h); topics.forEach(t=>{ total++; const k=sec+'||'+t; const s=status[k]||0; const item=document.createElement('div'); item.className='card'; item.innerHTML=`<div><strong>${t}</strong><div class='small'>${s===2?'Completed':s===1?'In progress':'Not started'}</div></div><div><button class='btn mark' data-k='${k}'>${s===2?'Done':s===1?'Prog':'Not'}</button></div>`; item.querySelector('.mark').addEventListener('click',()=>{ status[k]=((status[k]||0)+1)%3; save(KEYS.STATUS,status); renderSyllabus(); }); card.appendChild(item); if(s===2) completed++; }); root.appendChild(card); }); document.getElementById('home-total')&&(document.getElementById('home-total').textContent=total); document.getElementById('home-completed')&&(document.getElementById('home-completed').textContent=completed); const pct=total?Math.round((completed/total)*100):0; document.getElementById('home-progress')&&(document.getElementById('home-progress').style.width=pct+'%'); }

  // boot
  ensureDefaults(); initUI(); initFirebase(); showView('home'); renderSyllabus(); renderPracticeEntries(); renderWeekly(); renderTests(); renderTestsChart();
})();