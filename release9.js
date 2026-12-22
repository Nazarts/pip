// Independent visual exam. No calls to the course renderer, seePixels or
// classify when making exam images or assigning their correct answers.
function releaseFrames9(stress=false,perClass=40){
 const frames=[],rand=rng7(stress?4841917:10052783);
 const c=document.createElement('canvas');c.width=640;c.height=380;
 const g=c.getContext('2d',{willReadFrequently:true});
 for(let y=0;y<8;y++)for(let j=0;j<perClass;j++){
   const s=stress?48+rand()*25:78+rand()*38;
   const label=names7[y];
   g.clearRect(0,0,640,380);g.save();
   g.translate(275+90*rand(),180+rand()*18);g.rotate(rand()*Math.PI*2);
   g.fillStyle=['#4748a3','#385984','#7b4ca1','#07966e','#cb4d54'][j%5];g.beginPath();
   if(y===0)g.arc(0,0,s,0,2*Math.PI);
   else if(y===2||y===3){
    const w=s*.71,h=y===2?w:w*(stress?1.10+.035*rand():1.23+.49*rand());
    g.rect(-w,-h,2*w,2*h);
   }else if(y===4){
    const a=s,b=s*(stress?.82+rand()*.08:.48+rand()*.25);
    g.moveTo(a,0);g.lineTo(0,b);g.lineTo(-a,0);g.lineTo(0,-b);
   }else{
    const n=[0,3,4,4,4,5,6,8][y],squish=stress?.64+rand()*.19:.80+rand()*.24;
    for(let i=0;i<n;i++){
     const a=(i+rand()*(stress?.23:.045))*Math.PI*2/n;
     g.lineTo(s*Math.cos(a),s*squish*Math.sin(a));
    }
   }
   g.closePath();g.fill();g.restore();
   const image=g.getImageData(0,0,640,380),x=encode7(image);
   frames.push({x,y});
 }
 return frames;
}

// This is a promotion set, never an independent measure of the final score.
function release9(b,entry){
 const previous=b.reference9,challenger=b.net;
 const compare=stress=>{
  const frames=releaseFrames9(stress);
  const hits=net=>frames.reduce((n,{x,y})=>n+(forward7(net,x).top===y),0);
  return [hits(previous),hits(challenger)]
 };
 const normal=compare(false),stress=compare(true);
 const promoted=[normal,stress].every(([old,now])=>now>=old);
 entry.release={promoted,normal,stress};
 b.alternate9=promoted?previous:challenger;
 if(!promoted)b.net=previous;
 delete b.reference9
}
