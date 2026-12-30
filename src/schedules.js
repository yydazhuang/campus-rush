// Local game minutes. All intervals are [start, end). The clock, not frame
// integration, drives travel, so reloading or skipping a class is deterministic.
import {weeklyPair} from './social-links.js'
import {chapters} from './branch-model.js'
import {sites} from './atlas.js'
import {academics} from './academics.js'
import {clubs as clubNames,clubAt,student} from './social-model.js'
import {residentsPerCampus} from './population.js'
import {assignSchedule,classroomFor} from './student-travel.js'
import {sampleIndoor} from './student-room-motion.js'
export {elevatorAt} from './student-travel.js'
export {studentHome,residentsOnFloor,assignedPlace} from './enrollment.js'

const labels={
 entry:'迎新广场',food:'食堂',dorm:'宿舍',hall:'教学楼',dept:'特色学院',
 lab:'实训楼',library:'图书馆',cafe:'咖啡店',sports:'田径场',shop:'便利店'
}
export const placeTitle=place=>labels[place]||'校园'
const actions={hall:'class',dept:'course',lab:'course',library:'study',food:'table',dorm:'bed',shop:'shop',cafe:'coffee'}
const keep=(x,l,h)=>Math.max(l,Math.min(h,x))
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const weekDay=day=>((day-1)%7+7)%7+1
const short=id=>sites[id]?.short||'主楼'
const courseNames=['图像与表达','通识写作','城市与自然','数据导论','创意实践','设计讨论','选修答疑']
const leisure=[
 ['sports','运动社热身'],['library','整理课堂笔记'],['entry','采集校景'],['cafe','和同学碰面'],
 ['shop','补充文具'],['dorm','回寝洗衣'],['lab','社团道具调试'],['dept','工作坊值日']
]
const clubs=[
 ['sports','接力队合练'],['library','交换读书笔记'],['hall','校园剧排练'],['cafe','校报选题会'],
 ['entry','摄影社外拍'],['lab','社团作品赶工'],['dept','志愿者培训'],['shop','义卖物资清点']
]
const clubPlaces=['entry','sports','entry','lab','hall','sports']
const clubSessions=[
 ['街景取材','人像练习','作品互评'],['半场练习','战术讨论','友谊赛'],
 ['迎新值班','整理捐书','服务站交班'],['模型搭建','设备调试','作品演示'],
 ['分角色读本','走台排演','彩排'],['星图入门','望远镜调校','观测分享']
]
const dayPlans=new Map(),invitations=new Map()
function stable(start,end,at,place,kind,title,extra){
 const indoor=Boolean(actions[place])
 return {start,end,at,place,kind,title,indoor,floor:indoor?1:0,activity:actions[place]||'',...extra}
}
function walkTime(id,slot,a,b){
 if(a===b)return 0
 const k=(id*7+slot*3+a.length*3+b.length*2)%7
 if(a==='entry'||b==='entry')return 23+k
 if(a==='sports'||b==='sports')return 24+k
 return 27+k
}
function busTime(a,b){
 const u=sites[a],v=sites[b]
 return u&&v?9+Math.ceil((Math.abs(u.col-v.col)+Math.abs(u.row-v.row))*.72):15
}
function travel(slot,a,b){
 const legs=[]
 const walk=(id,from,to)=>{
   if(from===to)return
   legs.push({duration:walkTime(id,slot,from,to),at:id,place:to,from,to,moving:true,fromPlace:from,toPlace:to,
      fromId:id,toId:id,kind:'walk',title:'步行去'+placeTitle(to)})
 }
 if(a.at===b.at){
   if(a.place===b.place&&a.indoor&&b.indoor&&(a.pair||b.pair)){
     legs.push({duration:14,at:a.at,place:b.place,from:a.place,to:b.place,moving:true,
       fromPlace:a.place,toPlace:b.place,fromId:a.at,toId:b.at,kind:'walk',title:'换场'})
   }else walk(a.at,a.place,b.place)
 }
 else{
   walk(a.at,a.place,'entry')
   legs.push({duration:busTime(a.at,b.at),at:-1,place:'entry',fromId:a.at,toId:b.at,moving:true,
     from:'entry',to:'entry',fromPlace:'entry',toPlace:'entry',kind:'bus',title:'坐校巴去'+short(b.at)})
   walk(b.at,'entry',b.place)
 }
 return legs
}
const duration=legs=>legs.reduce((m,x)=>m+x.duration,0)
function appendTravel(rows,legs,start,end=start+duration(legs)){
 let t=start
 const scale=(end-start)/(duration(legs)||1)
 for(let j=0;j<legs.length;j++){
   const {duration:len,...leg}=legs[j]
   const finish=j===legs.length-1?end:t+len*scale
   if(finish>t)rows.push({...leg,start:t,end:finish,indoor:false,floor:0,activity:''})
   t=finish
 }
}
function routine(id,slot,dow){
 const who=id*37+slot*13,daily=who+dow*11,weekend=dow>5
 const actor=id<53&&slot<3?chapters[id].cast[slot]:null
 const major=student(id,slot)?.major||academics[id]?.major||'跨院'
 const pair=weeklyPair(id,slot)
 const paired=pair?.day===dow
 const events=[]
 const add=(minute,place,kind,title,extra={},at=id)=>{
   if(kind==='class')place=classroomFor(at,slot,dow,place)
   events.push(stable(minute,0,at,place,kind,title,extra))
 }
 const breakfast=412+(who+dow*5)%14
 const shift=slot<16?daily%11-5:(daily*17+dow)%19-9
 const duty=slot===3&&id<53
 const ambassadors=id<53&&(slot>=4&&slot<=7||slot>=16&&slot<24)
 const outsideAt=k=>slot>=(id===53?4:16)&&(slot+dow+k)%3===0
 const openPlace=k=>(slot+k+dow)%2?'entry':'sports'
 add(0,'dorm','rest','夜间休息')
 if(duty){
   add(410,'food','meal','吃早餐')
   add(470,'entry','free','迎新岗接待',{welcome:true})
   add(545,'cafe','free','整理同学委托')
 }else if(ambassadors){
   // The initial 08:15 view shows people leaving the morning briefing.
   add(395+slot,'food','meal','吃早餐')
   add(slot>=16&&slot<20?496+slot%4:447,'entry','free','迎新岗交班',{welcome:true})
   const building=(weekend?['library','sports','shop','cafe']:['hall','dept','lab','hall'])[slot%4]
   const departure=slot<16?(slot===4||slot===6?494:slot===5?493:495):slot<20?506+slot%4:493+slot%4
   add(departure+walkTime(id,slot,'entry',building),building,weekend?'free':'class',
       weekend?'周末社团准备':courseNames[daily%7])
 }else if(weekend){
   add(464+daily%39,outsideAt(1)?openPlace(0):'food','meal',outsideAt(1)?'晨跑后野餐':'周末早午餐')
 }else{
   add(breakfast,'food','meal','吃早餐')
   const morning=outsideAt(0)?openPlace(0):['hall','dept','hall','lab','hall'][daily%5]
   add(479+shift,morning,'class',outsideAt(0)?(morning==='sports'?'体育课':'校园观察课'):morning==='dept'?major+'专业课':courseNames[daily%7])
 }
 if(weekend){
   const [place,title]=clubs[(daily+3)%clubs.length]
   add(597+shift,outsideAt(1)?openPlace(1):place,'club',outsideAt(1)?'社团户外活动':title)
 }else{
   const place=outsideAt(1)?openPlace(1):['dept','lab','hall','library'][daily%4]
   add(594+shift,place,'class',outsideAt(1)?(place==='sports'?'运动训练':'校园速写'):place==='library'?'文献检索课':place==='lab'?'分组实验':major+'研讨课')
 }
 add(696+daily%15,outsideAt(2)?'entry':'food','meal',outsideAt(2)?'午餐分享会':'午餐时间')
 add(759+shift,outsideAt(3)?'entry':'dorm','rest',outsideAt(3)?'树荫午休':'回寝午休')
 if(weekend){
   const [place,title]=leisure[(daily+2)%leisure.length]
   add(824+shift,outsideAt(4)?openPlace(4):place,'free',outsideAt(4)?'午后散步':title)
 }else{
   const place=outsideAt(4)?openPlace(4):['lab','hall','dept','hall','lab','library'][(daily+slot)%6]
   add(828+shift,place,'class',outsideAt(4)?'校园写生实践':place==='lab'?major+'实训':place==='library'?'小组研读':courseNames[(daily+3)%7])
 }
 const home=actor?[actor.place,actor.role.split('，')[0]+'值班']:leisure[(daily+5)%leisure.length]
 add(900+shift,outsideAt(5)?openPlace(5):home[0],'free',outsideAt(5)?'课间散步':home[1])
 if(paired){
   add(990,pair.place,'club',pair.title,{pair:true,otherId:pair.otherId,otherSlot:pair.otherSlot,
     episode:pair.episode},pair.at)
 }else{
   const club=clubAt(id,slot)
   if(dow%2===1){
     add(990,clubPlaces[club],'club',clubNames[club]+' · '+clubSessions[club][(dow+id)%3],{club})
   }else{
     const [place,title]=clubs[(daily+slot+dow)%clubs.length]
     add(990,place,'club',title)
   }
 }
 // Protect the entire 16:30–17:30 meeting, including the host's attendance.
 const supper=outsideAt(6)?'entry':'food'
 const dinner=1050+duration(travel(slot,events.at(-1),{at:id,place:supper,indoor:supper==='food'}))
 add(dinner,supper,'meal',supper==='entry'?'广场美食摊':'晚餐时间')
 const night=['library','hall','dept','cafe','lab'][(daily+7)%5]
 add(Math.max(dinner+55,1163+shift),outsideAt(7)?openPlace(7):night,weekend||outsideAt(7)?'free':'study',outsideAt(7)?'晚间散步':weekend?'周末同学小聚':night==='library'?'晚自习':'小组作业')
 const [latePlace,lateTitle]=actor?[actor.place,'社团收尾']:leisure[(daily+2*slot)%leisure.length]
 add(1268+shift,outsideAt(8)?openPlace(8):latePlace,'free',outsideAt(8)?'晚间慢跑':lateTitle)
 add(1352+daily%23,'dorm','rest','回寝休息')
 const rows=[]
 for(let i=0;i<events.length;i++){
   const row=events[i],next=events[i+1]
   const legs=next?travel(slot,row,next):[]
   row.end=(next?.start??1440)-duration(legs)
   if(row.end>row.start)rows.push(row)
   appendTravel(rows,legs,row.end)
 }
 return rows
}
const settled=r=>r.kind!=='bus'&&r.kind!=='walk'
function withAppointment(base,slot,request){
 const start=keep(request.start,0,1440),end=keep(request.end,0,1440)
 const meeting=stable(start,end,request.at,request.place,request.kind||'free',request.title||'同学邀约',
    {appointment:true,override:true,duo:request.duo})
 const out=[]
 // Splice at actual activities rather than cutting a trip halfway. If there is
 // not enough travel time, drop the conflicting activity instead of teleporting.
 for(let i=base.length-1;i>=0;i--){
   const row=base[i]
   if(!settled(row)||row.start>=start)continue
   const legs=travel(slot,row,meeting),leave=start-duration(legs)
   if(leave<=row.start)continue
   out.push(...base.slice(0,i),{...row,end:Math.min(leave,row.end)})
   if(leave>row.end)out.push(stable(row.end,leave,row.at,row.place,'free','等候出发'))
   appendTravel(out,legs,leave,start)
   break
 }
 if(!out.length&&start>0)out.push(stable(0,start,meeting.at,meeting.place,'free','提前到达'))
 out.push(meeting)
 for(let i=0;i<base.length;i++){
   const row=base[i]
   if(!settled(row)||row.end<=end)continue
   const legs=travel(slot,meeting,row),arrive=end+duration(legs)
   if(arrive>=row.end)continue
   appendTravel(out,legs,end,arrive)
   if(arrive<row.start)out.push(stable(arrive,row.start,row.at,row.place,'free','等候下一场活动'))
   out.push({...row,start:Math.max(arrive,row.start)},...base.slice(i+1))
   return out
 }
 if(end<1440)out.push(stable(end,1440,meeting.at,meeting.place,'rest','活动结束后休息'))
 return out
}
export function scheduleFor(id,slot,day,override=null){
 const dow=weekDay(day)
 const key=(id*residentsPerCampus+slot)*7+dow
 let base=dayPlans.get(key)
 if(!base){
   if(dayPlans.size>=1024)dayPlans.delete(dayPlans.keys().next().value)
   dayPlans.set(key,base=assignSchedule(routine(id,slot,dow),id,slot,dow))
 }
 const o=override
 if(o?.day!==day||!Number.isFinite(o.start)||!Number.isFinite(o.end)||o.end<=o.start||o.end<=0||o.start>=1440||
    !Number.isInteger(o.at)||o.at<0||o.at>53||!Object.hasOwn(labels,o.place))return base
 const old=invitations.get(key)
 if(old&&old.day===day&&old.start===o.start&&old.end===o.end&&old.at===o.at&&old.place===o.place&&old.kind===o.kind&&old.title===o.title)return old.rows
 if(invitations.size>=256)invitations.delete(invitations.keys().next().value)
 const rows=assignSchedule(withAppointment(routine(id,slot,dow),slot,o),id,slot,dow)
 invitations.set(key,{day,start:o.start,end:o.end,at:o.at,place:o.place,kind:o.kind,title:o.title,rows})
 return rows
}
export function statusAt(id,slot,day,minutes,override=null){
 const rows=scheduleFor(id,slot,day,override)
 const now=keep(minutes,0,1439.999999)
 let lo=0,hi=rows.length-1
 while(lo<hi){
   const mid=(lo+hi)>>1
   if(rows[mid].end<=now)lo=mid+1
   else hi=mid
 }
 return rows[lo]
}

