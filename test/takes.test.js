// Load scores, matcher, features, follow in that order. Never match a take to itself.
globalThis.takeChecks=Takes.map((take,i)=>{
  const withAudio=Recogniser.blind(i),silent=Recogniser.blind(i,true);
  if(withAudio?.id!==take.id||silent?.id!==take.id)throw Error('Incorrect detection '+i);
  const a=take.anchors;
  if(!a.every(([v,s,d],j)=>d>=0&&d<=1&&(!j||v>a[j-1][0]&&s>a[j-1][1])))throw Error('Bad clock '+i);
  const w=Scores.find(w=>w.id===take.id);
  if(Math.abs(w.seconds-a.at(-1)[1])>.001)throw Error('Wrong length '+i);
  for(const n of w.notes){
    if(!a.some(p=>Math.abs(p[1]-n.t)<.0001))throw Error('Missing onset '+n.t);
  }
  return {name:take.file,withAudio,silent};
});
