const words7={circle:'Коло',triangle:'Трикутник',square:'Квадрат',rectangle:'Прямокутник',rhombus:'Ромб',pentagon:"П’ятикутник",hexagon:'Шестикутник',octagon:'Восьмикутник',heptagon:'Семикутник'};
const tag7=t=>words7[t]||t||'—',action7={hold:'Ваги збережено',keep:'Без зміни ширини',prune:'Вилучено нейрон',split:'Поділено нейрон',add:'Додано нейрон'};
const board7=()=>raster(db().scene.points,db().scene.rgb);
let timer7,playing7=false,token7=0,ask7=null,busy7=false,variant7=8;
function stop7(){
 clearTimeout(timer7);playing7=busy7=false;token7++;
 ask7?.abort();ask7=null;
}
function leaveMind7(){
 leaveBook8();
 stop7();$('mind7').hidden=true;$('mindTab').setAttribute('aria-pressed','false');
}
function openMind7(){
 leaveBook8();
 interrupt();leaveSchool();leaveDiscovery();
 $('studio').hidden=$('playground').hidden=$('language').hidden=true;
 for(const id of ['languageTab','toyTab','conceptTab'])$(id).setAttribute('aria-pressed','false');
 $('mind7').hidden=false;$('mindTab').setAttribute('aria-pressed','true');
 mode7(location.hash==='#explore'||(location.hash!=='#network'&&s.hybrid.round===generations7));
}
function mode7(explore){
 stop7();$('note7').textContent='';
 $('explore7').hidden=!explore;$('neural7').hidden=explore;
 $('search7').setAttribute('aria-pressed',String(explore));$('net7').setAttribute('aria-pressed',String(!explore));
 $('heading7').textContent=explore?'Що станеться, якщо…':'Мережа, що росте';
 $('subtitle7').textContent=explore?'Pip ставить запитання, висуває гіпотези й перевіряє їх діями.':'Від одного нейрона до розпізнавання восьми фігур. Кожен крок зберігається.';
 if(explore)showWorld7();else renderMind7()
}
$('mindTab').onclick=openMind7;$('net7').onclick=()=>mode7(false);$('search7').onclick=()=>mode7(true);
function graph7(b,d){
 const h=b.net.w.length,k=b.labels.length,ys=(i,n)=>148+(i-(n-1)/2)*Math.min(42,238/Math.max(n-1,1));
 let lines='',nodes='';
 function edge(x,y,z,t,w){
   lines+='<line x1="'+x+'" y1="'+y+'" x2="'+z+'" y2="'+t+'" stroke="'+(w>0?'#377bcc':'#d47738')+'" stroke-width="'+Math.min(3,Math.abs(w)*.63+.3)+'" opacity=".45"/>'
 }
 function dot(x,y,v,hot=false){
   nodes+='<circle cx="'+x+'" cy="'+y+'" r="'+(hot?9:6)+'" fill="'+(hot?'#088361':v<0?'#eca25b':'#4089ca')+'" fill-opacity="'+Math.min(1,.37+Math.abs(v))+'" stroke="#fff" stroke-width="1.4"><title>'+v.toFixed(3)+'</title></circle>'
 }
 for(let i=0;i<7;i++){
   dot(37,ys(i,7),d?.x[i]||0);nodes+='<text x="3" y="'+(ys(i,7)+4)+'">ƒ'+(i+2)+'</text>';
   b.net.w.forEach((row,j)=>edge(37,ys(i,7),163,ys(j,h),row[i]));
 }
 for(let j=0;j<h;j++){
   dot(163,ys(j,h),d?.h[j]||0);b.net.v.forEach((row,i)=>edge(163,ys(j,h),282,ys(i+1,k),row[j]));
 }
 b.labels.forEach((t,i)=>{
  const hot=i===d?.top;dot(282,ys(i,k),d?.p[i]||0,hot);
  nodes+='<g font-weight="'+(hot?700:400)+'"><text x="298" y="'+(ys(i,k)+4)+'">'+esc(tag7(t))+'</text><text text-anchor="end" x="456" y="'+(ys(i,k)+4)+'">'+(d?(100*d.p[i]).toFixed(1)+'%':'—')+'</text></g>';
 });
 $('graph7').innerHTML='<svg viewBox="0 0 462 286" fill="#31575a" font-size="13"><text x="2" y="12">Спектр</text><text x="163" y="12" text-anchor="middle">Приховані · '+h+'</text><text x="282" y="12">Класи · '+k+'</text>'+lines+nodes+'</svg>'
}
function localRule7(s){
 return s.replace('Right angles','Прямі кути').replace('Equal sides','Рівні сторони').replace(' sides',' стор.').replace(' detected',' виявлено').replace(' spread',' розкид').replace('Constant radius','Сталий радіус').replace('Radius','Радіус').replace(' corners',' кутів').replace('Polygon','Багатокутник')
}
function renderMind7(){
 const b=s.hybrid,e=b.events.at(-1),done=b.round===generations7,image=board7();
 $('view7').getContext('2d').putImageData(image,0,0);
 const old=$('pick7').value;
 $('pick7').innerHTML='<option value="">Фігура…</option>'+b.labels.map(t=>'<option value="'+esc(t)+'">'+esc(tag7(t))+'</option>').join('');
 if(b.labels.includes(old))$('pick7').value=old;
 let d;try{if(geometryReady7(db()))d=diagnose7(db(),b,image)}catch{}
 graph7(b,d);
 $('size7').textContent=size7(b.net)+' параметрів';
 let html='<p>Запусти курс, щоб побачити оцінки мережі. Учитель згенерує приклади з визначень у Concepts.</p>';
 if(d&&b.round){
   html='<div class="soft7">Припущення<strong>'+esc(tag7(b.labels[d.top]))+' · '+(100*d.p[d.top]).toFixed(1)+'%</strong></div>';
   html+='<div class="'+(d.best===d.top?'good7':'warn7')+'">За правилами<strong>'+esc(d.best<0?'Немає збігу':tag7(b.labels[d.best]))+'</strong></div>';
   for(const c of d.checks.filter(c=>[d.best,d.top].includes(c.j))){
    html+='<b>'+esc(tag7(b.labels[c.j]))+'</b>'+c.tests.map(t=>'<div class="spread"><span>'+(t.pass?'✓ ':'✕ ')+esc(localRule7(t.label))+'</span><small>'+esc(localRule7(t.value))+'</small></div>').join('')
   }
 }else if(b.round)html='<p>Вибери фігуру для перевірки.</p>';
 $('proof7').innerHTML=html;
 $('progress7').textContent='Урок '+b.round+' / '+generations7+' · '+b.net.w.length+' прихованих';
 $('growth7').innerHTML=b.events.slice(-16).map(t=>'<div title="'+esc(action7[t.kind])+'" style="height:'+Math.min(58,16+7*t.width)+'px">'+t.width+'</div>').join('')||'<div>1</div>';
 $('report7').textContent=e?action7[e.kind]+' · '+(e.count-e.wrong)+' / '+e.count+' на валідації · '+b.updates+' кроків оптимізації разом з відбором.':'Старт із 10 параметрів. Перші два класи — коло і трикутник.';
 $('run7').textContent=playing7?'Зупинити й зберегти':done?'Повторити урок':'Навчати';
 $('step7').disabled=playing7||done;$('reset7').disabled=playing7;$('practice7').disabled=playing7||!done||!(d?.best>=0);
 $('mistake7').disabled=playing7||!done;$('extra7').hidden=!done||b.labels.includes('heptagon');
 $('journal7').disabled=playing7;$('pick7').disabled=$('vary7').disabled=!b.round||playing7;
}
function shape7(t,points){
 const n=requireNode(db(),t);db().current=n.id;
 db().scene={points:points||synthesize(rulesFor(db(),n.id)),rgb:steel.slice()};
 heldImage=false;refreshSelectors();refreshGeo();$('pick7').value=t;
}
function finish7(){save();renderMind7()}
function safe7(fn){return ()=>{try{$('note7').textContent='';fn()}catch(e){stop7();renderMind7();$('note7').textContent=e.message}}}
const tick7=safe7(()=>{
 if(blocked)throw Error('Перезавантаж сторінку, щоб відновити збереження.');
 if(!geometryReady7(db()))learnCourse('shapes');
 const old=s.hybrid;s.hybrid=round7(db(),old,{practice:old.round===generations7});
 if(!old.round||old.labels.length<s.hybrid.labels.length)shape7(s.hybrid.labels.at(-1));
 if(s.hybrid.round>=generations7)playing7=false;
 finish7();if(playing7)timer7=setTimeout(tick7,520);
});
$('step7').onclick=tick7;
$('run7').onclick=()=>{if(playing7){stop7();finish7()}else{playing7=true;tick7()}};
$('reset7').onclick=()=>{if(confirm('Почати мережу з одного нейрона? Попередні поняття та щоденник залишаться.')){stop7();s.hybrid=newHybrid7();finish7()}};
$('edit7').onclick=()=>openLab(true);
$('pick7').onchange=safe7(()=>{if($('pick7').value)shape7($('pick7').value);finish7()});
$('vary7').onclick=safe7(()=>{const t=$('pick7').value||s.hybrid.labels[variant7%s.hybrid.labels.length];shape7(t,specimen7(rulesFor(db(),named(db(),t).id),++variant7*19231,true));finish7()});
$('mistake7').onclick=safe7(()=>{
 const b=s.hybrid;
 for(let i=0;i<100;i++){
  const t=['rectangle','rhombus','hexagon','octagon','pentagon'][i%5],pts=specimen7(rulesFor(db(),named(db(),t).id),++variant7*12743,true);
  const d=diagnose7(db(),b,raster(pts,steel));
  if(d.best!==d.top&&b.labels[d.best]===t){shape7(t,pts);finish7();return}
 }
 throw Error('На останніх 100 зразках суперечностей не знайдено.')
});
$('practice7').onclick=safe7(()=>{s.hybrid=round7(db(),s.hybrid,{practice:true,focus:board7()});finish7()});
$('add7').onclick=safe7(()=>{
 const d=structuredClone(db());if(!named(d,'heptagon'))define(d,'A heptagon is a polygon with seven sides.','семикутник');
 s.hybrid=round7(d,s.hybrid,{practice:true,extraLabel:'heptagon'});s.studio=d;
 shape7('heptagon');finish7()
});
$('journal7').onclick=()=>modal('Відбір мережі','<p>У 0.9 більший бал кращий. Враховано правильні відповіді, помилку й кількість параметрів. Для збережених кроків 0.7 і 0.8 менший бал був кращим.</p>'+s.hybrid.events.map((e,i)=>'<h3>'+(i+1)+' · '+(e.scheme===9?'0.9':'0.7–0.8')+' · '+esc(action7[e.kind])+' · '+esc(e.params)+' параметрів</h3>'+e.trials.map(t=>'<p>'+(e.kind===t.kind?'✓ ':'')+esc(action7[t.kind])+' · '+esc(t.width)+' нейр. · '+Number(t.score).toFixed(3)+'</p>').join('')).reverse().join(''));

