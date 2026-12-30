// Shared, deterministic social life. Only edited relationships and a short
// event log go into the save. The timetable and physical roster stay read-only.
import {byUid,onCampus,student,scoreOf,isFriend} from './social-model.js'
import {scheduleFor,studentHome,residentsOnFloor} from './schedules.js'
import {weeklyPair} from './social-links.js'
import {sites} from './atlas.js'

const DAY=1440,MAX_LINKS=5400,MAX_NEWS=432
const stages=['known','friend','crush','couple','conflict','ex']
const labels=['相识','好友','互有好感','恋人','闹别扭','已分手']
const KNOWN=0,FRIEND=1,CRUSH=2,COUPLE=3,CONFLICT=4,EX=5
const headlines={meet:'认识了新同学',friend:'成为好友',crush:'互有好感',couple:'开始交往',
  conflict:'闹了别扭',repair:'谈开了',breakup:'和平分手',group:'一起活动',closer:'越来越熟'}
const reactions={
  meet:'交换了联系方式',friend:'成为了好友',crush:'发现彼此都有好感',couple:'商量后决定在一起',
  conflict:'暂时没再说话',repair:'愿意重新听听对方的想法',breakup:'决定结束这段恋情',
  group:'多了解了彼此一点',closer:'又约好了下次见面'
}
// Good moments, a concrete source of friction, and a possible repair. Store
// the original topic so a later apology refers to the actual disagreement.
const topics={
  class:['课后对答案，发现两个人用了不同解法','小组汇报的分工只改了口头版本，白做了半份讲稿','把汇报分工写到同一张清单，主动补完了漏下的部分'],
  meal:['拼桌时把自己喜欢的窗口推荐给了对方','说好排队后碰面，却各自端着饭等在不同楼层','重新约定了碰面的窗口，还给对方留了座位'],
  club:['合练时替对方补上了空缺','排练时间临时改了，忘了先问对方的课表','一起核对课表，重新排了两人都能参加的班次'],
  walk:['在步道上聊起各自最喜欢的校园角落','约好一起绕操场，却有人走到一半临时离开','解释了临时离开的原因，补上了没走完的那一圈'],
  study:['交换笔记，用一张草图讲清了难题','借走笔记后一直没还，差点耽误对方复习','把笔记送了回去，还补上了缺页的例题'],
  coffee:['边喝边聊，才知道两人都在为同一件事犯愁','把对方私下说的烦恼讲给了别人','收回了转发的消息，认真道歉并约好尊重彼此隐私'],
  dorm:['在寝室留言板上约好轮流收快递','夜里还在赶作业，台灯照到了对方的床','换了台灯方向，约好熄灯后去自习室赶作业'],
  shop:['想买的笔只剩两支，刚好一人一支','垫付了社团采购的钱，迟迟没收到收据','一起找店员补开收据，把账目逐项核对清楚'],
  cross:['把对方的建议写进了联楼活动方案','联楼海报漏掉了对方的名字','在新版海报里补上了署名，向两边的同学解释了原委'],
  welcome:['迎新时一起整理过报到表，后来一直互相照应','迎新分组时擅自替对方报了值班','主动换回了值班时间，约好以后先征求对方意见'],
  party:['在你组织的聚会上聊到了同一个爱好','聚会合照未经同意就发了出去','删掉了合照，重新问过对方想保留哪张'],
  encounter:['因为你的介绍，在路边聊出了共同话题','当着朋友开了一个对方并不喜欢的玩笑','解释了那句玩笑，认真听了对方的感受']
}
const nextSteps=[
 '再一起做件小事，有机会成为朋友。','共同兴趣能让两人走得更近。','两人都愿意的话，下次可能会表明心意。',
 '有空会主动联系，攒下的分歧需要一起处理。','你可以帮忙调解，也可以留时间让他们自己谈。','暂时保持距离，之后有机会恢复普通来往。'
]
const settings={class:'课堂',study:'自习室',meal:'食堂',club:'社团活动',walk:'校园步道',coffee:'咖啡厅',
 dorm:'寝室留言板',cross:'联楼活动',welcome:'迎新群',party:'好友聚会',encounter:'路上偶遇',shop:'便利店'}
