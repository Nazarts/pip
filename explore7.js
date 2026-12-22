function logs7(records){
 return records.map(x=>'<div class="'+(['warn7','good7'].includes(x.tone)?x.tone:'soft7')+'"><small>'+esc(x.title)+'</small>'+esc(x.note)+'</div>').join('')
}
function showWorld7(){
 const q=s.inquiry,room=q.room,t=q.totals,done=room.links.every(j=>j!==null);
 const c=$('world7'),obs=chamber7(room.id,room.presses,c);
 const enabled=s.hybrid.round===generations7&&geometryReady7(db());
 $('place7').textContent=(obs.place?'Оранжерея':'Майстерня')+' · світ '+(room.id+1);
 $('mentor7').textContent=(s.teacher==='local'?'Вбудований учитель':'Ollama · '+s.model)+' ⚙';
 $('count7').textContent='Зв’язки '+room.links.filter(j=>j!==null).length+' / 3 · можливих схем '+maps7(room.links).length+' · '+(playing7?'досліджую':done?'досліджено':'пауза');
 $('once7').disabled=playing7||busy7||done||!enabled;
 $('new7').disabled=playing7||busy7;
 $('auto7').textContent=playing7||busy7?'Зупинити й зберегти':!enabled?'До курсу фігур':done?'Наступний світ':'Досліджувати';
 const here=q.log.filter(x=>x.world===room.id);
 $('story7').innerHTML=(busy7&&s.teacher==='ollama'&&room.pending?.phase==='ask'?'<small>Чекаю підказки Ollama…</small>':'')+
  (here.length?logs7(here.slice(0,3)):'<div class="soft7"><small>Нове середовище</small><strong>Я бачу три кнопки й три прилади.</strong>Я ще не знаю, яка кнопка чим керує.</div><p>Я порівняю позначки, запитаю вчителя і спробую натиснути одну кнопку. Потім перевірю, що змінилося.</p><p>'+(enabled?'Вибери «Досліджувати», щоб я сам провів серію дослідів.':'Для читання позначок спочатку заверши курс фігур.')+'</p>');
 $('stats7').textContent='Запитань · '+t.questions+'　Натискань у дослідах · '+t.tests+'　Спростувань · '+t.failed+'　Підтверджень · '+t.confirmed;
 const vision=enabled?seeWorld7(room,c,db(),s.hybrid):null;
 $('evidence7').innerHTML=room.links.map((j,i)=>{
  const key=letters7[i],z=vision?.buttons[i],fact=j===null?null:q.facts[room.tracks[j]];
  return '<div class="'+(j===null?'soft7':'good7')+'"><b>'+key+' · '+esc(tag7(z?.label))+' → '+(j===null?'?':'№'+(j+1))+'</b>'+
    (j===null?'Зв’язок ще не перевірений.':'2 спостереження'+(fact?' · за підказкою — '+esc(fact.what):'')+'<br><button class="bare" data-use7="'+j+'" '+(playing7||busy7||room.pending?'disabled':'')+'>'+(room.presses[i]%2?'Вимкнути':'Увімкнути')+' №'+(j+1)+'</button>')+'</div>'
 }).join('');
 document.querySelectorAll('[data-use7]').forEach(btn=>btn.onclick=()=>useLink7(+btn.dataset.use7));
}
function useLink7(j){
 const q=s.inquiry,r=q.room,i=r.links.indexOf(j);if(i<0||playing7||busy7||r.pending)return;
 const result=probe7(r,$('world7'),i);
 r.presses=result.next;
 if(result.changed.length===1&&result.changed[0]===j)say7(q,'Використовую пам’ять','Щоб змінити №'+(j+1)+', я натиснув '+letters7[i]+'. Результат збігся з прогнозом.','good7');
 else{r.links[i]=null;say7(q,'Потрібна нова перевірка','Зміна не збіглася з прогнозом. Видаляю цей зв’язок.','warn7')}
 save();showWorld7()
}
function nextWorld7(){
 stop7();const q=s.inquiry;q.room=blankRoom7(q.room.id+1);save();$('note7').textContent='';showWorld7()
}
async function move7(){
 if(blocked){stop7();$('note7').textContent='Збереження заблоковане. Перезавантаж сторінку.';showWorld7();return}
 const token=token7,q=structuredClone(s.inquiry);
 busy7=true;ask7=new AbortController();showWorld7();$('note7').textContent='';
 try{
   await exploreStep7(q,$('world7'),db(),s.hybrid,s,ask7.signal);
   if(token!==token7)return;
   validateInquiry7(q);s.inquiry=q;busy7=false;ask7=null;save();
   if(q.room.links.every(j=>j!==null)&&!$('forever7').checked)playing7=false;
   if(playing7)timer7=setTimeout(()=>{
     if(s.inquiry.room.links.every(j=>j!==null)){
       if(!$('forever7').checked){stop7();showWorld7();return}
       nextWorld7();playing7=true;
     }
     move7()
   },1550)
 }catch(err){
   if(token!==token7)return;
   stop7();$('note7').textContent=err.message
 }
 showWorld7()
}
$('new7').onclick=nextWorld7;
$('auto7').onclick=()=>{
 if(playing7||busy7){stop7();save();showWorld7();return}
 if(s.hybrid.round!==generations7){mode7(false);return}
 if(s.inquiry.room.links.every(j=>j!==null))nextWorld7();
 playing7=true;move7()
};
$('once7').onclick=()=>move7();
$('mentor7').onclick=()=>$('settings').click();
$('archive7').onclick=()=>{
 const q=s.inquiry;
 modal('Пам’ять дослідження','<h3>Підказки вчителя · не перевірені як факти</h3>'+
 Object.values(q.facts).map(f=>'<p><b>'+esc(f.what)+'</b> · '+esc(f.source)+'<br>'+esc(f.use)+'</p>').join('')+
 '<h3>Точність припущень у всіх світах</h3>'+q.skill.map(([n,k],i)=>'<p>'+criteria7[i]+' · '+n+' / '+k+'</p>').join('')+
 '<h3>Останні 90 записів</h3>'+q.log.map(x=>'<p><b>'+(x.world+1)+' · '+esc(x.title)+'</b><br>'+esc(x.note)+'</p>').join(''))
};
$('rules7').onclick=()=>modal('Як Pip перевіряє ідеї','<p>Світ щоразу змінює розташування приладів і з’єднання. Мережа та правила читають позначки з пікселів. Межі приладів і кнопок задано наперед.</p><p>Спершу я обираю незнайомі об’єкти. Учитель отримує запитання й текстовий опис видимих рис. Він не бачить прихованих з’єднань. Його відповідь може бути помилковою.</p><p>Я будую шість можливих схем, де кожна кнопка має один прилад. Відкидаю несумісні з дослідами. Питання залежать від новизни предмета й невизначеності прогнозів. Оцінюю три способи вгадати зв’язок за минулими результатами. Спершу нічого не роблю, потім двічі натискаю кнопку. Зміни вимірюю на зображенні. Два збіги дозволяють використати зв’язок у цьому світі. Назву і призначення зберігаю як підказки.</p><p>Після трьох зв’язків можна автоматично перейти до нового світу. В іншому світі переношу досвід вибору гіпотез, а з’єднання перевіряю знову.</p>');
window.addEventListener('pagehide',stop7);
