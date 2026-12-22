// A tiny single hidden layer network. This file knows nothing about geometry.
// The reference class has a fixed logit of zero. Only K-1 heads are needed.
const dim7=7,limit7=10;
function rng7(seed){
 let x=seed>>>0;
 return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296}
}
function randomRow7(n,r,scale=1){return Array.from({length:n},()=>scale*(2*r()-1))}
function init7(seed,h=1,k=2){
 const r=rng7(seed);
 return {w:Array.from({length:h},()=>randomRow7(dim7+1,r,.65)),
         v:Array.from({length:k-1},()=>randomRow7(h+1,r,.25))}
}
function size7(net){return net.w.length*(dim7+1)+net.v.length*(net.w.length+1)}
function dot7(w,x){
 let v=w.at(-1);for(let i=0;i<x.length;i++)v+=w[i]*x[i];return v;
}
function forward7(net,x){
 const h=net.w.map(r=>Math.tanh(dot7(r,x))),l=[0,...net.v.map(r=>dot7(r,h))],mx=Math.max(...l);
 const u=l.map(y=>Math.exp(y-mx)),total=u.reduce((a,b)=>a+b,0),p=u.map(y=>y/total);
 return {h,p,top:p.indexOf(Math.max(...p))}
}
function loss7(net,samples){
 let wrong=0,sum=0;
 for(const {x,y} of samples){
  const {p,top}=forward7(net,x);sum-=Math.log(Math.max(p[y],1e-15));wrong+=+(top!==y);
 }
 return {loss:sum/samples.length,wrong,count:samples.length};
}
// Adam moments live only for one short fit. Each candidate starts with the
// same optimizer state. Between fits the weights themselves are inherited.
function fit7(net,rows,steps,seed){
 const r=rng7(seed),all=[...net.w,...net.v],zeros=()=>all.map(a=>a.map(()=>0));
 const first=zeros(),second=zeros(),grad=zeros(),H=net.w.length,delta=Array(H);
 const batch=16;
 for(let t=1;t<=steps;t++){
  for(const a of grad)a.fill(0);
  for(let b=0;b<batch;b++){
   const {x,y}=rows[Math.floor(r()*rows.length)],{h,p}=forward7(net,x);
   delta.fill(0);
   for(let j=0;j<net.v.length;j++){
    const e=p[j+1]-Number(y===j+1),g=grad[H+j];
    for(let i=0;i<H;i++){g[i]+=e*h[i];delta[i]+=e*net.v[j][i]}
    g[H]+=e;
   }
   for(let i=0;i<H;i++){
    const d=delta[i]*(1-h[i]*h[i]),g=grad[i];
    for(let j=0;j<dim7;j++)g[j]+=d*x[j];
    g[dim7]+=d;
   }
  }
  const lr=.038*Math.sqrt(1-Math.pow(.999,t))/(1-Math.pow(.9,t));
  for(let i=0;i<all.length;i++)for(let j=0;j<all[i].length;j++){
   const g=grad[i][j]/batch;
   first[i][j]=.9*first[i][j]+.1*g;
   second[i][j]=.999*second[i][j]+.001*g*g;
   all[i][j]-=lr*first[i][j]/(Math.sqrt(second[i][j])+1e-8);
  }
 }
 return net;
}
function child7(parent,kind,seed){
 const n=structuredClone(parent),r=rng7(seed),h=n.w.length;
 if(kind==='add'){
  n.w.push(randomRow7(dim7+1,r,.8));
  for(const v of n.v)v.splice(h,0,0);
 }
 if(kind==='split'){
  const j=Math.floor(r()*h);
  n.w.push(n.w[j].map(x=>x+.3*(r()-.5)));
  for(const v of n.v){v[j]/=2;v.splice(h,0,v[j])}
 }
 if(kind==='prune'){
  const importance=n.w.map((_,i)=>n.v.reduce((sum,v)=>sum+Math.abs(v[i]),0));
  const j=importance.indexOf(Math.min(...importance));
  n.w.splice(j,1);for(const v of n.v)v.splice(j,1);
 }
 return n
}
function extend7(net,k,seed){
 const n=structuredClone(net),r=rng7(seed);
 while(n.v.length<k-1)n.v.push(randomRow7(n.w.length+1,r,.15));
 return n;
}
// Same starting weights and minibatches for each trainable descendant.
// Evaluate the unchanged parent too. No hand-set plateau trigger.
function evolve7(net,training,validation,seed,mode='adaptive',oldK=0,reference=null,varied=[]){
 const veterans=reference||validation.filter(z=>z.y<oldK);
 const kinds=mode==='fixed'?['keep']:['hold','keep'];
 if(mode!=='fixed'){
  if(net.w.length<limit7)kinds.push('add','split');
  if(net.w.length>1)kinds.push('prune');
 }
 const rounds=68;
 const candidates=kinds.map(kind=>{
   const n=kind==='hold'?structuredClone(net):child7(net,kind,seed+501);
   if(kind!=='hold')fit7(n,training,rounds,seed);
   const r=loss7(n,validation),params=size7(n);
   const oldErrors=veterans.length?loss7(n,veterans).wrong:0;
   const hardErrors=varied.length?loss7(n,varied).wrong:0;
   const score=r.count-r.wrong-.5*r.loss/(1+r.loss)-.001*params;
   return {n,trial:{kind,...r,oldErrors,hardErrors,params,width:n.w.length,score}}
 });
 const trials=candidates.map(c=>c.trial),base=trials[0];
 // Protect the old classes relative to the untouched, output-extended parent.
 for(const t of trials)t.allowed=t.oldErrors<=base.oldErrors&&t.hardErrors<=base.hardErrors;
 const win=candidates.filter(c=>c.trial.allowed).sort((a,b)=>b.trial.score-a.trial.score)[0];
 return {net:win.n,entry:{...win.trial,scheme:9,trials,updates:rounds*kinds.filter(k=>k!=='hold').length}};
}
