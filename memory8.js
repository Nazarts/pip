// Every term, relation, unnamed abstraction and value uses the same symbol table.
// A fact is [subject, predicate, object, support]. A support records provenance.
const clean8=t=>String(t).normalize('NFC').toLowerCase().replace(/[’ʼ`]/g,"'").replace(/[?!.]+$/g,'').trim().replace(/\s+/g,' ');
function blank8(){
 return {selection:blank9(),names:[],edges:[],unit:0,eye:null,corrections:0,events:[],math:[],examples:0,tagger:{},tagged:0,notes:[],imprints:[],cursor:0}
}
function find8(m,name){const n=clean8(name);return m.names.findIndex(row=>row.includes(n))}
function sym8(m,name){
 if(typeof name==='number')return name;
 const id=find8(m,name);if(id>=0)return id;
 const text=clean8(name);if(!text||text.length>100||m.names.length>=5000)throw Error('Перевір довжину назви або обсяг пам’яті.');
 return m.names.push([text])-1
}
function alias8(m,id,name){
 const t=clean8(name);if(!t||t.length>64)throw Error('Потрібна коротка назва.');
 if(find8(m,t)===id)return;
 if(find8(m,t)>=0)throw Error('Це ім’я вже має інше поняття.');
 m.names[id].unshift(t)
}
function bind8(m,a,p,b,src){
 const row=[sym8(m,a),sym8(m,p),sym8(m,b),src];
 if(!m.edges.some(e=>e.every((v,i)=>v===row[i])))m.edges.push(row)
}
const word8=(m,id)=>m.names[id]?.[0]??'';
function acquire8(m,source){
 m.edges=m.edges.filter(e=>e[3]!=='архів');
 for(const n of source.studio.nodes){
  const id=sym8(m,n.names.at(-1));
  for(const a of n.names)if(find8(m,a)<0)m.names[id].push(clean8(a));
  if(n.base!==null)bind8(m,id,'є',source.studio.nodes[n.base].names.at(-1),'архів');
  const r=rulesFor(source.studio,n.id);
  if(r.n)bind8(m,id,'кількість сторін',String(r.n),'архів');
  for(const [attr,name] of [['right','прямі кути'],['equal','рівні сторони'],['round','сталий радіус']])
    if(r[attr])bind8(m,id,'має',name,'архів')
 }
 for(const [a,p,b] of source.school.facts.concat(source.school.custom))bind8(m,a,p==='is'?'є':p,String(b),'архів');
 for(const f of Object.values(source.inquiry.facts)){
   if(f.what.length&&f.use.length>0&&f.use.length<100)bind8(m,f.what,'підказка',f.use,'архів')
 }
 for(const w of source.brain.words)if(grounded(w))sym8(m,w.name);
}
// Close intersections of observed predicate/value pairs. No domain lists.
// Materialize a repeated signature as an ordinary anonymous symbol. Derivations
// are rebuilt from observations, so deleting evidence can retract membership.
function abstract8(m){
 const part=sym8(m,'є'),by=new Map(),support=new Map();
 const prior=new Map(),was=new Map();
 for(const [a,p,b,s] of m.edges)if(s==='узагальнення'){
   const key=p+','+b;if(!was.has(a))was.set(a,[]);was.get(a).push(key)
 }
 for(const [a,list] of was)prior.set(list.sort().join('|'),a);
 m.edges=m.edges.filter(e=>!['узагальнення','висновок'].includes(e[3]));
 for(const [a,p,b,s] of m.edges){
   if(p===part||s==='дослід'||s==='перевірене правило'||['припущення','підказка','назва','схоже на'].includes(word8(m,p))||s==='схожість')continue;
   const key=p+','+b;
   if(!by.has(a))by.set(a,new Set());by.get(a).add(key);
   if(!support.has(key))support.set(key,new Set());support.get(key).add(a)
 }
 const patterns=new Map();
 // Additional supervised observations contribute to membership tests but
 // never bypass the supervised contest by minting a losing definition.
 const related=m.edges.filter(e=>e[3]==='дослід');
 function close(ids){
   if(ids.length<2)return;
   const attrs=[...by.get(ids[0])].filter(k=>ids.every(i=>by.get(i).has(k))).sort();
   if(!attrs.length)return;
   const members=[...support.get(attrs[0])].filter(i=>attrs.every(k=>by.get(i).has(k)));
   if(members.length<2)return;
   const sig=attrs.join('|');patterns.set(sig,{attrs,members})
 }
 for(const ids of support.values()){
   const arr=[...ids];close(arr);
   if(arr.length<65)for(let i=0;i<arr.length;i++)for(let j=0;j<i;j++)close([arr[i],arr[j]])
 }
 for(const [a,p,b] of related){
   const key=p+','+b;
   if(!by.has(a))by.set(a,new Set());by.get(a).add(key);
   if(!support.has(key))support.set(key,new Set());support.get(key).add(a)
 }
 for(const [sig,id] of prior)if(patterns.has(sig)||m.selection.routes.some(r=>r.model.id===id)){
   const attrs=sig.split('|');
   const members=[...(support.get(attrs[0])||[])].filter(i=>attrs.every(k=>by.get(i).has(k)));
   if(members.length>=2)patterns.set(sig,{attrs,members})
 }
 // A named or reused symbol keeps its identity if its definition still
 // applies, even when more shared properties become observable.
 for(const [sig,id] of prior){
   if(patterns.has(sig))continue;
   const attrs=sig.split('|');
   const members=[...(support.get(attrs[0])||[])].filter(i=>attrs.every(k=>by.get(i).has(k)));
   if(members.length>=2&&(m.names[id].length>1||m.edges.some(e=>e[0]===id||e[2]===id)))patterns.set(sig,{attrs,members})
 }
 const groups=[];
 const counts={direct:0,reused:0,created:0};
 // Unlabelled input has no withheld truth. Compare the number of logical
 // records needed to answer common-property queries losslessly. Count
 // one reference per member and one entry per property in a package.
 // For a single property, the existing property itself serves as definition.
 // Original observations are always retained for retraction.
 const rawDecisions=[];
 for(const [sig,{attrs,members}] of patterns){
   const rawCost=members.length*attrs.length;
   const groupedCost=members.length+(attrs.length>1?attrs.length+1:0);
   const price=groupedCost-(m.selection.bonus?.25:0);
   const decision=prior.has(sig)?'reused':price<rawCost?'created':'direct';
   counts[decision]++;
   if(decision!=='reused')rawDecisions.push({sig,rawCost,groupedCost,decision});
   if(decision==='direct')continue;
   const id=prior.get(sig)??newId9(m);
   if(members.includes(id))continue;
   for(const pair of attrs){const [p,b]=pair.split(',').map(Number);bind8(m,id,p,b,'узагальнення')}
   for(const i of members)bind8(m,i,part,id,'висновок');
   groups.push({id,attrs,members})
 }
 m.selection.compact=counts;
 if(rawDecisions.length)m.selection.recent=rawDecisions.slice(-8);
 for(const a of groups)for(const b of groups)if(a.attrs.length>b.attrs.length&&b.attrs.every(k=>a.attrs.includes(k)))bind8(m,a.id,part,b.id,'висновок')
}
function groupIds8(m){
 const ids=[...new Set(m.edges.filter(e=>e[3]==='узагальнення').map(e=>e[0]))];
 return ids.sort((a,b)=>m.edges.filter(e=>e[0]===b&&e[3]==='узагальнення').length-m.edges.filter(e=>e[0]===a&&e[3]==='узагальнення').length)
}
function reach8(m,id){
 const seen=new Set(),queue=[[id,[]]],out=[],is=find8(m,'є');
 while(queue.length){
  const [a,path]=queue.shift();if(seen.has(a))continue;seen.add(a);
  for(const edge of m.edges)if(edge[0]===a){
   const trace=path.concat([edge]);out.push({edge,trace});
   if(edge[1]===is&&!seen.has(edge[2]))queue.push([edge[2],trace])
  }
 }
 return out
}
function list8(m,a,p){
 return [...new Set(reach8(m,symRef8(m,a)).filter(t=>t.edge[1]===find8(m,p)).map(t=>t.edge[2]))]
}
const symRef8=(m,v)=>typeof v==='number'?v:find8(m,v);
function explain8(m,subject,relation,depth=3){
 // Follow part-of descriptions for shape questions. Other relations inherit
 // through membership only, so a car never inherits a wheel's circular shape.
 const queue=[[symRef8(m,subject),[]]],seen=new Set();
 while(queue.length){
  const [id,route]=queue.shift();if(seen.has(id))continue;seen.add(id);
  const all=reach8(m,id);
  const hit=all.find(t=>word8(m,t.edge[1])===relation);
  if(hit)return {value:word8(m,hit.edge[2]),trace:route.concat(hit.trace)};
  if(route.length<depth&&relation==='форма')for(const t of all)if(word8(m,t.edge[1])==='має')queue.push([t.edge[2],route.concat(t.trace)])
 }
 return null
}
function teachFact8(m,a,p,b,src='власний урок'){
 if([a,p,b].some(x=>typeof x!=='number'&&(!clean8(x)||clean8(x).length>70||clean8(x).startsWith('◇'))))throw Error('Потрібні три короткі поля.');
 if(src==='власний урок'&&m.edges.filter(e=>e[3]===src).length>=150)throw Error('Збережено 150 власних зв’язків.');
 bind8(m,a,p,b,src)
}
function validate8(m){
 const ok=v=>{if(!v)throw Error('Некоректна пам’ять 0.8')};
 ok(m&&Number.isInteger(m.unit)&&m.unit>=0&&m.unit<=course8.length);
 ok(Array.isArray(m.names)&&m.names.length<=5000&&m.names.every(r=>Array.isArray(r)&&r.length&&r.every(x=>typeof x==='string'&&x.length<=100)));
 ok(Array.isArray(m.edges)&&m.edges.length<=20000&&m.edges.every(e=>e.length===4&&e.slice(0,3).every(i=>Number.isInteger(i)&&!!m.names[i])&&typeof e[3]==='string'));
 ok(Array.isArray(m.events)&&m.events.every(e=>e.length===2&&e.every(t=>typeof t==='string'))&&Array.isArray(m.math)&&m.math.every(e=>Array.isArray(e)&&e.length===2&&typeof e[0]==='string'&&Object.hasOwn(programs8,e[1])));
 if(m.eye)for(const [key,n] of [['w',3840],['b',15],['centers',3840]]){
  const row=floats8(m.eye[key]);ok(row.length===n&&row.every(Number.isFinite))
 }
 ok(Array.isArray(m.notes)&&m.notes.length<=30&&m.notes.every(t=>typeof t==='string'&&t.length<=500));
 ok(m.tagger&&Object.values(m.tagger).every(Number.isFinite));
 ok(Array.isArray(m.imprints)&&m.imprints.length<=96&&m.imprints.every(r=>m.names[r.id]&&r.x.length===256&&r.x.every(Number.isFinite)));
 ok(Number.isSafeInteger(m.cursor)&&m.cursor>=0&&m.cursor<cards8.length);
}

// Most distinctive high activations become symbols too. Two independent
// observations can acquire a common description without a human group name.
function visualFacts8(m,id,x){
 const scores=x.map((v,i)=>({i,v})).sort((a,b)=>b.v-a.v);
 for(const {i} of scores.slice(0,6))bind8(m,id,'активує','ознака '+(i+1),'зображення')
}
function imprint8(m,name,x){
 const id=sym8(m,name);
 if(m.imprints.length>=96)throw Error('Збережено 96 власних зображень.');
 m.imprints.push({id,x:x.map(v=>Math.round(v*100000)/100000)});
 visualFacts8(m,id,x);
 const k=photos8.indexOf(word8(m,id));if(k>=0&&m.eye)tune8(m,x,k);
 abstract8(m)
}
function top8(m,x){
 const scores=scorePhoto8(m,x),mem=m.imprints.map(r=>({id:r.id,d:r.x.reduce((s,v,j)=>s+x[j]*v,0)})).sort((a,b)=>b.d-a.d)[0];
 if(mem&&mem.d>.87)return {name:word8(m,mem.id),score:mem.d,source:'схожість зі зразком',scores};
 if(!scores.length)return null;
 return {name:photos8[scores[0].id],score:scores[0].p,source:'оцінка мережі',scores}
}