const interests={meal:'寻觅食堂隐藏菜',class:'蹭公开课',study:'在靠窗的座位自习',walk:'沿着校园小路散步',
 club:'参加社团活动',coffee:'课间喝咖啡'}
const feelings=[
 '收拾完活动室，两个人都舍不得先走','互相道晚安成了每天最期待的事',
 '同一条回寝的路，最近总想一起再走一段','忙了一整天，看到对方发来的消息还是会笑',
 '每次讨论结束，都会特意等对方收好书包','嘴上说是顺路，其实每天都多绕了半圈校园'
]
const confessions=[
 '终于问出了那句“以后也一起走吗”，对方认真地点了头','把写了好几次的心意信递给对方，才发现对方也带了信',
 '说好一起选下学期的课，聊着聊着互相表明了心意','散步时说出了各自的心意，约好了第一次约会',
 '交换了珍藏的校园明信片，两张背面都写着“喜欢你”','谁都没想到，这次赴约两人都准备了花'
]
const minuteOf=s=>(s.day-1)*DAY+Math.floor(Math.min(1439,Math.max(0,s.minutes)))
const dayOf=time=>1+Math.floor(time/DAY)
const keyOf=(a,b)=>a<b?a+':'+b:b+':'+a
const bound=n=>Math.min(100,Math.max(0,n))
const runtime=new WeakMap()
function roll(a,b,t,n=100){
 let x=(Math.imul(a+17,733)+Math.imul(b+41,9187)+Math.imul(t+101,8269))|0
 x=Math.imul(x^(x>>>16),0x45d9f3b)
 return ((x^(x>>>16))>>>0)%n
}
const school=id=>sites[id]?.school||'主校区'
const lovers=r=>r.stage===COUPLE||r.stage===CONFLICT&&r.prior===COUPLE
function buildRuntime(d){
 const state={d,all:new Map(),byPerson:new Map(),couples:new Map(),district:Array.from({length:54},()=>new Set())}
 for(const [key,v] of Object.entries(d.edges)){
   const [a,b]=key.split(':').map(Number)
   if(!byUid.has(a)||!byUid.has(b)||a>=b){delete d.edges[key];continue}
   const [stage,score,met,strain,last,topic,cause,at,until,prior,lastGroup]=v
   const r={key,a,b,stage,score,met,strain,last,topic,cause,at,until,prior,lastGroup}
   if(lovers(r)&&(state.couples.has(a)||state.couples.has(b))){
     r.stage=FRIEND;r.prior=KNOWN
   }
   keep(state,r)
 }
 runtime.set(d,state)
 return state
}
function keep(st,r){
 if(!st.all.has(r.key)){
   st.all.set(r.key,r)
   for(const id of [r.a,r.b]){
     if(!st.byPerson.has(id))st.byPerson.set(id,new Set())
     st.byPerson.get(id).add(r)
   }
   st.district[byUid.get(r.a).id].add(r)
 }
 if(lovers(r)){st.couples.set(r.a,r.b);st.couples.set(r.b,r.a)}
 else if(st.couples.get(r.a)===r.b){st.couples.delete(r.a);st.couples.delete(r.b)}
 st.d.edges[r.key]=[r.stage,r.score,r.met,r.strain,r.last,r.topic,r.cause,r.at,r.until,r.prior,r.lastGroup]
}
function trim(st,time){
 if(st.all.size<=MAX_LINKS)return
 // A low-contact acquaintance can fade out. Couples, unresolved arguments
 // and recently introduced groups take priority over weak, dormant ties.
 const weight=r=>r.last+DAY*((r.stage===CONFLICT?18:r.stage===CRUSH?13:r.stage===FRIEND?7:0)+(r.lastGroup>dayOf(time)-7?10:0))
 const old=[...st.all.values()].filter(r=>!lovers(r)).sort((a,b)=>weight(a)-weight(b)||a.a-b.a||a.b-b.b)
 for(const r of old){
   if(st.all.size<=MAX_LINKS-320)break
   st.all.delete(r.key)
   for(const uid of [r.a,r.b])st.byPerson.get(uid).delete(r)
   st.district[byUid.get(r.a).id].delete(r)
   delete st.d.edges[r.key]
 }
}
function stateOf(s){
 let d=s.social.dynamics
 if(d?.v!==1||!d.edges||!Array.isArray(d.events))d=s.social.dynamics={v:1,cursor:-1,edges:{},events:[],serial:0}
 return runtime.get(d)||buildRuntime(d)
}
const roomies=new Map()
function roommates(p){
 if(!roomies.has(p.uid)){
   const home=studentHome(p.id,p.slot)
   const list=residentsOnFloor(p.id,home.doorIndex,home.floor)
   roomies.set(p.uid,list.filter(h=>h.zone===home.zone&&h.uid!==p.uid).map(h=>h.uid))
 }
 return roomies.get(p.uid)
}
function background(s,p,q){
 const tie=p.ties.find(t=>t.uid===q.uid)?.tie
 if(tie==='联楼搭档'){
   const link=s.social.links?.[weeklyPair(p.id,p.slot)?.episode]
   if(link)return link.repaired||link.choice==='C'?['默契拍档',51]:['联楼分歧',17]
 }
 if(p.id===q.id&&roommates(p).includes(q.uid))return ['室友',36]
 if(tie)return [tie,tie==='故事伙伴'?41:tie==='同班同学'?23:31]
 return ['',0]
}
function newPair(s,x,y){
 const a=Math.min(x,y),b=Math.max(x,y),p=byUid.get(a),q=byUid.get(b)
 const [base,score]=background(s,p,q)
 return {key:keyOf(a,b),a,b,stage:score>=35?FRIEND:KNOWN,score,met:0,strain:base==='联楼分歧'?12:0,last:-1,
   topic:'welcome',cause:0,at:p.id,until:0,prior:KNOWN,lastGroup:0}
}
function linkOf(s,st,a,b){
 return st.all.get(keyOf(a,b))||newPair(s,a,b)
}
function reason(r){
 const [good,trouble,fix]=topics[r.topic]||topics.party
 if(r.cause===5||r.cause===6){
   const p=byUid.get(r.a),q=byUid.get(r.b)
   if(r.cause===5&&p.club===q.club)return '在'+p.club+'一起忙过几场活动，现在每次碰面都会有点紧张'
   if(r.cause===5&&p.passion===q.passion)return '都喜欢'+interests[p.passion]+'，慢慢从兴趣相投变成了互相惦记'
   const options=r.cause===5?feelings:confessions
   return options[roll(r.a,r.b,r.cause,options.length)]
 }
 return [good,trouble,fix,'你给两人各留了一次说完的机会。'+fix,'谈过几次后，仍然没有找到两人都接受的相处方式',
   null,null,
   '分开一段时间后，终于可以像普通同学那样自然地打招呼',
   '这段时间各自有了新的打算，双方同意退回朋友关系','在你的聚会里重新聊起了上次没谈完的话题'][r.cause]||good
}
function snapshot(s,r,uid){
 const p=byUid.get(r.a),q=byUid.get(r.b)
 const [base]=background(s,p,q)
 const tie=base||(p.club===q.club?p.club+'社友':r.topic==='party'?'聚会认识':r.topic==='encounter'?'一起偶遇':settings[r.topic]+'认识')
 const partner=lovers(r)
 return {a:r.a,b:r.b,uid:r.a===uid?r.b:r.a,stage:stages[r.stage],label:partner&&r.stage===CONFLICT?'恋人闹别扭':labels[r.stage],
   score:r.score,tie,reason:r.last<0?'原本是'+tie:reason(r),next:nextSteps[r.stage],day:r.last<0?0:dayOf(r.last),min:r.last<0?0:r.last%DAY,
   canMediate:r.stage===CONFLICT,partner,meetings:r.met}
}
function expand(st,v){
 const [id,a,b,t,kind,stage,topic,cause,at,location]=v
 const r=st.all.get(keyOf(a,b)),why=reason({a,b,topic,cause})
 const p=byUid.get(a),q=byUid.get(b)
 const names=p.name+'和'+q.name
 const intro=cause===3?'你陪'+names+'谈了谈。两人':names+(location==='私信'&&cause===0?'又聊起上次的事。那天两人':'')
 const detail=cause===3?topics[topic][2]:why
 return {key:'dyn'+id,a,b,day:dayOf(t),min:t%DAY,at,kind,stage:stages[stage],title:headlines[kind],reason:why,
   text:intro+detail+'。两人'+reactions[kind]+'。',location:school(at)+' · '+location,
   canMediate:kind==='conflict'&&r?.stage===CONFLICT&&r.last===t}
}
function publish(st,r,time,kind,cause,at,where){
 r.cause=cause;r.last=time;r.at=at
 keep(st,r)
 const d=st.d
 const news=[++d.serial,r.a,r.b,time,kind,r.stage,r.topic,r.cause,at,where||settings[r.topic]]
 d.events.push(news)
 if(d.events.length>MAX_NEWS){
   // Keep active disputes reachable in the mediation tab even if the next
   // day's routine messages have already filled the feed.
   const i=d.events.findIndex(v=>v[4]!=='conflict'||st.all.get(keyOf(v[1],v[2]))?.last!==v[3])
   d.events.splice(Math.max(0,i),1)
 }
 return news
}
function unavailable(s,uid,day,min){
 const d=s.social
 if(day===s.day&&(d.follow===uid||d.party?.includes(uid))&&(!d.meet||d.meet.start<=min&&d.meet.end>min))return true
 for(const o of [d.call,d.meet,...(d.bookings||[])]){
   if(o?.day===day&&o.start<=min&&min<o.end&&(o.uid===uid||o.party?.includes(uid)))return true
 }
 return false
}
function protectedByPlayer(s,uid){
 return s.social.couple===uid||isFriend(s,uid)&&scoreOf(s,uid)>=48
}
function canDate(s,st,r){
 return !protectedByPlayer(s,r.a)&&!protectedByPlayer(s,r.b)&&!st.couples.has(r.a)&&!st.couples.has(r.b)
}
function repair(st,r,time,manual=false){
 r.stage=r.prior===COUPLE?COUPLE:r.prior===CRUSH?CRUSH:FRIEND
 r.score=bound(Math.max(36,r.score+(manual?16:10)))
 r.prior=KNOWN;r.strain=0;r.until=time+DAY*(manual?2:1)
 return publish(st,r,time,'repair',manual?3:2,r.at,manual?'三人谈心':'私信')
}
function breakup(st,r,time,cause=4){
 r.stage=EX;r.score=Math.min(34,Math.max(14,r.score-28));r.until=time+DAY*4;r.prior=KNOWN;r.strain=0
 return publish(st,r,time,'breakup',cause,r.at,'私信')
}
function settleCrushes(st,uid,r){
 for(const other of st.byPerson.get(uid)||[]){
   if(other===r)continue
   if(other.stage===CRUSH){other.stage=FRIEND;other.score=Math.min(64,other.score);keep(st,other)}
   if(other.stage===CONFLICT&&other.prior===CRUSH){other.prior=FRIEND;keep(st,other)}
 }
}
function beginCouple(st,r,time,at,where){
 r.stage=COUPLE;r.strain=0;r.until=time+DAY*2;r.score=Math.max(r.score,76)
 settleCrushes(st,r.a,r);settleCrushes(st,r.b,r)
 return publish(st,r,time,'couple',6,at,where)
}

