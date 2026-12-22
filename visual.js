// Visual layer. Synthesis uses only constraints. Recognition takes only pixels.
const VW=640,VH=380,steel=[.14,.48,.86];
const cssRGB=v=>'rgb('+v.map(x=>Math.round(x*255)).join(',')+')';
const len=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
const roundPoint=p=>p.map(x=>Math.round(x*100)/100);
function radialPath(cx,cy,r){
  return Array.from({length:64},(_,i)=>roundPoint([cx+r*Math.cos(i*Math.PI/32),cy+r*Math.sin(i*Math.PI/32)]));
}
function synthesize(rule,rotation=0,scale=1){
  if(rule.round)return radialPath(320,190,116*scale);
  const n=rule.n||5;
  let pts;
  if(n===4){
    const side=96,lean=rule.right?0:.46,a=rule.equal?side:136;
    pts=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>
      [a*u+lean*side*v,side*v*Math.sqrt(1-lean*lean)]);
  }else{
    const start=n%2===0?Math.PI/n:0;
    pts=Array.from({length:n},(_,i)=>{
      const t=2*Math.PI*i/n+start;
      return [Math.sin(t)*125*(rule.equal||rule.equi?1:1.21),-Math.cos(t)*125];
    });
  }
  const t=rotation*Math.PI/180;
  pts=pts.map(([x,y])=>[x*Math.cos(t)-y*Math.sin(t),y*Math.cos(t)+x*Math.sin(t)]);
  const bounds=[0,1].map(j=>[Math.min(...pts.map(v=>v[j])),Math.max(...pts.map(v=>v[j]))]);
  const f=Math.min(1,465/(bounds[0][1]-bounds[0][0]),260/(bounds[1][1]-bounds[1][0]))*scale;
  return pts.map(v=>roundPoint(v.map((x,j)=>[VW/2,VH/2][j]+(x-(bounds[j][0]+bounds[j][1])/2)*f)));
}
function raster(points,rgb){
  const c=document.createElement('canvas');c.width=VW;c.height=VH;
  const g=c.getContext('2d',{willReadFrequently:true});
  if(points.length>=3){
    g.fillStyle=cssRGB(rgb);g.beginPath();points.forEach(p=>g.lineTo(...p));g.closePath();g.fill()
  }
  return g.getImageData(0,0,VW,VH)
}
function hull(points){
  const sorted=points.slice().sort((p,q)=>p[0]-q[0]||p[1]-q[1]);
  function half(ordered){
    const out=[];
    for(const p of ordered){
      while(out.length>=2&&cross(out.at(-2),out.at(-1),p)<=0)out.pop();
      out.push(p)
    }
    return out.slice(0,-1)
  }
  return half(sorted).concat(half(sorted.reverse()))
}
const areaOf=p=>Math.abs(p.reduce((sum,[x,y],i)=>{const q=p[(i+1)%p.length];return sum+x*q[1]-y*q[0]},0)/2);
function measure(points){
  const n=points.length;
  const lengths=points.map((p,i)=>len(p,points[(i+1)%n]));
  const angles=points.map(([x,y],i)=>{
    const a=points[(i+n-1)%n],b=points[(i+1)%n];
    const cos=((a[0]-x)*(b[0]-x)+(a[1]-y)*(b[1]-y))/(lengths[(i+n-1)%n]*lengths[i]);
    return Math.acos(Math.max(-1,Math.min(1,cos)))*180/Math.PI
  });
  const spread=a=>Math.max(...a)-Math.min(...a);
  const sideDiff=spread(lengths)/Math.max(...lengths),angleDiff=spread(angles);
  const deviation=Math.max(...angles.map(a=>Math.abs(a-90)));
  return {points,n,lengths,angles,sideDiff,angleDiff,deviation,
    perimeter:lengths.reduce((a,b)=>a+b,0),area:areaOf(points),
    equal:sideDiff<=.05,right:n===4&&deviation<=3,equi:angleDiff<=6}
}
function seePixels(image){
  const {width:w,height:h,data}=image;
  const edge=[],sum=[0,0,0];
  let count=0;
  for(let y=0;y<h;y++){
    let l=w,r=-1;
    for(let x=0;x<w;x++){
      const i=4*(y*w+x);
      if(data[i+3]<128||Math.min(data[i],data[i+1],data[i+2])>231)continue;
      l=Math.min(l,x);r=x;count++;
      for(let j=0;j<3;j++)sum[j]+=data[i+j];
    }
    if(r>=0)edge.push([l+.5,y+.5],[r+.5,y+.5]);
  }
  if(count<800)throw Error('I need a larger, filled shape against a white or transparent background.');
  const p=hull(edge),hArea=areaOf(p);
  if(!hArea||count/hArea<.974)throw Error('I need one solid convex shape. Check for gaps, holes, overlapping lines or inward corners.');
  // A disk has nearly constant radius and fills its bounding circle.
  if(p.length>16){
    const c=[0,1].map(j=>(Math.min(...p.map(q=>q[j]))+Math.max(...p.map(q=>q[j])))/2);
    const rs=p.map(q=>len(q,c)),r=rs.reduce((a,b)=>a+b)/rs.length;
    const delta=(Math.max(...rs)-Math.min(...rs))/r;
    if(r>20&&delta<.032&&Math.abs(count/(Math.PI*r*r)-1)<.025)
      return {round:true,r,delta,points:radialPath(...c,r),n:0,area:Math.PI*r*r,
              perimeter:2*Math.PI*r,rgb:sum.map(x=>x/(count*255))};
  }
  // Remove near-collinear raster steps by their perpendicular distance.
  const tolerance=Math.max(1.5,Math.sqrt(hArea)*.011);
  while(p.length>3){
    const ds=p.map((v,i)=>{
      const a=p[(i+p.length-1)%p.length],b=p[(i+1)%p.length];
      return Math.abs(cross(a,b,v))/len(a,b);
    });
    const least=Math.min(...ds);
    if(least>tolerance)break;
    p.splice(ds.indexOf(least),1);
  }
  // Pixel rounding can split a sharp apex into a tiny flat edge. Merge
  // its endpoints before counting corners or measuring their angles.
  while(p.length>3){
    const i=p.findIndex((v,k)=>len(v,p[(k+1)%p.length])<=4);
    if(i<0)break;
    const j=(i+1)%p.length;
    p[i]=p[i].map((x,k)=>(x+p[j][k])/2);
    p.splice(j,1);
  }
  if(p.length<3||p.length>8||areaOf(p)/hArea<.955)throw Error('No clear polygon with 3–8 straight sides. Try fewer corners.');
  const m=measure(p);
  if(Math.min(...m.lengths)<22||Math.max(...m.angles)>174)throw Error('Some corners are too close or too flat to measure reliably. ');
  m.rgb=sum.map(x=>x/(count*255));
  return m;
}
function verify(rule,m){
  if(rule.round||m.round)return [{label:rule.round?'Constant radius':'Polygon',value:m.round?'Radius ≈ '+Math.round(m.r)+' px':m.n+' corners',pass:!!rule.round===!!m.round}];
  const tests=[{label:rule.n?rule.n+' sides':'Convex polygon',value:m.n+' detected',pass:!rule.n||m.n===rule.n}];
  if(rule.equal)tests.push({label:'Equal sides',value:(m.sideDiff*100).toFixed(1)+'% spread',pass:m.equal});
  if(rule.right)tests.push({label:'Right angles',value:'±'+m.deviation.toFixed(1)+'° max',pass:m.right});
  else if(rule.equi)tests.push({label:'Equal angles',value:m.angleDiff.toFixed(1)+'° spread',pass:m.equi});
  return tests;
}
function classify(db,m){
  return db.nodes.filter(n=>verify(rulesFor(db,n.id),m).every(x=>x.pass))
    .sort((a,b)=>Object.keys(rulesFor(db,b.id)).length-Object.keys(rulesFor(db,a.id)).length||b.id-a.id);
}
// An image may support many different definitions. Always show the proposed rule
// to a human before committing it, and keep the source outline as an example.
function suggestRule(m,name){
  if(m.round)return 'A '+name+' is a round shape with constant radius.';
  const props=[m.n+' sides'];
  if(m.equal)props.push('equal sides');
  if(m.right)props.push('right angles');else if(m.equi)props.push('equal angles');
  return name+' is a polygon with '+props.join(' and ')+'.';
}
