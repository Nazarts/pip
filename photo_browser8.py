"""Small integration check of actual browser pixels on 10 reserved photo cases per output."""
from pathlib import Path
import base64,sys,os,json,io,zipfile,hashlib
import pyarrow.parquet as pq
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent
cache=Path(sys.argv[1]);bins=[[] for i in range(15)]
rng=np.random.default_rng(228)
for batch in pq.ParquetFile(cache/'test.parquet').iter_batches(250):
 for row in batch.to_pylist():bins[row['label']].append(row['image']['bytes'])
r=np.random.default_rng(785)
with zipfile.ZipFile(cache/'weather.zip') as z:
 seen=set()
 for label,f in enumerate(['cloudy','rainy','sunny','sunrise','snowy'],10):
  names=sorted(t for t in z.namelist() if '/'+f+'/' in t and t.lower().endswith(('.jpg','.jpeg','.png')))
  r.shuffle(names)
  for i,t in enumerate(names):
   data=z.read(t);digest=hashlib.sha256(Image.open(io.BytesIO(data)).convert('RGB').tobytes()).digest()
   if digest in seen:continue
   seen.add(digest)
   if i%5==0:bins[label].append(data)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv("CHROMIUM") or None)
 p=b.new_page();p.goto((root/'Pip_trained.html').as_uri()+'#world');p.wait_for_function("ready&&!blocked&&photo8")
 report=[]
 for j,bin in enumerate(bins):
  row=[]
  for i in rng.choice(len(bin),size=10,replace=False):
   data=bin[i];mime=Image.open(io.BytesIO(data)).get_format_mimetype()
   result=p.evaluate("""async url=>{await setImage8(url);return photos8.indexOf(photo8.name)}""",'data:'+mime+';base64,'+base64.b64encode(data).decode())
   row.append(result)
  report.append(row)
 print(sum(row.count(j) for j,row in enumerate(report)), 'of 150')
 (root/'training'/'browser-photos8.json').write_text(json.dumps(report))
 b.close()
