// The teacher and the experiment UI live outside the student's worker.
function newLab6(){return {mind:{version:1,comparisons:[],actions:[[],[]],sensor:null,programs:[],study:null,compiler:null},log:[]}}
function validateLab6(d){
 const m=d?.mind,ok=x=>insist(x,'Invalid discovery memory.');
 const val=x=>Number.isInteger(x)&&x>=0&&x<=500000;
 ok(m?.version===1&&Array.isArray(d.log)&&d.log.length<=32&&d.log.every(x=>typeof x.title==='string'&&typeof x.note==='string'&&val(x.stage)));
 ok(Array.isArray(m.comparisons)&&m.comparisons.length<=20&&m.comparisons.every(r=>['more','fewer','equal'].includes(r.label)&&r.views.length===2&&r.views.every(v=>v.length===4&&v.every(val))));
 ok(Array.isArray(m.actions)&&m.actions.length===2&&m.actions.every(a=>a.length<=10&&a.every(t=>t.length===3&&t.every(n=>val(n)&&n<=180))));
 ok(!m.sensor||([0,1,2,3].includes(m.sensor.index)&&m.sensor.words.length===3));
 ok(Array.isArray(m.programs)&&m.programs.length<=2&&m.programs.every(p=>p&&[0,1,2].includes(p.seed)&&[0,1].includes(p.scan)&&['','put','lift','put put','lift lift','put lift','lift put'].includes(p.code)));
 if(m.study){
  const w=m.study.winner,r=w.rule;
  ok(m.programs.length===2&&['first','last','kinds','length','changes','low','high'].includes(w.n)&&['first','last','kinds','length','changes','low','high'].includes(w.x));
  ok([0,1].includes(r.call)&&[r.a,r.b].every(k=>['input','unit','state','cursor'].includes(k))&&['zero','unit','input'].includes(r.base));
  ok(['explored','projections','collisions','candidates','grammarSize'].every(k=>val(m.study[k]))&&val(w.distinct)&&val(w.support));
 }
 ok(!m.compiler||m.study&&val(m.compiler.verified));
}
let workerHandle6=null,serial6=0,session6=0,auto6=false,pending6=false,timer6,paintId6=0;
const waiting6=new Map(),experiment6=()=>s.discovery;
function request6(kind,payload,m=experiment6().mind){
 if(!workerHandle6){
  const url=URL.createObjectURL(new Blob([$('worker6').textContent],{type:'text/javascript'}));
  workerHandle6=new Worker(url);URL.revokeObjectURL(url);
  workerHandle6.onmessage=e=>{
   const {id,answer,error}=e.data,p=waiting6.get(id);
   if(p){waiting6.delete(id);if(error)p.reject(Error(error));else p.resolve(answer)}
  };
  workerHandle6.onerror=()=>{for(const p of waiting6.values())p.reject(Error('The experiment worker could not start.'));waiting6.clear()};
 }
 return new Promise((resolve,reject)=>{const id=++serial6;waiting6.set(id,{resolve,reject});workerHandle6.postMessage({id,kind,m,payload})});
}
const comparisons6=[
 [4,3,16,16,'fewer'],[3,3,10,23,'equal'],[2,4,23,9,'more'],
 [5,1,9,30,'fewer'],[1,2,29,11,'more'],[4,4,19,10,'equal'],
 [1,5,14,14,'more'],[0,3,12,17,'more'],[3,0,14,15,'fewer'],
 [2,2,18,18,'equal'],[6,5,10,13,'fewer'],[3,2,11,24,'fewer']
];
const changes6=[[[2,1,3],[1,3,4],[4,0,4],[2,3,5]],[[4,2,2],[5,1,4],[3,3,0],[2,0,2]]];
const stages6=['Compare','Join','Take away','Find a pattern','Optimize'];
const sensors6=['separate objects','colored area','occupied rows','widest row'];
const views6=['Which picture has fewer objects?','What happens when they come together?','How many remain after taking some away?','Can I reuse an earlier result?'];
let mode6=0,variant6=0,listMode6=false;
function phase6(m=experiment6().mind){
 return !m.sensor?0:!m.programs[0]?1:!m.programs[1]?2:!m.study?3:!m.compiler?4:5;
}
function leaveDiscovery(){
 session6++;paintId6++;auto6=pending6=false;clearTimeout(timer6);
 $('discovery').hidden=true;$('discoveryTab').setAttribute('aria-pressed','false');
}
function openDiscovery(){
 leaveMind7();
 interrupt();leaveSchool();$('studio').hidden=$('playground').hidden=$('language').hidden=true;
 for(const id of ['languageTab','toyTab','conceptTab'])$(id).setAttribute('aria-pressed','false');
 $('discovery').hidden=false;$('discoveryTab').setAttribute('aria-pressed','true');
 selectMode6(Math.min(phase6(),3));progress6();
}
$('discoveryTab').onclick=openDiscovery;
// Pictures are rasterized outside the worker. Labels, coordinates and counts
// never accompany a query. Each sensor frame contains RGBA and dimensions only.
function card6(n,r=0,variant=0,color=0){
 const c=document.createElement('canvas');c.width=280;c.height=146;
 const g=c.getContext('2d',{willReadFrequently:true});
 const cols=n<=4?Math.max(n,1):n<=8?Math.ceil(n/2):Math.ceil(Math.sqrt(n*1.65));
 const rows=Math.max(1,Math.ceil(n/cols)),dx=260/cols,dy=132/rows;
 const rad=Math.min(r||Math.min(25,Math.min(dx,dy)*.34),Math.min(dx,dy)*.42);
 const palette=['#347cd9','#ec9145','#209c7b','#9565c7'];
 for(let i=0;i<n;i++){
   const row=Math.floor(i/cols),j=i%cols;
   const x=140+(j-(Math.min(cols,n-row*cols)-1)/2)*dx,y=73+(row-(rows-1)/2)*dy;
   const a=variant?rad*(.7+.25*((i+variant)%3)/2):rad;
   g.fillStyle=palette[(color+(variant?i+variant:0))%4];g.beginPath();
   if(!variant||(i+variant)%3===0)g.arc(x,y,a,0,2*Math.PI);
   else if((i+variant)%3===1)g.roundRect(x-a,y-a,a*2,a*2,a*.22);
   else{g.moveTo(x,y-a);g.lineTo(x+a,y+a);g.lineTo(x-a,y+a);g.closePath()}
   g.fill();
 }
 return c;
}
function images6(cards){return cards.map(c=>c.getContext('2d').getImageData(0,0,c.width,c.height))}
function pair6([a,b,r,t]){return [card6(a,r),card6(b,t,0,1)]}
function displayCards6(cards,captions=[],special=-1){
 const box=$('cards6');box.replaceChildren();
 const cols=cards.length<=5?cards.length:Math.min(6,Math.ceil(cards.length/2));
 box.style.gridTemplateColumns='repeat('+cols+', minmax(0,1fr))';
 cards.forEach((c,i)=>{
  const f=document.createElement('figure');if(i===special)f.className='special6';
  f.append(c);if(captions[i]){let cap=document.createElement('figcaption');cap.textContent=captions[i];f.append(cap)}
  box.append(f)
 });
}
function progress6(msg){
 const phase=phase6(),d=experiment6(),m=d.mind;
 $('heading6').textContent=phase===5?'Learning record':'Lesson '+(phase+1)+' of 5 · '+stages6[phase];
 $('status6').textContent=msg||d.log.at(-1)?.note||'The new learner starts with empty numerical memory. Try One lesson to see the first pair.';
 $('stages6').innerHTML=stages6.map((x,i)=>'<button data-phase6="'+i+'" class="'+(phase>i?'learned6':phase===i?'current6':'')+'">'+(phase>i?'✓ ':i+1+' · ')+x+'</button>').join('');
 document.querySelectorAll('[data-phase6]').forEach(b=>b.onclick=()=>{if(!auto6&&!pending6){if(b.dataset.phase6==='4')notes6();else selectMode6(+b.dataset.phase6)}});
 $('teach6').innerHTML=auto6?icon('stop')+'Stop & save':phase===5?icon('play')+'Replay training':icon('play')+'Run lessons';
 $('step6').textContent=phase===5?'Review evidence':phase===3?'Explore patterns':phase===4?'Can it be faster?':'One lesson';
 $('step6').disabled=pending6||auto6;
 $('evidence6').firstElementChild.textContent=m.study?m.study.explored.toLocaleString('en-US')+' self-generated traces':m.comparisons.length+' picture pairs · '+(m.actions[0].length+m.actions[1].length)+' changes';
 ['go6','vary6','reset6','label6'].forEach(k=>$(k).disabled=auto6||pending6);
 document.querySelectorAll('[data-mode6]').forEach(b=>b.disabled=auto6||pending6);
}
const row6=(a,b)=>'<div class="math6"><small>'+esc(a)+'</small><b>'+esc(b)+'</b></div>';
function explain6(badge,title,note,detail='',tail=''){
 $('badge6').textContent=badge;
 $('solution6').innerHTML='<div class="result6">'+esc(title)+'</div><p>'+esc(note)+'</p>'+(detail?'<div class="path6">'+detail+'</div>':'')+(tail?'<div class="count6">'+esc(tail)+'</div>':'');
}
function stageDisplay6(stage){
 mode6=stage;document.querySelectorAll('[data-mode6]').forEach(b=>b.setAttribute('aria-pressed',String(stage===+b.dataset.mode6)));
 $('prompt6').textContent=views6[stage];
 $('label6').hidden=stage!==0;
}
function selectMode6(mode,ask=true){
 stageDisplay6(mode);variant6=0;listMode6=false;
 const labels=[['Picture A','Picture B'],['Start with','Bring in'],['Start with','Take away'],['Number of sets','Items per set']][mode];
 const ns=[[4,3],[4,3],[7,3],[8,3]][mode];
 $('fields6').innerHTML=labels.map((t,i)=>'<label>'+t+'<input id="num6'+i+'" type="number" min="0" max="'+(mode===3?128:24)+'" value="'+ns[i]+'"></label>').join('');
 $('vary6').textContent=mode===3?'Try unequal sets':'Change the pictures';
 $('go6').innerHTML='Ask Pip '+icon('arrow');
 if(ask)query6();
}
document.querySelectorAll('[data-mode6]').forEach(b=>b.onclick=()=>selectMode6(+b.dataset.mode6));
function showPattern6(z){
 if(z.used===false){
  $('caption6').textContent=z.xs.join(' + ')+' = '+z.value;
  explain6('Fallback',z.value+' objects','The set sizes differ. One size and the number of sets would lose information.',row6('Method','Join each set'),'I used the original action instead of the shortcut.');return
 }
 const n=z.k,x=z.x,optimized=!!experiment6().mind.compiler;
 $('caption6').textContent=n===0?'No sets':n<=10?Array(n).fill(x).join(' + ')+' = '+z.value:n+' equal sets of '+x;
 const cost=optimized?z.steps.length:z.plain;
 explain6(optimized?'Optimized':'Discovered',z.value+' objects',n+' sets of '+x+' give '+z.value+'. '+(optimized?'I can reuse a subtotal whenever the same work appears twice.':'Start at zero. For each set, join its contents to the running total.'),
 z.steps.map(([a,b,c],i)=>row6('Join '+(i+1),a+' + '+b+' = '+c)).join(''),
 optimized?z.plain+' sequential joins → '+cost+' with reuse.':z.plain+' joins after the first set. Can I make this faster?');
}
async function query6(){
 const ticket=++paintId6,mode=mode6,m=experiment6().mind;
 try{
  const many=mode===3;
  let a,b,cards,xs;
  if(listMode6){
    xs=$('sets6').value.split(',').map(v=>v.trim());
    requireUI6(xs.length<=12&&xs.every(x=>/^\d+$/.test(x)&&+x<=24),'Enter 1–12 comma-separated values between 0 and 24.');
    xs=xs.map(Number);
  }else{
    const raw=[$('num60').value,$('num61').value];[a,b]=raw.map(Number);
    requireUI6(raw.every(x=>/^\d+$/.test(x)&&+x<=(many?128:24)),'Use whole numbers from 0 to '+(many?128:24)+'.');
    xs=many?Array(a).fill(b):[a,b];
  }
  const physical=xs.length>0&&xs.length<=12&&Math.max(...xs)<=24;
  const labels=many?[]:[['A','B'],['Before','Incoming'],['Before','Removed']][mode];
  cards=physical?xs.map((x,i)=>card6(x,0,variant6,many?0:i)):[];
  if(physical)displayCards6(cards,labels,many?xs.findIndex(v=>v!==xs[0]):-1);
  else{$('cards6').style.gridTemplateColumns='1fr';$('cards6').innerHTML='<div class="large6">'+a+' sets of '+b+'</div>'}
  $('caption6').textContent='';
  $('prompt6').textContent=many?(listMode6?'Does the shortcut still work?':physical?'How many objects are here?':'Use the learned rule on numbers'):views6[mode];
  if(phase6(m)<=mode){
    explain6('Learning','I need evidence.',phase6(m)===0?'I need to find out what “fewer” refers to. Try a lesson.':'Continue through the lessons to unlock this experiment.');
    return
  }
  const z=physical?await request6('pictures',{images:images6(cards),op:many?'sequence':mode===0?'compare':mode-1}):await request6('macro',{x:b,k:a});
  if(ticket!==paintId6)return;
  if(many){showPattern6(z);return}
  if(mode===0){
    const left=z.restA||z.restB;
    $('caption6').textContent=z.paired+' matched pairs · '+left+' left over';
    explain6('Comparison',z.word==='equal'?'Same amount':z.word==='fewer'?'B has fewer':'A has fewer','I match one object on each side until one picture runs out.',row6('Picture A',z.xs[0])+row6('Picture B',z.xs[1])+row6('Unmatched',left),left?'The extra objects are in '+(z.restA?'A.':'B.'):'Every object has a partner.');
  }else if(!z.trace){
    $('caption6').textContent='There are too few objects to remove that many.';
    explain6('Stopped','Not enough','I ran out of objects. This model only works with nonnegative sets.');
  }else{
    const t=z.trace;
    cards.push(card6(t.value,0,0,2));displayCards6(cards,[...labels,'After']);
    $('caption6').textContent=z.xs[0]+(mode===1?' + ':' − ')+z.xs[1]+' = '+t.value;
    explain6('Action',t.value+' objects','Start with '+t.before+'. '+(mode===1?'Move one item in':'Lift one item out')+' for each object in the second picture.',row6('Initial set',t.before)+t.steps.map((v,i)=>row6('Move '+(i+1),v)).join(''),'I applied the same movement '+t.steps.length+' times.');
  }
 }catch(e){if(ticket===paintId6)explain6('Check','Try again',e.message)}
}
function requireUI6(ok,msg){if(!ok)throw Error(msg)}
$('go6').onclick=query6;
$('fields6').onkeydown=e=>{if(e.key==='Enter')query6()};
$('vary6').onclick=()=>{
 if(mode6===3){
   if(listMode6){selectMode6(3);return}
   listMode6=true;$('fields6').innerHTML='<label>Set sizes<input value="3, 3, 4, 3" id="sets6" maxlength="70"></label>';$('vary6').textContent='Use equal sets'
 }else variant6++;
 query6()
};
async function stepDiscovery6(instant=false){
 if(pending6)return;
 const d=experiment6(),m=d.mind,stage=phase6(),ticket=session6;
 if(stage===5){notes6();return}
 pending6=true;paintId6++;progress6('Testing the next idea…');
 let result,entry;
 try{
   if(stage===0){
     const used=d.log.filter(e=>e.stage===0).map(e=>e.index);
     const options=comparisons6.map((_,i)=>i).filter(i=>!used.includes(i));
     requireUI6(options.length,'No more distinguishing examples.');
     const decision=used.length?await request6('next',options.map(i=>images6(pair6(comparisons6[i]))),m):{pick:0,total:24};
     const index=options[decision.pick],sample=comparisons6[index],cards=pair6(sample);
     result=await request6('label',{images:images6(cards),word:sample[4]},m);
     if(ticket!==session6)return;
     const r=result.report;
     selectMode6(0,false);displayCards6(cards,['A','B']);
     $('num60').value=sample[0];$('num61').value=sample[1];
     const label=sample[4]==='equal'?'Both pictures have the same number.':'B has '+sample[4]+' objects than A.';
     $('caption6').textContent='Teacher · '+label;
     const note=result.m.sensor?'Only one explanation fits. Match individual objects and compare the leftovers.':r.remaining+' explanations still fit. I will ask for a picture pair that separates them.';
     entry={stage,index,title:(used.length?'Pip chose':'Teacher showed')+' A = '+sample[0]+', B = '+sample[1],note:label+' '+decision.total+' → '+r.remaining+' possible explanations.'};
     explain6('Evidence',r.remaining+' remaining',note,r.views[0].map((v,i)=>row6(sensors6[i],v+' vs '+r.views[1][i])).join(''),used.length?'Pip chose this test before receiving its label.':'The first pair alone cannot identify the right property.');
   }else if(stage===1||stage===2){
     const id=stage-1,k=m.actions[id].length,sample=changes6[id][k];
     requireUI6(sample,'No consistent program was found.');
     const cards=sample.map((v,i)=>card6(v,0,k,i));
     result=await request6('action',{id,images:images6(cards)},m);
     if(ticket!==session6)return;
     const r=result.report;
     selectMode6(stage,false);$('num60').value=sample[0];$('num61').value=sample[1];
     displayCards6(cards,['Before',id?'Removed':'Incoming','After']);
     $('caption6').textContent='Teacher demonstration · '+(k+1);
     const note=r.program?'Start with the first picture. '+(r.program.code==='put'?'Bring in':'Remove')+' one for each object in the second.':'I am comparing short sequences of movements against the observed result.';
     entry={stage,title:stages6[stage]+' · '+sample[0]+' and '+sample[1]+' → '+sample[2],note:r.remaining+' programs fit. '+note};
     explain6('Movement',r.program?'Rule found':r.remaining+' fit',note,row6('Initial set',r.sample[0])+row6('Second set',r.sample[1])+row6('Observed result',r.sample[2]),r.program&&r.remaining>1?'Both orders work. I kept the starting set in place.':'I tested the outcome by moving one token at a time.');
   }else{
     result=await request6(stage===3?'search':'optimize',null,m);
     if(ticket!==session6)return;
     const r=result.report;
     entry=stage===3?{stage,title:'A new two-input operation',note:'I explored '+r.explored+' sequences. In '+r.winner.support+' cases, every set had the same size. I can start at zero and join that size once per set.'}:
       {stage,title:'Reuse intermediate totals',note:'I checked '+r.verified+' cases of the optimized routine against the learned rule. Try unequal sets to see when I fall back.'};
   }
   d.mind=result.m;d.log.push(entry);save();
   if(stage>=3){selectMode6(3,false);await query6()}
   if(ticket!==session6)return;
   if(phase6()===5)auto6=false;
   pending6=false;progress6(entry.note);
   if(auto6&&!instant)timer6=setTimeout(()=>stepDiscovery6(),1700)
 }catch(e){
   if(ticket!==session6)return;
   pending6=auto6=false;progress6(e.message);throw e;
 }
}
function resetDiscovery6(){
 leaveDiscovery();s.discovery=newLab6();openDiscovery();save();
}
$('step6').onclick=()=>stepDiscovery6();
$('teach6').onclick=()=>{
 if(auto6){clearTimeout(timer6);auto6=false;progress6('Paused. Use Run lessons to continue.');save();return}
 if(phase6()===5){
  if(!confirm('Replay from empty Discovery memory? This resets this experiment only. The other labs are preserved.'))return;
  resetDiscovery6();
 }
 auto6=true;stepDiscovery6();
};
$('reset6').onclick=()=>{if(confirm('Clear only this experiment and start again?'))resetDiscovery6()};
function notes6(){
 const d=experiment6(),m=d.mind,t=m.study;
 const learned=t?'<h3>What the search selected</h3><p>Among '+t.explored+' sequences I tested '+t.projections+' ways of describing a family with two inputs. '+t.candidates+' candidate programs were tried including repeats across families.</p><div class="pre4">'+esc(JSON.stringify(t.winner,null,2))+'</div><p>When only one size occurs, start with nothing. For each set, apply the first learned movement to the running result and that size. Humans call this multiplication.</p>':'';
 modal('Lab notes','<p>Every step is saved. The isolated student receives pixel arrays for the first three stages, followed by an instruction to search.</p>'+learned+(d.log.map((e,i)=>'<div class="record6"><b>'+String(i+1).padStart(2,'0')+' · '+esc(e.title)+'</b><p>'+esc(e.note)+'</p></div>').join('')||'<p>Run a lesson to collect evidence.</p>'));
}
$('log6').onclick=$('details6').onclick=notes6;
$('help6').onclick=()=>modal('How the experiment works','<h3>Comparison</h3><p>Pip starts with four visual measurements and six ways of naming pairwise outcomes. It requests a contrasting pair and rejects inconsistent explanations.</p><h3>Actions</h3><p>The teacher supplies pictures before and after a change. Pip tests programs for handling individual tokens. Empty sets are allowed. It cannot take away more than it has.</p><h3>Investigation</h3><p>Pip checks which movement can combine arbitrary sets, generates short sequences and searches for a subset whose outcome a two-input program can reproduce. It can fail to find one.</p><h3>Optimization</h3><p>A programmed optimizer tests regrouping and sharing. Join counts exclude planning time, image processing and setup. They measure operations, not wall-clock speed.</p><h3>Isolation</h3><p>The old School lab still has its own arithmetic. A separate browser worker has access only to the new experiment. The visual sensors, candidate language, search and optimizer were provided by the developer.</p><p>Use One lesson to inspect steps individually. Run lessons advances automatically. Replay resets only the new experiment.</p>');

