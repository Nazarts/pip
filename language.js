// A teacher labels the function of two contrasting utterances. Their shared
// context is the frame. The span that changes is grounded when it is heard.
const functionsOfSpeech={
 assert:['Statement','Check and remember this example'],check:['Question','Check this example without storing it'],
 describe:['Question','Describe the current image'],meaning:['Question','Recall a definition'],
 draw:['Command','Produce a drawing'],file:['Command','Create a sandbox file'],echo:['Command','Send a message'],
 trace:['Command','Copy the current outline']
};
function newLanguage(){return {patterns:[],hand:null,fileTool:null,files:[],history:[],turn:0}}
const speechPairs=[
 ['assert','It is a triangle.','It is a rectangle.'],['assert','This is a triangle.','This is a rectangle.'],
 ['assert',"It's a triangle.","It's a rectangle."],['assert','Remember this as a triangle.','Remember this as a rectangle.'],
 ['check','Is it a triangle?','Is it a rectangle?'],['check','Is this a triangle?','Is this a rectangle?'],
 ['describe','What is this?'],['describe','What do you see?'],['meaning','What is a triangle?','What is a rectangle?'],
 ['draw','Draw a triangle.','Draw a rectangle.'],['draw','Draw triangle','Draw rectangle'],
 ['draw','Please draw a triangle.','Please draw a rectangle.'],['draw','Намалюй трикутник','Намалюй прямокутник'],
 ['trace','Draw it.'],['trace','Copy this.'],['trace','Trace it.'],
 ['file','Create a file named one.txt','Create a file named two.txt'],
 ['file','Create a file one.txt','Create a file two.txt'],['file','Create one.txt','Create two.txt'],
 ['echo','Say hello','Say welcome']
];
function insist(ok,why){if(!ok)throw Error(why)}
function sentenceWords(t){
 return t.trim().replace(/[\s.!?]+$/g,'').split(/\s+/).filter(Boolean);
}
function learnFrame(l,role,a,b=''){
 insist(Object.hasOwn(functionsOfSpeech,role)&&typeof a==='string'&&typeof b==='string'&&a.length<=160&&b.length<=160,'Invalid language example.');
 const words=t=>sentenceWords(t).map(w=>normalize(w).replace(/^an$/,'a'));
 const x=words(a),y=words(b),fixed=['describe','trace'].includes(role);
 insist(x.length&&(!fixed||!y.length),'Give one complete phrase for this action.');
 let i=0,j=0;
 if(!fixed){
  while(i<Math.min(x.length,y.length)&&x[i]===y[i])i++;
  while(j<Math.min(x.length,y.length)-i&&x.at(-1-j)===y.at(-1-j))j++;
  insist(i>0&&i+j<Math.min(x.length,y.length),'Use two different examples with the same beginning. Change just the object.');
 }else i=x.length;
 const pre=x.slice(0,i),post=j?x.slice(-j):[];
 const label=[...pre,...fixed?[]:['‹'+(role==='file'?'file':role==='echo'?'message':'object')+'›'],...post].join(' ');
 const existing=l.patterns.find(f=>f.pre.join(' ')===pre.join(' ')&&f.post.join(' ')===post.join(' ')&&f.fixed===fixed);
 if(existing){insist(existing.role===role,'That pattern already has a different role. Forget the previous example first.');return existing}
 insist(l.patterns.length<80,'The sentence store is full.');
 const rule={role,a,b,pre,post,fixed,label};
 l.patterns.push(rule);return rule;
}
function parseTurn(l,text){
 insist(text.trim()&&text.length<=240,'Use a short sentence.');
 const raw=sentenceWords(text),w=raw.map(x=>normalize(x).replace(/^an$/,'a'));
 const fits=l.patterns.filter(f=> (f.fixed?w.length===f.pre.length:w.length>f.pre.length+f.post.length)
   &&f.pre.every((v,i)=>w[i]===v)&&f.post.every((v,i)=>w[w.length-f.post.length+i]===v));
 fits.sort((a,b)=>Number(b.fixed)-Number(a.fixed)||(b.pre.length+b.post.length-a.pre.length-a.post.length));
 if(fits.length){
  const f=fits[0],other=fits[1];
  insist(!other||f.fixed!==other.fixed||f.pre.length+f.post.length!==other.pre.length+other.post.length||f.role===other.role,'Two interpretations fit. Please rephrase.');
  if(!['meaning','check','describe'].includes(f.role))insist(!text.includes('?'),'That sounds like a question. Ask “Is it a …?” or give a direct command.');
  let arg=raw.slice(f.pre.length,raw.length-f.post.length).join(' ');
  if(!f.post.length&&(f.role==='echo'||(f.role==='file'&&/ containing /i.test(arg)))){
    const start=[...text.matchAll(/\S+/g)][f.pre.length];
    if(start)arg=text.slice(start.index);
  }
  return {role:f.role,label:f.label,arg};
 }
 if(/^(?:a |an )?[\p{L}\d' -]+ (?:is|means) (?:a |an )?.+ (?:with|having) /iu.test(text)&&!text.includes('?'))
  return {role:'define',label:'definition grammar',arg:text};
 if(/^(?:is every |area of |what is the area\b)/i.test(text))return {role:'reason',label:'geometry grammar',arg:text};
 throw Error('I don’t recognize the sentence pattern. Teach me two examples or try a suggestion.');
}
// Demonstrations use meaningless dots. The teacher never supplies a shape.
const handDemos=[
 {route:[[100,235],[470,110]],packets:[['move',100,235],['down'],['move',470,110],['up']]},
 {route:[[90,190],[225,90],[390,240],[540,180]],packets:[['move',90,190],['down'],['move',225,90],['move',390,240],['move',540,180],['up']]}
];
const fileDemos=[
 {name:'one.txt',body:'First',packet:['create','one.txt','First']},
 {name:'two.txt',body:'Second',packet:['create','two.txt','Second']}
];
const sameData=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const onPage=p=>Array.isArray(p)&&p.length===2&&p.every((x,i)=>Number.isFinite(x)&&x>=0&&x<=(i?380:640));
// Infer a variable-length transducer from aligned input paths and API calls.
// Let the learner choose axis order, direction, pen timing and repetition.
function planPath(policy,route){
 insist(policy,'I know the goal. I still need a pen demonstration in Lessons.');
 const pts=policy.reverse?route.slice().reverse():route;
 const move=p=>['move',...policy.swap?[p[1],p[0]]:p];
 const ops=pts.map(move);
 ops.splice(policy.start,0,[policy.touch]);ops.push([policy.lift]);return ops;
}
function learnHand(demos){
 insist(Array.isArray(demos)&&demos.length===2&&demos.every(d=>Array.isArray(d.route)&&d.route.length>=2&&d.route.length<=12&&d.route.every(onPage))&&demos[0].route.length!==demos[1].route.length,'Demonstrate two paths of different lengths.');
 const candidates=[];
 for(const reverse of [false,true])for(const swap of [false,true])for(const start of [0,1,2])for(const touch of ['down','up']){
   const p={reverse,swap,start,touch,lift:touch==='down'?'up':'down'};
   if(demos.every(d=>sameData(planPath(p,d.route),d.packets)))candidates.push(p);
 }
 insist(candidates.length===1,'These examples do not identify a unique movement rule.');
 for(const d of demos){
   const effect=operatePen(d.packets,steel);
   insist(sameData(effect.path,d.route),'The traced marks missed the requested path. Check the pen signals.');
 }
 return candidates[0];
}
const legalFile=name=>typeof name==='string'&&/^[a-z0-9][a-z0-9_-]{0,46}\.txt$/i.test(name);
function makeFilePacket(tool,name,body){
 insist(tool,'Teach the file interface in Lessons first.');
 return [tool.op,...tool.order.map(k=>({name,body})[k])];
}
function learnFiles(demos){
 insist(Array.isArray(demos)&&demos.length===2&&demos[0].name!==demos[1].name,'Give two file demonstrations.');
 const valid=[['name','body'],['body','name']].map(order=>({order,op:demos[0].packet[0]}))
   .filter(t=>t.op==='create'&&demos.every(d=>legalFile(d.name)&&typeof d.body==='string'&&d.packet[1]===d.name&&sameData(makeFilePacket(t,d.name,d.body),d.packet)));
 insist(valid.length===1,'Both messages must create the intended files.');return valid[0];
}
function validateLanguage(l){
 const ok=x=>insist(x,'Invalid language memory.');
 ok(l&&Number.isSafeInteger(l.turn)&&l.turn>=0&&Array.isArray(l.patterns)&&l.patterns.length<=80);
 const clean=newLanguage();
 for(const f of l.patterns)learnFrame(clean,f.role,f.a,f.b);
 l.patterns=clean.patterns;
 if(l.hand)ok(sameData(l.hand,learnHand(handDemos)));
 if(l.fileTool)ok(sameData(l.fileTool,learnFiles(fileDemos)));
 ok(Array.isArray(l.files)&&l.files.length<=30&&l.files.every(f=>legalFile(f.name)&&typeof f.body==='string'&&f.body.length<=500));
 ok(Array.isArray(l.history)&&l.history.length<=16&&l.history.every(t=>['text','role','label','reply'].every(k=>typeof t[k]==='string'&&t[k].length<10000)&&Array.isArray(t.out)&&JSON.stringify(t.out).length<28000&&t.out.every(v=>Array.isArray(v)&&typeof v[0]==="string"&&(v[0]!=="sheet"||Array.isArray(v[1])))));
}
