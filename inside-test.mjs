import {createPlan} from './src/school-plan.js'
import {buildingSpec,drawLevel,entry} from './src/blueprint.js'
import {collisionPlan,transit} from './src/indoor-motion.js'
import {specialLayout,readingSites,residenceSites} from './src/reading-plans.js'
import assert from 'node:assert/strict'
import {arrange} from './src/fitout.js'
import {dist} from './src/mesh.js'
import fs from 'node:fs'
const results=[],issues=[],modes={},counts={}
const t=performance.now()
const ids=process.argv.length>2?process.argv.slice(2).map(Number):Array.from({length:53},(_,i)=>i)
for(const i of ids){
 const campus=createPlan(i),R={school:campus.school.school,levels:0,doors:0,bedrooms:0,classrooms:0,rooms:0,stairs:0,layouts:0}
 const layouts=new Set()
 let individual=0
 for(const door of campus.spots){
  if(!door.room)continue
  const spec=buildingSpec(campus,door)
  if(specialLayout(spec))individual++
  const codes=new Set()
  R.doors++
  R.stairs+=spec.levelCount-1
  for(let j=1;j<=spec.levelCount;j++){
   const floor=drawLevel(spec,j),collider=collisionPlan(floor),spots=arrange(floor,collider),E=spec.cabin,S=spec.stairs
   const mark=(label,extra='')=>{counts[label]=(counts[label]||0)+1;if(issues.length<40)issues.push([i,door.i,spec.mode,j,label,extra])}
   const valid=(v,label)=>{
     const a={...v}
     collider.constrain(a)
     if(dist(a,v)>.02)mark(label,dist(a,v))
     const path=collider.route(v,entry)
     if(!path.length||dist(v,path[1])>.364)mark('route '+label)
   }
   valid(entry,'lobby');valid(E,'car')
   for(const x of [S.left,S.right])valid({x,z:S.b+.84},'landing')
   for(const room of floor.zones){
     if(!room.title||!room.code||codes.has(room.code))mark('room name',room.name)
     codes.add(room.code)
     for(const other of [...floor.corridors,...floor.zones]){
       if(other===room)continue
       const w=Math.min(room.r,other.r)-Math.max(room.l,other.l)
       const d=Math.min(room.b,other.b)-Math.max(room.t,other.t)
       if(w>.001&&d>.001)mark('overlap',[room.code,other.code,w,d])
     }
     valid(room.pad,'door')
     if(!room.points.length)mark('no activity',room.type)
     for(const p of room.points){
       const path=collider.route(p,entry)
       if(!path.length||dist(p,path[1])>=p.rad||floor.locate(path[1])!==room)mark('blocked '+room.type,[room.code,p.key])
     }
     modes[room.type]=(modes[room.type]||0)+1
     if(['class','theatre','seminar','computer'].includes(room.type))R.classrooms++
     if(room.type==='sleep')R.bedrooms++
   }
   layouts.add(floor.zones.map(a=>[a.l,a.r,a.t,a.b].map(v=>v.toFixed(1)).join(',')+a.type).join('|'))
   R.levels++;R.rooms+=floor.zones.length
  }
 }
 assert.equal(individual,Number(readingSites.includes(i))+Number(residenceSites.includes(i)))
 R.layouts=layouts.size;results.push(R)
 console.log(i,R.levels,R.rooms,Object.keys(counts).length,Math.round((performance.now()-t)/1000))
}
console.log('errors',counts,issues.slice(0,10))
console.log('Totals',Object.fromEntries(Object.keys(results[0]).slice(1).map(k=>[k,results.reduce((s,a)=>s+a[k],0)])),modes)
if(results.length===53&&!issues.length)fs.writeFileSync('data/inside-stats.json',JSON.stringify(results,null,1))
if(issues.length)process.exitCode=1