$('label6').onclick=async()=>{
 const d=experiment6(),m=d.mind;
 const a=Number($('num60').value),b=Number($('num61').value);
 if(![a,b].every(x=>Number.isInteger(x)&&x>=0&&x<=24)){progress6('Use sets from 0 to 24.');return}
 await query6();
 modal('Teach a comparison','<p>Picture A has '+a+' objects. Picture B has '+b+'. How would you describe B relative to A?</p><div class="action4">'+['fewer','equal','more'].map(x=>'<button data-label6="'+x+'">'+x+'</button>').join('')+'</div><p class="error" id="labelError6"></p>');
 document.querySelectorAll('[data-label6]').forEach(button=>button.onclick=async()=>{
  try{
   requireUI6(m.comparisons.length<15,'The demonstration store is full. Reset Discovery to start again.');
   const word=button.dataset.label6;
   const r=await request6('label',{images:images6([...document.querySelectorAll('#cards6 canvas')]),word},m);
   if(d.mind!==m)return;
   d.mind=r.m;const note='You labeled B as '+word+'. '+r.report.remaining+' possible explanations remain.';
   d.log.push({stage:0,title:'Your example · '+a+' and '+b,note});save();$('dialog').close();progress6(note);await query6();
  }catch(e){if($('labelError6'))$('labelError6').textContent=e.message}
 });
};
// Bridge for ordinary language queries. Only the worker answers repeated
// groups, even if School already contains a product operator.
async function askDiscovered6(text,k,x){
 const l=lang(),turn={text,role:'Question',label:'Discovery · repeated groups',out:[],ok:false};
 try{
   const z=await request6('macro',{x,k});
   turn.reply=String(z.value)+'. '+k+' sets of '+x+'.';
   if(z.steps.length)turn.reply+=' '+z.steps.map(([a,b,c])=>a+' + '+b+' = '+c).join(' · ');
   turn.ok=true;
 }catch(e){turn.reply=e.message+' Open Discovery to inspect the experiment.'}
 turn.out.push(['say',turn.reply]);
 if(lang()===l){
   l.turn++;l.history.unshift(turn);l.history.length=Math.min(l.history.length,16);save();showLanguage();
   window.dispatchEvent(new CustomEvent('pip:output',{detail:structuredClone(turn)}))
 }
 return turn;
}

