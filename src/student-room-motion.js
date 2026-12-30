// Only a building that the player has entered has a motion cache. Visiting a
// different floor reuses its grid; leaving the building frees every trajectory.
import {buildingSpec,drawLevel} from './blueprint.js'
import {arrange} from './fitout.js'
import {collisionPlan} from './indoor-motion.js'
import {student} from './social-model.js'
import {elevatorAt} from './student-travel.js'

const cache=new WeakMap()
const PI=Math.PI
const keep=t=>Math.max(0,Math.min(1,t))
const hub={x:0,z:6.75}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const turn=(a,b)=>Math.atan2(a.x-b.x,a.z-b.z)
const between=(a,b,k)=>a+(b-a)*k
const point=(q,elevation,mode='corridor')=>({x:q.x,z:q.z,elevation,mode})
function line(points){
 const parts=[]
 let length=0
 for(let j=1;j<points.length;j++){
   const a=points[j-1],b=points[j]
   const span=Math.hypot(a.x-b.x,a.z-b.z,a.elevation-b.elevation)
   if(span<.001)continue
   parts.push({a,b,span,start:length,mode:a.mode==='stairs'&&b.mode==='stairs'?'stairs':'corridor',yaw:turn(a,b)})
   length+=span
 }
 return {parts,length,first:points[0]}
}
function along(path,d,H){
 const {parts}=path
 let low=0,high=parts.length-1
 while(low<high){
   const mid=(low+high+1)>>1
   if(parts[mid].start<=d)low=mid
   else high=mid-1
 }
 if(!parts.length)return {...path.first,yaw:0,floor:1}
 const {a,b,start,span,yaw,mode}=parts[low]
 const k=keep((d-start)/span)
 const elevation=between(a.elevation,b.elevation,k)
 return {x:between(a.x,b.x,k),z:between(a.z,b.z,k),elevation,mode,yaw,floor:1+Math.round(elevation/H)}
}
function floorFor(room,row){
 const {plan,door}=room.ctx
 let house=cache.get(room)
 if(!house||house.door!==door){
   const spec=room.spec||room.layout?.spec||buildingSpec(plan,door)
   house={door,spec,floors:new Map(),tracks:new WeakMap()}
   cache.set(room,house)
 }
 const {spec,floors}=house
 const f=row.floor
 if(!floors.has(f)){
   let layout,physics
   if(room.layout?.floor===f&&room.physics){
     layout=room.layout;physics=room.physics
   }else{
     layout=drawLevel(spec,f);physics=collisionPlan(layout);arrange(layout,physics)
   }
   floors.set(f,{layout,physics,positions:new Map()})
 }
 return {house,layer:floors.get(f)}
}

