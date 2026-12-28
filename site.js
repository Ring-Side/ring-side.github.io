let pairedPlayback = false;
const find = selector => document.querySelector(selector);
const hardware = document.querySelectorAll('.hardware video');
find('.primary').onclick = () => hardware[0].play().catch(()=>{});
document.addEventListener('play', event => {
  if(event.target.tagName==='VIDEO' && !event.target.paused) {
    if (pairedPlayback && event.target.closest('#cases')) return;
    if (pairedPlayback) pausePair();
    for(const player of document.querySelectorAll('video')) if(player!==event.target) player.pause();
  }
},true);
const models = {a3:'A3',g1:'G1-29',g1_23dof:'G1-23',h1:'H1',h1_2:'H1-2',h2:'H2',r1:'R1',n1:'N1',t1:'T1',pm:'PM',x2_29dof:'X2',adam_pro:'Adam Pro'};
for(const [file,name] of Object.entries(models)){
  find('#robots').insertAdjacentHTML('beforeend','<figure><img loading="lazy" alt="" src="./'+file+'.png"><figcaption>'+name+'</figcaption></figure>');
}

// Layout, strike paths and clean hits describe the replay (blue, red).
// D, score and falls cover all 64 seats for that matchup.
const matchups = {
  'a3': {
    ringcraft: {"layout": 9, "paths": [38, 39], "hits": [11, 18], "D": "78.07", "score": null, "falls": 0},
    guard: {"layout": 6, "paths": [8, 2], "hits": [2, 0], "D": "59.15", "score": "63.44", "falls": 0},
    balanced: {"layout": 3, "paths": [30, 10], "hits": [7, 4], "D": "74.67", "score": "80.97", "falls": 0},
    advance: {"layout": 21, "paths": [36, 29], "hits": [19, 12], "D": "78.14", "score": "64.00", "falls": 0},
    evade: {"layout": 23, "paths": [28, 2], "hits": [4, 3], "D": "75.45", "score": "86.01", "falls": 0},
  },
  'g1-29': {
    ringcraft: {"layout": 5, "paths": [25, 27], "hits": [6, 5], "D": "84.45", "score": null, "falls": 0},
    guard: {"layout": 14, "paths": [13, 0], "hits": [5, 0], "D": "84.54", "score": "73.22", "falls": 0},
    balanced: {"layout": 11, "paths": [13, 9], "hits": [3, 2], "D": "84.26", "score": "63.65", "falls": 0},
    advance: {"layout": 7, "paths": [25, 31], "hits": [7, 7], "D": "84.28", "score": "52.97", "falls": 0},
    evade: {"layout": 27, "paths": [12, 0], "hits": [3, 1], "D": "82.77", "score": "70.04", "falls": 1},
  },
};
const replay = find('#simulation video');
function displayMatch(switchVideo) {
  const model = find('#models [aria-pressed=true]');
  const match = find('#opponents [aria-pressed=true]');
  const key = match.dataset.match;
  const red = key === 'ringcraft' ? 'RingCraft' : match.textContent;
  const {layout, paths, hits, D, score, falls} = matchups[model.dataset.model][key];
  const title = model.textContent + ' · RingCraft vs ' + red;
  find('.red').textContent = red;
  find('.round').textContent = 'Layout ' + layout + ' · Strike paths ' + paths.join(' / ') +
    ' · Clean hits ' + hits.join(' / ');
  find('.aggregate').textContent = 'Diversity ' + D + (score ? ' · Mean score ' + score : '') +
    ' · Falls ' + falls + '/64';
  find('.sample').textContent = model.textContent + ' · All 64 seats';
  replay.setAttribute('aria-label', title);
  if (switchVideo) {
    const file = 'match-' + model.dataset.model + '-' + key;
    const version = model.dataset.model === 'a3' ? '?v=6' : '';
    replay.poster = file + '.webp' + version;
    replay.src = file + '.mp4' + version;
    replay.play().catch(()=>{});
  }
}
for (const control of document.querySelectorAll('.controls button')) {
  control.onclick = () => {
    if (control.getAttribute('aria-pressed') === 'true') return;
    for (const button of control.parentElement.children) button.setAttribute('aria-pressed', button === control);
    displayMatch(true);
  };
}
displayMatch(false);

