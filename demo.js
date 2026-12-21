'use strict';
const byId = id => document.getElementById(id);
const player = byId('filmPlayer');
const films = {
  AutoPiano: ['Recognition film','0:31'],
  bach1: ['Bach · Take 1','0:37'],
  bach2: ['Bach · Take 2','0:36'],
  liszt1: ['Liszt · Take 1','0:39'],
  liszt2: ['Liszt · Take 2','0:39']
};
const movies = [...document.querySelectorAll('[data-film]')];
const smallScreen = matchMedia('(max-width: 720px)');
let current = 'AutoPiano';

function buttonState() {
  byId('playLabel').textContent = player.paused ? (player.ended ? 'Replay' : 'Play film') : 'Pause';
  byId('play').classList.toggle('playing', !player.paused);
}
function choose(id) {
  if (!Object.hasOwn(films, id)) id = 'AutoPiano';
  if (current === id) return;
  player.pause();
  current = id;
  const [name, length] = films[id];
  const track = player.querySelector('track');
  track.src = 'media/' + (id === 'AutoPiano' ? 'film' : id) + '.vtt';
  player.poster = 'media/' + id + '.jpg';
  player.src = 'media/' + id + '.mp4';
  player.setAttribute('aria-label', name);
  byId('filmName').textContent = name;
  byId('length').textContent = length;
  for (const link of movies) {
    if (link.dataset.film === id) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  }
  buttonState();
}
async function playFilm() {
  if (smallScreen.matches) player.scrollIntoView({block:'center'});
  try { await player.play(); }
  catch (error) {
    if (error.name !== 'AbortError') byId('playLabel').textContent = 'Try again';
  }
}
function watch(id) {
  choose(id);
  history.replaceState(null, '', id === 'AutoPiano' ? '#film' : '#' + id);
  if (!smallScreen.matches) byId('film').scrollIntoView();
  playFilm();
}
for (const link of movies) link.addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey) return;
  event.preventDefault();
  watch(link.dataset.film);
});
byId('play').onclick = () => player.paused ? playFilm() : player.pause();
for (const type of ['play','pause','ended']) player.addEventListener(type,buttonState);
function readLink() {
  const hash = location.hash.slice(1);
  if (hash === 'film' || !hash) choose('AutoPiano');
  else if (Object.hasOwn(films,hash)) choose(hash);
}
window.addEventListener('hashchange',readLink);
readLink();

// Project the saved palm-relative fingertip vectors on a common plane.
// The bottom row is the motion histogram, not a row of piano keys.
const canvas = byId('signal');
const pen = canvas.getContext('2d');
const colours = ['#77ebcc', '#ffbf79'];
const calm = matchMedia('(prefers-reduced-motion: reduce)');
function paint(frames, index) {
  pen.clearRect(0,0,canvas.width,canvas.height);
  pen.lineWidth = 1;
  pen.strokeStyle = '#224047';
  for (let x = 56; x < canvas.width; x += 84) {
    pen.beginPath(); pen.moveTo(x,12); pen.lineTo(x,250); pen.stroke();
  }
  for (let y = 44; y <= 232; y += 84) {
    pen.beginPath(); pen.moveTo(20,y); pen.lineTo(1100,y); pen.stroke();
  }
  for (let n = Math.max(0,index-5); n <= index; n++) {
    const p = frames[n].p;
    if (p.length !== 32) continue;
    const age = index - n;
    const scale = 106;
    for (let h=0;h<2;h++) {
      const centreX = 560 + (h-.5) * p[0] * scale;
      const centreY = 192 + (h-.5) * p[1] * scale;
      for (let i=0;i<5;i++) {
        const k = 2 + 15*h + 3*i;
        const x = centreX + p[k]*scale, y = centreY + p[k+1]*scale;
        pen.fillStyle = pen.strokeStyle = colours[h];
        if (!age) {
          pen.globalAlpha = .32; pen.lineWidth = 2.5;
          pen.beginPath(); pen.moveTo(centreX,centreY); pen.lineTo(x,y); pen.stroke();
        }
        pen.globalAlpha = age ? .28 / age : 1;
        pen.beginPath(); pen.arc(x,y,age ? 5 : 10,0,2*Math.PI); pen.fill();
      }
    }
  }
  pen.globalAlpha=1;
  pen.fillStyle='#69909c';
  frames[index].b.forEach((value,k) => pen.fillRect(22+k*90,275,82,-Math.max(3,56*value)));
}
const query = byId('query'), includeAudio = byId('audio');
const titles = {bach:'Bach',liszt:'Liszt'};
let request;
function report(step) {
  for (const id of ['bach','liszt']) {
    const entry = step.list.find(c => c.id === id);
    byId(id).textContent = entry ? entry.distance.toFixed(3) : '—';
  }
  byId('wins').textContent = step.run + ' / 3';
}
function reset() {
  cancelAnimationFrame(request);
  byId('clock').textContent='0.0 s';
  byId('status').textContent='Ready to match';
  byId('run').textContent='Run recognition →';
  byId('reveal').hidden=true;
  byId('hint').textContent='Lower distance means a closer match. Three clear wins trigger a decision.';
  const frames = Takes[+query.value].frames;
  const first = frames.findIndex(f=>f.p.length===32);
  paint(frames,Math.max(0,first));
  report({list:[],run:0});
}
function run() {
  reset();
  player.pause();
  const i = +query.value;
  const frames = Takes[i].frames;
  const iterator = Recogniser.trace(i,!includeAudio.checked);
  const started = performance.now();
  let last = -1, nextCheck = 27;
  byId('run').textContent='Restart ↻';
  byId('status').textContent='Observing…';
  byId('hint').textContent='Comparing the opening against the other three takes.';
  if (smallScreen.matches) document.querySelector('.lab').scrollIntoView({block:'center'});
  function tick(now) {
    const index = Math.min(frames.length-1,Math.floor((now-started)/100));
    if (last !== index) {
      last = index;
      while (nextCheck <= index) {
        const {value:step,done} = iterator.next();
        if (done) break;
        nextCheck += 3;
        report(step);
        if (step.list.length) byId('status').textContent='Comparing…';
        if (step.id) {
          paint(frames, Math.round(step.at*10));
          byId('clock').textContent=step.at.toFixed(1)+' s';
          byId('status').textContent=titles[step.id]+' recognised';
          byId('hint').textContent='Matched '+titles[step.id]+' after '+step.at.toFixed(1)+' s of the original recording. Lower distance wins.';
          byId('reveal').hidden=false;
          byId('reveal').href='#'+Takes[i].file;
          byId('run').textContent='Run again ↻';
          return;
        }
      }
      byId('clock').textContent=(index/10).toFixed(1)+' s';
      if (!calm.matches || index%10===0) paint(frames,index);
    }
    if (index < frames.length-1) request=requestAnimationFrame(tick);
    else byId('status').textContent='No clear match';
  }
  request=requestAnimationFrame(tick);
}
byId('run').onclick=run;
byId('reveal').onclick=event=>{event.preventDefault();watch(Takes[+query.value].file);};
includeAudio.onchange=query.onchange=reset;
reset();
