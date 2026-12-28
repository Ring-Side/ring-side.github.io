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
    find('tbody').innerHTML = rows.map((row,i)=>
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
    replay.poster = file + '.webp';
    replay.src = file + '.mp4';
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