// Controlled joints, simulated seconds, body RMS (cm), joint RMS (rad).
const motionData = {"a3": [29, 92.68, 3.322482, 0.1093545], "g1": [29, 92.68, 2.97738, 0.0872279], "g1_23dof": [23, 92.68, 2.881771, 0.0902476], "h1": [19, 92.68, 4.754476, 0.1046256], "h1_2": [27, 92.68, 3.836248, 0.1020496], "h2": [29, 92.68, 4.360222, 0.1388523], "r1": [24, 92.68, 2.62656, 0.0877312], "n1": [23, 92.68, 2.641312, 0.108974], "t1": [21, 92.68, 3.694903, 0.1246983], "pm": [23, 92.68, 3.592245, 0.109863], "x2_29dof": [29, 93.32, 4.107124, 0.3127435], "adam_pro": [29, 93.32, 5.299738, 0.1544278]};
const tracker = find('#tracking video');
function selectTrack(id) {
  const grid = id==='all';
  const button = grid ? find('#allTracks') : find('#track-'+id);
  if(button.getAttribute('aria-pressed')==='true') {
    if(tracker.paused)tracker.play().catch(()=>{});
    return;
  }
  for(const item of document.querySelectorAll('#tracking button'))item.setAttribute('aria-pressed',item===button);
  const name = grid ? 'All 12 robots' : models[id];
  const meta = grid ? 'First 12 seconds' : motionData[id][0]+' joints · '+motionData[id][1].toFixed(2)+' s';
  find('#trackName').innerHTML=name+' <small>Boxing-002 · '+meta+'</small>';
  const resume = grid || tracker.ended || tracker.currentTime>=motionData[id][1] ? 0 : tracker.currentTime;
  tracker.setAttribute('aria-label','Boxing-002 on '+name);
  if (grid)tracker.poster='track-all.jpg?v=6';
  else tracker.removeAttribute('poster');
  tracker.src='track-'+id+'.mp4'+(grid || id==='a3' ? '?v=6' : '');
  tracker.onloadedmetadata=()=>{if(resume>0)tracker.currentTime=resume};
  tracker.play().catch(()=>{});
  const box=tracker.getBoundingClientRect();
  if(box.top<0||box.bottom>window.innerHeight)tracker.scrollIntoView({block:'center'});
}
find('#allTracks').onclick=()=>selectTrack('all');
for (const [id,values] of Object.entries(motionData)){
  const b=document.createElement('button');
  const body=values[2].toFixed(2),joint=values[3].toFixed(3);
  b.id='track-'+id;
  b.className='statLine';
  b.setAttribute('aria-pressed','false');
  b.setAttribute('aria-label','Watch '+models[id]+', body error '+body+' cm, joint error '+joint+' radians');
  b.innerHTML='<span>'+models[id]+'</span><span>'+body+'</span><span>'+joint+'</span>';
  b.onclick=()=>selectTrack(id);
  find('#tracks').append(b);
}

