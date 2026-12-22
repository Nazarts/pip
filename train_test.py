"""Run Pip's complete bilingual course and evaluate independent checkpoints."""
from pathlib import Path
import json,os,sys
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parent
OUT=Path(sys.argv[1] if len(sys.argv)>1 else 'reproduced')
OUT.mkdir(exist_ok=True)
TEST="""()=>{
 const result={}, b=s.brain, before=JSON.stringify(b);
 for(const lang of ['en','uk']){
   const d=dict[lang], score={describe:0,command:0,position:0,sequence:0};
   for(let i=0;i<30;i++){
     const t=challenge(i,lang);
     const shape=Math.floor(i/6),color=(shape+3+Math.floor(i/3)%2)%5;
     if(i%3===0){
       try{if(interpret(b,d.shape[shape]+' '+d.color[color],t.readings).i===t.target)score.describe++}catch{}
     }
     if(scoreChoice(b,t).ok)score.command++;
     // Three identical objects. Here only the position can identify the target.
     const same=[.22,.5,.78].map(x=>[...t.readings[t.target].slice(0,-1),x]);
     const j=(i+shape)%3;
     try{
       const z=interpret(b,[d.action[i%3],d.position[j],d.shape[shape]].join(' '),same);
       if(z.i===j&&z.motor===t.motor)score.position++;
     }catch{}
     // Same-color foil has a different outline. Require the full ordered pair of actions.
     const second=(t.target+1)%3;
     const nextA=(i+1)%3;
     const text=t.phrase+' '+d.join+' '+d.action[nextA]+' '+d.position[second];
     try{
       const seq=planCommands(b,text,t.readings);
       if(seq.length===2 && seq[0].i===t.target && seq[0].motor===t.motor &&
           seq[1].i===second && seq[1].motor===[2,0,1][nextA])score.sequence++;
     }catch{}
   }
   result[lang]=score;
 }
 if(before!==JSON.stringify(b))throw Error('Evaluation altered the learner');
 return {step:s.turns,lessons:s.seen.en.length+s.seen.uk.length,
   learned:b.words.filter(grounded).length+b.joins.length,unresolved:b.words.filter(w=>!grounded(w)).length,result};
}"""
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv("CHROMIUM") or None)
    p=browser.new_page()
    p.set_default_timeout(6000)
    p.goto((ROOT/'Pip.html').as_uri()); p.wait_for_function('ready')
    logs=[]
    for end in (0,1,3,6,17,30,45,90):
        if end==90:
            p.click('#settings');p.select_option('#lang','uk');p.click('#apply')
        p.evaluate("""async end=>{
         while(s.turns<end){
           const turn=s.turns;await step();
           if(s.turns===turn)throw Error(s.say);
           if(s.colors.some((c,i)=>(c-i+5)%5>2))throw Error('Training pair leaked');
           if(!s.focus.length)await new Promise(resolve=>setTimeout(resolve,975));
         }
        }""",end)
        logs.append(p.evaluate(TEST))
        print(logs[-1],flush=True)
        state=p.evaluate('packState(s)')
        (OUT/f'round-{end:03d}.json').write_text(json.dumps(state,indent=2,ensure_ascii=False),encoding='utf-8')
        p.reload();p.wait_for_function("ready")
        assert p.evaluate('packState(s).brain')==state['brain']
        assert not p.evaluate('running')
    (OUT/'results.json').write_text(json.dumps(logs,indent=2))
    assert logs[1]['unresolved']==2 and logs[1]['learned']==0
    assert logs[2]['learned']==1 and logs[3]['learned']==2
    assert logs[-1]['lessons']==60 and logs[-1]['learned']==34
    assert logs[-2]['result']['en']==logs[-1]['result']['en']
    assert all(v==dict(describe=10,command=30,position=30,sequence=30) for v in logs[-1]['result'].values())
    print('Restores and score checks passed')
    browser.close()