// A stable affinity and two actual preferences influence each meeting. The
// pressure of a short break builds friction; a shared interest relieves it.
function traits(p,q,topic){
 const sameClub=p.club===q.club,sameTaste=p.passion===q.passion
 const preference=Number(p.passion===topic)+Number(q.passion===topic)
 const fit=roll(p.uid,q.uid,47,22)+6*sameClub+5*sameTaste+3*(p.style===q.style)
 const patient=[p,q].some(w=>w.style[0]==='擅长给朋友打气')
 const careful=[p,q].some(w=>w.style[0]==='做事喜欢留余量')
 const slow=[p,q].some(w=>w.style[0]==='慢热，熟了很健谈')
 return {fit,preference,patient,careful,slow}
}
function meet(s,st,r,time,topic,at,where,hurried=false,group=false){
 const p=byUid.get(r.a),q=byUid.get(r.b),{fit,preference,patient,careful,slow}=traits(p,q,topic)
 const chance=roll(r.a,r.b,time),day=dayOf(time)
 const first=r.score===0&&r.met===0
 if(time<r.until&&(r.stage===EX||r.stage===CONFLICT&&!group))return null
 if(group)r.lastGroup=day
 r.met++
 if(r.stage===CONFLICT){
   if(group)return repair(st,r,time,true)
   if(r.prior===COUPLE&&r.strain>=14&&chance<Math.max(14,61-fit-8*patient))return breakup(st,r,time)
   return repair(st,r,time)
 }
 if(r.stage===EX){
   r.stage=KNOWN;r.score=22;r.until=time+DAY*4
   return publish(st,r,time,'closer',7,at,where)
 }
 const before=r.topic
 r.topic=topic
 if(first){
   r.score=13+3*preference+Math.floor(fit/5)+(group?5:0)
   return publish(st,r,time,'meet',0,at,where)
 }
 const rush=hurried?(careful?7:4):0
 const mismatch=chance<26+Math.max(0,13-fit)+rush
 const tension=mismatch?9+rush+Math.max(0,3-preference):1+rush-preference*2-3*patient
 r.strain=group?Math.max(0,r.strain-8):Math.max(0,r.strain+tension)
 if(!group&&time>=r.until&&r.strain>=14&&r.score>=24){
   r.prior=r.stage;r.stage=CONFLICT;r.score=bound(r.score-12)
   r.until=time+Math.floor(DAY*.68)
   return publish(st,r,time,'conflict',1,at,where)
 }
 const boost=(group?12:7)+preference*3+Math.floor(fit/7)-(mismatch&&!group?4:0)
 r.score=bound(r.score+boost)
 if(r.stage===KNOWN&&r.score>=34){
   r.stage=FRIEND
   return publish(st,r,time,'friend',0,at,where)
 }
 if(r.stage===FRIEND&&r.score>=(slow?66:57)&&r.met>=(slow?4:3)&&time>=r.until&&fit>=12&&canDate(s,st,r)){
   r.stage=CRUSH;r.until=time+DAY
   return publish(st,r,time,'crush',5,at,where)
 }
 if(r.stage===CRUSH&&r.score>=72&&time>=r.until&&r.strain<12&&canDate(s,st,r)){
   return beginCouple(st,r,time,at,where)
 }
 return publish(st,r,time,group?'group':'closer',group&&before===topic?9:0,at,where)
}

