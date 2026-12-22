// Device driver. It has no access to semantic memory, shape IDs or pixels
// from the target. Each run starts on a new transparent sheet.
function operatePen(ops,ink){
 const canvas=document.createElement('canvas');canvas.width=VW;canvas.height=VH;
 const g=canvas.getContext('2d',{willReadFrequently:true});
 g.strokeStyle=cssRGB(ink);g.lineWidth=3;g.lineCap='round';
 let point=[0,0],down=false,path=[];
 for(const [op,...args] of ops){
   if(op==='move'&&onPage(args)){
     if(down){
       if(!path.length)path.push(point);
       g.beginPath();g.moveTo(...point);g.lineTo(...args);g.stroke();path.push(args);
     }
     point=args;
   }else if(op==='down'&&!args.length)down=true;
   else if(op==='up'&&!args.length)down=false;
   else throw Error('Unknown pen operation or invalid coordinates.');
 }
 insist(!down,'The pen should finish lifted.');
 return {canvas,path};
}
// The eye sees the marks, never the goal or moves. Flood the exterior and
// measure only the enclosed interior. A gap makes verification fail.
function readSheet(canvas){
 const g=canvas.getContext('2d'),im=g.getImageData(0,0,VW,VH),p=im.data,N=VW*VH;
 const seen=new Uint8Array(N),q=new Int32Array(N);
 let start=0,end=0;
 function visit(i){if(!seen[i]&&p[4*i+3]<100){seen[i]=1;q[end++]=i}}
 visit(0);
 while(start<end){
  const i=q[start++];if(i%VW)visit(i-1);if((i+1)%VW)visit(i+1);
  if(i>=VW)visit(i-VW);if(i+VW<N)visit(i+VW);
 }
 const ink=[0,0,0];let count=0;
 for(let i=0;i<N;i++)if(p[4*i+3]>=128){for(let k=0;k<3;k++)ink[k]+=p[4*i+k];count++}
 for(let i=0;i<N;i++){
   const j=i*4;
   if(seen[i]||p[j+3]>=100)p[j+3]=0;
   else {p[j+3]=255;for(let k=0;k<3;k++)p[j+k]=ink[k]/count}
 }
 return seePixels(im);
}
const lang=()=>s.language;
function learnCourse(step='all'){
 const l=structuredClone(lang()),d=structuredClone(db());
 if(step==='all'||step==='language')for(const pair of speechPairs)learnFrame(l,...pair);
 if(step==='all'||step==='pen')l.hand=learnHand(handDemos);
 if(step==='all'||step==='files')l.fileTool=learnFiles(fileDemos);
 if(step==='all'||step==='shapes'){
  const old=d.current;
  for(let i=0;i<course.length;i++)runLesson(d,i);
  if(!named(d,'circle'))define(d,'A circle is a round shape with constant radius.','коло','lesson');
  d.current=old;
 }
 s.language=l;s.studio=d;refreshSelectors();refreshGeo();save();
}
function groundObject(arg){
 const words=cleanName(arg).split(' ');
 let n=named(db(),words.join(' ')),rgb=null;
 if(!n&&words.length>1){
  n=named(db(),words.slice(1).join(' '));
  if(n)rgb=paintByName(s.brain,words[0]);
 }
 insist(n,'I don’t know “'+arg+'”. Define it first, or use Concepts → Teach from image.');
 return {n,rgb};
}
function senseCurrent(){
 const {points,rgb}=db().scene;
 insist(points.length>=3,'I need a closed shape on the board first.');
 return seePixels(raster(points,rgb));
}
const indefinite=x=>(/^[aeiou]/i.test(x)?'an ':'a ')+x;
function runTurn(text){
 const repeated=normalize(text).match(/^(?:what is |how many in )?(\d+)\s*(?:times|×|\*|groups of|sets of)\s*(\d+)[?.!]?$/);
 if(repeated)return askDiscovered6(text,+repeated[1],+repeated[2]);
 text=text.trim();const l=lang();
 const turn={text,role:'Clarification',label:'No action',reply:'',out:[],ok:false};
 let effect=null;
 function send(op,...args){turn.out.push([op,...args])}
 try{
   let schoolReply=null;
   if(s.school.done)try{schoolReply=schoolAnswer(s.school,text,db())}catch{}
   const {role,label,arg}=schoolReply?{role:'school',label:'school question',arg:text}:parseTurn(l,text);
   turn.label=label;turn.role=functionsOfSpeech[role]?.[0]||(role==='define'?'Definition':'Question');
   if(role==='school'){turn.reply=schoolReply.value+(schoolReply.why?' · '+schoolReply.why:'')}
   else if(role==='draw'||role==='trace'){
     let rgb=anchorRgb(),path,n=null,goal,goalName,closed=true;
     if(role==='trace'){
       const m=senseCurrent();path=m.points;rgb=db().scene.rgb;goalName='the outline';goal=m;
     }else if(cleanName(arg)==='line'){
       path=[[136,235],[504,145]];closed=false;goalName='a line';
     }else{
       const target=groundObject(arg);n=target.n;rgb=target.rgb||rgb;goalName=indefinite(n.names[0]);
       const rule=rulesFor(db(),n.id);
       // Imagine the target, then obtain a route from the visual representation.
       // For visually learned concepts prefer an actual exemplar. A broad
       // rule such as “five sides” would discard the distinctive proportions.
       const saved=db().memories.find(v=>v.concept===n.id);
       if(saved){
         try{
           const measured=seePixels(raster(saved.points,rgb));
           if(verify(rule,measured).every(t=>t.pass))goal=measured;
         }catch{}
       }
       if(!goal)goal=seePixels(raster(synthesize(rule),rgb));
       path=goal.points;
     }
     const route=closed?[...path,path[0]]:path;
     const ops=planPath(l.hand,route);
     send('sheet',rgb.map(x=>Math.round(x*255)));
     turn.out.push(...ops);
     effect=operatePen(ops,rgb);
     if(closed){
       const result=readSheet(effect.canvas);
       const ok=n?verify(rulesFor(db(),n.id),result).every(t=>t.pass):
        goal.n===result.n&&!!goal.round===!!result.round&&Math.abs(result.area/goal.area-1)<.12;
       insist(ok,'The marks missed the target. I kept the previous board.');
       const found=classify(db(),result).map(x=>x.names[0]);
       const also=found.filter(x=>x!==n?.names[0]&&x!=='polygon');
       turn.reply='I drew '+goalName+'. '+(result.round?'The radius is consistent.':result.n+' corners detected.')+
        (also.length?' Also matches '+also.slice(0,4).join(', ')+'.':'');
     }else{
       insist(sameData(effect.path,path),'I could not verify the line.');
       turn.reply='I moved the pen between two points and lifted it.';
     }
     if(n)db().current=n.id;
     db().scene={points:closed?effect.path.slice(0,-1):effect.path,rgb};
     heldImage=sketch=false;refreshSelectors();refreshGeo();
   }else if(role==='file'){
     const m=arg.match(/^(\S+)(?:\s+containing\s+(.+))?$/i);
     insist(m&&legalFile(m[1]),'Use a simple .txt name such as notes.txt. Folders are disabled.');
     const packet=makeFilePacket(l.fileTool,m[1],m[2]||'');
     const [op,name,body]=packet;
     insist(op==='create'&&legalFile(name)&&typeof body==='string','Invalid file message.');
     insist(!l.files.some(f=>normalize(f.name)===normalize(name)),'That file already exists. Choose another name.');
     insist(l.files.length<30,'The sandbox is full. Remove a file first.');
     send(...packet);l.files.push({name,body});turn.reply='I created '+name+' in Files. You can open or download it there.';
   }else if(role==='echo'){
     turn.reply=arg;
   }else if(role==='check'||role==='assert'){
     const {n,rgb}=groundObject(arg),m=senseCurrent();
     const failures=verify(rulesFor(db(),n.id),m).filter(t=>!t.pass).map(t=>t.label+' ('+t.value+')');
     if(rgb&&distance(m.rgb,rgb)>radius)failures.push('color');
     if(failures.length)turn.reply=(role==='check'?'No. ':'I saved no example. ')+'The image fails the check for '+failures.join(', ')+'.';
     else if(role==='check')turn.reply='Yes. The current image matches '+indefinite(arg)+'. I saved no example.';
     else{
       const example={concept:n.id,points:m.points.map(roundPoint),rgb:m.rgb.map(x=>+x.toFixed(4))};
       if(db().memories.some(x=>sameData(x,example)))turn.reply='I already remember this example of '+n.names[0]+'.';
       else{
         insist(db().memories.length<48,'The gallery is full. Remove an example first.');
         send('link',n.id);db().memories.push(example);refreshGeo();
         turn.reply='The measurements agree. I linked this example to '+n.names[0]+' in Concepts.';
       }
     }
   }else if(role==='describe'){
     if(db().scene.points.length===2)turn.reply='I see a single line.';
     else{
       const m=senseCurrent(),names=classify(db(),m).map(n=>n.names[0]),colors=readPaint(s.brain,m.rgb);
       turn.reply='I see '+indefinite((colors.length?colors[0]+' ':'')+(names[0]||'unfamiliar outline'))+'.'+(names.length>1?' It also fits '+names.slice(1,6).join(', ')+'.':'');
       if(s.hybrid.round){
         try{
           const b=s.hybrid,d=diagnose7(db(),b,board7());
           const proposal=b.labels[d.top],answer=b.labels[d.best]||'no match';
           send('guess',proposal);send('verify',answer);
           turn.reply+=' Neural guess — '+proposal+'. Rule check — '+answer+'.';
         }catch{turn.reply+=' The neural sensor needs a filled shape.'}
       }
     }
   }else if(role==='meaning'){
     const n=requireNode(db(),arg);turn.reply=n.text||'A polygon here has 3–8 straight sides.';
   }else if(role==='define'){
     const prev=db().current,n=define(db(),text);db().current=prev;refreshSelectors();refreshGeo();send('define',n.id);
     turn.reply='I learned “'+n.names[0]+'”. The board stayed as it was.';
   }else if(role==='reason')turn.reply=understand(text);
   turn.ok=true;
 }catch(err){turn.reply=err.message;effect=null}
 send('say',turn.reply);
 l.turn++;l.history.unshift(turn);l.history.length=Math.min(l.history.length,16);
 save();showLanguage(effect);window.dispatchEvent(new CustomEvent('pip:output',{detail:structuredClone(turn)}));return turn;
}
let movie4=0;
function openLanguage(){
 leaveMind7();
 leaveDiscovery();
 leaveSchool();
 interrupt();$('studio').hidden=$('playground').hidden=true;
 $('language').hidden=false;
 for(const id of ['languageTab','conceptTab','toyTab'])$(id).setAttribute('aria-pressed',String(id==='languageTab'));
 showLanguage()
}
$('languageTab').onclick=openLanguage;
$('inspect4').onclick=()=>openLab(true);
function showInk(animate){
 const {points:p,rgb}=db().scene,c=$('ink4'),g=c.getContext('2d');
 cancelAnimationFrame(movie4);g.clearRect(0,0,VW,VH);$('idle4').hidden=!!p.length;
 $('replay4').disabled=p.length<2||!lang().hand;
 if(p.length<2)return;
 const pts=p.length===2?p:[...p,p[0]];
 // Playback interpolates only the actual recorded marks. It never runs tools.
 const distances=pts.slice(1).map((v,i)=>len(v,pts[i])),total=distances.reduce((a,b)=>a+b,0);
 const start=performance.now();
 function frame(now){
   const f=animate?Math.min(1,(now-start)/1250):1;
   let remaining=total*f,tip=pts[0];
   g.clearRect(0,0,VW,VH);g.lineCap=g.lineJoin='round';g.lineWidth=3.5;g.strokeStyle=cssRGB(rgb);
   g.beginPath();g.moveTo(...tip);
   for(let i=0;i<distances.length;i++){
     const k=Math.min(1,remaining/(distances[i]||1));tip=pts[i].map((x,j)=>x+k*(pts[i+1][j]-x));
     g.lineTo(...tip);remaining-=distances[i];if(remaining<=0)break;
   }
   g.stroke();
   if(f<1){
    g.beginPath();g.arc(...tip,6,0,2*Math.PI);g.fillStyle='#103e37';g.fill();
    g.strokeStyle='white';g.lineWidth=2;g.stroke();movie4=requestAnimationFrame(frame)
   }
 }
 frame(start);
}
$('replay4').onclick=()=>showInk(true);
function showLanguage(effect=null){
 const l=lang(),t=l.history[0];
 $('files4').textContent='Files ('+l.files.length+')';
 $('trained4').textContent=l.patterns.length+' sentence patterns · Pen '+(l.hand?'ready':'untrained')+' · Files '+(l.fileTool?'ready':'untrained');
 $('feedback4').textContent=db().scene.points.length===2?'One open stroke':reading?(reading.round?'Round outline':reading.n+' corners')+' · '+db().memories.length+' saved examples':'Waiting for an outline';
 $('heard4').textContent=t?.text||'Waiting for a sentence';
 $('intent4').innerHTML=t?'<b>'+esc(t.role)+'</b>'+esc(t.label):'No messages yet';
 $('response4').innerHTML='<b>Pip</b>'+esc(t?.reply||(l.patterns.length?'Try a sentence or show me a new pattern.':'Open Lessons to teach me the sentence patterns and how to use the pen.'));
 $('packets4').innerHTML=(t?.out||[]).map(([op,...v],i)=>'<div><i>'+String(i+1).padStart(2,'0')+'</i><b>'+esc(op)+'</b><span>'+esc(op==='sheet'?'RGB '+v[0].join(' · '):v.join('  '))+'</span></div>').join('');
 $('packets4').scrollTop=0;$('json4').disabled=!t;
 $('history4').disabled=!t;
 showInk(effect&&!matchMedia('(prefers-reduced-motion: reduce)').matches);
}
$('speak4').onsubmit=e=>{e.preventDefault();const input=$('prompt4');if(input.value.trim()){runTurn(input.value);input.value=''}};
for(const phrase of ['It is a square.','Is it a square?','Draw a circle.','Draw a square.','What is this?','Create a file named notes.txt']){
 const b=document.createElement('button');b.textContent=phrase;b.onclick=()=>runTurn(phrase);$('ideas4').append(b)
}
function showTrace(t){
 modal('Output messages','<p>'+esc(t.text)+'</p><pre class="pre4">'+esc(t.out.map(x=>JSON.stringify(x)).join('\n'))+'</pre><p>Each row is one API message. The pen only moves, lowers and lifts. “sheet” selects fresh paper and ink.</p>');
}
$('json4').onclick=()=>showTrace(lang().history[0]);
$('history4').onclick=()=>{
 modal('Recent turns','<p>Up to 16 turns are stored. Inspecting a turn never repeats an action.</p>'+lang().history.map((t,i)=>'<div class="unit4"><div class="spread"><b>'+esc(t.text)+'</b><button data-turn="'+i+'">'+esc(t.role)+'</button></div><p>'+esc(t.reply)+'</p></div>').join(''));
 document.querySelectorAll('[data-turn]').forEach(b=>b.onclick=()=>showTrace(lang().history[+b.dataset.turn]));
};
$('files4').onclick=()=>{
 modal('Sandbox files','<p>Text files live inside this checkpoint. Download a copy to save it separately.</p>'+
 (lang().files.map((f,i)=>'<div class="unit4"><div class="spread"><b>'+esc(f.name)+'</b><div class="row"><button data-file="'+i+'">Download</button><button class="bare danger" data-remove="'+i+'">Remove</button></div></div><pre class="pre4">'+(esc(f.body)||'Empty file')+'</pre></div>').join('')||'<div class="note">Try “Create a file named hello.txt containing Hello Pip”</div>'));
 document.querySelectorAll('[data-file]').forEach(b=>b.onclick=()=>{
   const f=lang().files[+b.dataset.file],a=document.createElement('a');
   a.href=URL.createObjectURL(new Blob([f.body],{type:'text/plain'}));a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
 });
 document.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{if(confirm('Remove this sandbox file?')){lang().files.splice(+b.dataset.remove,1);save();showLanguage();$('files4').click()}});
};
$('help4').onclick=()=>modal('What can Pip do?',[
 ['Statements','“It is a square.” refers to the board. Pip checks the pixels before saving an example. A mismatch leaves the gallery unchanged.'],
 ['Questions','“Is it a square?” checks the board. “What is a square?” recalls a definition. “Is every square a rectangle?” checks the rules.'],
 ['Definitions','“A nelo is a rectangle with equal sides.” adds a concept without drawing. Try “Draw a red nelo.” next.'],
 ['Commands','“Draw a line.” moves the pen. “Copy this.” follows the current outline. “Say hello.” emits a message. “Create a file named hello.txt containing Hi Pip” creates a local text file.'],
 ['Training','Use Teach Pip to align sentences or edit API demonstrations. Lessons teaches the built-in examples. A fresh Pip needs the color course in Playground for color words.'],
 ['Limits','Pip uses learned sentence frames, programmed geometry and a small set of tools. Unknown phrasing may need teaching. Language uses the learned pen. The Concepts editor also has a separate geometry preview.']
].map(([h,p])=>'<h3>'+h+'</h3><p>'+p+'</p>').join(''));
function coursePanel(){
 const l=lang();
 modal('Lessons','<p>Teach each skill independently or run the whole course. The course keeps custom examples and files.</p><button class="primary" id="all4">Teach all lessons</button><p class="error" id="lessonErr4"></p>'+
 [['shapes','Visual concepts','10 polygons and a circular boundary'],['language','Sentence roles',speechPairs.length+' patterns learned from example phrases'],['pen','Using a pen','Two open paths of different lengths'],['files','File messages','Two examples of naming and writing a file']].map(([key,h,p])=>'<div class="unit4 spread"><div><b>'+h+'</b><p>'+p+'</p></div><button data-skill="'+key+'">Teach</button></div>').join('')+
 '<div class="action4"><button id="patterns4">Patterns ('+l.patterns.length+')</button><button id="forgetPen4" '+(l.hand?'':'disabled')+'>Forget pen skill</button></div>');
 function teach(k){try{learnCourse(k);showLanguage();$('dialog').close()}catch(e){$('lessonErr4').textContent=e.message}}
 $('all4').onclick=()=>teach('all');document.querySelectorAll('[data-skill]').forEach(b=>b.onclick=()=>teach(b.dataset.skill));
 $('forgetPen4').onclick=()=>{if(confirm('Remove just the movement rule? You can reteach it in Lessons.')){l.hand=null;save();showLanguage();$('dialog').close()}};
 $('patterns4').onclick=()=>{
  modal('Learned patterns',l.patterns.map((f,i)=>'<div class="unit4"><div class="spread"><b>'+esc(f.label)+'</b><button data-forget="'+i+'">Forget</button></div><p>'+esc(functionsOfSpeech[f.role][1])+'</p><small>'+esc([f.a,f.b].filter(Boolean).join(' / '))+'</small></div>').join('')||'<p>No examples yet.</p>');
  document.querySelectorAll('[data-forget]').forEach(b=>b.onclick=()=>{l.patterns.splice(+b.dataset.forget,1);save();showLanguage();coursePanel()});
 };
}
$('course4').onclick=coursePanel;
function teacherPanel(){
 modal('Teach Pip','<label>Lesson type<select id="kind4"><option value="words">Sentence pattern</option><option value="pen">Pen demonstration</option><option value="files">File demonstration</option></select></label><form id="train4"><div id="fields4"></div><p class="error" id="trainErr4"></p><div class="action4"><button class="primary">Learn from examples</button></div></form>');
 function fields(){
  const kind=$('kind4').value;$('trainErr4').textContent='';
  if(kind==='words'){
   $('fields4').innerHTML='<label>Intended effect<select id="role4">'+Object.entries(functionsOfSpeech).map(([k,[role,desc]])=>'<option value="'+k+'">'+role+' · '+desc+'</option>').join('')+'</select></label><p>Use the same wording and change only the object. Pip will infer which part can vary.</p><label>Example 1<input required id="first4" maxlength="160"></label><label id="secondLabel4">Example 2<input id="second4" maxlength="160"></label>';
   $('role4').value='draw';
   $('role4').onchange=()=>{
    const k=$('role4').value;
    const [,a,b]=k==='draw'?['draw','Sketch a triangle.','Sketch a rectangle.']:speechPairs.find(p=>p[0]===k);
    $('first4').value=a;$('second4').value=b||'';$('secondLabel4').hidden=!b;
   };$('role4').onchange()
  }else{
   const pen=kind==='pen',d=pen?handDemos:fileDemos;
   $('fields4').innerHTML=(pen?'<canvas id="previewPen" style="width:100%;background:#eff7f4;border-radius:12px;margin-top:14px" width="640" height="190"></canvas>':'')+'<p>'+(pen?'Each route is a list of dots. Demonstrate the matching API calls in order. The lesson checks actual pen marks and learns how movement repeats.':'Show how a name and body map to the two fields of a create message. Teaching leaves your files unchanged.')+'</p><label>Demonstration data<textarea id="sample4" rows="10" maxlength="4000"></textarea></label>';
   $('sample4').value='[\n'+d.map(x=>JSON.stringify(x)).join(',\n')+'\n]';
   if(pen){
     const preview=()=>{
       const ctx=$('previewPen').getContext('2d');ctx.clearRect(0,0,640,190);
       try{
         const demos=JSON.parse($('sample4').value);
         for(let i=0;i<2;i++){
           const {route,packets}=demos[i];
           const result=operatePen(packets,steel);
           ctx.drawImage(result.canvas,i*320,0,320,190);
           for(const [x,y] of route){ctx.beginPath();ctx.arc(i*320+x/2,y/2,4,0,2*Math.PI);ctx.fillStyle='#075c4d';ctx.fill()}
         }
       }catch{}
     };
     $('sample4').oninput=preview;preview();
   }
  }
 }
 $('kind4').onchange=fields;fields();
 $('train4').onsubmit=e=>{
  e.preventDefault();
  try{
   const k=$('kind4').value;let result;
   if(k==='words'){
    const f=learnFrame(lang(),$('role4').value,$('first4').value,$('second4').value);
    result='Learned “'+f.label+'”. Try it with another object.';
   }else{
    const demos=JSON.parse($('sample4').value);
    if(k==='pen')lang().hand=learnHand(demos);else lang().fileTool=learnFiles(demos);
    result=k==='pen'?'I learned when to lower the pen, repeat movement and lift.':'I learned which message creates the requested file.';
   }
   save();showLanguage();$('dialog').close();$('response4').textContent=result;
  }catch(err){$('trainErr4').textContent=err.message}
 }
}
$('teacher4').onclick=teacherPanel;

