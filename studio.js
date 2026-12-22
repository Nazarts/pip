// The diagram is an overlay. It is never passed to seePixels().
const db=()=>s.studio;
const selected=()=>db().nodes[db().current];
const cap=x=>x.charAt(0).toUpperCase()+x.slice(1);
const resultText=t=>$('answer').textContent=t;
const anchorRgb=()=>{try{return paintByName(s.brain,'blue')}catch{return steel.slice()}};
let reading=null,sketch=false,drag=null,angle=0,heldImage=false;
function openLab(isStudio){
 leaveMind7();
  leaveDiscovery();
  leaveSchool();
  $('language').hidden=true;$('languageTab').setAttribute('aria-pressed','false');
  interrupt();$('studio').hidden=!isStudio;$('playground').hidden=isStudio;
  $('conceptTab').setAttribute('aria-pressed',String(isStudio));$('toyTab').setAttribute('aria-pressed',String(!isStudio));
  if(isStudio)refreshInk();
}
$('conceptTab').onclick=()=>openLab(true);
$('toyTab').onclick=()=>openLab(false);
function studioRefresh(){
  heldImage=false;sketch=false;drag=null;angle=0;
  if(!db().scene)db().scene={points:[],rgb:anchorRgb()};
  refreshSelectors();openLab(location.hash!=='#playground');refreshGeo();
  if(location.hash==='#language')openLanguage();else if(location.hash==='#school')openSchool();else if(location.hash==='#discovery')openDiscovery();else if(['#explore','#network','#hybrid'].includes(location.hash))openMind7();else if(location.hash==='#selection'||(!location.hash&&s.book.selection.round>0))openLab9();else if(!['#playground','#concepts'].includes(location.hash))openBook8();
  resultText(db().nodes.length===1?'I know a polygon. Open Lessons to teach me new shapes, or type a definition.':
    'Drag a corner to test my definition. Choose Draw rule to reconstruct the shape.');
}
function refreshSelectors(){
  $('target').innerHTML=db().nodes.map(n=>'<option value="'+n.id+'">'+esc(cap(n.names[0]))+(n.names.length>1?' · '+esc(n.names[1]):'')+'</option>').join('');
  $('target').value=db().current;
}
function refreshInk(){
  const el=$('inks');el.replaceChildren();
  const rgbs=Array.from({length:5},(_,i)=>{try{return paintByName(s.brain,dict.en.color[i])}catch{return palette[i].slice(1).match(/../g).map(x=>parseInt(x,16)/255)}});
  for(const [i,rgb] of rgbs.entries()){
    const btn=document.createElement('button');
    btn.title=readPaint(s.brain,rgb).join(' / ')||'Ink '+(i+1);btn.setAttribute('aria-label',btn.title);
    btn.setAttribute('aria-pressed',String(distance(rgb,db().scene.rgb)<.01));
    btn.style.background=cssRGB(rgb);
    btn.onclick=()=>{db().scene.rgb=rgb.slice();refreshGeo();save()};
    el.append(btn);
  }
}
function drawBoard(){
  const ctx=$('geometry').getContext('2d');
  ctx.setTransform(2,0,0,2,0,0);ctx.clearRect(0,0,VW,VH);
  const {points:p,rgb}=db().scene,ink=cssRGB(rgb);
  if(!p.length){
    ctx.font='600 20px Arial';ctx.textAlign='center';ctx.fillStyle='#407165';
    ctx.fillText(sketch?'Tap the first corner':'Choose a lesson or sketch a shape',320,184);return;
  }
  ctx.lineJoin='round';ctx.beginPath();p.forEach(v=>ctx.lineTo(...v));
  if(p.length>=3)ctx.closePath();
  ctx.fillStyle=ink;ctx.globalAlpha=.24;ctx.fill();ctx.globalAlpha=1;
  ctx.strokeStyle=ink;ctx.lineWidth=3;ctx.stroke();
  function line(u,v){ctx.beginPath();ctx.moveTo(...u);ctx.lineTo(...v);ctx.stroke()}
  if(reading&&reading.n===p.length){
    const centroid=[0,1].map(j=>p.reduce((a,q)=>a+q[j],0)/p.length);
    for(let i=0;i<p.length;i++){
      const a=p[i],b=p[(i+1)%p.length],c=p[(i+p.length-1)%p.length];
      const mid=a.map((x,j)=>(x+b[j])/2),d=len(mid,centroid)||1;
      const x=Math.min(597,Math.max(43,mid[0]+(mid[0]-centroid[0])*30/d));
      const y=Math.min(344,Math.max(18,mid[1]+(mid[1]-centroid[1])*27/d));
      const n=reading.points.reduce((k,q,j)=>len(q,a)<len(reading.points[k],a)?j:k,0);
      const m=reading.points.reduce((k,q,j)=>len(q,b)<len(reading.points[k],b)?j:k,0);
      ctx.font='600 15px Arial';ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.fillStyle='#ffffffed';ctx.beginPath();ctx.roundRect(x-35,y-13,70,26,8);ctx.fill();
      ctx.fillStyle='#285448';ctx.fillText(Math.round(len(reading.points[n],reading.points[m]))+' px',x,y);
      if(Math.abs(reading.angles[n]-90)<3){
        const u=a.map((v,j)=>v+(b[j]-v)*15/len(a,b)),v=a.map((v,j)=>v+(c[j]-v)*15/len(a,c));
        const z=u.map((x,j)=>x+v[j]-a[j]);ctx.lineWidth=1.6;line(u,z);line(z,v);
      }
    }
    ctx.font='600 18px Arial';ctx.fillStyle='#183e3b';
    if(reading.area>10000)ctx.fillText(reading.right?'90°':reading.n+' sides',...centroid);
  }
  if(p.length>8)return;
  for(const [x,y] of p){ctx.beginPath();ctx.arc(x,y,7,0,Math.PI*2);ctx.fillStyle='#fff';ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=3;ctx.stroke()}
}
function refreshGeo(raw=null){
  const node=selected(),shape=db().scene,rule=rulesFor(db(),node.id);
  let problem='';
  reading=null;
  try{
    if(shape.points.length<3&&!raw)throw Error('Add at least three corners. I will measure the filled region.');
    if(!raw&&hull(shape.points).length!==shape.points.length)throw Error('Keep the outline convex. An inward or flat corner cannot be measured.');
    reading=seePixels(raw||raster(shape.points,shape.rgb));
  }catch(e){problem=e.message}
  drawBoard();
  $('target').value=node.id;
  $('definition').textContent=node.text||'One filled, convex polygon with 3 to 8 sides.';
  const rows=reading?verify(rule,reading):[], ok=reading&&rows.every(t=>t.pass);
  $('match').textContent=reading?(ok?'Match':'Mismatch'):'Unclear';
  $('match').className=reading?(ok?'yes':'no'):'';
  $('proof').innerHTML=reading?rows.map(t=>'<div class="spread"><span class="row '+(t.pass?'yes':'no')+'">'+icon(t.pass?'tick':'close')+esc(t.label)+'</span><small>'+esc(t.value)+'</small></div>').join(''):'<p>'+esc(problem)+'</p>';
  const related=reading?classify(db(),reading).filter(n=>n!==node):[];
  $('related').replaceChildren();
  if(!related.length)$('related').innerHTML='<small>No other matches yet</small>';
  for(const n of related){
    const btn=document.createElement('button');btn.textContent=n.names[0];
    btn.onclick=()=>{db().current=n.id;refreshGeo();save()};$('related').append(btn);
  }
  const measurements=reading?[['Corners',reading.n],['Perimeter',Math.round(reading.perimeter)+' px'],['Area',Math.round(reading.area).toLocaleString('en-US')+' px²']]:[['Corners','—'],['Perimeter','—'],['Area','—']];
  $('metrics').innerHTML=measurements.map(([l,v])=>'<div><small>'+l+'</small><b>'+v+'</b></div>').join('');
  $('remember').disabled=!ok;$('imageRule').disabled=!reading;
  $('gallery').textContent='Examples ('+db().memories.length+')';
  $('newSketch').innerHTML=sketch?'Finish sketch':icon('pen')+'Sketch';
  $('undo').hidden=!sketch;$('rotate').hidden=sketch;
  $('rotate').disabled=!reading;
  $('surfaceNote').textContent=sketch?'Click corners in order · up to 8 points':heldImage?'Outline measured from imported pixels':reading?.round?'Round shape · radius ≈ '+Math.round(reading.r)+' px':reading?'Drag any corner · measurements in pixels':'';
  refreshInk();
}
function drawConcept(n,rgb=db().scene.rgb){
  db().current=n.id;angle=0;sketch=false;heldImage=false;
  db().scene={points:synthesize(rulesFor(db(),n.id)),rgb:rgb.slice()};
  refreshSelectors();refreshGeo();save()
}
$('target').onchange=()=>{db().current=+$('target').value;refreshGeo();save();resultText('I kept the drawing and checked it against '+selected().names[0]+'.')};
$('fromRule').onclick=()=>{drawConcept(selected());resultText('I generated one example using the stored constraints, then measured its pixels.')};
$('newSketch').onclick=()=>{
  if(!sketch)db().scene.points=[];
  heldImage=false;sketch=!sketch;refreshGeo();save()
};
$('undo').onclick=()=>{db().scene.points.pop();refreshGeo();save()};
$('rotate').onclick=()=>{
  const p=db().scene.points,c=[0,1].map(j=>p.reduce((v,x)=>v+x[j],0)/p.length),a=Math.PI/12;
  const q=p.map(([x,y])=>[Math.cos(a)*(x-c[0])-Math.sin(a)*(y-c[1]),Math.sin(a)*(x-c[0])+Math.cos(a)*(y-c[1])]);
  const f=Math.min(1,...q.flatMap(([x,y])=>[263/(Math.abs(x)||1),136/(Math.abs(y)||1)]));
  db().scene.points=q.map(([x,y])=>roundPoint([320+f*x,190+f*y]));
  heldImage=false;refreshGeo();save();
  resultText('I rotated the outline 15°. Large shapes are scaled to keep every corner visible.');
};
function pointAt(e){
  const r=$('geometry').getBoundingClientRect();
  return [Math.round(Math.max(16,Math.min(VW-16,(e.clientX-r.left)*VW/r.width))),Math.round(Math.max(16,Math.min(VH-25,(e.clientY-r.top)*VH/r.height)))];
}
$('geometry').onpointerdown=e=>{
  if(e.button!==0)return;
  const p=db().scene.points,q=pointAt(e);
  if(p.length>8)return;
  const hit=p.findIndex(x=>len(x,q)<21);
  if(hit>=0){drag=hit;$('geometry').setPointerCapture(e.pointerId)}
  else if(sketch&&p.length<8){p.push(q);refreshGeo();save()}
};
$('geometry').onpointermove=e=>{
  if(drag===null)return;
  heldImage=false;db().scene.points[drag]=pointAt(e);refreshGeo()
};
$('geometry').onlostpointercapture=$('geometry').onpointercancel=$('geometry').onpointerup=()=>{
  if(drag!==null){drag=null;refreshGeo();save();resultText('I remeasured the image. Select another concept to compare its rule.')}
};
$('upload').onclick=()=>{$('picture').click()};
$('picture').onchange=async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;
  try{
    if(!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>8000000)throw Error('Use a PNG, JPEG or WebP under 8 MB.');
    const image=await createImageBitmap(f);
    const c=document.createElement('canvas');c.width=VW;c.height=VH;
    const g=c.getContext('2d'),a=Math.min(505/image.width,290/image.height);
    g.drawImage(image,(VW-a*image.width)/2,(VH-a*image.height)/2,image.width*a,image.height*a);
    image.close();
    const raw=g.getImageData(0,0,VW,VH),m=seePixels(raw);
    db().scene={points:m.points,rgb:m.rgb};heldImage=true;sketch=false;
    refreshGeo(raw);save();resultText('I reconstructed the outline from your image. The original file is not stored.');
  }catch(err){resultText('Image rejected. '+err.message+' Try a dark filled polygon on white.')}
};
function linkObservation(n){
  if(!reading||!verify(rulesFor(db(),n.id),reading).every(t=>t.pass))throw Error('This image does not meet the definition.');
  if(db().memories.length>=48)throw Error('The example gallery is full. Remove an example first.');
  db().memories.push({concept:n.id,points:reading.points.map(roundPoint),rgb:reading.rgb.map(x=>+x.toFixed(4))});
}
$('remember').onclick=()=>{
  try{linkObservation(selected());refreshGeo();save();resultText('Saved the measured contour and its link to “'+selected().names[0]+'”.')}
  catch(e){resultText(e.message)}
};
function gallery(){
  modal('Visual examples','<p>These are measured outlines linked to the concepts you chose. Recalling one measures it again.</p><div id="thumbs"></div>');
  if(!db().memories.length)$('thumbs').innerHTML='<div class="note">Select a matching concept and press Save example to keep its outline.</div>';
  db().memories.forEach((x,i)=>{
    const row=document.createElement('div');row.className='spread memory';
    row.innerHTML='<canvas class="thumb" width="160" height="95"></canvas><b>'+esc(db().nodes[x.concept].names[0])+'</b><button>Recall</button><button class="bare danger" title="Delete example" aria-label="Delete example">'+icon('close')+'</button>';
    const g=row.firstChild.getContext('2d');g.scale(.25,.25);g.fillStyle=cssRGB(x.rgb);g.beginPath();x.points.forEach(p=>g.lineTo(...p));g.fill();
    const [recallBtn,remove]=row.querySelectorAll('button');
    recallBtn.onclick=()=>{
      db().current=x.concept;db().scene={points:x.points.map(roundPoint),rgb:x.rgb.slice()};sketch=heldImage=false;
      $('dialog').close();refreshGeo();save();resultText('I recalled a saved outline and checked it against the concept again.');
    };
    remove.onclick=()=>{db().memories.splice(i,1);save();refreshGeo();gallery()};
    $('thumbs').append(row)
  });
}
$('gallery').onclick=gallery;
function understand(text){
  const q=normalize(text).replace(/[?.!]+$/,'').replace(/\s+/g,' ');
  let m;
  if((m=q.match(/^area of (.+?) with side (\d+(?:\.\d+)?)$/))){
    const node=requireNode(db(),m[1]),r=rulesFor(db(),node.id),side=+m[2];
    if(!r.equal||!r.equi||!r.n)throw Error('I need a regular polygon with a known side count for that formula.');
    if(!(side>0&&side<=1e6))throw Error('Choose a positive side length up to one million.');
    const value=r.n*side*side/(4*Math.tan(Math.PI/r.n));
    return 'With '+r.n+' equal sides of length '+side+' and equal angles, the area is '+Number(value.toPrecision(10))+' square units.';
  }
  if((m=q.match(/^is every (.+?) (?:a |an )?(.+)$/))){
    // Find the longest known subject. This also accepts multi-word names.
    const subject=db().nodes.flatMap(n=>n.names).sort((a,b)=>b.length-a.length).find(x=>q.startsWith('is every '+x+' '));
    if(!subject)throw Error('Define the first concept before asking about it.');
    return askRelation(db(),requireNode(db(),subject),requireNode(db(),q.slice(10+subject.length)));
  }
  if((m=q.match(/^(?:draw|намалюй|show) (.+)$/))){
    let phrase=cleanName(m[1]),n=named(db(),phrase),paint=db().scene.rgb;
    if(!n&&phrase.includes(' ')){
      const [color,...rest]=phrase.split(' ');
      n=named(db(),rest.join(' '));
      if(n)paint=paintByName(s.brain,color);
    }
    if(!n)throw Error('I need a definition for “'+phrase+'” first.');
    drawConcept(n,paint);return 'Drawn from “'+n.names[0]+'”. I checked the rendering against the definition.';
  }
  if((m=q.match(/^what is (?!this$)(.+)$/))){
    const n=requireNode(db(),m[1]);return n.text||'A polygon here is a closed convex figure with 3–8 straight sides.';
  }
  if(['what is this','what do you see','що це'].includes(q)){
    if(!reading)return 'I need a measurable outline.';
    const labels=classify(db(),reading).map(n=>n.names[0]);
    const color=readPaint(s.brain,reading.rgb);
    return 'Matches: '+labels.join(', ')+'. '+(color.length?'Playground color: '+color.join(' / ')+'.':'I have no matching color word.');
  }
  if((m=q.match(/^(?:is this|why is this|why isn't this|why is this not) (.+)$/))){
    if(!reading)throw Error('Draw or import a polygon first.');
    const n=requireNode(db(),m[1].replace(/^not /,''));
    db().current=n.id;refreshGeo();save();
    const failed=verify(rulesFor(db(),n.id),reading).filter(t=>!t.pass);
    return failed.length?'It fails '+failed.map(t=>t.label+' ('+t.value+')').join(', ')+'.':'It fits all measured conditions for '+n.names[0]+'.';
  }
  if(q==='area'||q==='what is the area'||q==='perimeter'||q==='what is the perimeter'){
    if(!reading)throw Error('Draw a measurable shape first.');
    return 'From the measured corners, area ≈ '+Math.round(reading.area)+' px² and perimeter ≈ '+Math.round(reading.perimeter)+' px.';
  }
  const n=define(db(),text);drawConcept(n);
  return 'Learned “'+n.names[0]+'” by definition. I drew a first example without a reference picture.';
}
$('instruction').onsubmit=e=>{
  e.preventDefault();
  try{resultText(understand($('sentence').value));$('sentence').value=''}catch(e){resultText(e.message)}
};
$('nameAs').onclick=()=>{
  const n=selected();
  modal('Add another name','<p>Both names will point to the same concept and examples.</p><form id="aliasForm"><label>New name for '+esc(n.names[0])+'<input id="alias" required maxlength="60" placeholder="e.g. Quadrat"></label><div class="actions"><button class="primary">Link name</button></div><p id="aliasError" class="error"></p></form>');
  $('aliasForm').onsubmit=e=>{
    e.preventDefault();const alias=cleanName($('alias').value);
    if(!validName(alias)||named(db(),alias)||n.names.length>=12){$('aliasError').textContent='Use a new, short name. Each concept supports up to 12 names.';return}
    n.names.push(alias);$('dialog').close();refreshSelectors();save();resultText('“'+alias+'” and “'+n.names[0]+'” now share a definition.');
  }
};
$('imageRule').onclick=()=>{
  if(!reading)return;
  const suggestion=suggestRule(reading,'new shape');
  modal('Teach from an image','<p>One picture can fit many rules. Edit my proposed definition so it keeps only the conditions that matter.</p><form id="proposal"><label>Proposed definition<textarea required id="proposed" maxlength="240" rows="4"></textarea></label><p>Replace “new shape” with the name you want.</p><button class="primary">Learn and link image</button><p id="propError" class="error"></p></form>');
  $('proposed').value=suggestion;$('proposed').focus();$('proposed').setSelectionRange(0,9);
  $('proposal').onsubmit=e=>{
    e.preventDefault();
    try{
      const draft=structuredClone(db()),n=define(draft,$('proposed').value,'','observation');
      if(!verify(rulesFor(draft,n.id),reading).every(t=>t.pass))throw Error('This proposed definition excludes your picture.');
      if(draft.memories.length>=48)throw Error('The gallery is full.');
      s.studio=draft;linkObservation(n);refreshSelectors();refreshGeo();save();$('dialog').close();
      resultText('I stored the definition and one measured example together.');
    }catch(err){$('propError').textContent=err.message}
  };
};
$('examples').onclick=()=>{
  const prompts=['A quadrilateral is a polygon with four sides.','A square is a quadrilateral with four equal sides and four right angles.','A diamond is a rhombus.','A septagon is a polygon with seven sides.','Draw a red square','Намалюй синій квадрат','What is this?','Is every square a rectangle?','Is every rectangle a square?','Why is this a square?','What is the area?','Area of a square with side 7'];
  modal('Try a sentence','<p>Choose a sentence, then edit it or press Send. Run Lessons to add missing prerequisites.</p>'+prompts.map(t=>'<button class="choice">'+esc(t)+'</button>').join(''));
  document.querySelectorAll('.choice').forEach(b=>b.onclick=()=>{$('sentence').value=b.textContent;$('dialog').close();$('sentence').focus()})
};
$('lessons').onclick=()=>{
  modal('Geometry lessons','<p>These definitions are taught without pictures. Each English and Ukrainian name points to one concept.</p><button id="complete" class="primary">Teach remaining lessons</button><p id="lessonError" class="error"></p>'+course.map(([t],i)=>'<div class="lesson spread"><p>'+esc(t)+'</p><button data-learn="'+i+'">'+(db().completed.includes(i)?'Draw':'Teach')+'</button></div>').join(''));
  function teachMany(ids){
    const draft=structuredClone(db());
    try{
      for(const i of ids)runLesson(draft,i);
      s.studio=draft;$('dialog').close();drawConcept(selected());
      resultText('Stored '+db().completed.length+' course definitions. The drawing was made after learning.');
    }catch(e){$('lessonError').textContent=e.message}
  }
  $('complete').onclick=()=>teachMany(course.map((_,i)=>i).filter(i=>!db().completed.includes(i)));
  $('complete').disabled=db().completed.length===course.length;
  document.querySelectorAll('[data-learn]').forEach(b=>b.onclick=()=>teachMany([+b.dataset.learn]))
};
$('conceptHelp').onclick=()=>modal('Two connected layers',`
<h3>From rules to pixels</h3><p>Use English definitions in the form “A name is a parent with properties”. Use 3–8 sides, equal sides, equal angles or right angles. Parent rules are inherited. You can also add an alias.</p>
<h3>From pixels to rules</h3><p>Sketch corners in order, drag handles or load one dark filled convex polygon or disk on a white or transparent background. Pip measures the rasterized outline. The editor shows the reconstructed contour of uploads. No source file is saved.</p>
<h3>Measurement limits</h3><p>Sides match within 5% of the longest. Right angles allow 3° error. Equal angles allow 6° spread. Small, curved, concave or noisy regions may be rejected or misread.</p>
<h3>Shared memory</h3><p>Ask “Draw a blue square” to use a color learned in Playground. Select a target to test the current drawing. Draw rule generates an example. Save example stores the measured points and the concept ID.</p>`);
function geometryExam(store){
  const out=[];
  // Independent stimuli: analytic corners, not the lesson renderer.
  for(const [a,b,degrees] of [[96,96,90],[122,75,90],[91,91,57],[106,73,69]]){
    for(const tilt of [0,11,25,37,45,77]){
      const u=tilt*Math.PI/180,v=u+degrees*Math.PI/180;
      const points=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([j,k])=>[320+j*a*Math.cos(u)+k*b*Math.cos(v),190+j*a*Math.sin(u)+k*b*Math.sin(v)]);
      const expected=['quadrilateral',...(a===b?['rhombus']:[]),...(degrees===90?['rectangle']:[]),...(a===b&&degrees===90?['square']:[])];
      let actual=[];
      try{actual=classify(store,seePixels(raster(points,steel))).map(n=>n.names[0])}catch{}
      const ok=['square','rectangle','quadrilateral','rhombus'].every(t=>expected.includes(t)===actual.includes(t));
      out.push({ok,tilt,expected,actual});
    }
  }
  return out;
}
$('examine').onclick=()=>{
  const out=geometryExam(db());
  modal('Visual recognition test','<p>Each scene must match every applicable definition and reject the rest. Six rotations per type. Run Lessons first to teach missing terms.</p><h2>'+out.filter(t=>t.ok).length+' / 24 scenes passed</h2>'+['Square','Non-square rectangle','Slanted rhombus','Other parallelogram'].map((t,i)=>'<div class="spread memory"><b>'+t+'</b><span>'+out.slice(i*6,i*6+6).filter(x=>x.ok).length+' / 6</span></div>').join('')+'<p>These cases test four named concepts on clean synthetic pixels. They do not update memory.</p>');
};