// Navigation data dies with the campus. No scene, actor, or full plan is retained
// by the timetable cache. Numeric paths can be shared between repeated visits.
const outside=new WeakMap()
const tau=2*Math.PI
function navigation(p){
 let cache=outside.get(p)
 if(!cache){
   cache={destinations:new Map(),paths:new Map(),places:new Map(),guests:new Map(),doors:new Map()}
   // Static door neighbourhoods keep the frame cost independent of campus size.
   for(const d of p.spots){
     for(let x=Math.floor((d.x-4)/8);x<=Math.floor((d.x+4)/8);x++)
       for(let z=Math.floor((d.z-4)/8);z<=Math.floor((d.z+4)/8);z++){
         const key=x*4096+z
         if(!cache.doors.has(key))cache.doors.set(key,[])
         cache.doors.get(key).push({x:d.x,z:d.z})
       }
   }
   for(let slot=0;slot<residentsPerCampus;slot++){
     const pair=weeklyPair(p.id,slot)
     if(pair?.at===p.id&&pair.otherId!==p.id)cache.guests.set(pair.otherId*residentsPerCampus+pair.otherSlot,residentsPerCampus+cache.guests.size)
   }
   outside.set(p,cache)
   // Allocate in a fixed order. Loading at dusk must place a student at exactly
   // the same coordinates as walking there from the morning. Reserve the
   // welcome desk and both ends of each weekly meetup before filling the plaza.
   anchor(p,cache,p.id,3,'entry')
   for(let slot=0;slot<residentsPerCampus;slot++){
     const visit=weeklyPair(p.id,slot)
     if(visit?.at===p.id&&!actions[visit.place])anchor(p,cache,visit.otherId,visit.otherSlot,visit.place)
   }
   for(const place of ['entry','sports'])for(let slot=0;slot<residentsPerCampus;slot++)anchor(p,cache,p.id,slot,place)
   for(const uid of cache.guests.keys())anchor(p,cache,Math.floor(uid/residentsPerCampus),uid%residentsPerCampus,'entry')
 }
 return cache
}
const doorway=(p,place)=>place==='entry'?p.entry:p.selected[place]
function stationRank(cache,p,id,slot){
 if(id===p.id)return slot
 const uid=id*residentsPerCampus+slot
 // Weekly visitors have fixed positions. Extra invitees get independent slots.
 if(!cache.guests.has(uid))cache.guests.set(uid,residentsPerCampus+cache.guests.size)
 return cache.guests.get(uid)
}
function nearDoor(p,x,z,r){
 const list=outside.get(p).doors.get(Math.floor(x/8)*4096+Math.floor(z/8))
 if(list)for(const a of list)if((a.x-x)**2+(a.z-z)**2<r*r)return true
 return false
}
function conversation(p,q,yaw,i,name){
 let fallback=null
 const sn=Math.sin(yaw),cs=Math.cos(yaw)
 for(const length of [1.73,2.12,1.24,2.49])for(let n=0;n<12;n++){
   const a=yaw+(n%2?-1:1)*Math.ceil(n/2)*tau/12
   const x=q.x+length*Math.sin(a),z=q.z+length*Math.cos(a)
   if(!p.accessible(x,z)||!p.accessible((q.x+x)/2,(q.z+z)/2))continue
   const spot={x,z,yaw:a,i,icon:'users',name}
   if(!p.clear(x,z)||nearDoor(p,x,z,3.6)){fallback??=spot;continue}
   return spot
 }
 return fallback||{x:q.x+sn*.01,z:q.z+cs*.01,yaw,i,icon:'users',name}
}
const bucket=(x,z)=>Math.floor(x/3)*4096+Math.floor(z/3)
function anchor(p,cache,id,slot,place,index){
 const rank=stationRank(cache,p,id,slot),door=p.spots[index]||doorway(p,place)
 const key=door.i+'-'+rank
 if(cache.destinations.has(key))return cache.destinations.get(key)
 const atSpawn=(rank>=3&&rank<=7||rank>=16&&rank<24)&&place==='entry'
 const pair=id!==p.id?weeklyPair(id,slot):null
 const partner=pair&&pair.at===p.id&&pair.place===place?anchor(p,cache,p.id,pair.otherSlot,place,index):null
 const base=partner||(atSpawn?p.spawn:door)
 const name=student(id,slot)?.name||'同学'
 const theta=(base.yaw||0)+(atSpawn?Math.PI:0)
 // Keep the greeting volunteer visible and within speaking range at 08:15.
 const welcome=rank===3&&atSpawn
 const phase=partner?Math.PI/2:welcome?.56:atSpawn&&rank>=16?(rank-19.5)*.21:atSpawn?(rank-5.5)*.44:((rank%7)-3)*.34
 let chosen=null
 seek:for(const relaxed of [false,true])for(let ring=0;ring<29;ring++){
   const radius=partner&&ring<5?[3.15,2.65,3.76,2.19,3.97][ring]:(welcome?2.28:atSpawn?(rank>=16?9:5.8):4.52)+(partner?ring-5:ring)*1.28
   for(let j=0;j<32;j++){
     const angle=theta+phase+Math.ceil(j/2)*(j%2?-1:1)*tau/32
     const x=base.x+Math.sin(angle)*radius,z=base.z+Math.cos(angle)*radius
     if(!p.clear(x,z)||nearDoor(p,x,z,3.6))continue
     if(partner&&(!p.accessible((x+base.x)*.5,(z+base.z)*.5)||distance({x,z},partner.spot)<2.38))continue
     if(cache.places.get(bucket(x,z))?.some(a=>(a.x-x)**2+(a.z-z)**2<(relaxed?1.13:2.15)))continue
     const spot=conversation(p,{x,z},partner?angle+Math.PI*.5:angle+Math.PI,door.i,name)
     if(!relaxed&&nearDoor(p,spot.x,spot.z,3.53))continue
     chosen={x,z,yaw:spot.yaw+Math.PI,spot}
     break seek
   }
 }
 if(!chosen){
   const q=p.nearby(base,48)||door
   const spot=conversation(p,q,theta+Math.PI,door.i,name)
   chosen={x:q.x,z:q.z,yaw:spot.yaw+Math.PI,spot}
 }
 cache.destinations.set(key,chosen)
 for(const dx of [-3,0,3])for(const dz of [-3,0,3]){
   const key=bucket(chosen.x+dx,chosen.z+dz)
   if(!cache.places.has(key))cache.places.set(key,[])
   cache.places.get(key).push(chosen)
 }
 return chosen
}

