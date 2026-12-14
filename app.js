// Standalone studio. The workout clock and the demonstration playhead are independent.
const el=id=>document.getElementById(id);
const icons={
  play:'M7 4l13 8-13 8Z',pause:'M6 4h4v16H6zM14 4h4v16h-4z',
  again:'M3 11a9 9 0 1 1 2 7M3 5v6h6',close:'M6 6l12 12M6 18 18 6',
  expand:'M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5',small:'M9 4v5H4m11-5v5h5M4 15h5v5m6 0v-5h5',
  orbit:'M3 12c0-5 18-5 18 0s-18 5-18 0m5-7 3 3-3 3m5 3 3 2-3 3',
  target:'M12 5a7 7 0 1 0 .01 0M12 2v5m0 10v5M2 12h5m10 0h5M12 12h.01',
  info:'M12 2a10 10 0 1 0 .01 0M12 11v5m0-9v.1',
  volume:'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8m3-11q6 7 0 14',
  mute:'M3 9h4l5-4v14l-5-4H3zM16 10l5 5m0-5-5 5',
  left:'M20 12H4m7-7-7 7 7 7',right:'M4 12h16m-7-7 7 7-7 7',chev:'m9 6 6 6-6 6',
  prev:'M5 5v14M19 5 9 12l10 7z',skip:'M19 5v14M5 5l10 7-10 7z',
  search:'M10 3a7 7 0 1 0 .01 0M15 15l6 6',
  sun:'M12 7.5a4.5 4.5 0 1 0 .01 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M19 5l-1.4 1.4M6.4 17.6 5 19',
  breeze:'M3 8h9a3 3 0 1 0-3-3M2 12h17a2 2 0 1 0-2-2M4 16h9a2.5 2.5 0 1 1-2.5 2.5',
  open:'M14 4h6v6m0-6-10 10M10 5H5v14h14v-5',done:'M4 12l6 6L20 6',
  cube:'M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5m-9 5v10',
  focus:'M12 3a9 9 0 1 0 .01 0M12 8a4 4 0 1 0 .01 0',
  gear:'M3 6v12m3-9v6m12-6v6m3-9v12M6 12h12M1 12h2m18 0h2'
};
function icon(k,n=19){
  const fill=['play','pause'].includes(k)?'currentColor':'none';
  return '<svg aria-hidden="true" viewBox="0 0 24 24" width="'+n+'" height="'+n+'" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="'+fill+'"><path d="'+icons[k]+'"/></svg>';
}
document.querySelectorAll('[data-icon]').forEach(b=>b.insertAdjacentHTML('afterbegin',icon(b.dataset.icon)));
function label(id,str){el(id).title=str;el(id).setAttribute('aria-label',str)}
function pressed(b,value){b.setAttribute('aria-pressed',String(value))}
function clockText(v){const t=Math.max(0,Math.ceil(v));return String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')}
function sideName(id,side){
  const suffix=MOVES[id].side;
  if(!suffix||side===null)return '';
  if(suffix==='direction')return side?'Backward':'Forward';
  return (side?'Right ':'Left ')+suffix;
}
const ids=Object.keys(MOVES),studio3d=studio(),screenCanvas=el('screen'),scrub=el('scrub');
let day=1,round=1,preview='rock',warmOpen=false,mode='plan',move='',which=1,angle=0,elevation=0,
    playing=true,speed=1,playhead=0,dirty=true,drag=null,then=0,lastPaint=0;
const thumbs=new Map();
function thumbnail(id){return '<canvas aria-hidden="true" width="340" height="222" data-thumb="'+id+'"></canvas>'}
const phases={step:.30,arms:.25,march:.25,walk:.25,side:.25,bird:.25,turn:.25,swing:.25,pivot:.25,tap:.25,clock:.47,gate:.46};
function fillThumb(c){
  const id=c.dataset.thumb;
  if(!thumbs.has(id)){
    const pic=document.createElement('canvas');pic.width=340;pic.height=222;
    studio3d.render(pic,id,phases[id]??.48,1,0,true);
    thumbs.set(id,pic);
  }
  c.getContext('2d').drawImage(thumbs.get(id),0,0,c.width,c.height);
  c.dataset.ready='1';
}
function drawNextThumb(){
  for(const c of document.querySelectorAll('canvas[data-thumb]:not([data-ready])')){
    if(!c.offsetWidth)continue;
    if(!thumbs.has(c.dataset.thumb)){fillThumb(c);return}
    fillThumb(c);
  }
}
function sizeScreen(){
  const f=Math.min(window.devicePixelRatio||1,1.7,1350/Math.max(1,screenCanvas.clientWidth));
  if(screenCanvas.clientWidth){
    screenCanvas.width=Math.round(f*screenCanvas.clientWidth);
    screenCanvas.height=Math.round(f*screenCanvas.clientHeight);dirty=true;
  }
}
new ResizeObserver(sizeScreen).observe(screenCanvas);
function setPlaying(state){
  playing=state;
  el('motion').innerHTML=icon(playing?'pause':'play',16);
  label('motion',playing?'Pause demonstration':'Play demonstration');
}
function resetCamera(){angle=elevation=0;dirty=true}
function cycle(now){
  const dt=then?(now-then)/1000:0;then=now;
  if(mode==='live'&&!paused)tick(now);
  if(!el('plan').hidden&&move&&screenCanvas.clientWidth){
    if(playing){
      const timed=mode==='live'&&intervals[idx].phase==='work';
      const holdMove=timed&&['plank','balance','hip'].includes(move);
      const seconds=timed?({balance:20,hip:20,split:5,squat:40/9,calf:40/11,row:4,bridge:40/9}[move]||SHOTS[move][5]):SHOTS[move][5];
      playhead+=Math.min(dt,.24)*speed/seconds;
      if(holdMove&&playhead>=1){playhead=1;setPlaying(false);dirty=true}
      else playhead%=1;
    }
    if(dirty||(playing&&now-lastPaint>=30)){
      studio3d.render(screenCanvas,move,playhead,which,angle,false,1,elevation);
      scrub.value=Math.round(playhead*1000);scrub.style.setProperty('--part',playhead*100+'%');
      lastPaint=now;dirty=false;
    }
  }
  drawNextThumb();requestAnimationFrame(cycle);
}
el('motion').onclick=()=>{if(playhead===1)playhead=0;setPlaying(!playing)};
el('replay').onclick=()=>{playhead=0;setPlaying(true);dirty=true};
el('speed').onclick=()=>{speed=speed===1?.5:1;el('speed').textContent=speed+'×'};
scrub.oninput=()=>{setPlaying(false);playhead=+scrub.value/1000;dirty=true};
el('camera').onclick=()=>{angle=(angle+90)%360;dirty=true};
el('reset').onclick=resetCamera;
screenCanvas.onpointerdown=e=>{
  screenCanvas.setPointerCapture(e.pointerId);
  drag={x:e.clientX,y:e.clientY,angle,elevation};
};
screenCanvas.onpointermove=e=>{
  if(!drag)return;
  angle=drag.angle-(e.clientX-drag.x)*.56;
  elevation=clip(drag.elevation+(e.clientY-drag.y)*.23,-16,43);dirty=true;
};
screenCanvas.onlostpointercapture=()=>drag=null;
screenCanvas.onkeydown=e=>{
  if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){
    e.preventDefault();
    angle+=e.key==='ArrowLeft'?-15:e.key==='ArrowRight'?15:0;
    elevation=clip(elevation+(e.key==='ArrowUp'?5:e.key==='ArrowDown'?-5:0),-16,43);dirty=true;
  }
};
function enlarge(yes){
  el('scene').classList.toggle('big',yes);el('expand').innerHTML=icon(yes?'small':'expand');
  label('expand',yes?'Reduce demonstration':'Enlarge demonstration');
}
el('expand').onclick=()=>enlarge(!el('scene').classList.contains('big'));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&el('scene').classList.contains('big'))enlarge(false)});
function setMove(id,side=1){
  move=id;which=side;const m=MOVES[id];playhead=0;resetCamera();setPlaying(true);
  screenCanvas.setAttribute('aria-label',m.name+'. '+m.note+' Drag or use arrow keys to rotate.');
  el('name').textContent=m.name;
  el('dose').textContent=m.dose;
  el('tags').innerHTML='<span>'+icon('focus',16)+m.area+'</span><i></i><span>'+icon('gear',16)+(m.gear==='None'?'No equipment':m.gear)+'</span>';
  el('cue').textContent=m.note;
  el('steps').innerHTML=m.steps.map(s=>'<li>'+s+'</li>').join('');
  el('tip').textContent=m.tip;
  el('guide').hidden=!m.url;
  if(m.url){
    el('guide').href=m.url;
    el('guide').innerHTML=(['rock','hip'].includes(id)?'Open GOATA guide':'Related exercise guide')+icon('open',15);
  }
  el('sideSelect').innerHTML=m.side&&mode!=='live'?[0,1].map(i=>'<button data-side="'+i+'" aria-pressed="'+(i===side)+'">'+sideName(id,i)+'</button>').join(''):'';
  el('viewname').innerHTML=icon('cube',16)+'Drag to rotate';
}
el('sideSelect').onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  which=+b.dataset.side;playhead=0;resetCamera();setPlaying(true);
  el('sideSelect').querySelectorAll('button').forEach(x=>pressed(x,x===b));
};
function view(next){
  mode=next;
  const live=mode==='live',detail=mode==='detail',lib=mode==='library'||detail;
  document.body.className=live?'inWorkout':lib?'inLibrary':'';
  el('plan').hidden=mode==='library'||mode==='done';
  el('complete').hidden=mode!=='done';el('browse').hidden=mode!=='library';
  el('runner').hidden=el('active').hidden=!live;
  el('week').hidden=el('routine').hidden=mode!=='plan';
  el('returnBar').hidden=el('detail').hidden=!detail;
  el('library').toggleAttribute('aria-current',lib);el('workouts').toggleAttribute('aria-current',!lib);
  el(lib?'library':'workouts').setAttribute('aria-current','page');
  if(detail)el('detail').prepend(el('form'));else el('about').append(el('form'));
  enlarge(false);window.scrollTo(0,0);dirty=true;
}
function drawWeek(){
  el('week').innerHTML=DAYS.map((x,i)=>'<button data-day="'+i+'" aria-pressed="'+(day===i)+'" aria-label="'+x.day+', '+x.title+'"><span class="dayLabel">'+x.short+'</span><span class="dayName">'+x.title+'</span></button>').join('');
}
function entry(id){
  const m=MOVES[id];
  return '<button class="entry" data-move="'+id+'"'+(preview===id?' aria-current="true"':'')+'><span class="thumb">'+thumbnail(id)+'</span>'+m.name+'<small>'+(['march','step','arms'].includes(id)?m.dose:m.side?'20s / side':'40 sec')+'</small>'+icon('chev')+'</button>';
}
function drawQueue(){
  const d=DAYS[day],list=movesFor(day,round);
  el('focus').textContent=d.day+' · 20 min';
  el('sessionName').textContent=d.title;pressed(el('first'),round===1);pressed(el('second'),round===2);
  el('queue').innerHTML='<button class="warm" id="warm" aria-expanded="'+warmOpen+'"><span class="thumb">'+icon('sun')+'</span>Warm-up<small>5 min</small>'+icon('chev')+'</button><div '+(warmOpen?'':'hidden')+'>'+['march','step','arms'].map(entry).join('')+'</div><div class="hairline"></div>'+list.map(entry).join('')+'<div class="hairline"></div><button class="warm" data-move="walk"'+(preview==='walk'?' aria-current="true"':'')+'><span class="thumb">'+icon('breeze')+'</span>Cool-down walk<small>3 min</small>'+icon('chev')+'</button>';
  el('footnote').innerHTML='Two rounds of 40 seconds per move and 20 seconds to rest.'+(d.moves.includes('rock')?' Round 2 includes an optional Hip Series hold. <button class="inline" data-alt>Preview step-back taps</button>':'');
  el('start').innerHTML=icon('play',17)+' Start workout <small>20:00</small>';
}
function showPlan(){
  view('plan');drawWeek();drawQueue();setMove(preview);
}
function selectDay(d){
  day=d;round=1;warmOpen=false;preview=DAYS[day].moves[0];showPlan();
}
function chooseRound(r){
  round=r;preview=movesFor(day,r)[0];drawQueue();setMove(preview);
}
function choosePreview(id){
  preview=id;setMove(id);
  el('queue').querySelectorAll('[data-move]').forEach(b=>{
    if(b.dataset.move===id)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current');
  });
  if(el('scene').getBoundingClientRect().top<0)el('scene').scrollIntoView({block:'start'});
}
el('week').onclick=e=>{const b=e.target.closest('button');if(b)selectDay(+b.dataset.day)};
el('first').onclick=()=>chooseRound(1);el('second').onclick=()=>chooseRound(2);
el('queue').onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.id==='warm'){warmOpen=!warmOpen;drawQueue()}else choosePreview(b.dataset.move);
};
el('footnote').onclick=e=>{if(e.target.closest('[data-alt]'))choosePreview('tap')};
const categories={'All':ids,'Strength':[...new Set([...DAYS[0].moves,...DAYS[3].moves])],
 'Mobility':[...new Set([...DAYS[1].moves,...DAYS[2].moves,...DAYS[4].moves,'hip','tap'])],
 'GOATA':['rock','hip'],'Warm-up & cool-down':['march','step','arms','walk']};
