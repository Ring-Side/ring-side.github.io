const find = selector => document.querySelector(selector);
const hardware = document.querySelectorAll('.hardware video');
find('.primary').onclick = () => hardware[0].play().catch(()=>{});
document.addEventListener('play', event => {
  if(event.target.tagName==='VIDEO') {
    for(const player of document.querySelectorAll('video')) if(player!==event.target) player.pause();
  }
},true);
const models = {a3:'A3',g1:'G1-29',g1_23dof:'G1-23',h1:'H1',h1_2:'H1-2',h2:'H2',r1:'R1',n1:'N1',t1:'T1',pm:'PM',x2_29dof:'X2',adam_pro:'Adam Pro'};
for(const [file,name] of Object.entries(models)){
  find('#robots').insertAdjacentHTML('beforeend','<figure><img loading="lazy" alt="" src="./'+file+'.png"><figcaption>'+name+'</figcaption></figure>');
}

const comparisons = {
  'Systems': [
    ['NCP','Avatar','80.40','66.01','Full state, force','','4.38',''],
    ['SMPLOlympics/PULSE','Avatar','53.76','25.74','Full state, force','','16.25',''],
    ['GGSD','G1-23','80.34','47.98','Full state, clock, HP','10.43','26.56','43.75'],
    ['HoloBoxing','G1-29','84.50','75.78','Pose, velocity, clock, score','26.88','14.38','85.94'],
    ['RoboStriker','G1-29','45.03','36.77','Pose','65.79','49.06','34.38'],
    ['RingCraft','G1-29','84.06','61.97','Pose','79.44','0.31','']
  ],
  'Action spaces': [
    ['AMP-regularized latent','A3','62.13','48.08','Pose','27.01','38.13','76.56'],
    ['RingCraft (semantic motion)','A3','73.10','71.06','Pose','60.62','0.00','']
  ],
  'Trackers': [
    ['RingCraft + SuperMimic','A3','72.80','74.42','Pose','41.75','1.56','75.00'],
    ['RingCraft + ScaleBFM','A3','69.34','67.03','Pose','50.90','0.00','56.25'],
    ['RingCraft (Seam Adapter)','A3','73.10','71.06','Pose','60.62','0.00','']
  ]
};
for (const [name, rows] of Object.entries(comparisons)) {
  const b = document.createElement('button');
  b.textContent = name;
  b.onclick = ()=>{
    for(const tab of find('#tabs').children) tab.setAttribute('aria-pressed',tab===b);
    find('#results tbody').innerHTML = rows.map((row,i)=>
      '<tr'+(i===rows.length-1?' class="ours"':'')+'>'+row.map(value=>'<td>'+(value||'—')+'</td>').join('')+'</tr>'
    ).join('');
    find('#caption').textContent = 'Direct win reports each row’s win rate against RingCraft on '+(name==='Systems'?'G1-29':'A3')+' excluding draws. D measures diversity, R robustness, P physical deployability and F fall rate. Pose includes onboard proprioception and external pose tracking. Dashes indicate inapplicable or unreported values.';
  };
  find('#tabs').append(b);
}
find('#tabs button').click();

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

