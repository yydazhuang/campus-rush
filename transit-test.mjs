import assert from 'node:assert/strict'
import {createPlan} from './src/school-plan.js'
import {buildingSpec,drawLevel} from './src/blueprint.js'
import {transit,collisionPlan} from './src/indoor-motion.js'
const dt=1/30
let pairs=0,lifts=0
for(let i=0;i<53;i++){
 const campus=createPlan(i)
 for(const door of campus.spots.filter(d=>d.room)){
   const spec=buildingSpec(campus,door),{stairs:S,cabin:E,height:H}=spec
   const trace=[i,door.name].join(' ')
   const core=collisionPlan(drawLevel(spec,1))
   let floor=1
   const track=transit(spec,1,n=>floor=n)
   const point={x:S.right,z:S.b+.753}
   const move=(x,z,frames=1)=>{
     const a=point.x,b=point.z
     for(let k=1;k<=frames;k++){
       const before={...point}
       point.x=a+(x-a)*k/frames
       point.z=b+(z-b)*k/frames
       track.constrain(point,before,dt,core.constrain)
       assert(Math.hypot(point.x-before.x,point.z-before.z)<.17,trace)
     }
   }
   function stairs(up){
     const base=track.st.y,left=up?S.left:S.right,right=up?S.right:S.left
     const mid=(S.landing+S.t)/2
     move(right,S.b+.753,18)
     move(right,mid,45)
     assert(Math.abs(track.st.y-(base+(up?.5:-.5)*H))<.005,trace)
     move(left,mid,18)
     move(left,S.b+.753,45)
     assert.equal(track.st.stair,0,trace)
   }
   for(let f=2;f<=spec.levelCount;f++){
     stairs(true)
     assert.equal(floor,f,trace)
     pairs++
   }
   for(let f=spec.levelCount-1;f>=1;f--){
     stairs(false)
     assert.equal(floor,f,trace)
   }
   move(E.x,S.b+.753,144)
   move(E.x,E.b+1.44,14)
   move(E.x,E.z,42)
   assert(track.inCab(point),trace)
   if(spec.levelCount>1){
     track.schedule([point,{x:E.x,z:E.z}],spec.levelCount)
     for(let tick=0;tick<300&&!track.st.arrived;tick++)move(E.x,E.z)
     assert.equal(track.st.slide,1,trace)
     assert.equal(floor,spec.levelCount,trace)
     assert(track.st.arrived,trace)
     move(E.x,E.b+1,42)
     assert(!track.inCab(point),trace)
     lifts++
   }
 }
}
console.log('Walked up and down',pairs,'floor pairs. Entered, rode and left',lifts,'elevators.')
