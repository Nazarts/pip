// An episode is resumable at every boundary, including after asking a question.
function blankRoom7(id=0){
 return {id,presses:[0,0,0],links:[null,null,null],pending:null,seen:[],tracks:[]}
}
function newInquiry7(){
 return {room:blankRoom7(),facts:{},log:[],totals:{questions:0,tests:0,failed:0,confirmed:0},skill:[[0,0],[0,0],[0,0]]}
}
function validateInquiry7(q){
 const ok=t=>{if(!t)throw Error('Invalid inquiry data.')},index=i=>Number.isInteger(i)&&i>=0&&i<3,small=n=>Number.isSafeInteger(n)&&n>=0;
 const room=q.room;
 ok(small(room.id)&&room.presses.length===3&&room.presses.every(small)&&room.links.length===3&&room.links.every(i=>i===null||index(i)));
 ok(Array.isArray(room.tracks)&&room.tracks.length<=3&&room.tracks.every(v=>v==null||small(v)&&v<18));
 ok(Array.isArray(room.seen)&&room.seen.every(index)&&room.seen.length<=3&&maps7(room.links).length>0);
 ok(q.log.length<=90&&Array.isArray(q.log)&&q.log.every(a=>typeof a.note==='string'&&typeof a.title==='string'&&small(a.world)));
 ok(q.skill.length===3&&q.skill.every(a=>a.length===2&&a.every(small)));
 ok(['questions','tests','failed','confirmed'].every(t=>small(q.totals[t])));
 ok(q.facts&&Object.keys(q.facts).every(k=>/^(?:[0-9]|1[0-7])$/.test(k)&&q.facts[k].vector.length===64&&q.facts[k].vector.every(small)&&typeof q.facts[k].what==='string'&&typeof q.facts[k].use==='string'));
 const a=room.pending;
 if(a){
  ok(['ask','predict','control','test','repeat'].includes(a.phase)&&index(a.key)&&index(a.focus)&&small(a.track)&&a.track<18&&a.vector.length===64&&a.vector.every(small)&&typeof a.question==='string');
  ok(a.votes.length===3&&a.votes.every(i=>i===null||index(i)));
  if(a.phase==='repeat')ok(index(a.observed));
  if(['control','test','repeat'].includes(a.phase))ok(index(a.predicted))
 }
 ok(JSON.stringify(q).length<300000);
}
const objects7=[
 ['Лампа','Освітлює стіл. Коли ввімкнена, під абажуром видно світло.','Стійка з абажуром і лампочкою'],
 ['Вентилятор','Рухає повітря обертанням лопатей.','Кругла решітка з чотирма лопатями на підставці'],
 ['Гучномовець','Перетворює сигнал на звук. На малюнку звук позначають хвилі.','Корпус із двома круглими динаміками'],
 ['Поливальна система','Подає воду до рослини. Шукай краплі над горщиком.','Труба з насадкою над рослиною'],
 ['Рулонна штора','Регулює кількість світла, закриваючи або відкриваючи вікно.','Рулон полотна над вікном'],
 ['Фітолампа','Дає рослинам додаткове світло.','Панель із лампочками над сіянцями']
];
const letters7='ABC';
const criteria7=['однакова позначка','розташування над кнопкою','сусід праворуч по колу'];
function say7(q,title,note,tone='soft7'){
 q.log.unshift({world:q.room.id,title,note,tone});q.log.length=Math.min(q.log.length,90);
}
function seeWorld7(room,canvas,store,b){
 const {types,place}=chamber7(room.id,room.presses,canvas);
 const g=canvas.getContext('2d');
 function badge(j,key){
   const w=key?66:40,x=120+j*240,y=key?345:251;
   const im=g.getImageData(x*2-w,y*2-w,2*w,2*w);
   const d=diagnose7(store,b,im);
   return {label:b.labels[d.best]||null,guess:b.labels[d.top],confidence:d.p[d.top]};
 }
 return {types,place,features:frame7(canvas).map(profile7),panels:types.map((_,j)=>badge(j,false)),buttons:types.map((_,j)=>badge(j,true))};
}
// A coarse brightness map is learned for each appearance. Slot numbers are
// stable for one episode. The teacher's type IDs never enter matching.
function profile7(pixels){
 const accum=new Array(64).fill(0);
 for(let y=0;y<360;y+=3)for(let x=0;x<400;x+=2){
   const i=4*(400*y+x);
   accum[Math.floor(y/45)*8+Math.floor(x/50)]+=(pixels[i]+pixels[i+1]+pixels[i+2])/3;
 }
 return accum.map(v=>Math.round(v/375))
}
function recall7(q,x){
 let nearest=null,score=12;
 for(const [id,f] of Object.entries(q.facts)){
  const d=x.reduce((s,v,i)=>s+Math.abs(v-f.vector[i]),0)/64;
  if(d<score){nearest=+id;score=d}
 }
 return nearest
}
// Synthesize all one-to-one maps consistent with observations in this
// scene. Ask where surviving maps disagree, using past heuristic reliability
// to weight predictions. No possible wiring is excluded by a tutor's claim.
function maps7(links){
 const maps=[];
 function visit(prefix){
  const i=prefix.length;
  if(i===links.length){maps.push(prefix);return}
  for(let j=0;j<links.length;j++){
    if(!prefix.includes(j)&&(links[i]===null||links[i]===j))visit([...prefix,j])
  }
 }
 visit([]);return maps
}
function uncertainty7(q,maps,key,votes){
 const bins=[0,0,0];
 for(const m of maps){
  let weight=1;
  votes.forEach((v,i)=>{
    const [hits,n]=q.skill[i];
    if(v===m[key]&&n)weight+=2*(hits+1)/(n+2)
  });
  bins[m[key]]+=weight;
 }
 const total=bins.reduce((s,x)=>s+x,0);
 return bins.reduce((h,w)=>w?h-w/total*Math.log2(w/total):h,0)
}
function planQuestion7(q,obs){
 const room=q.room,maps=maps7(room.links);
 // Prefer unresolved links, unknown items, then low-confidence perceptions.
 const choices=obs.buttons.map((z,j)=>{
   const match=obs.panels.findIndex(o=>o.label&&o.label===z.label);
   const focus=match>=0?match:j,known=recall7(q,obs.features[focus]);
   const info=uncertainty7(q,maps,j,[match,j,(j+1)%3]);
   const priority=info+(known===null)*3 + +!room.seen.includes(focus)*2 + (1-z.confidence);
   return {j,focus,match,priority,known}
 }).filter(t=>room.links[t.j]===null).sort((a,b)=>b.priority-a.priority);
 if(!choices.length)return;
 const {j,focus,match,known}=choices[0],letter=letters7[j],vector=obs.features[focus];
 const track=known??(Object.keys(q.facts).length%18);
 const label=tag7(obs.buttons[j].label);
 const question=(known===null?'Що це за предмет №'+(focus+1)+' і для чого він? ':'За виглядом №'+(focus+1)+' нагадує «'+q.facts[known].what+'». Що зміниться після вмикання? ')+
 (q.totals.failed?'Позначки вже вводили мене в оману. Що може вмикати кнопка ':'З яким приладом може бути пов’язана кнопка ')+letter+' («'+label+'»)?';
 room.pending={phase:'ask',key:j,focus,track,vector,question,votes:[match<0?null:match,j,(j+1)%3]};
 say7(q,'Моє запитання',question);
}
function tutorInput7(a,obs){
 return {question:a.question,appearance:objects7[obs.types[a.focus]][2],device:a.focus+1,
   devices:obs.panels.map((z,i)=>({number:i+1,mark:tag7(z.label),appearance:objects7[obs.types[i]][2]})),
   button:tag7(obs.buttons[a.key].label)};
}
async function teacher7(a,obs,settings,signal){
 if(settings.teacher==='ollama'){
   if(!disk)throw Error('Для Ollama запусти python3 run.py або вибери вбудованого вчителя.');
   const r=await fetch('/ask',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model:settings.model,...tutorInput7(a,obs)}),signal});
   if(!r.ok)throw Error('Ollama не відповіла коректно. Перевір модель у налаштуваннях або вибери вбудованого вчителя. Запит збережено.');
   const m=await r.json();return {...m,source:'Ollama',hint:m.device-1}
 }
 const [what,use]=objects7[obs.types[a.focus]];
 return {what,use,hint:a.votes[0]??a.key,source:'Вбудований учитель'}
}
function remember7(q,answer){
 const a=q.room.pending;
 q.totals.questions++;
 q.room.tracks[a.focus]=a.track;
 q.facts[a.track]={vector:a.vector,what:answer.what,use:answer.use,source:answer.source};
 if(!q.room.seen.includes(a.focus))q.room.seen.push(a.focus);
 a.hint=answer.hint;a.phase='predict';
 say7(q,answer.source+' · підказка',answer.what+'. '+answer.use+' Можливий зв’язок із №'+(answer.hint+1)+'.');
}
function predict7(q){
 const a=q.room.pending;
 const scores=a.votes.map((j,i)=>{
   const [hits,trials]=q.skill[i];
   return j===null||q.room.links.includes(j)?-1:(hits+1)/(trials+2)+.075*(a.hint===j)
 });
 const k=scores.indexOf(Math.max(...scores));
 const left=[...new Set(maps7(q.room.links).map(m=>m[a.key]))];
 a.predicted=scores[k]<0?left[0]:a.votes[k];a.phase='control';
 const why=left.length===1?'лише одна схема узгоджується з дослідами':scores[k]<0?'залишився вільний прилад':criteria7[k]+(q.skill[k][1]?' (збігів '+q.skill[k].join('/')+')':' (перша спроба)');
 say7(q,'Гіпотеза','Якщо натисну '+letters7[a.key]+', зміниться №'+(a.predicted+1)+'. Підстава — '+why+'.','warn7');
}
// Compare the actual device regions. Switch tiles and their lights are outside
// these windows. A no-op is a control. No target index comes from the simulator.
function frame7(c){
 const g=c.getContext('2d');
 return [0,1,2].map(i=>g.getImageData(40+i*480,84,400,360).data)
}
function differences7(first,next){
 return first.map((v,j)=>{
  let changed=0;for(let i=0;i<v.length;i+=4)
   if(Math.abs(v[i]-next[j][i])+Math.abs(v[i+1]-next[j][i+1])+Math.abs(v[i+2]-next[j][i+2])>75)changed++;
  return changed;
 })
}
function probe7(room,c,key){
 chamber7(room.id,room.presses,c);const before=frame7(c),next=room.presses.slice();
 if(key!==null)next[key]++;
 chamber7(room.id,next,c);
 const diff=differences7(before,frame7(c)),changed=[0,1,2].filter(j=>diff[j]>100);
 return {diff,changed,next};
}
function verifyAction7(q,c){
 const room=q.room,a=room.pending,control=a.phase==='control';
 const {diff,changed,next}=probe7(room,c,control?null:a.key);
 if(control){
  if(changed.length)throw Error('Сцена змінюється без дії. Перевірку зупинено.');
  a.phase='test';say7(q,'Контроль','Я нічого не натискав. На всіх трьох зображеннях без змін.');return;
 }
 if(changed.length!==1)throw Error('Зміна неоднозначна. Я утримаюся від висновку.');
 const j=changed[0],letter=letters7[a.key];
 room.presses=next;q.totals.tests++;
 if(a.phase==='test'){
   a.observed=j;a.phase='repeat';const match=j===a.predicted;
   if(!match)q.totals.failed++;
   say7(q,match?'Перше спостереження':'Прогноз спростовано',letter+' → №'+(j+1)+'. Змінилося '+diff[j]+' пікселів. '+(match?'Перевірю ще раз.':'Я очікував №'+(a.predicted+1)+'. Перевірю нову версію.'),match?'soft7':'warn7');return;
 }
 if(a.observed!==j||room.links.includes(j)){
   room.pending=null;say7(q,'Непевний результат','Повтор не узгоджується з попередніми спостереженнями.','warn7');return
 }
 a.votes.forEach((vote,i)=>{if(vote!==null){q.skill[i][0]+=+(vote===j);q.skill[i][1]++}});
 room.links[a.key]=j;room.pending=null;q.totals.confirmed++;
 say7(q,'Зв’язок підтверджено',letter+' → №'+(j+1)+'. Повторне натискання знову змінило лише цей прилад. Висновок стосується цього світу.','good7')
}
async function exploreStep7(q,c,store,b,settings,signal,ask=teacher7){
 const obs=seeWorld7(q.room,c,store,b),a=q.room.pending;
 if(!a)planQuestion7(q,obs);
 else if(a.phase==='ask')remember7(q,await ask(a,obs,settings,signal));
 else if(a.phase==='predict')predict7(q);
 else verifyAction7(q,c)
}
