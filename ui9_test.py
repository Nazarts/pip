"""Run actual controls on the portable checkpoint and exercise save/resume."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or None)
 p=b.new_page(viewport={'width':1280,'height':1020})
 p.set_default_timeout(6500)
 errors=[]
 p.on('pageerror',lambda err:errors.append(str(err)))
 p.on('dialog',lambda d:d.accept())
 p.goto(Path(__file__).with_name('Pip_trained.html').resolve().as_uri())
 p.wait_for_function('ready&&!blocked')
 E=p.evaluate
 assert p.is_visible('#lab9')
 assert E("history9().length===10")
 p.click('#link9')
 p.wait_for_function("document.querySelector('#path8').textContent.includes('насічка')")
 print(p.inner_text('#path8')[:150])
 p.click('#selectTab')
 p.click('#history9 [data-pos="7"]')
 p.fill('#x9','6, 8')
 p.click('#try9 button')
 assert '100' in p.inner_text('#answer9')
 p.click('#cold9')
 assert E('history9().length===16') and not p.is_visible('#run9')
 p.click('#history9 [data-pos="3"]')
 assert '3 → 2' in p.inner_text('#why9')
 p.click('#neural9')
 assert '320' in p.inner_text('#why9')
 p.click('#custom9')
 p.click('#fit9')
 assert not p.is_visible('#dialog'),p.inner_text('#err9')
 p.fill('#x9','печатка, великий, малиновий')
 p.press('#x9','Enter')
 assert 'так' in p.inner_text('#answer9')
 p.reload()
 p.wait_for_function("ready&&!blocked")
 assert E("history9().length===11")
 p.uncheck('#bonus9')
 p.click('#reset9')
 p.click('#run9')
 p.wait_for_function('session9().round>=2')
 p.click('#run9')
 n=E("session9().round")
 assert 2<=n<10
 p.reload()
 p.wait_for_function('ready&&!blocked')
 assert E("session9().round")==n
 assert E("session9().routes[0].model.kind")== 'direct'
 p.set_viewport_size({'width':375,'height':800})
 assert E('document.documentElement.scrollWidth<=375')
 assert not errors,errors
 print('Passed browser controls, graph, formula, checkpoint, pause and resume.')
 b.close()
