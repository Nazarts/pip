// Independent visual exam. No calls to the course renderer, seePixels or
// classify when making exam images or assigning their correct answers.
function evalFrames7(stress=false,perClass=40){
 const frames=[],rand=rng7(stress?319555:294713);
 const c=document.createElement('canvas');c.width=640;c.height=380;
 const g=c.getContext('2d',{willReadFrequently:true});
 for(let y=0;y<8;y++)for(let j=0;j<perClass;j++){
   const s=stress?48+rand()*25:78+rand()*38;
   const label=names7[y];
   g.clearRect(0,0,640,380);g.save();
   g.translate(275+90*rand(),180+rand()*18);g.rotate(rand()*Math.PI*2);
   g.fillStyle=['#4748a3','#385984','#7b4ca1','#07966e','#cb4d54'][j%5];g.beginPath();
   if(y===0)g.arc(0,0,s,0,2*Math.PI);
   else if(y===2||y===3){
    const w=s*.71,h=y===2?w:w*(stress?1.10+.035*rand():1.23+.49*rand());
    g.rect(-w,-h,2*w,2*h);
   }else if(y===4){
    const a=s,b=s*(stress?.82+rand()*.08:.48+rand()*.25);
    g.moveTo(a,0);g.lineTo(0,b);g.lineTo(-a,0);g.lineTo(0,-b);
   }else{
    const n=[0,3,4,4,4,5,6,8][y],squish=stress?.64+rand()*.19:.80+rand()*.24;
    for(let i=0;i<n;i++){
     const a=(i+rand()*(stress?.23:.045))*Math.PI*2/n;
     g.lineTo(s*Math.cos(a),s*squish*Math.sin(a));
    }
   }
   g.closePath();g.fill();g.restore();
   const image=g.getImageData(0,0,640,380),x=encode7(image);let geo=null;
   try{geo=seePixels(image)}catch{}
   frames.push({x,y,geo,label});
 }
 return frames;
}
function score7(store,b,frames){
 const c={tested:frames.length,neural:0,symbolic:0,hybrid:0,abstain:0,rescued:0,overruledCorrect:0,checks:0,unranked:0,perClass:{}};
 for(const {x,y,geo,label} of frames){
  const {p,top}=forward7(b.net,x);
  const order=p.map((_,j)=>j).sort((i,j)=>p[j]-p[i]);
  const h=geo?decision7(store,b.labels,order,geo):{checks:[],best:-1};
  const plain=geo?decision7(store,b.labels,p.map((_,i)=>i),geo):{checks:[],best:-1};
  c.checks+=h.checks.length;c.unranked+=plain.checks.length;
  const one=c.perClass[label]??={n:0,net:0,both:0};one.n++;
  if(top===y){one.net++;c.neural++}
  if(plain.best===y)c.symbolic++;
  if(h.best===y){one.both++;c.hybrid++}
  if(h.best===-1)c.abstain++;
  if(top!==y&&h.best===y)c.rescued++;
  if(top===y&&h.best!==y)c.overruledCorrect++;
 }
 return c;
}
function comparison7(store,seed,normal,stress){
 const run=(width,mode,steps=null)=>{
  let b=newHybrid7(seed,width),start=performance.now();
  for(let i=0;i<generations7;i++)b=round7(store,b,{mode,fixedUpdates:steps?steps[i]:0});
  return {b,ms:+(performance.now()-start).toFixed(1)}
 };
 const a=run(1,'adaptive'),steps=a.b.events.map(e=>e.updates);
 const matched=run(1,'fixed',steps),fixed=run(a.b.net.w.length,'fixed'),small=run(1,'fixed');
 const results={seed};
 for(const [name,{b,ms}] of Object.entries({adaptive:a,fixedOne:small,fixedOneExtra:matched,fixedFinalWidth:fixed,fixedFinalWidthExtra:run(a.b.net.w.length,'fixed',steps)})){
  results[name]={width:b.net.w.length,params:size7(b.net),updates:b.updates,ms,
    stages:b.events.map(e=>e.width),
    normal:score7(store,b,normal),stress:score7(store,b,stress)};
 }
 return results;
}
