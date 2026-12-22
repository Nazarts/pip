// Simulator. Only this function knows the hidden connections. No diagram,
// list of targets or bits is provided to the agent or the language tutor.
function chamber7(id,presses,c){
 const r=rng7(13871+id*74171);
 function perm(){
   const d=[0,1,2];
   for(let i=2;i>0;i--){const j=Math.floor((i+1)*r());[d[i],d[j]]=[d[j],d[i]]}return d;
 }
 const place=id%2,types=perm().map(j=>j+place*3),marks=perm(),keys=perm();
 const wires=keys.map(k=>marks.indexOf(k));
 const a=Math.floor(3*r()),b=(a+1+Math.floor(2*r()))%3;
 if(id%4!==2)[wires[a],wires[b]]=[wires[b],wires[a]];
 const active=[0,1,2].map(i=>!!(presses[wires.indexOf(i)]%2));
 const g=c.getContext('2d',{willReadFrequently:true});
 g.setTransform(2,0,0,2,0,0);g.lineJoin=g.lineCap='round';
 const ink='#193e47',jade='#138477',sand='#efa54f',white='#fffef9',sky='#52abdf';
 function box(x,y,w,h,color,r=0){g.fillStyle=color;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
 function ball(x,y,r,color){g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
 function path(color,w,...coords){
  g.beginPath();for(let i=0;i<coords.length;i+=2)g.lineTo(coords[i],coords[i+1]);
  if(w){g.strokeStyle=color;g.lineWidth=w;g.stroke()}else{g.fillStyle=color;g.fill()}
 }
 function text(t,x,y,color,size){g.font='bold '+size+'px Arial';g.textAlign='center';g.fillStyle=color;g.fillText(t,x,y)}
 const bg=g.createLinearGradient(0,0,0,279);
 bg.addColorStop(0,place?'#ceeaff':'#d3e8e7');bg.addColorStop(1,place?'#f7f9d7':'#f4f3de');
 box(0,0,720,410,bg);
 if(place){
   ball(623,47,36,'#fff8bf');for(let i=0;i<19;i++)ball(45*i,187+Math.sin(i)*24,61,i%2?'#abd3ac':'#b9dab5');
   for(let i=0;i<5;i++)box(i*176+6,0,6,220,'#ffffff8a');
 }else{
   for(let i=0;i<36;i++)for(let j=0;j<11;j++)ball(10+20*i,13+20*j,1.2,'#52747427');
 }
 box(0,209,720,88,'#d1af87');box(0,209,720,7,'#f2d3aa');
 box(0,283,720,127,'#15343e');box(0,283,720,5,'#97704c');
 function mark(k,x,y,r){
   const color=['#2877c5','#e06b35','#159675'][k];
   if(!k)ball(x,y,r,color);
   if(k===1)path(color,0,x,y-r,x+r,y+r*.85,x-r,y+r*.85);
   if(k===2)box(x-r*.85,y-r*.85,r*1.7,r*1.7,color);
 }
 for(let i=0;i<3;i++){
  const x=120+240*i,on=active[i];
  g.save();g.translate(x,0);
  box(-94,13,188,26,'#ffffffc8',13);text('ПРИЛАД   '+(i+1),0,31,ink,13);
  g.save();g.translate(0,219);g.scale(1,.105);ball(0,0,89,'#66391840');g.restore();
  switch(types[i]){
   case 0:
    if(on){const glow=g.createRadialGradient(0,120,4,0,120,86);glow.addColorStop(0,'#fff69a');glow.addColorStop(1,'#ffdc4900');ball(0,120,86,glow)}
    box(-6,108,12,106,ink,5);box(-47,204,94,14,ink,7);
    ball(0,131,20,on?'#fffaba':'#b8c9c6');box(-9,58,18,30,ink,7);
    path(on?'#ffc44d':'#d57339',0,-34,69,34,69,58,135,-58,135);
    path('#ffffff50',0,-24,71,-9,71,-14,130,-41,130);box(-59,130,118,8,ink,4);
    if(on)for(const t of [-1,1])path('#f9a400',4,t*36,151,t*53,173);
    break;
   case 1:
    box(-7,149,14,61,ink,5);box(-45,206,90,12,ink,6);
    ball(0,121,65,ink);ball(0,121,59,on?'#f8ffee':'#c4dbd5');
    g.save();g.translate(0,121);if(on)g.rotate(.68);
    for(let j=0;j<4;j++){g.rotate(Math.PI/2);g.beginPath();g.ellipse(10,-28,14,25,.5,0,Math.PI*2);g.fillStyle=on?jade:'#6b9898';g.fill()}
    g.restore();ball(0,121,14,ink);ball(0,121,7,sand);
    if(on)for(let j=0;j<3;j++)path(jade,3,68,110+11*j,86+6*(j%2),110+11*j);
    break;
   case 2:
    box(-54,73,108,145,ink,15);box(-46,85,92,121,'#365866',8);
    ball(0,160,34,ink);ball(0,160,25,on?sand:'#769798');ball(0,160,13,ink);ball(0,106,13,ink);ball(0,106,6,white);
    if(on)for(const sign of [-1,1])for(let j=0;j<2;j++){g.beginPath();g.arc(0,152,67+13*j,-.42+(sign>0?0:Math.PI),.42+(sign>0?0:Math.PI));g.strokeStyle='#cd651e';g.lineWidth=4;g.stroke()}
    break;
   case 3:
    path(ink,14,-57,213,-57,88,-38,72,18,72,31,85,31,109);box(11,99,40,13,jade,5);
    box(-75,207,152,12,ink,5);box(2,181,58,27,'#c66438',7);
    for(let j=0;j<3;j++)path('#368350',7,31,186,8+23*j,172-(j%2)*12);
    if(on)for(let j=0;j<9;j++)ball(19+j%3*12,121+Math.floor(j/3)*12+(j%2)*4,4,sky);
    break;
   case 4:
    box(-68,64,136,155,ink,7);box(-58,77,116,133,'#e6f1ff');
    ball(22,113,19,'#f6ba5e');box(-4,72,8,145,ink);box(-63,133,126,7,ink);
    box(-58,78,116,on?20:123,jade,4);for(let j=0;j<(on?1:9);j++)box(-58,85+13*j,116,4,'#72bfa4');break;
   case 5:
    box(-61,199,122,20,ink,10);box(-9,103,18,110,ink,5);
    box(-71,76,142,44,ink,9);box(-64,83,128,30,on?'#fff68f':'#d3dadd',4);
    if(on)for(let j=0;j<7;j++)path('#edaf38',4,17*(j-3),128,22*(j-3),155);
    box(-45,177,90,22,'#b96033',5);for(let j=0;j<5;j++)ball(-31+16*j,171-j%2*6,10,jade);break;
  }
  box(-28,229,56,44,white,10);mark(marks[i],0,251,18);
  const lit=presses[i]%2;
  box(-77,300,154,96,lit?'#6bd6ac':'#355560',17);
  box(-37,308,74,74,white,12);mark(keys[i],0,345,28);
  text('ABC'[i],-56,352,lit?ink:white,18);ball(55,345,5,lit?white:'#93acb1');
  g.restore();
 }
 // Public appearance IDs are object tracks, never switch-to-device edges.
 return {place,types}
}
