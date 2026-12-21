// Run in a JS shell after loading src/scores.js and src/matcher.js.
globalThis.matcherTests=(()=>{
  const tests=[];
  function check(condition,label){
    if(!condition)throw Error(label);
    tests.push(label);
  }
  for(const w of Scores){
    check(w.notes.every((n,i)=>n.t>=0&&n.t<w.seconds&&n.len>0&&n.midi>=30&&n.midi<=82&&
      (!i||n.t>=w.notes[i-1].t)),w.id+' · pitch, order and duration');
  }
  const gen=(k,m=1,frames=130,sound=true)=>Array.from({length:frames},(_,i)=>{
    const t=i*m,fi=Math.round(t*2)/2;
    const b=Array(12).fill(0);
    b[1+k*3+Math.floor(t/8)%3]=1;
    const p=[1+k*.8,.3,...Array.from({length:30},(_,j)=>Math.sin((j+k*3+fi)/5)*.4)];
    return {p,b,a:(sound&&Math.floor(t)%(4+k)===0)?.2:0,e:.4+.25*Math.sin(t*.8)};
  });
  const ref=[0,1,2].map(k=>({...Matcher.prepare(gen(k),true),id:k,duration:13}));
  for(const k of [0,1,2])for(const speed of [.85,1,1.15]){
    const q=Matcher.prepare(gen(k,speed,53,k!==2),false);
    const r=Matcher.match(q,ref);
    check(r.clear&&r.list[0].id===k,'template '+k+' at '+speed);
    check(Math.abs(r.list[0].seconds-5.3*speed)<.65,'score position '+k+' at '+speed);
  }
  const still=Array.from({length:45},()=>({e:0,a:0,b:Array(12).fill(0),p:[]}));
  check(!Matcher.prepare(still,false),'no signal');
  const cue=Matcher.prepare(gen(1).concat(still),false);
  check(cue.idle>4,'pause');
  check(!Matcher.match(cue,[ref[1],ref[1],ref[1]]).clear,'ambiguous input');
  check(!Matcher.match(Matcher.prepare(gen(3),false),ref).clear,'unseen gesture');
  return tests;
})();
