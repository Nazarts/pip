"""Reproduce the course, restart test and independent evaluation."""
import json, os, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent
out=Path(sys.argv[1] if len(sys.argv)>1 else 'reproduced-hybrid').resolve()
out.mkdir(exist_ok=True)
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or None)
 p=browser.new_page(viewport={'width':1280,'height':900})
 p.set_default_timeout(7000)
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.goto((root/'Pip.html').as_uri())
 p.wait_for_function('ready')
 old=json.loads((root/'training'/'discovery.json').read_text(encoding='utf-8'))
 p.evaluate('x=>{load(upgrade(x));save()}',old)
 def snap(name):
  raw=p.evaluate("JSON.stringify(packState(s))")
  (out/(name+'.json')).write_text(raw,encoding='utf-8')
  return json.loads(raw)
 initial=snap('before-hybrid')
 assert initial['version']==9 and p.evaluate('size7(s.hybrid.net)')==10
 for i in range(16):
  p.evaluate('()=>{s.hybrid=round7(db(),s.hybrid);save()}')
  if i in [1,7]:
   before=snap('hybrid-%02d'%(i+1))
   p.reload();p.wait_for_function('ready')
   assert p.evaluate('s.hybrid')==before['hybrid']
 final=snap('evolved')
 assert all(final[k]==old[k] for k in ('studio','brain','language','school','discovery'))
 p.evaluate("()=>{let a=newHybrid7();for(let i=0;i<generations7;i++)a=round7(db(),a);if(JSON.stringify(a)!==JSON.stringify(s.hybrid))throw Error('Resume mismatch')}")
 print([(q['kind'],q['width'],q['wrong']) for q in final['hybrid']['events']],flush=True)
 p.add_script_tag(path=str(root/'evaluation7.js'))
 p.evaluate('()=>{window.exam7=[evalFrames7(),evalFrames7(true)]}')
 results=[]
 for seed in (7331,3,19,37,123):
  r=p.evaluate('seed=>comparison7(db(),seed,...window.exam7)',seed)
  print(seed,[(k,v['width'],v['normal']['neural'],v['stress']['neural'],v['ms']) for k,v in r.items() if k!='seed'],flush=True)
  results.append(r)
  (out/'hybrid-results.json').write_text(json.dumps(results,indent=2))
 assert not errors,errors
 browser.close()
