(() => {
'use strict';
const KEY='mission2027.v1', NK='mission2027.notice', UPDATED='28 December 2026',
/* Shown on the privacy and terms pages */
OWNER='Nishant', CONTACT='nishantchaudhary7557@gmail.com',
$=(s,r=document)=>r.querySelector(s);
const PAGE=$('#app').dataset.page;
const blank=()=>({settings:{name:'',theme:'auto',accent:'#3d5afe',weekStart:1,sound:true},habits:[],logs:{},journal:{},goals:[],focus:[]});
let memory=null, saveOK=true;
function load(){try{const r=localStorage.getItem(KEY);if(r)return Object.assign(blank(),JSON.parse(r))}catch(e){saveOK=false}return memory||blank()}
let S=load();
function save(){memory=S;try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast('Could not save on this device. Storage is blocked or full.')}}

/* ---------- helpers ---------- */
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const key=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const date=k=>{const [y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d)};
const add=(k,n)=>{const d=date(k);d.setDate(d.getDate()+n);return key(d)};
const today=()=>key(new Date());
const fmt=(k,o={day:'numeric',month:'short'})=>date(k).toLocaleDateString('en-IN',o);
const DAYS=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const CATS=['Health','Study','Career','Fitness','Mind','Money','Personal'];
const COLORS=['#3d5afe','#12936b','#e8650f','#cf3654','#8b5cf6','#0891b2','#ca8a04'];
const MOODS=['😞','😕','😐','🙂','😄'];

/* ---------- habit logic ---------- */
const active=()=>S.habits.filter(h=>!h.archived);
const log=(k,id)=>(S.logs[k]||{})[id]||{};
function startOf(h){let s=h.created;for(const k in S.logs)if(S.logs[k][h.id]&&k<s)s=k;return s}
const due=(h,k,st=startOf(h))=>k>=st&&h.days.includes(date(k).getDay());
const isDone=(h,k)=>!!log(k,h.id).done;
function setVal(h,k,v){const day=S.logs[k]||(S.logs[k]={});const target=h.type==='count'?h.target:1;v=Math.max(0,v);day[h.id]={v,done:v>=target};save()}
function skip(h,k){const day=S.logs[k]||(S.logs[k]={});if(day[h.id]?.skip)delete day[h.id];else day[h.id]={skip:true,v:0,done:false};save()}
function streaks(h){const st=startOf(h),t=today();let cur=0,best=0,run=0;
  for(let k=st;k<=t;k=add(k,1)){if(!due(h,k,st))continue;const l=log(k,h.id);if(l.skip)continue;
    if(l.done){run++;best=Math.max(best,run)}else if(k!==t)run=0}
  cur=run;return{cur,best}}
function dayStat(k,list=active()){let n=0,d=0;for(const h of list){if(!due(h,k)||log(k,h.id).skip)continue;n++;if(isDone(h,k))d++}return{n,d,p:n?Math.round(d/n*100):0}}
function rate(days,list=active()){let n=0,d=0;for(let i=0;i<days;i++){const s=dayStat(add(today(),-i),list);n+=s.n;d+=s.d}return n?Math.round(d/n*100):0}
function firstDay(){let f=today();for(const h of S.habits){const s=startOf(h);if(s<f)f=s}return f}
function totals(){let done=0,perfect=0;for(const k in S.logs)for(const id in S.logs[k])if(S.logs[k][id].done)done++;
  for(let k=firstDay();k<=today();k=add(k,1)){const s=dayStat(k);if(s.n&&s.d===s.n)perfect++}
  const mins=S.focus.reduce((a,f)=>a+f.min,0),entries=Object.keys(S.journal).length,
  ms=S.goals.reduce((a,g)=>a+g.ms.filter(m=>m.done).length,0),
  best=S.habits.reduce((a,h)=>Math.max(a,streaks(h).best),0);
  const xp=done*10+perfect*25+mins+entries*5+ms*30,level=Math.floor(Math.sqrt(xp/100))+1;
  return{done,perfect,mins,entries,ms,best,xp,level,lo:(level-1)**2*100,hi:level**2*100}}
function badges(){const t=totals();return[
 ['🚀','Lift off','Complete your first habit',t.done,1],['🔥','On fire','Reach a 7 day streak',t.best,7],
 ['⚡','Unstoppable','Reach a 30 day streak',t.best,30],['👑','Legend','Reach a 100 day streak',t.best,100],
 ['💯','Perfect day','Finish every habit in a day',t.perfect,1],['🏆','Perfect month','30 perfect days',t.perfect,30],
 ['✅','Century','100 completions',t.done,100],['🌟','Thousand','1,000 completions',t.done,1000],
 ['⏱️','Deep work','100 focus minutes',t.mins,100],['🧠','Focus master','1,000 focus minutes',t.mins,1000],
 ['📔','Reflective','7 journal entries',t.entries,7],['🎯','Milestone maker','10 goal milestones',t.ms,10]]}

/* ---------- ui ---------- */
function toast(m){const t=document.createElement('div');t.className='toast';t.setAttribute('role','status');t.textContent=m;document.body.append(t);setTimeout(()=>t.remove(),2600)}
function confetti(){for(let i=0;i<70;i++){const c=document.createElement('i');c.className='conf';c.style.left=Math.random()*100+'vw';c.style.background=COLORS[i%7];c.style.animationDelay=Math.random()*.4+'s';document.body.append(c);setTimeout(()=>c.remove(),2500)}}
function beep(f=660,d=.12){if(!S.settings.sound)return;try{const a=new AudioContext(),o=a.createOscillator(),g=a.createGain();o.frequency.value=f;g.gain.value=.07;o.connect(g).connect(a.destination);o.start();o.stop(a.currentTime+d);o.onended=()=>a.close()}catch(e){}}
function modal(html,wire){closeModal();const m=document.createElement('div');m.className='modal';m.innerHTML='<div role="dialog" aria-modal="true">'+html+'</div>';m.onclick=e=>{if(e.target===m||e.target.closest('[data-close]'))closeModal()};document.body.append(m);wire?.(m);m.querySelector('input,button')?.focus()}
const closeModal=()=>$('.modal')?.remove();
function ask(msg,yes){modal(`<h2>${esc(msg)}</h2><div class="row"><button class="btn pri" id="yes">Yes, continue</button><button class="btn" data-close>Cancel</button></div>`,m=>$('#yes',m).onclick=()=>{closeModal();yes()})}
const head=(t,sub,actions='')=>`<header><div><h1>${t}</h1><p class="sub">${sub}</p></div><div class="row">${actions}</div></header>`;
const card=(body,c='')=>`<section class="card ${c}">${body}</section>`;
const stat=(l,v,s='')=>card(`<div class="label">${l}</div><div class="num">${v}</div><div class="label">${s}</div>`,'c3');
function barChart(vals,labels){const w=560,h=170,bw=(w-30)/vals.length;return `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="Completion percentage chart">${[0,50,100].map(v=>`<line x1="30" x2="${w}" y1="${140-v*1.25}" y2="${140-v*1.25}" stroke="var(--line)"/><text x="0" y="${144-v*1.25}">${v}%</text>`).join('')}${vals.map((v,i)=>`<rect x="${30+i*bw+bw*.18}" y="${140-v*1.25}" width="${bw*.64}" height="${v*1.25}" rx="3" fill="var(--accent)"><title>${labels[i]}: ${v}%</title></rect>${vals.length<=12||i%5===0?`<text x="${30+i*bw+bw/2}" y="160" text-anchor="middle">${labels[i]}</text>`:''}`).join('')}</svg>`}
function heat(list=active(),weeks=53){const t=today();let k=add(t,-(weeks-1)*7-date(t).getDay()),h='';for(;k<=t;k=add(k,1)){const s=dayStat(k,list);h+=`<i title="${fmt(k)}: ${s.d}/${s.n}"${s.d?` style="background:color-mix(in srgb,var(--good) ${25+s.p*.75}%,var(--soft))"`:''}></i>`}return `<div class="scroll heatwrap"><div class="heat">${h}</div></div>`}
function habitRow(h,k){const l=log(k,h.id),s=streaks(h);return `<div class="habit ${l.done?'done-t':''}"><div class="ic" style="background:${h.color}22">${esc(h.icon)}</div>
<div class="grow"><strong>${esc(h.name)}</strong><small>${esc(h.cat)} · ${esc(h.time)} · 🔥 ${s.cur}${h.type==='count'?` · ${l.v||0}/${h.target} ${esc(h.unit)}`:''}${l.skip?' · skipped':''}</small></div>
<button class="btn sm" data-act="skip" data-id="${h.id}" data-d="${k}" title="Rest day, keeps your streak">${l.skip?'Unskip':'Skip'}</button>
${h.type==='count'?`<button class="btn sm" data-act="dec" data-id="${h.id}" data-d="${k}" aria-label="Decrease">−</button><button class="check ${l.done?'done':''}" data-act="inc" data-id="${h.id}" data-d="${k}" aria-label="Add one to ${esc(h.name)}">${l.done?'✓':'+'}</button>`:`<button class="check ${l.done?'done':''}" data-act="toggle" data-id="${h.id}" data-d="${k}" aria-pressed="${!!l.done}" aria-label="Mark ${esc(h.name)}">${l.done?'✓':''}</button>`}</div>`}

/* ---------- habit form ---------- */
const TEMPLATES=[['💧','Drink water','Health','count',8,'glasses'],['💻','Code for 1 hour','Career','check'],['🧩','Solve DSA problems','Study','count',2,'problems'],['📚','Read','Mind','count',20,'pages'],['🏃','Exercise','Fitness','check'],['🧘','Meditate','Mind','check'],['😴','Sleep by 11 pm','Health','check'],['💰','Track expenses','Money','check']];
const make=t=>({id:uid(),icon:t[0],name:t[1],cat:t[2],type:t[3],target:t[4]||1,unit:t[5]||'',color:COLORS[S.habits.length%7],days:[0,1,2,3,4,5,6],time:'Anytime',reminder:'',created:today(),archived:false});
function habitForm(h){const n=h||make(['⭐','','Personal','check']);
const opt=(a,v)=>a.map(x=>`<option ${x===v?'selected':''}>${x}</option>`).join('');
modal(`<h2>${h?'Edit habit':'New habit'}</h2>${h?'':`<div class="row" style="margin-bottom:12px">${TEMPLATES.map((t,i)=>`<button type="button" class="btn sm" data-t="${i}">${t[0]} ${t[1]}</button>`).join('')}</div>`}
<form class="form"><label>Name<input id="f-name" required maxlength="60" value="${esc(n.name)}"></label>
<label>Icon (any emoji)<input id="f-icon" maxlength="4" value="${esc(n.icon)}"></label>
<label>Colour<input id="f-color" type="color" value="${n.color}"></label>
<label>Category<select id="f-cat">${opt(CATS,n.cat)}</select></label>
<label>Time of day<select id="f-time">${opt(['Anytime','Morning','Afternoon','Evening'],n.time)}</select></label>
<label>Tracking<select id="f-type"><option value="check" ${n.type==='check'?'selected':''}>Done / not done</option><option value="count" ${n.type==='count'?'selected':''}>Count to a target</option></select></label>
<label>Daily target (count only)<input id="f-target" type="number" min="1" value="${n.target}"></label>
<label>Unit (count only)<input id="f-unit" value="${esc(n.unit)}" placeholder="pages, minutes, glasses"></label>
<label>Reminder time (while the app is open)<input id="f-rem" type="time" value="${n.reminder}"></label>
<div class="row">${DAYS.map((d,i)=>`<label class="row" style="display:flex"><input type="checkbox" name="day" value="${i}" ${n.days.includes(i)?'checked':''}>${d}</label>`).join('')}</div>
<div class="row"><button class="btn pri">Save habit</button><button type="button" class="btn" data-close>Cancel</button></div></form>`,m=>{
m.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{const t=TEMPLATES[b.dataset.t];$('#f-name',m).value=t[1];$('#f-icon',m).value=t[0];$('#f-cat',m).value=t[2];$('#f-type',m).value=t[3];$('#f-target',m).value=t[4]||1;$('#f-unit',m).value=t[5]||''});
$('form',m).onsubmit=e=>{e.preventDefault();const v=id=>$('#f-'+id,m).value,days=[...m.querySelectorAll('[name=day]:checked')].map(x=>+x.value);
if(!v('name').trim())return toast('Give the habit a name.');if(!days.length)return toast('Pick at least one day.');
Object.assign(n,{name:v('name').trim(),icon:v('icon')||'⭐',color:v('color'),cat:v('cat'),time:v('time'),type:v('type'),target:Math.max(1,+v('target')||1),unit:v('unit'),reminder:v('rem'),days});
if(!h)S.habits.push(n);save();closeModal();render();toast(h?'Habit updated':'Habit added')}})}