// Time slots are staggered across districts. A week of compact encounter
// candidates is built lazily, never a full in-memory copy of every schedule.
const blocks=[
 [391,23,'seed'],[421,25,'seed'],[455,25,'seed'],
 [501,32,'local'],[605,40,'local'],[710,15,'local'],[839,35,'local'],
 [929,20,'message'],[994,48,'visit'],[997,46,'local'],[1105,22,'local'],
 [1182,35,'local'],[1279,23,'message'],[1380,35,'dorm']
]
const timeline=[]
for(let id=0;id<54;id++)blocks.forEach(([start,span,mode],i)=>{
 timeline.push({id,i,mode,min:start+(id*13+i*7)%span})
})
timeline.sort((a,b)=>a.min-b.min||a.i-b.i||a.id-b.id)
const calendar=new Map()
function topicAt(row){
 if(row.kind==='meal'||row.place==='food')return 'meal'
 if(row.kind==='club')return 'club'
 if(row.place==='cafe')return 'coffee'
 if(row.kind==='class'||row.place==='hall'||row.place==='dept'||row.place==='lab')return 'class'
 if(row.place==='library'||row.kind==='study')return 'study'
 return row.place==='shop'?'shop':'walk'
}
function timetable(id,day){
 const dow=(day-1)%7+1,key=id*7+dow-1
 if(calendar.has(key))return calendar.get(key)
 const rows=onCampus[id].map(w=>[w,scheduleFor(id,w.slot,dow)])
 const result=[]
 for(const step of timeline){
   if(step.id!==id||!['local','visit'].includes(step.mode))continue
   const rooms=new Map(),list=result[step.i]=[]
   const min=step.min
   for(const [person,agenda] of rows){
     const r=agenda.find(r=>min>=r.start&&min<r.end)
     if(!r||r.at!==id||r.moving||r.kind==='rest'||r.kind==='bus')continue
     const where=r.indoor?r.building+' '+r.floor+'F '+r.code:r.place==='sports'?'操场':'广场'
     if(step.mode==='visit'){
       if(!r.pair)continue
       const other=student(r.otherId,r.otherSlot)
       const visit=scheduleFor(other.id,other.slot,dow).find(a=>min>=a.start&&min<a.end)
       if(visit?.pair&&visit.at===id&&visit.otherId===id&&visit.otherSlot===person.slot&&visit.place===r.place)
         list.push([person.uid,other.uid,'cross',where,false])
       continue
     }
     if(r.pair)continue
     const area=r.indoor?[r.doorIndex,r.floor,r.zone].join('.'):r.place
     const close=rooms.get(area)||[]
     // Only immediate neighbours in the same room or outdoor activity area.
     for(const [v,prev] of close.slice(-2)){
       const topic=topicAt(r)
       list.push([person.uid,v.uid,topic,where,Math.min(prev.end,r.end)-min<12])
     }
     close.push([person,r]);rooms.set(area,close)
   }
 }
 calendar.set(key,result)
 return result
}
function candidates(id,day,step){
 if(step.mode==='dorm'){
   const result=[]
   for(const p of onCampus[id])for(const uid of roommates(p)){
     if(uid>p.uid)result.push([p.uid,uid,'dorm','寝室留言板',false])
   }
   return result
 }
 return timetable(id,day)[step.i]
}
function local(s,st,day,step,time){
 let best=null,priority=-Infinity
 for(const item of candidates(step.id,day,step)){
   const [a,b,topic]=item
   const r=st.all.get(keyOf(a,b))
   if(r&&time-r.last<DAY*.62)continue
   if(unavailable(s,a,day,step.min)||unavailable(s,b,day,step.min))continue
   const p=byUid.get(a),q=byUid.get(b)
   const gap=r?Math.min(10,Math.floor((time-r.last)/DAY)):0
   const familiarBonus=r?(r.stage===CONFLICT?30:5+gap*2):0
   const interest=4*(p.passion===topic)+4*(q.passion===topic)+6*(p.club===q.club)
   const novelty=80*(!st.byPerson.get(a)?.size)+80*(!st.byPerson.get(b)?.size)
   const weight=roll(a,b,time,64)+familiarBonus+interest+novelty
   if(weight>priority){priority=weight;best=item}
 }
 if(!best)return
 const [a,b,topic,where,hurry]=best
 meet(s,st,linkOf(s,st,a,b),time,topic,step.id,where,hurry)
}
function message(s,st,step,time){
 let best=null,priority=-Infinity
 for(const r of st.district[step.id]){
   const age=(time-r.last)/DAY
   if(age<.78||r.stage===EX&&time<r.until||r.stage===CONFLICT&&time<r.until)continue
   const importance=r.stage===CONFLICT?80:r.stage===CRUSH?43:r.stage===COUPLE?22:r.stage===EX?10:r.stage===FRIEND?18:0
   const weight=importance+Math.min(55,age*6)+roll(r.a,r.b,time,35)
   if(weight>priority){priority=weight;best=r}
 }
 if(!best)return
 // This is an asynchronous follow-up, so the place describes the channel
 // rather than implying two people on different campuses are side by side.
 meet(s,st,best,time,best.topic,best.at,'私信')
}
function seed(s,st,step,time){
 const roster=onCampus[step.id],offset=step.id===53?8:16
 const index=offset+2*((step.id*7+step.i*3)%((roster.length-offset)/2))
 const a=roster[index].uid,b=roster[index+1].uid
 if(st.all.has(keyOf(a,b)))return
 const r=newPair(s,a,b)
 r.met=3
 r.topic=['welcome','club','coffee','meal','walk','study'][roll(a,b,step.i,6)]
 if(step.i===1){
   // A few returning couples already disagreed over volunteer sign-ups.
   r.prior=step.id%7===1&&canDate(s,st,r)?COUPLE:FRIEND
   r.stage=CONFLICT;r.score=r.prior===COUPLE?62:32;r.strain=15;r.until=time+DAY
   publish(st,r,time,'conflict',1,step.id,'迎新群')
 }else if(step.i===2&&canDate(s,st,r)){
   if(step.id%3===0)beginCouple(st,r,time,step.id,'迎新群')
   else{r.stage=CRUSH;r.score=62;r.until=time+DAY;publish(st,r,time,'crush',5,step.id,'迎新群')}
 }else{
   r.stage=FRIEND;r.score=45
   publish(st,r,time,'friend',0,step.id,'迎新群')
 }
}
function advance(s,st){
 const t=minuteOf(s),d=st.d
 const player=s.social.couple
 if(st.couples.has(player))breakup(st,st.all.get(keyOf(player,st.couples.get(player))),t,8)
 if(st.player!==player){
   if(player!=null)settleCrushes(st,player,null)
   st.player=player
 }
 if(t<=d.cursor)return
 const first=dayOf(Math.max(0,d.cursor))
 for(let day=first;day<=s.day;day++){
   const start=(day-1)*DAY
   for(const step of timeline){
     const time=start+step.min
     if(time>t)break
     if(time<=d.cursor)continue
     if(step.mode==='seed'){if(day===1)seed(s,st,step,time)}
     else if(step.mode==='message')message(s,st,step,time)
     else local(s,st,day,step,time)
     trim(st,time)
   }
 }
 d.cursor=t
}
export function evolve(s){
 if(!s?.social)return 0
 const st=stateOf(s),before=st.d.serial
 advance(s,st)
 return st.d.serial-before
}
export function partnerOf(s,uid){
 if(!s?.social||!byUid.has(uid))return null
 evolve(s)
 return stateOf(s).couples.get(uid)??null
}
export function pairOf(s,a,b){
 if(!byUid.has(a)||!byUid.has(b)||a===b)return null
 evolve(s)
 const r=linkOf(s,stateOf(s),a,b)
 return r.score||r.met?snapshot(s,r,a):null
}
export function pairsFor(s,uid){
 const p=byUid.get(uid)
 if(!p)return []
 evolve(s)
 const st=stateOf(s),ids=new Set([...p.ties.map(v=>v.uid),...roommates(p)])
 for(const r of st.byPerson.get(uid)||[])ids.add(uid===r.a?r.b:r.a)
 const rank=r=>1000000*(r.partner?4:r.canMediate?3:r.stage==='crush'?2:r.day?1:0)+r.day*DAY+r.min+r.score*.01
 return [...ids].map(other=>snapshot(s,linkOf(s,st,uid,other),uid)).sort((a,b)=>rank(b)-rank(a)||a.uid-b.uid)
}
export function recentEvents(s){
 evolve(s)
 const st=stateOf(s)
 return st.d.events.slice().reverse().map(v=>expand(st,v))
}
export function bondGroup(s,uids,kind='party'){
 evolve(s)
 const st=stateOf(s),time=minuteOf(s),group=[...new Set(uids.filter(uid=>byUid.has(uid)))]
 const topic=Object.hasOwn(topics,kind)?kind:'party',result=[]
 for(const [i,a] of group.entries())for(const b of group.slice(i+1)){
   const r=linkOf(s,st,a,b)
   if(r.lastGroup===s.day)continue
   const v=meet(s,st,r,time,topic,s.campusId??53,kind==='encounter'?'路上偶遇':'好友聚会',false,true)
   if(v)result.push(expand(st,v))
 }
 trim(st,time)
 return result
}
export function mediate(s,a,b){
 evolve(s)
 const st=stateOf(s),r=st.all.get(keyOf(a,b))
 if(r?.stage!==CONFLICT)return null
 return expand(st,repair(st,r,minuteOf(s),true))
}