let filter='All',matches=ids,scrollBack=0;
function browse(){
  const query=el('query').value.toLowerCase().trim().split(/\s+/);
  matches=categories[filter].filter(k=>{
    const m=MOVES[k],keywords=[m.name,m.area,m.gear,m.note,...Object.keys(categories).filter(g=>categories[g].includes(k))].join(' ').toLowerCase();
    return query.every(word=>keywords.includes(word));
  });
  el('results').textContent=matches.length+' of '+ids.length+' movements';
  el('filters').innerHTML=Object.keys(categories).map(s=>'<button aria-pressed="'+(filter===s)+'">'+s+'</button>').join('');
  el('cards').innerHTML=matches.map(k=>'<button class="tile" data-id="'+k+'">'+thumbnail(k)+'<i>'+icon('play',14)+'</i><span>'+MOVES[k].name+'</span><small>'+MOVES[k].area+'</small></button>').join('')||'<p>No results. <button class="inline" id="clear">Clear filters</button></p>';
}
function library(){
  view('library');browse();window.scrollTo(0,scrollBack);
}
function showDetail(id){
  const n=matches.indexOf(id);
  view('detail');setMove(id);
  el('position').textContent=(n+1)+' of '+matches.length;
  el('detail').querySelector('.pair')?.remove();
  if(matches.length>1){
    const wrap=document.createElement('div');wrap.className='pair';
    wrap.innerHTML='<button class="soft">'+icon('left',17)+'Previous</button><button class="soft">Next'+icon('right',17)+'</button>';
    wrap.firstChild.onclick=()=>showDetail(matches[(n-1+matches.length)%matches.length]);
    wrap.lastChild.onclick=()=>showDetail(matches[(n+1)%matches.length]);
    el('detail').append(wrap);
  }
}
el('return').onclick=library;
el('filters').onclick=e=>{if(e.target.matches('button')){filter=e.target.textContent;browse()}};
el('query').oninput=browse;
el('cards').onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.id==='clear'){filter='All';el('query').value='';browse();return}
  scrollBack=window.scrollY;showDetail(b.dataset.id);
};

