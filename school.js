// Tiny, bounded program induction. The candidates are programmed. Their
// association with words and tasks is inferred from labeled examples.
const ops5={
 one:{inc:a=>a+1,dec:a=>a-1,half:a=>a/2,quarter:a=>a/4,x10:a=>10*a,x60:a=>60*a,x100:a=>100*a,x1000:a=>1000*a,double:a=>2*a,identity:a=>a},
 two:{sum:(a,b)=>a+b,difference:(a,b)=>a-b,product:(a,b)=>a*b,share:(a,b)=>a/b,max:Math.max,min:Math.min,tens:(a,b)=>a*10+b,hundreds:(a,b)=>a*100+b,clock:(a,b)=>a*60+b,border:(a,b)=>2*(a+b)},
 three:{sum:(a,b,c)=>a+b+c,product:(a,b,c)=>a*b*c,share:(a,b,c)=>a*c/b,left:(a,b,c)=>a*b-c,add:(a,b,c)=>a*b+c,balance:(a,b,c)=>a-b*c,subtract:(a,b,c)=>a-b-c},
 suffix:{s:x=>x+'s',es:x=>x+'es',ies:x=>x.slice(0,-1)+'ies',ed:x=>x+'ed',d:x=>x+'d',ied:x=>x.slice(0,-1)+'ied'}
};
function newSchool(){return {done:0,facts:[],seq:{},rules:{},reviews:[],last:'',custom:[]}}
function fitModel(rows){
 const group=typeof rows[0][0]==='string'?'suffix':['','one','two','three'][rows[0].length-1];
 const keys=Object.keys(ops5[group]).filter(k=>rows.every(r=>ops5[group][k](...r.slice(0,-1))===r.at(-1)));
 insist(keys.length===1,'Ambiguous examples. Give a distinguishing example.');return [group,keys[0]]
}
function updateStudent(d,data){
 if(data.dots)d.counter=trainCounter(data.dots);
 for(const [key,words] of Object.entries(data.seq||{}))d.seq[key]=words.split(' ');
 for(const [names,k,v] of data.facts||[])for(const a of names.split(',')){
  if(!d.facts.some(r=>r[0]===a&&r[1]===k&&r[2]===v))d.facts.push([a,k,v]);
 }
 for(const [key,rows] of data.fit||[])d.rules[key]=fitModel(rows);
}
function validateSchool(d){
 const str=x=>typeof x==='string'&&x.length<=240;
 const expected=newSchool();
 insist(d&&Number.isInteger(d.done)&&d.done>=0&&d.done<=syllabus.length&&str(d.last)&&Array.isArray(d.custom)&&d.custom.length<=100,'Invalid school state.');
 for(const u of syllabus.slice(0,d.done))updateStudent(expected,u.data);
 insist(d.counter===expected.counter&&sameData(expected.rules,d.rules)&&sameData(expected.seq,d.seq)&&sameData(expected.facts,d.facts),'Missing or inconsistent lesson data.');
 insist(d.custom.every(r=>Array.isArray(r)&&r.length===3&&r.every(str)&&r[1]==='is'),'Invalid additions.');
 insist(Array.isArray(d.reviews)&&d.reviews.length===Math.floor(d.done/14)&&d.reviews.every((n,i)=>n===(i+1)*28),'Invalid reviews.');
}
const norm5=x=>normalize(x).replace(/[?.!]+$/,'').replace(/\s+/g,' ').trim();
const noun5=x=>x.replace(/^(?:a|an|the) /,'').trim();
const unique5=x=>[...new Set(x)];
function schoolAnswer(d,input,studio=null){
 const q=norm5(input).replace(/^what is (?:the )?(?=area of |perimeter of |half of |a quarter of |[0-9]+\/[0-9]+ of )/,''),all=d.facts.concat(d.custom),seq=d.seq;
 const rows=(a,k)=>all.filter(x=>x[0]===a&&x[1]===k).map(x=>x[2]);
 const get=(a,k)=>rows(a,k)[0];
 const has=k=>Object.hasOwn(d.rules,k);
 const apply=(k,...args)=>{
   if(!has(k))throw Error('I need more examples for this operation.');
   const [g,f]=d.rules[k];return ops5[g][f](...args);
 };
 const answer=(a,why='',pic=null)=>a==null?null:{value:String(a),why,pic};
 function path(start,relation,target){
  const seen=new Set(),todo=[[start]];
  while(todo.length){
    const p=todo.shift(),a=p.at(-1);if(seen.has(a))continue;seen.add(a);
    for(const b of rows(a,relation)){
      if(!target||target===b)return [...p,b];
      if(['is','in','can cause'].includes(relation))todo.push([...p,b]);
    }
    if(['needs','has','uses'].includes(relation))for(const b of rows(a,'is'))todo.push([...p,b]);
  }
 }
 const evidence=(a,r,b,explain=false)=>{
   const p=path(a,r,b);if(!p)return null;
   const proof=p.join(' → ');
   return answer(explain?proof:'yes',proof,{type:'chain',items:p});
 };
 const opposite=x=>get(x,'opposite')||all.find(v=>v[1]==='opposite'&&v[2]===x)?.[0];
 let m;
 if((m=q.match(/^count (.+)$/))&&seq.numbers){
   if(/\d/.test(m[1]))return null;
   const items=m[1]==='nothing'?[]:/^[●•○ ]+$/.test(m[1])?[...m[1].replaceAll(' ','')]:m[1].includes(',')?m[1].split(/, */):m[1].split(' ');
   if(items.length>1&&!m[1].includes(',')&&!/^[●•○ ]+$/.test(m[1])&&unique5(items).length!==1)return null;
   if(items.length>100)return null;
   return answer(items.length,'I paired each item with one count.',{type:'array',n:1,k:items.length});
 }
 if((m=q.match(/^(?:what comes |what is )?(before|after) (.+)$/))){
   const key=m[2],dir=m[1]==='after'?1:-1;
   if(/^\d{1,5}$/.test(key)&&has('next')&&+key+dir>=0)return answer(apply(dir===1?'next':'previous',+key),'One step '+m[1]+' '+key+'.');
   for(const [name,values] of Object.entries(seq)){
     if(['numbers','teens','decades','periods'].includes(name))continue;
     const i=values.indexOf(key);if(i===-1)continue;
     const j=['day','week','months','seasons'].includes(name)?(i+dir+values.length)%values.length:i+dir;
     return answer(values[j],values.join(' → '));
   }
 }
 if((m=q.match(/^next pattern (.+)$/))&&seq.periods){
   const v=m[1].split(/[ ,]+/);
   for(const p of seq.periods.map(Number))if(v.length>=2*p&&v.every((x,i)=>v[i%p]===x))return answer(v[v.length%p],'Repeating unit · '+v.slice(0,p).join(' '));
 }
 if((m=q.match(/^is (.) a (vowel|consonant)$/))){
   const v=get(m[1],'letter');return v?answer(v===m[2]?'yes':m[1]==='y'?'sometimes':'no',m[1]+' is '+v):null;
 }
 if((m=q.match(/^(spell|blend) ([a-z ]+)$/))&&get(m[1],'direction')){
   const letters=m[2].replaceAll(' ','').split('');if(!letters.every(x=>seq.alphabet.includes(x)))return null;
   return answer(letters.join(get(m[1],'direction')==='split'?' ':''),letters.length+' letters');
 }
 if((m=q.match(/^odd one out (.+)$/))){
   const things=m[1].split(/, */),kinds=things.map(x=>get(x,'is'));
   if(things.length>=3&&kinds.every(Boolean)&&unique5(kinds).length===2){
     const i=kinds.findIndex(x=>kinds.filter(y=>x===y).length===1);
     if(i>=0)return answer(things[i],things.map((t,j)=>t+' → '+kinds[j]).join(' · '));
   }
 }
 if((m=q.match(/^(?:what is the )?opposite of (.+)$/)))return answer(opposite(m[1]),'I used an opposite pair.');
 if((m=q.match(/^word class of (.+)$/)))return answer(get(m[1],'word'),'From the vocabulary lesson.');
 if((m=q.match(/^find the (noun|verb|adjective) in (.+)$/))){
   const words=m[2].split(' ').filter(x=>get(x,'word')===m[1]);return words.length?answer(words.join(', '),'I looked up the words in this sentence.'):null
 }
 if((m=q.match(/^sentence type (.+)$/))&&get('what','starts'))return answer(get(m[1].split(' ')[0],'starts')||'statement','I used the first word as a clue.');
 if((m=q.match(/^(?:what is the )?(plural|past tense) of ([a-z]+)$/))){
   const w=m[2],p=m[1]==='plural',key=p?'plural':'past',v=get(w,key);
   if(v)return answer(v,'A stored verb or noun form.');
   const rule=p?(/[sxz]$|sh$|ch$/.test(w)?'plurales':/[^aeiou]y$/.test(w)?'pluralies':'plural'):(w.endsWith('e')?'paste':'past');
   if(has(rule))return answer(apply(rule,w),'Predicted from a spelling pattern. Exceptions are possible.');
 }
 if((m=q.match(/^([a-z]+) is in (?:the )?([a-z ]+)\. then (he|she|they) goes? to (?:the )?([a-z ]+)\. where (?:is|was) \1 (now|first)$/))&&get(m[3],'subject')&&get('then','update'))return answer(m[5]==='first'?m[2]:m[4],m[1]+' moved from '+m[2]+' to '+m[4]+'.');
 if((m=q.match(/^([a-z]+) ([a-z]+) (?:an? |the )?([a-z ]+?) (?:in|at) (?:the )?([a-z ]+)\. (who|what|where) (.+)$/))&&get(m[5],'slot')){
   const [_,actor,verb,object,place,ask,tail]=m;
   const root=verb.replace(/s$/,'');
   if(!tail.split(' ').some(x=>[verb,root].includes(x)))return null;
   if(ask!=='who'&&!tail.split(' ').includes(actor))return null;
   if(ask==='who'&&!tail.includes(object))return null;
   if(ask==='where'&&!tail.endsWith(object)&&!tail.endsWith(root))return null;
   return answer(({actor,object,place})[get(ask,'slot')],actor+' → '+verb+' → '+object+' → '+place);
 }
 if(q.includes('. ')){
   const clauses=q.split('. '),ask=clauses.pop(),links=[];
   for(const line of clauses){
     const x=line.match(/^(\w+) is (.+) (\w+)$/);
     if(!x||get(x[2],'property')!=='transitive'||!opposite(x[2]))continue;
     links.push([x[1],x[2],x[3]],[x[3],opposite(x[2]),x[1]]);
   }
   if(links.length){
    const loc=ask.match(/^where is (\w+) relative to (\w+)$/),bool=ask.match(/^is (\w+) (.+) (\w+)$/);
    if(loc||bool){
     const from=loc?loc[1]:bool[1],to=loc?loc[2]:bool[3];
     const explore=(r)=>{
       const todo=[[from]],seen=new Set();
       while(todo.length){
        const p=todo.shift(),a=p.at(-1);if(seen.has(a))continue;seen.add(a);
        for(const [x,k,y] of links)if(a===x&&k===r){
          if(y===to)return p.concat(y);
          if(get('taller than','property'))todo.push(p.concat(y));
        }
       }
     };
     for(const r of loc?unique5(links.map(x=>x[1])):[bool[2],opposite(bool[2])]){
       const p=explore(r);if(p)return answer(loc?r:bool[2]===r?'yes':'no',p.join(' '+r+' '));
     }
    }
   }
 }
 if((m=q.match(/^(?:how many )?(sides|corners) (?:does )?(?:a |an )?(.+?)(?: have)?$/))){
   const n=named(studio||{nodes:[]},m[2]),rule=n?rulesFor(studio,n.id):null;
   return answer(get(m[2],'sides')??(get('square','sides')?rule?.n:null),'A simple polygon has one corner per side.');
 }
 if((m=q.match(/^(why )?(?:does|do) (.+?) (need|have|use) (.+)$/))){
   if(m[1]&&!get('why','answer'))return null;
   return evidence(noun5(m[2]),({need:'needs',have:'has',use:'uses'})[m[3]],noun5(m[4]),!!m[1]);
 }
 if((m=q.match(/^is (.+) in (.+)$/)))return evidence(noun5(m[1]),'in',noun5(m[2]));
 if((m=q.match(/^is (.+?) (?:a|an) (.+)$/)))return evidence(noun5(m[1]),'is',m[2]);
 if((m=q.match(/^can (.+) lead to (.+)$/)))return evidence(m[1],'can cause',m[2].replace('a plant wilting','a plant to wilt'));
 if((m=q.match(/^what (?:does|do) (.+) (melt|freeze|condense|evaporate) into$/)))return answer(get(noun5(m[1]),m[2]+'s into'),'A change of state.');
 const qs=[
  [/^what color is (.+)$/,'color'],[/^which sense uses (.+)$/,'sense'],[/^where does (.+) work$/,'works'],[/^where does (.+) live$/,'lives'],
  [/^what does (.+) eat$/,'eats'],[/^where does (.+) come from$/,'from'],[/^what state is (.+)$/,'state'],[/^what (?:do|does) (.+) do$/,'job'],
  [/^what does (.+) orbit$/,'orbits'],[/^what (?:does|do) (.+) need$/,'needs'],[/^why does (.+) (?:melt|condense)$/,'when'],[/^what is (.+)$/,'is']
 ];
 for(const [re,k] of qs)if((m=q.match(re))){
   let a=noun5(m[1]).replace(' of a ',' of ');if(k==='when')a+=q.endsWith('melt')?' melts':' condenses';
   const value=get(a,k)||get(a,'means');
   if(value&&k!=='needs')return answer(value,(k==='color'||k==='works'||k==='lives'?'A typical example. ':'')+a+' → '+value);
   if(k==='needs'){
     const seen=new Set(),todo=[a],needs=[];
     while(todo.length){const x=todo.shift();if(seen.has(x))continue;seen.add(x);needs.push(...rows(x,k));todo.push(...rows(x,'is'))}
     if(needs.length)return answer(unique5(needs).join(' and '),'Requirements I know for '+a+'.');
   }
 }
 return math5(d,q,apply,has,answer);
}
function math5(d,q,apply,has,answer){
 const seq=d.seq,words=(seq.numbers||[]).concat(seq.teens||[]);
 const num=(w)=>/^\d{1,5}$/.test(w)?+w:words.includes(w)?words.indexOf(w):NaN;
 const spell=n=>{
   if(words[n])return words[n];
   if(n>=100&&n<1000&&has('hundreds'))return words[Math.floor(n/100)]+' hundred'+(n%100?' '+spell(n%100):'');
   if(n>=20&&n<100&&seq.decades)return seq.decades[Math.floor(n/10)]+(n%10?' '+words[n%10]:'');
 };
 const run=(key,args,why,pic)=>{
   if(!has(key)||args.some(x=>!Number.isFinite(x)))return null;
   const r=apply(key,...args);
   return Number.isFinite(r)?answer(Number(r.toPrecision(12)),why,pic):null;
 };
 const groups=(n,k,shape='circle')=>({type:'array',n,k,shape});
 let m;
 if((m=q.match(/^write ([a-z -]+) in digits$/))){
   const w=m[1].replaceAll('-',' ').replace(' and ',' ').split(' ');
   let total=0;
   if(w[1]==='hundred'&&has('hundreds')&&num(w[0])>=1&&num(w[0])<=9){total=apply('hundreds',num(w.shift()),0);w.shift()}
   if(seq.decades?.includes(w[0])&&seq.decades.indexOf(w[0])>=2){total+=apply('bundle',seq.decades.indexOf(w.shift()),0);if(w.length&&num(w[0])>9)return null}
   if(w.length>1||w.length&&!Number.isFinite(num(w[0])))return null;
   return answer(total+(w.length?num(w[0]):0),'I combined the named quantities.');
 }
 if((m=q.match(/^write (\d+) in words$/)))return answer(spell(+m[1]),'I read each place from left to right.');
 if((m=q.match(/^(?:which is )?(greater|larger|smaller|less)[ ,]+(\w+)(?: or |, ?| and )(\w+)$/)))return run(['smaller','less'].includes(m[1])?'smaller':'larger',[num(m[2]),num(m[3])],'I compared the two quantities.');
 if((m=q.match(/^(?:(\d) hundreds? )?(\d) tens? (?:and )?(\d) ones?$/))&&has('bundle')){
   const t=apply('bundle',+m[2],+m[3]);
   return m[1]?run('hundreds',[+m[1],t],m[1]+' hundreds + '+t):answer(t,m[2]+' tens + '+m[3]+' ones');
 }
 if((m=q.match(/^(?:show |draw |how many in )?(\d+) (?:equal )?groups of (\d+)(?: (circles?|squares?|triangles?|stars?|apples?|dots?|balls?|objects?|pens?))?$/))){
   const n=+m[1],k=+m[2],shape=(m[3]||'circle').replace(/s$/,'');
   return run('groups',[n,k],n>0&&n<=10?Array(n).fill(k).join(' + '):n+' × '+k,groups(n,k,shape));
 }
 if((m=q.match(/^(?:show |draw )(\d+) (squares?|circles?|triangles?|dots?|objects?)$/))&&seq.numbers)return answer(+m[1],'One mark for each item.',groups(1,+m[1],m[2].replace(/s$/,'')));
 if((m=q.match(/^(?:a )?(half|quarter) of (\d+)$/)))return run(m[1],[+m[2]],'Split '+m[2]+' into '+(m[1]==='half'?2:4)+' equal parts.',{type:'fraction',a:1,b:m[1]==='half'?2:4});
 if((m=q.match(/^(\d+)\/(\d+) of (\d+)$/))&&+m[2])return run('fraction',[+m[1],+m[2],+m[3]],m[3]+' ÷ '+m[2]+' × '+m[1],{type:'fraction',a:+m[1],b:+m[2]});
 if((m=q.match(/^(?:how many )?(minutes|centimeters|millimeters|grams|milliliters) (?:are there )?in (\d+) (\w+)$/)))q='convert '+m[2]+' '+m[3]+' to '+m[1];
 if((m=q.match(/^convert (\d+) (\w+) to (\w+)$/))){
   const unit=m[2].replace(/s$/,'')+'s';
   if(({hours:'minutes',meters:'centimeters',centimeters:'millimeters',kilograms:'grams',liters:'milliliters'})[unit]===m[3]&&has(unit))return run(unit,[+m[1]],m[1]+' × '+apply(unit,1)+' '+m[3]);
 }
 if((m=q.match(/^minutes from (\d{1,2}):(\d\d) to (\d{1,2}):(\d\d)$/))&&has('elapsed')){
   if(+m[1]>23||+m[3]>23||+m[2]>59||+m[4]>59)return null;
   const a=apply('elapsed',+m[1],+m[2]),b=apply('elapsed',+m[3],+m[4]);return answer((b-a+1440)%1440,'Minutes since midnight · '+a+' to '+b+(b<a?' the next day':''));
 }
 if((m=q.match(/^(\w+) has (\d+) (\w+) (?:and |\. (?:she |he |they |\w+ ))(gets|loses|gives away) (\d+)(?: more| \3)?(?:\. how many (?:are left|now|does \1 have))?$/))){
   const join=m[4]==='gets';return run(join?'gets':'loses',[+m[2],+m[5]],m[2]+(join?' + ':' − ')+m[5]+' '+m[3]);
 }
 if((m=q.match(/^(\d+) (?:bags?|boxes|baskets?|packs?|groups?|rows?) of (\d+) (\w+)(?:\. i give away | minus | plus )(\d+)(?: more| \3)?(?:\. how many are left)?$/))){
   const extra=q.includes(' plus '),n=+m[1],k=+m[2];if(!has('times'))return null;
   return run(extra?'extra':'left',[n,k,+m[4]],n+' × '+k+' = '+apply('times',n,k)+'. Then '+(extra?'add ':'take away ')+m[4]+'.',{...groups(n,k),removed:extra?0:+m[4],extra:extra?+m[4]:0});
 }
 if((m=q.match(/^i pay (\d+) for (\d+) \w+ at (\d+) each(?:\. what change)?$/))){
   const spent=apply('times',+m[2],+m[3]);
   if(spent>+m[1])return null;
   return run('change',[+m[1],+m[2],+m[3]],m[2]+' × '+m[3]+' = '+spent+'. Subtract that from '+m[1]+'.');
 }
 if((m=q.match(/^(area|perimeter) of (?:a )?(?:(\d+) (?:by|x|×) (\d+) rectangle|square with side (\d+))$/))){
   const a=+(m[2]||m[4]),b=+(m[3]||m[4]);
   if(!a||!b)return null;
   return run(m[1],[a,b],m[1]==='area'?a+' × '+b+' square units':'2 × ('+a+' + '+b+') units',{type:'tiles',n:a,k:b});
 }
 if((m=q.match(/^share (\d+) (?:between|among) (\d+)$/)))q=m[1]+' divided by '+m[2];
 if((m=q.match(/^(?:what is |calculate )?(\w+)\s*(\+|-|−|×|\*|\/|÷|times|plus|minus|divided by)\s*(\w+)$/))){
   const a=num(m[1]),b=num(m[3]),key=({'+':'plus','−':'minus','-':'minus','×':'times','*':'times','/':'divide','÷':'divide','divided by':'divide'})[m[2]]||m[2];
   if(!Number.isFinite(a)||!Number.isFinite(b)||!has(key))return null;
   if(key==='divide'&&!b)return answer('undefined','There is no division by zero.');
   const why=key==='divide'&&a%b?'Whole groups · '+Math.floor(a/b)+' with '+(a%b)+' left over.':a+' '+m[2]+' '+b;
   return run(key,[a,b],why,key==='times'?groups(a,b):key==='plus'?{type:'sum',n:a,k:b}:key==='minus'&&a>=b?{...groups(1,a),removed:b}:null);
 }
 return null;
}
function assess5(d){
 const errors=[];let passed=0;
 for(const u of syllabus.slice(0,d.done))for(const [q,a] of u.checks){
  let value;try{value=schoolAnswer(d,q)?.value}catch(e){value=e.message}
  if(value===a)passed++;else errors.push({lesson:u.id,q,expected:a,actual:value??'unknown'});
 }
 return {passed,errors};
}
function teachNext5(old){
 const d=structuredClone(old),unit=syllabus[d.done];insist(unit,'Course complete.');
 updateStudent(d,unit.data);d.done++;
 const result=assess5(d);
 insist(!result.errors.length,'Review needed · '+JSON.stringify(result.errors[0]));
 if(d.done%14===0)d.reviews.push(result.passed);
 d.last=unit.checks[0][0];return d;
}
