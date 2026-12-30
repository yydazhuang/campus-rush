// Parties are saved as student IDs. The first remains the activity's host.
// Real schoolwork, sleep, transit, and scheduled visits take priority when
// inviting someone. A manual time jump is always a separate player choice.
import {byUid,onCampus,isFriend,publicPerson,companyIds,alongside,socialTypes,tell} from './social-model.js'
import {positionAt,agenda,here,bookedFor,callOut,leaveMember,locateActivity,blocksJump} from './social-time.js'
import {socialAvatar} from './social-art.js'
import {hhmm} from './data.js'
const student=uid=>byUid.get(uid)
const locked=v=>v.pair||v.appointment||['bus','class','rest'].includes(v.kind)||v.phase&&v.indoor
const labels={class:'上课',rest:'休息',bus:'乘车'}
const clubPlace=w=>({'篮球社':'sports','摄影社':'entry','创客社':'lab'})[w.club]||'hall'
export function groupWindow(s,uid){
 const w=student(uid),now=positionAt(s,w)
 if(alongside(s,uid))return {at:s.minutes,label:'同行中'}
 const slot=s.social.bookings.find(b=>b.day===s.day&&bookedFor(b,uid)&&b.start<=s.minutes+10&&b.end>s.minutes)
 if(!slot&&!locked(now))return {at:s.minutes,label:now.moving?'路上会合':'可加入'}
 const next=agenda(s,w).find(v=>v.start>=Math.max(s.minutes,slot?.end||0)&&v.end-v.start>=10&&!locked(v)&&v.kind!=='walk')
 const label=slot||now.appointment?'有约':now.pair?'联楼活动':labels[now.kind]||'赶路'
 return {at:next?.start,label:label+' · '+(next?hhmm(next.start)+' 有空':'明天再约')}
}
export function groupIds(s,kind){
 const d=s.social
 return d.follow==null?[]:kind==='date'?[d.follow]:companyIds(s)
}
export function groupGoal(s,id,kind){
 const d=s.social,w=student(d.follow),duration=socialTypes[kind]?.length
 if(!w||!duration)return null
 const place=kind==='club'?clubPlace(w):socialTypes[kind].at
 const b={uid:w.uid,party:[...d.party],kind,day:s.day,at:id,place,title:kind==='club'?w.club+'活动':socialTypes[kind].name,start:Math.floor(s.minutes),end:Math.min(1439,Math.floor(s.minutes)+duration),subject:w.major+'公开课'}
 return locateActivity(b,w)
}
export function createRoster(s,ui,api,tools){
 const {act,strip,mug,head,note,render,close,busy,moveTime}=tools
 const d=s.social
 const person=uid=>publicPerson(s,uid)
 function headshots(ids){
   return '<div class="teamHeads">'+ids.map(id=>socialAvatar(person(id))).join('')+'</div>'
 }
 function members(edit=false){
   const ids=companyIds(s)
   if(!ids.length)return ''
   return '<div class="crewRoster">'+ids.map((id,i)=>{
     const v=person(id)
     return '<div class="crewMember"><button data-do="socPerson:'+id+'">'+socialAvatar(v)+'<span><b>'+v.name+'</b><small>'+(i?v.relation:'带队')+' · '+v.club+' · ♥ '+v.score+'</small></span></button>'+
        (edit?(i&& !d.trip?act('socLead:'+id,'带队'):'')+act('socDrop:'+id,'离队'):'')+'</div>'
   }).join('')+'</div>'
 }
 function candidates(){
   const us=companyIds(s),near=api.room()?.students||api.campus()?.crowd||api.crowd||[]
   const pool=near.filter(v=>v.active&&v.root?.visible&&!v.data?.pair&&v.pose!=='sleep').map(v=>v.uid)
   const close=onCampus[api.plan().id].map(w=>w.uid)
   const ids=[...new Set([d.couple,...s.contacts.slice().reverse(),...pool,...close])]
   return ids.filter(uid=>student(uid)&&!us.includes(uid)).map(uid=>({uid,...groupWindow(s,uid)}))
 }
 function manage(msg=''){
   const ids=companyIds(s),full=ids.length>=3
   const rows=candidates(),available=rows.filter(q=>isFriend(s,q.uid)),others=rows.filter(q=>!isFriend(s,q.uid)&&q.at!=null).sort((a,b)=>a.at-b.at)
   const display=q=>{
     const w=person(q.uid)
     return '<button class="teamInvite" data-do="socJoin:'+q.uid+'">'+socialAvatar(w)+'<span><b>'+w.name+'　<small>'+w.relation+'</small></b><small>'+w.school+' · '+w.club+'</small></span><em>'+q.label+'</em></button>'
   }
   const slots=[0,1,2].map(i=>ids[i]!=null?'<div>'+socialAvatar(person(ids[i]))+'<b>'+student(ids[i]).name+'</b></div>':'<div class="empty"><i>＋</i><small>空位</small></div>').join('')
   render('socRoster','组队同行','含你在内 '+(ids.length+1)+' / 4 人',
     '<section class="teamSlots"><div>'+socialAvatar(person(-1))+'<b>我</b></div>'+slots+'</section>'+
     (msg?note(msg):'')+
     (ids.length?strip(act('socTeam','同行菜单','teal'),act('close','一起出发','hot')):'')+
     (ids.length>1?strip(act('socGather:meal','一起聚餐','hot'),act('socGather:club','社团活动','teal')):'')+
     (ids.length?members(true):note('邀请好友或本楼有空的同学。最多叫上三个人，大家会跟你一起进楼、上课、吃饭。'))+
     (full?note('队伍已满。可让一位同学先回去，再邀请新人。'):
       (available.length?head('我的好友')+'<div class="teamCandidates">'+available.map(display).join('')+'</div>':'')+
       (others.length?head('本楼同学 · 按空闲时间')+'<div class="teamCandidates">'+others.slice(0,8).map(display).join('')+'</div>':'')+
       (!others.length&&!available.length?note('同学们都在忙。试试下课后再约。'):'')+act('socList','从同学录里找人'))+
     (ids.length?act('socStop','结束全队同行'):''))
 }
 function join(uid,waiting=false){
   const w=student(uid)
   if(!w||busy())return
   if(alongside(s,uid))return manage()
   if(companyIds(s).length>=3)return manage('队伍满了，先留个空位吧。')
   if(!isFriend(s,uid)&&w.id!==api.plan().id)return manage('跨楼邀请需要先成为好友。')
   const win=groupWindow(s,uid)
   if(win.at!==s.minutes){
     if(win.at&&waiting){
       if(moveTime(s.day,Math.ceil(win.at)))join(uid,false)
       return
     }
     render('socJoinLater',w.name+'的回复',w.school,mug(w,win.at?'我还在忙，'+hhmm(win.at)+' 之后来找你。':'今天排不开了，明天再约吧。')+
       (win.at?act('socWaitJoin:'+uid,'等到 '+hhmm(win.at)+' 再邀请','hot'):'')+act('socRoster','先约其他人'))
     return
   }
   if(d.follow==null)callOut(s,w,api.plan().id,'entry',true)
   else d.party.push(uid)
   if(d.call?.uid===uid)d.call=null
   if(d.trip&&d.trip.kind!=='date')d.trip.party=[...d.party]
   if(s.ride)api.ride(false)
   d.focus=null
   tell(s,uid,isFriend(s,uid)?'我来啦，给我留个位置！':'好呀，边走边认识一下吧。')
   api.updatePeople();api.persist()
   manage(w.name+' 加入同行。'+(d.party.length===2?'四人到齐了！':''))
 }
 function drop(uid){
   if(!leaveMember(s,uid))return
   tell(s,uid,'先回去忙了，咱们下次再约。')
   api.updatePeople();api.persist()
   manage(student(uid).name+' 回到原来的日程。')
 }
 function lead(uid){
   if(d.trip||!d.party.includes(uid))return
   d.party=d.party.map(u=>u===uid?d.follow:u)
   d.follow=d.meet.uid=uid
   api.persist();manage(student(uid).name+' 带队，社团活动可以体验'+student(uid).club+'。')
 }
 function gather(kind,confirmed=false){
   if(!['meal','club','study','class','coffee','walk'].includes(kind)||d.follow==null||busy())return
   const w=student(d.follow),b=groupGoal(s,api.plan().id,kind),info=socialTypes[kind]
   if(s.minutes+info.length>=1440)return manage('今晚来不及了，明天早点约。')
   const blocker=blocksJump(s,s.day,b.end)
   if(blocker)return manage('时间和'+student(blocker.uid).name+'的约定冲突，先去处理约定吧。')
   if(!confirmed){
     const title=kind==='meal'?'同桌聚餐':kind==='club'?w.club+'活动':info.name
     render('socGather',title,here(b),headshots(companyIds(s))+
       note(companyIds(s).map(id=>student(id).name).join('、')+' 和我　·　'+info.length+' 分钟')+
       mug(w,kind==='meal'?'这次我负责占座。大家想AA，还是轮流请客？':kind==='club'?'队里人齐了，我带大家去'+w.club+'试试。':'那就一起去吧，路上聊。')+
       (d.trip?note('出发会改掉正在计划的「'+socialTypes[d.trip.kind].name+'」。'):'')+
       act('socGatherNow:'+kind,'确认地点，一起出发','hot')+act('socRoster','调整成员'))
     return
   }
   d.trip=b;d.focus=null;s.sideGuide=null
   if(s.ride)api.ride(false)
   close();api.persist()
   ui.toast('已标记 '+here(b)+'，按 Q 带路','users')
 }
 function action(k,a){
   switch(k){
    case 'socRoster':manage();break
    case 'socJoin':join(+a);break
    case 'socWaitJoin':join(+a,true);break
    case 'socLead':lead(+a);break
    case 'socDrop':drop(+a);break
    case 'socGather':gather(a);break
    case 'socGatherNow':gather(a,true);break
    default:return false
   }
   return true
 }
 return {action,manage,headshots,members}
}