// A small weighted A* search on the existing collision grid prefers paved lanes
// and avoids grazing wall edges. The player's own route cache is not touched.
function findRoad(p,a,b){
 if(!p.grid||!p.lane||!p.raw||!p.index)return p.route(a,b)
 const {sx,sz}=p.raw,width=sx*2+1
 const start=p.index(a.x,a.z),end=p.index(b.x,b.z)
 const targetX=end%width,targetZ=Math.floor(end/width)
 if(start===end)return [a,b]
 const offsets=[1,-1,width,-width]
 const queue=[],cost=new Map([[start,0]]),prev=new Map()
 function push(i,score){
   let k=queue.length
   while(k>0){
     const parent=(k-1)>>1
     if(queue[parent].score<=score)break
     queue[k]=queue[parent];k=parent
   }
   queue[k]={i,score}
 }
 function pop(){
   const first=queue[0],last=queue.pop()
   if(queue.length){
     let k=0
     while(k*2+1<queue.length){
       let child=k*2+1
       if(child+1<queue.length&&queue[child+1].score<queue[child].score)child++
       if(queue[child].score>=last.score)break
       queue[k]=queue[child];k=child
     }
     queue[k]=last
   }
   return first.i
 }
 push(start,0)
 while(queue.length){
   const i=pop()
   if(i===end)break
   const here=cost.get(i)
   if(here<0)continue
   cost.set(i,-1)
   for(const offset of offsets){
     const q=i+offset
     if(p.grid[q])continue
     const x=q%width,z=Math.floor(q/width)
     if(x<=2||x>=2*sx-2||z<=2||z>=2*sz-2)continue
     const border=p.grid[q+1]||p.grid[q-1]||p.grid[q+width]||p.grid[q-width]
     const next=here+(p.lane[q]?10:15)+(border?14:0)
     if(cost.has(q)&&cost.get(q)<=next)continue
     prev.set(q,i);cost.set(q,next)
     const dx=Math.abs(x-targetX),dz=Math.abs(z-targetZ)
     push(q,next+17*(dx+dz)+Math.min(dx,dz)*.1)
   }
 }
 if(!prev.has(end))return p.route(a,b)
 const points=[b]
 let cur=end,last=0
 while(cur!==start){
   const before=prev.get(cur)
   if(cur-before!==last)points.push({x:cur%width-sx,z:Math.floor(cur/width)-sz})
   last=cur-before;cur=before
 }
 points.push({x:start%width-sx,z:Math.floor(start/width)-sz},a)
 return points.reverse()
}
function trackFor(p,cache,a,b){
 const name=a.x+','+a.z+'|'+b.x+','+b.z
 if(cache.paths.has(name))return cache.paths.get(name)
 const points=findRoad(p,a,b),parts=[]
 let length=0
 for(let j=1;j<points.length;j++){
   const u=points[j-1],v=points[j],d=distance(u,v)
   if(d<.0001)continue
   parts.push({x:u.x,z:u.z,dx:(v.x-u.x)/d,dz:(v.z-u.z)/d,yaw:Math.atan2(u.x-v.x,u.z-v.z),at:length})
   length+=d
 }
 const path={length,parts}
 if(cache.paths.size>512)cache.paths.delete(cache.paths.keys().next().value)
 cache.paths.set(name,path)
 return path
}
function samplePath(path,t){
 const d=t*path.length
 let lo=0,hi=path.parts.length-1
 while(lo<hi){
   const mid=(lo+hi+1)>>1
   if(path.parts[mid].at<=d)lo=mid
   else hi=mid-1
 }
 const q=path.parts[lo],step=d-q.at
 return {x:q.x+q.dx*step,z:q.z+q.dz*step,yaw:q.yaw}
}
function eveningPlace(p,cache,id,slot,other){
 const low=Math.min(other,slot),key='duo-'+low+'-'+Math.max(slot,other)
 if(!cache.destinations.has(key)){
   let pair=null
   for(let i=0;i<36&&!pair;i++){
     const yaw=p.entry.yaw+Math.ceil(i/2)*(i%2?-1:1)*tau/19
     const c=Math.cos(yaw),sn=Math.sin(yaw),r=9.4+low%6*2.31+(i>=19?5:0)
     const side=(x,z)=>({x:p.entry.x+sn*(r+z)+c*x,z:p.entry.z+c*(r+z)-sn*x})
     const left=side(-1.42,0),right=side(1.42,0),at=side(0,2.47)
     const samples=[left,right,at,side(0,0),side(-.71,1.235),side(.71,1.235)]
     if(samples.some(q=>!p.clear(q.x,q.z)||!p.accessible(q.x,q.z)||p.rendezvous?.contains(q,.8)||nearDoor(p,q.x,q.z,2.9)))continue
     if(p.id===24&&samples.some(q=>q.x<63&&q.x>43&&Math.abs(q.z-26)>5.15&&Math.abs(q.z-26)<13))continue
     pair={left,right,spot:{...at,yaw,offset:0,icon:'users',i:p.entry.i}}
   }
   cache.destinations.set(key,pair)
 }
 const group=cache.destinations.get(key)
 const a=group?group.left:anchor(p,cache,id,low,'entry')
 const b=group?group.right:a.spot
 const partner=slot===low?b:a,q=slot===low?a:b
 const yaw=Math.atan2(q.x-partner.x,q.z-partner.z)
 const name=student(id,slot).name
 const spot=group?{...group.spot,name}:conversation(p,q,yaw+Math.PI*.52,a.spot.i,name)
 return {x:q.x,z:q.z,yaw,spot,speed:0}
}
export function walkSample(plan,id,slot,day,minutes,override=null){
 const row=statusAt(id,slot,day,minutes,override)
 if(!plan||row.at!==plan.id||row.at<0||plan.id===53)return null
 const cache=navigation(plan)
 let b=anchor(plan,cache,id,slot,row.place,row.doorIndex)
 let from=null
 if(override?.duo&&(row.duo||row.moving&&!row.indoor)){
   const side=eveningPlace(plan,cache,id,slot,override.duo.slot)
   if(row.duo)return {...row,...side}
   if(row.toPlace==='entry'&&Math.abs(row.end-override.start)<.001)b=side
   if(row.fromPlace==='entry'&&Math.abs(row.start-override.end)<.001)from=side
 }
 if(row.indoor&&row.moving)return {...row,...b,speed:0}
 if(!row.moving){
   const friend=row.pair&&anchor(plan,cache,row.otherId,row.otherSlot,row.place,row.doorIndex)
   const yaw=friend?Math.atan2(b.x-friend.x,b.z-friend.z):b.yaw
   if(!friend&&!row.indoor&&!row.appointment&&slot>=16&&row.kind!=='rest'&&(row.kind!=='meal'||slot%2)){
     // Short laps along the plaza or track continue while the group is outside.
     // Return to the anchor before the next inter-building walk begins.
     if(!b.loop){
       b.loop=[]
       for(let j=0;j<16;j++){
         const angle=b.yaw+Math.PI+j*.58
         const dx=Math.sin(angle),dz=Math.cos(angle)
         let d=0
         const wanted=5+(slot*3)%8
         while(d<wanted&&plan.clear(b.x+dx*(d+.5),b.z+dz*(d+.5)))d+=.5
         if(d<4)continue
         b.loop=[dx,dz,d];break
       }
     }
     if(b.loop.length){
       const [dx,dz,len]=b.loop
       const count=Math.max(1,Math.round((row.end-row.start)*(row.place==='sports'?2.4:1.43)/(2*len)))
       const f=(minutes-row.start)/(row.end-row.start)*count%1,t=len*(1-Math.abs(f*2-1))
       const q={x:b.x+dx*t,z:b.z+dz*t,yaw:Math.atan2(dx,dz)+(f<.5?Math.PI:0)}
       const spot=conversation(plan,q,q.yaw+Math.PI,b.spot.i,b.spot.name)
       return {...row,...q,spot,speed:count*2*len*.78/(row.end-row.start)}
     }
   }
   return {...row,...b,yaw,speed:0}
 }
 // Indoor trips actually cross the doorway, not the social gathering point.
 const a=from||plan.spots[row.fromDoorIndex]||anchor(plan,cache,id,slot,row.fromPlace)
 const end=plan.spots[row.toDoorIndex]||b
 const path=trackFor(plan,cache,a,end)
 if(!path.length)return {...row,...b,speed:0}
 const t=keep((minutes-row.start)/(row.end-row.start),0,1),step=samplePath(path,t)
 const spot=conversation(plan,step,step.yaw+Math.PI,b.spot.i,b.spot.name)
 return {...row,...step,spot,speed:keep(path.length*.78/(row.end-row.start),.45,3.55)}
}

export function indoorSample(room,id,slot,day,minutes,override=null){
 return sampleIndoor(room,statusAt(id,slot,day,minutes,override),id,slot,minutes)
}
