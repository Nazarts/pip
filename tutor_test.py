"""Local HTTP integration test with an intentionally misleading Ollama double."""
import json, os, threading, tempfile, shutil
from pathlib import Path
from http.server import ThreadingHTTPServer
from playwright.sync_api import sync_playwright
import run

calls=[]
delay=threading.Event()
class FakeOllama:
    def __init__(self,host,port,timeout):
        assert host=='127.0.0.1' and port==11434
    def request(self,method,path,body,headers):
        assert path=='/api/chat' and method=='POST'
        body=json.loads(body)
        data=json.loads(body['messages'][1]['content'])
        assert set(data)=={'appearance','question','device','devices','button'}
        assert body['model']=='pip-test' and body['keep_alive']=='30m'
        calls.append(data)
    def getresponse(self):
        self.status=200
        return self
    def read(self,_):
        delay.wait(5)
        content={'what':'Тестова назва','use':'Можлива помилка.','device':1}
        return json.dumps({'message':{'content':json.dumps(content)}})
    def close(self):
        pass

with tempfile.TemporaryDirectory() as tmp,sync_playwright() as pw:
    run.STATE=Path(tmp)/'memory.json'
    shutil.copyfile(run.ROOT/'training'/'evolved.json',run.STATE)
    run.HTTPConnection=FakeOllama
    srv=ThreadingHTTPServer(('127.0.0.1',0),run.Local)
    run.HOST='127.0.0.1:'+str(srv.server_port)
    thread=threading.Thread(target=srv.serve_forever,daemon=True)
    thread.start()
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or None,args=['--no-proxy-server'])
    p=browser.new_page();p.set_default_timeout(6000)
    p.goto('http://'+run.HOST+'/#explore')
    p.wait_for_function('ready&&!blocked')
    p.click('#mentor7');p.select_option('#planner','ollama')
    p.fill('#model','pip-test');p.click('#apply')
    p.click('#once7')
    with p.expect_request('**/ask'):
        p.click('#once7')
    p.click('#auto7')
    delay.set()
    p.evaluate('saving')
    p.reload();p.wait_for_function('ready&&!blocked')
    assert p.evaluate("s.inquiry.room.pending.phase==='ask'&&!playing7")
    p.evaluate("move7()")
    assert p.evaluate("s.inquiry.room.pending.hint===0 && s.inquiry.room.links.every(i=>i===null)")
    for i in range(4):p.evaluate('move7()')
    p.evaluate('saving')
    saved=json.loads(run.STATE.read_text())
    assert saved['inquiry']['room']['links']==[None,1,None]
    assert saved['inquiry']['totals']['confirmed']==1
    assert len(calls)>=1
    print('HTTP, pause during request, disk recovery, isolated hint and experimental correction OK.')
    browser.close();srv.shutdown();srv.server_close()
