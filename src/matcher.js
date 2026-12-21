// Each observation spans 100 ms. Time is taken from the media clock, not the frame count.
globalThis.Matcher = (() => {
  const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
  const round=n=>Math.round(n*1000)/1000;
  const mean=a=>a.reduce((s,n)=>s+n,0)/(a.length||1);
  const quant=(a,q)=>a.length?a.slice().sort((x,y)=>x-y)[Math.floor((a.length-1)*q)]:0;
  function pose(hands,aspect){
    if(hands.length!==2)return [];
    const [a,b]=[...hands].sort((a,b)=>a[9].x-b[9].x);
    const span=h=>Math.hypot((h[5].x-h[17].x)*aspect,h[5].y-h[17].y);
    const w=Math.max(.045,(span(a)+span(b))/2);
    const vec=[(b[9].x-a[9].x)*aspect/w, (b[0].y-a[0].y)/w];
    for (const h of [a,b]) {
      const size=Math.max(.04,span(h));
      for (const f of [4,8,12,16,20]){
        vec.push((h[f].x-h[9].x)*aspect/size,(h[f].y-h[9].y)/size,
          (h[f].z-h[9].z)*aspect/size);
      }
    }
    return vec.map(round);
  }
  // Downsampled luminance differences provide motion with or without a hand model.
  function motion(img,prev) {
    const hist=Array(12).fill(0), pixels=new Uint8Array(96*54);
    let sum=0;
    for(let i=0;i<pixels.length;i++){
      const v=pixels[i]=(img[4*i]+2*img[4*i+1]+img[4*i+2])>>2;
      if(!prev) continue;
      const delta=Math.max(0,Math.abs(v-prev[i])-10);
      hist[(i%96)>>3]+=delta;sum+=delta;
    }
    return {pixels, bins:hist.map(v=>round(Math.sqrt(v/Math.max(1,sum)))),energy:round(sum/pixels.length)};
  }
  function append(seq,t,item) {
    const i=Math.round(t*10);
    if(i<seq.length||i>450)return;
    while(seq.length<i) seq.push({...seq.at(-1)||item, a:0});
    seq.push(item);
  }
  function prepare(seq,final){
    if(seq.length<3)return null;
    // Drop the phone being put down, before two hands are reliably in frame.
    const handsAt=seq.findIndex((f,i)=>f.p.length===32&&seq[i+1]?.p.length===32&&seq[i+2]?.p.length===32);
    const skip=handsAt>4?handsAt+3:0;
    seq=seq.slice(skip);
    if(seq.length<3)return null;
    const es=seq.map(f=>f.e),as=seq.map(f=>f.a);
    const base=quant(es,.12),top=quant(es,.93);
    const gate=Math.max(.025,Math.min(base*1.6+.012,top*.35));
    const floor=quant(as,.25),loud=quant(as,.95);
    const sound=loud>Math.max(.001,floor*1.45);
    const attack=(f)=>sound?clamp((f.a-floor)/(loud-floor),0,1.35):0;
    const live=f=>f.e>gate||attack(f)>.29;
    let first=seq.findIndex(live), last=seq.findLastIndex(live);
    if(first<0||top<.026||seq.filter(f=>f.e>gate).length<6)return null;
    first=Math.max(first-1,0);
    const end=final?Math.min(seq.length,last+3):seq.length;
    const frames=seq.slice(first,end).map(f=>({
      e:round(clamp(f.e/Math.max(top,.05),0,1.3)),a:round(attack(f)),p:f.p,b:f.b
    }));
    return {frames,first:first+skip,sound,hands:mean(frames.map(f=>f.p.length?1:0)),idle:(seq.length-1-last)/10};
  }
  function cost(x,y,audio){
    let sim=0;
    for(let i=0;i<x.b.length;i++)sim+=x.b[i]*y.b[i];
    const moving=Math.min(x.e,y.e)>.055;
    const visual=(moving?1-clamp(sim,0,1):0)+.33*Math.abs(x.e-y.e);
    let d=visual;
    if(x.p.length && y.p.length){
      let fingers=0;
      for(let j=2;j<x.p.length;j++)fingers+=Math.min(.9,Math.abs(x.p[j]-y.p[j]));
      const hands=.34*Math.min(1,Math.abs(x.p[0]-y.p[0])*.65)
        +.11*Math.min(1,Math.abs(x.p[1]-y.p[1]))
        +.55*Math.min(1,fingers/11);
      d=.46*visual+.54*hands;
    }
    return audio?.82*d+.18*Math.abs(x.a-y.a):d;
  }
  // Open end, fixed beginning DTW. Penalise insertions and deletions so that
  // long pauses cannot be fit to a single frame of a reference for free.
  function align(input,ref){
    const x=input.frames,y=ref.frames,n=x.length,m=y.length;
    const audio=input.sound&&ref.sound;
    let prev=new Float64Array(m+1).fill(Infinity),curr=new Float64Array(m+1);
    prev[0]=0;
    for(let i=1;i<=n;i++){
      curr.fill(Infinity);
      const stop=Math.min(m,Math.ceil(i*1.55+5));
      for(let j=Math.max(1,Math.floor(i*.60)-5);j<=stop;j++){
        const c=cost(x[i-1],y[j-1],audio);
        curr[j]=Math.min(prev[j-1]+c,prev[j]+.60*c+.066,curr[j-1]+.60*c+.066);
      }
      [curr,prev]=[prev,curr];
    }
    let distance=Infinity,pos=0;
    for(let j=Math.max(1,Math.floor(n*.62));j<=Math.min(m,Math.ceil(n*1.48));j++){
      const d=prev[j]*2/(n+j)+.024*Math.abs(1-j/n);
      if(d<distance){distance=d;pos=j;}
    }
    // Compare spread of thumb and little finger in palm widths during the opening.
    // Medians keep a bad landmark or a camera shift from dominating the match.
    const width=(frames,j)=>frames.slice(0,Math.min(n,65)).filter(f=>f.p.length===32)
      .map(f=>Math.abs(f.p[j]-f.p[j+12]));
    for(const j of [2,17]){
      const a=width(x,j),b=width(y,j);
      if(Math.min(a.length,b.length)>=18)
        distance+=.135*Math.min(.85,Math.abs(quant(a,.55)-quant(b,.55)));
    }
    const seconds=ref.warp?.[pos-1]??ref.duration*pos/m;
    return {distance,pos,seconds,rate:ref.warp?seconds*10/n:ref.duration*10*pos/(m*n),length:m};
  }
  function match(input,refs){
    const ranked=refs.map(ref=>({...align(input,ref),id:ref.id})).sort((a,b)=>a.distance-b.distance);
    const list=ranked.filter((v,i)=>ranked.findIndex(r=>r.id===v.id)===i);
    const [best,second]=list;
    const gap=second?second.distance-best.distance:0;
    const clear=list.length>=2&&best.distance<.36&&gap>Math.max(.011,.085*best.distance);
    return {list,clear};
  }
  return {pose,motion,append,prepare,align,match,clamp,round};
})();