// Chimes are optional and synthesized locally.
let soundOn=true,audioContext=null,lock=null;
function soundLabel(){
  el('sound').innerHTML=icon(soundOn?'volume':'mute',17)+'<span>Chimes '+(soundOn?'on':'off')+'</span>';
  pressed(el('sound'),soundOn);label('sound',soundOn?'Mute chimes':'Enable chimes');
}
function prepareAudio(){
  if(!soundOn)return;
  try{
    audioContext??=new (window.AudioContext||window.webkitAudioContext)();
    if(audioContext.state==='suspended')audioContext.resume().catch(()=>{soundOn=false;soundLabel()});
  }catch{soundOn=false;soundLabel()}
}
function chime(hz=660,count=1){
  if(!soundOn||!audioContext)return;
  for(let i=0;i<count;i++){
    const a=audioContext,o=a.createOscillator(),g=a.createGain(),t=a.currentTime+i*.19;
    o.frequency.value=hz*(i?1.25:1);g.gain.setValueAtTime(.0001,t);
    g.gain.exponentialRampToValueAtTime(.145,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+.38);
    o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+.4);
  }
}
el('sound').onclick=()=>{soundOn=!soundOn;soundLabel();prepareAudio();chime()};
function wake(){
  if(!navigator.wakeLock||lock||paused||mode!=='live')return;
  navigator.wakeLock.request('screen').then(k=>{
    lock=k;k.addEventListener('release',()=>{if(lock===k)lock=null});
    if(paused||mode!=='live')k.release();
  }).catch(()=>{});
}
function sleepScreen(){if(lock){lock.release().catch(()=>{});lock=null}}
let intervals=[],paused=true,elapsed=0,base=0,idx=-1,standing=false,skipped=false;
const floorOption=id=>['rock','hip'].includes(id);
function shownId(it){return standing&&floorOption(it.id)?'tap':it.id}
function showInterval(i){
  const now=intervals[i],next=intervals[i+1],rest=now.phase==='rest',demo=rest?next:now;
  const id=shownId(demo),m=MOVES[id],side=sideName(id,demo.side);
  setMove(id,demo.side??1);
  el('phase').textContent=({warm:'Warm-up',cool:'Cool-down',rest:'Rest',work:'Round '+now.round+' of 2'})[now.phase];
  el('count').textContent=now.phase==='work'?'Move '+(now.index+1)+' of 6':rest?'Round '+now.round+' of 2':'';
  el('call').textContent=rest?'Rest and reset':side||m.name;
  for(const key of ['call','actionTip'])el(key).toggleAttribute('data-repeat',!rest&&!side);
  el('actionTip').textContent=rest?'Get ready for '+m.name.toLowerCase()+(side?' ('+side.toLowerCase()+')':'')+'.':m.note;
  el('prev').disabled=i===0;
  el('standing').hidden=!floorOption(demo.id);
  el('standing').textContent=standing?'Return to '+MOVES[demo.id].name:'Use standing step-back taps';
  el('skip').disabled=!next;
  el('next').hidden=!next;
  if(next){
    const after=next.phase==='rest'?intervals[i+2]:next;
    const k=shownId(after),label=sideName(k,after.side);
    const caption=next.phase==='rest'?'After 20 sec rest':next.id===now.id&&next.side!==null?(k==='tap'?'Keep going':k==='circles'?'Reverse direction':'Switch sides'):'Coming up';
    el('next').innerHTML=thumbnail(k)+'<div><span class="micro">'+caption+'</span><b>'+MOVES[k].name+'</b>'+(label?'<small>'+label+'</small>':'')+'</div>';
  }
  el('viewname').innerHTML=icon('cube',16)+(rest?'Next move':'Drag to rotate');
  el('cue').textContent=rest?m.note:m.tip;
}
function showTime(){
  const it=intervals[idx],left=it.start+it.duration-elapsed;
  el('ring').style.strokeDashoffset=String(100*(1-clip(left/it.duration)));
  el('line').style.width=elapsed/12+'%';
  const v=clockText(left),remaining=clockText(1200-elapsed)+' left';
  if(el('time').textContent!==v)el('time').textContent=v;
  if(el('leftTime').textContent!==remaining)el('leftTime').textContent=remaining;
  const id=shownId(it),title=paused?'Resume':it.phase==='rest'?'Rest':sideName(id,it.side)||MOVES[id].name;
  const badge=title+' · '+v;
  if(el('liveOverlay').textContent!==badge)el('liveOverlay').textContent=badge;
}
function tick(now){
  elapsed=Math.max(0,(now-base)/1000);
  if(elapsed>=1200){finish();return}
  let next=idx;
  while(next+1<intervals.length&&intervals[next+1].start<=elapsed)next++;
  if(next!==idx){
    idx=next;showInterval(idx);
    const item=intervals[idx];chime(item.phase==='rest'?430:item.side===1?740:610,item.side===1?2:1);
  }
  showTime();
}
function pauseClock(yes){
  if(yes&&!paused){tick(performance.now());if(mode!=='live')return}
  paused=yes;
  if(yes)sleepScreen();else{base=performance.now()-elapsed*1000;prepareAudio();wake()}
  el('pause').innerHTML=icon(yes?'play':'pause',16)+(yes?'Resume':'Pause');
  showTime();
}
function jump(i){
  if(i<0||i>=intervals.length)return;
  if(i>idx)skipped=true;
  idx=i;elapsed=intervals[idx].start;base=performance.now()-elapsed*1000;
  showInterval(idx);showTime();
}
function start(){
  intervals=timeline(day);idx=0;elapsed=0;skipped=false;standing=preview==='tap';
  view('live');el('currentDay').textContent=DAYS[day].title;
  showInterval(0);pauseClock(false);chime();
}
function finish(){
  paused=true;sleepScreen();chime(660,2);view('done');
  el('complete').innerHTML=icon('done',56)+'<h1>'+DAYS[day].title+' complete</h1><p>'+(skipped?'You reached the end of the routine with some intervals skipped.':'You finished the 20-minute session.')+'</p><button class="primary" id="home">Back to workouts</button>';
  el('home').onclick=showPlan;
}
el('start').onclick=start;
el('pause').onclick=()=>pauseClock(!paused);
el('prev').onclick=()=>jump(idx-1);el('skip').onclick=()=>jump(idx+1);
el('standing').onclick=()=>{standing=!standing;showInterval(idx);showTime()};
el('liveOverlay').onclick=()=>{if(mode==='live')pauseClock(!paused)};
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&mode==='live'&&!paused)pauseClock(true);
  then=0;
});
function dialog(html){
  el('dialogBody').innerHTML=html;el('message').showModal();
}
el('closeDialog').onclick=()=>el('message').close();
function navigate(action){
  if(mode!=='live'){action();return}
  const resume=!paused;pauseClock(true);
  dialog('<h2>End this workout?</h2><p>'+clockText(1200-elapsed)+' remaining. Ending the workout resets the timer.</p><button id="confirm" class="primary">End workout</button><button id="stay" class="miniLink">Keep going</button>');
  el('message').onclose=()=>{el('message').onclose=null;if(mode==='live'&&resume)pauseClock(false)};
  el('confirm').onclick=()=>{el('message').close();action()};
  el('stay').onclick=()=>el('message').close();
}
el('leave').onclick=()=>navigate(showPlan);
el('workouts').onclick=()=>navigate(showPlan);
el('library').onclick=()=>navigate(()=>{scrollBack=0;library()});
el('info').onclick=()=>{
  const resume=mode==='live'&&!paused;if(resume)pauseClock(true);
  dialog('<h2>Your week in Rally</h2><p>Choose a day to preview the exercises. Start workout always begins with the warm-up. Each day includes 5 minutes to warm up, two 6-minute rounds and a 3-minute walk.</p><p>Keep the two strength sessions apart. Move them to lighter padel days if needed. Aim for a couple of reps in reserve and rest after the listed reps.</p><p>On Tuesday and Friday, try the Hip Series in round 2 if the Child Rocker feels comfortable. Choose standing taps any time. Stop a move if it hurts.</p><p>Drag the model to rotate it. The slider pauses the demo for a closer look. The workout clock runs separately. Keep this page visible while training. Hiding it pauses the timer.</p><p>These are original animated demonstrations. The optional exercise guides open online.</p>');
  el('message').onclose=()=>{el('message').onclose=null;if(resume&&mode==='live')pauseClock(false)};
};
document.querySelectorAll('[aria-label]').forEach(b=>{if(b.tagName==='BUTTON')b.title=b.getAttribute('aria-label')});
soundLabel();showPlan();sizeScreen();requestAnimationFrame(cycle);