function station(spec,slot){
 const e=spec.cabin
 return {x:e.x+[-.49,.49,-1.13,1.13][slot],z:e.b+1.04+(slot>1?.66:0)}
}
function berthOrSeat(spec,layer,row){
 const {layout,physics}=layer
 const d=(row.floor-1)*spec.height
 if(row.meeting||row.pair){
   // The two sides of the lobby can accommodate up to six simultaneous pairs.
   // Keep the double door, lift threshold and stair mouths open.
   const side=row.pairRank%2?1:-1
   const position={x:(row.guest?5.32:2.39)*side,z:6.77+Math.floor(row.pairRank/2)*1.24}
   const spot={x:position.x+(row.guest?.95:-1.14)*side,z:position.z}
   return {walk:[point(hub,0),point(position,0)],pos:{...position,yaw:(row.guest?1:-1)*side*PI/2},spot}
 }
 const zone=layout.zones[row.zone]
 if(!zone)return null
 const raw=row.access||zone.pad
 // Reverse a path directed toward a common endpoint. This shares a single
 // reverse search between everyone entering/leaving this storey.
 const path=physics.route(raw,hub)
 if(path.length<2)return null
 const access=path[1]
 const walk=path.slice(1).reverse().map(q=>point(q,d))
 let seat=null
 if(row.bed!=null){
   const bed=zone.berths[row.bed]
   if(!bed||bed.owner)return null
   const {x,z,index,yaw,rise,height,upper,length}=bed
   seat={x,z,index,yaw,rise,height,upper,length,bed:true}
 }else if(row.seatIndex!=null){
   const item=zone.items[row.seatIndex]
   if(item?.kind!=='seat')return null
   seat={x:zone.x-item.z*zone.side,z:zone.z+item.x*zone.side,
     yaw:zone.yaw+(item.angle||(item.reverse?PI:0)),rise:item.rise||0}
 }
 // A point along the final aisle is useful for meeting a standing student
 // as well as for approaching someone in a neighbouring chair.
 const aisle=line(walk)
 const toward=q=>along(aisle,Math.max(0,aisle.length-q),spec.height)
 const target=seat||access
 let spot=null
 for(const back of [1.47,1.06,.78,.47,0]){
   const q=toward(back)
   if(layout.locate(q)!==zone||dist(q,target)>2.22||dist(q,target)<.73)continue
   spot=q;break
 }
 if(!spot){
   // A chair next to a doorway may have its aisle in the hall. Find a
   // conversation point inside this same room so the door cannot intercept E.
   for(let j=0;j<12&&!spot;j++){
     const a=j*PI/6,q={x:access.x+1.14*Math.cos(a),z:access.z+1.14*Math.sin(a)}
     const path=physics.route(q,hub)
     const candidate=path[1]
     if(candidate&&layout.locate(candidate)===zone&&dist(q,candidate)<.25&&
       dist(candidate,target)>=.73&&dist(candidate,target)<2.22)spot=candidate
   }
 }
 spot??=access
 const pos={x:access.x,z:access.z,yaw:seat?turn(access,seat):zone.yaw}
 return {walk,seat,pos,spot:{x:spot.x,z:spot.z}}
}
function destination(spec,layer,row){
 const k=row.meeting||row.pair?'pair'+row.pairRank+':'+row.guest:row.assigned
 if(!layer.positions.has(k))layer.positions.set(k,berthOrSeat(spec,layer,row))
 return layer.positions.get(k)
}
function stairwell(spec,floor,slot){
 const s=spec.stairs,H=spec.height,mid=(s.t+s.landing)*.5
 const result=[point({x:0,z:9.998},0),point(hub,0)]
 const lateral=(slot%3-1)*.408
 const via=(x,z,h)=>result.push({x,z,elevation:h,mode:'stairs'})
 const landing=s.b+.95
 for(let n=1;n<floor;n++){
   const lo=(n-1)*H,half=lo+H/2
   const up=s.right+lateral,back=s.left-lateral
   // Lower flight, flat U-turn, upper flight. Floor rises only on the steps.
   via(up,landing,lo);via(up,s.b,lo);via(up,s.landing,half)
   via(up,mid,half);via(back,mid,half)
   via(back,s.landing,half);via(back,s.b,n*H);via(back,landing,n*H)
 }
 if(floor>1)result.push(point(hub,(floor-1)*H))
 return result
}
function boarding(spec,slot){
 const e=spec.cabin,side=slot%2?1:-1
 return line([
   point(station(spec,slot),0),point({x:e.x+side*.46,z:e.b+.61},0),
   point({x:e.x+side*.46,z:e.b-.58},0),
   point({x:e.x+side*.46,z:e.z+(slot>1?.51:-.51)},0)
 ])
}
function makeRide(spec,r,desk,start,end){
 if(r.liftSlot==null||r.liftSlot<0||r.floor<=1||end-start<7)return null
 const from=r.arriving?1:r.floor,to=r.arriving?r.floor:1
 const entry=[point({x:0,z:9.998},0),point(hub,0)]
 const lobby=station(spec,r.liftSlot)
 const doors=[point({x:lobby.x,z:hub.z},0),point(lobby,0)]
 const down=line([...entry,...doors])
 const up=line(doors.slice().reverse().map(q=>point(q,(r.floor-1)*spec.height)).concat(desk.walk))
 const before=r.arriving?down:up,after=r.arriving?up:down
 // Book only a cabin actually going our way and leave enough time to walk
 // both approaches. Missing a departure means taking the stairs instead.
 let choice=null
 for(let t=5*Math.ceil((start+.65)/5);t+5.65<=end;t+=5){
   const service=elevatorAt(spec,t)
   if(service.from!==from||service.to!==to)continue
   const speed=Math.max(before.length/(t-start),after.length/(end-t-5))
   if(speed>12||choice&&choice.speed<=speed)continue
   choice={speed,start:t,end:t+5,from,to,before,after,gangway:boarding(spec,r.liftSlot),slot:r.liftSlot}
 }
 if(choice){
   // A missed boarding must not drop a passenger on the other floor. At a
   // player recall both routes meet again at the *destination* landing.
   const bottom=doors.slice().reverse()
   const upper=doors.map(q=>point(q,(r.floor-1)*spec.height))
   choice.detour=line([...bottom,...stairwell(spec,r.floor,r.liftSlot).slice(1),...upper])
 }
 return choice
}
function makeTrack(spec,r,desk,id,slot){
 const absolute=(r.floor-1)*spec.height
 const duration=r.end-r.start
 const settle=desk.seat?Math.min(desk.seat.bed?.68:.43,duration*.1):0
 const start=r.start+(r.arriving?0:settle),end=r.end-(r.arriving?settle:0)
 const ride=makeRide(spec,r,desk,start,end)
 const path=ride?null:line(stairwell(spec,r.floor,slot).concat(desk.walk))
 return {absolute,settle,start,end,ride,path}
}
function walkway(path,progress,span,direction,spec){
 const k=keep(progress),H=spec.height,d=path.length*(direction===1?k:1-k)
 const pos=along(path,d,H)
 if(direction===-1)pos.yaw+=PI
 const adj=along(path,d+(d>1.62?-1.48:1.48),H)
 if(pos.mode==='stairs'){
   // At half height choose the side of the turning platform, not a rounding
   // accident, to switch storeys precisely when crossing the stair divider.
   const u=pos.elevation/H,k=Math.floor(u)
   if(Math.abs(u-k-.5)<1e-5)pos.floor=k+1+Number(pos.x<spec.stairs.mid)
 }
 const spot=adj.floor===pos.floor?adj:{x:spec.stairs.mid,z:spec.stairs.b+1}
 return {...pos,spot,speed:Math.min(3.45,path.length*.78/Math.max(.1,span))}
}
function sampleTrip(spec,row,desk,track,minutes){
 const {ride,path,start,end,settle,absolute}=track
 if(settle&&(minutes<start||minutes>end)){
   const seated=desk.seat,base=desk.pos
   const k=keep(row.arriving?(minutes-end)/settle:(start-minutes)/settle),f=k*k*(3-2*k)
   return {x:between(base.x,seated.x,f),z:between(base.z,seated.z,f),yaw:seated.yaw,
     elevation:absolute+f*seated.rise,seat:seated,spot:desk.spot,mode:'settle',speed:0,
     pose:f>.67?row.destinationKind==='meal'?'eat':seated.bed?'sleep':'sit':undefined}
 }
 const direction=row.arriving?1:-1
 if(!ride)return walkway(path,(minutes-start)/(end-start),end-start,direction,spec)
 if(minutes<ride.start)return walkway(ride.before,(minutes-start)/(ride.start-start),ride.start-start,direction,spec)
 if(minutes>=ride.end)return walkway(ride.after,(minutes-ride.end)/(end-ride.end),end-ride.end,direction,spec)
 const e=elevatorAt(spec,minutes),enter=e.phase==='board',exit=e.phase==='exit'
 const pct=enter?e.fraction:exit?1-e.fraction:e.phase==='wait'?0:1
 const q=along(ride.gangway,ride.gangway.length*pct,spec.height)
 const spot={x:spec.cabin.x,z:spec.cabin.b+2.2}
 const rem=ride.end-ride.start-.90
 const detour=walkway(ride.detour,(minutes-ride.start-.90)/rem,rem,direction,spec)
 if(minutes<ride.start+.90)detour.speed=0
 return {x:q.x,z:q.z,yaw:exit||e.phase==='ride'?PI:0,elevation:e.elevation,mode:'lift',stairFallback:detour,
   speed:enter||exit?2.2:0,floor:1+Math.round(e.elevation/spec.height),spot,lift:{...e,slot:ride.slot}}
}
export function sampleIndoor(room,row,id,slot,minutes){
 if(!row.indoor||!room?.ctx||room.ctx.plan.id!==row.at||room.ctx.door.i!==row.doorIndex)return null
 const {house,layer}=floorFor(room,row)
 const desk=destination(house.spec,layer,row)
 if(!desk)return null
 let q
 if(!row.moving){
   const seat=desk.seat
   const pose=seat?seat.bed?'sleep':row.kind==='meal'?'eat':'sit':undefined
   const pos=seat||desk.pos
   q={x:pos.x,z:pos.z,yaw:pos.yaw,seat,pose,spot:desk.spot,mode:'idle',speed:0,
      elevation:(row.floor-1)*house.spec.height+(seat?.rise||0)}
 }else{
   if(!house.tracks.has(row))house.tracks.set(row,makeTrack(house.spec,row,desk,id,slot))
   q=sampleTrip(house.spec,row,desk,house.tracks.get(row),minutes)
 }
 const spot={x:q.spot.x,z:q.spot.z,yaw:turn(q.spot,q),name:student(id,slot)?.name||'同学',i:row.doorIndex,
   icon:'users',floor:q.floor||row.floor}
 if(q.stairFallback){
   const v=q.stairFallback
   q.stairFallback={...row,...v,spot:{...spot,x:v.spot.x,z:v.spot.z,yaw:turn(v.spot,v),floor:v.floor},targetFloor:row.floor,lift:null}
 }
 return {...row,...q,spot,targetFloor:row.floor}
}
