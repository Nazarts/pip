"""Reproduce the geometry course and its measurements in a new browser profile.
Usage: python3 geometry_test.py reproduced
Pass an optional second argument to build on a different bilingual checkpoint.
"""
import json, os, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parent
out=Path(sys.argv[1]) if len(sys.argv)>1 else root/'reproduced'
out.mkdir(exist_ok=True)
src=Path(sys.argv[2]) if len(sys.argv)>2 else root/'training'/'round-090.json'
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or None)
    p=browser.new_page(viewport={'width':1340,'height':900})
    errors=[]
    p.on('pageerror',lambda err:errors.append(str(err)))
    p.set_default_timeout(5000)
    p.goto((root/'Pip.html').as_uri()+'#concepts')
    p.wait_for_function('ready')
    initial=json.loads(src.read_text(encoding='utf-8'))
    sizes=p.evaluate("""x=>{
      const bytes=v=>new TextEncoder().encode(JSON.stringify(v)).length;
      const before=bytes(x.brain),labelBytes=x.brain.words.concat(x.brain.joins)
        .reduce((n,w)=>n+new TextEncoder().encode(w.name).length,0);
      const vectors=x.brain.words.reduce((n,w)=>n+bytes(w.options[0]?.v),0);
      load(upgrade(x));save();
      return {before,labelBytes,vectors,after:bytes(packState(s).brain)};
    }""",initial)
    assert p.evaluate("db().nodes.length===1 && !db().memories.length")
    # Keep the checkpoint before adding geometry so the lessons can be replayed.
    def checkpoint(name):
        raw=p.evaluate("JSON.stringify(packState(s))")
        (out/name).write_text(raw,encoding='utf-8')
    checkpoint('before-geometry.json')
    # No visual input is used to install any of the ten definitions.
    p.evaluate("""()=>{for(let i=0;i<course.length;i++)runLesson(db(),i)}""")
    assert p.evaluate("!db().scene.points.length&&!db().memories.length")
    answers=p.evaluate("""()=>['Is every square a rectangle?','Is every rectangle a square?',
        'Is every square a rhombus?', 'Area of a square with side 7'].map(understand)""")
    assert [x.split('.')[0] for x in answers[:3]]==['Yes','No','Yes']
    assert '49 square units' in answers[3]
    score=p.evaluate("""()=>{
        let passed=0,rotations=0;
        for(const n of db().nodes.slice(1)){
          const rule=rulesFor(db(),n.id);
          for(let a=0;a<90;a+=3){
            rotations++;
            try{
              const pix=raster(synthesize(rule,a),steel);
              const m=seePixels(pix);
              if(verify(rule,m).every(t=>t.pass))passed++;
            }catch{}
          }
        }
        const exam=geometryExam(db());
        return {passed,rotations,quad_passed:exam.filter(x=>x.ok).length,quad_tests:exam.length};
    }""")
    assert score['passed']==score['rotations']==300 and score['quad_passed']==24,score
    p.evaluate("understand('Draw a blue square')")
    assert p.evaluate("readPaint(s.brain,reading.rgb).includes('синій')")
    p.evaluate("understand('Намалюй синій квадрат')")
    assert p.evaluate("selected().names[0]==='square' && db().memories.length===0")
    checkpoint('geometry.json')
    report={'memory_compact_json_bytes':sizes,'logical_answers':answers,'tests':score}
    print(json.dumps(report,ensure_ascii=False,indent=2),flush=True)
    assert p.evaluate('''()=>{
      const d=structuredClone(db());
      const n=define(d,'A tile is a quadrilateral with same size sides and 90 degree corners.');
      const test=rulesFor(d,n.id),target=rulesFor(d,named(d,'square').id);
      return implies(test,target)&&implies(target,test);
    }''')
    # Control: a new word with no dictionary entry must inherit the same rule.
    p.evaluate("understand('A nelo is a rectangle with equal sides.')")
    assert p.evaluate("classify(db(),reading).some(n=>n.names[0]==='square')")
    for phrase in ['A glorp is a missingparent with four sides.','A glorp is a triangle with four sides.',
                   'A glorp is a polygon with three right angles.']:
        assert p.evaluate("p=>{try{understand(p);return false}catch{return true}}",phrase)
    p.click('#rotate')
    assert p.inner_text('#match')=='Match'
    p.click('#remember');p.reload();p.wait_for_function('ready')
    assert p.evaluate('db().memories.length===1&&selected().names[0]==="nelo"')
    p.click('#gallery');p.locator('#thumbs button').first.click()
    assert p.inner_text('#match')=='Match'
    # Independent PNG made in a different canvas with no vertex data passed to Pip.
    png=p.evaluate("""()=>{
      const c=document.createElement('canvas');c.width=400;c.height=300;
      const g=c.getContext('2d');g.fillStyle='white';g.fillRect(0,0,400,300);
      g.fillStyle='#ce4260';g.fillRect(60,85,280,130);return c.toDataURL()
    }""")
    import base64
    p.locator('#picture').set_input_files({'name':'external.png','mimeType':'image/png',
      'buffer':base64.b64decode(png.split(',')[1])})
    p.wait_for_function('heldImage')
    assert p.inner_text('#match')=='Mismatch'
    assert p.evaluate("classify(db(),reading).some(n=>n.names[0]==='rectangle')")
    p.click('#imageRule')
    p.fill('#proposed',p.input_value('#proposed').replace('new shape','panel'))
    p.click('#proposal button')
    assert p.evaluate("selected().names[0]==='panel'&&db().memories.length===2")
    p.reload();p.wait_for_function('ready')
    assert p.evaluate("selected().names[0]==='panel'&&db().memories.length===2")
    p.click('#fromRule')
    assert p.inner_text('#match')=='Match'
    p.click('#nameAs');p.fill('#alias','tablo');p.click('#aliasForm button')
    p.evaluate("understand('Draw a green tablo')")
    assert p.evaluate("readPaint(s.brain,reading.rgb).includes('green')")
    # An unlabelled circle and an empty image exercise the round detector and rejection.
    assert p.evaluate("""()=>{
      const c=document.createElement('canvas');c.width=400;c.height=300;
      const g=c.getContext('2d',{willReadFrequently:true});
      let rejected=0,round=false;
      for(const blank of [true,false]){
        if(!blank){g.arc(190,160,102,0,Math.PI*2);g.fill()}
        try{round=!!seePixels(g.getImageData(0,0,400,300)).round}catch{rejected++}
      }
      return rejected===1&&round;
    }""")
    assert not errors,errors
    report['integration']='Passed alias transfer, invented concept, contradictions, rotation, PNG import, recall, image-to-concept, reloading and out-of-domain controls.'
    print(report['integration'])
    (out/'geometry-results.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
    browser.close()
