import assert from 'node:assert/strict';
import '../src/cautious.js';

const delays=[];
for(const [i,take] of Takes.entries()){
  const bank=Recogniser.refs.filter((_,k)=>k!==i);
  const prediction=Cautious.test(take.frames,bank);
  assert.equal(prediction?.id,take.id);
  delays.push(prediction.at);
  assert.equal(Cautious.test(take.frames.slice(0,49),bank),null);
}
assert.deepEqual(delays,[9.6,7.8,7.8,7.8]);
assert.equal(Cautious.test([],Recogniser.refs),null);
console.log('Cautious holdout times in seconds',delays);
