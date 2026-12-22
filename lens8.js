// MobileNet v1 0.25. The 1001-way ImageNet prediction layer is omitted.
// Layout NHWC. SAME padding, fused bias + ReLU6, then global average pooling.
function floats8(s){
 const raw=atob(s),bytes=new Uint8Array(raw.length);
 for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
 return new Float32Array(bytes.buffer)
}
let layers8;
function embed8(rgb){
 if(!layers8)layers8=assets8.lens.map(l=>({...l,w:floats8(l.w),b:floats8(l.b)}));
 let n=224,d=3,input=new Float32Array(n*n*3);
 for(let p=0,i=0;p<input.length;p+=3,i+=4){
   for(let j=0;j<3;j++)input[p+j]=(rgb[i+j]*rgb[i+3]/255+255-rgb[i+3])/127.5-1;
 }
 for(let l=0;l<layers8.length;l++){
   const {step,ch,w,b}=layers8[l],m=n/step,dst=new Float32Array(m*m*ch);
   if(l>0&&l%2===0){
     for(let i=0;i<n*n;i++)for(let j=0;j<ch;j++){
      let v=b[j];
      for(let k=0,t=i*d,u=j*d;k<d;k++)v+=w[u+k]*input[t+k];
      dst[i*ch+j]=v<0?0:v>6?6:v;
     }
   }else{
     const pad=step===1?1:0;
     for(let y=0;y<m;y++)for(let x=0;x<m;x++){
      const start=(y*m+x)*ch;
      for(let j=0;j<ch;j++)dst[start+j]=b[j];
      for(let v=0;v<3;v++)for(let u=0;u<3;u++){
        const yy=y*step+v-pad,xx=x*step+u-pad;
        if(yy>=n||xx>=n||yy<0||xx<0)continue;
        const src=(yy*n+xx)*d,idx=(v*3+u)*d;
        if(l===0){
          for(let j=0;j<ch;j++)for(let k=0;k<d;k++)dst[start+j]+=input[src+k]*w[j*27+idx+k]
        }else for(let j=0;j<ch;j++)dst[start+j]+=input[src+j]*w[idx+j]
      }
      for(let j=0;j<ch;j++)dst[start+j]=Math.min(6,Math.max(0,dst[start+j]))
     }
   }
   input=dst;n=m;d=ch;
 }
 const out=Array(d).fill(0);
 for(let i=0;i<input.length;i++)out[i%d]+=input[i];
 const norm=Math.max(Math.hypot(...out),1e-8);
 return out.map(v=>v/norm)
}
function scorePhoto8(book,x){
 if(!book.eye)return [];
 const w=floats8(book.eye.w),b=floats8(book.eye.b);
 const a=Array.from(b,(bias,k)=>x.reduce((v,n,i)=>v+w[k*x.length+i]*n,bias));
 const z=a.map(v=>Math.exp(v-Math.max(...a))),sum=z.reduce((a,b)=>a+b);
 return z.map((v,id)=>({id,p:v/sum})).sort((a,b)=>b.p-a.p)
}
function tune8(book,x,y){
 // A bounded local correction to the head. The backbone remains frozen.
 const w=floats8(book.eye.w),b=floats8(book.eye.b);
 const encode=a=>btoa(String.fromCharCode(...new Uint8Array(a.buffer)));
 for(let j=0;j<3;j++){
   for(const {id,p} of scorePhoto8(book,x)){
    const delta=1.15*((id===y?1:0)-p);
    for(let i=0;i<256;i++)w[id*256+i]+=delta*x[i];
    b[id]+=delta*.03
   }
   book.eye.w=encode(w);book.eye.b=encode(b)
 }
 book.corrections++
}
function imageData8(img){
 const c=document.createElement('canvas');c.width=c.height=224;
 const g=c.getContext('2d',{willReadFrequently:true});
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='low';g.drawImage(img,0,0,224,224);
 return g.getImageData(0,0,224,224).data
}
// Both sensors propose symbols in the same memory. Ask the contour verifier
// for a second view only if a white/transparent margin surrounds a solid region.
function outline8(m,img){
 if(!s.hybrid.round||!geometryReady7(db()))return null;
 const c=document.createElement('canvas');c.width=640;c.height=380;
 const g=c.getContext('2d',{willReadFrequently:true}),scale=350/Math.max(img.naturalWidth,img.naturalHeight);
 const w=scale*img.naturalWidth,h=scale*img.naturalHeight;
 g.drawImage(img,320-w/2,190-h/2,w,h);
 const im=g.getImageData(0,0,640,380),p=im.data;
 let pixels=0,red=0,green=0,blue=0,ss=0;
 for(let y=0;y<380;y+=2)for(let x=0;x<640;x+=2){
  const i=4*(y*640+x);
  if(p[i+3]<128||Math.min(p[i],p[i+1],p[i+2])>231)continue;
  pixels++;red+=p[i];green+=p[i+1];blue+=p[i+2];ss+=p[i]**2+p[i+1]**2+p[i+2]**2
 }
 if(pixels<250||pixels*4>w*h*.85||ss/pixels-(red**2+green**2+blue**2)/pixels**2>350)return null;
 try{
  const d=diagnose7(db(),s.hybrid,im);
  if(d.best>=0)return {name:canonical8(m,s.hybrid.labels[d.best]),score:d.p[d.best],source:'оцінка мережі для перевіреної форми'}
 }catch{}
 return null
}
