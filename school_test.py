"""Train through all four stages and evaluate outside the in-app answer keys.
Usage: python3 school_test.py reproduced-school
"""
import json,os,sys,random
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent
out=Path(sys.argv[1] if len(sys.argv)>1 else 'reproduced-school')
out.mkdir(exist_ok=True)
# Each group includes one unseen item per lesson, in lesson order.
checks=[
[('Count ● ● ● ● ● ● ●','7'),('What comes before 9?','8'),('Which is greater, 10 or 3?',10),('What comes before z?','y'),('Is o a vowel?','yes'),('Blend f i s h','fish'),('What color is a strawberry?','red'),('Odd one out train, cherry, bus','cherry'),('Opposite of near','far'),('Which sense uses the ears?','hearing'),('What comes after night?','morning'),('What comes before Monday?','sunday'),('Lion is below Bird. Where is Bird relative to Lion?','above'),('Next pattern sun rain rain sun rain rain','sun')],
[('Write nineteen in digits',19),('Six plus nine',15),('20 - 11',9),('8 tens and 5 ones',85),('Ben has 9 cars and gets 8 more. How many now?',17),('How many sides does a hexagon have?',6),('Does a pine need light?','yes'),('Does an owl have feathers?','yes'),('Word class of house','noun'),('Find the verb in The cat sleeps','sleeps'),('Find the adjective in A soft ball','soft'),('Sentence type The boy smiles.','statement'),('What is a grandmother?','grandparent'),('Where does a teacher work?','school')],
[('Write 671 in words','six hundred seventy one'),('6 groups of 7',42),('Half of 32',16),('What comes before May?','april'),('Convert 9 hours to minutes',540),('Convert 12 meters to centimeters',1200),('Convert 8 liters to milliliters',8000),('Plural of story','stories'),('Past tense of swim','swam'),('Ana finds a key in the shed. What does Ana find?','key'),('Where does a fox live?','forest'),('What comes after larva?','pupa'),('Where does paper come from?','wood pulp'),('Tom is older than Ada. Ada is older than Ben. Is Ben older than Tom?','no')],
[('9 times 7',63),('Share 42 among 7',6),('5/8 of 40',25),('5 boxes of 7 pens. I give away 6. How many are left?',29),('Perimeter of a 9 by 6 rectangle',30),('Area of a 9 by 4 rectangle',36),('Minutes from 23:50 to 00:15',25),('I pay 100 for 6 pens at 12 each. What change?',28),('What do flowers do?','help flowering plants reproduce'),('What does liquid water freeze into?','ice'),('Can strong sunlight lead to faster evaporation?','yes'),('Is Warsaw in Europe?','yes'),('Alex is in the library. Then he goes to the farm. Where is Alex now?','farm'),('Why does a whale need water?','whale → mammal → animal → living thing → water')]]
random.seed(515)
stress=[]
for i in range(25):
 a,b=random.randint(21,80),random.randint(2,19)
 stress.extend([(f'{a} + {b}',a+b),(f'{a} - {b}',a-b)])
 n,k,r=random.randint(3,10),random.randint(4,9),random.randint(1,3)
 stress.extend([(f'{n} times {k}',n*k),(f'{n*k} divided by {k}',n),(f'{n} bags of {k} pears. I give away {r}. How many are left?',n*k-r)])
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or None)
 p=browser.new_page(viewport={'width':1280,'height':860},reduced_motion='reduce')
 p.set_default_timeout(5500)
 errors=[];p.on('pageerror',lambda err:errors.append(str(err)))
 p.goto((root/'Pip.html').as_uri()+'#school');p.wait_for_function('ready')
 old=json.loads((root/'training'/'language.json').read_text(encoding='utf-8'))
 p.evaluate('x=>{load(upgrade(x));save()}',old)
 known=p.evaluate('syllabus.flatMap(u=>u.checks.map(x=>x[0].toLowerCase()))')
 assert not any(q.lower() in known for group in checks for q,_ in group)
 def evaluate(items):
  ans=p.evaluate("""items=>items.map(q=>{try{return schoolAnswer(s.school,q,db())?.value??null}catch{return null}})""",[x[0] for x in items])
  wrong=[dict(question=q,expected=str(a),actual=y) for (q,a),y in zip(items,ans) if str(a)!=y]
  return dict(passed=len(items)-len(wrong),total=len(items),misses=wrong)
 report={'baseline_school_interface':evaluate(sum(checks,[]))['passed'],'stages':[]}
 def checkpoint(name):
  data=p.evaluate('JSON.stringify(packState(s))')
  (out/name).write_text(data,encoding='utf-8')
  p.reload();p.wait_for_function('ready')
  assert p.evaluate('s.school')==json.loads(data)['school']
  return len(data.encode())
 checkpoint('before-school.json')
 for stage in range(4):
  p.evaluate("""()=>{for(let i=0;i<14;i++)s.school=teachNext5(s.school);
    view5();ask5(s.school.last)}""")
  if stage==3:p.evaluate("""ask5('4 bags of 5 apples. I give away 3. How many are left?')""")
  size=checkpoint(('foundations.json','grade-1.json','grade-2.json','grade-3.json')[stage])
  info=p.evaluate("""()=>({regular:assess5(s.school).passed,lessons:s.school.done,relations:s.school.facts.length,
     sequences:Object.keys(s.school.seq).length,rules:Object.keys(s.school.rules).length})""")
  info.update(bytes=size,transfer=evaluate(sum(checks[:stage+1],[])))
  print(info,flush=True);report['stages'].append(info)
 report['arithmetic_generated']=evaluate(stress)
 report['held_out_questions']=checks
 assert p.evaluate("sameData(packState(s).brain,JSON.parse("+json.dumps(json.dumps(old["brain"]))+"))")
 report['pixel_counting']=p.evaluate("""()=>{
  let passed=0;
  for(let trial=0;trial<39;trial++){
   const c=document.createElement('canvas');c.width=480;c.height=220;
   const g=c.getContext('2d'),n=trial%13;
   for(let j=0;j<n;j++){
     const slot=(j*7+trial)%12,x=60+115*(slot%4)+Math.sin(trial+j)*14,y=37+72*Math.floor(slot/4)+Math.cos(j+trial)*8;
     const r=6+((j*19+trial*3)%17);g.fillStyle=['#885abb','#3819c0','#379751','#b33e4f'][(j+trial)%4];
     if((j+trial)%2)g.fillRect(x-r,y-r,2*r,2*r);
     else{g.beginPath();g.moveTo(x,y-r);g.lineTo(x+r,y+r);g.lineTo(x-r,y+r);g.fill()}
   }
   if(countImage(s.school,g.getImageData(0,0,480,220))===n)passed++;
  }
  return {passed,total:39}
 }""")
 print(report['pixel_counting'])
 assert report['pixel_counting']['passed']==39
 p.click('#countPicture5');p.click('#count5');assert '6 objects' in p.inner_text('#countAnswer5')
 p.click('#clear5');p.click('#count5');assert '0 objects' in p.inner_text('#countAnswer5')
 p.click('#close')
 p.click('#custom5');p.click('#teachFact5 button')
 p.fill('#query5','Why does a puffin have feathers?');p.press('#query5','Enter')
 assert p.inner_text('#result5')=='puffin → bird → feathers'
 p.reload();p.wait_for_function('ready')
 assert p.inner_text('#result5')=='puffin → bird → feathers'
 p.click('#languageTab')
 for phrase in ['Draw a purple circle.','Is it a circle?','Is every square a rectangle?','Why does a puffin have feathers?','Create a file named lesson.txt containing Done.']:
  assert p.evaluate('q=>runTurn(q).ok',phrase),phrase
 p.click('#schoolTab')
 p.click('#review5');assert '112 / 112' in p.inner_text('#dialog');p.click('#close')
 p.evaluate('x=>{load(upgrade(x));save()}',old)
 p.click('#run5');p.wait_for_function('s.school.done>=2');p.click('#run5')
 n=p.evaluate('s.school.done');p.reload();p.wait_for_function('ready')
 assert p.evaluate('s.school.done')==n
 p.click('#step5');assert p.evaluate('s.school.done')==n+1
 assert not errors,errors
 report['integration']='Passed four reloads, preserved Playground brain, custom fact transfer, prior pen, question and file skills, pause and resume.'
 print(report['arithmetic_generated'],report['integration'])
 (out/'school-results.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
 browser.close()
