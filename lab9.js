let archive9=false,netTab9=false,pos9=0,auto9=false,delay9;
const session9=()=>M8().selection;
const neuralLog9=()=>archive9?assets8.cold9:s.hybrid.events.filter(e=>e.scheme===9);
const history9=()=>netTab9?neuralLog9():session9().history;
const notify9=t=>$('msg9').textContent=t;
function stopLab9(){
 clearTimeout(delay9);auto9=false;
 if(!$('lab9').hidden)bar9()
}
function leaveLab9(){stopLab9();$('lab9').hidden=true;$('selectTab').setAttribute('aria-pressed','false')}
function openLab9(){
 interrupt();leaveMind7();leaveDiscovery();leaveSchool();
 for(const id of ['studio','playground','language'])$(id).hidden=true;
 for(const id of ['conceptTab','toyTab','languageTab'])$(id).setAttribute('aria-pressed','false');
 $('lab9').hidden=false;$('selectTab').setAttribute('aria-pressed','true');
 showTab9(false)
}
function showTab9(neural,cold=false){
 archive9=cold;
 stopLab9();netTab9=neural;pos9=neural&&!cold?Math.max(0,neuralLog9().length-1):0;notify9('');render9()
}
function bar9(){
 const a=session9(),total=history9().length,done=a.round===cases9.length;
 $('logic9').setAttribute('aria-pressed',String(!netTab9));$('neural9').setAttribute('aria-pressed',String(netTab9&&!archive9));
 $('live9').hidden=archive9;
 $('cold9').setAttribute('aria-pressed',String(archive9));
 $('bonus9').checked=a.bonus;$('bonus9').parentElement.hidden=netTab9;$('bonus9').disabled=auto9;
 $('single9').disabled=auto9||(!netTab9&&done);$('single9').textContent=netTab9?'Ще один раунд':'Один крок';
 $('run9').textContent=auto9?'Зупинити й зберегти':netTab9?'Шість раундів':done?'До нейронів':'Пройти серію';
 $('count9').textContent=netTab9?'Раунди · '+total:'Досліди · '+total;
 $('caption9').textContent=netTab9?'Зараз у мережі '+s.hybrid.net.w.length+' прихованих нейронів. Зберігаються останні 64 події.':'Пройдено '+a.round+' з '+cases9.length+' уроків. Бонус діє на майбутні рішення.';
 $('reset9').hidden=archive9;
 if(archive9)$('caption9').textContent='Запис окремого навчання від одного нейрона. Перегляд не змінює робочу мережу.';
 $('reset9').disabled=$('custom9').disabled=auto9;
}
function row9(a,b,c,d,style=''){
 return '<div class="line9 '+style+'"><span>'+a+'</span><span>'+b+'</span><span>'+c+'</span><span>'+d+'</span></div>'
}
function render9(){
 bar9();
 const entries=history9();pos9=Math.max(0,Math.min(pos9,entries.length-1));
 const names=entries.map((h,i)=>netTab9?action7[h.kind]+' · '+h.width:(cases9.find(c=>c.goal===h.goal)?.title||h.goal));
 $('history9').innerHTML=names.map((t,i)=>'<button data-pos="'+i+'" aria-pressed="'+(i===pos9)+'"><span>'+String(i+1).padStart(2,'0')+'</span>'+esc(t)+'</button>').join('');
 $('mobile9').innerHTML=names.map((t,i)=>'<option value="'+i+'">'+(i+1)+' · '+esc(t)+'</option>').join('');$('mobile9').value=String(pos9);
 $('mobile9').hidden=!names.length;
 const h=entries[pos9];$('data9').hidden=netTab9||!h;$('probe9').hidden=netTab9||!h;
 if(!h){
  $('task9').textContent='Спробуй перший раунд';
  $('tip9').textContent=netTab9?'Заверши 16 уроків у Hybrid і запусти відбір.':'Спочатку Pip вчитиметься на прикладах. Відкладені відповіді визначать переможця серед кандидатів.';
  $('why9').textContent=netTab9?'Можна залишити початкові ваги, донавчити їх, додати, розділити або видалити нейрон.':'Натисни «Один крок» або створи власний дослід.';
  $('table9').innerHTML='';$('ablation9').textContent='';return
 }
 if(netTab9){
  $('task9').textContent=(archive9?'Запис навчання з нуля · раунд ':'Мережа · раунд ')+(pos9+1);
  $('tip9').textContent=esc(h.count)+' зображень для вибору. Менша кількість помилок на старих прикладах допомагає зберегти знання.';
  $('table9').innerHTML=row9('Кандидат','Влучання','Ваги','Бал','head9')+h.trials.map(t=>{
    const win=t.kind===h.kind;
    return row9('<b>'+(win?'✓ ':'')+esc(action7[t.kind])+'</b><small>Помилки на старих · '+esc(t.oldErrors)+(h.hardCount?'　Складні · '+esc(t.hardErrors):'')+(t.allowed?'':'　Відхилено')+'</small>',h.count-t.wrong,esc(t.params),Number(t.score).toFixed(3),win?'win9':t.allowed?'':'off9')
  }).join('');
  const start=h.trials[0],g=h.release;
  $('why9').innerHTML='<b>'+esc(action7[h.kind])+' · '+esc(start.width)+' → '+esc(h.width)+'</b><p>Правильні відповіді · '+(h.count-start.wrong)+' → '+(h.count-h.wrong)+' із '+esc(h.count)+'. Витрачено '+esc(h.updates)+' кроків Adam на порівняння.</p>';
  if(g)$('why9').innerHTML+='<p>'+esc((g.promoted?'Залишив нові ваги.':'Повернув попередні ваги.')+' Перевірка серії з 6 раундів. Звичайні зображення '+g.normal.join(' → ')+' із 320. Складні '+g.stress.join(' → ')+' із 320.')+'</p>';
  $('ablation9').textContent='Кандидат вибуває, якщо робить більше помилок на старих прикладах'+(h.hardCount?' або на складніших зображеннях':'')+'. Тому найбільший бал серед усіх рядків не завжди перемагає.';
  return
 }
 const route=session9().routes[pos9],v=route.model,c=cases9.find(t=>t.goal===route.goal),w=h.trials[h.winner];
 $('task9').textContent=c?.title||route.goal;
 $('tip9').textContent=c?.note||'Власний дослід. Кандидати отримали ті самі приклади.';
 $('table9').innerHTML=row9('Кандидат','Влучання','Бонус','Бал','head9')+h.trials.map((t,i)=>{
   const win=i===h.winner;
   return row9('<b>'+(win?'✓ ':'')+esc(kinds9[t.kind])+'</b><small>'+esc(t.desc)+(t.duplicate?' · дубль, відхилено':'')+'</small>',esc(t.hits)+' / '+h.check.length,t.credit?'<b class="pos9">+0,25</b>':'—',t.duplicate?'—':Number(t.score).toFixed(2).replace('.',','),win?'win9':t.duplicate?'off9':'')
 }).join('');
 let reason=w.kind==='create'?'Якби правило завжди давало запасну відповідь, було б '+(w.hits-w.gain)+' з '+h.check.length+'. Із символом — '+w.hits+'.':
  w.kind==='prior'?'Знайшов відповідне поняття в пам’яті. Додано зв’язок з новою відповіддю.':
  w.kind==='formula'?'Склав нову формулу з арифметичних операцій. Вона доступна для наступних задач.':
  w.kind==='oldfn'?'Підійшла вже відома формула. Повторну копію не збережено.':
  w.kind==='constant'?'На цих перевірках найчастіша відповідь із навчання не гірша за складні припущення.':'Достатньо схожих прикладів. Нового поняття не додано.';
 $('why9').innerHTML='<b>'+esc(kinds9[w.kind])+(v.id!=null?' · '+esc(word8(M8(),v.id)):'')+'</b><p>'+esc(reason)+'</p>';
 $('ablation9').textContent=route.examples.length+' навчальних прикладів · '+h.check.length+' для вибору · розглянуто '+h.searched+' варіантів правил до короткого списку. Бонус у цьому досліді '+(h.bonus?'увімкнений.':'вимкнений.');
 $('link9').hidden=v.id==null;
 $('x9').value=c?.probe||'';$('x9').placeholder=route.numeric?'Два числа, наприклад 7, 12':'Ознаки через кому';
 $('answer9').textContent='';if(c)probe9()
}
function probe9(){
 try{
   const route=session9().routes[pos9],x=$('x9').value,a=query9(M8(),route.goal,x);
   $('answer9').textContent=a?'Pip відповідає · '+a.value+'　'+a.why:'Не вдалося обчислити.'
 }catch(e){$('answer9').textContent=e.message}
}
function choose9(i){stopLab9();pos9=i;render9()}
$('cold9').onclick=()=>showTab9(true,true);
$('selectTab').onclick=openLab9;
$('logic9').onclick=()=>showTab9(false);$('neural9').onclick=()=>showTab9(true);
$('history9').onclick=e=>{const b=e.target.closest('button');if(b)choose9(+b.dataset.pos)};
$('mobile9').onchange=e=>choose9(+e.target.value);
$('bonus9').onchange=e=>{session9().bonus=e.target.checked;save();notify9('Вибір збережено. Попередні раунди не перераховуються.')};
$('try9').onsubmit=e=>{e.preventDefault();probe9()};
$('link9').onclick=()=>{const id=session9().routes[pos9].model.id;openBook8();$('pic8').decode().catch(()=>{}).finally(()=>setTimeout(()=>inspect8(id),100))};
$('data9').onclick=()=>{
 const r=session9().routes[pos9],h=session9().history[pos9];
 const rows=(items,trial)=>items.map(([x,y],i)=>'<tr><td>'+esc(x.join(', ').replaceAll('має=',''))+'</td><td>'+esc(y)+'</td>'+(trial?'<td>'+esc(trial.answers[i])+'</td>':'')+'</tr>').join('');
 modal('Приклади · '+r.goal,'<p>Зліва вхідні дані, далі очікувана відповідь. У перевірці остання колонка показує результат переможця.</p><div id="dataRows9"><h3>Навчання</h3><table>'+rows(r.examples)+'</table><h3>Перевірка</h3><table>'+rows(h.check,h.trials[h.winner])+'</table></div>')
};
$('method9').onclick=()=>modal('Звідки беруться бали','<h3>Символи та формули</h3><p>За правильну відповідь кандидат отримує один бал. Віднімаємо 0,01 за кожну нову ознаку у визначенні та сам символ або за кожну операцію нової формули. Дубль наявного рішення не конкурує.</p><p>Новий символ отримує +0,25, коли він дав правильну відповідь і загальна кількість влучань без нього була б нижчою. Без нього модель завжди обирає запасну відповідь цього правила. Бонус не здатний перекрити одну помилку. При однаковому балі перевага надається відомому рішенню.</p><h3>Нейрони</h3><p>Від числа правильних відповідей віднімаємо 0,001 за кожен параметр і половину L / (1 + L), де L — середня перехресна ентропія. Додатково перевіряємо збереження попередніх результатів. Змінюється маленька мережа Hybrid. Після кожних шести додаткових раундів для початкових восьми фігур Піп порівнює ваги на 640 зображеннях. Якщо точність знизилася на простих чи складних фігурах, повертає попередні ваги. Фотосенсор залишається без змін.</p><p>Короткий список формується на навчальних прикладах. Оцінки в таблиці використано для відбору. Результати окремого тесту дивись у README.</p>');
$('custom9').onclick=()=>{
 modal('Свій дослід','<p>Дай завданню нову назву. У кожному рядку введи через кому ознаки або два числа, потім стрілку → і відповідь. Приклади мають відрізнятися.</p><label>Назва<input id="goal9" maxlength="55" value="доступ до саду"></label><label>Тип<select id="type9"><option>Ознаки та два варіанти відповіді</option><option>Формула від двох чисел</option></select></label><label>Навчання<textarea class="rows9" id="train9"></textarea></label><label>Перевірка<textarea class="rows9" id="check9"></textarea></label><button class="primary" id="fit9">Вибрати й зберегти</button><p id="err9" class="error"></p>');
 $('type9').onchange=()=>{
  const n=$('type9').selectedIndex;
  $('goal9').value=n?'кількість магнітів':'доступ до саду';
  $('train9').value=n?'2, 3 → 7\n3, 4 → 13\n4, 3 → 19\n5, 2 → 27':'печатка, жовтий → так\nпечатка, білий → так\nсмужка, червоний → ні\nпляма, малий → ні';
  $('check9').value=n?'6, 4 → 40\n7, 3 → 52\n8, 2 → 66':'печатка, малий → так\nпляма, жовтий → ні\nпечатка, великий → так'
 };$('type9').onchange();
 $('fit9').onclick=()=>{try{
  const m=structuredClone(M8()),numeric=!!$('type9').selectedIndex;
  const parse=id=>parseRows9($(id).value.replaceAll('->','→'),numeric);
  if(cases9.some(c=>c.goal===clean8($('goal9').value)))throw Error('Таку назву має урок серії. Вибери іншу назву.');
  submit9(m,$('goal9').value,parse('train9'),parse('check9'),numeric);validate9(m);validate8(m);
  s.book=m;save();$('dialog').close();archive9=false;netTab9=false;pos9=history9().length-1;notify9('');render9()
 }catch(e){$('err9').textContent=e.message}}
};
let left9=0;
function tick9(){
 try{
  if(blocked)throw Error('Спочатку віднови збереження через Memory.');
  if(netTab9)s.hybrid=practice9(db(),s.hybrid);
  else{const m=structuredClone(M8());step9(m);validate8(m);validate9(m);s.book=m}
  save();left9--;auto9=left9>0;pos9=history9().length-1;render9();
  $('history9').scrollTop=$('history9').scrollHeight;
  if(auto9)delay9=setTimeout(tick9,800)
 }catch(e){stopLab9();notify9(e.message)}
}
$('single9').onclick=()=>{notify9('');left9=1;tick9()};
$('run9').onclick=()=>{
 if(auto9){stopLab9();save();return}
 if(!netTab9&&session9().round===cases9.length){showTab9(true);return}
 notify9('');left9=netTab9?6:cases9.length-session9().round;tick9()
};
$('reset9').onclick=()=>{
 if(!confirm('Завантажити копію поточного стану й повернути ВСІ лабораторії до стану Pip 0.8? Вибране налаштування бонусу збережеться.'))return;
 const bonus=session9().bonus;download();load(upgrade(structuredClone(assets8.baseline9)));session9().bonus=bonus;openLab9();save()
};
boot();
