import {sites} from './atlas.js'
import {weekday,hhmm} from './data.js'
import {scheduleFor,statusAt,placeTitle} from './schedules.js'
import {weeklyPair} from './social-links.js'
import {partnerOf,pairOf} from './social-dynamics.js'
import {adjust,historyOf,byUid,socialTypes,nowOf,absolute,tell,student,guests,alongside,companyIds} from './social-model.js'

export const venue=id=>id===53?'主校区':sites[id]?.school||'校巴'
export function here(row){
 if(row.kind==='bus')return '校巴 · 去'+venue(row.toId)
 if(row.withMe)return venue(row.at)+' · '+(row.location||'与我同行')
 if(row.at===53&&row.start<590&&row.end>455&&row.kind==='class'&&!row.indoor)return '主校区 · 银杏大道'
 if(row.place==='entry'&&(row.kind==='date'||row.kind==='walk'&&!row.moving))return venue(row.at)+' · 双人长椅'
 if(row.building&&row.floor)return venue(row.at)+' · '+row.building+' '+row.floor+'F '+(row.code||'')+(row.moving?(row.phase==='leave'?' 出楼':' 进楼'):'')
 return venue(row.at)+' · '+(row.welcome?'迎新岗':row.place==='entry'?(sites[row.at]?.name||'银杏大道'):placeTitle(row.place))
}
export const when=(s,day,min)=>(day===s.day?'今天':day===s.day+1?'明天':day===s.day-1?'昨天':'第'+day+'天 '+weekday(day))+' '+hhmm(min)
// Two students can plan a short evening walk in a genuine common free period.
// Earlier promises, visits to other districts, sleep and player plans prevail.
export function eveningPlan(s,uid,day=s.day){
 if(!s.social?.dynamics||day!==s.day)return null
 const mate=partnerOf(s,uid)
 if(mate==null||alongside(s,uid)||alongside(s,mate))return null
 const w=byUid.get(uid),p=byUid.get(mate)
 if(w.id!==p.id||s.social.bookings.some(b=>b.day===day&&(bookedFor(b,uid)||bookedFor(b,mate))))return null
 const start=1305+(day+uid+mate)%5
 const a=statusAt(w.id,w.slot,day,start),b=statusAt(p.id,p.slot,day,start)
 const end=Math.min(start+18,Math.floor(a.end),Math.floor(b.end))
 if(a.kind!=='free'||b.kind!=='free'||a.at!==w.id||b.at!==p.id||end-start<10)return null
 const tense=pairOf(s,uid,mate).canMediate
 return {day,uid,start,end,kind:'free',at:w.id,place:'entry',title:'与'+p.name+(tense?'聊聊分歧':'晚间约会'),duo:{uid:mate,slot:p.slot,tense}}
}
export function overrideOf(s,uid,day=s.day,includePlan=s.minutes>1200){
 const social=s.social
 if(!social)return
 const o=social.meet
 if(o?.uid===uid&&o.day===day&&day===s.day&&s.minutes<o.end)return o
 const call=social.call
 if(call?.uid===uid&&call.day===day&&day===s.day&&s.minutes<call.end)return call
 return social.bookings.find(q=>q.uid===uid&&q.day===day)||(includePlan?eveningPlan(s,uid,day):null)
}
export function agenda(s,w,day=s.day){
 const scheduled=alongside(s,w.uid)?s.social.bookings.find(b=>b.uid===w.uid&&b.day===day):overrideOf(s,w.uid,day,true)
 return scheduleFor(w.id,w.slot,day,scheduled)
}
export function positionAt(s,w,day=s.day,min=s.minutes){
 const pair=s.social?.meet
 if(alongside(s,w.uid)&&pair&&day===s.day&&min===s.minutes&&min<pair.end)return {...pair,uid:w.uid,withMe:true}
 return statusAt(w.id,w.slot,day,min,overrideOf(s,w.uid,day,min>1200))
}
export function clearMeeting(s){
 if(!s.social)return
 s.social.meet=null;s.social.follow=null;s.social.trip=null;s.social.party=[]
}
export function callOut(s,w,at,place,following=false,companions=[]){
 const event={uid:w.uid,day:s.day,at,place,start:Math.floor(s.minutes),end:Math.min(1440,Math.floor(s.minutes)+(following?1440:12)),kind:'free',title:following?'与我同行':'和我碰面'}
 if(!following&&s.social.follow!=null){
   if(!alongside(s,w.uid))s.social.call=event
   return
 }
 if(s.social.follow!==w.uid||!following)s.social.trip=null
 s.social.call=null
 s.social.meet=event
 s.social.follow=following?w.uid:null
 s.social.party=following?guests(companions,w.uid):[]
}
export function leaveMember(s,uid){
 const d=s.social
 if(!alongside(s,uid))return false
 const remaining=companyIds(s).filter(id=>id!==uid)
 if(!remaining.length){clearMeeting(s);return true}
 d.follow=d.meet.uid=remaining[0]
 d.party=remaining.slice(1)
 if(d.trip){
   if(d.trip.uid===uid&&(d.trip.kind==='date'||d.trip.kind==='club'))d.trip=null
   else Object.assign(d.trip,{uid:d.follow,party:d.party.slice()})
 }
 return true
}
export const bookedFor=(b,uid)=>b.uid===uid||b.party?.includes(uid)
export const pendingVisits=s=>s.social.bookings.slice().sort((a,b)=>a.day-b.day||a.start-b.start)
export const grace=v=>Math.min(20,v.end-v.start-2)
export function nextSlot(s,w,kind,from=0){
 const info=socialTypes[kind]
 const first=nowOf(s)+from
 for(let d=s.day;d<=s.day+7;d++){
   if(s.social.bookings.some(b=>bookedFor(b,w.uid)&&b.day===d))continue
   const entries=scheduleFor(w.id,w.slot,d)
   const pair=weeklyPair(w.id,w.slot)
   for(const item of entries){
     if(item.at!==w.id||item.kind==='bus'||item.kind==='walk'||item.pair)continue
     if(item.kind==='rest'&&!(item.start>600&&item.end<900))continue
     const inClass=item.kind==='class'
     if(inClass&&kind!=='class'&&kind!=='study')continue
     if(kind==='class'&&!inClass&&item.kind!=='free')continue
     if(kind==='class'&&item.start>1100)continue
     if(kind==='meal'&&item.kind!=='meal'&&item.kind!=='free')continue
     if(kind==='club'&&item.kind!=='free'&&item.kind!=='club')continue
     if(kind==='date'&&item.start<900)continue
     const t0=Math.max(item.start,first-1440*(d-1),480)
     let t=Math.ceil(t0)
     while(t+info.length<=1360&&t+Math.min(16,info.length)<=item.end+.05){
       const end=t+info.length
       if(pair?.day===(d-1)%7+1&&t<1060&&end>975)break
       const collision=s.social.bookings.find(b=>b.day===d&&b.start<end+10&&b.end+10>t)
       if(collision){t=collision.end+10;continue}
       const nextClass=entries.find(row=>row.start>t&&row.kind==='class')
       if(nextClass&&t+info.length>nextClass.start+1&&kind!=='class')break
       const place=kind==='club'?(w.club==='篮球社'?'sports':w.club==='摄影社'?'entry':w.club==='创客社'?'lab':'hall'):info.at
       const visit={day:d,start:t,end,at:item.at,place:kind==='class'&&inClass&&item.indoor?item.place:place,kind,title:'和我'+info.name,uid:w.uid,subject:inClass?item.title:w.major+'公开课'}
       return locateActivity(visit,w)
     }
   }
 }
 return null
}
export function locateActivity(b,w){
 const v=statusAt(w.id,w.slot,b.day,b.start+.01,b)
 if(!v.indoor||v.doorIndex==null)return b
 const {floor,code,zone,building,room,doorIndex}=v
 return {...b,floor,code,zone,building,room,doorIndex}
}
export function book(s,slot){
 if(!slot||s.social.bookings.length>=6||s.social.bookings.some(v=>v.day===slot.day&&(bookedFor(v,slot.uid)||v.start<slot.end+10&&v.end+10>slot.start)))return false
 const w=byUid.get(slot.uid)
 if(!w)return false
 const party=slot.kind==='date'?[]:guests(slot.party,w.uid)
 if(party.some(uid=>s.social.bookings.some(v=>v.day===slot.day&&bookedFor(v,uid))))return false
 s.social.bookings.push({...slot,party})
 if(s.social.meet?.uid===w.uid&&s.social.follow!==w.uid)clearMeeting(s)
 tell(s,w.uid,'说定啦，'+when(s,slot.day,slot.start)+'，'+here(slot)+'见。')
 return true
}
export function unbook(s,b,missed=false){
 const a=s.social,idx=a.bookings.indexOf(b)
 if(idx===-1)return
 a.bookings.splice(idx,1)
 if(missed){
   const loss=adjust(s,b.uid,-5)
   historyOf(s,b.uid).missed=true
   tell(s,b.uid,'等了你一会儿没见到人。下次有变化能提前说吗？')
   a.notice=byUid.get(b.uid).name+' 等了你一会儿，好感 '+loss
 }
}
export function checkClock(s){
 const time=nowOf(s),a=s.social
 if(a.call&&(s.day!==a.call.day||s.minutes>=a.call.end))a.call=null
 if(a.meet&&(s.day!==a.meet.day||s.minutes>=a.meet.end))clearMeeting(s)
 if(a.follow!=null)for(const uid of companyIds(s)){
   if(a.bookings.some(b=>bookedFor(b,uid)&&s.day===b.day&&s.minutes>=b.start))leaveMember(s,uid)
 }
 for(const b of a.bookings.slice()){
   const start=absolute(b.day,b.start)
   if(time>start+grace(b)){unbook(s,b,true);continue}
   if(time>=start&&!b.notified){
     b.notified=true
     a.notice=byUid.get(b.uid).name+' 到了，按 U 查看约定'
   }
 }
}
// Before a jump, avoid skipping an unrelated promise or a timed activity.
export function blocksJump(s,day,time,exclude){
 const arrive=absolute(day,time)
 return s.social.bookings.find(b=>b!==exclude&&absolute(b.day,b.start)+grace(b)<arrive)
}
export function pairNow(s,w){
 const r=positionAt(s,w)
 if(!r.pair)return null
 const partner=student(r.otherId,r.otherSlot)
 return positionAt(s,partner)?.pair?partner:null
}
export function resolvePlace(s,w){
 const r=positionAt(s,w)
 return {row:r,text:here(r)+' · '+r.title}
}
