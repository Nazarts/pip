// Short Ukrainian narratives. Learn action families from aligned teacher
// examples. Recency, pronoun resolution and conditional questions are explicit.
const families8=`побачив побачила побачили помітив помітила побачило
приніс принесла принесли
побіг побігла побігли біг бігла
зробив зробила зробили
насипав насипала
поставив поставила поставили
знайшов знайшла знайшли
віддав віддала віддали
сидів сиділа
зупинився зупинилась зупинилася
дав дала дали
взяв взяла узяв узяла взяли
поплив попливла попливли
привіз привезла привезли
заніс занесла занесли
відкрив відкрила відкрили
пішов пішла пішли
вийшов вийшла вийшли
зліпив зліпила зліпили
залишив залишила залишили
полетів полетіла полетіли
показав показала показали
прочитав прочитала прочитали
повернув повернула повернули
загубив загубила загубили
купив купила купили
подарував подарувала подарували
поклав поклала поклали
посадив посадила посадили
полив полила полили
намалював намалювала намалювали
налив налила налили
кинув кинула кинули
зіграв зіграла зіграли
переклав переклала переклали
ввімкнув ввімкнула увімкнув увімкнула
зібрав зібрала зібрали
закрив закрила закрили
написав написала написали
передав передала передали
переставив переставила переставили`.split('\n').map(r=>r.split(' '));
const normWords8=t=>clean8(t).match(/[\p{L}0-9'-]+/gu)||[];
const verb8=(m,w)=>m.events.find(e=>e[0]===clean8(w))?.[1];
function lookup8(m,w){
 const t=clean8(w),i=find8(m,t);if(i>=0)return i;
 if(t.length>4){
   const base=t.replace(/(ами|ями|ові|еві|ом|ем|ою|ів)$/,'');
   if(base!==t)return find8(m,base)>=0?find8(m,base):find8(m,base+'ь')
 }
 return -1
}
const canonical8=(m,w)=>word8(m,lookup8(m,w))||clean8(w);
const bare8=w=>clean8(w).replace(/(ою|ою|а|у|я|ю|і|и|е)$/,'');
function same8(m,a,b){return !!a&&!!b&&(canonical8(m,a)===canonical8(m,b)||bare8(a)===bare8(b))}
function read8(m,text){
 const events=[],mentions=[],sentences=text.split(/[.!?\n]+/).map(l=>l.trim()).filter(Boolean);
 let last='',lastObject='';
 for(const part of sentences){
  const [clause,because='']=part.split(/,?\s+(?:бо|тому що|оскільки)\s+/i);
  const words=clause.replace(/[,:;]/g,' ').split(/\s+/).filter(Boolean);
  for(const v of words){const id=find8(m,v);if(id>=0&&!mentions.includes(id))mentions.push(id)}
  let idx=words.findIndex(w=>verb8(m,w));
  if(idx<0&&words.length>=3&&m.tagged>=30)idx=inferSlot8(m,words);
  if(idx<0)continue;
  let who=words[idx-1]||last;
  if(/^(він|вона|вони|воно|потім|тоді|згодом)$/i.test(who))who=last;
  if(!who)continue;
  last=who;
  let end=words.slice(idx+1);
  const preps=['на','в','у','до','з','біля','над','під','по','із','за','додому','поруч','перед','для'];
  const k=end.findIndex(t=>preps.includes(clean8(t)));
  const where=k<0?'':end.slice(k).join(' ');
  if(k>=0)end=end.slice(0,k);
  let to='';
  if(end.length>1&&/(ові|еві|єві|ам|ям|і|ї|ку|ру|ту)$/i.test(end.at(-1)))to=end.pop();
  if(end.length===1&&/^(його|її|їх)$/i.test(end[0])&&lastObject)end=[lastObject];
  if(end.length)lastObject=end.join(' ');
  const action=verb8(m,words[idx])||clean8(words[idx]);
  events.push({who,action,word:words[idx],obj:end.join(' '),to,where,because,clause:part})
 }
 return {events,mentions,sentences}
}
const programs8={
 reverse:[2,(a,b)=>b/a,'b ÷ a'],
 add:[2,(a,b)=>a+b,'a + b'],sub:[2,(a,b)=>a-b,'a − b'],mul:[2,(a,b)=>a*b,'a × b'],div:[2,(a,b)=>a/b,'a ÷ b'],
 diff:[2,(a,b)=>Math.abs(a-b),'|a − b|'],max:[2,Math.max,'max(a, b)'],min:[2,Math.min,'min(a, b)'],half:[1,a=>a/2,'a ÷ 2'],quarter:[1,a=>a/4,'a ÷ 4'],
 hour:[1,a=>60*a,'a × 60'],cm:[1,a=>100*a,'a × 100'],kg:[1,a=>1000*a,'a × 1000'],perimeter:[2,(a,b)=>2*(a+b),'2 × (a + b)'],
 pay:[3,(a,b,c)=>a-b*c,'a − b × c'],change:[3,(a,b,c)=>a+b-c,'a + b − c'],clock:[2,(a,b)=>60*a+b,'60 × a + b'],eat:[3,(a,b,c)=>a*b-c,'a × b − c']
};
function fit8(m,[title,t,rows]){
 const possible=Object.keys(programs8).filter(k=>{
  const [n,fn]=programs8[k];return n===rows[0].length-1&&rows.every(r=>fn(...r.slice(0,-1))===r.at(-1))
 });
 // Prefer a signed difference when the demonstrations never go below zero.
 const winner=possible[0];if(!winner)throw Error(title);
 m.math.push([t,winner]);m.examples+=rows.length
}
function compute8(m,t){
 const digits=['нуль','один','два','три','чотири',"п'ять",'шість','сім','вісім',"дев'ять",'десять','одинадцять','дванадцять','тринадцять','чотирнадцять',"п'ятнадцять",'шістнадцять','сімнадцять','вісімнадцять',"дев'ятнадцять",'двадцять'];
 t=clean8(t).replace(/[а-яєіїґ']+/gu,w=>{
   const n=digits.indexOf(w);
   if(n>=0)return String(n);return ['одна','одне'].includes(w)?'1':w==='дві'?'2':w
 });
 const ns=(t.match(/\d+(?:[.,]\d+)?/g)||[]).map(v=>Number(v.replace(',','.')));
 if(!ns.length||ns.length>3||ns.some(n=>n>1e6)||/[-−]\s*\d/.test(t))return null;
 const tokens=s=>normWords8(s).filter(w=>!/^\d+$/.test(w)).map(w=>w.length>=5?w.slice(0,4):w);
 const query=tokens(t),all=m.math.map(([p,k])=>({features:tokens(p),k})),rank=[];
 for(const {features,k} of all){
  if(programs8[k][0]!==ns.length)continue;
  const hit=[...new Set(features.filter(w=>query.includes(w)))];
  const score=hit.reduce((sum,w)=>sum+Math.log((all.length+1)/(1+all.filter(t=>t.features.includes(w)).length))+.25,0)/Math.sqrt(features.length);
  if(hit.length&&score>.63)rank.push({k,score})
 }
 rank.sort((a,b)=>b.score-a.score);
 if(!rank.length||rank.some(it=>it.k!==rank[0].k&&Math.abs(it.score-rank[0].score)<1e-6))return null;
 const k=rank[0].k,[,fn,pattern]=programs8[k],value=fn(...ns);
 if(!Number.isFinite(value))return null;
 return {value:String(+value.toFixed(6)),why:pattern.replace(/\b[abc]\b/g,w=>ns[w.charCodeAt(0)-97])+' = '+(+value.toFixed(6)),k}
}
function learnText8(m,story){
 trainSlot8(m,story.text);
 const {events}=read8(m,story.text);
 for(const e of events){
  // An event is an ordinary symbol. Story-local properties do not become
  // timeless facts about all subjects sharing a name.
  const id=sym8(m,'епізод '+(m.examples+1));
  bind8(m,id,'хто',canonical8(m,e.who),'текст');bind8(m,id,'дія',e.action,'текст');
  if(e.obj)bind8(m,id,'що',canonical8(m,e.obj),'текст');
  if(e.where)bind8(m,id,'де',e.where,'текст');
  if(e.to)bind8(m,id,'кому',e.to,'текст');
  if(e.because)bind8(m,id,'причина',e.because,'текст');
  m.examples++
 }
}
function answer8(m,text,question){
 const prompt=clean8(question);
 const skill=m.selection.routes.find(r=>prompt.startsWith(r.goal+' '));
 if(skill){try{return query9(m,skill.goal,prompt.slice(skill.goal.length+1))}catch{return null}}
 const q=prompt,w=normWords8(q),doc=read8(m,text);
 const act=w.map(v=>verb8(m,v)).find(Boolean)||w.find(v=>doc.events.some(e=>e.action===v));
 const there=doc.events.filter(e=>!act||act===e.action);
 let matches=there.filter(e=>w.some(x=>same8(m,x,e.who)||same8(m,x,e.obj)));
 if(!matches.length&&act&&there.length===1){
   const pivot=w.indexOf(w.find(x=>verb8(m,x)===act||x===act));
   if(w.length<=2||pivot<0||w.slice(pivot+1).every(x=>['він','вона','вони'].includes(x)))matches=there
 }
 const event=/спочатку|перш/.test(q)?matches[0]:matches.at(-1);
 const explain=(value,why)=>({value,why});
 if(/скільки.*коліс/.test(q)&&m.math.some(t=>t[1]==='mul')){
   const count=Number(q.match(/\d+/)?.[0]);
   const v=w.map(t=>lookup8(m,t)).find(i=>i>=0&&list8(m,i,'коліс у прикладі').length);
   if(v!==undefined&&Number.isSafeInteger(count)){
    const each=Number(word8(m,list8(m,v,'коліс у прикладі')[0]));
    return explain(String(programs8.mul[1](count,each)),word8(m,v)+' · у нашому прикладі '+each+' колеса, '+count+' × '+each)
   }
 }
 if(/розв'яз|скільки|більше|менше|половин|чверть|площа|периметр/.test(q)){
   const calc=compute8(m,/\d/.test(q)?q:text+' '+q);
   if(calc)return calc
 }
 const mentions=w.map(t=>lookup8(m,t)).filter(id=>id>=0);
 const context=doc.mentions.filter(id=>photos8.includes(word8(m,id)));
 if(/яка погода|знадобиться|вдягнути|взяти з собою/.test(q)){
   const weather=context.find(id=>photos8.indexOf(word8(m,id))>=10);
   if(weather!=null){
    const value=q.includes('погода')?weather:list8(m,weather,'знадобиться')[0];
    if(value!=null)return explain(word8(m,value),'Ознака в тексті — '+word8(m,weather))
   }
 }
 if(q.includes('кольор')){
  const target=w.at(-1),terms=normWords8(text);
  for(let i=0;i<terms.length;i++)if(same8(m,terms[i],target)){
    const color=[terms[i-1],terms[i+1]].find(k=>k&&list8(m,k,'описує').includes(find8(m,'колір')));
    if(color)return explain(color,'Ознака біля назви предмета')
  }
 }
 if(/спільн/.test(q)&&mentions.length>=2){
  const [a,b]=mentions.slice(-2),both=list8(m,a,'є').filter(i=>list8(m,b,'є').includes(i));
  const common=both.flatMap(id=>m.edges.filter(e=>e[0]===id&&e[3]==='узагальнення').map(e=>word8(m,e[1])+' '+display8(m,word8(m,e[1]),e[2])));
  if(common.length)return explain([...new Set(common.some(t=>!t.startsWith('активує'))?common.filter(t=>!t.startsWith('активує')):common)].join(', '),'Спільні символи · '+both.map(id=>word8(m,id)).join(', '))
 }
 if(!act&&/форм|що має|скільки сторін|що дає|як руха/.test(q)){
  const rel=q.includes('форм')?'форма':q.includes('сторін')?'кількість сторін':q.includes('дає')?'дає':q.includes('руха')?'рухається':'має';
  const id=mentions.slice().reverse().find(i=>explain8(m,i,rel))??context[0];if(id!=null){
   const a=explain8(m,id,rel);
   if(a&&!(rel==='форма'&&a.trace.some(e=>word8(m,e[1])==='має')&&!a.trace.some(e=>mentions.includes(e[2]))))return explain(a.value,a.trace.map(e=>e.slice(0,3).map(i=>word8(m,i)).join(' ')).join(' → '))
  }
 }
 if(event&&(!act||event.action===act)){
  const field=q.startsWith('хто')?'who':q.startsWith('кому')?'to':q.startsWith('чому')?'because':/^(де|куди|звідки)/.test(q)?'where':q.startsWith('що')?'obj':'';
  if(field&&event[field])return explain(event[field],event.clause)
 }
 // Query any predicate in the graph, including those supplied after training.
 if(!act&&mentions.length){
  for(const id of mentions.slice().reverse()){
    const rel=reach8(m,id).find(t=>{
      const predicate=word8(m,t.edge[1]);return predicate.length>1&&(' '+q+' ').includes(' '+predicate+' ')
    });
    if(rel)return explain(word8(m,rel.edge[2]),rel.trace.map(e=>e.slice(0,3).map(i=>word8(m,i)).join(' ')).join(' → '))
  }
 }
 return null
}
const course8=[
 ...vocab8.map(words=>({caption:words[0]+' · словоформи',teach(m){const found=words.map(t=>find8(m,t)).find(i=>i>=0),id=found??sym8(m,words[0]);if(find8(m,words[0])<0)alias8(m,id,words[0]);for(const a of words.slice(1))if(find8(m,a)<0)m.names[id].push(clean8(a))}})),
 ...observations8.map(([a,...all])=>({caption:a+' · властивості',teach(m){for(const t of all){const [p,b]=t.split(':');teachFact8(m,a,p,b,'спостереження')}}})),
 ...['червоний','синій','білий','жовтий','зелений','чорний','сірий','рожевий','блакитний','коричневий'].map(color=>({caption:'Ознака · '+color,teach(m){
   const root=color.slice(0,-2),id=sym8(m,color);
   for(const end of ['а','у','е','і','ого','им'])if(find8(m,root+end)<0)m.names[id].push(root+end);
   bind8(m,id,'описує','колір','текст')
 }})),
 ...families8.map(words=>({caption:words.join(' · '),teach(m){for(const w of words)m.events.push([w,words[0]])}})),
 ...prose8.map(story=>({caption:story.title,teach:m=>learnText8(m,story)})),
 ...tasks8.map(row=>({caption:row[0],teach:m=>fit8(m,row)})),
 ...[
  [0,'Є #. Доклали ще #. Скільки стало?'],[0,'Було # і додали #. Скільки разом?'],
  [1,'З # забрали #. Скільки залишилося?'],[1,'Мали #. Витратили #. Скільки лишилось?'],
  [2,'# рядів по # місць. Скільки всього?'],[3,'# предметів поділили порівну на # частин. Скільки в одній?'],
  [3,'# друзів поділили # горіхів порівну. Скільки отримав кожен?'],
  [4,'На скільки # більше за #?'],[4,'На скільки # менше за #?'],
  [10,'Переведи # метрів у сантиметри.']
 ].map(([i,t],j)=>({caption:'Інше формулювання · '+tasks8[i][0],teach(m){
    if(j===6)fit8(m,['Обернений порядок',t,[[3,18,6],[4,24,6],[6,18,3]]]);
    else fit8(m,[tasks8[i][0],t,tasks8[i][2]])
 }})),
 ...[0,1,2,3].map(i=>({caption:'Фото · етап '+(i+1),teach(m){
  const {matrix,...eye}=assets8.steps[i];m.eye=structuredClone(eye);
  m.edges=m.edges.filter(e=>e[3]!=='схожість'&&e[3]!=='зображення');
  const c=floats8(eye.centers);
  for(let k=0;k<photos8.length;k++){
   const x=c.slice(k*256,k*256+256);
   visualFacts8(m,photos8[k],Array.from(x));
   const sims=photos8.map((name,j)=>({name,d:j===k?-1:x.reduce((s,v,t)=>s+v*c[j*256+t],0)})).sort((a,b)=>b.d-a.d);
   bind8(m,photos8[k],'схоже на',sims[0].name,'схожість')
  }
 }}))
];
function lessons8(m,n,source){
 const end=Math.min(course8.length,m.unit+n);
 while(m.unit<end){course8[m.unit].teach(m);m.unit++}
 acquire8(m,source);abstract8(m)
}
// A small structured perceptron learns which token fills the action slot.
// Teacher verb pairs label known actions. Weight updates use whole clauses.
// No question, answer, topic, picture label or sentence ID enters the features.
function slot8(words,j){
 const x=clean8(words[j]),prev=clean8(words[j-1]||''),next=clean8(words[j+1]||'');
 return ['pos'+Math.min(4,j),'size'+Math.min(x.length,8),'w:'+x,'prev:'+prev,'next:'+next,'pre-end:'+prev.slice(-1),'post-end:'+next.slice(-1),
 'a:'+x.slice(0,2),'z:'+x.slice(-1),'zz:'+x.slice(-2),'zzz:'+x.slice(-3),'c:'+Number(/^[А-ЯІЇЄҐ]/.test(words[j]))]
}
function inferSlot8(m,words){
 let best=-1,max=0;
 for(let i=0;i<words.length;i++){
  const score=slot8(words,i).reduce((sum,k)=>sum+(m.tagger[k]||0),0);
  if(score>max){max=score;best=i}
 }
 return best
}
function trainSlot8(m,text){
 for(const clause of text.split(/[.!?\n]+/)){
  const words=clause.trim().split(/,?\s+(?:бо|тому що|оскільки)\s+/i)[0].split(/\s+/).filter(Boolean);
  if(!words.length)continue;
  const idx=words.findIndex(v=>verb8(m,v)),pred=inferSlot8(m,words);
  m.tagged++;
  if(pred===idx)continue;
  for(const [j,dir] of [[pred,-1],[idx,1]])if(j>=0)for(const k of slot8(words,j))m.tagger[k]=(m.tagger[k]||0)+dir
 }
}

function display8(m,rel,id){
 const t=word8(m,id);
 if(rel==='рухається'&&t==='дорога')return 'дорогою';
 if(rel==='вигодовує малят'&&t==='молоко')return 'молоком';
 if(rel==='живиться'&&t==='рослинами')return 'рослинами';
 return t
}
