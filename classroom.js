$('countPicture5').onclick=countPanel;
let teaching5=null;
const school5=()=>s.school;
function leaveSchool(){
 clearTimeout(teaching5);teaching5=null;
 $('school').hidden=true;$('schoolTab').setAttribute('aria-pressed','false');
}
function openSchool(){
 leaveMind7();
 leaveDiscovery();
 interrupt();
 for(const id of ['studio','language','playground'])$(id).hidden=true;
 for(const id of ['conceptTab','languageTab','toyTab'])$(id).setAttribute('aria-pressed','false');
 $('schoolTab').setAttribute('aria-pressed','true');$('school').hidden=false;
 view5();ask5(school5().last,false)
}
$('schoolTab').onclick=openSchool;
function view5(msg=''){
 const d=school5(),n=d.done,finished=n===56;
 $('overview5').textContent=finished?'Explore numbers, language, reasoning and the world around us.':'Learn in order, from the first counting lesson to multi-step problems.';
 $('grade5').textContent=n+' / 56 lessons';$('progress5').value=n;
 $('units5').innerHTML=stages5.map((name,i)=>{
  const m=Math.min(14,Math.max(0,n-i*14));
  return '<button class="path5" data-stage="'+i+'"><em class="'+(m===14?'done5':'')+'">'+['Aa','1','2','3'][i]+'</em><span><strong>'+name+'</strong><small>'+m+' lessons · '+(m===14?d.reviews[i]+' checks passed':m||n===i*14?'In progress':'Up next')+'</small></span>'+icon(m===14?'tick':'arrow')+'</button>';
 }).join('');
 document.querySelectorAll('[data-stage]').forEach(b=>b.onclick=()=>stageList(+b.dataset.stage));
 $('run5').innerHTML=teaching5?icon('stop')+'Stop & save':finished?'Review lessons':icon('play')+(n?'Continue':'Start learning');
 $('step5').textContent=finished?'Practice':'One lesson';$('step5').disabled=!!teaching5;
 $('status5').textContent=msg||(finished?'All four stages passed. Each review includes earlier lessons.':'Next · '+syllabus[n].title);
 $('memory5').textContent=d.facts.length+d.custom.length+' facts · '+Object.keys(d.rules).length+' fitted rules · '+Object.keys(d.seq).length+' ordered lists';
 $('samples5').replaceChildren();
 const prompts=finished?['3/4 of 20','Why does a penguin have feathers?','Plural of child','7 times 8']:syllabus.slice(Math.max(n-3,0),n).map(u=>u.checks[0][0]);
 for(const text of prompts){
  const b=document.createElement('button');b.textContent=text;b.onclick=()=>ask5(text);$('samples5').append(b)
 }
}
function stageList(i){
 modal(stages5[i],'<p>Each lesson has two checks. A checkpoint review covers all previous lessons as well.</p>'+syllabus.slice(i*14,i*14+14).map((u,j)=>{
   const k=i*14+j;return '<div class="spread row5"><div><small>'+u.domain+'</small><h3>'+u.title+'</h3></div><button data-unit="'+k+'" '+(school5().done>k?'':'disabled')+'>'+(school5().done>k?'Explore':'Pending')+'</button></div>'
 }).join(''));
 document.querySelectorAll('[data-unit]').forEach(b=>b.onclick=()=>unitCard(+b.dataset.unit))
}
function unitCard(i){
 const u=syllabus[i],t=u.data;
 const examples=[...(t.dots?['Four pictures show zero, one, two and four separate dots.']:[]),...Object.entries(t.seq||{}).map(([k,v])=>v),...(t.facts||[]).map(([a,k,b])=>a.replaceAll(',',', ')+' → '+k+' → '+b),...(t.fit||[]).flatMap(([key,rows])=>rows.map(r=>key+' ('+r.slice(0,-1).join(', ')+') → '+r.at(-1)))];
 modal(u.title,'<p>'+u.domain+' · '+stages5[Math.floor(i/14)]+'</p><h3>Try a lesson check</h3>'+u.checks.map(([q],j)=>'<button class="choice" data-example="'+j+'">'+esc(q)+'</button>').join('')+'<h3>Teaching examples</h3>'+examples.map(t=>'<p>'+esc(t)+'</p>').join('')+'<button id="back5">Back to lessons</button>');
 document.querySelectorAll('[data-example]').forEach(b=>b.onclick=()=>{$('dialog').close();ask5(u.checks[+b.dataset.example][0])});
 $('back5').onclick=()=>stageList(Math.floor(i/14))
}
function diagram5(pic){
 const box=$('diagram5');box.replaceChildren();box.hidden=!pic;if(!pic)return;
 if(pic.type==='chain'){box.innerHTML=pic.items.map(x=>'<span>'+esc(x)+'</span>').join('<b>→</b>');return}
 const {n,k,a,b}=pic,c=document.createElement('canvas');c.width=1120;c.height=268;
 const g=c.getContext('2d');g.scale(2,2);
 const rect=(x,y,w,h,color,r=5)=>{g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=color;g.fill()};
 if(pic.type==='fraction'&&b<=18&&a<=b){
  const w=510/b;for(let i=0;i<b;i++)rect(25+i*w,26,w-4,82,i<a?'#3986d7':'#d5e5ef');
 }else if(pic.type==='tiles'&&n*k<=220){
  const w=Math.min(492/n,128/k);
  for(let i=0;i<n;i++)for(let j=0;j<k;j++)rect(280+(i-n/2)*w,67+(j-k/2)*w,w-1,w-1,'#4993d4',2);
 }else if(['array','sum'].includes(pic.type)&&n*k<=80&&n<=25&&k<=40){
  const isSum=pic.type==='sum',groups=isSum?[n,k]:Array(n).fill(k);
  if(pic.extra&&pic.extra<=20)groups.push(pic.extra);
  const cols=Math.min(groups.length,6),rows=Math.ceil(groups.length/cols),w=550/cols,h=132/rows;
  let drawn=0;
  groups.forEach((count,i)=>{
   const x=5+(i%cols)*w,y=1+Math.floor(i/cols)*h;
   rect(x+3,y+3,w-6,h-6,'#e5f0f5',Math.min(14,w/5));
   const nx=Math.max(1,Math.ceil(Math.sqrt(count*w/h))),ny=Math.ceil(count/nx);
   const size=Math.max(1,Math.min((w-15)/nx,(h-15)/ny,44));
   for(let j=0;j<count;j++){
    const row=Math.floor(j/nx),inRow=Math.min(nx,count-row*nx);
    const cx=x+w/2+(j%nx-(inRow-1)/2)*size,cy=y+h/2+(row-(ny-1)/2)*size,r=size*.37;
    const gone=++drawn>n*k-(pic.removed||0)&&pic.removed;
    const color=gone?'#dc9a82':isSum&&i===1||pic.extra&&i===groups.length-1?'#dd932b':'#387ed0';
    if(pic.shape==='square')rect(cx-r,cy-r,2*r,2*r,color,2);
    else{
     g.beginPath();if(pic.shape==='triangle'){g.moveTo(cx,cy-r);g.lineTo(cx-r,cy+r);g.lineTo(cx+r,cy+r);g.closePath()}else g.arc(cx,cy,r,0,Math.PI*2);
     g.fillStyle=color;g.fill()
    }
    if(gone){g.strokeStyle='#9a4529';g.lineWidth=2.5;g.beginPath();g.moveTo(cx-r,cy+r);g.lineTo(cx+r,cy-r);g.stroke()}
   }
  })
 }else{box.hidden=true;return}
 box.append(c)
}
function ask5(q,record=true){
 const d=school5();let r=null;
 try{if(q)r=schoolAnswer(d,q,db())}catch{}
 $('asked5').textContent=q||'Ready for the first lesson?';
 $('result5').textContent=r?r.value:q?'I need another example.':'Start with counting';
 $('why5').textContent=r?r.why:q?'Try a question from a completed lesson.':'Choose One lesson or Start learning.';
 diagram5(r?.pic);
 if(record&&q){
   d.last=q;save();
   window.dispatchEvent(new CustomEvent('pip:output',{detail:{text:q,role:'Question',ok:!!r,reply:$('result5').textContent,out:[['say',$('result5').textContent]]}}));
 }
}
$('ask5').onsubmit=e=>{e.preventDefault();const box=$('query5');ask5(box.value.trim());box.value=''};
function stepSchool(){
 try{
   const d=teachNext5(school5());s.school=d;
   const end=d.done===56;
   if(end||d.done%14===0){clearTimeout(teaching5);teaching5=null}
   view5(d.done%14===0?stages5[d.done/14-1]+' complete. Passed '+d.reviews.at(-1)+' cumulative checks.':'Learned · '+syllabus[d.done-1].title);
   ask5(d.last,false);save();
   if(teaching5)teaching5=setTimeout(stepSchool,700)
 }catch(e){clearTimeout(teaching5);teaching5=null;view5(e.message)}
}
$('step5').onclick=()=>{
 if(school5().done<56)stepSchool();else ask5(syllabus[Math.floor(Math.random()*56)].checks[1][0])
};
$('run5').onclick=()=>{
 if(teaching5){clearTimeout(teaching5);teaching5=null;save();view5('Paused after lesson '+school5().done+'.');return}
 if(school5().done===56){$('prompts5').click();return}
 teaching5=setTimeout(stepSchool,100);view5()
};
$('prompts5').onclick=()=>{modal('Browse lessons',stages5.map((name,i)=>'<button class="choice" data-select5="'+i+'">'+name+' · '+Math.min(14,Math.max(0,school5().done-i*14))+' / 14</button>').join('')+'<p>Choose a stage and explore a completed lesson for supported questions and teaching examples.</p>');
 document.querySelectorAll('[data-select5]').forEach(b=>b.onclick=()=>stageList(+b.dataset.select5))
};
$('review5').onclick=()=>{
 const d=school5(),t=assess5(d);
 modal('Cumulative review','<h2>'+t.passed+' / '+(2*d.done)+' passed</h2><p>Two questions per completed lesson. Training also uses these checks to unlock the next lesson.</p>'+
 (d.done?stages5.map((a,i)=>'<div class="spread row5"><b>'+a+'</b><span>'+(d.reviews[i]?d.reviews[i]+' cumulative checks':'Pending')+'</span></div>').join(''):'<p>Teach the first lesson to start a review.</p>')+t.errors.map(e=>'<p>'+esc(e.q)+'</p>').join(''));
};
$('custom5').onclick=()=>{
 const d=school5();
 modal('Teach a category','<p>Use a new name. Pip can inherit properties from categories it already knows.</p><form id="teachFact5"><label>New fact<input id="fact5" maxlength="110" required value="A puffin is a bird."></label><button class="primary" style="margin-top:12px">Remember</button><p class="error" id="factError5"></p></form><h3>My additions</h3>'+d.custom.map(([a,,b],i)=>'<div class="spread row5"><span>'+esc(a)+' → '+esc(b)+'</span><button data-drop5="'+i+'">Forget</button></div>').join(''));
 $('teachFact5').onsubmit=e=>{
  e.preventDefault();
  try{
   const m=norm5($('fact5').value).match(/^(?:a |an )?([a-z][a-z -]{0,39}) is (?:a |an )([a-z][a-z -]{0,39})$/);
   insist(m,'Try “A puffin is a bird.”');const a=m[1].trim(),b=m[2].trim();
   const all=d.facts.concat(d.custom);insist(d.custom.length<100&&a!==b&&!all.some(t=>t[0]===a||t[2]===a),'Use a new name.');
   insist(all.some(t=>t[1]==='is'&&(t[0]===b||t[2]===b)),'Teach the parent category first.');
   d.custom.push([a,'is',b]);$('dialog').close();view5();ask5('What is '+a+'?')
  }catch(err){$('factError5').textContent=err.message}
 };
 document.querySelectorAll('[data-drop5]').forEach(b=>b.onclick=()=>{d.custom.splice(+b.dataset.drop5,1);view5();save();$('custom5').click()});
};
$('guide5').onclick=()=>modal('Inside the classroom','<h3>One step at a time</h3><p>Each stage has 14 lessons. Pip reruns all earlier checks before keeping a new lesson. Automatic teaching pauses after each stage. Use Memory to export the state.</p><h3>Examples and relationships</h3><p>Pip selects a rule that matches worked examples from a limited set of operations. It stores facts and ordered lists and can trace relationships. Notebook diagrams illustrate its answers.</p><h3>What to try</h3><p>Open a lesson to see its examples. Change the numbers or the object. Teach a new bird and ask whether it has feathers.</p><h3>Scope</h3><p>The course samples early primary topics in English. It uses guided question formats. Knowledge can be incomplete and language patterns can misread unfamiliar questions.</p>');