/* ---------- pages ---------- */
let month=today().slice(0,7), sel=today(), filter='All', query='';
const QUOTES=['Small steps every day add up to big results.','Show up today. Momentum does the rest.','You do not need a perfect day, only a finished one.','Discipline is a promise kept to yourself.','Start before you feel ready.','Protect the streak, forgive the slip.','One more rep, one more page, one more commit.'];
const P={
dashboard(){const t=today(),s=dayStat(t),x=totals(),now=new Date(),h=now.getHours(),list=active().filter(a=>due(a,t));
 const y=now.getFullYear(),target=y<2027?new Date(2027,0,1):new Date(2028,0,1),ms=Math.max(0,target-now),left=[Math.floor(ms/864e5),Math.floor(ms/36e5)%24,Math.floor(ms/6e4)%60];
 const week=[...Array(7)].map((_,i)=>add(t,i-6));
 return head(`Good ${h<12?'morning':h<17?'afternoon':'evening'}${S.settings.name?', '+esc(S.settings.name):''}`,now.toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'}),'<button class="btn pri" data-act="new">+ New habit</button>')+
 `<div class="grid">${card(`<div><div class="label">${y<2027?'Mission 2027 starts in':'Time left in Mission 2027'}</div><div class="count">${['days','hours','min'].map((l,i)=>`<div><div class="num">${left[i]}</div><div class="label">${l}</div></div>`).join('')}</div><p class="sub">“${QUOTES[now.getDay()]}”</p></div><div class="ring" style="--p:${s.p}"><div><div><div class="num">${s.p}%</div><div class="label">${s.d}/${s.n} today</div></div></div></div>`,'hero')}</div>
<div class="grid">${stat('Best streak','🔥 '+x.best,'days')}${stat('7 day rate',rate(7)+'%','30 days: '+rate(30)+'%')}${stat('Perfect days',x.perfect,x.done+' completions')}${card(`<div class="label">Level ${x.level}</div><div class="num">${x.xp} XP</div><div class="bar"><i style="width:${(x.xp-x.lo)/(x.hi-x.lo)*100}%"></i></div><div class="label">${x.hi-x.xp} XP to next level</div>`,'c3')}</div>
<div class="grid">${card('<h2>Today’s habits</h2>'+(list.length?list.map(a=>habitRow(a,t)).join(''):`<div class="empty">${active().length?'Nothing scheduled today. Enjoy the rest.':'Add your first habit to begin.'}<br><br><button class="btn pri" data-act="new">+ New habit</button></div>`),'c8')}
${card(`<h2>Last 7 days</h2>${barChart(week.map(k=>dayStat(k).p),week.map(k=>DAYS[date(k).getDay()]))}<h2 style="margin-top:18px">How do you feel?</h2><div class="row">${MOODS.map((m,i)=>`<button class="btn ${S.journal[t]?.mood===i?'on':''}" data-act="mood" data-id="${i}" aria-label="Mood ${i+1} of 5">${m}</button>`).join('')}</div>
<h2 style="margin-top:18px">Goals</h2>${S.goals.slice(0,3).map(g=>`<div>${esc(g.title)}<div class="bar"><i style="width:${prog(g)}%"></i></div></div>`).join('')||'<a href="goals.html">Set your first goal</a>'}`,'c4')}</div>
<div class="grid">${card('<h2>Consistency map</h2>'+heat())}</div>`},
habits(){const list=S.habits.filter(h=>(filter==='Archived'?h.archived:!h.archived&&(filter==='All'||h.cat===filter))&&h.name.toLowerCase().includes(query.toLowerCase()));
 return head('Habits',active().length+' active','<button class="btn pri" data-act="new">+ New habit</button>')+
 `<div class="row" style="margin-bottom:14px"><input id="search" placeholder="Search habits" value="${esc(query)}" style="max-width:240px">${['All',...CATS,'Archived'].map(c=>`<button class="btn sm ${filter===c?'on':''}" data-act="filter" data-id="${c}">${c}</button>`).join('')}</div>
 <div class="grid">${list.map(h=>{const s=streaks(h),r=rate(30,[h]);return card(`<div class="habit"><div class="ic" style="background:${h.color}22">${esc(h.icon)}</div><div class="grow"><strong>${esc(h.name)}</strong><small>${esc(h.cat)} · ${h.days.length===7?'Every day':h.days.map(d=>DAYS[d]).join(', ')}</small></div></div>
 <div class="row"><span class="chip">🔥 ${s.cur} now</span><span class="chip">Best ${s.best}</span><span class="chip">${r}% in 30 days</span></div><div class="bar" style="margin:12px 0"><i style="width:${r}%;background:${h.color}"></i></div>
 <div class="row">${[['edit','Edit'],['up','↑ Move up'],['arch',h.archived?'Restore':'Archive'],['del','Delete']].map(a=>`<button class="btn sm ${a[0]==='del'?'danger':''}" data-act="${a[0]}" data-id="${h.id}">${a[1]}</button>`).join('')}</div>`,'c4')}).join('')||card('<div class="empty">No habits here yet.</div>')}</div>`},
calendar(){const first=date(month+'-01'),days=new Date(first.getFullYear(),first.getMonth()+1,0).getDate(),ws=S.settings.weekStart,pad=(first.getDay()-ws+7)%7;
 let cells=[...Array(7)].map((_,i)=>`<div class="label" style="text-align:center">${DAYS[(i+ws)%7]}</div>`).join('')+'<div></div>'.repeat(pad);
 for(let d=1;d<=days;d++){const k=month+'-'+String(d).padStart(2,'0'),s=dayStat(k);cells+=`<button class="${k===today()?'today':''} ${k===sel?'sel':''}" data-act="day" data-id="${k}" ${k>today()?'disabled':''} ${s.d?`style="background:color-mix(in srgb,var(--good) ${12+s.p*.4}%,var(--card))"`:''}><b>${d}</b><small>${s.n&&k<=today()?s.d+'/'+s.n:''}</small></button>`}
 const list=active().filter(h=>due(h,sel)||h.days.includes(date(sel).getDay()));
 return head('Calendar','Tap any past day to fill in what you did','<button class="btn" data-act="prev">← Prev</button><button class="btn" data-act="now">Today</button><button class="btn" data-act="next">Next →</button>')+
 `<div class="grid">${card(`<h2>${first.toLocaleDateString('en-IN',{month:'long',year:'numeric'})}</h2><div class="cal">${cells}</div>`,'c6')}${card(`<h2>${fmt(sel,{weekday:'long',day:'numeric',month:'long'})}</h2>`+(list.map(h=>habitRow(h,sel)).join('')||'<div class="empty">No habits scheduled.</div>'),'c6')}</div>`},
analytics(){const t=today(),last=[...Array(30)].map((_,i)=>add(t,i-29)),f=firstDay();
 const wd=DAYS.map((_,w)=>{let n=0,d=0;for(let k=f;k<=t;k=add(k,1))if(date(k).getDay()===w){const s=dayStat(k);n+=s.n;d+=s.d}return n?Math.round(d/n*100):0});
 const hs=active().map(h=>({h,r:rate(30,[h]),...streaks(h)})).sort((a,b)=>b.r-a.r);
 const cats=CATS.map(c=>[c,active().filter(h=>h.cat===c)]).filter(c=>c[1].length);
 const mood=[[],[]];for(const k in S.journal){const m=S.journal[k].mood,s=dayStat(k);if(m!=null&&s.n)mood[s.p>=70?1:0].push(m+1)}
 const avg=a=>a.length?(a.reduce((x,y)=>x+y,0)/a.length).toFixed(1):'–';
 const bi=wd.indexOf(Math.max(...wd));
 return head('Analytics','What your data says')+
 `<div class="grid">${stat('Today',dayStat(t).p+'%')}${stat('7 days',rate(7)+'%')}${stat('30 days',rate(30)+'%')}${stat('90 days',rate(90)+'%')}</div>
 <div class="grid">${card('<h2>Daily completion, last 30 days</h2>'+barChart(last.map(k=>dayStat(k).p),last.map(k=>fmt(k))),'c6')}${card('<h2>By weekday</h2>'+barChart(wd,DAYS),'c6')}</div>
 <div class="grid">${card('<h2>Weekly review</h2>'+(hs.length?`<p>This week you completed <b>${rate(7)}%</b> of scheduled habits.</p><p>Strongest: <b>${esc(hs[0].h.name)}</b> (${hs[0].r}%).</p><p>Needs attention: <b>${esc(hs.at(-1).h.name)}</b> (${hs.at(-1).r}%).</p><p>Best weekday: <b>${wd[bi]?DAYS[bi]:'not enough data'}</b>.</p><p>Average mood on days at 70% or more: <b>${avg(mood[1])}</b> / 5. Other days: <b>${avg(mood[0])}</b> / 5.</p>`:'<div class="empty">Add habits to get a review.</div>'),'c6')}
 ${card('<h2>By category, 30 days</h2>'+(cats.map(([c,l])=>{const r=rate(30,l);return `<p>${c} · ${r}%</p><div class="bar"><i style="width:${r}%"></i></div>`}).join('')||'<div class="empty">No data yet.</div>'),'c6')}</div>
 <div class="grid">${card('<h2>Habit leaderboard</h2><div class="scroll"><table><tr><th>Habit</th><th>30 days</th><th>Streak</th><th>Best</th></tr>'+hs.map(x=>`<tr><td>${esc(x.h.icon)} ${esc(x.h.name)}</td><td>${x.r}%</td><td>${x.cur}</td><td>${x.best}</td></tr>`).join('')+'</table></div>')}${card('<h2>Year map</h2>'+heat())}</div>`},
focus(){const todayMin=S.focus.filter(f=>f.date===today()).reduce((a,f)=>a+f.min,0);
 return head('Focus timer',todayMin+' focused minutes today')+`<div class="grid">${card(`<div style="text-align:center"><div class="row" style="justify-content:center">${[[25,'Focus'],[50,'Deep work'],[5,'Short break'],[15,'Long break']].map(m=>`<button class="btn" data-act="mode" data-id="${m[0]}">${m[1]} ${m[0]}m</button>`).join('')}</div><div class="timer" id="clock"></div>
 <select id="link" style="max-width:280px"><option value="">Not linked to a habit</option>${active().map(h=>`<option value="${h.id}">${esc(h.name)}</option>`).join('')}</select><p class="row" style="justify-content:center"><button class="btn pri" data-act="start" id="startbtn">Start</button><button class="btn" data-act="reset">Reset</button><button class="btn" data-act="noise" id="noisebtn">🌧 Rain sound</button></p><p class="sub">Keep this page open while the timer runs. A finished linked session marks the habit (count habits gain 1).</p></div>`,'c8')}
 ${card('<h2>Recent sessions</h2>'+(S.focus.slice(-10).reverse().map(f=>`<div class="habit"><div class="grow">${fmt(f.date)}<small>${esc(S.habits.find(h=>h.id===f.habit)?.name||'Free focus')}</small></div><b>${f.min}m</b></div>`).join('')||'<div class="empty">No sessions yet.</div>'),'c4')}</div>`},
journal(){const e=S.journal[sel]||{},keys=Object.keys(S.journal).sort().reverse();
 return head('Journal','Two minutes of reflection a day',`<input type="date" id="jdate" value="${sel}" max="${today()}">`)+`<div class="grid">${card(`<h2>${fmt(sel,{weekday:'long',day:'numeric',month:'long'})}</h2><form class="form" id="jform"><div class="row">${MOODS.map((m,i)=>`<label class="btn"><input type="radio" name="mood" value="${i}" ${e.mood===i?'checked':''} style="width:auto"> ${m}</label>`).join('')}</div>
 <label>Energy (1 to 10)<input type="number" id="j-energy" min="1" max="10" value="${e.energy||''}"></label><label>Three things I am grateful for<textarea id="j-grat" rows="3">${esc(e.grat)}</textarea></label><label>Wins, lessons, thoughts<textarea id="j-note" rows="7">${esc(e.note)}</textarea></label><div><button class="btn pri">Save entry</button></div></form>`,'c8')}
 ${card('<h2>Past entries</h2>'+(keys.map(k=>`<div class="habit"><button class="btn sm" data-act="entry" data-id="${k}">${fmt(k)}</button><div class="grow">${MOODS[S.journal[k].mood]||''} ${esc((S.journal[k].note||'').slice(0,60))}</div></div>`).join('')||'<div class="empty">Your entries appear here.</div>'),'c4')}</div>`},
goals(){return head('2027 goals','Big targets, broken into small milestones','<button class="btn pri" data-act="goal">+ New goal</button>')+`<div class="grid">${S.goals.map(g=>{const d=g.due?Math.ceil((date(g.due)-date(today()))/864e5):null;return card(`<h2>${esc(g.title)}</h2><div class="row"><span class="chip">${esc(g.cat)}</span><span class="chip">${d==null?'No deadline':d<0?'Overdue':d+' days left'}</span><span class="chip">${prog(g)}%</span></div><p class="sub">${esc(g.why)}</p><div class="bar"><i style="width:${prog(g)}%"></i></div>${g.ms.map((m,i)=>`<label class="habit"><input type="checkbox" data-act="ms" data-id="${g.id}" data-i="${i}" ${m.done?'checked':''}><span class="grow">${esc(m.t)}</span></label>`).join('')}<div class="row" style="margin-top:10px"><button class="btn sm" data-act="goal" data-id="${g.id}">Edit</button><button class="btn sm danger" data-act="delgoal" data-id="${g.id}">Delete</button></div>`,'c6')}).join('')||card('<div class="empty">What do you want to be true by December 2027?</div>')}</div>`},
achievements(){const x=totals(),b=badges();return head('Achievements',`Level ${x.level} · ${x.xp} XP · ${b.filter(a=>a[3]>=a[4]).length} of ${b.length} unlocked`)+
 `<div class="grid">${b.map(a=>card(`<div class="e">${a[0]}</div><h2 style="margin:4px 0">${a[1]}</h2><div class="label">${a[2]}</div><div class="bar" style="margin:10px 0"><i style="width:${Math.min(100,a[3]/a[4]*100)}%"></i></div><div class="label">${Math.min(a[3],a[4])} / ${a[4]}</div>`,'c3 badge '+(a[3]>=a[4]?'':'lock'))).join('')}</div>${card('<h2>How XP works</h2>Completion 10 · Perfect day 25 · Focus minute 1 · Journal entry 5 · Goal milestone 30')}`},
privacy(){return head('Privacy policy','Last updated '+UPDATED)+card(`<div class="legal">
<h2>Who runs this site</h2><p>${esc(OWNER)}. Contact: ${esc(CONTACT)}</p>
<h2>What is stored</h2><p>Only what you type or tick: your name (optional), habits and history, mood, energy, journal text, goals, focus sessions, timer state and preferences. Some of this can be sensitive, such as notes about your health or feelings.</p>
<h2>Where it is stored</h2><p>In this browser's local storage on your device. The app does not send it to the site owner or anyone else. There are no accounts, analytics, advertising, tracking cookies or third-party scripts.</p>
<h2>Hosting</h2><p>The company that hosts these pages may record technical details of a visit, such as your IP address and browser type, under its own privacy policy. Your habit and journal entries are not part of those requests.</p>
<h2>Why it is used</h2><p>Only to show your tracker to you.</p>
<h2>Your control</h2><p>You can view and edit your entries, download or copy a backup, and erase everything from <a href="settings.html">Settings</a>. Data stays until you erase it or clear your browser data.</p>
<h2>Security</h2><p>The data and backup files are not encrypted. Anyone who can use your browser profile or open a backup can read them. Avoid shared computers.</p>
<h2>Notifications</h2><p>Off unless you enable them. You can turn them off in your browser settings.</p>
<h2>Children</h2><p>If you are under 18, use this app with a parent or guardian's permission.</p>
<h2>Changes and questions</h2><p>Changes appear on this page with a new date. Send questions or complaints to the contact above.</p></div>`)},
terms(){return head('Terms of use','Last updated '+UPDATED)+card(`<div class="legal">
<h2>The service</h2><p>Mission 2027 is a free personal habit tracker run by ${esc(OWNER)}. By using it you accept these terms.</p>
<h2>Not professional advice</h2><p>It does not give medical, mental health, financial or career advice. Speak to a qualified person about those.</p>
<h2>Your data</h2><p>You are responsible for keeping backups. Data can be lost if you clear your browser, change device or the browser removes it.</p>
<h2>Acceptable use</h2><p>Do not use the app for anything unlawful or try to disrupt the site.</p>
<h2>No warranty</h2><p>The app is provided as it is, without a promise that it will be error-free or always available. To the extent the law allows, the owner is not liable for lost data or indirect loss. Nothing here removes rights you have under law.</p>
<h2>Law</h2><p>These terms are governed by the laws of India.</p>
<h2>Contact</h2><p>${esc(CONTACT)}</p></div>`)},
settings(){const s=S.settings;return head('Settings','Your data stays in this browser. There is no account and no server.')+`<div class="grid">${card(`<h2>Profile and look</h2><div class="form"><label>Your name<input id="s-name" value="${esc(s.name)}"></label><label>Theme<select id="s-theme">${['auto','light','dark'].map(v=>`<option ${s.theme===v?'selected':''}>${v}</option>`).join('')}</select></label><label>Accent colour<input type="color" id="s-accent" value="${s.accent}"></label><label>Week starts on<select id="s-week"><option value="1" ${s.weekStart==1?'selected':''}>Monday</option><option value="0" ${s.weekStart==0?'selected':''}>Sunday</option></select></label><label class="row" style="display:flex"><input type="checkbox" id="s-sound" ${s.sound?'checked':''}> Sounds</label></div>`,'c6')}
 ${card(`<h2>Backup and restore</h2><p class="sub">Clearing browser data erases your habits, so take a backup now and then.</p><div class="row">${window.claude?'':'<button class="btn" data-act="export">Download backup</button><button class="btn" data-act="csv">Download CSV</button>'}<button class="btn" data-act="copy">Copy backup</button><button class="btn" data-act="notify">Enable notifications</button></div><p><label class="label">Restore from a backup file<input type="file" id="s-file" accept=".json,application/json"></label></p><textarea id="s-paste" rows="3" placeholder="Or paste backup text here"></textarea><p><button class="btn" data-act="restore">Restore pasted backup</button></p><h2>Data</h2><div class="row"><button class="btn danger" data-act="clear">Erase everything</button></div><p class="sub">Shortcuts: N new habit · Ctrl+K quick jump · 1–9 open a page</p>`,'c6')}</div>`}
};
const prog=g=>g.ms.length?Math.round(g.ms.filter(m=>m.done).length/g.ms.length*100):0;

/* ---------- goals, data ---------- */
function goalForm(g){const n=g||{id:uid(),title:'',cat:'Career',due:'2027-12-31',why:'',ms:[]};
modal(`<h2>${g?'Edit goal':'New goal'}</h2><form class="form"><label>Goal<input id="g-t" required value="${esc(n.title)}"></label><label>Why it matters<input id="g-w" value="${esc(n.why)}"></label><label>Category<select id="g-c">${CATS.map(c=>`<option ${c===n.cat?'selected':''}>${c}</option>`).join('')}</select></label><label>Deadline<input id="g-d" type="date" value="${n.due}"></label><label>Milestones, one per line<textarea id="g-m" rows="5">${esc(n.ms.map(m=>m.t).join('\n'))}</textarea></label><div class="row"><button class="btn pri">Save goal</button><button type="button" class="btn" data-close>Cancel</button></div></form>`,m=>$('form',m).onsubmit=e=>{e.preventDefault();
const title=$('#g-t',m).value.trim();if(!title)return toast('Give the goal a title.');
Object.assign(n,{title,why:$('#g-w',m).value,cat:$('#g-c',m).value,due:$('#g-d',m).value,ms:$('#g-m',m).value.split('\n').map(t=>t.trim()).filter(Boolean).map(t=>({t,done:!!n.ms.find(o=>o.t===t)?.done}))});
if(!g)S.goals.push(n);save();closeModal();render()})}
function restore(text){try{const d=JSON.parse(text);
 const ok=d&&Array.isArray(d.habits)&&d.habits.every(h=>/^[a-z0-9]+$/i.test(h.id)&&Array.isArray(h.days)&&/^#[0-9a-f]{6}$/i.test(h.color))&&Array.isArray(d.goals)&&d.goals.every(g=>/^[a-z0-9]+$/i.test(g.id)&&Array.isArray(g.ms))&&Array.isArray(d.focus);
 if(!ok)throw 0;ask('Replace all current data with this backup?',()=>{S=Object.assign(blank(),d);save();theme();render();toast('Backup restored')})}catch(e){toast('That is not a Mission 2027 backup.')}}
function download(name,text,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}

/* ---------- timer (survives page changes) ---------- */
const TK='mission2027.timer';
let T={len:25,left:1500,end:0,habit:''};
try{Object.assign(T,JSON.parse(localStorage.getItem(TK)))}catch(e){}
const saveT=()=>{try{localStorage.setItem(TK,JSON.stringify(T))}catch(e){}};
function tick(){if(T.end){T.left=Math.max(0,Math.round((T.end-Date.now())/1000));if(!T.left)finish()}
 const c=$('#clock');if(c){c.textContent=String(Math.floor(T.left/60)).padStart(2,'0')+':'+String(T.left%60).padStart(2,'0');$('#startbtn').textContent=T.end?'Pause':'Start'}}
function finish(){const len=T.len,hid=T.habit,when=key(new Date(T.end));T.end=0;T.left=len*60;saveT();beep(880,.6);
 if(len>=25){S.focus.push({date:when,min:len,habit:hid});const h=S.habits.find(x=>x.id===hid);if(h)setVal(h,when,h.type==='count'?(log(when,h.id).v||0)+1:1);save();confetti();toast(len+' minutes logged');render()}else toast('Break over')}
let noise=null;
function toggleNoise(){if(noise){noise.close();noise=null;return}try{noise=new AudioContext();const b=noise.createBuffer(1,noise.sampleRate*3,noise.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l=(l+.04*(Math.random()*2-1))/1.02;d[i]=l*2.5+(Math.random()-.5)*.05}const s=noise.createBufferSource(),g=noise.createGain();g.gain.value=.25;s.buffer=b;s.loop=true;s.connect(g).connect(noise.destination);s.start()}catch(e){toast('Sound is not available here.')}}

/* ---------- events ---------- */
function mark(id,k,act){const h=S.habits.find(x=>x.id===id),before=dayStat(today()),v=log(k,id).v||0,was=!!log(k,id).done;
 setVal(h,k,act==='toggle'?(was?0:1):v+(act==='inc'?1:-1));
 if(!was&&log(k,id).done){beep();const a=dayStat(today());if(k===today()&&a.n&&a.d===a.n&&before.d<before.n){confetti();toast('Perfect day! All habits done.')}}render()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act,id=b.dataset.id,h=S.habits.find(x=>x.id===id);
 const A={new:()=>habitForm(),edit:()=>habitForm(h),toggle:()=>mark(id,b.dataset.d,a),inc:()=>mark(id,b.dataset.d,a),dec:()=>mark(id,b.dataset.d,a),
 skip:()=>{skip(h,b.dataset.d);render()},filter:()=>{filter=id;render()},
 up:()=>{const i=S.habits.indexOf(h);if(i>0){S.habits.splice(i,1);S.habits.splice(i-1,0,h);save();render()}},
 arch:()=>{h.archived=!h.archived;save();render()},
 del:()=>ask(`Delete "${h.name}" and its history?`,()=>{S.habits=S.habits.filter(x=>x!==h);for(const k in S.logs)delete S.logs[k][id];save();render()}),
 mood:()=>{(S.journal[today()]||(S.journal[today()]={})).mood=+id;save();render()},
 day:()=>{sel=id;render()},entry:()=>{sel=id;render()},
 prev:()=>{month=key(new Date(date(month+'-01').setMonth(date(month+'-01').getMonth()-1))).slice(0,7);render()},
 next:()=>{month=key(new Date(date(month+'-01').setMonth(date(month+'-01').getMonth()+1))).slice(0,7);render()},
 now:()=>{sel=today();month=sel.slice(0,7);render()},
 goal:()=>goalForm(S.goals.find(g=>g.id===id)),
 delgoal:()=>ask('Delete this goal?',()=>{S.goals=S.goals.filter(g=>g.id!==id);save();render()}),
 ms:()=>{const m=S.goals.find(g=>g.id===id).ms[b.dataset.i];m.done=b.checked;save();if(m.done)beep();render()},
 mode:()=>{T.len=+id;T.left=id*60;T.end=0;saveT();tick()},
 start:()=>{if(T.end){T.end=0}else{T.habit=$('#link').value;T.end=Date.now()+T.left*1000}saveT();tick()},
 reset:()=>{T.end=0;T.left=T.len*60;saveT();tick()},
 noise:()=>{toggleNoise();$('#noisebtn').classList.toggle('on',!!noise)},
 clear:()=>ask('Erase all Mission 2027 data on this device? This cannot be undone.',()=>{try{[KEY,TK,NK].forEach(k=>localStorage.removeItem(k))}catch(e){}S=blank();memory=null;T={len:25,left:1500,end:0,habit:''};theme();document.documentElement.style.removeProperty('--accent');render();toast('All data erased')}),
 ok:()=>{try{localStorage.setItem(NK,'1')}catch(e){}b.closest('.notice').remove()},
 export:()=>download('mission2027-backup-'+today()+'.json',JSON.stringify(S),'application/json'),
 csv:()=>download('mission2027-history.csv','date,habit,value,done,skipped\n'+Object.keys(S.logs).sort().flatMap(k=>Object.entries(S.logs[k]).map(([i,l])=>{const n=S.habits.find(x=>x.id===i)?.name||i;return `${k},"${n.replace(/^[=+\-@]/,"'$&").replace(/"/g,'""')}",${l.v},${!!l.done},${!!l.skip}`})).join('\n'),'text/csv'),
 copy:()=>{const t=JSON.stringify(S),fail=()=>{const x=$('#s-paste');x.value=t;x.select();toast('Press Ctrl+C to copy the selected text.')};navigator.clipboard?navigator.clipboard.writeText(t).then(()=>toast('Backup copied'),fail):fail()},
 restore:()=>restore($('#s-paste').value),
 notify:()=>{if(!('Notification'in window))return toast('Notifications are not supported here.');Notification.requestPermission().then(p=>toast(p==='granted'?'Notifications on':'Notifications were not allowed.'))}};
 A[a]?.()});
document.addEventListener('input',e=>{if(e.target.id==='search'){query=e.target.value;const p=e.target.selectionStart;render();const s=$('#search');s.focus();s.setSelectionRange(p,p)}});
document.addEventListener('change',e=>{const t=e.target,s=S.settings,m={'s-name':'name','s-theme':'theme','s-accent':'accent','s-week':'weekStart','s-sound':'sound'}[t.id];
 if(m){s[m]=m==='sound'?t.checked:m==='weekStart'?+t.value:t.value;save();theme();toast('Saved')}
 if(t.id==='jdate'&&t.value){sel=t.value;render()}
 if(t.id==='s-file'&&t.files[0])t.files[0].text().then(restore)});
document.addEventListener('submit',e=>{if(e.target.id!=='jform')return;e.preventDefault();const m=$('[name=mood]:checked');
 S.journal[sel]={mood:m?+m.value:undefined,energy:$('#j-energy').value,grat:$('#j-grat').value,note:$('#j-note').value};save();render();toast('Entry saved')});

/* ---------- shell ---------- */
const NAV=[['dashboard','index','▦','Dashboard'],['habits','habits','✔','Habits'],['calendar','calendar','📅','Calendar'],['analytics','analytics','📈','Analytics'],['focus','focus','⏱','Focus'],['journal','journal','📔','Journal'],['goals','goals','🎯','Goals'],['achievements','achievements','🏆','Awards'],['settings','settings','⚙','Settings']];
function palette(){modal(`<h2>Quick jump</h2><div class="form">${NAV.map(n=>`<a class="btn" href="${n[1]}.html">${n[2]} ${n[3]}</a>`).join('')}<button class="btn pri" id="pnew">+ New habit</button></div>`,m=>$('#pnew',m).onclick=()=>habitForm())}
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();return palette()}
 if(e.key==='Escape')return closeModal();if(e.ctrlKey||e.metaKey||e.altKey||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||$('.modal'))return;
 if(e.key.toLowerCase()==='n'){e.preventDefault();habitForm()}else if(NAV[e.key-1])location.href=NAV[e.key-1][1]+'.html'});
