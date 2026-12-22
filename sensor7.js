// One filled silhouette, sampled from pixels alone. The neural path has
// no access to vertices, side count, symbolic predicates or class IDs.
function encode7({width:w,height:h,data}){
 const mask=new Uint8Array(w*h);
 let count=0,sx=0,sy=0;
 for(let i=0;i<mask.length;i++){
  const j=4*i;
  if(data[j+3]<128||Math.min(data[j],data[j+1],data[j+2])>231)continue;
  mask[i]=1;sx+=i%w;sy+=Math.floor(i/w);count++;
 }
 if(count<400)throw Error('Use a larger, filled shape.');
 const cx=sx/count,cy=sy/count,rad=[];
 for(let j=0;j<96;j++){
  const a=j*Math.PI/48,dx=Math.cos(a),dy=Math.sin(a);
  let k=0;
  for(;k<Math.max(w,h)*2;k++){
   const x=Math.round(cx+dx*k/2),y=Math.round(cy+dy*k/2);
   if(x<0||x>=w||y<0||y>=h||!mask[y*w+x])break;
  }
  rad.push(k);
 }
 const sum=rad.reduce((a,b)=>a+b,0);
 if(!sum)throw Error('The center of the shape is empty.');
 const x=[];
 for(let m=2;m<=8;m++){
  let re=0,im=0;
  for(let j=0;j<rad.length;j++){
    const a=m*j*Math.PI/48;re+=rad[j]*Math.cos(a);im+=rad[j]*Math.sin(a);
  }
  const feature=Math.log1p(200*Math.hypot(re,im)/sum)-.65;
  x.push(Math.round(feature*1000)/1000);
 }
 return x
}
