"""A pre-specified paired comparison. Scores are computed outside the browser.
Each problem presents seven binary attributes. Both arms receive identical rows.
The fits and labels of earlier problems cannot enter later ones.
"""
import os,json,random,itertools,collections,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent
rng=random.Random(76483)
inputs=list(itertools.product(range(2),repeat=7))
cases=[]
for family in ('one','and','xor','majority','noise'):
 for replica in range(80):
  i,j,k=rng.sample(range(7),3)
  def truth(x):
   return {'one':x[i],'and':x[i]&x[j],'xor':x[i]^x[j],
           'majority':int(x[i]+x[j]+x[k]>=2),'noise':rng.randrange(2)}[family]
  rows=[([f'має=ознака{a}{v}' for a,v in enumerate(x)],'так' if truth(x) else 'ні') for x in inputs]
  while True:
   rng.shuffle(rows)
   if len(set(y for _,y in rows[:10]))==2:break
  cases.append((family,rows[:10],rows[10:16],rows[16:]))
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or None)
 p=b.new_page()
 p.goto((root/'Pip.html').as_uri())
 p.wait_for_function('ready&&!blocked')
 stats={}
 for family,train,check,test in cases:
  pair=p.evaluate("""({train,check,probe})=>{
   const m=blank8();
   return [true,false].map(flag=>{
    const t=race9(m,train,check,false,flag),v=t.model;
    return {kind:v.kind,pred:probe.map(x=>eval9(v,x))}
   })
  }""",dict(train=train,check=check,probe=[x for x,_ in test]))
  row=stats.setdefault(family,collections.Counter())
  row['tasks']+=1
  row['test_items']+=len(test)
  hits=[]
  for arm,v in zip(['bonus','plain'],pair):
   row[arm+'_new']+=int(v['kind']=='create')
   h=sum(a==y for a,(_,y) in zip(v['pred'],test))
   row[arm+'_hits']+=h
   hits.append(h)
  row['bonus_won' if hits[0]>hits[1] else 'plain_won' if hits[1]>hits[0] else 'tied']+=1
 b.close()
print(stats)
Path(sys.argv[1] if len(sys.argv)>1 else 'sweep9.json').write_text(json.dumps(stats,indent=2))