// Replay metadata are separate from the paper's 64-seat condition totals.
const stories = [{"id": "a3-amp", "controller": "AMP-Latent", "robot": "A3", "evaluator": "Guard", "headline": "AMP-Latent pitches forward against Guard", "description": "AMP-Latent wins 76.56% of decisive bouts against RingCraft. It falls in 6 of 64 self-play seats and 40 of 64 against Guard. Of those 40 falls, 25 occur in the first 20 seconds.", "selfHits": 40, "layout": 22, "seat": "blue", "fall": 11.1, "files": ["a3-amp-22-pair", "a3-amp-22-guard-hold"], "source": "We re-recorded these bouts with the release policies and arena. The fall time and clean-hit counts match the original evaluation. The fall clip holds its last frame for 1.6 seconds."}, {"id": "a3-amp", "controller": "AMP-Latent", "robot": "A3", "evaluator": "Guard", "headline": "AMP-Latent falls backward at the ropes", "description": "In a second layout, AMP-Latent again stays upright throughout self-play. Watch the blue robot step toward Guard and lose its footing near the ropes.", "selfHits": 40, "layout": 7, "seat": "blue", "fall": 9.02, "files": ["a3-amp-pair", "a3-amp-guard-hold"], "source": "We re-recorded these bouts with the release policies and arena. The fall time and clean-hit counts match the original evaluation. The fall clip holds its last frame for 1.6 seconds."}, {"id": "g1-striker", "controller": "RoboStriker", "robot": "G1-29", "evaluator": "Advance", "headline": "RoboStriker loses its footing against Advance", "description": "RoboStriker already falls in 28 of 64 self-play seats. Against Advance, which closes the distance, the count rises to 47 of 64. Its mean score against Advance is 23.35 out of 100.", "selfHits": 3, "layout": 19, "seat": "blue", "fall": 9.36, "files": ["g1-striker-pair", "g1-striker-advance-hold"], "source": "We re-recorded these bouts with the release policies and arena. The fall time and clean-hit counts match the original evaluation. The fall clip holds its last frame for 1.6 seconds."}];
const fallTimes = {"a3-amp": {"Self-play": [6.4, 6.58, 6.76, 13.1, 29.86, 35.86], "Guard": [2.64, 3.1, 5.54, 7.22, 8.02, 8.46, 8.54, 9.02, 10.42, 11.1, 11.4, 11.96, 12.22, 12.26, 12.46, 12.52, 12.78, 13.78, 14.06, 14.46, 15.7, 15.92, 17.14, 17.72, 19.24, 20.08, 21.0, 21.7, 21.7, 22.18, 22.8, 24.42, 25.1, 25.54, 26.72, 27.94, 31.34, 31.96, 33.98, 34.3], "Balanced": [5.02, 5.18, 6.38, 7.9, 9.84, 14.06, 14.52, 15.12, 15.9, 18.12, 22.4, 22.94, 25.4, 28.24, 28.6, 29.42, 29.6, 33.34], "Advance": [4.24, 5.88, 8.54, 8.58, 9.12, 9.36, 9.52, 9.72, 10.02, 10.12, 10.52, 14.06, 16.12, 16.76, 16.9, 18.62, 18.84, 19.98, 20.14, 20.58, 20.64, 20.74, 21.8, 22.42, 23.56, 24.98, 25.2, 27.44, 27.5, 28.02, 30.88, 32.46, 33.3, 36.26, 36.92, 39.02], "Evade": [3.94, 6.18, 8.16, 8.96, 9.7, 9.78, 11.56, 11.58, 11.62, 12.16, 12.62, 12.72, 14.84, 15.68, 16.16, 20.98, 22.28, 27.08, 30.66, 37.84, 38.28, 38.8]}, "g1-striker": {"Self-play": [4.68, 4.78, 5.1, 5.18, 5.5, 6.14, 6.96, 7.54, 7.78, 8.06, 8.62, 11.92, 11.98, 12.86, 13.14, 13.56, 14.5, 14.88, 15.64, 15.8, 17.9, 22.96, 25.34, 26.46, 26.76, 29.22, 33.42, 39.24], "Guard": [4.8, 4.82, 5.72, 7.4, 8.06, 10.38, 10.9, 11.22, 11.98, 12.7, 14.8, 16.02, 16.64, 20.94, 23.84, 25.34, 26.04, 26.24, 29.16, 37.56], "Balanced": [4.16, 4.28, 4.54, 4.56, 4.64, 4.74, 4.84, 4.96, 6.26, 6.44, 6.68, 6.82, 7.2, 7.38, 9.58, 11.08, 11.1, 12.0, 13.3, 14.5, 15.9, 16.16, 17.98, 19.64, 19.8, 20.0, 21.2, 22.12, 23.28, 23.42, 24.08, 25.0, 32.26, 32.86], "Advance": [2.76, 2.78, 2.84, 2.96, 4.18, 4.5, 4.72, 4.9, 4.96, 5.2, 5.74, 6.68, 8.58, 9.36, 9.4, 10.24, 11.32, 11.34, 12.2, 12.4, 12.82, 15.24, 15.88, 16.44, 18.1, 18.54, 18.9, 20.8, 20.84, 22.64, 22.86, 23.92, 27.02, 27.78, 28.7, 29.06, 29.24, 31.46, 33.22, 34.0, 34.88, 35.78, 35.88, 37.38, 37.72, 38.46, 38.82], "Evade": [2.92, 4.96, 5.72, 5.82, 5.9, 7.94, 8.32, 8.42, 8.74, 12.22, 14.56, 14.72, 16.28, 17.76, 22.32, 25.3, 25.58, 26.12, 27.46, 30.2, 31.24, 31.44, 32.24, 33.7, 34.34, 36.6, 37.18, 38.28]}};
const pair = Array.from(document.querySelectorAll('#cases video'));
const picker = find('#pairPicker');
let story, playRequest = 0, pairTime = 0;
function pausePair(){
  if(pairedPlayback && !pair[0].seeking) pairTime=pair[0].currentTime;
  playRequest++;
  pairedPlayback=false;
  pair.forEach(v=>v.pause());
  find('#pairPlay').textContent='Play both';
}
function movePair(seconds){
  pairTime=seconds;
  for (const v of pair) {
    if(v.readyState) v.currentTime=Math.min(seconds,Math.max(0,v.duration-.04));
    else v.currentTime=seconds;
  }
}
function startPair(at){
  pausePair();
  const request=playRequest;
  movePair(at);
  document.querySelectorAll('video').forEach(v=>{if(!pair.includes(v))v.pause()});
  pairedPlayback=true;
  find('#pairPlay').textContent='Pause both';
  Promise.all(pair.map(v=>v.play())).catch(()=>{
    if(request===playRequest) pausePair();
  });
}
find('#pairPlay').onclick=()=>{
  if(pairedPlayback){pausePair();return;}
  startPair(pair[0].ended || pair[1].ended || pairTime>=story.fall ? 0 : pairTime);
};
find('#toFall').onclick=()=>startPair(Math.max(0,story.fall-3));
find('#rewind').onclick=()=>startPair(0);
find('#slow').onclick=e=>{
  const on=e.currentTarget.getAttribute('aria-pressed')!=='true';
  e.currentTarget.setAttribute('aria-pressed',on);
  pair.forEach(v=>{v.defaultPlaybackRate=v.playbackRate=on ? 0.5 : 1});
};
for (const v of pair){
  v.addEventListener('pause',()=>{
    if(pairedPlayback && v.paused && !v.ended && !v.seeking) pausePair();
  });
  v.addEventListener('ended',()=>{
    if(pairedPlayback && v.ended) pausePair();
  });
  v.addEventListener('timeupdate',()=>{
    if(v===pair[0] && !v.seeking) pairTime=v.currentTime;
  });
  v.addEventListener('seeked',()=>{
    if(!pairedPlayback)return;
    const other=v===pair[0]?pair[1]:pair[0];
    if(!other.seeking && Math.abs(other.currentTime-v.currentTime)>.3 && v.currentTime<other.duration)
      other.currentTime=v.currentTime;
  });
}
function showStory(index){
  pausePair();
  story=stories[index];
  pairTime=0;
  const {controller,robot,evaluator,layout,seat,fall,files,counts,headline,description,source}=story;
  [...picker.children].forEach((b,i)=>b.setAttribute('aria-pressed',i===index));
  find('#pairHeading').textContent=headline;
  find('#pairStory').textContent=description;
  const ready=!!files;
  for(const key of ['.pairView','.pairTools','#origin','a[href="examples.csv"]'])find('#cases '+key).hidden=!ready;
  find('#cutoff').value=40;
  drawCounts();
  if(!ready)return;
  find('#selfEnd').textContent='40 s upright · '+story.selfHits+' clean hits by blue';
  find('#foe').textContent='Against '+evaluator;
  find('#foeEnd').textContent='Fall at '+fall.toFixed(2)+' s';
  find('#viewInfo').textContent=robot+' · Layout '+layout+' · '+controller+' in '+seat;
  find('#origin').textContent=source;
  pair.forEach((v,i)=>{
    v.poster=files[i]+'.webp';
    v.src=files[i]+'.mp4';
    v.setAttribute('aria-label',controller+' on '+robot+(i?' against '+evaluator:' in self-play'));
    v.defaultPlaybackRate=v.playbackRate=find('#slow').getAttribute('aria-pressed')==='true' ? 0.5 : 1;
    v.load();
  });
}
function drawCounts(){
  const t=+find('#cutoff').value;
  const evaluator=story.evaluator;
  find('#elapsed').textContent=t+' s';
  find('#cutoff').setAttribute('aria-valuetext',t+' seconds');
  find('#fallBars').replaceChildren();
  for(const [opponent,times] of Object.entries(fallTimes[story.id])){
    const n=times.filter(s=>s<=t).length;
    const line=document.createElement('div');
    line.className=opponent==='Self-play'?'mirror':opponent===evaluator?'focus':'neutral';
    line.innerHTML='<span>'+opponent+'</span><div><meter aria-label="'+opponent+' falls" min="0" max="64" value="'+n+'"></meter></div><b>'+n+' / 64</b><span>'+(n*100/64).toFixed(2)+'%</span>';
    find('#fallBars').append(line);
  }
}
find('#cutoff').oninput=drawCounts;
stories.forEach(({controller,evaluator,layout},i)=>{
  const btn=document.createElement('button');
  btn.type='button';
  btn.textContent=controller+' · '+evaluator+(layout!==undefined?' · '+String(layout).padStart(2,'0'):'');
  btn.onclick=()=>showStory(i);
  picker.append(btn);
});
if(stories.length)showStory(0);
