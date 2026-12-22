'use strict';
const $=id=>document.getElementById(id);
const paths={
 book:'M12 6Q8 2 2 5v15q5-3 10 0 5-3 10 0V5q-6-3-10 1v14',
 settings:'M9 3h6l1 3 3 1 2 4-2 3 1 3-4 4-4-1-3 1-5-3 1-4-2-3 2-4 3-1z M15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
 box:'M12 2l10 5v10l-10 5-10-5V7z M2 7l10 5 10-5M12 12v10M7 4.5l10 5',
 shuffle:'M3 6h3c5 0 6 12 11 12h4m-3-3 3 3-3 3 M3 18h3c1 0 2-1 3-3M15 7l2-1h4m-3-3 3 3-3 3',
 pen:'M4 16 16 4q2-2 4 0t0 4L8 20l-5 1zM14 6l4 4',
 chat:'M5 4h14q3 0 3 3v8q0 3-3 3H9l-6 4V7q0-3 2-3M8 9h9M8 13h5',
 move:'M12 2v20M2 12h20M9 5l3-3 3 3m-6 14 3 3 3-3M5 9l-3 3 3 3M19 9l3 3-3 3',
 step:'M5 4l12 8-12 8zM20 4v16',speed:'M3 18a10 10 0 1 1 18 0M12 14l5-6M11 14a1 1 0 1 0 2 0 1 1 0 1 0-2 0',
 arrow:'M5 12h14m-6-6 6 6-6 6',close:'M6 6l12 12M18 6 6 18',tick:'M5 12l5 5L20 6',
 play:'M6 4v16l14-8z',stop:'M5 5h14v14H5z',help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 3q-1 .4-1 2m0 3v.1',
 saved:'M7 18H6a4 4 0 0 1-1-8 7 7 0 0 1 14 0 4 4 0 0 1-1 8h-1M8 15l3 3 5-6',
 seed:'M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z',
 down:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',up:'M12 16V3m-5 5 5-5 5 5M4 16v5h16v-5'
};
function icon(k){return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path '+(['play','stop'].includes(k)?'fill="currentColor" ':'')+'d="'+paths[k]+'"/></svg>'}
document.querySelectorAll('i[data-i]').forEach(el=>el.outerHTML=icon(el.dataset.i));
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const disk=location.hostname==='127.0.0.1' && document.querySelector('meta[name="pip-local"]')!==null;
const key=disk?'pip-disk-cache.v2':'pip-lab.v9';
const dict={en:{position:['left','middle','right'],join:'then',shape:['ball','cube','ring','star','cone'],color:['blue','yellow','red','purple','green'],action:['lift','slide','grow']},uk:{position:['ліворуч','посередині','праворуч'],join:'потім',shape:['м’яч','куб','кільце','зірка','конус'],color:['синій','жовтий','червоний','фіолетовий','зелений'],action:['підніми','посунь','збільш']}};
const factors=calibrate();
function fresh(){
  return {version:9,book:blank8(),inquiry:newInquiry7(),hybrid:newHybrid7(),discovery:newLab6(),school:newSchool(),language:newLanguage(),studio:newStudio(),updated:0,brain:student(factors),seen:{en:[],uk:[]},focus:[],seed:1759,order:[3,4,0,1,2],colors:[0,1,2,3,4],
    zoom:[1,.95,1,.92,1],selected:2,pace:2400,lang:'en',teacher:'local',model:'',
    turns:0,questions:0,plan:[],log:[],say:'What do you call this toy?'};
}
function valid(s){
  const int=x=>Number.isSafeInteger(x)&&x>=0,arr=(a,n,f)=>Array.isArray(a)&&a.length===n&&a.every(f);
  function rule(x){if(!x)throw Error('Invalid or incompatible Pip checkpoint.')}
  const vector=(v,n)=>arr(v,n,x=>Number.isFinite(x)&&Math.abs(x)<=2);
  rule(s&&s.version===9&&[s.updated,s.seed,s.turns,s.questions].every(int)&&s.seed<2**32&&['en','uk'].includes(s.lang)&&['local','ollama'].includes(s.teacher)&&typeof s.model==='string'&&s.model.length<=128&&typeof s.say==='string'&&s.say.length<500);
  for(const a of [s.order,s.colors])rule(arr(a,5,x=>int(x)&&x<5)&&new Set(a).size===5);
  rule([950,2400,5000].includes(s.pace)&&int(s.selected)&&s.selected<5&&arr(s.zoom,5,x=>Number.isFinite(x)&&x>.7&&x<=1));
  validateStudio(s.studio);validateLanguage(s.language);validateSchool(s.school);validateLab6(s.discovery);checkHybrid7(s.hybrid,s.studio);validateInquiry7(s.inquiry);validate8(s.book);validate9(s.book);
  let b=s.brain;
  rule(b&&[b.trials,b.tests,b.hits].every(int)&&b.hits<=b.tests&&arr(b.motors,3,m=>m===null||int(m.n)&&vector(m.v,3)));
  rule(Array.isArray(b.words)&&b.words.length<=256&&new Set(b.words.map(w=>w.name)).size===b.words.length);
  rule(Array.isArray(b.groups)&&b.groups.length>=2&&b.groups.length<=8&&b.groups.every(g=>Array.isArray(g)&&g.length&&g.every(i=>int(i)&&i<148)));
  rule(new Set(b.groups.flat()).size===b.groups.flat().length);
  for(const w of b.words){
    rule(token(w.name)&&int(w.n)&&w.n>0&&int(w.checks)&&int(w.correct)&&w.correct<=w.checks&&['You','Tutor','Ollama','Imported'].includes(w.source));
    rule(Array.isArray(w.options)&&w.options.length>0&&w.options.length<=4&&new Set(w.options.map(o=>o.k)).size===w.options.length);
    for(const o of w.options)rule((o.k===-1||int(o.k)&&o.k<factors.length)&&vector(o.v,o.k===-1?3:factors[o.k].length));
  }
  rule(Array.isArray(b.joins)&&b.joins.length<=8&&b.joins.every(j=>token(j.name)&&int(j.n)&&!b.words.some(w=>w.name===j.name)));
  rule(Array.isArray(s.focus)&&s.focus.length<=4&&s.focus.every(token));
  const ids=a=>Array.isArray(a)&&new Set(a).size===a.length&&a.every(i=>int(i)&&i<30);
  rule(ids(s.seen.en)&&ids(s.seen.uk)&&ids(s.plan)&&s.plan.length<=4);
  rule(Array.isArray(s.log)&&s.log.length<=120&&s.log.every(e=>['seed','trial','check','word'].includes(e.type)&&[e.title,e.detail,e.time].every(v=>typeof v==='string'&&v.length<500)));
  return s;
}
// A v0.1 import retains its supplied tags as prior knowledge. The new
// benchmark starts empty and never calls this compatibility path.
function upgrade(old){
  if(old?.version===8){
    const data=unpackState(old);
    return valid({...data,version:9,book:{...data.book,selection:blank9()}})
  }
  if(old?.version===7)return valid({...unpackState(old),version:9,book:blank8()});
  if(old?.version===6)return valid({...unpackState(old),version:9,book:blank8(),inquiry:newInquiry7(),hybrid:newHybrid7()});
  if(old?.version===5)return valid({...unpackState(old),version:9,book:blank8(),inquiry:newInquiry7(),hybrid:newHybrid7(),discovery:newLab6()});
  if(old?.version===4)return valid({...unpackState(old),version:9,book:blank8(),inquiry:newInquiry7(),hybrid:newHybrid7(),discovery:newLab6(),school:newSchool()});
  if(old?.version===3)return valid({...unpackState(old),version:9,book:blank8(),inquiry:newInquiry7(),hybrid:newHybrid7(),discovery:newLab6(),school:newSchool(),language:newLanguage()});
  if(old?.version===2){
    const v=valid({...old,version:9,book:blank8(),inquiry:newInquiry7(),hybrid:newHybrid7(),discovery:newLab6(),school:newSchool(),language:newLanguage(),studio:newStudio()});
    linkTranslations(v.brain);return v;
  }
  if(old?.version!==1)return valid(unpackState(old));
  const next=fresh(),b=old.brain;
  for(const key of ['order','colors','zoom','selected','lang','pace','turns','updated','seed','log'])next[key]=old[key];
  for(const key of ['motors','trials','hits','tests'])next.brain[key]=b[key];
  next.brain.words=b.words.map(({kind,v,...w})=>{
    if(!['shape','color','action'].includes(kind)||v.length!==(kind==='shape'?144:3))throw Error('Invalid legacy word');
    const k=kind==='action'?-1:factors.findIndex(g=>kind==='shape'?g[0]<144:g[0]===144);
    return {...w,source:'Imported',options:[{k,v:kind==='shape'?project(v,factors[k]):v}]};
  });
  return valid(next);
}
let s=fresh(),running=false,views=[],which='teach',timer,generation=0,request=null,saving=Promise.resolve(),diskFailed=false,localOK=false,ready=false,revision=0,blocked=false;
function rnd(){s.seed=(Math.imul(1664525,s.seed)+1013904223)>>>0;return s.seed/4294967296}
function perm(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}}
function mix(training=false){
  if(training){
    const shift=Math.floor(rnd()*3);s.colors=s.colors.map((_,i)=>(i+shift)%5);
  }else perm(s.colors);
  perm(s.order);s.zoom=s.zoom.map(()=>.85+rnd()*.15);scene()
}
function message(t){$('say').textContent=t}
function record(type,title,detail,voice){
  s.log.unshift({type,title,detail,time:new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit',hour12:false})});
  s.log.length=Math.min(120,s.log.length);s.say=voice;message(voice);
}
function saveStatus(text,bad=false){
  $('save').innerHTML=(bad?'':icon('saved'))+esc(text);$('save').classList.toggle('bad',bad);
}
function save(){
  if(!ready||blocked)return saving;
  s.updated=Math.max(Date.now(),s.updated+1);
  const data=JSON.stringify(packState(s)),ver=s.updated;
  if(!disk)try{localStorage.setItem(key,data);localOK=true}catch{localOK=false}
  if(disk){
    saveStatus('Saving…');
    saving=saving.then(async()=>{
      if(blocked)return;
      try{
        const res=await fetch('/state',{method:'POST',headers:{'Content-Type':'application/json','X-Pip-Revision':String(revision)},body:data});
        if(res.status===409){blocked=true;pause();saveStatus('Conflict · export memory',true);message('A different tab saved first. Export Memory before reloading.');return}
        if(!res.ok)throw Error();
        revision=ver;diskFailed=false;if(s.updated===ver)saveStatus('Saved to disk');
      }catch{diskFailed=true;saveStatus(localOK?'Browser save only':'Export to save',true)}
    });
  }else saveStatus(localOK?'Saved in browser':'Export to save',!localOK);
  return saving;
}
function download(){
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(packState(s))],{type:'application/json'}));a.download='Pip-'+new Date().toISOString().slice(0,19).replaceAll(':','-')+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
function scene(){
  document.querySelectorAll('.toy').forEach(el=>el.remove());
  views=s.order.map((id,i)=>{
    const b=document.createElement('button'),c=toy(id,s.colors[id],s.zoom[i]);
    const [x,y]=slots[i];
    b.className='toy';b.style.left=x+'%';b.style.top=y+'%';b.id='toy'+i;
    b.setAttribute('aria-label','Select '+dict.en.color[s.colors[id]]+' '+dict.en.shape[id]);
    b.append(c);b.insertAdjacentHTML('beforeend','<span class="pin">'+icon('tick')+'</span>');
    b.onclick=()=>{interrupt();select(i);s.say=describe(i);message(s.say);render();save()};
    $('world').append(b);
    return [...vision(c.getContext('2d')),x/100];
  });
  select(s.selected);
}
function describe(i) {
  const names=recall(s.brain,views[i]).map(w=>w.name);
  return names.length?'I recognize '+names.join(' · ').slice(0,175)+'.':'What do you call this toy?';
}
function select(i){
  s.selected=i;
  for(let j=0;j<5;j++)$('toy'+j).setAttribute('aria-pressed',String(i===j));
  document.querySelector('#bot .head').style.transform='rotate('+[-5,5,-7,0,7][i]+'deg)';
}
const effects=[[0,-.5,0],[.48,0,0],[0,0,.42]];
// Motor numbers are intentionally different from the tutor's verb indices.
function move(motor){
  const before=[0,0,1],a=[1,2,0][motor],after=before.map((v,j)=>v+effects[a][j]);
  const el=$('toy'+s.selected).querySelector('canvas');
  const sign=s.selected===1||s.selected===4?-1:1;
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
    el.animate([{transform:'none'},{transform:'translate('+(after[0]*100*sign)+'%,'+after[1]*100+'%) scale('+after[2]+')',offset:.4},{transform:'none'}],{duration:850,easing:'ease-in-out'});
  return {a,v:observeMotor(s.brain,motor,before,after)};
}
let pendingMove;
function perform(steps){
  clearTimeout(pendingMove);
  function one(x){select(x.i);if(x.motor>=0)move(x.motor)}
  one(steps[0]);
  if(steps.length>1){
    const second=steps[1];
    pendingMove=setTimeout(()=>{one(second);commit()},900);
  }
}
function events(list){
  return list.map(e=>'<div class="event"><span class="badge '+e.type+'">'+icon(({seed:'seed',word:'book',check:'tick',trial:'move'})[e.type])+'</span><div><div class="spread"><b>'+esc(e.title)+'</b><time>'+esc(e.time)+'</time></div><p>'+esc(e.detail)+'</p></div></div>').join('');
}
function render(){
  const b=s.brain,active=running||!!request;
  const done=s.seen[s.lang].length;
  $('run').disabled=blocked||!ready;

  document.body.classList.toggle('running',active);
  $('state').textContent=active?'Learning':s.turns||b.words.length||b.trials?'Paused':'Ready';
  $('run').className='primary'+(active?' stop':'');
  $('run').innerHTML=active?icon('stop')+'Stop & save':icon('play')+(done===30?'Practice':done?'Resume learning':'Start learning');
  $('step').disabled=running||!!request||!ready;
  $('pace').value=s.pace;
  const next=lessons()[candidateList()[0]];
  $('progress').innerHTML='<div class="spread"><b>'+(next?chapters[next.chapter]:'Course complete')+'</b><span>'+done+' / 30</span></div><progress max="30" value="'+done+'"></progress>';
  const choices=s.focus.map(n=>b.words.find(w=>w.name===n)).filter(Boolean);
  $('insights').innerHTML=choices.length?choices.map(w=>'<div class="inference"><b>'+esc(w.name)+'</b><span class="'+(grounded(w)?'solved':'maybe')+'">'+explain(w)+'</span></div>').join(''):'<small>After each example, see which meanings still fit.</small>';
  $('stats').innerHTML=[[b.words.filter(grounded).length+b.joins.length,'Learned'],[b.words.filter(w=>!grounded(w)).length,'Unsure'],[b.tests,'Checks']].map(([n,l])=>'<div class="stat"><b>'+n+'</b><small>'+l+'</small></div>').join('');
  $('events').innerHTML=events(s.log.slice(0,2));
  $('tutor').innerHTML=icon('seed')+' '+(s.teacher==='local'?'Built-in tutor':'Ollama · '+esc(s.model))+' &nbsp; · &nbsp; '+(s.lang==='en'?'English':'Українська')+' &nbsp; · &nbsp; '+b.hits+'/'+b.tests+' checks passed';
}
function commit(){linkTranslations(s.brain);render();save()}
function tab(k){
  which=k;
  for(const t of ['teach','act','command'])$(t).setAttribute('aria-selected',String(k===t));
  const input='<input id="text" autocomplete="off" aria-label="Word or command" maxlength="120" required placeholder="';
  if(k==='teach'){
    $('hint').textContent='Select a toy and describe it. Repeat a word on a different example.';
    $('form').innerHTML='<select id="motion" aria-label="Demonstrate a movement"><option value="-1">Still</option><option value="2">Lift</option><option value="0">Slide</option><option value="1">Grow</option></select>'+input+'e.g. blue ball"><button class="primary">Teach '+icon('arrow')+'</button>';
  }else if(k==='command'){
    $('hint').textContent='Try “lift ball” or “slide cube then grow star” after the course.';
    $('form').innerHTML=input+'Enter a command…"><button class="primary">Try '+icon('arrow')+'</button>';
  }else{
    $('hint').textContent='Choose a movement. Pip records what changed, then the toy returns.';
    $('form').innerHTML=[['Lift',2],['Slide',0],['Grow',1]].map(([l,m])=>'<button value="'+m+'" style="flex:1">'+l+'</button>').join('');
  }
}
for(const t of ['teach','command','act'])$(t).onclick=()=>tab(t);
$('form').onsubmit=e=>{
  e.preventDefault();interrupt();
  try{
    if(which==='teach'){
      teachScene($('text').value.trim(),+$('motion').value,'You');
      $('text').value='';
    }else if(which==='command'){
      const p=$('text').value.trim(),steps=planCommands(s.brain,p,views);
      perform(steps);
      record('check',steps.length===2?'Two instructions':'Followed your words',p,'I tried “'+p+'”.');
    }else{
      const {a}=move(+e.submitter.value);
      record('trial','Tried a movement',dict.en.action[a]+' · change recorded','I saw the toy '+dict.en.action[a]+'.');
    }
    commit();
  }catch(err){message(err.message)}
};
$('shuffle').onclick=()=>{interrupt();mix();s.say=describe(s.selected);message(s.say);commit()};
$('pace').onchange=()=>{s.pace=+$('pace').value;save()};
async function getPlan(g){
  if(!disk)throw Error('Use the Python launcher for Ollama.');
  request=new AbortController();render();message('I’m asking the local teacher for a lesson…');
  const controller=request;
  const kill=setTimeout(()=>controller.abort(),60000);
  try{
    const res=await fetch('/teacher',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model:s.model,language:s.lang,skills:lessons().map(t=>({phrase:t.phrase,pending:parseWords(t.phrase).filter(n=>!s.brain.words.some(w=>w.name===n&&grounded(w))).length})),choices:candidateList()}),signal:request.signal});
    const data=await res.json();
    if(g!==generation)return;
    if(!res.ok||!Array.isArray(data.plan))throw Error(data.error||'Teacher unavailable.');
    s.plan=[...new Set(data.plan.filter(i=>candidateList().includes(i)))].slice(0,4);
    if(!s.plan.length)throw Error('No usable lesson. Try the built-in tutor.');
    s.questions++;
  }finally{clearTimeout(kill);if(g===generation)request=null}
}
async function step(){
  if(!ready||request||blocked)return;
  const g=generation;
  clearTimeout(pendingMove);
  try{
    const available=candidateList(),all=lessons(),known=tasks();
    const unseen=s.brain.motors.findIndex(m=>!m);
    const experiment=unseen>=0 && s.turns%3===1;
    const exam=known.length&&(!available.length||s.turns%4===3);
    if(!experiment&&!exam&&s.teacher==='ollama'){
      s.plan=s.plan.filter(i=>available.includes(i));
      if(!s.plan.length)await getPlan(g);
      if(g!==generation)return;
    }
    if(s.turns>0&&(exam||s.turns%5===0))mix(true);
    if(experiment){
      const {a}=move(unseen);
      record('trial','Independent trial','Motor '+(unseen+1)+' · '+dict.en.action[a],'I tried a new movement and remembered its effect.');
    }else if(exam){
      // Prioritize little-tested and previously missed skills.
      const priority=x=>x.w.checks-.5*(x.w.checks-x.w.correct);
      const least=Math.min(...known.map(priority));
      const pool=known.filter(x=>priority(x)===least);
      check(pool[Math.floor(rnd()*pool.length)]);
    }else{
      demonstrate(all[s.teacher==='ollama'?s.plan.shift():available[0]]);
    }
    s.turns++;commit();
  }catch(err){
    if(g!==generation)return;
    pause();
    record('seed','Learning paused','Check the lesson or teacher in Settings.',err.name==='AbortError'?'Teacher timed out. Choose the built-in tutor in Settings.':err.message.slice(0,360));
    commit();
  }
  if(running&&g===generation)timer=setTimeout(step,s.focus.length?s.pace:Math.max(s.pace,1850));
}
function pause(){clearTimeout(pendingMove);running=false;generation++;clearTimeout(timer);request?.abort();request=null;render()}
function interrupt(){clearTimeout(pendingMove);if(running||request){pause();message(s.say);save()}}
$('step').onclick=()=>step();
$('run').onclick=async()=>{
  if(running||request){
    pause();const g=generation;await save();
    if(g===generation&&!blocked){
      if(!localOK&&(!disk||diskFailed)){message('Browser storage is unavailable. Downloading a checkpoint.');download()}
      else message('Paused. My memory is saved.'+((!disk||diskFailed)?' Open Memory to export a file.':''));
    }
  }else{running=true;render();step()}
};
function modal(title,html){
  stopLab9();
  stopCourse8();
  if(!$('mind7').hidden){stop7();if($('explore7').hidden)renderMind7();else showWorld7()}
  interrupt();$('title').textContent=title;$('content').innerHTML=html;
  if(!$('dialog').open)$('dialog').showModal()
}
$('close').onclick=()=>$('dialog').close();
$('history').onclick=()=>modal('Activity log','<p>Last 120 events, newest first.</p><div class="events">'+events(s.log)+'</div>');
$('info').onclick=()=>modal('How Pip learns',`
<h3>1 · Observe contrasts</h3><p>Pip groups readings that change together in unlabeled pairs. The sensors measure a small opacity grid, average RGB and the horizontal location. A separate sensor measures movement.</p>
<h3>2 · Find what stays the same</h3><p>Each word initially refers to any observed property. Repeat it while changing the other properties. Pip removes inconsistent interpretations and asks for more examples when unsure.</p>
<h3>3 · Try the course</h3><p>Press Step or Start learning. Switch languages in Settings. After the lessons Pip keeps testing itself. Questions, actions and course examples are counted separately.</p>
<h3>4 · Combine words</h3><p>Try “lift ball then slide cube”. Left and right each cover two positions. Add a toy name when needed. Pip uses exact words, without inflections.</p>
<h3>5 · Save</h3><p>Stop &amp; save pauses the current session. Opening another panel, changing toys or intervening cancels a pending second action. Export portable JSON in Memory.</p>`);
function showMemory(){
  const b=s.brain;
  modal('Memory',`<p>${b.words.length+b.joins.length} words · ${s.turns} learning steps · ${b.hits}/${b.tests} checks passed</p>
  <div class="note">${disk?'The launcher saves the active checkpoint on disk.':'Saved in this browser when storage is available. Export before moving the app or clearing browser data.'} Import resumes a checkpoint in paused mode. Discovery has isolated numerical memory in this checkpoint.</div>
  <div class="row actions"><button class="primary" id="export">${icon('down')}Export JSON</button><button id="import">${icon('up')}Import</button><button id="reset" class="bare danger">Start fresh</button></div>
  <input type="file" accept=".json,application/json" id="file" hidden><p id="err" role="alert" class="error"></p>
  <h3>Discovery</h3><p>${s.discovery.log.length} learning steps · ${s.discovery.mind.study?"pattern found":"still exploring"}</p><h3>School</h3><p>${s.school.done} lessons complete · ${s.school.facts.length} facts</p><h3>Language and output</h3><p>${s.language.patterns.length} patterns · ${s.language.files.length} files</p>
  <h3>Geometry memory</h3><p>${s.studio.nodes.length} concepts · ${s.studio.memories.length} visual examples</p>
  <h3>Playground vocabulary</h3><p>${packState(s).brain.prototypes.length} shared sensory prototypes · ${Math.ceil(new TextEncoder().encode(JSON.stringify(packState(s))).length/1024)} KiB checkpoint</p>
  <p>${b.joins.length?'Sequence words · '+b.joins.map(j=>esc(j.name)).join(' / '):'No sequence words learned yet.'}</p>
  ${b.words.length?b.words.map((w,i)=>'<div class="memory spread"><div><strong>'+esc(w.name)+'</strong> · '+explain(w)+'<br><small>'+w.n+' examples · '+w.correct+'/'+w.checks+' checks · '+esc(w.source)+'</small></div><button class="bare danger" data-del="'+i+'">Forget</button></div>').join(''):'<p>Teach the first phrase or press Start learning.</p>'}
  <div class="note">Motor observations · ${b.motors.map((m,i)=>(i+1)+' → '+(m?m.n:'untried')).join(' / ')}<br>Local LLM consultations · ${s.questions}</div>`);
  $('export').onclick=download;$('import').onclick=()=>$('file').click();
  $('file').onchange=async e=>{
    const f=e.target.files[0];if(!f)return;
    try{
      if(f.size>2000000)throw Error('File too large.');
      const incoming=upgrade(JSON.parse(await f.text()));
      if(!confirm('Replace the current memory with this checkpoint?'))return;
      if(!disk)incoming.teacher='local';
      load(incoming);commit();$('dialog').close();message('Checkpoint restored. I remember '+(s.brain.words.length+s.brain.joins.length)+' words.');
    }catch{$('err').textContent='Invalid checkpoint. Your current memory is unchanged.'}
  };
  $('reset').onclick=()=>{if(confirm('Erase all eight labs and start fresh? Export a copy first if you want to keep it.')){load(fresh());commit();$('dialog').close()}};
  document.querySelectorAll('[data-del]').forEach(btn=>btn.onclick=()=>{
    const w=b.words[+btn.dataset.del];if(confirm('Forget “'+w.name+'”? The tutor may teach it again.')){
      b.words.splice(+btn.dataset.del,1);s.plan=[];s.focus=[];
      for(const lang of ['en','uk'])s.seen[lang]=s.seen[lang].filter(i=>!parseWords(lessons(lang)[i].phrase).includes(w.name));
      record('seed','Forgot “'+w.name+'”','Removed from vocabulary.','I can learn another meaning now.');commit();showMemory()
    }
  });
}
$('memory').onclick=showMemory;
$('settings').onclick=()=>{
  modal('Learning settings',`<label>Tutor language<select id="lang"><option value="en">English</option><option value="uk">Українська</option></select></label>
  <label>Teacher · Playground and Дослідження<select id="planner"><option value="local">Built-in · offline</option><option value="ollama" ${disk?'':'disabled'}>Ollama · local LLM</option></select></label>
  <div id="llm"><label>Installed Ollama model<input id="model" placeholder="Enter a local model name" maxlength="128"></label><p>Дослідження надсилає Ollama лише запитання та видимий опис сцени. Playground uses the 30 tutor phrases and missing-word counts. It chooses up to four lessons per call. The simulator supplies verified examples. Avoid cloud-backed models for offline use.</p></div>
  <p>${disk?'The built-in tutor runs a four-part course.':'Run the Python launcher to enable the optional local LLM.'} Changing language keeps existing words.</p>
  <button class="primary" id="apply">Apply settings</button><p class="error" id="err"></p>`);
  $('lang').value=s.lang;$('planner').value=s.teacher;$('model').value=s.model;
  $('planner').onchange=()=>{$('llm').hidden=$('planner').value!=='ollama'};$('planner').onchange();
  $('apply').onclick=()=>{
    const name=$('model').value.trim();
    if($('planner').value==='ollama'&&!/^[\w.\/:_-]+$/.test(name)){$('err').textContent='Enter a valid installed model name.';return}
    s.lang=$('lang').value;s.teacher=$('planner').value;s.model=name;s.plan=[];
    if(!$('mind7').hidden&&!$('explore7').hidden)showWorld7();record('seed','Settings updated','Existing words retained.','I’m ready for my next lesson.');commit();$('dialog').close()
  };
};
function load(state){
  pause();s=state;
  if(!s.log.length)record('seed','Ready to explore','Five toys are in the action box. Select any one to begin.',s.say);
  scene();tab('teach');message(s.say);render();studioRefresh()
}
window.addEventListener('pagehide',()=>{if(running||request)pause()});
window.addEventListener('storage',e=>{if(!disk&&e.key===key&&e.newValue!==JSON.stringify(packState(s))){pause();blocked=true;saveStatus('Changed in another tab',true);message('Reload to use the other tab’s checkpoint, or export this one first.')}});
async function boot(){
  $('run').disabled=true;
  let initial=null;
  try{
    if(disk){
      const res=await fetch('/state',{cache:'no-store'});
      if(!res.ok)throw Error();
      const data=await res.json();
      if(data){initial=upgrade(data);revision=data.updated}
    }else{
      let raw;try{raw=localStorage.getItem(key)}catch{}
      if(raw)initial=upgrade(JSON.parse(raw));
    }
    ready=true;load(initial||fresh());$('run').disabled=false;save();
  }catch{
    blocked=true;load(fresh());saveStatus('Cannot load memory',true);
    message('Could not load the saved state. Back it up before resetting. No changes will be saved.');
  }
}


