import assert from 'node:assert/strict';
import '../src/contact.js';

// Deliberately simple, synthetic landmarks. A unit here is a fraction of image width.
function fixture(requireTap=true){
  const tracker=new ContactTracker();
  let time=0;
  const hand=Array.from({length:21},(_,i)=>({x:.3+.009*i,y:.4,z:0}));
  function frame(depth=0,peak=.0001,neighbour=0,group=0){
    time+=.04;
    for(const f of [4,8,12,16,20])hand[f].z=group;
    hand[8].z+=depth;
    hand[12].z+=neighbour;
    return tracker.update([hand],time,peak,.5,requireTap);
  }
  for(let i=0;i<20;i++)assert.equal(frame().hits.length,0);
  return frame;
}
for(const mic of [true,false]){
  const frame=fixture(mic);
  assert.equal(frame(0,.05).hits.length,0,'a knock with a resting hand');
  assert.equal(frame(-.011,.03).hits.length,0,'a finger lifting');
  for(let i=0;i<10;i++)assert.equal(frame().hits.length,0,'silent return after a lift');
  assert.equal(frame(0,.075,0,.012).hits.length,0,'all fingers move together');
  for(let i=0;i<5;i++)assert.equal(frame().hits.length,0);
}
{
  const frame=fixture();
  const attack=frame(.01,.05,-.012);
  assert.deepEqual(attack.hits.map(e=>e.id),['0:8'],'ignore the other finger lifting');
  assert.ok(attack.hits[0].confirmed);
  for(let i=0;i<45;i++)assert.equal(frame(.01,i===30?.07:.0001).hits.length,0,'holding cannot retrigger');
  assert.deepEqual(frame().offs,['0:8']);
  for(let i=0;i<4;i++)frame();
  assert.equal(frame(.012,.065).hits.length,1,'repeat after a release');
}
{
  const frame=fixture();
  assert.equal(frame(.009).hits.length,0,'a silent approach is not a confirmed tap');
  assert.equal(frame(.009,.055).hits.length,1,'sound one frame after motion');
  assert.equal(frame(.009,.055,.012).hits.length,0,'one transient cannot trigger twice');
}
{
  const frame=fixture();
  assert.equal(frame(0,.04).hits.length,0);
  assert.equal(frame(.01).hits.length,1,'sound one frame before motion');
}
console.log('Contact checks passed on synthetic motion and tap sequences.');
