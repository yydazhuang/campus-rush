// Invitations use the simulation clock, not wall time. No timer, DOM or
// random generator is needed to restore an unanswered message after reload.
import {sites} from './atlas.js'
import {hhmm} from './data.js'
import {byUid,onCampus,nowOf,absolute,scoreOf,romanceCheck,isFriend,tell} from './social-model.js'
import {positionAt,nextSlot,bookedFor} from './social-time.js'
import {scheduleFor} from './schedules.js'
import {partnerOf} from './social-dynamics.js'

const titles={chat:'想聊两句',class:'一起上课',meal:'一起吃饭',club:'社团邀约',date:'想和你约会',confess:'想告诉你一件事'}
const clubIdeas={
  摄影社:'轮流当摄影师，给彼此拍一张校园照',篮球社:'打半场，还差人一起分队',
  志愿者协会:'试走新生路线，看看哪里容易迷路',创客社:'拼展台模型，最后几根线还得一起检查',
  戏剧社:'试演新剧，看看谁能忍住不笑',天文社:'调望远镜，先在星图上找找方向'
}
const topics={
  喜欢把心事画在纸上:'我在画校园速写，你要挑个地方让我画吗？',
  总在打听新菜单:'你心里的食堂第一名是哪道菜？我拿自己的榜单跟你换。',
  做事喜欢留余量:'新课表空出了一节课。换作你，会怎么过这段时间？',
  '慢热，熟了很健谈':'我总在大群里打完字又删掉。咱俩单独聊两句？',
  擅长给朋友打气:'今天过得怎么样？有好消息或者想吐槽的，我都想听。',
  爱为小事拍照:'我拍到一块心形的树影。要看看吗？',
  爱把旧东西修好:'我刚把一支断掉的笔修好了。你有没有舍不得扔的小东西？',
  在意被认真对待:'课上有个问题没来得及问。你愿意听听我的想法吗？'
}
const noise=(uid,n)=>((uid*7919+n*1033+uid*n*43)%997)/997
const collides=(a,b)=>a.day===b.day&&a.start<b.end+10&&a.end+10>b.start
const invited=(s,u)=>s.social.bookings.some(b=>b.day===s.day&&bookedFor(b,u))
const blocked=(s,b)=>s.social.bookings.length>=6||s.social.bookings.some(v=>
  v.day===b.day&&(bookedFor(v,b.uid)||collides(v,b)))
const canConfess=(s,u)=>s.social.couple==null&&isFriend(s,u)&&scoreOf(s,u)>=60&&
  !romanceCheck(s,u)&&partnerOf(s,u)==null

function inbox(s){
  const a=s.social
  if(!a.incoming?.queue)a.incoming={serial:0,queue:[],recent:{},next:nowOf(s)+8,day:s.day,count:0}
  const d=a.incoming
  if(d.day!==s.day){
    d.day=s.day;d.count=0;d.next=nowOf(s)+8;d.lastKind=null
    for(const [uid,r] of Object.entries(d.recent))if(Math.max(r.until,r.privateUntil||0)<=nowOf(s))delete d.recent[uid]
  }
  return d
}

function valid(s,v){
  if(!byUid.has(v.uid)||v.day!==s.day||nowOf(s)>=v.expires)return false
  if(v.kind==='confess')return canConfess(s,v.uid)
  if(v.kind==='chat')return s.social.friends[v.uid]?.chat!==s.day
  if(v.kind==='date'&&s.social.couple!==v.uid)return false
  return !!v.slot&&!blocked(s,v.slot)
}

// No future reservation exists until the player actually answers. A new
// timetable entry or relationship may invalidate an old invitation.
export function incomingList(s){
  const d=inbox(s)
  for(let i=d.queue.length-1;i>=0;i--)if(!valid(s,d.queue[i]))d.queue.splice(i,1)
  return d.queue.slice()
}