$('arrange').onclick=()=>{
  let slot=s.selected,shape=s.order[slot],color=s.colors[shape];
  modal('Arrange a toy','<p>Choose what to show Pip. Only the image and its position reach the learner.</p><div id="preview"></div><div id="choices"></div><button id="place" class="primary" style="margin-top:18px">Place toy</button>');
  const options=[dict.en.shape,dict.en.color,['Upper left','Upper right','Lower left','Middle','Lower right']];
  function draw(){
    $('preview').replaceChildren(toy(shape,color));
    $('choices').innerHTML=options.map((labels,d)=>'<div class="lesson"><h3>'+['Toy','Paint','Position'][d]+'</h3><div class="choices">'+labels.map((l,i)=>'<button type="button" data-d="'+d+'" data-i="'+i+'" aria-pressed="'+([shape,color,slot][d]===i)+'">'+(d===1?'<span class="dot" style="background:'+palette[i]+'"></span>':'')+l+'</button>').join('')+'</div></div>').join('');
    document.querySelectorAll('.choices button').forEach(btn=>{
      const i=+btn.dataset.i,d=+btn.dataset.d;
      if(!d)btn.prepend(toy(i,color));
      btn.onclick=()=>{if(!d)shape=i;else if(d===1)color=i;else slot=i;draw()};
    });
  }
  draw();
  $('place').onclick=()=>{
    const a=s.order.indexOf(shape),b=s.colors.indexOf(color);
    [s.order[a],s.order[slot]]=[s.order[slot],s.order[a]];
    [s.colors[b],s.colors[shape]]=[s.colors[shape],s.colors[b]];
    s.selected=slot;scene();s.say=describe(slot);message(s.say);commit();$('dialog').close()
  }
};
$('progress').onclick=()=>{
  const all=lessons(),done=s.seen[s.lang];
  modal('Lesson series','<p>Each language has 30 demonstrations. Practice checks and independent trials run between them.</p><div id="course">'+chapters.map((title,i)=>{
    const part=all.filter(x=>x.chapter===i),n=part.filter(x=>done.includes(x.i)).length;
    return '<details '+(i===(all[candidateList()[0]]?.chapter??0)?'open':'')+'><summary>'+title+' · '+n+' / '+part.length+'</summary>'+part.map(x=>'<div class="lesson '+(done.includes(x.i)?'done':'')+'">'+(done.includes(x.i)?'✓ ':'○ ')+esc(x.phrase)+'</div>').join('')+'</details>'
  }).join('')+'</div><p>Use Settings to switch between English and Ukrainian. Memory → Start fresh resets both courses.</p>')
};

$('challenge').onclick=showChallenge;


