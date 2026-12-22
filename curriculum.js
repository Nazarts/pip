// This module belongs to the simulator and tutor. The student sees only
// unlabelled contrasts for calibration, then a phrase plus sensory evidence.
function calibrate(){
  const pairs=[];
  for(let i=0;i<5;i++){
    const j=(i+1)%5;
    const [a,b,c]=[[i,i],[i,j],[j,j]].map(([form,paint])=>
       vision(toy(form,paint).getContext('2d')));
    pairs.push([a,b],[b,c]);
  }
  // A separate horizontal-coordinate probe, with unchanged image pixels.
  const v=pairs[0][0];
  pairs.push([[...v,.16],[...v,.84]]);
  return discover(pairs);
}
// Human-readable labels are added for display AFTER induction, never for training.
function factorName(k,b=s.brain){
  if(k===-1)return 'motion';
  const g=b.groups[k];
  if(g.every(i=>i<144))return 'outline';
  if(g.length===1&&g[0]===147)return 'position';
  if(g.every(i=>i>=144&&i<147))return 'color';
  return 'pattern '+(k+1);
}
function explain(w){
  return w.options.map(o=>factorName(o.k)).join(' or ');
}
// Only present three out of five colors per outline. The other ten pairings
// are kept for independent tests. The first three descriptions overlap.
const slots=[[22,28],[78,28],[16,71],[50,79],[84,71]];
const chapters=['Shared properties','Movements','Positions','Two-step requests'];
function lessons(lang=s.lang){
  const d=dict[lang];
  const seq=[[0,0],[4,0],[0,1],[1,1],[2,2],[3,3],[4,4],[1,2],[2,3],[3,4],
    [4,4],[1,2],[2,3],[3,4],[0,2],[1,3],[2,4],[3,0],[4,1]];
  const places=[2,1,1,2,1,2,3,1,3,1,2,0,4,1,3,1,0,4,0];
  const verbs=[0,1,2,1,2,0,0,1,2];
  const out=seq.map(([shape,color],i)=>{
    const action=i<10?-1:verbs[i-10];
    const terms=[d.color[color],d.shape[shape]];
    if(action>=0)terms.unshift(d.action[action]);
    return {shape,color,action,slot:places[i],phrase:terms.map(normalize).join(' '),i,chapter:i<10?0:1};
  });
  for(let i=0;i<9;i++){
    const k=i%3,shape=i%5,color=(shape+Math.floor(i/3))%5;
    const slot=[[0,3,1],[2,3,4],[0,3,1]][Math.floor(i/3)][k];
    out.push({shape,color,slot,action:-1,i:out.length,chapter:2,
      phrase:normalize(d.shape[shape]+' '+d.position[k])});
  }
  for(let i=0;i<2;i++){
    const a=i,b=i+2,first=normalize(d.action[i]+' '+d.shape[a]),second=normalize(d.action[i+1]+' '+d.shape[b]);
    out.push({i:out.length,chapter:3,first,second,phrase:first+' '+d.join+' '+second,targets:[a,b],motors:[[2,0],[0,1]][i]});
  }
  return out;
}
function candidateList(){
  const todo=lessons().filter(x=>!s.seen[s.lang].includes(x.i));
  return todo.filter(x=>x.chapter===todo[0].chapter).map(x=>x.i);
}
function present(x){
  const offset=(x.color-x.shape+5)%5;
  s.colors=s.colors.map((_,i)=>(i+offset)%5);
  perm(s.order);const q=s.order.indexOf(x.shape);
  [s.order[q],s.order[x.slot]]=[s.order[x.slot],s.order[q]];
  s.zoom=s.zoom.map(()=>.85+rnd()*.15);scene();select(x.slot);
}
// Move is simulated independently of the word sequence, then we supply the
// numeric motion and the same full visual observation to every token.
function teachScene(phrase,motor,source){
  if(parseWords(phrase).some(t=>s.brain.joins.some(j=>j.name===t)))throw Error('A connector needs two instructions. Use the command tab.');
  const b=s.brain,unresolved=new Set(b.words.filter(w=>!grounded(w)).map(w=>w.name));
  const snapshot=JSON.stringify([b.trials,b.motors]);
  const motion=motor>=0?move(motor).v:null;
  let updated;
  try{updated=absorb(b,phrase,views[s.selected],motion,source)}
  catch(e){[b.trials,b.motors]=JSON.parse(snapshot);throw e}
  s.focus=updated.map(w=>w.name);
  const found=updated.filter(w=>grounded(w)&&unresolved.has(w.name));
  const pending=updated.filter(w=>!grounded(w));
  const voice=found.length?'“'+found[0].name+'” follows the '+factorName(channel(found[0]))+'!':
    pending.length?'I need another example of “'+pending[0].name+'”.':'I recognize those words together.';
  record('word',found.length?'New connection':'Observed a phrase',phrase+' · '+source,voice);
}
function demonstrate(x){
  if(x.chapter===3){
    learnJoin(s.brain,x.phrase,x.first,x.second);
    s.focus=[];record('word','Learned a sequence',x.phrase,'I’ll follow these actions in order.');
    perform(x.targets.map((id,i)=>({i:s.order.indexOf(id),motor:x.motors[i]})));
  }else{
    present(x);
    teachScene(x.phrase,x.action<0?-1:[2,0,1][x.action],s.teacher==='ollama'?'Ollama':'Tutor');
  }
  s.seen[s.lang].push(x.i);
}
function tasks(){
  const d=dict[s.lang],b=s.brain;
  return ['shape','color','action','position'].flatMap(kind=>d[kind].map((name,id)=>{
    const w=b.words.find(w=>w.name===normalize(name));
    return w&&grounded(w)?{w,id,kind}:null;
  })).filter(Boolean);
}
function check(item){
  const {w,kind,id}=item;
  let ok=false;
  if(kind==='position'){
    const pos=[0,3,1][id],target=s.order[pos],name=normalize(dict[s.lang].shape[target]);
    try{const {i}=interpret(s.brain,w.name+' '+name,views);select(i);ok=i===pos}catch{}
  }else if(kind==='action'){
    const m=s.brain.motors.findIndex(x=>x&&channel(w)===-1&&distance(x.v,w.options[0].v)<=radius);
    if(m>=0)ok=move(m).a===id;
  }else{
    try{
      const {i}=interpret(s.brain,w.name,views);select(i);
      ok=(kind==='shape'?s.order[i]:s.colors[s.order[i]])===id;
    }catch{}
  }
  w.checks++;s.brain.tests++;if(ok){w.correct++;s.brain.hits++}
  s.focus=[w.name];
  record(ok?'check':'seed',ok?'Passed a check':'Missed a check',w.name+' · without teacher help',ok?'I recognized “'+w.name+'” on my own.':'I need help with “'+w.name+'”.');
}
