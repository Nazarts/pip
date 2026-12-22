// Original toy drawings. The simulator exposes transparent RGB crops to the learner.
const palette=['#3087fa','#ffb522','#f65e51','#9b73ef','#22bb91'];
function toy(shape,color,zoom=1){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=144;
  const c=canvas.getContext('2d'),base=palette[color];
  c.translate(72,72);c.scale(zoom,zoom);c.translate(-72,-72);
  function tint(f){
    const rgb=[1,3,5].map(i=>parseInt(base.slice(i,i+2),16));
    return 'rgb('+rgb.map((v,i)=>Math.round(f>0?v+(255-v)*f:v*(1+f*(i===2?.65:1)))).join(',')+')';
  }
  function stops(g,arr){arr.forEach(([p,f])=>g.addColorStop(p,tint(f)));return g}
  const linear=(x,y,u,v,a)=>stops(c.createLinearGradient(x,y,u,v),a);
  const fill=(p,g)=>{c.fillStyle=g;c.fill(new Path2D(p))};
  if(shape===0){
    const g=stops(c.createRadialGradient(48,32,1,57,52,83),[[0,.57],[.26,.23],[.55,-.02],[.88,-.38],[1,-.22]]);
    c.fillStyle=g;c.beginPath();c.arc(72,72,57,0,Math.PI*2);c.fill();
    c.fillStyle='rgba(255,255,255,.38)';c.beginPath();c.ellipse(45,36,11,5,-.62,0,7);c.fill();
  }else if(shape===1){
    fill('M12 35 Q12 28 20 26 L80 11 Q85 10 90 13 L128 32 Q133 35 133 41 L133 104 Q133 110 126 113 L65 134 Q59 136 53 132 L16 108 Q12 105 12 99Z',linear(0,25,25,135,[[0,.18],[1,-.17]]));
    fill('M61 57 Q63 53 69 52 L127 34 Q133 33 133 41 L133 104 Q133 110 126 113 L65 134 Q58 136 58 127Z',linear(68,50,130,113,[[0,-.08],[1,-.32]]));
    fill('M14 30 Q15 27 20 26 L80 11 Q85 10 90 13 L128 32 Q131 34 126 36 L67 55 Q60 57 54 54 L16 34 Q13 33 14 30',linear(15,25,130,45,[[0,.55],[1,.25]]));
  }else if(shape===2){
    const g=linear(32,11,97,135,[[0,.51],[.35,.08],[.78,-.32],[1,-.18]]);
    c.lineWidth=34;c.strokeStyle=g;c.beginPath();c.arc(72,72,43,0,7);c.stroke();
    c.lineWidth=5;c.strokeStyle='rgba(255,255,255,.36)';c.beginPath();c.arc(72,72,51,3.7,4.51);c.stroke();
  }else if(shape===3){
    const path='M63 14 Q72 -1 81 15 L95 43 L127 48 Q143 51 132 64 L108 88 L113 122 Q115 137 99 130 L72 115 L42 130 Q27 137 30 119 L35 87 L12 64 Q1 51 17 48 L49 43Z';
    c.translate(0,5);fill(path,tint(-.34));c.translate(0,-5);
    fill(path,linear(35,20,95,135,[[0,.55],[.46,.07],[1,-.17]]));
  }else{
    fill('M17 110 L63 18 Q72 1 81 18 L127 110 C144 143 0 143 17 110',linear(18,80,128,73,[[0,-.12],[.29,.37],[.58,.03],[.91,-.36],[1,-.25]]));
  }
  return canvas;
}
