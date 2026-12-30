// Daily assignment and transit are shared by the phone, campus and room views.
// The small enrollment table is the only geometry needed to query a timetable.
import {assignedPlace} from './enrollment.js'
import {residentsPerCampus,mainResidents} from './population.js'
import {weeklyPair} from './social-links.js'
const bound=(x,lo,hi)=>Math.max(lo,Math.min(hi,x))
const mod=(n,m)=>(n%m+m)%m
export const seatCount=id=>id===53?mainResidents:residentsPerCampus
function deskNumber(id,slot,dow,place){
 const rotate=['hall','dept','library','lab'].includes(place)?(dow-1)*4:0
 return mod(slot+rotate,seatCount(id))
}
// A few small libraries have more browsing positions than chairs. Keep these
// for casual readers and move their formally scheduled lessons to a classroom.
export function classroomFor(id,slot,dow,place){
 if(place==='library'&&assignedPlace(id,place,deskNumber(id,slot,dow,place))?.seatIndex==null)return 'hall'
 return place
}
const heightOf=(spec,n)=>(n-1)*spec.height
export function elevatorAt(spec,minutes){
 const levels=spec.levelCount
 if(levels<2)return {from:1,to:1,phase:'wait',fraction:0,start:0,end:1440,elevation:0,open:1}
 const tick=Math.floor(minutes/5)
 const top=mod(Math.floor(tick/2),levels-1)+2
 const start=tick*5,t=minutes-start,from=tick%2?top:1,to=tick%2?1:top
 let phase,fraction,elevation,open
 if(t<.4){phase='wait';fraction=t/.4}
 else if(t<1.7){phase='board';fraction=(t-.4)/1.3}
 else if(t<3.7){phase='ride';fraction=(t-1.7)/2}
 else {phase='exit';fraction=(t-3.7)/1.3}
 fraction=bound(fraction,0,1)
 const ratio=phase==='ride'?bound((fraction-.17)/.66,0,1):phase==='exit'?1:0
 elevation=heightOf(spec,from)+(to-from)*spec.height*ratio*ratio*(3-2*ratio)
 open=phase==='ride'?bound((Math.abs(fraction-.5)-.33)/.17,0,1):1
 return {from,to,phase,fraction,start,end:start+5,elevation,open}
}
function atDesk(row,id,slot,dow){
 if(!row.indoor)return row
 // Lecture groups shift together over the week. A resident's bed never shifts.
 const assigned=assignedPlace(row.at,row.place,row.pair?0:deskNumber(row.at,slot,dow,row.place))
 if(!assigned)return row
 if(row.pair){
   const who=row.at===id?slot:row.otherSlot
   let rank=0
   for(let k=0;k<who;k++){
     const pair=weeklyPair(row.at,k)
     if(pair?.at===row.at&&pair.day===dow&&pair.place===row.place)rank++
   }
   return {...row,doorIndex:assigned.doorIndex,building:assigned.building,mainId:assigned.mainId,
     pairRank:rank,guest:row.at!==id,floor:1,room:'会面区',code:'门厅',roomName:'门厅会面区',
     walkLength:5,liftSlot:-1,zone:-1}
 }
 return {...row,...assigned}
}
const length=r=>r?.indoor?Math.min(21,Math.max(5,Math.round((r.walkLength+5+(r.floor-1)*11)/4.8))):0
function interior(leg,location,start,end,phase){
 const {at,kind,moving,from,to,fromPlace,toPlace,fromId,toId,fromDoorIndex,toDoorIndex}=leg
 return {...location,start,end,at,kind,moving,from,to,fromPlace,toPlace,fromId,toId,fromDoorIndex,toDoorIndex,
   phase,indoor:true,arriving:phase==='enter',title:(phase==='enter'?'走进':'离开')+(location.roomName||location.building),
   destinationKind:location.kind,destinationTitle:location.title,meeting:location.pair,pair:false,appointment:false}
}
export function assignSchedule(rows,id,slot,dow){
 const located=rows.map(r=>r.moving?r:atDesk(r,id,slot,dow))
 const result=[]
 for(let k=0;k<rows.length;k++){
   const row=located[k]
   if(!row.moving||row.kind==='bus'){result.push(Object.freeze(row));continue}
   const a=located[k-1],b=located[k+1]
   const leg={...row,fromDoorIndex:a?.doorIndex,toDoorIndex:b?.doorIndex,
     fromMainId:a?.mainId,toMainId:b?.mainId,doorIndex:b?.doorIndex,building:b?.building}
   const out=length(a),into=length(b),span=row.end-row.start
   const same=a?.indoor&&b?.indoor&&a.doorIndex===b.doorIndex
   const factor=same?span/(out+into):Math.min(1,.67*span/((out+into)||1))
   const leave=row.start+out*factor,arrive=same?leave:row.end-into*factor
   if(out)result.push(Object.freeze(interior(leg,a,row.start,leave,'leave')))
   if(arrive>leave)result.push(Object.freeze({...leg,start:leave,end:arrive,phase:'outside'}))
   if(into)result.push(Object.freeze(interior(leg,b,arrive,row.end,'enter')))
 }
 return Object.freeze(result)
}
