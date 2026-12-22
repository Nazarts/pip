// Dedicated worker. No parent state is accepted beyond this experiment.
function process6(packet){
 const {kind,m,payload}=packet;
 const sense=images=>images.map(image=>observations(image));
 const signals=v=>v.map(t=>t.signals);
 switch(kind){
  case 'reset':return blank6();
  case 'next':return select6(m,payload.map(images=>signals(sense(images))));
  case 'label':return {report:observeComparison6(m,signals(sense(payload.images)),payload.word),m};
  case 'action':return {report:observeAction6(m,payload.id,signals(sense(payload.images))),m};
  case 'search':return {report:investigate6(m),m};
  case 'optimize':return {report:optimize6(m),m};
  case 'macro':return infer6(m,payload.x,payload.k);
  case 'list':return inferList6(m,payload);
  case 'pictures':{
   const seen=sense(payload.images),v=signals(seen),xs=read6(m,v);
   if(payload.op==='compare')return {seen,xs,...cancel6(...xs),word:verdict6(m.sensor,v)};
   if(payload.op==='sequence')return {seen,xs,...inferList6(m,xs)};
   const p=m.programs[payload.op];require6(p,'I have not learned this change.');
   return {seen,xs,trace:enact6(p,...xs,true)};
  }
  default:throw Error('Unknown request')
 }
}
onmessage=event=>{
 const packet=event.data;
 try{postMessage({id:packet.id,answer:process6(packet)})}
 catch(error){postMessage({id:packet.id,error:error.message})}
};
