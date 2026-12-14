const DAYS = [
  {short:'Mon', day:'Monday', title:'Strength & power', type:'Strength',
    warm:['march','hinge','squat'],moves:['goblet','floorPush','kbSwing','fullPlank','carry'],cool:['walk','turn','ankle']},
  {short:'Tue', day:'Tuesday', title:'GOATA & mobility', type:'Mobility',
    warm:['march','step','gate'],moves:['rock','hip','ninety','cossack','airplane'],cool:['walk','turn','ankle']},
  {short:'Wed', day:'Wednesday', title:'Upper body & core', type:'Strength',
    warm:['arms','circles','reach'],moves:['floorPush','bandRow','pike','pullApart','hollow'],cool:['walk','forearm','turn']},
  {short:'Thu', day:'Thursday', title:'Athletic movement', type:'Movement',
    warm:['march','step','side'],moves:['bound','bear','lateral','twistLunge','squatReach'],cool:['walk','ankle','turn']},
  {short:'Fri', day:'Friday', title:'Full-body strength', type:'Strength',
    warm:['march','hinge','split'],moves:['deadlift','floorPush','bulgarian','singleBridge','carry'],cool:['walk','turn','ankle']}
];
// Original demo, then targets at three user-selected levels. Level 0 swaps the exercise.
const TRACKS={
  goblet:['squat','4 reps','5 reps','6 reps'],
  floorPush:['push','6 reps','8 reps','10 reps'],
  kbSwing:['hinge','5 swings','6 swings','8 swings'],
  fullPlank:['plank','15 sec','20 sec','25 sec'],
  carry:['march','15 sec','20 sec','25 sec'],
  rock:['tap','6 rocks','7 rocks','8 rocks'],
  hip:['tap','12 sec','16 sec','20 sec'],
  ninety:['turn','3 / side','4 / side','5 / side'],
  cossack:['side','3 / side','4 / side','5 / side'],
  airplane:['balance','3 reps','4 reps','5 reps'],
  bandRow:['row','8 reps','10 reps','12 reps'],
  pike:['push','3 reps','5 reps','7 reps'],
  pullApart:['slides','8 reps','10 reps','12 reps'],
  hollow:['bird','15 sec','20 sec','25 sec'],
  bound:['step','3 / side','4 / side','5 / side'],
  bear:['bird','2 trips','3 trips','4 trips'],
  lateral:['side','4 / side','5 / side','6 / side'],
  twistLunge:['split','3 / side','4 / side','5 / side'],
  squatReach:['turn','3 / side','4 / side','5 / side'],
  deadlift:['hinge','5 reps','6 reps','8 reps'],
  bulgarian:['split','4 reps','5 reps','6 reps'],
  singleBridge:['bridge','5 reps','6 reps','7 reps']
};
const SWAPS={squat:'8 reps',push:'8 reps',hinge:'8 reps',plank:'12 sec',march:'40 sec',
 tap:'30 sec',turn:'3 / side',side:'4 / side',balance:'15 sec',row:'5 reps',slides:'8 reps',
 bird:'4 / side',step:'30 sec',split:'4 reps',bridge:'8 reps'};
function target(key,level=1){
  const t=TRACKS[key],id=level===0?t[0]:key,side=!!MOVES[id].side;
  const short=level===0?SWAPS[id]:t[level];
  const holdSeconds=short.endsWith(' sec')?parseInt(short,10):0;
  return {key,level,id,short,holdSeconds,side,dose:short+(side?' / side':'')};
}
// A fixed slot per movement leaves any unused time for recovery.
const SLOTS=[90,80,80,90,80];
function timeline(d,levels={}){
  const workout=DAYS[d],items=[];
  let start=0;
  function add(base,phase,duration,side=null){
    items.push({...base,phase,side,start,duration});
    start+=duration;
  }
  function bookend(phase){
    workout[phase].forEach((id,index)=>{
      const sided=MOVES[id].side,base={id,key:id,round:0,index,short:sided?'30 sec':'1 min',dose:sided?'30 sec / side':'1 min'};
      if(sided){add(base,phase,30,0);add(base,phase,30,1)}
      else add(base,phase,60);
    });
  }
  bookend('warm');
  for(let round=1;round<=2;round++){
    workout.moves.forEach((key,index)=>{
      const it={...target(key,levels[key]),index,round};
      const until=start+SLOTS[index];
      if(it.side){
        const window=it.holdSeconds||(it.id==='singleBridge'?30:25);
        add(it,'work',window,0);add(it,'switch',10);add(it,'work',window,1);
      }else{
        const window=it.holdSeconds||(['kbSwing','bound'].includes(it.id)?30:45);
        add(it,'work',window);
      }
      add(it,'rest',until-start);
    });
  }
  bookend('cool');
  return items;
}