// Rows are in layout order. Each tuple holds the result for the baseline,
// its hits, RingCraft hits, and whether a fall ended the bout.
const baselines = {"HoloBoxing":{"base":{"scores":["84.42","72.04","73.37","78.26"],"falls":46,"R":"75.78"},"rc":{"scores":["73.22","63.65","52.97","70.04"],"falls":1,"R":"61.97"},"model":"G1-29","ref":"G1-29","wins":55,"pct":"85.94","bouts":[["L",6,2,1],["W",10,3,0],["L",2,8,1],["W",8,7,0],["W",6,4,0],["W",11,5,0],["W",11,5,0],["W",14,6,0],["W",12,6,0],["W",1,0,0],["W",19,7,0],["W",11,5,0],["W",15,5,0],["W",10,3,0],["W",11,5,0],["L",3,4,1],["W",15,11,0],["W",14,3,0],["W",8,10,0],["W",8,4,0],["W",14,7,0],["W",8,5,0],["W",2,1,1],["W",11,8,0],["W",8,5,0],["W",8,3,0],["W",13,8,0],["W",4,1,1],["L",5,10,0],["W",9,6,0],["W",8,3,0],["W",9,8,0],["W",11,8,0],["W",9,5,0],["W",13,9,0],["W",11,9,0],["W",12,8,0],["L",2,6,0],["L",4,3,1],["L",0,0,1],["W",11,5,0],["W",11,2,0],["W",8,7,0],["W",1,0,1],["W",9,8,0],["W",10,9,0],["W",14,5,0],["L",10,6,1],["W",13,12,0],["W",12,2,0],["W",14,7,0],["W",5,7,0],["W",7,3,0],["W",7,2,0],["W",8,7,0],["W",10,4,0],["L",0,0,1],["W",12,6,0],["W",5,7,0],["W",6,0,1],["W",12,9,0],["W",9,5,0],["W",11,7,0],["W",8,6,0]]},"RoboStriker":{"base":{"scores":["53.08","41.17","23.35","47.38"],"falls":157,"R":"36.77"},"rc":{"scores":["73.22","63.65","52.97","70.04"],"falls":1,"R":"61.97"},"model":"G1-29","ref":"G1-29","wins":22,"pct":"34.38","bouts":[["L",2,0,1],["L",7,0,1],["W",12,0,0],["L",2,0,1],["L",5,0,1],["W",9,0,0],["W",5,0,0],["L",2,0,1],["W",3,0,0],["L",1,0,1],["L",0,0,1],["W",8,0,0],["L",9,0,1],["L",6,0,1],["L",3,0,1],["L",2,0,1],["L",5,0,1],["W",4,0,0],["W",4,0,0],["L",3,0,1],["W",9,1,0],["W",7,0,0],["L",1,0,1],["W",8,1,0],["W",9,0,0],["L",3,0,1],["L",4,0,1],["L",0,0,1],["L",5,0,1],["L",2,0,1],["L",5,0,1],["L",7,0,1],["W",10,0,0],["L",6,0,1],["W",6,1,0],["L",8,0,1],["L",7,0,1],["W",9,1,0],["L",4,0,1],["L",2,0,1],["L",10,0,1],["L",3,0,1],["W",8,0,0],["W",11,0,0],["W",14,0,0],["L",5,1,1],["W",5,0,0],["L",5,0,1],["W",10,0,0],["W",6,0,0],["L",5,0,1],["L",0,0,1],["L",1,0,1],["L",0,0,1],["L",5,0,1],["L",2,0,1],["W",4,0,0],["L",7,0,1],["L",7,0,1],["L",1,1,1],["L",8,0,1],["L",1,0,1],["W",6,0,0],["L",6,0,1]]},"GGSD":{"base":{"scores":["51.85","47.18","43.30","55.81"],"falls":85,"R":"47.98"},"rc":{"scores":["73.22","63.65","52.97","70.04"],"falls":1,"R":"61.97"},"model":"G1-23","ref":"G1-29","wins":28,"pct":"43.75","bouts":[["L",0,1,0],["L",4,3,0],["L",0,1,0],["W",5,2,0],["W",3,1,0],["W",3,1,0],["W",4,1,0],["L",0,1,1],["W",4,1,0],["L",2,1,1],["W",2,2,0],["L",1,1,0],["W",5,3,0],["W",5,1,0],["L",2,4,0],["L",1,4,0],["L",0,0,1],["L",1,1,1],["W",4,1,0],["L",4,3,0],["L",1,1,0],["L",1,2,1],["L",2,0,1],["W",4,3,0],["W",4,0,0],["W",8,2,0],["L",0,0,1],["L",3,5,0],["W",9,4,0],["W",3,0,0],["W",6,2,0],["L",3,3,0],["L",2,3,0],["W",6,2,0],["L",0,5,1],["W",6,3,0],["W",6,2,0],["L",3,2,0],["L",5,3,1],["L",1,6,0],["L",3,2,0],["W",4,2,0],["W",7,3,0],["W",6,2,0],["L",3,5,1],["L",3,1,1],["L",1,8,0],["L",2,4,0],["W",3,1,0],["W",4,3,0],["L",0,5,0],["W",0,1,1],["W",6,4,0],["L",2,0,1],["L",4,1,1],["W",6,2,0],["L",2,3,0],["L",1,2,1],["W",3,1,0],["L",5,4,0],["W",6,2,0],["L",1,0,1],["L",2,4,0],["L",5,4,0]]},"AMP-Latent":{"base":{"scores":["36.70","68.42","38.67","63.68"],"falls":122,"R":"48.08"},"rc":{"scores":["63.44","80.97","64.00","86.01"],"falls":0,"R":"71.06"},"model":"A3","ref":"A3","wins":49,"pct":"76.56","bouts":[["W",34,14,0],["W",44,8,0],["W",26,13,0],["W",34,12,0],["L",13,6,1],["L",22,9,1],["L",17,7,1],["W",36,19,0],["W",47,15,0],["W",51,16,0],["W",47,15,0],["L",12,5,1],["W",38,13,0],["W",36,18,0],["W",42,10,0],["W",44,16,0],["L",25,10,1],["W",36,17,0],["W",37,11,0],["W",45,21,0],["W",43,10,0],["W",50,11,0],["W",34,16,0],["W",50,16,0],["L",50,13,1],["L",45,11,1],["W",62,12,0],["W",45,12,0],["L",16,6,1],["W",40,12,0],["L",0,0,1],["W",47,10,0],["W",49,8,0],["L",46,14,1],["L",29,6,1],["W",52,10,0],["W",43,14,0],["W",37,13,0],["W",40,13,0],["W",42,11,0],["W",35,16,0],["L",3,0,1],["L",24,6,1],["W",34,17,0],["W",30,11,0],["W",45,11,0],["W",44,14,0],["W",46,17,0],["L",27,11,1],["W",38,15,0],["W",39,11,0],["L",10,4,1],["W",41,12,0],["W",57,14,0],["W",41,17,0],["W",48,12,0],["W",40,17,0],["W",39,13,0],["W",32,11,0],["W",32,19,0],["W",33,13,0],["W",51,17,0],["W",29,14,0],["W",65,10,0]]},"SuperMimic":{"base":{"scores":["81.62","80.89","62.91","87.62"],"falls":5,"R":"74.42"},"rc":{"scores":["63.44","80.97","64.00","86.01"],"falls":0,"R":"71.06"},"model":"A3","ref":"A3","wins":48,"pct":"75.00","bouts":[["W",15,16,0],["W",14,16,0],["L",8,11,0],["W",8,9,0],["W",13,12,0],["W",12,11,0],["L",10,15,0],["W",12,6,0],["L",10,18,0],["L",6,16,0],["L",9,12,0],["W",13,6,0],["W",11,11,0],["W",11,12,0],["L",9,12,0],["W",11,10,0],["W",14,9,0],["W",16,12,0],["L",7,15,0],["W",8,8,0],["L",10,10,0],["W",9,11,0],["W",9,8,0],["W",12,14,0],["L",10,10,0],["W",13,10,0],["L",9,15,0],["W",14,7,0],["W",9,9,0],["W",14,9,0],["W",14,4,0],["L",11,13,0],["W",13,10,0],["W",7,8,0],["W",21,13,0],["W",17,13,0],["W",13,12,0],["W",10,8,0],["W",9,13,0],["W",8,7,0],["W",15,12,0],["W",12,16,0],["L",6,11,0],["W",11,7,0],["W",13,8,0],["W",16,14,0],["W",7,7,0],["W",6,5,0],["W",12,8,0],["W",20,16,0],["L",9,10,0],["W",14,13,0],["W",16,13,0],["L",10,10,0],["W",13,9,0],["W",10,8,0],["W",12,13,0],["W",12,13,0],["W",11,10,0],["W",12,8,0],["W",9,8,0],["L",11,12,0],["W",14,7,0],["L",9,11,0]]},"ScaleBFM":{"base":{"scores":["56.91","78.52","60.95","85.24"],"falls":0,"R":"67.03"},"rc":{"scores":["63.44","80.97","64.00","86.01"],"falls":0,"R":"71.06"},"model":"A3","ref":"A3","wins":36,"pct":"56.25","bouts":[["W",9,11,0],["W",10,7,0],["W",14,11,0],["L",7,8,0],["L",13,9,0],["W",11,10,0],["W",10,6,0],["W",8,7,0],["L",8,10,0],["W",12,12,0],["L",8,15,0],["W",8,4,0],["L",9,10,0],["W",10,8,0],["L",12,10,0],["L",14,13,0],["L",6,12,0],["L",9,9,0],["W",12,6,0],["L",13,14,0],["L",9,12,0],["W",11,8,0],["W",10,8,0],["W",13,6,0],["L",12,13,0],["W",7,10,0],["W",13,11,0],["W",12,5,0],["W",11,9,0],["W",9,8,0],["W",12,8,0],["L",11,10,0],["W",12,12,0],["W",12,9,0],["W",12,9,0],["L",12,11,0],["W",10,7,0],["L",12,13,0],["W",13,9,0],["W",8,10,0],["W",8,7,0],["L",9,11,0],["W",13,10,0],["L",7,11,0],["L",7,13,0],["L",7,8,0],["L",6,14,0],["L",10,12,0],["W",13,9,0],["W",14,5,0],["L",11,10,0],["W",11,5,0],["W",9,4,0],["L",9,11,0],["W",12,9,0],["W",13,11,0],["L",11,11,0],["W",11,7,0],["L",9,10,0],["W",12,8,0],["L",10,10,0],["W",14,9,0],["L",6,12,0],["L",7,7,0]]}};
function baseline(name){
  const d=baselines[name];
  for(const b of find('#systems').children)b.setAttribute('aria-pressed',b.textContent===name);
  const desc=['SuperMimic','ScaleBFM'].includes(name)?'RingCraft + '+name:name;
  find('#duel').textContent=desc+' ('+d.model+') vs RingCraft ('+d.ref+')';
  find('#percent').textContent=d.pct+'%';
  find('#record').textContent=d.wins+' wins · '+(64-d.wins)+' losses';
  find('#bWins').textContent=name+' win';
  find('#challenger').textContent=name;
  const panel=find('#outcomes');
  panel.replaceChildren();
  const firstFall=d.bouts.findIndex(([r,x,y,f])=>f&&r==='L'&&x>y);
  const show=(button,label)=>{
    const old=panel.querySelector('[aria-pressed=true]');
    if(old)old.setAttribute('aria-pressed','false');
    button.setAttribute('aria-pressed','true');
    find('#outcome').textContent=label;
  };
  for(const [i,[result,x,y,fall]] of d.bouts.entries()){
    const seat=i<32?'A':'B';
    if(i%32===0){
      const row=document.createElement('div');
      row.className='layoutRow';
      row.innerHTML='<span>Side '+seat+'</span><div></div>';
      panel.append(row);
    }
    const cell=document.createElement('button');
    const who=result==='W'?name:'RingCraft', loser=result==='W'?'RingCraft':name;
    const label='Side '+seat+' · Layout '+(i%32)+' · '+who+' won '+(fall?'when '+loser+' fell':'on points')+'. Clean hits — '+name+' '+x+', RingCraft '+y+'.';
    cell.className=(result==='W'?'won':'lost')+(fall?' fall':'');
    cell.setAttribute('aria-label',label);
    cell.setAttribute('aria-pressed','false');
    cell.title=label;
    cell.onclick=()=>show(cell,label);
    panel.lastElementChild.lastElementChild.append(cell);
    if(i===Math.max(0,firstFall))cell.click();
  }
  const label=['Guard','Balanced','Advance','Evade','Robustness (R)','Falls'];
  const values=who=>[...who.scores,who.R,who.falls+'/320'];
  const a=values(d.base),b=values(d.rc);
  find('#styleRows').innerHTML=label.map((k,i)=>'<tr><th scope="row">'+k+'</th><td>'+a[i]+'</td><td>'+b[i]+'</td></tr>').join('');
}
for(const name of Object.keys(baselines)){
  const b=document.createElement('button');
  b.textContent=name;
  b.onclick=()=>baseline(name);
  find('#systems').append(b);
}
baseline('HoloBoxing');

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
