// Companion locomotion is driven by metres travelled, not the frame rate.
// Every turn, stair landing and ramp gets retained for the last person in line.
import {PI,turn,dist,clamp} from './mesh.js'

const mix=(a,b,k)=>a+(b-a)*k
const facing=(a,b)=>Math.atan2(a.x-b.x,a.z-b.z)
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z,(a.y||0)-(b.y||0))
const near=(a,b,d)=>Math.abs(a.x-b.x)<d&&Math.abs(a.z-b.z)<d&&gap(a,b)<d
const shifted=(p,right,back=0)=>({
 ...p,x:p.x+right*Math.cos(p.yaw)+back*Math.sin(p.yaw),
 z:p.z-right*Math.sin(p.yaw)+back*Math.cos(p.yaw)
})

function legal(q,room,plan){
 if(!room){
   if(plan?.rendezvous?.contains(q,.263))return false
   if(plan?.accessible)return plan.accessible(q.x,q.z)&&plan.accessible(q.x-.082,q.z)&&plan.accessible(q.x+.082,q.z)&&plan.accessible(q.x,q.z-.082)&&plan.accessible(q.x,q.z+.082)
   return plan?.clear?.(q.x,q.z)??true
 }
 const box=room.layout.box
 if(q.x<box.l+.258||q.x>box.r-.258||q.z<box.t+.258||q.z>box.b-.258)return false
 for(const o of room.physics.collisions(q)){
   if(q.x>o.l-.255&&q.x<o.r+.255&&q.z>o.t-.255&&q.z<o.b+.255)return false
 }
 const E=room.spec.cabin,S=room.spec.stairs
 if(q.x>E.l&&q.x<E.r&&q.z<E.b+.282&&q.z>E.t&&!room.liftOpen())return false
 if(!q.stair&&q.x>S.l&&q.x<S.r&&q.z<S.b&&q.z>S.t)return false
 return true
}
function straight(a,b,room,plan){
 const n=Math.ceil(dist(a,b)/(room?.035:.114))
 for(let i=1;i<n;i++){
   const k=i/n
   if(!legal({x:mix(a.x,b.x,k),z:mix(a.z,b.z,k),stair:a.stair||b.stair},room,plan))return false
 }
 return true
}
function behind(trail,length){
 const tip=trail.at(-1),d=tip.d-length
 if(d<=0)return {...trail[0],missing:-d}
 let i=trail.length-2
 while(i>0&&trail[i].d>d)i--
 const a=trail[i],b=trail[i+1],k=clamp((d-a.d)/(b.d-a.d||1),0,1)
 return {x:mix(a.x,b.x,k),z:mix(a.z,b.z,k),y:mix(a.y,b.y,k),yaw:facing(a,b),stair:a.stair||b.stair,d}
}
function walkTarget(trail,i,old,room,plan,blocked,aspect){
 const leader=trail.at(-1),base=behind(trail,.98*(i+1)),onStair=leader.stair||base.stair
 const trailPoint=base.missing?shifted(base,0,base.missing):base
 const choices=[]
 const add=(a,ref=base)=>{
   if(!legal(a,room,plan)||!straight(ref,a,room,plan))return
   if(blocked.some(p=>near(p,a,.654)))return
   choices.push(a)
 }
 if(!room){
   // A shallow stagger keeps the outermost classmate in frame. In portrait
   // they walk just ahead of the group, where more pavement is visible.
   const narrow=aspect<.83,along=narrow?(i===2?.13:.39):(i===2?.92:.48)
   const ref=behind(trail,along)
   const lateral=narrow?[.837,-.837,1.208][i]:[1.16,-1.16,2.038][i]
   add(shifted(ref,lateral,(ref.missing||0)-(narrow&&i===2?1.014:0)),ref)
 }else if(!onStair){
   const ref=behind(trail,i===2?1.62:.65)
   add(shifted(ref,[.83,-.83,.83][i],ref.missing||0),ref)
 }
 if(!choices.length)add(trailPoint)
 if(!choices.length){
   for(const width of [.73,-.73,1.38,-1.38])add(shifted(trailPoint,width))
 }
 if(!choices.length&&old&&near(old,leader,3.4)&&!blocked.some(p=>near(old,p,.63))&&legal(old,room,plan))return old
 if(!choices.length){
   // When a friend joins in a doorway, find an adjacent free patch on this
   // side of the wall before enough of the player's route has been recorded.
   for(const radius of [.9,1.46,2.12,2.8])for(let j=0;j<12;j++){
     const theta=PI*(i*2+j*(j%2===0?1:-1))/6
     add(shifted(leader,radius*Math.cos(theta),radius*Math.sin(theta)),leader)
     if(choices.length)return choices[0]
   }
 }
 return choices[0]||base
}
function cabinTargets(room,leader,ids,before){
 const e=room.spec.cabin,y=room.elevation,targets=[]
 const occupied=[leader,...(room.students||[]).filter(v=>v.data?.lift&&Math.abs(v.elevation-y)<.72)]
 const candidate=(x,z)=>({x,y,z,stair:false,mode:'lift'})
 const spots=[candidate(e.x-.92,e.z-.83),candidate(e.x+.92,e.z-.83),candidate(e.x,e.z-1.406)]
 for(let i=0;i<4;i++){
   const q=room.cabinSpot(i)
   spots.push(candidate(q.x,q.z))
 }
 for(const z of [-1.437,-.49,.48,1.203])for(const x of [-1.193,1.193,0])spots.push(candidate(e.x+x,e.z+z))
 for(const id of ids){
   const was=before.get(id)
   const prior=was?.mode==='lift'&&was.parked?candidate(was.x,was.z):null
   const free=q=>occupied.every(v=>dist(v,q)>.691)
   // Keep each rider's place throughout the ride, even as others get off.
   const p=prior&&free(prior)?prior:spots.find(free)
   const to=p||spots.slice().sort((a,b)=>Math.min(...occupied.map(v=>dist(b,v)))-Math.min(...occupied.map(v=>dist(a,v))))[0]
   targets.push({...to,yaw:facing(to,leader),velocity:0,parked:true})
   occupied.push(to)
 }
 return targets
}
// Keep angular changes continuous. On a sharp turn the direct heading can
// point at a corner or another walker. Search successively wider free arcs
// before ever trying a new row of the formation.
function advanceStep(old,goal,blocked,room,plan,dt,boarding=false){
 const length=gap(old,goal)
 const step=Math.min(dt*(boarding?10.67:clamp(5.5+length*4,6.4,14.5)),length)
 const alpha=Math.min(1,dt*(boarding?23:12),step/Math.max(.001,length))
 const base={...goal,x:mix(old.x,goal.x,alpha),z:mix(old.z,goal.z,alpha),y:mix(old.y,goal.y,alpha)}
 const clear=q=>!blocked.some(v=>near(q,v,.579))&&legal(q,room,plan)&&straight(old,q,room,plan)
 if((old.stair||goal.stair)&&length<dt*6.4&&clear(goal))return {...goal}
 if(clear(base))return base
 const theta=facing(old,goal)
 for(const r of [Math.max(step,.053),Math.max(step*.5,.027),Math.max(.36,step*1.27),.66,.94]){
   for(let k=0;k<=20;k++){
     const yaw=theta+Math.ceil(k*.5)*(k%2?1:-1)*PI/10
     const q={...base,x:old.x-r*Math.sin(yaw),z:old.z-r*Math.cos(yaw)}
     if(clear(q))return q
   }
   if(clear(old))return {...old}
 }
 return {...goal}
}
function seatInCar(room,target,old,index){
 const E=room.spec.cabin
 if(!old||old.z<E.b-.54&&Math.abs(old.x-E.x)<1.33)return target
 const lane=index===1?.592:-.592
 const z=!room.liftOpen()?E.b+(index===2?1.321:.578):
    old.z>E.b+.382&&Math.abs(old.x-E.x-lane)>.212?E.b+.369:E.b-.873
 return {...target,x:E.x+lane,z,parked:false}
}
export function partyPath(){
 let trail=[],prior=new Map(),wasInCar=false,exiting=false,previous=null
 function clear(){trail=[];prior.clear();wasInCar=false;exiting=false;previous=null}
 function advance(ids,at,heading,room,plan,dt,aspect=1.6){
   const y=room?.elevation||0,stair=!!room?.transit.stair,leader={x:at.x,z:at.z,y,yaw:heading,stair,d:0}
   if(!ids.length){clear();return []}
   const car=!!room&&(room.inCar()||!!room.transit.ride)
   const E=room?.spec.cabin
   if(wasInCar&&!car)exiting=true
   if(!room||car||leader.z>E.b+1.32||Math.abs(leader.x-E.x)>1.68)exiting=false
   const loading=!car&&!!room&&!stair&&Math.abs(leader.x-E.x)<.967&&leader.z>E.b-.4&&leader.z<E.b+2.53&&(!!room.transit.destination||leader.z<E.b+1.23&&room.liftOpen()&&!exiting)
   if(previous!==(room||plan)||trail.length&&gap(trail.at(-1),leader)>4.5){
     clear();previous=room||plan
   }
   if(wasInCar&&!car)trail=[]
   const cabin=car||loading?cabinTargets(room,leader,ids,prior):null
   wasInCar=car
   if(car&&room.transit.ride){
     trail=[leader]
     prior=new Map(ids.map((id,i)=>[id,cabin[i]]))
     return cabin
   }
   const last=trail.at(-1)
   if(!last)trail.push(leader)
   else{
     const span=gap(leader,last)
     if(span>.039){
       leader.yaw=facing(last,leader);leader.d=last.d+span
       trail.push(leader)
       while(trail.length>2&&leader.d-trail[1].d>5.4)trail.shift()
     }
   }
   const blocked=[leader]
   for(const v of room?.students||plan?.crowd||[]){
     if(v.active&&v.root?.visible&&Math.abs(v.x-leader.x)<4.65&&Math.abs(v.z-leader.z)<4.65)blocked.push({x:v.x,z:v.z,y:v.elevation||0})
   }
   const next=new Map()
   for(let i=0;i<ids.length;i++){
     const id=ids[i],old=prior.get(id)
     let goal=cabin?seatInCar(room,cabin[i],old,i):walkTarget(trail,i,old,room,plan,blocked,aspect)
     if(old&&room&&!cabin&&old.z<E.b+.376&&old.z>E.t&&old.x>E.l&&old.x<E.r){
       const lane=old.x<E.x?-.585:.585
       goal={x:E.x+lane,z:old.z<E.b-.61?E.b-.584:E.b+.461,y,yaw:PI}
     }
     let p={...goal},velocity=0
     if(old){
       p=advanceStep(old,goal,blocked,room,plan,dt,!!cabin)
       const moved=gap(old,p)
       velocity=moved>.005?Math.min(6.28,moved/Math.max(dt,.01)):0
       const face=velocity>.2?facing(old,p):facing(p,leader)
       p.yaw=turn(old.yaw,face,Math.min(1,dt*13))
     }
     if(p.stair&&room){
       const stair=room.spec.stairs,h=room.spec.height
       const u=clamp((stair.b-p.z)/(stair.b-stair.landing),0,1)
       const f=p.x>stair.mid?u*.5:1-u*.5
       p.y=clamp(Math.round(p.y/h-f)+f,0,room.spec.levelCount-1)*h
     }
     p.parked=!!cabin&&dist(p,cabin[i])<.055
     p.mode=car&&p.z<E.b-.357?'lift':p.stair?'stairs':room?'corridor':'outside';p.velocity=velocity
     blocked.push(p);next.set(id,p)
   }
   prior=next
   return [...next.values()]
 }
 return {advance,clear}
}