function companions(s,w,b,near){
  const candidates=[...new Set([...(s.social.party||[]),s.social.follow,...near,...s.contacts])]
  const close=new Set(w.ties.map(p=>p.uid))
  const rank=u=>(byUid.get(u)?.club===w.club?24:0)+(close.has(u)?17:0)+(near.has(u)?12:0)+scoreOf(s,u)/10
  const extras=candidates.filter(u=>u!==w.uid&&byUid.has(u)&&isFriend(s,u)).sort((a,b)=>rank(b)-rank(a))
  const group=[]
  for(const u of extras){
    const friend=byUid.get(u)
    if(invited(s,u)||s.social.incoming.recent[u]?.quietUntil>nowOf(s))continue
    if(friend.id!==w.id&&b.start-s.minutes<30)continue
    const occupied=scheduleFor(friend.id,friend.slot,b.day).some(q=>q.start<b.end&&q.end>b.start&&
      (q.kind==='bus'||q.kind==='class'||q.kind==='rest'||q.pair||q.meeting))
    if(!occupied)group.push(u)
    if(group.length===2)break
  }
  return group
}

function words(w,h,v,known,first){
  const {kind,party,slot,nearby}=v
  const school=sites[w.id],time=slot?hhmm(slot.start):''
  const recall=h?.last?'上次'+h.last+'之后，':h?.chance?'还记得「'+h.chance.title+'」吗？':''
  const group=party.map(u=>byUid.get(u).name).join('、')
  if(kind==='chat'){
    const intro=known?recall:nearby?'嗨，我叫'+w.name+'。':'嗨，我是'+w.school+'的'+w.name+'。'
    if(first&&!known)return intro+(school?school.name:'银杏大道')+'今天好热闹。刚来校园吗？有件小事想跟你聊聊。'
    return intro+(topics[w.style[0]]||'你今天有什么新鲜事？')
  }
  if(kind==='class')return time+' 有一节「'+slot.subject+'」。'+(h?.done?.class?'还坐上次那样的同桌吗？':w.style[0]==='在意被认真对待'?'这次我想坐前排，要一起吗？':'我想找个搭档对笔记，一起去吗？')
  if(kind==='meal'){
    const dish=school?.errand?.dish||'番茄鸡蛋饭'
    return (h?.done?.meal?'上次没来得及互换小菜，今天补上？':w.passion==='meal'?'我刚看了菜单，今天有'+dish+'！':'我想试试'+dish+'。')+time+' 去食堂拼桌吗？'
  }
  if(kind==='club')return time+' '+w.club+'要'+clubIdeas[w.club]+'。'+(group?'我也叫了'+group+'，你一起来吗？':'你来当我的搭档吗？')
  if(kind==='date')return (h?.dates?'今天想再留一张我们俩的照片。':'我想跟你有段只属于我们俩的时间。')+time+' 去长椅那边约会吧？'
  return recall+'我总想找个理由再见你。其实我喜欢你，你愿意和我在一起吗？不着急，你可以慢慢想。'
}

function pool(s,site,near,d){
  const a=s.social,seed=d.serial+s.day*13,locals=onCampus[site]||[]
  const contacts=s.contacts.length<=48?s.contacts:Array.from({length:48},(_,i)=>s.contacts[(i+seed*17)%s.contacts.length])
  const ids=new Set([a.couple,a.follow,...(a.party||[]),...near,...contacts,...locals.map(w=>w.uid)])
  const list=[]
  for(const u of ids){
    const w=byUid.get(u)
    if(!w||d.recent[u]?.until>nowOf(s)||d.queue.some(v=>v.uid===u||v.party.includes(u)))continue
    const r=positionAt(s,w),h=a.friends[u],friend=isFriend(s,u),love=u===a.couple
    if(r.pair||r.kind==='rest'||r.kind==='bus'||r.appointment||r.phase==='leave'&&r.indoor)continue
    const nearby=near.has(u)&&r.at===site
    if(!nearby&&!friend&&!love&&r.at!==site)continue
    const circle=friend||h?.met||love
    const rank=(nearby?44:0)+(friend?22:0)+(r.at===site?9:0)+(r.welcome?8:0)+
      (s.club===w.club||a.clubs?.includes(w.club)?8:0)+Math.min(12,(h?.visits||0)*3)+
      scoreOf(s,u)*.23+noise(u,seed)*16-(r.kind==='class'&&r.indoor?13:0)
    list.push({w,h,r,circle,nearby,friend,love,rank})
  }
  return list.sort((a,b)=>b.rank-a.rank)
}

