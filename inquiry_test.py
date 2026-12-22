"""End-to-end autonomous runs, pause/resume, sensory and transfer checks."""
import os, json, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent
out=Path(sys.argv[1] if len(sys.argv)>1 else 'reproduced-inquiry').resolve()
out.mkdir(exist_ok=True)
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or None)
 p=browser.new_page(viewport={'width':1280,'height':960})
 p.set_default_timeout(6500)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto((root/'Pip_trained.html').as_uri()+'#explore')
 p.evaluate('x=>{load(upgrade(x));save()}',json.loads((root/'training'/'evolved.json').read_text()))
 p.wait_for_function('ready&&!blocked')
 E=p.evaluate
 p.click('#auto7')
 p.wait_for_function('s.inquiry.room.pending?.phase==="ask"')
 p.click('#auto7')
 saved=E('s.inquiry')
 p.reload();p.wait_for_function('ready&&!blocked')
 assert saved==E('s.inquiry') and not E('playing7')
 E('move7()')
 E('move7()')
 E('move7()')
 E('move7()')
 midway=E('s.inquiry')
 assert midway['room']['pending']['phase']=='repeat'
 p.reload();p.wait_for_function('ready&&!blocked')
 assert midway==E('s.inquiry')
 for _ in range(13): E('move7()')
 assert E('s.inquiry.room.links')==[0,1,2]
 assert E('maps7(s.inquiry.room.links).length')==1
 assert E('s.inquiry.totals.failed')>=1
 p.click('[data-use7="0"]')
 assert E("s.inquiry.room.presses[0]") == 3
 E("useLink7(0)")
 print("Pause/reload and button choice passed.",flush=True)
 report=E("""async()=>{
  const report=[],q=newInquiry7(),c=$('world7');
  for(let id=0;id<24;id++){
    q.room=blankRoom7(id);
    const obs=seeWorld7(q.room,c,db(),s.hybrid);
    if(obs.buttons.concat(obs.panels).some(t=>!t.label))throw Error('Missing badge');
    const start=q.totals.failed;
    for(let step=0;step<18;step++)await exploreStep7(q,c,db(),s.hybrid,s);
    validateInquiry7(q);
    if(q.room.links.includes(null))throw Error('Missing link');
    for(let j=0;j<3;j++){
     const key=q.room.links.indexOf(j);
     const v=probe7(q.room,c,key);
     if(v.changed.length!==1||v.changed[0]!==j)throw Error('Goal failed');
     if(!!q.facts[q.room.tracks[j]] && q.facts[q.room.tracks[j]].what!==objects7[obs.types[j]][0])throw Error('Binding error');
    }
    report.push({world:id+1,links:q.room.links,wrongPredictions:q.totals.failed-start,prototypes:Object.keys(q.facts).length});
    if(id===5)window.sixRooms7=structuredClone(q)
  }
  return {report,totals:q.totals,skill:q.skill,thirdPressGoals:report.length*3}
 }""")
 print(report['totals'],report['skill'],report['report'][-1],flush=True)
 (out/'inquiry-results.json').write_text(json.dumps(report,indent=2))
 E('()=>{s.inquiry=window.sixRooms7;nextWorld7()}')
 (out/'after-six-worlds.json').write_text(E("JSON.stringify(packState(s))"),encoding='utf8')
 p.reload();p.wait_for_function('ready&&!blocked')
 assert E('s.inquiry.totals.confirmed')==18
 p.click('#net7');p.click('#mistake7')
 guess=E('diagnose7(db(),s.hybrid,board7())')
 assert guess['best']!=guess['top'] and guess['best']>=0
 p.click('#practice7')
 assert E('s.hybrid.feedback.length')==1
 p.click('#add7')
 assert E("s.hybrid.labels.at(-1)")== 'heptagon'
 assert 'heptagon' in E("runTurn('What is this?')")['reply']
 p.reload();p.wait_for_function('ready&&!blocked')
 p.set_viewport_size({'width':390,'height':844})
 for t in ['search7','net7']:
  p.click('#'+t)
  assert E("document.body.scrollWidth<=innerWidth"),E("document.body.scrollWidth")
 p.on("dialog",lambda d:d.accept())
 p.click('#reset7');p.click('#run7')
 p.wait_for_function("s.hybrid.round>=2")
 p.click('#run7')
 saved=E('s.hybrid')
 p.reload();p.wait_for_function("ready&&!blocked")
 assert E('s.hybrid')==saved and not E('playing7')
 assert not errors,errors
 print('UI, memory and growth passed.')
 browser.close()
