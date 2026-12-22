// Evaluator. No update or access to the student while constructing stimuli.
// The target and two foils share one property each. Only a conjunction works.
function challenge(id,lang){
  const shape=Math.floor(id/6),color=(shape+3+Math.floor(id/3)%2)%5,action=id%3;
  const d=dict[lang],target=(id+shape+1)%3;
  const objects=[[(shape+1)%5,color],[shape,(color+2)%5]];
  if(id%2===0)objects.reverse();
  objects.splice(target,0,[shape,color]);
  const cards=objects.map(([f,c],i)=>toy(f,c,.75+((id+i)%5)*.02));
  const readings=cards.map((c,i)=>[...vision(c.getContext('2d')),[.19,.5,.81][i]]);
  return {cards,readings,target,motor:[2,0,1][action],phrase:[d.action[action],d.color[color],d.shape[shape]].join(' ')};
}
function scoreChoice(b,task){
  try{
    const choice=interpret(b,task.phrase,task.readings);
    return {...choice,ok:choice.i===task.target&&choice.motor===task.motor};
  }catch(err){return {ok:false,reason:err.message}}
}
function showChallenge(){
  let id=0,lang=s.lang;
  modal('Test Pip',`<p>Only one toy matches both words. The other two share either its color or its outline. These tests never teach Pip.</p>
    <div class="spread"><button class="bare" id="locale"></button><small id="number"></small></div>
    <div id="question"></div><div id="cards"></div><div id="verdict" aria-live="polite" class="note"></div>
    <div class="actions row"><button class="primary" id="solve">Ask Pip</button><button id="next">Next case</button><button class="bare" id="allTests">Run all 60</button></div><div id="report"></div>`);
  function draw(){
    const t=challenge(id,lang);
    $('locale').textContent=lang==='en'?'English ⇄':'Українська ⇄';
    $('number').textContent='Case '+(id+1)+' of 30';
    $('question').textContent='“'+t.phrase+'”';
    $('cards').replaceChildren(...t.cards);
    $('verdict').textContent='Pip needs to select the toy and the correct movement.';
    $('solve').onclick=()=>{
      const v=scoreChoice(s.brain,t);
      $('verdict').textContent=v.reason||(v.ok?'Correct. ':'Missed. ')+['Slide','Grow','Lift'][v.motor]+' · toy '+(v.i+1);
      if(v.i===undefined)return;
      const card=t.cards[v.i];card.style.outline='3px solid '+(v.ok?'#08765b':'#c1503b');
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches)card.animate([{transform:'none'},{transform:['translateX(20%)','scale(1.2)','translateY(-22%)'][v.motor]},{transform:'none'}],{duration:950});
    };
  }
  $('locale').onclick=()=>{lang=lang==='en'?'uk':'en';draw()};
  $('next').onclick=()=>{id=(id+1)%30;draw()};
  $('allTests').onclick=()=>{
    $('report').innerHTML=['en','uk'].map(l=>{
      const r=Array.from({length:30},(_,n)=>scoreChoice(s.brain,challenge(n,l)));
      return '<div class="memory spread"><strong>'+(l==='en'?'English':'Українська')+'</strong><span>'+r.filter(x=>x.ok).length+' / 30 passed · '+r.filter(x=>x.reason).length+' unsure</span></div>';
    }).join('');
  };
  draw()
}
