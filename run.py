"""Pip local launcher. Standard library only. Keep the terminal open while using Pip."""
import argparse
import json
import os
import re
import threading
import webbrowser
from pathlib import Path
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from http.client import HTTPConnection

ROOT = Path(__file__).resolve().parent
LOCK = threading.Lock()


def plan(data):
    """Ollama picks only lesson IDs, never supplies executable code or test results."""
    name = data.get("model", "")
    if not re.fullmatch(r"[a-zA-Z0-9_./:-]{1,128}", name):
        raise ValueError("Invalid model name")
    choices = data["choices"]
    if not choices or not all(type(i) is int and 0 <= i < 30 for i in choices):
        raise ValueError("No valid choices")
    prompt = ("Plan up to four distinct lessons for a beginning learner. Choose only from "
              "the allowed zero-based IDs. The index in the skills list is its ID. "
              "Favor unfamiliar skills, previous mistakes and a mix of nouns, colors and actions. "
              "Return JSON with plan, an array of IDs.\n" +
              json.dumps({k: data[k] for k in ("choices", "skills", "language")},ensure_ascii=False))
    schema = {"type":"object","properties":{"plan":{"type":"array","minItems":1,
              "maxItems":min(4,len(choices)), "items":{"type":"integer","enum":choices}}},"required":["plan"]}
    body = {"model":name, "stream":False, "format":schema, "options":{"temperature":0},
            "messages":[{"role":"user","content":prompt}]}
    client = HTTPConnection("127.0.0.1",11434,timeout=55)
    try:
        client.request("POST","/api/chat",json.dumps(body),{"Content-Type":"application/json"})
        result = client.getresponse()
        if result.status != 200:
            raise ValueError("Ollama error")
        answer = json.loads(result.read(1000000))["message"]["content"]
        ids = json.loads(answer)["plan"]
        return list(dict.fromkeys(i for i in ids if type(i) is int and i in choices))[:4]
    finally:
        client.close()


def ask(data):
    """A local language tutor receives only descriptions, never simulator state."""
    name = data.get("model","")
    if not re.fullmatch(r"[a-zA-Z0-9_./:-]{1,128}", name):
        raise ValueError("Invalid model")
    visible = {k:data[k] for k in ("question","appearance","device","devices","button")}
    if len(json.dumps(visible)) > 6000:
        raise ValueError("Question too long")
    schema = {"type":"object","properties":{
        "what":{"type":"string"},"use":{"type":"string"},
        "device":{"type":"integer","enum":[1,2,3]}},
        "required":["what","use","device"]}
    body = {"model":name,"stream":False,"keep_alive":"30m","format":schema,
            "options":{"temperature":0.15,"num_predict":240},
            "messages":[{"role":"system","content":
                "Ти вчитель у лабораторії. Відповідай українською. what — коротка назва "
                "предмета appearance, use — його призначення та видима зміна одним реченням. "
                "device — твоя здогадка, яким пристроєм керує кнопка з позначкою button. "
                "Ти не знаєш з’єднань. Порадь номер для експерименту за видимими ознаками."},
                {"role":"user","content":json.dumps(visible,ensure_ascii=False)}]}
    client=HTTPConnection("127.0.0.1",11434,timeout=100)
    try:
        client.request("POST","/api/chat",json.dumps(body),{"Content-Type":"application/json"})
        response=client.getresponse()
        if response.status!=200:
            raise ValueError("Ollama error")
        answer=json.loads(json.loads(response.read(1000000))["message"]["content"])
        if type(answer["device"]) is not int or answer["device"] not in [1,2,3]:
            raise ValueError("Invalid guess")
        for field,limit in [("what",64),("use",320)]:
            if not isinstance(answer[field],str) or not 0<len(answer[field].strip())<=limit:
                raise ValueError("Invalid text")
        return {k:answer[k] for k in ("what","use","device")}
    finally:
        client.close()


def read_state():
    return json.loads(STATE.read_text(encoding="utf-8")) if STATE.exists() else None


def write_state(data):
    temp = STATE.with_suffix(".tmp")
    with temp.open("w",encoding="utf-8") as f:
        json.dump(data,f,ensure_ascii=False,allow_nan=False)
        f.flush()
        os.fsync(f.fileno())
    os.replace(temp,STATE)


class Local(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def reply(self, code, data, mime="application/json"):
        content = data if isinstance(data,bytes) else json.dumps(data).encode()
        self.send_response(code)
        self.send_header("Content-Type",mime)
        self.send_header("Content-Length",str(len(content)))
        self.send_header("Cache-Control","no-store")
        self.send_header("X-Frame-Options","DENY")
        self.end_headers()
        try:
            self.wfile.write(content)
        except (BrokenPipeError,ConnectionResetError):
            pass

    def do_GET(self):
        if self.headers.get("Host") != HOST:
            return self.reply(403,{})
        if self.path == "/":
            html=(ROOT/"Pip.html").read_bytes().replace(b"<head>", b'<head><meta name="pip-local">',1)
            self.reply(200,html,"text/html; charset=utf-8")
        elif self.path == "/state":
            try:
                with LOCK:
                    self.reply(200,read_state())
            except (OSError,ValueError):
                self.reply(500,{"error":"Check state.json"})
        else:
            self.reply(404,{})

    def do_POST(self):
        if (self.headers.get("Host")!=HOST or self.headers.get("Origin")!="http://"+HOST
                or self.headers.get_content_type()!="application/json"):
            return self.reply(403,{})
        try:
            n=int(self.headers["Content-Length"])
            if not 0<n<=2000000:
                return self.reply(413,{})
            data=json.loads(self.rfile.read(n))
            if self.path=="/ask":
                try:
                    return self.reply(200,ask(data))
                except Exception:
                    return self.reply(502,{"error":"Local tutor unavailable or returned invalid fields."})
            if self.path=="/teacher":
                try:
                    answer=plan(data)
                    return self.reply(200,{"plan":answer})
                except Exception:
                    return self.reply(502,{"error":"Could not get a plan. Check local Ollama and the installed model, or use the built-in tutor."})
            if self.path!="/state":
                return self.reply(404,{})
            if data.get("version")!=9 or type(data.get("updated")) is not int or not isinstance(data.get("brain"),dict):
                return self.reply(400,{})
            with LOCK:
                current=read_state()
                if int(self.headers["X-Pip-Revision"])!=(current or {}).get("updated",0):
                    return self.reply(409,{})
                write_state(data)
            self.reply(200,{"ok":True})
        except (ValueError,TypeError,AttributeError,KeyError):
            self.reply(400,{})
        except OSError:
            self.reply(500,{"error":"Cannot write checkpoint"})


if __name__=="__main__":
    arg=argparse.ArgumentParser(description="Run Pip on this computer.")
    arg.add_argument("--port",type=int,default=8765)
    arg.add_argument("--no-browser",action="store_true")
    arg.add_argument("--state",type=Path,default=ROOT/"state.json",help="Checkpoint to open and update")
    opts=arg.parse_args()
    STATE=opts.state.resolve()
    if STATE.suffix.lower()!=".json":
        arg.error("Choose a .json checkpoint")
    HOST="127.0.0.1:"+str(opts.port)
    with ThreadingHTTPServer(("127.0.0.1",opts.port),Local) as server:
        print("Open http://"+HOST+"  |  Saving to",STATE,flush=True)
        if not opts.no_browser:
            webbrowser.open("http://"+HOST)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
