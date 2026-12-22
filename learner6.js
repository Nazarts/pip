'use strict';
// Intentionally independent of the school, its arithmetic vocabulary and its
// memory. Indices and loop counters are ordinary JS integers. A collection in
// the first experiments is a bag of tokens. There is no numeric product here.
function blank6(){
 return {version:1,comparisons:[],actions:[[],[]],sensor:null,programs:[],study:null,compiler:null};
}
function require6(condition,message){if(!condition)throw Error(message)}
const symbols6=['fewer','equal','more'];
const distinct6=xs=>Array.from(new Set(xs));
function cancel6(a,b){
 let i=0;while(i<a&&i<b)i++;
 return {paired:i,restA:a-i,restB:b-i,side:i<a?0:i<b?2:1};
}
function permutations6(xs){
 if(!xs.length)return [[]];
 return xs.flatMap(x=>permutations6(xs.filter(y=>y!==x)).map(y=>[x,...y]));
}
function verdict6(h,pair){
 const [a,b]=pair.map(v=>v[h.index]);
 return h.words[cancel6(a,b).side];
}
function candidates6(records){
 const all=[0,1,2,3].flatMap(index=>permutations6(symbols6).map(words=>({index,words})));
 return all.filter(h=>records.every(r=>verdict6(h,r.views)===r.label));
}
// Minimax query selection. The learner gets unlabeled image pairs and asks
// for the label of the pair with the smallest worst-case surviving set.
function select6(m,options){
 const hypotheses=candidates6(m.comparisons);
 let pick=null,best=Infinity;
 for(let i=0;i<options.length;i++){
   const votes=symbols6.map(label=>hypotheses.filter(h=>verdict6(h,options[i])===label).length);
   if(Math.max(...votes)<best){pick=i;best=Math.max(...votes)}
 }
 return {pick,best,total:hypotheses.length};
}
function observeComparison6(m,views,label){
 require6(symbols6.includes(label),'Unknown comparison label.');
 const records=m.comparisons.concat({views,label});
 const hs=candidates6(records);
 require6(hs.length,'This label conflicts with an earlier picture. Memory was left intact.');
 m.comparisons=records;if(hs.length===1)m.sensor=hs[0];
 return {remaining:hs.length,label,views};
}
function read6(m,views){
 require6(m.sensor,'I still have competing explanations for the pictures.');
 const xs=views.map(v=>v[m.sensor.index]);
 require6(xs.every(x=>Number.isSafeInteger(x)&&x>=0&&x<=180),'Use smaller, separated sets.');
 return xs
}
// Generic movement language. Start with an empty buffer or either input.
// Visit a chosen input and perform one or two individual token operations.
function* programSpace6(){
 for(const code of ['', 'put','lift','put put','lift lift','put lift','lift put']){
  for(const seed of [0,1,2])for(const scan of code?[1,0]:[0])yield {seed,scan,code};
 }
}
function enact6(prog,a,b,detail=false){
 const inputs=[a,b,0],bag=[],steps=[];
 for(let i=0;i<inputs[prog.seed];i++)bag.push(i);
 const before=bag.length;
 if(prog.code)for(let i=0;i<inputs[prog.scan];i++){
  for(const single of prog.code.split(' ')){
    if(single==='put')bag.push(i);
    else if(!bag.length)return null;
    else bag.pop();
    if(detail)steps.push(bag.length);
  }
 }
 return detail?{before,steps,value:bag.length}:bag.length;
}
function survivors6(records){
 return Array.from(programSpace6()).filter(p=>records.every(([a,b,y])=>enact6(p,a,b)===y));
}
function observeAction6(m,id,views){
 require6(id===0||id===1,'Unknown scene.');
 require6(id===0||m.programs[0],'First resolve the earlier scene.');
 const sample=read6(m,views),rows=m.actions[id].concat([sample]);
 const hs=survivors6(rows);
 require6(hs.length,'No movement explains all observations. I kept the earlier evidence.');
 m.actions[id]=rows;
 // Tie-break by instruction count, then by leaving the initial scene intact.
 // Equivalent orientations are kept in the evidence count.
 const best=hs[0],sameCost=hs.filter(p=>p.code.length===best.code.length);
 const unresolved=sameCost.some(p=>{
    for(let a=0;a<=7;a++)for(let b=0;b<=7;b++)if(enact6(p,a,b)!==enact6(best,a,b))return true;
    return false;
 });
 if(rows.length>=3&&!unresolved)m.programs[id]=best;
 return {sample,remaining:hs.length,program:m.programs[id]||null};
}
function laws6(p){
 const f=(a,b)=>enact6(p,a,b),checks={closed:true,neutral:true,associative:true,checks:0};
 for(let i=0;i<=6;i++){
  if(f(i,0)!==i||f(0,i)!==i)checks.neutral=false;
  for(let j=0;j<=6;j++){
   if(f(i,j)===null){checks.closed=false;checks.associative=false;continue}
   for(let k=0;k<=6;k++){
    const r=f(j,k);if(r===null||f(f(i,j),k)!==f(i,r))checks.associative=false;
    checks.checks++;
   }
  }
 }
 return checks;
}
function replay6(m,id,word){
 let v=0;
 for(const x of word){v=enact6(m.programs[id],v,x);if(v===null)return null}
 return v;
}
// No grouped examples come from the teacher. Generate all short strings over
// three previously seen positive quantities, with no preference for repeats.
function playground6(m,id){
 const alphabet=distinct6(m.actions.flat(2)).filter(x=>x>0).sort((a,b)=>a-b).slice(0,3);
 require6(alphabet.length>=3,'I need three different nonempty sets.');
 const traces=[];
 function explore(prefix){
  if(prefix.length)traces.push({f:features6(prefix),y:replay6(m,id,prefix)});
  if(prefix.length<6)for(const x of alphabet)explore(prefix.concat(x))
 }
 explore([]);return {traces,alphabet}
}
function features6(xs){
 return {first:xs[0],last:xs.at(-1),length:xs.length,kinds:distinct6(xs).length,
  low:Math.min(...xs),high:Math.max(...xs),changes:xs.slice(1).filter((x,i)=>x!==xs[i]).length};
}
// Look for subsets whose outcome is predicted by only two features. A
// projection that maps identical inputs to conflicting outcomes is rejected.
function project6(rows,a,b){
 const table=new Map(),left=new Set(),right=new Set();
 for(const {f,y} of rows){
  const x=f[a],n=f[b],key=x+','+n;
  if(table.has(key)&&table.get(key)[2]!==y)return null;
  table.set(key,[x,n,y]);left.add(x);right.add(n)
 }
 if(left.size<3||right.size<3||table.size<12)return null;
 return Array.from(table.values())
}
// A generic recurrence grammar. A step may invoke either previously induced
// program on any two registers. No recurrence body or answer is supplied.
function* recurrences6(m){
 const refs=['state','input','cursor','unit'];
 for(let call=0;call<m.programs.length;call++)
  for(const base of ['zero','input','unit'])
   for(const a of refs)for(const b of refs)yield {base,call,a,b};
}
function recur6(m,rule,x,n){
 let r={zero:0,unit:1,input:x,cursor:0,state:0};
 r.state=r[rule.base];
 while(r.cursor<n){
  r.state=enact6(m.programs[rule.call],r[rule.a],r[rule.b]);
  if(r.state===null||r.state>20000)return null;
  r.cursor++;
 }
 return r.state;
}
function investigate6(m){
 require6(m.programs.length===2&&m.programs.every(Boolean),'Learn both changes first.');
 const laws=m.programs.map(laws6);
 const id=laws.findIndex(x=>x.closed&&x.neutral&&x.associative);
 require6(id!==-1,'No action passed the tests for merging arbitrary sequences.');
 const {traces,alphabet}=playground6(m,id),keys=Object.keys(traces[0].f);
 const buckets=[{field:null,rows:traces}];
 for(const field of keys)for(const value of distinct6(traces.map(t=>t.f[field]))){
  const rows=traces.filter(t=>t.f[field]===value);
  if(rows.length>=12)buckets.push({field,value,rows});
 }
 const grammars=Array.from(recurrences6(m));
 let candidates=0,projections=0,collisions=0,winner=null;
 for(const {field,value,rows} of buckets)for(const x of keys)for(const n of keys){
  if(x===n||field===x||field===n)continue;
  projections++;
  const samples=project6(rows,x,n);
  if(!samples){collisions++;continue}
  for(const rule of grammars){
    candidates++;
    if(!samples.every(([a,b,y])=>recur6(m,rule,a,b)===y))continue;
    const found={field,value,x,n,rule,support:rows.length,distinct:samples.length};
    if(!winner||found.distinct>winner.distinct||found.distinct===winner.distinct&&found.support>winner.support)winner=found;
  }
 }
 require6(winner,'I found no consistent two-input program.');
 m.study={id,laws,alphabet,explored:traces.length,projections,collisions,candidates,grammarSize:grammars.length,winner};
 return m.study
}
// Only introduced after discovery. Lower a token loop to a bulk counter update.
// This is an engineering optimization, independent of the recurrence search.
function bulk6(p,a,b){
 const v=[a,b,0],first=v[p.seed],steps=v[p.scan];
 if(p.code==='put')return first+steps;
 if(p.code==='lift')return first<steps?null:first-steps;
 return enact6(p,a,b)
}
// Cost-based reassociation and common subexpression reuse for a chain of
// identical operands. Nodes are indexed by the number of leaves they cover.
// Compare every available split and keep one compact plan per span.
const plans6=[[],[]];
function graph6(k){
 const plans=plans6;
 for(let length=plans.length;length<=k;length++){
   let best;
   for(let left=1;left<length;left++){
    const right=length-left,unique=new Map();
    for(const step of plans[left].concat(plans[right]))unique.set(step[0],step);
    const proposal=[...unique.values(),[length,left,right]];
    if(!best||proposal.length<best.length)best=proposal;
   }
   plans[length]=best;
 }
 return plans[k]
}
function evalGraph6(m,x,k,plan){
 const p=m.programs[m.study.winner.rule.call],v=[0,x],steps=[];
 for(const [i,a,b] of plan){
   v[i]=bulk6(p,v[a],v[b]);steps.push([v[a],v[b],v[i]]);
 }
 return {value:v[k],steps}
}
function optimize6(m){
 require6(m.study,'First search for a pattern.');
 const {rule}=m.study.winner,laws=m.study.laws[rule.call];
 require6(laws.associative&&laws.neutral&&rule.base==='zero'&&
   [rule.a,rule.b].includes('input')&&[rule.a,rule.b].includes('state'),'This program does not support regrouping.');
 let verified=0;
 for(const p of m.programs)for(let a=0;a<=16;a++)for(let b=0;b<=16;b++)
  require6(bulk6(p,a,b)===enact6(p,a,b),'Bulk check failed.');
 for(let k=0;k<=16;k++){
  const plan=graph6(k);
  for(let x=0;x<=12;x++){
    const exact=recur6(m,rule,x,k);
    require6(evalGraph6(m,x,k,plan).value===exact,'Reordering failed.');
    verified++;
  }
 }
 m.compiler={verified,strategy:'reassociate and reuse'};
 return m.compiler
}
function infer6(m,x,k){
 require6(m.study,'I have no two-input rule yet.');
 require6([x,k].every(z=>Number.isSafeInteger(z)&&z>=0&&z<=128),'Use input sizes from 0 to 128.');
 const {rule}=m.study.winner;
 if(m.compiler){
   const plan=graph6(k);
   return {...evalGraph6(m,x,k,plan),plan,plain:Math.max(0,k-1),x,k}
 }
 return {value:recur6(m,rule,x,k),x,k,plain:Math.max(0,k-1),steps:[]};
}
function inferList6(m,xs){
 require6(m.study&&xs.length>0&&xs.length<=128&&xs.every(x=>Number.isInteger(x)&&x>=0&&x<=128),'Enter a list of 1–128 sets, each from 0 to 128.');
 const w=m.study.winner,f=features6(xs);
 if(w.field&&f[w.field]!==w.value)return {used:false,value:replay6(m,m.study.id,xs)};
 return {...infer6(m,f[w.x],f[w.n]),used:true}
}
