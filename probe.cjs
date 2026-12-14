const fs=require('fs'), THREE=require('three');
eval(fs.readFileSync('motion.js','utf8')+`
for(const id in SHOTS){
let vals={};
for(let u=0;u<=100;u++){
const p=pose(id,u/100,0);
for(let j of [0,1]){
for(let [a,b,c] of [['knee','hip',.435],['knee','ankle',.435],['shoulder','elbow',.31],['elbow','wrist',.27]]){
const t=p[a][j].distanceTo(p[b][j])-c;
if(Math.abs(t)>.017&&Math.abs(t)>Math.abs(vals[b]||0))vals[b]=t.toFixed(3);
}
}
}
if(Object.keys(vals).length) console.log(id,vals)
}`)