function theme(){const r=document.documentElement,s=S.settings;if(s.theme!=='auto')r.dataset.theme=s.theme;else delete r.dataset.theme;if(/^#[0-9a-f]{6}$/i.test(s.accent))r.style.setProperty('--accent',s.accent)}
function render(){$('#view').innerHTML=P[PAGE]();document.querySelectorAll('.heatwrap').forEach(x=>x.scrollLeft=x.scrollWidth);tick()}
$('#app').innerHTML=`<aside><div class="brand">Mission <b>2027</b></div>${NAV.map(n=>`<a href="${n[1]}.html" class="${n[0]===PAGE?'on':''}" ${n[0]===PAGE?'aria-current="page"':''}><span>${n[2]}</span>${n[3]}</a>`).join('')}</aside><main><div id="notice"></div><div id="view"></div><footer><a href="privacy.html">Privacy policy</a> · <a href="terms.html">Terms of use</a></footer></main>`;
let seen=false;try{seen=!!localStorage.getItem(NK)}catch(e){}
if(!seen)$('#notice').innerHTML='<div class="card notice">Your entries are saved only in this browser. See the <a href="privacy.html">privacy policy</a> and <a href="terms.html">terms</a>. <button class="btn sm" data-act="ok">OK</button></div>';
theme();render();
if(!saveOK)toast('This browser is blocking storage, so changes will not be kept.');
const reminded=new Set();
setInterval(()=>{tick();const n=new Date(),hm=n.toTimeString().slice(0,5),t=today();for(const h of active()){const k=t+h.id;if(h.reminder===hm&&due(h,t)&&!isDone(h,t)&&!reminded.has(k)){reminded.add(k);toast('Reminder: '+h.name);beep(520,.4);try{if(Notification.permission==='granted')new Notification('Mission 2027',{body:h.name})}catch(e){}}}},1000);
window.addEventListener('storage',e=>{if(e.key===KEY){S=load();theme();render()}});
})();
