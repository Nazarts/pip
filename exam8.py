"""An external check. These fixtures are not included in the browser bundle."""
import os,sys,json
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent
out=Path(sys.argv[1] if len(sys.argv)>1 else 'reproduced8').resolve()
out.mkdir(exist_ok=True)
stories=[
('Віра знайшла олівець біля дошки. Вона віддала олівець Лесі.','Хто знайшов олівець?','Віра'),
('Віра знайшла олівець біля дошки. Вона віддала олівець Лесі.','Кому Віра віддала олівець?','Лесі'),
('Борис побачив корабель у затоці. Олеся побачила оленя біля озера.','Хто побачив оленя?','Олеся'),
('Ніна поклала книгу у кошик. Вона переклала книгу в сумку.','Де тепер книга?','в сумку'),
('Ніна поклала книгу у кошик. Вона переклала книгу в сумку.','Де спочатку була книга?','у кошик'),
('Катя взяла пальто, бо на вулиці похолодало.','Чому Катя взяла пальто?','на вулиці похолодало'),
('Ярослав намалював кита у альбомі. Потім він показав малюнок тітці.','Що намалював Ярослав?','кита'),
('Увечері Ніна пішла до театру.','Куди Ніна пішла?','до театру'),
('Вночі випав сніг. Марта вийшла у двір.','Що знадобиться?','рукавиці'),
('Ми стояли під навісом. За вікном дощить.','Яка погода?','дощ'),
('Володимир привіз дрова до бабусі. Він залишив дрова на подвір’ї.','Хто привіз дрова?','Володимир'),
('Оксана посадила квітку біля огорожі. Вона полила квітку, бо земля висохла.','Чому Оксана полила квітку?','земля висохла'),
('Лариса забрала лист із пошти.','Хто забрала лист?','Лариса'),
('Святослав сховав іграшку під подушку.','Що сховав Святослав?','іграшку'),
('Вероніка почистила яблуко.','Хто почистив яблуко?','Вероніка'),
('Віктор полагодив годинник у майстерні.','Що полагодив Віктор?','годинник'),
('Оля дала ключ мамі. Мама залишила його на столі.','Де тепер ключ?','на столі'),
('На столі лежала зелена книжка.','Якого кольору книжка?','зелена'),
('Тимур побачив собаку. Ніна побачила кота.','Що побачив Тимур?','собаку'),
('Олег поклав ключ у сумку. Софія поклала книжку на лавку.','Де тепер ключ?','у сумку')]
tasks=[
('У Лізи було 13 монет. Вона отримала ще 8 монет. Скільки тепер?',21),
('Сергій мав 24 сливи. Він віддав 9. Скільки залишилось?',15),
('На полиці 7 пакетів. У кожному по 9 цукерок. Скільки всього?',63),
('63 яблука розділили порівну між 7 друзями. Скільки в кожного?',9),
('У Марка 16 зошитів, а в Аліни 29. На скільки відрізняється їхня кількість?',13),
('Порівняй 39 і 72. Яке число більше?',72),('Яке число менше, 56 чи 43?',43),
('Половина від 86?',43),('Чому дорівнює чверть від 124?',31),
('Скільки хвилин у 8 годинах?',480),('Скільки сантиметрів у 7 метрах?',700),
('Скільки грамів у 9 кілограмах?',9000),('Периметр прямокутника зі сторонами 7 і 15?',44),
('Знайди площу прямокутника зі сторонами 9 і 14.',126),
('Є 240 гривень. Купили 7 ручок по 12 гривень. Скільки залишилося?',156),
('Було 21 дерево. Додали 12 і віддали 5. Скільки тепер?',28),
('Скільки хвилин становлять 4 години і 32 хвилини?',272),
('Взяли 9 коробок по 12 цукерок. З’їли 6. Скільки залишилося?',102),
('У пакунку 17 груш. Доклали 8. Скільки стало?',25),
('Сім друзів поділили 35 груш порівну. Скільки отримав кожен?',5)]
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or None)
 p=browser.new_page(viewport={'width':1280,'height':970})
 p.set_default_timeout(8500);errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto((root/'Pip.html').as_uri())
 E=p.evaluate
 p.wait_for_function('ready&&!blocked')
 old=json.loads((root/'training'/'after-six-worlds.json').read_text())
 E('x=>{load(upgrade(x));save()}',old)
 def checkpoint(name):
  raw=E('JSON.stringify(packState(s))');(out/name).write_text(raw)
  return json.loads(raw)
 for cutoff in [96,200,259,263]:
  E('to=>{lessons8(M8(),to-M8().unit,s);save()}',cutoff)
  data=checkpoint('learned8.json' if cutoff==263 else f'phase8-{cutoff}.json')
  p.reload();p.wait_for_function('ready&&!blocked')
  assert E('M8().unit')==cutoff
  assert E('M8().edges.length')==len(data['book']['edges'])
 assert all(old[k]==data[k] for k in ('brain','studio','school','language','discovery','inquiry','hybrid'))
 report={}
 for key,rows in [('stories',stories),('math',[(q,'Розв’язати задачу',str(a))for q,a in tasks])]:
  answers=E('rows=>rows.map(([t,q])=>answer8(M8(),t,q)?.value||null)',rows)
  failures=[{'text':t,'question':q,'expected':v,'got':z} for (t,q,v),z in zip(rows,answers) if v!=z]
  report[key]={'n':len(rows),'correct':len(rows)-len(failures),'misses':failures}
  print(key,report[key],flush=True)
 report['graph']=E("""()=>{
 const m=structuredClone(M8());
 const add=(a,r,b)=>{teachFact8(m,a,r,b);abstract8(m)};
 add('зумі','збирає','росинки');add('паві','збирає','росинки');
 const id=list8(m,'зумі','є').find(i=>list8(m,'паві','є').includes(i));if(id==null)throw Error('no group');
 alias8(m,id,'збирачі росинок');add(id,'живе','на світанковому лузі');
 add('лумі','збирає','росинки');
 const found=list8(m,'лумі','живе').map(i=>word8(m,i));
 if(answer8(m,'','Де живе лумі?')?.value!=='на світанковому лузі')throw Error('query');
 if(!found.includes('на світанковому лузі'))throw Error('inheritance');
 add('збирачі росинок','має','ліхтарик');add('сторож','має','ліхтарик');
 if(!list8(m,id,'є').some(i=>list8(m,'сторож','є').includes(i)))throw Error('nested grouping');
 const removed=find8(m,'лумі');m.edges=m.edges.filter(e=>!(e[0]===removed&&e[3]==='власний урок'));abstract8(m);
 if(list8(m,'лумі','живе').length)throw Error('stale membership');
 return {id,label:word8(m,id),transferred:found,nested:true,retracted:true,
     groups:groupIds8(M8()).length,events:M8().tagged,links:M8().edges.length,nodes:M8().names.length}
 }""")
 print(report['graph'],flush=True)
 report['bridges']=E("""()=>['Яка форма колеса автомобіля?', 'Що спільного між літаком і птахом?', 'Скільки коліс у 6 автомобілів?', 'Скільки сторін має квадрат?'].map(q=>answer8(M8(),'',q))""")
 assert [a['value']for a in report['bridges']]==['коло','має крила','24','4']
 E("showCase8(3)");p.wait_for_function("photo8?.name==='автомобіль'")
 p.locator('#hints8 button').last.click();assert p.inner_text('#answer8 strong')=='12'
 E("""()=>{const c=document.createElement('canvas');c.width=c.height=200;const g=c.getContext('2d');g.fillStyle='#187abe';g.fillRect(35,35,130,130);return setImage8(c.toDataURL())}""")
 assert E("photo8.name")== 'квадрат'
 p.click('#teach8 summary');p.fill('#label8','лазурик');p.click('#imprint8 button')
 assert E('M8().imprints.length')==1
 p.reload();p.wait_for_function('ready&&!blocked');assert E('M8().imprints.length')==1
 p.set_viewport_size({'width':390,'height':844});assert E('document.body.scrollWidth<=innerWidth')
 assert not errors,errors
 (out/'reader-results.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
 print('Full cycle passed')
 browser.close()
