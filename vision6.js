// Sensors only. No labels, object metadata or access to the drawing program.
function observations(image){
 const {data,width:w,height:h}=image;
 if(!data||w<1||h<1||data.length!==4*w*h||data.length>2000000)throw Error('Invalid image');
 const masks=new Uint8Array(w*h),queue=new Int32Array(w*h);
 let area=0,rows=0,span=0;
 const dots=[];
 for(let y=0;y<h;y++){
   let line=0;
   for(let x=0;x<w;x++){
     const i=y*w+x,k=4*i;
     if(data[k+3]<128||Math.min(data[k],data[k+1],data[k+2])>210)continue;
     masks[i]=1;area++;line++;
   }
   if(line)rows++;if(span<line)span=line;
 }
 let end;
 function take(i){if(masks[i]){masks[i]=0;queue[end++]=i}}
 for(let i=0;i<masks.length;i++)if(masks[i]){
   end=0;take(i);let sx=0,sy=0;
   for(let j=0;j<end;j++){
     const p=queue[j];sx+=p%w;sy+=Math.floor(p/w);
     if(p%w)take(p-1);if(p%w!==w-1)take(p+1);
     if(p>=w)take(p-w);if(p+w<masks.length)take(p+w);
   }
   if(end>=16)dots.push([Math.round(sx/end),Math.round(sy/end)]);
 }
 return {signals:[dots.length,area,rows,span],dots};
}
