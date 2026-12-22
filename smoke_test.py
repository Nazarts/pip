import pathlib,subprocess,time,os,json,sys,tempfile
from playwright.sync_api import sync_playwright
os.chdir(pathlib.Path(__file__).resolve().parent)
os.environ['NO_PROXY']='localhost,127.0.0.1'
def launch(file):
 h=subprocess.Popen([sys.executable,'run.py','--no-browser','--port','8787','--state',str(file)],stdout=subprocess.PIPE)
 print(h.stdout.readline())
 return h
with tempfile.TemporaryDirectory() as tmp,sync_playwright() as pw:
 file=pathlib.Path(tmp)/'test.json'
 h=launch(file)
 try:
  p=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or None,args=['--no-proxy-server']).new_page(viewport={'width':1280,'height':900})
  p.set_default_timeout(4500)
  p.on('pageerror',lambda e:print(e))
  p.goto("http://127.0.0.1:8787")
  p.wait_for_function("ready");p.click('#toyTab')
  p.evaluate("saving")
  print(p.locator('#save').inner_text())
  p.on("dialog",lambda d:d.accept());p.click('#memory');p.locator('#file').set_input_files("training/round-090.json")
  p.wait_for_function("s.turns===90")
  p.evaluate('saving');p.reload();p.wait_for_function('s.turns===90');p.click('#toyTab')
  p.click('#command')
  def command(phrase):
      p.fill('#text',phrase);p.press('#text','Enter')
  command('lift yellow ball then slide red cube')
  assert p.evaluate('s.selected===0')
  p.wait_for_function('s.selected===4')
  command('підніми м’яч потім збільш зірка')
  p.wait_for_function('s.selected===2')
  command('lift м’яч then slide cube')
  p.wait_for_function('s.selected===4')
  command('left')
  assert 'Several' in p.inner_text('#say')
  p.click('#challenge');p.click('#allTests')
  assert p.inner_text('#report').count('30 / 30')==2
  p.click('#close')
  print('Bilingual two-action execution, ambiguous requests and test panel OK')
  p.select_option('#pace','950')
  p.click('#run');p.wait_for_function("s.turns>=93");p.click('#run');p.evaluate('saving')
  original=json.loads(file.read_text())
  p.wait_for_timeout(1300)
  assert not p.evaluate("running") and original==json.loads(file.read_text())
  h.terminate();h.wait();h=launch(file);p.reload()
  p.wait_for_function('ready')
  assert original['brain']==p.evaluate("packState(s).brain") and original['turns']==p.evaluate("s.turns")
  print('Stop and restart OK',original['turns'])
  p.click('#memory')
  with p.expect_download() as got:p.click('#export')
  assert json.loads(got.value.path().read_text())['brain']==original['brain']
  p.click('#reset');p.click('#toyTab')
  def teach(t):
      p.fill('#text',t);p.click('#form button')
  def place(f,c,x):
      p.click('#arrange')
      for d,i in enumerate((f,c,x)):
          p.click(f'[data-d="{d}"][data-i="{i}"]')
      p.click('#place')
  teach('dax wug')
  assert p.evaluate('s.brain.words.every(w=>!grounded(w))')
  p.click('#command');command('wug')
  assert 'several possible' in p.inner_text('#say')
  p.click('#teach')
  place(1,0,1);teach('flim dax')
  place(0,1,3);teach('wug zed')
  assert p.evaluate('s.brain.words.filter(grounded).length')==2
  p.click('#command');command('wug')
  assert p.evaluate('s.order[s.selected]===0')
  p.click('#teach')
  place(3,4,0);old=p.evaluate('s.brain.words')
  teach('newword wug')
  assert p.evaluate('s.brain.words')==old
  p.click('#shuffle');p.click('#command');command('wug')
  assert p.evaluate('s.order[s.selected]===0')
  p.click('#memory')
  p.locator('#file').set_input_files({'name':'bad.json','mimeType':'application/json','buffer':b'{}'})
  p.wait_for_function("document.getElementById('err').innerText.length>0")
  assert p.evaluate('s.brain.words[0].name')=='dax'
  print('Export, invented words, ambiguity, conflict handling, shuffle, invalid import OK')
  if len(sys.argv)>1:
      p.locator('#file').set_input_files(sys.argv[1])
      p.wait_for_function('s.brain.words.length===26')
      assert p.evaluate("s.brain.words.every(w=>w.source==='Imported')")
      p.click('#toyTab');p.click('#command');command('lift green ball')
      assert p.evaluate('s.order[s.selected]===0')
      print('v0.1 migration OK')
 finally:
  h.terminate(); h.wait()
