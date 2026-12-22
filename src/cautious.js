'use strict';
// A conservative repertoire check. Require an absolute fit as well as a winning margin.
// Decisions are made from a growing prefix only. The bank never sees a query label.
globalThis.Cautious=(()=>{
  function vote(q,bank){
    const ranked=bank.map(r=>({...Matcher.align(q,r),id:r.id})).sort((a,b)=>a.distance-b.distance);
    const list=ranked.filter((r,i)=>ranked.findIndex(w=>w.id===r.id)===i);
    const [first,other]=list;
    if(!first||!other)return {list,clear:false};
    const same=ranked.filter(r=>r.id===first.id);
    const gap=other.distance-first.distance;
    const complete=q.hands>=.55&&bank.every(r=>r.hands>=.5);
    // Keep a fallback for user-supplied single recordings and for sessions without landmarks.
    const agree=same.length===1||same[1].distance<other.distance;
    // Allow a moderate distance when two independent takes both beat the nearest
    // competitor by a wide margin. One accidental close match is insufficient.
    const strong=same.length>1&&same[1].distance<.40&&other.distance-same[1].distance>.10;
    const clear=complete ? q.frames.length>=49&&((first.distance<.33&&gap>Math.max(.035,first.distance*.13)&&agree)||strong) :
      q.frames.length>=50&&first.distance<.29&&gap>.045;
    return {list,clear};
  }
  function test(raw,refs,silent=false){
    let run=0,last='',best=null;
    for(let n=28;n<=Math.min(raw.length,450);n+=3){
      const chunk=raw.slice(0,n);
      const q=Matcher.prepare(silent?chunk.map(f=>({...f,a:0})):chunk,false);
      if(!q||q.frames.length<28||q.idle>.85){run=0;continue;}
      const {list,clear}=vote(q,refs);
      if(!list.length)continue;
      run=clear?(last===list[0].id?run+1:1):0;last=list[0].id;
      if(run===3){best={at:(n-1)/10,id:last,list};break;}
    }
    return best;
  }
  return {vote,test};
})();