function proposal(s,site,near,d){
  const t=s.minutes,now=nowOf(s),first=d.serial===0&&s.day===1&&t>=480&&t<535
  const list=pool(s,site,near,d)
  const meal=t>=655&&t<753||t>=1035&&t<1135
  const lesson=t>=450&&t<655||t>=753&&t<867
  const club=t>=867&&t<1035
  const options=[]
  for(const v of list){
    const {w,h,r,friend,love}=v,u=w.uid,old=d.recent[u]
    const previous=old?.day===s.day?old.kinds||[old.kind]:[]
    const offer=(kind,weight)=>{
      if(previous.includes(kind)||previous.length>=2&&kind!=='confess'&&kind!=='date')return
      if(d.queue.some(q=>q.kind===kind))return
      const rank=v.rank+weight+(w.passion===kind?16:0)+(h?.done?.[kind]?3:0)-(kind===d.lastKind?86:0)
      options.push({...v,kind,rank})
    }
    if(h?.chat!==s.day&&(!r.indoor||r.kind!=='class'||v.nearby))offer('chat',first?500:0)
    if(t>=900&&!s.social.trip&&!r.moving){
      if(love)offer('date',155)
      else if(friend&&!(old?.privateUntil>now)&&canConfess(s,u))offer('confess',180)
    }
    if(invited(s,u)||s.social.trip&&bookedFor(s.social.trip,u))continue
    if(meal)offer('meal',68)
    if(lesson)offer('class',57)
    if(club)offer('club',69)
  }
  options.sort((a,b)=>b.rank-a.rank)
  for(const v of options){
    const {w,kind,nearby,h,circle}=v
    let slot=null,party=[]
    if(kind!=='chat'&&kind!=='confess'){
      if(s.social.bookings.length>=6)continue
      slot=nextSlot(s,w,kind,7)
      if(!slot||slot.day!==s.day||slot.start-t>100||blocked(s,slot))continue
      if(d.queue.some(q=>q.slot&&collides(slot,q.slot)))continue
      if(kind==='club')party=companions(s,w,slot,near)
    }
    const expires=Math.min(now+(kind==='confess'?135:kind==='chat'?42:80),slot?absolute(slot.day,slot.start)+12:Infinity,s.day*1440)
    const rec={id:++d.serial,uid:w.uid,kind,title:titles[kind],day:s.day,min:Math.floor(t),expires,nearby,siteId:site,slot,party}
    rec.text=words(w,h,rec,circle,first)
    return rec
  }
  return null
}

export function incomingTick(s,siteId,nearbyUIDs=[]){
  const d=inbox(s),now=nowOf(s)
  if(now<d.next||s.minutes<450||s.minutes>=1310||s.job||d.count>=8)return null
  if(incomingList(s).length>=2){d.next=now+6;return null}
  const rec=proposal(s,siteId??53,new Set(nearbyUIDs),d)
  if(!rec){d.next=now+5;return null}
  d.queue.unshift(rec)
  d.count++;d.lastKind=rec.kind
  const prev=d.recent[rec.uid]
  d.recent[rec.uid]={kinds:[...(prev?.day===s.day?prev.kinds||[prev.kind]:[]),rec.kind],day:s.day,until:now+(rec.kind==='chat'?112:165),
    privateUntil:rec.kind==='confess'?now+1440*3:prev?.privateUntil||0}
  // Leave space around lunch, club practice and supper. Time jumps generate
  // one message in the new window, never a burst of missed prompts.
  const rhythm=[580,667,801,905,997,1070,1188,1280].find(n=>n-s.minutes>=48)
  d.next=now+(rhythm?Math.min(135,rhythm-s.minutes):86)
  tell(s,rec.uid,rec.text)
  s.social.messages[0].incomingId=rec.id
  s.social.unread=1
  return rec
}

export function replyIncoming(s,id,accept){
  if(typeof accept!=='boolean')return null
  const v=incomingList(s).find(q=>q.id===Number(id))
  if(!v)return null
  const d=inbox(s),now=nowOf(s)
  d.queue.splice(d.queue.indexOf(v),1)
  if(!accept){
    const recent=d.recent[v.uid]
    recent.quietUntil=recent.until=Math.max(now+480,absolute(s.day+1,450))
    if(v.kind==='confess')recent.privateUntil=now+1440*7
    tell(s,v.uid,v.kind==='confess'?'谢谢你告诉我。我们还是朋友，我会尊重你的选择。':'收到，你先忙。今天就不打扰啦。')
  }else v.party=v.party.filter(u=>byUid.has(u)&&isFriend(s,u)&&!invited(s,u))
  return v
}
