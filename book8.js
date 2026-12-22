const M8=()=>s.book;
let focus8=-1,vector8=null,photo8=null,loadId8=0,courseTimer8=null,study8=false;
const status8=t=>$('status8').textContent=t;
function stopCourse8(){clearTimeout(courseTimer8);study8=false;if(typeof s!=='undefined'&&s.book)header8()}
function leaveBook8(){leaveLab9();stopCourse8();$('book8').hidden=true;$('bookTab').setAttribute('aria-pressed','false')}
function openBook8(){
 interrupt();leaveMind7();leaveDiscovery();leaveSchool();
 for(const id of ['studio','playground','language'])$(id).hidden=true;
 for(const id of ['conceptTab','toyTab','languageTab'])$(id).setAttribute('aria-pressed','false');
 $('bookTab').setAttribute('aria-pressed','true');$('book8').hidden=false;
 acquire8(M8(),s);abstract8(M8());
 header8();menu8();showCase8(M8().cursor)
}
function header8(){
 const m=M8();
 $('summary8').textContent=m.unit+' / '+course8.length+' кроків · '+m.names.length+' символів · '+m.edges.length+' зв’язків';
 $('courseRun8').textContent=study8?'Зупинити й зберегти':m.unit===course8.length?'Повторити курс':m.unit?'Продовжити':'Почати курс';
}
function menu8(){
 $('terms8').innerHTML=M8().names.map(r=>'<option value="'+esc(r[0])+'"></option>').join('');
 $('lesson8').innerHTML=cards8.map((c,i)=>'<option value="'+i+'">'+(i+1)+' / '+cards8.length+'　'+esc(c.title)+'</option>').join('')
}
function infoGroup8(m,id){
 const attrs=m.edges.filter(e=>e[0]===id&&e[3]==='узагальнення').map(e=>word8(m,e[1])+' '+display8(m,word8(m,e[1]),e[2])).sort((a,b)=>+a.startsWith('активує')-b.startsWith('активує'));
 const members=m.edges.filter(e=>e[2]===id&&e[3]==='висновок'&&!m.names[e[0]].some(n=>n.startsWith('◇'))).map(e=>word8(m,e[0]));
 return {attrs,members}
}
function inspect8(id){
 const m=M8();focus8=id;$('name8').hidden=true;
 if(!m.names[id]){
   $('term8').value='';$('path8').textContent='Вибери слово з історії або додай власне спостереження.';$('neighbors8').innerHTML='';return
 }
 $('term8').value=word8(m,id);
 const {attrs,members}=infoGroup8(m,id);$('name8').hidden=!attrs.length;
 $('path8').innerHTML='<h2>'+esc(word8(m,id))+'</h2><small>'+esc(attrs.length?attrs.join(' · '):m.names[id].slice(1,8).join(' · ')||'Символ №'+id)+'</small>'+
 (members.length?'<small>Об’єднує · '+esc(members.slice(0,10).join(', '))+(members.length>10?'…':'')+'</small>':'');
 const links=[],seen=new Set();
 function add(hint,b,source,order){
  if(seen.has(hint+'/'+b))return;
  seen.add(hint+'/'+b);links.push({hint,b,source,order})
 }
 for(const [a,p,b,source] of m.edges){
   const pred=word8(m,p);
   if(a===id)add(pred,b,source,source==='власний урок'?-2:source==='узагальнення'?0:source==='висновок'?2:pred==='активує'?5:1);
   if(b===id)add(pred==='є'?'охоплює':'← '+pred,a,source,source==='висновок'?1:6);
 }
 for(const {edge:[a,p,b,src],trace} of reach8(m,id))if(trace.length>1&&word8(m,p)!=='є')add(word8(m,p),b,'через '+word8(m,a),src==='власний урок'?-1:7);
 const shot=explain8(m,id,'форма');
 if(shot&&shot.trace.length>1)add(shot.trace.map(e=>word8(m,e[0])).join(' → ')+' → форма',find8(m,shot.value),'ланцюжок',0);
 $('neighbors8').innerHTML=links.sort((a,b)=>a.order-b.order).map(({hint,b,source})=>{
  let title=display8(m,hint,b);if(source==='висновок'&&title.startsWith('◇'))title+=' · '+infoGroup8(m,b).attrs.sort((a,b)=>+a.startsWith('активує')-b.startsWith('активує')).slice(0,2).join(', ');
  return '<div class="relation8"><span>'+esc(hint)+'<br><small>'+esc(source)+'</small></span><button type="button" data-node="'+b+'">'+esc(title)+'</button></div>'
 }).join('')||'<small>Ще немає зв’язків. Додай спостереження.</small>';
 $('neighbors8').scrollTop=0;
 $('a8').value=word8(m,id);$('alias8').value='';
 $('notes8').innerHTML=m.edges.map(([a,p,b,t],i)=>t==='власний урок'?'<button class="bare" type="button" data-remove="'+i+'">Вилучити · '+esc([a,p,b].map(x=>word8(m,x)).join(' '))+'</button>':'').join('')
}
function controls8(){
 const m=M8(),text=$('text8').value,doc=read8(m,text),parts=[];
 let id=doc.mentions[0]??-1;
 if(photo8){
  id=find8(m,photo8.name);
  const same=doc.mentions.includes(id);
  parts.push('<b>Фото · '+esc(photo8.name)+'</b>　'+Math.round(photo8.score*100)+'% · '+esc(photo8.source));
  if(text.trim())parts.push('<small>'+(same?'Це поняття є і в тексті, і на зображенні.':'У тексті не знайшов цього слова. Перевір моє припущення.')+'</small>');
  if(photo8.score<.55)parts.push('<small>Непевна відповідь. Можливі й інші об’єкти.</small>');
 }
 if(doc.events.length)parts.push('<small>'+doc.events.slice(0,5).map(e=>esc([e.who,e.word,e.obj,e.to,e.where].filter(Boolean).join(' → '))).join('<br>')+'</small>');
 $('view8').hidden=!parts.length;$('view8').innerHTML=parts.join('');
 const card=cards8[m.cursor],questions=text===card.text?card.qs.slice():[];
 if(photo8&&!questions.length)questions.push('Що на фото?');
 if(photo8&&list8(m,id,'має').includes(find8(m,'колесо'))){
  if(!questions.includes('Яка форма колеса автомобіля?'))questions.push('Яка форма колеса?');
  if(list8(m,id,'коліс у прикладі').length)questions.push('Скільки коліс у 3 таких?')
 }
 if(text!==card.text&&/\d/.test(text))questions.push('Розв’язати задачу');
 $('hints8').innerHTML=questions.map(q=>'<button type="button">'+esc(q)+'</button>').join('');
 inspect8(id>=0?id:find8(m,'автомобіль'));
 if(questions.length)askBook8(questions[0]);else $('answer8').textContent='Напиши запитання про цей приклад.';
}
function askBook8(q){
 const text=$('text8').value.trim();$('ask8').value=q;
 const t=photo8?q.replace('таких',photo8.name):q;
 let a=answer8(M8(),text,t);
 if(photo8&&clean8(q)==='що на фото')a={value:photo8.name,why:'За пікселями зображення · '+photo8.source};
 $('answer8').innerHTML=a?'<strong>'+esc(a.value)+'</strong><small>'+esc(a.why)+'</small>':'У мене поки немає достатньої підстави для відповіді.'
}
function combined8(){
 const prediction=top8(M8(),vector8);
 if(prediction?.source==='схожість зі зразком')return prediction;
 return outline8(M8(),$('pic8'))||prediction
}
async function setImage8(url){
 const token=++loadId8,el=$('pic8');vector8=photo8=null;el.hidden=true;$('empty8').hidden=!!url;
 if(url){
  el.src=url;
  try{
   await el.decode();if(token!==loadId8)return;
   el.hidden=false;vector8=embed8(imageData8(el));photo8=combined8()
  }catch(e){if(token!==loadId8)return;status8('Не вдалося прочитати фото. Вибери PNG, JPG або WebP.');$('empty8').hidden=false}
 }else el.removeAttribute('src');
 controls8()
}
function showCase8(i){
 const c=cards8[i];M8().cursor=i;$('lesson8').value=String(i);$('text8').value=c.text;status8('');
 setImage8(c.pic?assets8.gallery[c.pic[0]][c.pic[1]].url:null)
}
function interact8(fn){
 return e=>{e.preventDefault();stopCourse8();status8('');try{fn(e)}catch(err){status8(err.message)}}
}
function changed8(id){
 abstract8(M8());header8();menu8();$('lesson8').value=String(M8().cursor);inspect8(id);save()
}
$('bookTab').onclick=openBook8;
$('find8').onsubmit=interact8(()=>{
 const id=lookup8(M8(),$('term8').value);if(id<0)throw Error('Я ще не знаю цього слова. Додай зв’язок нижче.');inspect8(id)
});
$('neighbors8').onclick=e=>{const n=e.target.closest('[data-node]');if(n)inspect8(+n.dataset.node)};
$('fact8').onsubmit=interact8(()=>{
 const m=M8(),a=$('a8').value;
 const args=['a8','p8','b8'].map(k=>{const t=$(k).value.trim(),id=find8(m,t);return id<0?t:id});
 teachFact8(m,...args);changed8(find8(m,a));status8('Факт додано. Спільні ознаки перевірено ще раз.')
});
$('notes8').onclick=interact8(e=>{
 if(e.target.dataset.remove===undefined)return;
 const i=+e.target.dataset.remove;
 if(M8().edges[i]?.[3]==='власний урок'){M8().edges.splice(i,1);changed8(focus8)}
});
$('rename8').onsubmit=interact8(()=>{alias8(M8(),focus8,$('alias8').value);changed8(focus8)});
$('groups8').onclick=()=>{
 const m=M8(),ids=groupIds8(m);
 modal('Символи зі спільних ознак','<p>Це звичайні символи пам’яті. Обери будь-який, щоб дати йому ім’я, приєднати факт або побачити підставу узагальнення.</p><input id="searchGroup8" placeholder="Ознака або предмет"><div id="symbolList8">'+ids.map(id=>{
  const g=infoGroup8(m,id);
  return '<button data-id="'+id+'">'+esc(word8(m,id))+' · '+esc(g.attrs.join(', '))+'<small>'+esc(g.members.join(', '))+'</small></button>'
 }).join('')+'</div>');
 $('searchGroup8').oninput=e=>{for(const el of $('symbolList8').children)el.hidden=!clean8(el.textContent).includes(clean8(e.target.value))};
 $('symbolList8').onclick=e=>{const b=e.target.closest('button');if(b){$('dialog').close();inspect8(+b.dataset.id)}}
};
$('lesson8').onchange=e=>{showCase8(+e.target.value);save()};
$('next8').onclick=()=>{showCase8((M8().cursor+1)%cards8.length);save()};
$('read8').onclick=controls8;
$('retain8').onclick=interact8(()=>{
 const text=$('text8').value.trim(),m=structuredClone(M8()),doc=read8(m,text);
 if(!doc.events.length)throw Error('Не знайшов зрозумілої дії. Спробуй «Олена знайшла ключ у парку».');
 if(m.notes.includes(text)||prose8.some(c=>c.text===text)&&m.unit===course8.length)throw Error('Ця історія вже є у пам’яті.');
 if(m.notes.length>=30||text.length>500||doc.events.length>6)throw Error('До 30 історій по 500 знаків, до шести подій в одній.');
 const before=m.examples;learnText8(m,{text});m.notes.push(text);
 if(photo8&&doc.mentions.includes(find8(m,photo8.name)))bind8(m,'епізод '+(before+1),'зображено',photo8.name,'текст');
 abstract8(m);validate8(m);s.book=m;header8();menu8();$('lesson8').value=String(m.cursor);inspect8(find8(m,'епізод '+(before+1)));save();
 status8('Запам’ятав розібрані події. Відкрий символ учасника, щоб знайти інші його зв’язки.')
});
$('hints8').onclick=e=>{if(e.target.tagName==='BUTTON')askBook8(e.target.textContent)};
$('question8').onsubmit=e=>{e.preventDefault();askBook8($('ask8').value)};
$('clear8').onclick=()=>{$('text8').value=$('ask8').value='';setImage8(null);$('text8').focus()};
$('text8').oninput=()=>{$('answer8').textContent='Натисни «Прочитати», щоб оновити розбір.';$('hints8').replaceChildren()};
$('file8').onclick=$('frame8').onclick=()=>$('upload8').click();
$('upload8').onchange=e=>{
 const f=e.target.files[0];if(!f)return;
 if(!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>15000000){status8('Потрібно фото JPEG, PNG або WebP до 15 МБ.');return}
 const url=URL.createObjectURL(f);e.target.value='';setImage8(url).finally(()=>URL.revokeObjectURL(url))
};
$('imprint8').onsubmit=interact8(()=>{
 if(!vector8)throw Error('Спершу вибери зображення.');
 imprint8(M8(),$('label8').value,vector8);photo8=combined8();controls8();changed8(find8(M8(),photo8.name));status8('У пам’яті залишилися ознаки фото та зв’язок із символом.')
});
$('album8').onclick=()=>{
 const all=assets8.gallery.flatMap(g=>Object.values(g));
 modal('Фотоальбом · 120 прикладів','<p>Обери фото, щоб порівняти його з текстом. Це навчальні зразки.</p><div id="photoGrid8">'+all.map((a,i)=>'<button data-i="'+i+'"><img loading="lazy" alt="Зразок '+(i+1)+'" src="'+a.url+'"></button>').join('')+'</div>');
 $('photoGrid8').onclick=e=>{const el=e.target.closest('button');if(el){$('dialog').close();setImage8(all[+el.dataset.i].url)}}
};
$('courseInfo8').onclick=()=>{
 const m=M8();
 modal('Як навчається Pip','<p>Завершено '+m.unit+' з '+course8.length+' кроків. Зоровий модуль вивчив '+(m.eye?.samples||0)+' фото. Кількість речень для тренування пошуку дії — '+m.tagged+'.</p><h3>Пам’ять</h3><p>Слова, дії й узагальнення записуються однаково. Однакові набори властивостей створюють безіменні символи. У спільний символ можна записати новий факт. Він стане доступним усім учасникам через зв’язок «є».</p><h3>Зір</h3><p>Класифікатор припускає, який із 15 відомих образів найближчий до всього кадру. Він може помилятися. Власні приклади зберігаються як вектори ознак. Вихідні фото користувача не зберігаються.</p><h3>Повторення</h3><p>Відновлює курс 0.8 з початку. Для читання й задач виконується навчання, для фото підвантажуються чотири попередньо навчені стани. Під час повтору зберігається кожна завершена серія.</p><p>Джерела · STL-10, davidshableski/weatherimages, TensorFlow MobileNet V1. Подробиці в README архіву.</p>')
};
function courseTick8(){
 if(!study8||blocked)return;
 const m=M8();lessons8(m,m.unit<course8.length-4?Math.min(8,course8.length-4-m.unit):1,s);
 if(m.unit>=course8.length)study8=false;
 header8();menu8();$('lesson8').value=String(m.cursor);
 if(vector8)photo8=top8(m,vector8);controls8();save();
 status8('Крок '+m.unit+' · '+course8[m.unit-1].caption);
 if(study8)courseTimer8=setTimeout(courseTick8,280)
}
$('courseRun8').onclick=()=>{
 if(study8){stopCourse8();save();return}
 if(M8().unit===course8.length){
  if(!confirm('Повторити навчання 0.8? Власні зв’язки, назви й зразки цього курсу буде скинуто. Збережи копію через Memory.'))return;
  s.book=blank8();showCase8(0)
 }
 study8=true;courseTick8()
};
