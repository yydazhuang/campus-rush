// One cabin serves the player and the timetable. A passenger sample never
// controls the lift, so order of rendering cannot relocate an occupied car.
import {clamp,PI,dist} from './mesh.js'

export function sharedLift(spec,st){
 const {cabin:E,height:H}=spec
 const floorY=f=>(f-1)*H
 const atFloor=f=>st.car===f&&Math.abs(st.cabY-floorY(f))<.016
 const open=(floor=st.floor)=>atFloor(floor)&&st.slide>=.92
 const riders=new Map()
 let clock=null,reserved=false,takeover=false,doorway=false,frame=0,elapsed=0,finishing=false
 const closeTo=p=>Math.abs(p.x-E.x)<2.64&&p.z<E.b+2.448&&p.z>E.t
 const place=i=>({x:E.x+(i%2?1:-1)*.46,z:E.z+(i>=2?.51:-.51),yaw:PI,elevation:st.cabY})
 const queue=i=>({x:E.x+[-.49,.49,-1.13,1.13][i],z:E.b+1.04+(i>1?.66:0),yaw:0})
 const setClock=(data,p)=>{
   if(!data||!Number.isFinite(data.elevation))return
   frame++
   for(const [uid,v] of riders)if(v.seen<frame-2)riders.delete(uid)
   const occupied=Array.from(riders.values()).some(v=>v.seen===frame-1&&v.inside&&!v.missed&&!v.detour&&v.start===data.start)
   clock=data
   const use=!!st.ride||!!st.destination||closeTo(p)
   // An intermediate landing cannot intercept a scheduled car mid-ride.
   // A passenger already on board gets to alight first. A player already
   // inside, by contrast, always controls their own destination.
   const inDoor=Math.abs(p.x-E.x)<1.645&&p.z<E.b+.3&&p.z>E.t
   finishing=!!(use&&!st.ride&&!inDoor&&occupied&&!takeover&&
     (data.phase==='ride'||data.phase==='exit')&&(st.floor!==data.from||!atFloor(data.from)))
   if(finishing){
     reserved=false
     sync()
   }else if(use){
     reserved=true
     // A request made at a landing can recall an empty passing lift.
     // The player animation itself owns the car during an actual ride.
     if(!st.ride&&!atFloor(st.floor))takeover=true
   }else{
     if(reserved)takeover=true
     reserved=false
     if(!takeover&&!doorway)sync()
   }
   doorway=false
 }
 function sync(){
   st.cabY=clamp(clock.elevation,0,floorY(spec.levelCount))
   st.car=1+Math.round(st.cabY/H)
   st.slide=atFloor(st.car)?clamp(clock.open||0,0,1):0
 }
 // If a scheduled vehicle has been recalled, close the door first, then
 // travel smoothly to its current target. Opening between floors is forbidden.
 function override(p,dt){
   if(!clock)return false
   if(finishing)return true
   const near=!!st.destination||closeTo(p)
   // Input is integrated before the new timetable sample. Let setClock
   // first check whether passengers still need to finish a scheduled trip.
   if(near&&!reserved&&!takeover&&!st.ride&&(clock.phase==='ride'||clock.phase==='exit')&&
      Array.from(riders.values()).some(v=>v.inside&&!v.detour&&!v.missed&&v.start===clock.start))return true
   if(near!==reserved){reserved=near;takeover=true}
   if(doorway&&st.slide>.91)return true
   const target=near?floorY(st.floor):clock.elevation
   const delta=target-st.cabY
   if(near&&Math.abs(delta)<.016){
     st.cabY=target;st.car=st.floor;takeover=false
     return false
   }
   if(!near&&!takeover){sync();return true}
   if(Math.abs(delta)<.016){
     takeover=false;sync();return true
   }
   takeover=true
   if(st.slide>0){st.slide=Math.max(0,st.slide-dt*2.35);return true}
   const velocity=Math.max(8.5,(spec.levelCount-1)*H*.92)
   const step=clamp(delta,-dt*velocity,dt*velocity)
   st.cabY+=step
   st.car=1+Math.round(st.cabY/H)
   return true
 }
 function recovery(q,v,uid,physics){
   // If the player took over while a passenger was on board, the rider
   // physically disembarks and walks to the correct storey via the stairs.
   const original=q||v.last
   const row=(pos,speed,mode='lift')=>({...original,...pos,pose:'',seat:null,speed,mode,
     floor:1+Math.round(pos.elevation/H),liftState:mode==='lift'?'shared':'reroute',
     lift:mode==='lift'?v.last.lift:null})
   const dt=clamp(elapsed-v.time,0,.15);v.time=elapsed;v.seen=frame
   if(!v.path){
     if(st.ride||!open(st.car))return row(place(v.k),0)
     const cab=place(v.k),outside=queue(v.k),s=spec.stairs,head=s.b+1.051
     const via=(x,z,elevation,mode)=>v.path.push({x,z,elevation,mode})
     v.pos=cab;v.path=[]
     via(cab.x,E.b+.61,cab.elevation,'lift')
     via(outside.x,outside.z,cab.elevation,'lift')
     if(st.car!==v.to){
       via(outside.x,head,cab.elevation,'walk')
       const sign=Math.sign(v.to-st.car),a=sign>0?s.right:s.left,b=sign>0?s.left:s.right,turn=(s.landing+s.t)/2
       for(let f=st.car;f!==v.to;f+=sign){
         const lo=floorY(f),mid=lo+sign*H/2,hi=floorY(f+sign)
         via(a,head,lo,'stairs');via(a,s.b,lo,'stairs')
         via(a,s.landing,mid,'stairs');via(a,turn,mid,'stairs');via(b,turn,mid,'stairs')
         via(b,s.landing,mid,'stairs');via(b,s.b,hi,'stairs');via(b,head,hi,'stairs')
       }
       via(outside.x,head,floorY(v.to),'walk');via(outside.x,outside.z,floorY(v.to),'walk')
     }
   }
   if(!v.path.length){
     if(q?.lift?.start===v.start)return row(v.pos,0,'walk')
     if(!q||q.floor!==v.to||!physics||st.floor!==q.floor||dist(v.pos,q)<1.17){
       riders.delete(uid);return q
     }
     const path=physics.route(v.pos,q)
     for(const pt of path.slice(2))v.path.push({...pt,elevation:floorY(v.to),mode:'walk'})
     if(!v.path.length){riders.delete(uid);return q}
   }
   const pos=v.pos
   let travel=dt*3.88,mode=v.path[0].mode
   while(travel>0&&v.path.length){
     const goal=v.path[0],dx=goal.x-pos.x,dz=goal.z-pos.z
     const d=Math.hypot(dx,dz),part=d<.001?1:Math.min(1,travel/d)
     mode=goal.mode
     pos.x+=part*dx;pos.z+=part*dz;pos.yaw=Math.atan2(-dx,-dz)
     pos.elevation+=(goal.elevation-pos.elevation)*part
     travel-=d
     if(part===1)v.path.shift()
   }
   if(mode==='lift'&&pos.z<E.b+.55)doorway=true
   return row(pos,3.45,mode)
 }
 function sample(q,uid,physics){
   let v=riders.get(uid)
   if(v?.detour||v?.inside&&(!q?.lift||st.ride||q.lift.start!==v.start)){
     v.detour=true
     return recovery(q,v,uid,physics)
   }
   if(!q?.lift)return q
   const l=q.lift,k=clamp(l.slot||0,0,3),f=clamp(l.fraction||0,0,1)
   const cab=place(k),outside=queue(k)
   const key=l.from+'/'+l.to+'/'+k+'/'+(l.start??'')
   if(k!==v?.k||key!==v?.key||l.phase==='wait'&&v?.phase!=='wait'){
     v={key,k,start:l.start,to:l.to,inside:false,phase:null,missed:false}
     // Loading a save mid-trip, or entering the building while others ride.
     if(!reserved&&!takeover&&(l.phase==='ride'||l.phase==='exit'))v.inside=true
     riders.set(uid,v)
   }
   v.seen=frame;v.phase=l.phase;v.last=q;v.time=elapsed
   function located(pos,y,speed=0,state='waiting'){
     const floor=1+Math.round(y/H)
     return {...q,...pos,speed,elevation:y,floor,liftState:state,pose:''}
   }
   const waiting=()=>located(outside,floorY(l.from))
   const onboard=()=>located(cab,st.cabY,0,'inside')
   const detour=()=>{
     v.missed=true
     return q.stairFallback?{...q.stairFallback,liftState:'reroute',lift:null}:waiting()
   }
   if(v.missed)return detour()
   if(l.phase==='wait')return waiting()
   if(l.phase==='board'&&!v.inside&&!v.crossing&&(reserved||takeover||!open(l.from)))return detour()
   if(l.phase==='ride'||st.ride){
     if(!v.inside&&!reserved&&!takeover&&!v.missed)v.inside=true
     return v.inside?onboard():detour()
   }
   const exit=l.phase==='exit'
   if(!exit&&!open(l.from)){
     return v.inside?onboard():detour()
   }
   if(exit){
     if(!v.inside&&!v.exited)return detour()
     if(!open(l.to)&&!v.exited){
       v.detour=true
       return recovery(q,v,uid,physics)
     }
   }
   // A short dog-leg outside the two door panels keeps wide queue slots
   // from cutting diagonally through the jamb. The two lanes stay separate.
   const direction=k%2?1:-1,axis=E.x+direction*.46
   const progress=exit?1-f:f
   const split=k>1?.315:.169
   const t=clamp(progress/split,0,1)
   // The first two people take the two places at the rear of the car.
   // Equal progress on parallel lanes maintains personal space throughout.
   const x=outside.x+(axis-outside.x)*t,z=outside.z+(cab.z-outside.z)*progress
   v.crossing=Math.abs(z-E.b)<.53
   if(v.crossing)doorway=true
   v.inside=z<E.b
   if(exit&&!v.inside)v.exited=true
   return located({x,z,yaw:exit?PI:0},floorY(exit?l.to:l.from),2.08,exit?'exiting':'boarding')
 }
 return {place,open,setClock,override,sample,tick:dt=>{elapsed+=dt},blocked:()=>doorway}
}
