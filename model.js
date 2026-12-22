// Pip 0.2. Each observation is a flat sensor vector. No tutor dictionary,
// object classes, color IDs or word order assumptions are used in this file.
function normalize(s) {
  return s.toLowerCase().normalize('NFC').replace(/[’ʼ]/g,"'").trim();
}
function token(s) { return typeof s==='string' && /^[\p{L}\p{N}][\p{L}\p{N}'-]{0,38}$/u.test(s); }
const mean=(old,v,n)=>v.map((x,i)=>((old?.[i]||0)*n+x)/(n+1));
const distance=(a,b)=>Math.sqrt(a.reduce((s,x,i)=>s+(x-b[i])**2,0)/a.length);
const radius=.10;
function vision(ctx) {
  // Normalize the foreground bounding box into a 12 x 12 opacity grid.
  const {width:w,height:h,data:d}=ctx.getImageData(0,0,ctx.canvas.width,ctx.canvas.height);
  let l=w,r=0,t=h,b=0,count=0,rgb=[0,0,0];
  for(let k=0;k<d.length;k+=4){
    if(d[k+3]<128) continue;
    const x=k/4%w,y=Math.floor(k/4/w);
    l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);
    count++;
    for(let j=0;j<3;j++) rgb[j]+=d[k+j];
  }
  if(!count)throw Error('Empty view');
  const shape=Array(144).fill(0),bins=Array(144).fill(0);
  for(let y=t;y<=b;y++)for(let x=l;x<=r;x++){
    const i=Math.floor((y-t)*12/(b-t+1))*12+Math.floor((x-l)*12/(r-l+1));
    shape[i]+=d[4*(y*w+x)+3]/255;bins[i]++;
  }
  return [...shape.map((s,i)=>s/(bins[i]||1)),...rgb.map(x=>x/(255*count))];
}
// Connect sensor coordinates that move together in unlabeled contrast pairs.
// Inputs to the function are numerical before/after readings, never factor labels.
function discover(pairs) {
  let sets=[];
  for(const [p,q] of pairs){
    const active=new Set(p.map((x,i)=>Math.abs(x-q[i])>.12?i:-1).filter(i=>i>=0));
    if(!active.size)continue;
    const others=[];
    for(const group of sets){
      if(group.some(i=>active.has(i)))group.forEach(i=>active.add(i));
      else others.push(group);
    }
    sets=others.concat([[...active]]);
  }
  return sets.map(g=>g.sort((a,b)=>a-b)).sort((a,b)=>a[0]-b[0]);
}
function student(groups) {
  return {groups,joins:[],words:[],motors:[null,null,null],trials:0,tests:0,hits:0};
}
const project=(v,group)=>group.map(i=>v[i]);
const grounded=w=>w.options.length===1;
const channel=w=>grounded(w)?w.options[0].k:null;
const parseWords=p=>normalize(p).split(/\s+/);
function absorb(brain,phrase,view,motion,source){
  const names=[...new Set(parseWords(phrase))];
  if(names.length>4||names.some(n=>!token(n)))throw Error('Use one to four words without punctuation.');
  const evidence=brain.groups.map((g,k)=>({k,v:project(view,g)}));
  if(motion)evidence.push({k:-1,v:motion});
  // Calculate every update first. An inconsistent word rejects the whole lesson.
  const updates=names.map(name=>{
    const prev=brain.words.find(w=>w.name===name);
    if(!prev)return {name,n:1,options:evidence,source,checks:0,correct:0};
    const options=[];
    for(const old of prev.options){
      const sample=evidence.find(o=>o.k===old.k);
      if(sample && distance(old.v,sample.v)<=radius)
        options.push({k:old.k,v:mean(old.v,sample.v,prev.n)});
    }
    if(!options.length)throw Error('“'+name+'” conflicts with earlier examples. Check the toy or forget the word in Memory.');
    return {...prev,n:prev.n+1,source,options};
  });
  const all=new Map(brain.words.map(w=>[w.name,w]));
  updates.forEach(w=>all.set(w.name,w));
  if(all.size>256)throw Error('Vocabulary full. Forget a word first.');
  brain.words=[...all.values()];
  return updates;
}
function matches(brain,word,view){
  const k=channel(word);
  return k!==null&&k>=0&&distance(word.options[0].v,project(view,brain.groups[k]))<=radius;
}
function recall(brain,view){
  return brain.words.filter(w=>matches(brain,w,view));
}
function observeMotor(brain,id,before,after) {
  const v=after.map((x,i)=>x-before[i]),old=brain.motors[id];
  brain.motors[id]={n:(old?.n||0)+1,v:mean(old?.v,v,old?.n||0)};
  brain.trials++;return v;
}
function interpret(brain,phrase,views){
  const filters=new Map();let motor=-1;
  for(const name of parseWords(phrase)){
    const w=brain.words.find(x=>x.name===name);
    if(!w)throw Error('I don’t know “'+name+'” yet. Teach me that word first.');
    if(!grounded(w))throw Error('“'+name+'” has several possible meanings. Show me a different example.');
    const k=channel(w);
    if(k===-1){
      if(motor!==-1)throw Error('Use one movement at a time.');
      motor=brain.motors.findIndex(m=>m&&distance(m.v,w.options[0].v)<=radius);
      if(motor===-1)throw Error('I still need to try that movement.');
    }else{
      if(filters.has(k))throw Error('Use one word for each property.');
      filters.set(k,w);
    }
  }
  if(!filters.size)throw Error('Which toy? Add a word describing it.');
  const choices=views.map((v,i)=>({v,i})).filter(({v})=>[...filters.values()].every(w=>matches(brain,w,v)));
  if(!choices.length)throw Error('I can’t match that description to a toy here.');
  if(choices.length>1)throw Error('Several toys match. Add another word.');
  return {i:choices[0].i,motor};
}

// Infer the connector from a narrated demonstration and its ordered clauses.
// Clause order and maximum sequence length are fixed by this interpreter.
function learnJoin(brain,full,first,second){
  const a=parseWords(first),b=parseWords(second),f=parseWords(full);
  if(f.length!==a.length+b.length+1||!a.every((x,i)=>x===f[i])||
     !b.every((x,i)=>x===f[i+a.length+1]))throw Error('This demonstration has no clear boundary.');
  const sep=f[a.length];
  if(!token(sep)||brain.words.some(w=>w.name===sep))throw Error('Connector conflicts with a toy word.');
  const found=brain.joins.find(j=>j.name===sep);
  if(found)found.n++;else brain.joins.push({name:sep,n:1});
}
function planCommands(b,phrase,views){
  const parts=[''];
  for(const t of parseWords(phrase)){
    if(b.joins.some(w=>w.name===t))parts.push('');
    else parts[parts.length-1]+=' '+t;
  }
  if(parts.length>2||parts.some(p=>!p.trim())) throw Error('Give one or two complete instructions.');
  return parts.map(text=>({...interpret(b,text,views),text:text.trim()}));
}
