// Fixed visual sensors. The student has to infer which measurement corresponds
// to the teacher's number. Input contains pixels only.
function senseSet(image){
 const {width:w,height:h,data}=image,flags=new Uint8Array(w*h),queue=new Int32Array(w*h);
 let area=0,regions=0,rows=0,span=0;
 for(let y=0;y<h;y++){
  let row=0;
  for(let x=0;x<w;x++){
   const i=y*w+x,k=4*i;
   if(data[k+3]<130||Math.min(data[k],data[k+1],data[k+2])>205)continue;
   flags[i]=1;area++;row++;
  }
  if(row)rows++;span=Math.max(row,span);
 }
 let end;
 function enqueue(i){if(flags[i]){flags[i]=0;queue[end++]=i}}
 for(let i=0;i<w*h;i++)if(flags[i]){
  end=0;enqueue(i);
  for(let j=0;j<end;j++){
   const k=queue[j];
   if(k%w)enqueue(k-1);if((k+1)%w)enqueue(k+1);
   if(k>=w)enqueue(k-w);if(k+w<w*h)enqueue(k+w);
  }
  if(end>=24)regions++;
 }
 return {area,regions,rows,span};
}
function dotSet(pairs){
 const c=document.createElement('canvas');c.width=480;c.height=220;
 const g=c.getContext('2d');
 pairs.forEach(([x,y,r,color])=>{g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()});
 return c;
}
function trainCounter(examples){
 const records=examples.map(([dots,n])=>{
   const g=dotSet(dots).getContext('2d');return [senseSet(g.getImageData(0,0,480,220)),n];
 });
 const fits=Object.keys(records[0][0]).filter(k=>records.every(([measure,n])=>measure[k]===n));
 insist(fits.length===1,'I need a contrasting set to identify a counter.');return fits[0]
}
function countImage(d,image){
 insist(d.counter,'Teach the first counting lesson first.');
 return senseSet(image)[d.counter];
}
function countPanel(){
 const d=school5();if(!d.counter){view5('Teach the first counting lesson to unlock pictures.');return}
 modal('Count a picture','<p>Tap to add a dot or choose an image with separated objects on a white or transparent background. Touching objects count as one.</p><canvas id="dots5" width="480" height="220" style="width:100%;cursor:crosshair;background:#fff;border:1px solid #d0ddd5;border-radius:13px;touch-action:none"></canvas><h2 id="countAnswer5" aria-live="polite"></h2><div class="action4"><button id="clear5">Clear</button><button id="upload5">Open image</button><input id="source5" type="file" accept="image/png,image/jpeg,image/webp" hidden><button class="primary" id="count5">Ask Pip</button></div><p>This exercise uses temporary pixels. The learned counting rule is saved. Source images are discarded when you close the panel.</p>');
 const c=$('dots5'),g=c.getContext('2d',{willReadFrequently:true}),info=$('countAnswer5');
 g.drawImage(dotSet([[55,55,18,'#9362bb'],[151,153,30,'#3189cb'],[274,45,23,'#27815f'],[393,130,16,'#9362bb'],[307,168,21,'#db8651'],[135,55,12,'#db8651']]),0,0);
 c.onpointerdown=e=>{
   const r=c.getBoundingClientRect();g.fillStyle='#326eaa';g.beginPath();g.arc((e.clientX-r.left)*480/r.width,(e.clientY-r.top)*220/r.height,13,0,Math.PI*2);g.fill();info.textContent='';
 };
 $('clear5').onclick=()=>{g.clearRect(0,0,480,220);info.textContent=''};
 $('upload5').onclick=()=>$('source5').click();
 $('source5').onchange=async e=>{
   try{
    const file=e.target.files[0];if(!file)return;
    insist(file.size<8000000&&['image/png','image/jpeg','image/webp'].includes(file.type),'Use PNG, JPEG or WebP below 8 MB.');
    const im=await createImageBitmap(file),f=Math.min(480/im.width,220/im.height);
    g.clearRect(0,0,480,220);g.drawImage(im,(480-im.width*f)/2,(220-im.height*f)/2,im.width*f,im.height*f);im.close();info.textContent='';
   }catch{info.textContent='Try a clear PNG or JPEG below 8 MB.'}
 };
 $('count5').onclick=()=>{
   const n=countImage(d,g.getImageData(0,0,480,220));
   info.textContent='I counted '+n+(n===1?' object.':' objects.');
 };
}
