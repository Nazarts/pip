// Links to existing concepts by name. A trained output is a proposed predicate.
// The reference logit is circle. No neural features depend on the predicates.
const names7=['circle','triangle','square','rectangle','rhombus','pentagon','hexagon','octagon'];
const generations7=16;
function newHybrid7(seed=7331,width=1){
 return {seed,net:init7(seed,width),labels:names7.slice(0,2),round:0,bank:[],events:[],updates:0,feedback:[]};
}
function geometryReady7(store){
 return names7.every(name=>named(store,name));
}
function decision7(store,labels,order,geometry){
 // Test a proposal, then check only stricter predicates that could refine it.
 // Round and polygon categories are separate domains.
 const rules=labels.map(t=>rulesFor(store,requireNode(store,t).id));
 const checks=[];let best=-1;
 for(const j of order){
  const r=rules[j];
  if(best>=0){
   const prev=rules[best];
   if(!!r.round!==!!prev.round||!implies(r,prev)||implies(prev,r))continue;
  }
  const tests=verify(r,geometry);
  const valid=tests.every(t=>t.pass);
  checks.push({j,valid,tests});if(valid)best=j;
 }
 return {best,checks};
}
function diagnose7(store,b,image){
 const x=encode7(image),out=forward7(b.net,x);
 const order=out.p.map((_,i)=>i).sort((i,j)=>out.p[j]-out.p[i]);
 let geometry;
 try{geometry=seePixels(image)}
 catch(e){return {x,...out,order,best:-1,checks:[],error:e.message}}
 const decision=decision7(store,b.labels,order,geometry);
 return {x,...out,order,...decision};
}
// Rule-derived target with transformations outside the neural model.
function specimen7(rule,salt,wide=false){
 const r=rng7(salt),angle=r()*Math.PI*2,scale=wide?.40+.47*r():.64+.34*r();
 const points=synthesize(rule);
 let dx=(r()-.5)*145,dy=(r()-.5)*24;
 let stretch=1,shear=0;
 if(rule.n===4&&!rule.equal&&rule.right)stretch=(1.19+.7*r())*96/136;
 if(rule.n===4&&rule.equal&&!rule.right)shear=.23+.40*r();
 if(rule.n!==4&&!rule.round&&!rule.equal)stretch=(.88+.52*r())/1.21;
  if(wide&&rule.n===4&&rule.right&&!rule.equal)stretch=(1.08+.85*r())*96/136;
 if(wide&&rule.n===4&&rule.equal&&!rule.right)shear=.13+.62*r();
 if(wide&&rule.n!==4&&!rule.round&&!rule.equal)stretch=(.59+.85*r())/1.21;
 return points.map(([x,y])=>{
   let a=(x-320)*stretch,b=y-190;
   if(shear){const v=b/(96*Math.sqrt(1-.46**2));a+=v*96*(shear-.46);b=v*96*Math.sqrt(1-shear**2)}
   return roundPoint([320+dx+scale*(a*Math.cos(angle)-b*Math.sin(angle)),190+dy+scale*(a*Math.sin(angle)+b*Math.cos(angle))]);
 })
}
function examples7(store,name,n,seed,wide=false){
 const rule=rulesFor(store,requireNode(store,name).id),out=[],rand=rng7(seed);
 for(let i=0;i<n*6&&out.length<n;i++){
  const image=raster(specimen7(rule,Math.floor(rand()*4294967295),wide),steel);
  let geo;try{geo=seePixels(image)}catch{continue}
  if(!verify(rule,geo).every(t=>t.pass))continue;
  out.push(encode7(image))
 }
 if(out.length!==n)throw Error('The teacher could not verify enough pictures for '+name+'.');
 return out;
}
function addBank7(store,b){
 while(b.bank.length<b.labels.length){
   const j=b.bank.length;
   const train=examples7(store,b.labels[j],20,51013+127*j);
   const val=examples7(store,b.labels[j],10,791902+211*j);
   b.bank.push({train,val});
 }
}
// Use the current network to ask the teacher for practice on weak areas.
// Preserve most initial exemplars even if every new example is hard.
function challenge7(store,b){
 let errors=0;
 for(let y=0;y<b.labels.length;y++){
   const part=b.bank[y],seed=86290+61*y+b.round*953;
   const rank=examples7(store,b.labels[y],14,seed,true)
     .map(x=>({x,z:forward7(b.net,x)})).sort((a,b)=>a.z.p[y]-b.z.p[y]);
   errors+=rank.filter(item=>item.z.top!==y).length;
   const off=b.round===15?0:4;
   part.train.splice(off,4,...rank.slice(0,4).map(q=>q.x));
   if(b.round===15)part.val.splice(0,4,...examples7(store,b.labels[y],4,138617+y*13,true));
 }
 return errors;
}
function data7(b){
 const train=[],val=[],hard=[];
 b.bank.forEach(({train:t,val:v},y)=>{
   const group=t.map(x=>({x,y}));
   train.push(...group);val.push(...v.map(x=>({x,y})));
   const ranked=group.map(sample=>({sample,p:forward7(b.net,sample.x).p[y]})).sort((a,b)=>a.p-b.p);
   hard.push(...ranked.slice(0,4).map(i=>i.sample));
 });
 const extra=b.feedback.flatMap(sample=>Array(8).fill(sample));
 return {train:train.concat(hard,extra),val};
}
function round7(store,prior,{mode='adaptive',practice=false,focus=null,extraLabel='',fixedUpdates=0}={}){
 const b=structuredClone(prior),oldK=b.labels.length;
 if(!practice){
   if(b.round>=generations7)throw Error('Initial course complete.');
   const k=Math.min(8,2+Math.floor(b.round/2));
   if(k>oldK)b.labels=names7.slice(0,k);
   b.round++;
 }
 if(extraLabel){
  if(b.round<generations7||b.labels.includes(extraLabel)||b.labels.length>=10)throw Error('Finish the course and choose a new concept.');
  const rule=rulesFor(store,requireNode(store,extraLabel).id);
  if(!rule.n||b.labels.some(t=>{const q=rulesFor(store,requireNode(store,t).id);return implies(rule,q)&&implies(q,rule)}))throw Error('Choose a distinct polygon definition.');
  b.labels.push(extraLabel);
 }
 const seed=b.seed+b.events.length*109+53*b.updates;
 b.net=extend7(b.net,b.labels.length,seed);
 addBank7(store,b);
 if(focus){
   const target=diagnose7(store,b,focus);
   if(target.best<0)throw Error('A symbolic match is required before learning.');
   b.feedback.push({x:target.x,y:target.best});b.feedback=b.feedback.slice(-16);
 }
 const challenges=(!practice&&b.round>14)?challenge7(store,b):null;
 const {train,val}=data7(b);
 const {net,entry}=evolve7(b.net,train,val,seed,mode,oldK);
 b.net=net;
 if(fixedUpdates>entry.updates){
   fit7(b.net,train,fixedUpdates-entry.updates,seed+93);
   entry.updates=fixedUpdates;Object.assign(entry,loss7(b.net,val));
 }
 entry.challenges=challenges;entry.labels=b.labels.length;entry.sampleCount=b.bank.length*20;
 b.events.push(entry);b.events=b.events.slice(-64);b.updates+=entry.updates;
 return b
}
function checkHybrid7(b,store){
 const row=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(x=>Number.isFinite(x)&&Math.abs(x)<10000);
 const ok=v=>{if(!v)throw Error('Invalid neural checkpoint.')};
 ok(b&&Number.isInteger(b.seed)&&Number.isSafeInteger(b.updates)&&b.updates>=0&&Number.isInteger(b.round)&&b.round>=0&&b.round<=generations7);
 const h=b.net.w.length,k=b.labels.length;
 ok(Array.isArray(b.labels)&&k>=2&&k<=10&&new Set(b.labels).size===k&&b.labels.every((name,i)=>typeof name==='string'&&(i>=8||name===names7[i])&&(!b.round||named(store,name))));
 ok(h>=1&&h<=limit7&&b.net.w.every(w=>row(w,dim7+1))&&b.net.v.length===k-1&&b.net.v.every(v=>row(v,h+1)));
 if(b.reference9||b.alternate9)for(const net of [b.reference9,b.alternate9].filter(Boolean)){
   const width=net.w.length;
   ok(width>=1&&width<=limit7&&net.w.every(w=>row(w,dim7+1))&&net.v.length===7&&net.v.every(v=>row(v,width+1)))
 }
 ok(b.bank.length===(b.round?k:0)&&b.bank.every(a=>a.train.length===20&&a.val.length===10&&a.train.concat(a.val).every(x=>row(x,dim7))));
 ok(Array.isArray(b.events)&&b.events.length<=64&&b.events.every(e=>['hold','keep','add','split','prune'].includes(e.kind)&&Number.isFinite(e.loss)&&Number.isInteger(e.width)&&Array.isArray(e.trials)&&e.trials.length<=5));
 ok(b.feedback.length<=16&&b.feedback.every(q=>row(q.x,dim7)&&Number.isInteger(q.y)&&q.y>=0&&q.y<k));
}
