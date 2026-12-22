"""Teach output skills using the two open paths and two file demonstrations.
Run with python3 language_test.py reproduced-language. No network needed.
"""
import os,sys,json,base64
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent
out=Path(sys.argv[1] if len(sys.argv)>1 else 'reproduced-language')
out.mkdir(exist_ok=True)
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or None)
 p=browser.new_page(viewport={'width':1280,'height':900},reduced_motion='reduce')
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)));p.set_default_timeout(4500)
 p.goto((root/'Pip.html').as_uri()+'#language');p.wait_for_function('ready')
 source=json.loads((root/'training'/'geometry.json').read_text(encoding='utf-8'))
 def reset():
  p.evaluate('x=>{load(upgrade(x));save()}',source)
 def snapshot(name):
  (out/name).write_text(p.evaluate("JSON.stringify(packState(s))"),encoding='utf-8')
 def send(text):
  p.fill('#prompt4',text);p.press('#prompt4','Enter')
  return p.evaluate('lang().history[0]')
 reset()
 assert send('Draw a square.')['role']=='Clarification'
 p.click('#course4');p.click('[data-skill="language"]')
 assert send('Draw a square.')['role']=='Command'
 assert not p.evaluate('lang().history[0].ok')
 assert send('Is it a square?')['reply'].startswith('Yes.')
 assert not p.evaluate('lang().files.length')
 assert not send('Create test.txt')['ok']
 p.click('#teacher4');p.select_option('#kind4','pen')
 raw=json.loads(p.input_value('#sample4'));raw[0]['packets'][0][1]+=23
 p.fill('#sample4',json.dumps(raw));p.click('#train4 button')
 assert p.inner_text('#trainErr4') and not p.evaluate('lang().hand')
 p.click('#close')
 reset();p.click('#course4');p.click('#all4')
 report={'training':p.evaluate("({patterns:lang().patterns.length,pen_demo_points:handDemos.map(x=>x.route.length),files:fileDemos.length})")}
 snapshot('before-output.json')
 # Start the hand test from an empty sheet, with no example contours in the gallery.
 p.evaluate("db().scene.points=[];refreshGeo()")
 assert not p.evaluate('db().memories.length')
 t=send('Draw a blue square.')
 assert t['ok'] and [x[0] for x in t['out']]==['sheet','move','down','move','move','move','move','up','say'],t
 snapshot('language.json')
 print(t,flush=True)
 old=p.evaluate('db().scene')
 assert send('Is it a square?')['role']=='Question'
 assert not p.evaluate('db().memories.length')
 assert send('It is a square.')['role']=='Statement'
 assert p.evaluate('db().memories.length')==1
 assert send('It is a square.')['out'][0][0]=='say'
 assert send('This is a circle.')['out'][0][0]=='say'
 assert p.evaluate('db().memories.length')==1 and p.evaluate('db().scene')==old
 assert send('A nelo is a rectangle with equal sides.')['role']=='Definition'
 assert p.evaluate('db().scene')==old
 assert send('Is every nelo a square?')['reply'].startswith('Yes')
 assert send('Draw a purple nelo.')['ok']
 assert 'nelo' in send('What is this?')['reply']
 assert send('Draw a line')['ok']
 assert not send('Is it a square?')['ok']
 # Score successful pen movement plus the independent pixel check. Repeat across colors.
 counts={}
 for shape in ['triangle','quadrilateral','rectangle','rhombus','square','pentagon','hexagon','octagon','equilateral triangle','regular hexagon','circle']:
  counts[shape]=0
  for ink in ['blue','yellow','red','green','purple']:
   turn=send('Draw a '+ink+' '+shape)
   assert turn['ok'],turn
   assert turn['out'][1][1:]==turn['out'][-3][1:]
   assert p.evaluate("ink=>readPaint(s.brain,reading.rgb).includes(ink)",ink)
   counts[shape]+=1
 report['draw_and_check']=counts
 assert send('Намалюй синій квадрат')['ok']
 assert not send('Etch a circle.')['ok']
 p.click('#teacher4');p.fill('#first4','Etch a triangle.');p.fill('#second4','Etch a rectangle.');p.click('#train4 button')
 t=send('Etch a circle.')
 assert t['ok'] and sum(x[0]=='move' for x in t['out'])==65,t
 p.once('dialog',lambda d:d.accept())
 p.click('#course4');p.click('#forgetPen4')
 assert send('Is it a circle?')['reply'].startswith('Yes')
 assert not send('Etch a square.')['ok']
 p.click('#teacher4');p.select_option('#kind4','pen');p.click('#train4 button')
 assert send('Etch a square.')['ok']
 # Check an independent, deliberately asymmetric contour. No regular template will fit.
 p.click('#conceptTab')
 png=p.evaluate("""()=>{const c=document.createElement('canvas');c.width=640;c.height=380;
 const g=c.getContext('2d');g.beginPath();for(const q of [[90,150],[225,60],[430,102],[505,300],[150,290]])g.lineTo(...q);
 g.fillStyle='#2350a0';g.fill();return c.toDataURL()}""")
 p.locator('#picture').set_input_files({'name':'fin.png','mimeType':'image/png','buffer':base64.b64decode(png.split(',')[1])})
 p.wait_for_function('heldImage')
 p.click('#imageRule');p.fill('#proposed',p.input_value('#proposed').replace('new shape','fin'));p.click('#proposal button')
 p.evaluate('window.sample=structuredClone(reading.points)')
 p.click('#languageTab');assert send('Copy this.')['ok']
 assert send('Draw a circle.')['ok']
 assert send('Draw a green fin.')['ok']
 err=p.evaluate('Math.max(...sample.map(v=>Math.min(...reading.points.map(w=>len(v,w)))))')
 assert err<5,err
 report['image_recall_max_corner_error_px']=round(err,2)
 for t in ['Do not draw a triangle','Draw a square?','Please erase the board','Create ../outside.txt','Create bad.sh','Draw a unicorn','It is an unknown']:
  assert not send(t)['ok'],t
 assert not p.evaluate('lang().files.length')
 p.evaluate("window.addEventListener('pip:output',e=>window.received=e.detail)")
 assert send('Say Hello!')['reply']=='Hello!'
 t=send('Create a file named Hello.txt containing Hello, Pip!')
 assert t['ok'] and t['out'][0]==['create','Hello.txt','Hello, Pip!'],t
 assert p.evaluate('received.out[0]')==t['out'][0]
 assert not send('Create hello.txt')['ok']
 p.reload();p.wait_for_function('ready')
 assert p.evaluate("lang().files[0].body")=='Hello, Pip!'
 p.click('#files4')
 with p.expect_download() as download:
  p.click('[data-file="0"]')
 assert download.value.path().read_text()=='Hello, Pip!'
 p.click('#close')
 assert send('Etch a hexagon.')['ok']
 assert not errors,errors
 report['integration']='Passed cold start, role separation, new name, new verb, lost and restored motor skill, image recall, output event, text download, reload and rejection checks.'
 (out/'language-results.json').write_text(json.dumps(report,indent=2),encoding='utf-8')
 print(report)
 browser.close()
