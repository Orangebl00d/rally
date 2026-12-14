require('./timeline.test.cjs')
const fs=require('fs'),THREE=require('three'),assert=require('node:assert/strict')
const {pose,SHOTS,createAthlete,MOVES}=Function('THREE',['motion.js','athlete.js','library.js','training.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n;\n')+';return{pose,SHOTS,createAthlete,MOVES}')(THREE)
let model=createAthlete(THREE)
assert.equal(Object.keys(MOVES).length,49)
for(const id in MOVES){
  assert.ok(SHOTS[id])
  let vals={}
  for(let i=0;i<=100;i++)for(let side of [0,1]){
    const p=pose(id,i/100,side);model.update(p)
    for(let j of [0,1])for(let [a,b,c] of [['knee','hip',.435],['knee','ankle',.435],['shoulder','elbow',.31],['elbow','wrist',.27]]){
      const t=p[a][j].distanceTo(p[b][j])-c
      assert.ok(Number.isFinite(t));if(Math.abs(t)>.02&&Math.abs(t)>Math.abs(vals[b]||0))vals[b]=t.toFixed(3)
    }
  }
  assert.deepEqual(vals,{},id+' joint lengths')
}
console.log("Validated 49 demonstrations on both sides, 101 samples each.")
for(const [id,move] of Object.entries(MOVES)){
  assert.equal(move.steps.length,3)
  const side=1,start=pose(id,0,side),samples=[.13,.25,.375,.5,.66,.84].map(t=>pose(id,t,side))
  const positions=['shoulder','elbow','wrist','ankle','hip','knee','palm','foot']
  let change=0
  for(const frame of samples){
    for(const key of positions)for(let leg=0;leg<2;leg++){
      change=Math.max(change,frame[key][leg].distanceTo(start[key][leg]))
    }
    if(id==='arch')change=Math.max(change,frame.arch[side])
    if(id==='forearm')change=Math.max(change,frame.palmUp[side].distanceTo(start.palmUp[side]))
    if(id==='bridge')assert.ok(frame.shoulder[0].distanceTo(start.shoulder[0])<1e-5)
    if(id==='rock')for(const key of ['wrist','knee','ankle'])assert.ok(frame[key][side].distanceTo(start[key][side])<1e-5)
    if(id==='bulgarian')assert.equal(frame.prop.type,'bench')
    if(['goblet','kbSwing','deadlift','carry'].includes(id))assert.ok(frame.load.bell)
    if(['bandRow','pullApart'].includes(id))assert.ok(frame.load.band.length>=2)
    if(['turn','squat','arch'].includes(id))assert.equal(frame.prop.type,'chair')
    if(['slides','reach','ankle'].includes(id))assert.equal(frame.prop.type,'wall')
    if(['calf','push','tap'].includes(id))assert.equal(frame.prop.type,'counter')
  }
  assert.ok(change>.003,id+' should have a visible movement')
}
console.log('Verified movement, form cues, support props and floor contact constraints.')
