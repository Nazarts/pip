// Pip 0.3 | semantic memory, independent of drawing coordinates.
// Conditions are inherited through parent IDs. Geometry uses convex polygons.
const course=[
 ['A triangle is a polygon with three sides.','трикутник'],
 ['A quadrilateral is a polygon with four sides.','чотирикутник'],
 ['A rectangle is a quadrilateral with four right angles.','прямокутник'],
 ['A rhombus is a quadrilateral with four equal sides.','ромб'],
 ['A square is a quadrilateral with four equal sides and four right angles.','квадрат'],
 ['A pentagon is a polygon with five sides.','п’ятикутник'],
 ['A hexagon is a polygon with six sides.','шестикутник'],
 ['An octagon is a polygon with eight sides.','восьмикутник'],
 ['An equilateral triangle is a triangle with equal sides.','рівносторонній трикутник'],
 ['A regular hexagon is a hexagon with equal sides and equal angles.','правильний шестикутник']
];
function newStudio(){
  return {nodes:[{id:0,names:['polygon','багатокутник'],base:null,rules:{},source:'primitive'}],
    memories:[],current:0,scene:null,completed:[]};
}
const cleanName=text=>normalize(text).replace(/[?.!]+$/,'').replace(/^(a|an|the)\s+/,'').replace(/\s+/g,' ').trim();
const named=(db,text)=>db.nodes.find(n=>n.names.includes(cleanName(text)));
function requireNode(db,text){
  const node=named(db,text);
  if(!node)throw Error('I don’t know “'+text+'”. Define it first or run its lesson.');
  return node;
}
function validName(name){
  return typeof name==='string'&&name.length<=60&&name.split(' ').every(token)&&cleanName(name)===name;
}
function combine(a,b){
  if(a.n&&b.n&&a.n!==b.n)throw Error('Those side counts contradict each other.');
  const x={...a,...b};
  // For simple convex Euclidean polygons the angle sum is (n-2) × 180°.
  if(x.round&&Object.keys(x).length!==1)throw Error('A circular boundary cannot have polygon constraints.');
  if(x.right){
    if(x.n&&x.n!==4)throw Error('All interior angles can be 90° only with four sides.');
    x.n=4;x.equi=true;
  }
  if(x.n===4&&x.equi)x.right=true;
  if(x.n===3&&(x.equal||x.equi))x.equal=x.equi=true;
  return x;
}
function rulesFor(db,id){
  const node=db.nodes[id];
  return combine(node.base===null?{}:rulesFor(db,node.base),node.rules);
}
const implies=(a,b)=>Object.keys(b).every(k=>a[k]===b[k]);
function families(db,node){
  const a=rulesFor(db,node.id);
  return db.nodes.filter(n=>n.id!==node.id&&implies(a,rulesFor(db,n.id)));
}
function define(db,sentence,alias='',source='definition'){
  const text=normalize(sentence).replace(/[.!]+$/,'').replace(/\s+/g,' ');
  if(/^an? [^ ]+ is a round shape with constant radius$/.test(text)){
    const names=[cleanName(text.split(' is ')[0])];if(alias)names.push(cleanName(alias));
    if(db.nodes.length>=128||!names.every(validName)||names.some(n=>named(db,n))||new Set(names).size!==names.length)throw Error('Choose an unused name.');
    const node={id:db.nodes.length,names,base:null,rules:{round:true},source,text:sentence.trim()};
    db.nodes.push(node);db.current=node.id;return node;
  }
  const split=text.match(/^(.+?)\s+(?:is|means|=)\s+(.+)$/);
  if(!split)throw Error('Use “A name is a parent with properties.”');
  const name=cleanName(split[1]),names=[name];
  if(alias.trim())names.push(cleanName(alias));
  if(!names.every(validName)||new Set(names).size!==names.length)throw Error('Choose distinct, short names.');
  if(names.some(n=>named(db,n)))throw Error('This name already exists. Pick a new one.');
  if(db.nodes.length>=128)throw Error('The concept store is full.');
  const [parent,...tail]=split[2].split(/\s+(?:with|whose|that has|having)\s+/);
  const base=requireNode(db,parent);
  if(rulesFor(db,base.id).round&&tail.length)throw Error('A circle cannot have polygon constraints.');
  const counts=['zero','one','two','three','four','five','six','seven','eight'];
  let rules={};
  const desc=tail.join(' and ').replace(/(\d+)\s*[- ]?degrees?/g,'$1°')
    .replace(/\bcorners\b/g,'angles').replace(/\b(?:same[- ](?:size|length)|equal[- ]length) sides\b/g,'equal sides')
    .replace(/90° angles/g,'right angles').replace(/angles are (?:all )?90°/g,'right angles')
    .replace(/angles of 90°/g,'right angles').replace(/sides (?:are|of) (?:all )?(?:the )?(?:same|equal)(?: lengths?)?/g,'equal sides')
    .replace(/equal side lengths/g,'equal sides').replace(/angles are equal/g,'equal angles')
    .replace(/(?:all |its )+/g,'').replace(/, and /g,' and ');
  if(desc)for(const clause of desc.split(/,\s*| and /)){
    const m=clause.trim().match(/^(?:(three|four|five|six|seven|eight|[3-8]) )?(?:(equal|right) )?(sides|angles)$/);
    if(!m||m[2]==='right'&&m[3]==='sides'||!m[1]&&!m[2])
      throw Error('I can’t measure “'+clause+'”. Try “four sides”, “equal sides”, “equal angles” or “right angles”.');
    const part={};
    if(m[1])part.n=+m[1]||counts.indexOf(m[1]);
    if(m[2])part[m[2]==='right'?'right':m[3]==='angles'?'equi':'equal']=true;
    rules=combine(rules,part);
  }
  combine(rulesFor(db,base.id),rules);
  const node={id:db.nodes.length,names,base:base.id,rules,source,text:sentence.trim()};
  db.nodes.push(node);db.current=node.id;
  return node;
}
function runLesson(db,i){
  const [phrase,alias]=course[i];
  const expected=newStudio();
  for(let j=0;j<=i;j++)define(expected,...course[j]);
  const target=expected.nodes.at(-1);
  let n=named(db,target.names[0]);
  if(n){
    const a=rulesFor(db,n.id),b=rulesFor(expected,target.id);
    if(!implies(a,b)||!implies(b,a))throw Error('Your definition of '+n.names[0]+' differs from this lesson. It was preserved.');
    const linked=named(db,alias);
    if(linked&&linked!==n)throw Error('The name '+alias+' already belongs to another concept.');
    if(!linked){
      if(n.names.length>=12)throw Error('No more names fit this concept.');
      n.names.push(cleanName(alias));
    }
  }else n=define(db,phrase,alias,'lesson');
  if(!db.completed.includes(i))db.completed.push(i);
  db.current=n.id;
  return n;
}
function requirements(r){
  if(r.round)return ['Constant radius'];
  const out=[];
  if(r.n)out.push(r.n+' sides');
  if(r.equal)out.push('Equal side lengths');
  if(r.right)out.push('All angles are 90°');else if(r.equi)out.push('Equal angles');
  return out.length?out:['Convex polygon'];
}
function askRelation(db,a,b){
  const ra=rulesFor(db,a.id),rb=rulesFor(db,b.id);
  if(!!ra.round!==!!rb.round)return 'No. A circular boundary and straight polygon edges are different.';
  if(implies(ra,rb))return 'Yes. Every '+a.names[0]+' meets the requirements for '+b.names[0]+' ('+requirements(rb).join(', ').toLowerCase()+').';
  if(ra.n&&rb.n&&ra.n!==rb.n)return 'No. The definitions require different numbers of sides.';
  const missing=Object.fromEntries(Object.entries(rb).filter(([k,v])=>ra[k]!==v));
  return 'No. The definition of '+a.names[0]+' does not require '+requirements(missing).join(', ').toLowerCase()+'.';
}
function validateStudio(db){
  const check=x=>{if(!x)throw Error('Invalid geometry memory.')};
  const rgb=v=>Array.isArray(v)&&v.length===3&&v.every(x=>Number.isFinite(x)&&x>=0&&x<=1);
  const id=i=>Number.isInteger(i)&&i>=0&&i<db.nodes.length;
  const coord=v=>Array.isArray(v)&&v.length===2&&v.every(x=>Number.isFinite(x)&&x>=0&&x<=640);
  const shape=p=>p&&Array.isArray(p.points)&&p.points.length<=128&&p.points.every(coord)&&rgb(p.rgb);
  check(db&&Array.isArray(db.nodes)&&db.nodes.length&&db.nodes.length<=128);
  const all=new Set();
  db.nodes.forEach((n,i)=>{
    check(n&&n.id===i&&Array.isArray(n.names)&&n.names.length&&n.names.length<=12&&n.names.every(validName));
    n.names.forEach(w=>{check(!all.has(w));all.add(w)});
    check(i?(n.base===null?n.rules?.round===true:id(n.base)&&n.base<i):n.base===null&&n.names[0]==='polygon');
    check(n.rules&&Object.keys(n.rules).every(k=>k==='n'?Number.isInteger(n.rules.n)&&n.rules.n>=3&&n.rules.n<=8:['equal','right','equi','round'].includes(k)&&n.rules[k]===true));
    check(!n.text||typeof n.text==='string'&&n.text.length<=400);
    check(['primitive','definition','lesson','observation'].includes(n.source));
    rulesFor(db,i);
  });
  check(id(db.current)&&Array.isArray(db.memories)&&db.memories.length<=48&&db.memories.every(m=>shape(m)&&m.points.length>=3&&id(m.concept)));
  check(db.scene===null||shape(db.scene));
  check(Array.isArray(db.completed)&&db.completed.every(i=>Number.isInteger(i)&&i>=0&&i<course.length));
}
