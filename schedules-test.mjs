import assert from 'node:assert/strict'
import {scheduleFor,statusAt,walkSample,indoorSample,placeTitle,elevatorAt,studentHome,residentsOnFloor} from './src/schedules.js'
import {assignedPlace} from './src/enrollment.js'
import {residentsPerCampus,mainResidents} from './src/population.js'
import {weeklyPair} from './src/social-links.js'
import {clubAt,clubs,student} from './src/social-model.js'
import {createPlan} from './src/school-plan.js'
import {createMainPlan} from './src/main-plan.js'
import {buildingSpec,drawLevel} from './src/blueprint.js'
import {arrange} from './src/fitout.js'
import {collisionPlan} from './src/indoor-motion.js'

const full=process.argv.includes('--full')
const ids=process.argv.slice(2).filter(x=>/^\d+$/.test(x)).map(Number)
if(!ids.length)for(let id=0;id<54;id++)ids.push(id)
const indoorPlaces=['dorm','hall','dept','lab','library','food','shop','cafe']
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const stats={people:0,intervals:0,lessons:0,paired:0,rides:0,appointments:0,beds:0,floors:0,indoor:0,walking:0,stairs:0,lift:0,settle:0,outside:0}
const issues=[]
const check=(ok,...d)=>{if(!ok&&issues.length<16)issues.push(d)}
const counts=[495,720,1020,1095,1190].map(minute=>({minute,outdoor:0,walking:0,indoors:0,bus:0}))
const total=id=>id===53?mainResidents:residentsPerCampus
function continuous(rows,info){
 let end=0
 for(const row of rows){
   if(row.start!==end||row.end<=row.start||!row.title||!placeTitle(row.place))check(false,'invalid span',info,row.start,row.end,end)
   if(row.indoor)check(row.floor>0&&!!row.code&&!!row.room&&Number.isInteger(row.doorIndex),'missing room',info,row.title)
   if(row.moving&&row.kind==='bus')check(row.at===-1&&row.fromId!==row.toId,'invalid shuttle',info)
   end=row.end
 }
 assert.equal(end,1440,info)
}
function auditTimetable(id,slot){
 const w=student(id,slot),info=w.name+' '+id+'-'+slot,meeting=weeklyPair(id,slot)
 stats.people++
 const floors=new Set()
 let club=0
 for(let day=1;day<=7;day++){
   const rows=scheduleFor(id,slot,day)
   continuous(rows,info)
   stats.intervals+=rows.length
   let transit=0
   const kinds=new Set()
   for(const row of rows){
     assert.equal(statusAt(id,slot,day,row.start),row,info)
     if(row.moving){
       if(row.kind==='bus')transit++
       continue
     }
     kinds.add(row.kind)
     if(row.club===clubAt(id,slot)&&row.title.includes(clubs[row.club]))club++
     if(row.kind==='class'&&row.indoor){
       stats.lessons++
       floors.add(row.floor)
       check(row.seatIndex!=null,'class standing',info,row.roomName)
     }
   }
   for(const kind of ['rest','meal','club','free'])check(kinds.has(kind),'missing activity',kind,info,day)
   check(kinds.has('class')===(day<=5),'course or weekend',info,day)
   if(meeting?.day===day){
     const active=statusAt(id,slot,day,990)
     check(active.pair&&active.end===1050&&active.start===990&&active.at===meeting.at&&active.place===meeting.place,'pair',info)
     if(active.at!==id){stats.rides++;check(transit===2,'lost shuttle',info)}
   }else check(!transit,'unplanned bus',info)
   if(slot===3&&id!==53)check(statusAt(id,slot,day,495).welcome,'missing greeter',info)
   const start=[480,620,747,976,1010,1111,1335][day-1],end=start+25
   const override={day,start,end,at:day%2?id:(id+5)%53,place:indoorPlaces[(day+slot)%indoorPlaces.length],kind:'free',title:'约好见面'}
   continuous(scheduleFor(id,slot,day,override),info)
   const q=statusAt(id,slot,day,start+.05,override)
   check(q.appointment&&q.at===override.at&&q.title===override.title,'no invitation',info,day)
   check(!statusAt(id,slot,day,end,override).appointment,'appointment outlived its end',info,day)
   assert.equal(scheduleFor(id,slot,day+7,override),rows)
   stats.appointments++
 }
 check(floors.size>=2,'no change of floor',info,[...floors])
 check(club>=3,'club attendance',info,club)
}
for(const id of ids)for(let k=0;k<total(id);k++)auditTimetable(id,k)
function validateOutside(p,q,info){
 assert(q,info)
 stats.outside++
 check(p.accessible(q.x,q.z)&&p.accessible(q.spot.x,q.spot.z),'wall or water',info,q.x,q.z)
 check(Number.isFinite(q.x+q.z+q.yaw+q.speed)&&distance(q,q.spot)<2.65,'non-finite outdoor',info)
 if(!q.moving&&!q.speed)check(!p.closest(q,3.44)&&!p.closest(q.spot,3.44),'occupied door',info)
}
function validatePose(q,spec,info){
 stats.indoor++
 check(q&&Number.isFinite(q.x+q.z+q.yaw+q.elevation+q.speed+q.spot.x+q.spot.z),'invalid posture',info,q?.mode)
 if(!q)return
 check(q.floor>0&&q.floor<=spec.levelCount,'illegal floor',info,q.floor)
 check(q.spot.i===spec.door.i,'wrong entrance',info)
 if(q.mode==='stairs'){
   stats.stairs++
   if(q.z<=spec.stairs.landing&&q.x>=spec.stairs.l&&q.x<=spec.stairs.r){
     const t=q.elevation/spec.height
     check(Math.abs(t-Math.floor(t)-.5)<.001,'missing half landing',info,t)
   }
 }else if(q.mode==='lift'){
   stats.lift++
   check(q.lift.slot>=0&&q.lift.slot<4&&q.stairFallback&&!q.stairFallback.lift,'missing fallback',info)
   if(q.lift.phase==='board'||q.lift.phase==='exit')check(q.lift.open===1,'door closed on pedestrian',info)
 }else if(q.mode==='settle')stats.settle++
 if(q.mode==='idle')check(distance(q,q.spot)<2.65,'unreachable conversation',info)
}
function face(a,b,info){
 const d=distance(a,b),angle=Math.atan2(a.x-b.x,a.z-b.z)
 check(d>=1.96&&d<=4.01,'pair distance',info,d)
 check(Math.cos(angle-a.yaw)>.99&&Math.cos(angle-b.yaw)<-.99,'pair heading',info)
}
function campusAudit(id){
 const p=id===53?createMainPlan():createPlan(id)
 const rooms=new Map(),berths=new Set(),layers=new Map()
 const roomFor=doorIndex=>{
   if(!rooms.has(doorIndex)){
     const d=p.spots[doorIndex]
     const room={ctx:{plan:p,door:d,floor:1},spec:buildingSpec(p,d)}
     rooms.set(doorIndex,room)
   }
   return rooms.get(doorIndex)
 }
 function layerFor(loc){
   const key=loc.doorIndex+'/'+loc.floor
   if(layers.has(key))return layers.get(key)
   const schema=roomFor(loc.doorIndex).spec
   const layout=drawLevel(schema,loc.floor),physics=collisionPlan(layout)
   arrange(layout,physics)
   const layer={layout,physics}
   layers.set(key,layer);stats.floors++
   return layer
 }
 const reserved=new Set()
 let opening=0
 for(let k=0;k<total(id);k++){
   const tag=id+'/'+k,home=studentHome(id,k)
   assert(home&&home.uid===student(id,k).uid)
   const a=layerFor(home).layout.zones[home.zone]
   const bed=a.berths[home.bed]
   const key=[home.doorIndex,home.floor,home.zone,home.bed].join(':')
   check(bed&&!bed.owner&&!berths.has(key)&&bed.upper===home.upper,'bed allocation',tag,key)
   berths.add(key);stats.beds++
   assert(residentsOnFloor(id,home.doorIndex,home.floor).some(r=>r.uid===home.uid))
   for(const place of indoorPlaces){
     const loc=assignedPlace(id,place,k),l=layerFor(loc),a=l.layout.zones[loc.zone]
     assert.equal(a.code,loc.code,tag)
     check(l.layout.locate(loc.access)===a,'access outside room',tag,place)
     const path=l.physics.route(loc.access,{x:0,z:6.75})
     check(path.length&&distance(path[1],loc.access)<.02,'blocked seat',tag,place)
     if(loc.seatIndex!=null){
       const v=a.items[loc.seatIndex]
       assert.equal(v.kind,'seat',tag)
       const q={x:a.x-a.side*v.z,z:a.z+a.side*v.x}
       const seatKey=[loc.doorIndex,loc.floor,loc.zone,loc.seatIndex].join(':')
       check(!reserved.has(seatKey)&&!a.points.some(pt=>pt.seat&&distance(pt.seat,q)<.58),'reserved seat',tag,seatKey)
       reserved.add(seatKey)
     }
   }
   for(const summary of counts){
     const row=statusAt(id,k,1,summary.minute)
     if(row.indoor)summary.indoors++
     else if(row.at===-1)summary.bus++
     else{
       summary.outdoor++
       const q=id===53?row:walkSample(p,id,k,1,summary.minute)
       if(q?.speed||row.moving)summary.walking++
       if(id!==53&&q)validateOutside(p,q,tag)
       if(summary.minute===495&&q?.speed>0&&distance(p.spawn,q)<55)opening++
     }
   }
   if(id<53&&k===3)check(distance(walkSample(p,id,k,1,495),p.spawn)<2.64,'greeter too far',tag)
   const meeting=weeklyPair(id,k)
   if(meeting?.at===id){
     const {day,place,otherId,otherSlot}=meeting
     const row=statusAt(id,k,day,1015)
     stats.paired++
     if(row.indoor){
       const room=roomFor(row.doorIndex)
       const left=indoorSample(room,id,k,day,1015),right=indoorSample(room,otherId,otherSlot,day,1015)
       validatePose(left,room.spec,tag);validatePose(right,room.spec,tag)
       face(left,right,tag)
     }else{
       const left=walkSample(p,id,k,day,1015),right=walkSample(p,otherId,otherSlot,day,1015)
       validateOutside(p,left,tag);validateOutside(p,right,tag)
       face(left,right,tag)
     }
   }
   for(const r of scheduleFor(id,k,1)){
     if(r.at!==id)continue
     const context=tag+' '+r.start+' '+r.place
     if(!r.indoor){
       if(id!==53&&r.moving&&(full||k<2)){
         const n=full?65:11
         for(let j=0;j<n;j++)validateOutside(p,walkSample(p,id,k,1,r.start+(r.end-r.start)*j/n),context)
       }
       continue
     }
     const room=roomFor(r.doorIndex)
     if(!r.moving){
       const q=indoorSample(room,id,k,1,r.start)
       validatePose(q,room.spec,context)
       if(!q.pair)check(layerFor(r).layout.locate(q.spot)?.index===q.zone,'meeting outside the room',context)
       if(r.kind==='class')check(q?.pose==='sit','lesson pose',context)
       if(r.kind==='rest')check(q?.pose==='sleep'&&q.bed===home.bed,'sleep pose',context)
     }else if(full||k<8){
       const n=full?Math.max(18,Math.ceil(3*(r.end-r.start))):8
       let prev=null
       stats.walking++
       for(let j=0;j<=n;j++){
         const t=r.start+(r.end-r.start)*j/n-(j===n?1e-7:0)
         const q=indoorSample(room,id,k,1,t)
         validatePose(q,room.spec,context)
         if(!q)continue
         if(q.lift)check(Math.abs(q.elevation-elevatorAt(room.spec,t).elevation)<.00001,'lift mismatch',context)
         if(prev&&q.mode==='corridor'&&prev.mode==='corridor')check(Math.abs(q.elevation-prev.elevation)<.05,'teleport',context,t)
         prev=q
       }
     }
   }
 }
 if(id!==53)check(opening>=4,'quiet start',id,opening)
}
for(const id of ids)campusAudit(id)
console.log(stats)
console.table(counts)
assert.deepEqual(issues,[])
