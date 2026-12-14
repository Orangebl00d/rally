const fs=require('fs'),assert=require('node:assert/strict')
const {DAYS,MOVES,timeline,target,TRACKS}=Function(['library','training','timeline'].map(f=>fs.readFileSync(f+'.js','utf8')).join('\n;\n')+';return{DAYS,MOVES,timeline,target,TRACKS}')()
assert.equal(DAYS.length,5)
assert.equal(Object.keys(MOVES).length,49)
assert.equal(Object.keys(TRACKS).length,22)
for(const [i,day] of DAYS.entries()){
  assert.equal(day.moves.length,5)
  for(let level=0;level<=3;level++){
    for(let mask=0;mask<32;mask++){
      const levels=Object.fromEntries(day.moves.map((k,i)=>[k,(mask&(1<<i))?level:1]))
      const seq=timeline(i,levels)
      let t=0
      for(let j=0;j<seq.length;j++){
        const a=seq[j]
        assert.ok(MOVES[a.id]&&a.short&&a.dose)
        assert.equal(a.start,t)
        assert.ok(a.duration>=10)
        if(a.phase==='rest'){assert.ok(a.duration>=20);assert.ok(['work','cool'].includes(seq[j+1].phase))}
        if(a.phase==='switch'){assert.equal(seq[j-1].side,0);assert.equal(seq[j+1].side,1)}
        if(a.phase==='work'){
          assert.equal(a.id,target(a.key,levels[a.key]).id)
          assert.equal(a.round,t<600?1:2)
          assert.equal(!!MOVES[a.id].side,a.side!==null)
        }
        t+=a.duration
      }
      assert.equal(t,1200)
      assert.equal(seq.find(a=>a.round===1).start,180)
      assert.equal(seq.find(a=>a.round===2).start,600)
      assert.equal(seq.find(a=>a.phase==='cool').start,1020)
      assert.equal(seq.filter(a=>a.phase==='rest').length,10)
    }
  }
}
for(const id in TRACKS) {
  assert.ok(!TRACKS[target(id,0).id])
  assert.ok(parseInt(target(id,1).short)<parseInt(target(id,2).short))
  assert.ok(parseInt(target(id,2).short)<parseInt(target(id,3).short))
}
console.log('All 640 session configurations passed at exactly 20 minutes.')
