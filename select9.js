// All branches fit on demonstrations only. Validation answers are passed to
// judge9 AFTER hypotheses are fixed. The exam never enters the learner.
function blank9(){
 return {round:0,bonus:true,routes:[],history:[],compact:{},next:1}
}
const kinds9={direct:'За прикладами',prior:'Відомий символ',create:'Новий символ',oldfn:'Відомий спосіб',formula:'Нова формула',constant:'Найчастіша відповідь'};
function validate9(m){
 const a=m.selection;
 const check=x=>{if(!x)throw Error('Пошкоджений запис відбору')};
 check(a&&Number.isInteger(a.round)&&a.round>=0&&a.round<=cases9.length&&typeof a.bonus==='boolean');
 check(Array.isArray(a.routes)&&a.routes.length<=80&&Array.isArray(a.history)&&a.history.length<=80);
 check(a.routes.length===a.history.length&&a.round<=a.routes.length);
 for(const [i,r] of a.routes.entries()){
   const h=a.history[i];
   check(h.goal===r.goal&&Array.isArray(h.check)&&h.check.length>=2&&Array.isArray(h.trials)&&Number.isInteger(h.winner));
   check(h.trials[h.winner]?.kind===r.model.kind&&h.trials.every(t=>Object.hasOwn(kinds9,t.kind)&&Number.isFinite(t.score)&&Array.isArray(t.answers)&&t.answers.length===h.check.length));
   check(typeof r.goal==='string'&&r.goal.length<=60&&Object.hasOwn(kinds9,r.model.kind));
   const v=r.model;
   if(v.id!=null)check(!!m.names[v.id]);
   if(v.body)check(v.body.length>0&&v.body.length<=12&&v.body.every(t=>typeof t==='string'&&t.includes('=')));
   if(v.fn)check(Object.hasOwn(programs8,v.fn));
   if(v.tree)checkTree9(v.tree);
   check(typeof r.numeric==='boolean'&&Array.isArray(r.examples)&&r.examples.length<=48)
 }
 check(JSON.stringify(a).length<750000)
}
function attribute9(a){return clean8(a.includes('=')?a:'має='+a).split('=').map(clean8).join('=')}
const key9=body=>[...new Set(body)].sort().join('|');
const covers9=(features,body)=>body.every(t=>features.includes(t));
function dictionary9(m){
 const groups=new Map();
 for(const [a,p,b,s] of m.edges)if(s==='узагальнення'){
  if(!groups.has(a))groups.set(a,[]);
  groups.get(a).push(word8(m,p)+'='+word8(m,b))
 }
 const map=new Map();
 for(const [id,body] of groups)map.set(key9(body),{id,body});
 for(const {model:r} of m.selection.routes)if(r.body&&r.id!=null)map.set(key9(r.body),{id:r.id,body:r.body});
 return map
}
function mode9(rows){
 const freq=new Map();
 for(const [,v] of rows)freq.set(v,(freq.get(v)||0)+1);
 return [...freq.keys()].sort((a,b)=>freq.get(b)-freq.get(a)||String(a).localeCompare(String(b),'uk'))[0]
}
function nearest9(rows,x){
 let best=-1,neighbors=[];
 for(const row of rows){
  const common=row[0].filter(t=>x.includes(t)).length,sim=common/(x.length+row[0].length-common);
  if(sim>best){best=sim;neighbors=[row]}
  else if(sim===best)neighbors.push(row)
 }
 return mode9(neighbors)
}
function eval9(model,x){
 if(model.kind==='constant')return model.fallback;
 if(model.kind==='direct')return nearest9(model.rows,x);
 if(model.fn)return programs8[model.fn][1](...x);
 if(model.tree)return value9(model.tree,x);
 return covers9(x,model.body)?model.yes:model.no;
}
function hits9(model,rows){return rows.reduce((n,[x,y])=>n+Number(eval9(model,x)===y),0)}
function proposals9(m,train){
 const seen=dictionary9(m),features=new Map(),all=[];
 // Only observed (not arbitrary synthetic) conjunctions of up to 3 terms.
 for(const [x] of train){
  for(let i=0;i<x.length;i++){
   const add=body=>features.set(key9(body),body);
   add([x[i]]);
   for(let j=0;j<i;j++){
    add([x[j],x[i]]);
    for(let k=0;k<j;k++)add([x[k],x[j],x[i]])
   }
  }
 }
 for(const [sig,{body}] of seen)if(body.length<=12&&train.some(([x])=>covers9(x,body)))features.set(sig,body);
 for(const [sig,body] of features){
  const yes=[],no=[];
  for(const row of train)(covers9(row[0],body)?yes:no).push(row);
  if(yes.length<2||!no.length)continue;
  const r={body,yes:mode9(yes),no:mode9(no)};
  if(r.yes===r.no)continue;
  if(seen.has(sig))all.push({...r,kind:'prior',id:seen.get(sig).id,cost:0});
  all.push({...r,kind:'create',cost:1+body.length,duplicate:seen.has(sig)});
 }
 return all
}
// Programs are arithmetic syntax trees, never code strings.
const operators9=['+','−','×'];
function checkTree9(t,depth=0){
 if(t===0||t===1)return;
 if(!Array.isArray(t)||!operators9.includes(t[0])||t.length!==3||depth>=3)throw Error('Некоректна формула');
 checkTree9(t[1],depth+1);checkTree9(t[2],depth+1)
}
function value9(t,x){
 if(typeof t==='number')return x[t];
 const a=value9(t[1],x),b=value9(t[2],x);
 return t[0]==='+'?a+b:t[0]==='−'?a-b:a*b
}
function expr9(t){
 return typeof t==='number'?'ab'[t]:'('+expr9(t[1])+' '+t[0]+' '+expr9(t[2])+')'
}
function programs9(m){
 const a=[],levels=[[0,1]],known=new Set(),made=new Set();
 const signature=fn=>[[2,3],[5,1],[3,8],[6,6],[11,7],[1,12],[9,4],[1,1],[8,2],[4,7],[7,10],[5,9],[9,8],[3,5],[2,11],[10,13]].map(fn).join(',');
 function offer(v){
  const key=signature(x=>eval9(v,x));
  if(v.kind==='oldfn'){
    if(!known.has(key))a.push(v);known.add(key)
  }else if(!made.has(key)){
    made.add(key);a.push({...v,duplicate:known.has(key)})
  }
 }
 for(const fn of new Set(m.math.map(t=>t[1])))if(programs8[fn][0]===2)offer({kind:'oldfn',fn,cost:0});
 for(const r of m.selection.routes)if(r.model.tree)offer({kind:'oldfn',tree:r.model.tree,cost:0});
 for(let n=1;n<=3;n++){
  levels.push([]);
  for(let l=0;l<n;l++)for(const x of levels[l])for(const y of levels[n-1-l])for(const op of operators9){
   if(op!=='−'&&expr9(x)>expr9(y))continue;
   const tree=[op,x,y];levels[n].push(tree);offer({kind:'formula',tree,cost:n})
  }
 }
 return a
}
function describe9(v){
 if(v.fn)return programs8[v.fn][2];
 if(v.tree)return expr9(v.tree);
 if(v.body)return v.body.map(t=>t.replace(/^має=/,'').replace('=',' ')).join(' + ')+' → '+v.yes+' · інакше '+v.no;
 if(v.kind==='direct')return 'Найбільша частка спільних ознак';
 return String(v.fallback)
}
function branches9(m,train,numeric){
 const search=numeric?programs9(m):proposals9(m,train);
 const out=[{kind:'constant',fallback:mode9(train),cost:0}];
 if(!numeric)out.push({kind:'direct',rows:train,cost:0});
 // Beam pruning is based on training score only. Include the best duplicate
 // for inspection. It cannot trigger a new allocation.
 for(const kind of ['prior','oldfn','create','formula']){
  const ranked=search.filter(v=>v.kind===kind).map(v=>({v,h:hits9(v,train)})).sort((a,b)=>b.h-a.h||a.v.cost-b.v.cost);
  const fresh=ranked.filter(t=>!t.v.duplicate).slice(0,2);
  for(const t of fresh)out.push(t.v);
  const dup=ranked.find(t=>t.v.duplicate);
  if(dup)out.push(dup.v)
 }
 return {out,searched:search.length}
}
function judge9(model,check,bonus){
 let used=0,abolished=0;
 const answers=check.map(([x,y])=>{
   const guess=eval9(model,x);
   if(model.body){
    const matched=covers9(x,model.body);
    if(matched&&guess===y)used++;
    if(model.no===y)abolished++;
   }
   return guess
 });
 const hits=answers.filter((z,i)=>z===check[i][1]).length;
 // Masking the proposed node must hurt on unseen examples. Compare against
 // the implicit else branch, without modifying any demonstrated fact.
 const gain=model.body?hits-abolished:0;
 const credit=bonus&&model.kind==='create'&&!model.duplicate&&used>0&&gain>0?.25:0;
 const score=hits+credit-.01*model.cost;
 return {kind:model.kind,desc:describe9(model),hits,used,gain,credit,cost:model.cost,score,duplicate:!!model.duplicate,answers}
}
function race9(m,train,check,numeric,bonus=m.selection.bonus){
 const {out,searched}=branches9(m,train,numeric);
 // An old node with identical routing on ALL observable examples is a
 // behavioural duplicate even if the textual feature list differs.
 const inputs=train.concat(check).map(r=>r[0]);
 const known=numeric?[]:[...dictionary9(m).values()];
 for(const v of out)if(v.kind==='create'&&!v.duplicate){
   if(known.some(t=>inputs.every(x=>covers9(x,v.body)===covers9(x,t.body))))v.duplicate=true
 }
 const trials=out.map(v=>judge9(v,check,bonus));
 const priority={prior:3,oldfn:3,direct:2,constant:1,create:0,formula:0};
 const winner=trials.reduce((i,t,j)=>!t.duplicate&&(t.score>trials[i].score+1e-9||
  (t.score===trials[i].score&&priority[t.kind]>priority[trials[i].kind]))?j:i,0);
 return {winner,model:out[winner],trials,searched}
}
function newId9(m){
 let id=m.names.length+1;while(find8(m,'◇'+id)>=0)id++;
 return sym8(m,'◇'+id)
}
function apply9(m,goal,train,check,numeric=false){
 if(m.selection.routes.length>=80)throw Error('Досягнуто ліміту 80 дослідів у цьому стані.');
 if(m.selection.routes.some(r=>r.goal===goal)||m.edges.some(e=>word8(m,e[1])===goal))throw Error('Вибери нову назву завдання. Старі відповіді збережено.');
 const {winner,model,trials,searched}=race9(m,train,check,numeric);
 const route={goal,numeric,model,examples:train};
 if(model.kind==='create')model.id=newId9(m);
 if(model.body){
  // Persist exactly the winning predicate. Candidate names never enter memory.
  for(const pair of model.body){
   const [p,b]=pair.split('=');bind8(m,model.id,p,b,'узагальнення')
  }
  bind8(m,model.id,goal,model.yes,'перевірене правило');
  for(const [j,[x]] of train.entries()){
   const key='приклад '+(m.selection.routes.length+1)+'·'+(j+1);
   for(const pair of x){const [p,b]=pair.split('=');bind8(m,key,p,b,'дослід')}
  }
 }
 if(numeric&&model.kind!=='constant')bind8(m,goal,'обчислюється',describe9(model),'перевірене правило');
 m.selection.routes.push(route);
 m.selection.history.push({goal,check,trials,winner,searched,bonus:m.selection.bonus});
 abstract8(m);
 return route
}
function parseRows9(text,numeric,answer=true){
 const lines=text.split('\n').map(t=>t.trim()).filter(Boolean);
 if(lines.length>24||!lines.length)throw Error('Введи від 1 до 24 рядків.');
 return lines.map(row=>{
  const parts=row.split('→').map(clean8);
  if(parts.length!==(answer?2:1)||parts.some(t=>!t||t.length>240))throw Error('Кожен приклад має містити ознаки, знак → та відповідь.');
  const x=parts[0].split(',').map(clean8),y=parts[1];
  if(numeric){
    if(x.length!==2||[...x,...(answer?[y]:[])].some(t=>!/^[-]?\d{1,6}$/.test(t)))throw Error('Потрібна пара цілих чисел через кому.');
    return [x.map(Number),answer?Number(y):null]
  }
  if(x.length>8||x.some(t=>!t||t.includes('|')||t.startsWith('◇')||t.length>50||t.split('=').length>2||t.split('=').some(s=>!s.trim()))||y?.length>55)throw Error('Потрібно 1–8 коротких ознак через кому.');
  return [[...new Set(x.map(attribute9))].sort(),y??null]
 })
}
function submit9(m,goal,train,check,numeric){
 goal=clean8(goal);
 if(!goal||goal.length>55||goal.startsWith('◇'))throw Error('Вкажи коротку назву завдання.');
 if(train.length<3||check.length<2)throw Error('Треба хоча б 3 навчальні й 2 перевірочні приклади.');
 const keys=[...train,...check].map(row=>JSON.stringify(row[0]));
 if(new Set(keys).size!==keys.length)throw Error('Знайдено повтор. Перевірку слід провести на інших прикладах.');
 if(!numeric&&new Set(train.map(t=>t[1])).size!==2)throw Error('Потрібні два різні варіанти відповіді в навчальній частині.');
 if(!numeric&&check.some(z=>!train.some(row=>row[1]===z[1])))throw Error('У перевірці використовуй ті самі дві назви відповідей.');
 return apply9(m,goal,train,check,numeric)
}
// Stream new verified views through the old learner. Two evaluation buffers
// are distinct from both the fit buffer and the external exam generator.
function practice9(store,previous){
 const b=structuredClone(previous),k=b.labels.length;
 if(b.round!==generations7)throw Error('Спочатку заверши курс у Hybrid.');
 const index=b.extra9||0;
 if(k===8&&(!b.reference9||index%6===0))b.reference9=b.net;
 const check=[],train=[];
 for(let j=0;j<k;j++){
  const base=461207+index*1009+j*31;
  const views=examples7(store,b.labels[j],12,base,true);
  const tests=examples7(store,b.labels[j],10,base+1,true);
  views.forEach(x=>train.push({x,y:j}));tests.forEach(x=>check.push({x,y:j}))
 }
 const old=data7(b),varied=varied9(store,b),val=old.val.concat(check,varied),seed=b.seed+index*391+3412;
 // Keep independent old-error counts even though new examples have old labels.
 const {net,entry}=evolve7(b.net,old.train.concat(train),val,seed,'adaptive',k,old.val,varied);
 entry.hardCount=varied.length;
 entry.labels=k;entry.sampleCount=b.bank.length*20+train.length;
 entry.extra=true;entry.experience=index+1;
 b.events.push(entry);b.events=b.events.slice(-64);b.net=net;b.updates+=entry.updates;b.extra9=index+1;
 if(k===8&&b.extra9%6===0)release9(b,entry);
 return b
}
// Extra validation distribution that is never fitted. Render small, skewed,
// uneven views from lesson geometry. One fixed reference per checkpoint.
function varied9(store,b){
 const rows=[];
 b.labels.forEach((name,y)=>{
  const rule=rulesFor(store,requireNode(store,name).id),random=rng7(951361+197*y);
  let n=0;
  for(let i=0;i<170&&n<18;i++){
    const shape=specimen7(rule,Math.floor(random()*4294967295),true);
    const jitter=rule.n!==4&&!rule.round&&!rule.equal;
    const stretch=jitter?.67+.31*random():1,scale=.62+.33*random();
    const points=shape.map(([x,z])=>[320+(x-320+(jitter?25*(random()-.5):0))*scale*stretch,
                                     190+(z-190+(jitter?25*(random()-.5):0))*scale]);
    const pic=raster(points,steel);
    let geo;try{geo=seePixels(pic)}catch{continue}
    if(!verify(rule,geo).every(t=>t.pass))continue;
    rows.push({x:encode7(pic),y});n++
  }
  if(n<18)throw Error('Не вдалося підготувати контрольні зображення.');
 });
 return rows
}
