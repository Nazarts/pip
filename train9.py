"""Train from Pip 0.8, compare equal seeds, check restarts and record exams."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os,sys,json
root=Path(__file__).resolve().parent
out=Path(sys.argv[1] if len(sys.argv)>1 else 'reproduced9').resolve()
out.mkdir(exist_ok=True)
def dump(name,obj):
 (out/name).write_text(json.dumps(obj,ensure_ascii=False,separators=(',',':')),encoding='utf8')
prior=json.loads((root/'training/learned8.json').read_text())
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or None)
 p=b.new_page(viewport={'width':1280,'height':1000})
 p.set_default_timeout(10000);errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 E=p.evaluate
 p.goto((root/'Pip.html').as_uri()+'#world')
 p.wait_for_function('ready&&!blocked')
 def restore():E('v=>{load(upgrade(v));save()}',prior)
 restore()
 baseline=E("""()=>{const m=structuredClone(M8());m.selection.bonus=false;
 while(m.selection.round<cases9.length)step9(m);
 return m.selection}""")
 # One complete session without interrupts, then repeat with interrupted saving.
 target=E("""()=>{const m=structuredClone(M8());while(m.selection.round<cases9.length)step9(m);
 let h=s.hybrid;for(let i=0;i<6;i++)h=practice9(db(),h);
 return {net:h.net,labels:h.labels,choices:m.selection.history.map(v=>v.winner)} }""")
 for i in range(16):
  E('i=>{if(i<10)step9(M8());else s.hybrid=practice9(db(),s.hybrid);save()}',i)
  if i in (0,4,9,11,15):
   data=E('packState(s)')
   if i==9:dump('knowledge9.json',data)
   p.reload();p.wait_for_function('ready&&!blocked')
   assert E('M8().selection')==data['book']['selection']
   assert E('s.hybrid')==data['hybrid']
 final=E('packState(s)')
 assert final['hybrid']['net']==target['net']
 assert [h['winner'] for h in final['book']['selection']['history']]==target['choices']
 assert all(final[k]==prior[k]for k in ('inquiry','studio','school','brain','language','discovery'))
 assert final['book']['eye']==prior['book']['eye']
 dump('selected9.json',final)
 event=final['hybrid']['events'][-1]['release']
 challenger=json.loads(json.dumps(final))
 if not event['promoted']:
  h=challenger['hybrid']
  h['net'],h['alternate9']=h['alternate9'],h['net']
  h['manualOverride9']=True
 dump('challenger9.json',challenger)
 # Labels below are only used after all model choices. No targets are passed to race9.
 exam=[
 [('насічка, кільце, блакитний','так'),('широкий, насічка','ні'),('кільце, камінь','ні'),('залізний, кільце, насічка','так')],
 [('кільце, мідь, насічка','перша'),('кільце, цинк','друга'),('насічка, вовна','друга'),('кільце, насічка, граніт','перша')],
 [('міст, ставок, дощ','схід'),('сад, пагорб, ранок','схід'),('пагорб, ставок, ніч','захід'),('міст, сад, вечір','захід')],
 [('абажур, велюр','затишно'),('абажур, книга','затишно'),('крісло, меблі','звичайно'),('полиця, ложка','звичайно')],
 [('колесо, метал','перша'),('колесо, замок','перша'),('щогла, бухта','друга'),('крила, небо','друга')],
 [('ліловий, малий','до'),('ліловий, великий','ля'),('бурштиновий, круглий','до'),('бурштиновий, синій','ля')]]
 for f in [lambda a,b:a*b,lambda a,b:a*a+b*b,lambda a,b:a*a+b*b,lambda a,b:a*b+a]:
  exam.append([(str(a)+','+str(b),f(a,b))for a,b in [(12,15),(34,21),(0,23),(17,19)]])
 scores=[]
 for name,selection in [('bonus',final['book']['selection']),('plain',baseline)]:
  result=E("""({a,exam})=>a.routes.map((r,i)=>{
   const h=a.history[i],t=h.trials[h.winner];
   const rows=exam[i].map(([q,y])=>[parseRows9(q,r.numeric,false)[0][0],y]);
   return {goal:r.goal,kind:r.model.kind,id:r.model.id,hits:t.hits,n:h.check.length,
    exam:hits9(r.model,rows),total:rows.length,predictions:rows.map(([x,y])=>[eval9(r.model,x),y])}
  })""",dict(a=selection,exam=exam))
  scores.append(dict(policy=name,cases=result))
  print(name,[a['kind'] for a in result],sum(v['exam'] for v in result),flush=True)
 assert scores[0]['cases'][0]['id']==scores[0]['cases'][1]['id']
 assert E("answer8(M8(),'','кількість плиток 6,8').value")== '100'
 assert E("""()=>{const m=M8(),a=m.names.length;abstract8(m);abstract8(m);return a===m.names.length}""")
 assert E("""()=>{const m=M8(),old=m.selection.history.length;try{submit9(m,'новий',[[[2,3],7],[[1,2],6],[[1,3],9]],[[[1,2],6],[[5,6],8]],true)}catch(e){return old===m.selection.history.length}return false}""")
 # Frozen candidate always reproduces the parent. No impairment of old validation accuracy allowed.
 assert all(t['oldErrors']<=t['trials'][0]['oldErrors'] and t['hardErrors']<=t['trials'][0]['hardErrors'] for t in final['hybrid']['events'][-6:])
 p.add_script_tag(content=(root/'evaluation7.js').read_text().replace('319555:294713','4841917:10052783'))
 metrics=E("""([previous,challenger])=>{const normal=evalFrames7(),stress=evalFrames7(true);
 const run=h=>({width:h.net.w.length,params:size7(h.net),normal:score7(db(),h,normal),stress:score7(db(),h,stress)});
 return {previous:run(previous),challenger:run(challenger),selected:run(s.hybrid)}}""",[prior['hybrid'],challenger['hybrid']])
 for key in ('normal','stress'):
  assert event[key]==[metrics[k][key]['neural'] for k in ('previous','challenger')]
  assert metrics['selected'][key]['neural']>=metrics['previous'][key]['neural']
 print([(k,v['width'],v['normal']['neural'],v['stress']['neural']) for k,v in metrics.items()],flush=True)
 dump('selection-results.json',dict(arms=scores,vision=metrics))
 assert not errors,errors
 b.close()
