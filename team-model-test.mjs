// CPU-only geometry checks. Run with node team-model-test.mjs [--full].
import assert from 'node:assert/strict'
import * as T from 'three'
import {dist,releaseScene} from './src/mesh.js'
import {person} from './src/actors.js'
import {createCompany,teamIds} from './src/outing.js'
import {partyPath} from './src/company-path.js'
import {createPlan} from './src/school-plan.js'
import {createMainPlan} from './src/main-plan.js'
import {buildingSpec,drawLevel} from './src/blueprint.js'
import {arrange} from './src/fitout.js'
import {collisionPlan,transit} from './src/indoor-motion.js'
import {pairedSeats,attachMeet,makeRendezvous,groupBench} from './src/shared-seats.js'

const full=process.argv.includes('--full')
const ids=full?Array.from({length:54},(_,i)=>i):[0,7,24,40,53]
const metrics={plans:ids.length,locations:0,settings:0,folding:0,paths:0,lift:0,stairs:0,outside:0,portraits:0}
const members=[0,1,8124]
const groupOf=p=>[p.player,p.friend,...p.extras]
assert.deepEqual(teamIds({social:{follow:0,party:[1,8124,80]}}),members)
assert.deepEqual(teamIds({social:{follow:0,party:[0,1,1,8124]}}),members)
assert.deepEqual(teamIds({social:{follow:null,party:[1,8124]}}),[])
function checkSpace(pts,reason,r=.545){
 for(const [i,q] of pts.entries()){
   assert(Number.isFinite(q.x+q.z),reason+' coordinates')
   for(const p of pts.slice(0,i)){
     const gap=Math.hypot(q.x-p.x,q.z-p.z,(q.y||0)-(p.y||0))
     assert(gap>=r,reason+' overlap '+JSON.stringify([gap,q.x,q.z,p.x,p.z]))
   }
 }
}
function checkGroupFraming(pair,label){
 const camera=new T.PerspectiveCamera(56,1.6,.05,500),view=new T.Vector3(),heads=[]
 camera.position.copy(pair.camera)
 camera.lookAt(pair.focus.x,pair.focus.y,pair.focus.z)
 camera.updateMatrixWorld()
 // The narrow portrait viewport and its bottom sheet leave less than half
 // the height for the group. Test the same margins as the game camera.
 for(const seat of groupOf(pair)){
   for(const h of [.51,1.72]){
     view.set(seat.x,pair.focus.y-1.05+(seat.rise||0)+h,seat.z).applyMatrix4(camera.matrixWorldInverse)
     const d=-view.z
     assert(d>.1,label+' subject behind lens')
     const field=Math.max((Math.abs(view.x)+.337)/(.46*d),(Math.abs(view.y)+.073)/(.47*d))
     assert(field<=Math.tan(50*Math.PI/180),label+' portrait crop')
     if(h===1.72){
       const q={x:view.x/d,y:view.y/d,d}
       for(const other of heads)assert(Math.hypot(q.x-other.x,q.y-other.y)*Math.min(q.d,other.d)>=.365,label+' face overlap')
       heads.push(q)
     }
   }
 }
 metrics.portraits++
}
function testSeats(p,extra,at,occupied=[]){
 assert.ok(p,at+' missing seats')
 assert.equal(p.extras.length,extra,at+' party size')
 const spots=groupOf(p)
 checkSpace(spots,at,.65)
 assert(Number.isFinite(p.camera.x+p.camera.y+p.camera.z+p.focus.x+p.focus.y+p.focus.z),at+' camera')
 for(const spot of spots)assert(!occupied.some(v=>dist(v,spot)<.655),at+' reused seat')
 if(extra===2&&!occupied.length)checkGroupFraming(p,at)
 if(p.fallback)metrics.folding++
 metrics.settings++
}
function makeRoom(p,door,floor=1){
 const spec=buildingSpec(p,door),room={ctx:{plan:p,door},spec,H:spec.height,students:[],spawn:{x:0,z:6.63},elevation:(floor-1)*spec.height}
 function change(f){
   room.ctx.floor=f
   room.layout=drawLevel(spec,f)
   room.physics=collisionPlan(room.layout)
   arrange(room.layout,room.physics)
   room.current=room.layout.zones[0]
 }
 change(floor)
 const track=transit(spec,floor,change)
 room.transit=track.st;room.liftOpen=track.lift.open;room.cabinSpot=track.lift.place
 room.inCar=()=>track.inCab(room.at)
 return {room,track}
}
const activities={hall:'class',lab:'club',library:'study',dept:'class',food:'meal',cafe:'coffee'}
function travel(plan,door,dt){
 const {room,track}=makeRoom(plan,door)
 const {spec}=room,st=room.transit,E=spec.cabin,S=spec.stairs
 const path=partyPath(),at=room.at={...room.spawn}
 const key=plan.id+' '+door.name+' dt '+dt
 let count=0,where='',previous=null
 function check(){
   room.elevation=st.y
   const qs=path.advance(members,at,0,room,plan,dt)
   const tag=key+' '+where+' frame '+count++
   checkSpace([{...at,y:st.y},...qs],tag)
   assert.equal(qs.length,3)
   for(const q of qs){
     assert(Number.isFinite(q.y+q.yaw+q.velocity),tag)
     for(const o of room.physics.collisions(q)){
       if(q.x>o.l-.238&&q.x<o.r+.238&&q.z>o.t-.238&&q.z<o.b+.238)assert.fail(tag+' clipped '+(o.extra||'prop')+' at '+[q.x,q.z])
     }
     if(q.mode==='stairs')metrics.stairs++
     if(st.ride){
       assert.equal(q.mode,'lift',tag)
       assert(Math.abs(q.y-st.cabY)<.001,tag+' cabin height')
       assert(track.inCab(q),tag+' out of cabin')
       metrics.lift++
     }
   }
   if(previous)for(const [i,p] of qs.entries()){
     const from=previous[i]
     for(let t=.1;t<.999;t+=.1){
       const pos={x:from.x+(p.x-from.x)*t,z:from.z+(p.z-from.z)*t}
       for(const o of room.physics.collisions(pos))if(pos.x>o.l-.233&&pos.x<o.r+.233&&pos.z>o.t-.233&&pos.z<o.b+.233)assert.fail(tag+' corner clip '+(o.extra||'prop')+' '+[i,pos.x,pos.z])
     }
   }
   previous=qs
   metrics.paths++
 }
 function walk(points){
   for(const point of points){
     const x=at.x,z=at.z,n=Math.max(1,Math.ceil(dist(at,point)/(dt*3.5)))
     for(let i=1;i<=n;i++){
       const prev={...at}
       at.x=x+(point.x-x)*i/n;at.z=z+(point.z-z)*i/n
       track.constrain(at,prev,dt,room.physics.constrain);check()
     }
   }
 }
 where='entrance';check()
 where='stairs'
 const turn=(S.landing+S.t)*.5,end=S.b+.91
 walk([{x:S.right,z:end},{x:S.right,z:turn},{x:S.left,z:turn},{x:S.left,z:end},{x:0,z:end}])
 assert.equal(st.floor,2,key+' stairs')
 where='corridor'
 const q=room.current.points[0]
 walk(room.physics.route(at,q))
 walk(room.physics.route(at,room.spawn))
 where='boarding'
 const fst={x:E.x,z:E.b+1.08}
 walk([fst])
 for(let i=0;i<Math.ceil(1/dt);i++)walk([fst])
 st.destination=1
 walk([{x:E.x,z:E.z}])
 where='riding'
 for(let i=0;i<Math.ceil(3/dt);i++)walk([{...at}])
 assert.equal(st.floor,1,key+' ride')
 where='leaving'
 walk([fst,{x:E.x,z:6.7},room.spawn])
}
function outdoors(plan,aspect){
 const walk=partyPath(),at={...plan.spawn}
 let previous
 for(const place of ['hall','food','dorm','library','dept']){
   const pts=plan.route({...at},plan.selected[place])
   for(let i=1;i<pts.length;i++){
     const a=pts[i-1],b=pts[i],n=Math.max(1,Math.ceil(dist(a,b)/.21))
     for(let j=1;j<=n;j++){
       const old={...at}
       at.x=a.x+(b.x-a.x)*j/n;at.z=a.z+(b.z-a.z)*j/n
       plan.constrain(at,old)
       if(plan.rendezvous.contains(at,.312)){
         // A real player has to walk around the new seating area.
         previous=null;walk.clear();continue
       }
       const qs=walk.advance(members,at,0,null,plan,.063,aspect)
       checkSpace([at,...qs],plan.id+' avenue '+place,.534)
       for(const [idx,p] of qs.entries()){
         const prev=previous?.[idx]||p
         for(let k=0;k<=6;k++){
           const x=prev.x+(p.x-prev.x)*k/6,z=prev.z+(p.z-prev.z)*k/6
           assert(plan.accessible(x,z),plan.id+' blocked wing '+x+' '+z)
         }
       }
       previous=qs;metrics.outside++
     }
   }
 }
}
let demo
for(const id of ids){
 const plan=id===53?createMainPlan():createPlan(id)
 const scene=new T.Scene()
 plan.rendezvous=makeRendezvous(scene,plan)
 for(const n of [0,1,2])testSeats(groupBench(plan,n),n,id+' outside')
 for(const [key,kind] of Object.entries(activities)){
   const door=plan.selected[key]
   const count=buildingSpec(plan,door).levelCount
   for(let f=1;f<=count;f++){
     const {room}=makeRoom(plan,door,f)
     const label=[id,key,f].join(' ')
     metrics.locations++
     for(const n of [0,1,2]){
       const pair=pairedSeats(room,kind,room.spawn,[],n)
       testSeats(pair,n,label)
       if(n>0){
         const occupied=groupOf(pair)
         const next=pairedSeats(room,kind,room.spawn,occupied,n)
         testSeats(next,n,label+' alternate',occupied)
         if(kind==='meal'||kind==='coffee')assert(pair.shared,label+' split table')
       }
     }
     if(key==='food'&&f===1){
       const fullHouse=room.layout.zones.flatMap(z=>z.pairs.flatMap(x=>[x.first,x.second]))
       const fallback=pairedSeats(room,kind,room.spawn,fullHouse,2)
       testSeats(fallback,2,label+' full room',fullHouse)
       assert(fallback.fallback&&fallback.zone===null)
     }
     if(id===24&&key==='food'&&f===2)demo={plan,room,scene}
   }
 }
 if([0,2,7,24,31,52].includes(id))for(const aspect of [1.6,.46])outdoors(plan,aspect)
 for(const dt of [1/60,.082])travel(plan,plan.selected.hall,dt)
 if(id!==24)releaseScene(scene)
}
// Make the same actors and tables used by the renderer. Canvas is only used
// for nameplates and drop shadows. No substitute model or WebGL pass is used.
const ctx={createRadialGradient(){return {addColorStop(){}}},fillRect(){},clearRect(){},beginPath(){},roundRect(){},fill(){},stroke(){},fillText(){}}
globalThis.document={createElement(){return {getContext:()=>ctx}},getElementById(){return {offsetWidth:420,offsetHeight:430}}}
globalThis.innerWidth=1440;globalThis.innerHeight=900
const {plan,room,scene}=demo
const s={social:{follow:0,party:[1,8124],couple:0}}
const team=createCompany(s,new T.PerspectiveCamera(56,1.6,.05,500))
const player=person(scene,0),lounge=room.scene=new T.Scene()
room.at={...room.spawn}
const update=(r)=>team.update(r?.scene||scene,player,r?.at||plan.rendezvous.spot,0,r,plan,3,.05,false)
update(null)
assert.equal(team.parent,scene)
assert.equal(team.positions.length,3)
team.detach()
assert(!team.parent)
lounge.add(player.root);update(room)
assert.equal(team.parent,lounge)
for(const kind of ['meal','club','date']){
 const n=kind==='date'?0:2
 const pair=pairedSeats(room,kind,room.at,[],n)
 const old=lounge.children.length
 team.focus({kind,pair,who:{uid:0}},room)
 update(room)
 assert.equal(team.positions.filter(v=>v.seated).length,n+1)
 assert.equal(team.positions.length,3)
 assert.equal(team.parent,lounge)
 assert(pair.active&&room.occludesMeeting)
 assert(lounge.children.length>old)
 team.end();update(room)
 assert(!pair.active&&!room.occludesMeeting)
 assert.equal(lounge.children.length,old)
}
s.social.party=[];update(room);assert.equal(team.positions.length,1)
s.social.follow=null;update(room);assert.equal(team.positions.length,0)
releaseScene(scene);releaseScene(lounge)
console.log('PASS: same-scene party, seats, lift and stairs',metrics)
