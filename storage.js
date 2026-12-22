// Preserve unresolved hypotheses verbatim. Only merge established tutor
// translations whose independently observed sensory signatures agree.
function linkTranslations(b){
  for(const k of ['shape','color','action','position']){
    dict.en[k].forEach((name,i)=>{
      const a=b.words.find(w=>w.name===name),z=b.words.find(w=>w.name===normalize(dict.uk[k][i]));
      if(!a||!z||!grounded(a)||!grounded(z)||a.source==='You'||z.source==='You'||channel(a)!==channel(z))return;
      const x=a.options[0],y=z.options[0];
      if(x===y||distance(x.v,y.v)>.04)return;
      const shared={k:x.k,v:x.v.map((v,j)=>(v*a.n+y.v[j]*z.n)/(a.n+z.n))};
      a.options=[shared];z.options=[shared];
    });
  }
}
function packState(state){
  const prototypes=[];
  const words=state.brain.words.map(w=>{
    if(!grounded(w))return w;
    const {options,...record}=w;
    let ref=prototypes.indexOf(options[0]);
    if(ref<0)ref=prototypes.push(options[0])-1;
    return {...record,ref};
  });
  return {...state,brain:{...state.brain,prototypes,words}};
}
function unpackState(x){
  if(![3,4,5,6,7,8,9].includes(x?.version)||!x.brain?.prototypes)return x;
  const {prototypes,words,...rest}=x.brain;
  if(!Array.isArray(prototypes)||prototypes.length>256||!Array.isArray(words))throw Error('Invalid reference table');
  return {...x,brain:{...rest,words:words.map(w=>{
    if(!Object.hasOwn(w,'ref'))return w;
    const {ref,...record}=w;
    if(!Number.isInteger(ref)||!prototypes[ref])throw Error('Missing prototype');
    return {...record,options:[prototypes[ref]]};
  })}};
}
function paintByName(b,name){
  const word=b.words.find(w=>w.name===normalize(name)&&grounded(w));
  if(!word||factorName(channel(word),b)!=='color')throw Error('Teach that color in the playground first.');
  return word.options[0].v.slice();
}
function readPaint(b,rgb){
  return b.words.filter(w=>grounded(w)&&factorName(channel(w),b)==='color'&&distance(w.options[0].v,rgb)<=radius).map(w=>w.name);
}
