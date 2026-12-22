"""Train a new softmax layer on natural photographs with a frozen feature extractor.
Usage: python3 train_photos.py path-to-cache. Requires dependencies listed in README.
"""
import io, sys, json, glob, hashlib, base64, zipfile, tarfile, subprocess
from pathlib import Path
import numpy as np
import pyarrow.parquet as pq
from PIL import Image
from ai_edge_litert.interpreter import Interpreter
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import confusion_matrix
cache=Path(sys.argv[1]);cache.mkdir(exist_ok=True,parents=True)
out=Path(__file__).resolve().parent/'course8'
sources={
 'train.parquet':'https://huggingface.co/datasets/tanganke/stl10/resolve/main/data/train-00000-of-00001.parquet',
 'test.parquet':'https://huggingface.co/datasets/tanganke/stl10/resolve/main/data/test-00000-of-00001.parquet',
 'mob.tgz':'https://storage.googleapis.com/download.tensorflow.org/models/mobilenet_v1_2018_08_02/mobilenet_v1_0.25_224.tgz',
 'weather.zip':'https://huggingface.co/datasets/davidshableski/weatherimages/resolve/main/Data.zip'
}
for f,url in sources.items():
 if not (cache/f).exists():subprocess.run(['curl','-fLsS',url,'-o',str(cache/f)],check=True)
with tarfile.open(cache/'mob.tgz') as tg:
 raw=tg.extractfile(next(t for t in tg if t.name.endswith('.tflite'))).read()
m=Interpreter(model_content=raw,num_threads=1,experimental_preserve_all_tensors=True)
m.allocate_tensors()
def flat(a):
 return base64.b64encode(np.array(a,dtype='<f4').tobytes()).decode()
layers=[]
for op in m._get_ops_details():
 if op['op_name']=='AVERAGE_POOL_2D':break
 i,w,b=op['inputs']
 layer=m.get_tensor(w);bias=m.get_tensor(b)
 x=m.get_tensor(i).shape[1];z=m.get_tensor(op['outputs'][0]).shape[1]
 layers.append(dict(step=x//z,ch=len(bias),w=flat(layer),b=flat(bias)))
assert len(layers)==27
(out/'lens.json').write_text(json.dumps(layers,separators=(',',':')))
def features(pix):
 x=np.array(pix.resize((224,224),Image.Resampling.BILINEAR),np.float32)/127.5-1
 m.set_tensor(88,x[None]);m.invoke()
 return m.get_tensor(27).reshape(-1)
def stream():
 for fold in ['train','test']:
  row=0
  for batch in pq.ParquetFile(cache/(fold+'.parquet')).iter_batches(200):
   for r in batch.to_pylist():
    yield (fold,r['label'],r['image']['bytes'],fold+'-'+str(row))
    row+=1
 r=np.random.default_rng(785)
 with zipfile.ZipFile(cache/'weather.zip') as z:
  for label,f in enumerate(['cloudy','rainy','sunny','sunrise','snowy'],10):
   filelist=sorted(t for t in z.namelist() if '/'+f+'/' in t and t.lower().endswith(('.jpg','.jpeg','.png')))
   r.shuffle(filelist)
   for i,t in enumerate(filelist):
    yield ('test' if i%5==0 else 'train', label, z.read(t),t.split('/')[-1])
records=[];fingerprints=set();gallery=[[] for _ in range(15)]
for fold,label,data,source in stream():
 im=Image.open(io.BytesIO(data)).convert('RGB')
 # Put exact pixel duplicates in only one partition. Preserve official object split.
 sig=hashlib.sha256(im.tobytes()).digest()
 if sig in fingerprints:continue
 fingerprints.add(sig)
 if fold=='train' and len(gallery[label])<12:
  gallery[label].append((source,data))
 records.append((fold,label,source,features(im)))
 if len(records)%2500==0:print('encoded',len(records),flush=True)
X=np.array([r[3] for r in records],np.float64)
X/=np.maximum(1e-8,np.linalg.norm(X,axis=1)[:,None])
Y=np.array([r[1] for r in records]);train=np.array([r[0]=='train' for r in records])
np.savez(cache/'vectors.npz',X=X,Y=Y,train=train)
print('counts',np.bincount(Y[train]),np.bincount(Y[~train]),flush=True)
np.savez(cache/'gallery.npz',g=np.array(gallery,dtype=object))
# Four cumulative stages. Regularization is fixed in advance. No tuning on tests.
indices=[np.random.default_rng(44+i).permutation(np.flatnonzero(train&(Y==i)))for i in range(15)]
stages=[]
for limit in [8,32,128,500]:
 use=np.concatenate([g[:limit] for g in indices])
 classifier=LogisticRegression(max_iter=300,C=10,tol=1e-6,class_weight='balanced')
 classifier.fit(X[use],Y[use])
 pred=classifier.predict(X[~train])
 result=confusion_matrix(Y[~train],pred,labels=np.arange(15))
 print('fit',len(use),np.trace(result),result.sum(),np.diag(result),flush=True)
 centers=np.stack([X[g[:limit]].mean(axis=0) for g in indices]);centers/=np.linalg.norm(centers,axis=1)[:,None]
 stages.append(dict(centers=flat(centers),samples=len(use),w=flat(classifier.coef_),b=flat(classifier.intercept_),matrix=result.tolist()))
(out/'photo-steps.json').write_text(json.dumps(stages,separators=(',',':')))
(out/'photo-results.json').write_text(json.dumps({'sources':sources,'counts':np.bincount(Y[train]).tolist(),'checkpoints':[{k:t[k] for k in ['samples','matrix']} for t in stages]},indent=2))
# Only a small classroom collection is embedded. The test set is never bundled.
album=[]
for label,rows in enumerate(gallery):
 group=[]
 for source,data in rows:
  im=Image.open(io.BytesIO(data)).convert('RGB')
  im.thumbnail((240,240))
  buf=io.BytesIO();im.save(buf,format='PNG' if label<10 else 'JPEG',quality=91)
  group.append(dict(ref=source,url='data:image/'+('png' if label<10 else 'jpeg')+';base64,'+base64.b64encode(buf.getvalue()).decode()))
 album.append(group)
(out/'album.json').write_text(json.dumps(album,separators=(',',':')))
