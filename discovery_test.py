"""Train a fresh Discovery worker. The legacy checkpoint stays on the page.
Run with python3 discovery_test.py reproduced-discovery
"""
import json,sys,os,subprocess,random
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent
out=Path(sys.argv[1] if len(sys.argv)>1 else 'reproduced-discovery').resolve()
out.mkdir(exist_ok=True)
report={}
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or None)
 p=b.new_page(viewport={'width':1280,'height':880})
 p.set_default_timeout(5000)
 errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto((root/'Pip.html').as_uri()+'#discovery')
 p.wait_for_function('ready')
 old=json.loads((root/'training'/'grade-3.json').read_text(encoding='utf-8'))
 p.evaluate('x=>{load(upgrade(x));save()}',old)
 assert p.evaluate("phase6()===0 && s.school.done===56")
 assert not p.evaluate("runTurn('8 times 3')")['ok']
 # Restore the original language history after the pre-test.
 p.evaluate('x=>{load(upgrade(x));save()}',old)
 def checkpoint(filename):
  raw=p.evaluate("JSON.stringify(packState(s))")
  (out/filename).write_text(raw,encoding="utf-8")
  p.reload();p.wait_for_function('ready')
  assert p.evaluate("s.discovery")==json.loads(raw)['discovery']
 checkpoint('before-discovery.json')
 phases=['before-discovery','comparison','joining','removal','recurrence','discovery']
 for i in range(16):
  oldphase=p.evaluate('phase6()')
  if oldphase==5:break
  p.evaluate("stepDiscovery6(true)")
  phase=p.evaluate('phase6()')
  if phase!=oldphase:checkpoint(phases[phase]+'.json')
 assert phase==5
 result=p.evaluate('structuredClone(s.discovery)')
 m=result['mind']
 assert m['sensor']==dict(index=0,words=['fewer','equal','more'])
 assert len(m['actions'][0])==len(m['actions'][1])==3
 assert p.evaluate('s.school')==old['school']
 assert p.evaluate('packState(s).brain')==old['brain']
 assert p.evaluate('s.language')==old['language']
 assert p.evaluate('s.studio')==old['studio']
 (out/'learner.json').write_text(json.dumps(m,ensure_ascii=False,indent=2))
 report['lesson_log']=result['log']
 report['discovery']=m['study']
 print(m['study'],flush=True)
 # Held-out stimuli. The worker receives RGBA pixels. The Python assertions
 # below are the scoring oracle, outside the learner.
 pairs=p.evaluate("""async ()=>{
  const out=[];
  for(let i=0;i<=16;i++)for(let j=0;j<=16;j++){
   const images=images6([card6(i,0,i+j+3),card6(j,0,i+j+5,2)]);
   const run=op=>request6('pictures',{op,images});
   out.push([i,j,(await run('compare')).word,(await run(0)).trace?.value,(await run(1)).trace?.value??null])
  }
  return out;
 }""")
 for i,j,word,join,lift in pairs:
  assert word==('fewer' if j<i else 'more' if j>i else 'equal'),[i,j,word]
  assert join==i+j and lift==(i-j if i>=j else None),[i,j,join,lift]
 report['mixed_color_and_shape_pairs']=len(pairs)
 report['subtraction_underflow_correctly_declined']=sum(a<b for a,b,*_ in pairs)
 assert p.evaluate("""async()=>{const images=images6(pair6(comparisons6[0]));
  try{await request6('label',{images,word:'more'});return false}catch{return true}}""")
 seq=p.evaluate("""async()=>{
   let out=[];
   for(let n=1;n<=12;n++)for(let k=0;k<=12;k++){
    const images=images6(Array.from({length:n},(_,i)=>card6(k,0,i+1)));
    const z=await request6('pictures',{images,op:'sequence'});
    out.push([n,k,z.used,z.value])
   }
   return out
 }""")
 assert all(used and v==n*k for n,k,used,v in seq)
 report['equal_group_pixel_tests']=len(seq)
 assert p.evaluate('runTurn("What is 8 times 3?")')['reply'].startswith('24.')
 p.click('#vary6');p.wait_for_function("document.getElementById('badge6').textContent==='Fallback'")
 assert '13 objects' in p.inner_text('#solution6')
 p.click('[data-mode6="0"]');p.click('#label6');p.click('[data-label6="more"]')
 p.wait_for_function("document.getElementById('labelError6').textContent.length>0")
 p.click('#close')
 # Repeat the complete run with absolutely no grade-school state present.
 p.evaluate("""async()=>{load(fresh());for(let i=0;i<16&&phase6()<5;i++)await stepDiscovery6(true)}""")
 assert p.evaluate('s.school.done===0')
 assert p.evaluate('s.discovery.mind')==m
 report['same_discovery_when_old_school_blank']=True
 assert not errors,errors
 b.close()
# Re-run the inference core in Node with neither the application nor the
# original teacher loaded. No expected values are made available to search.
extra=json.loads(subprocess.check_output(['node',str(root/'verify6.cjs'),str(out/'learner.json')],text=True))
report.update(extra)
(out/'discovery-results.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
print({k:v for k,v in report.items() if k not in ['lesson_log','discovery']})
