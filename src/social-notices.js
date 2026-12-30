import {byUid,alongside,publicPerson,nowOf,historyOf,adjust,tell,socialTypes} from './social-model.js'
import {incomingTick,incomingList,replyIncoming} from './social-incoming.js'
import {when,here,book,blocksJump} from './social-time.js'
import {socialAvatar} from './social-art.js'
import {tone} from './save.js'
import {hail} from './social-approach.js'

const student=uid=>byUid.get(uid)
const $=id=>document.getElementById(id)
const labels={chat:'聊两句',class:'同桌邀请',meal:'拼桌邀请',club:'社团邀请',date:'约会邀请',confess:'心意信'}
const accept={chat:'好呀，聊聊',class:'好，一起上课',meal:'好，一起吃',club:'一起参加',date:'好，去约会',confess:'我也喜欢你'}
const decline={chat:'我现在有点忙',confess:'我想继续做朋友',date:'今天先不了'}
const rose=v=>['date','confess'].includes(v.kind)
export function createNotices(s,ui,api,tools){
 const data=s.social
 const {mug,note,row,act,head,strip,render,panel,scene,close,busy,menu,attend,answer,profile,safe,inLap}=tools
 let shown='',near=null,lastMinute=-1,lastSite=-1
 const uidList=()=>incomingList(s)
 const lookup=id=>uidList().find(q=>q.id===Number(id))
 const until=v=>Math.max(1,Math.ceil(v.expires-nowOf(s)))
 const names=v=>v.party.map(id=>student(id).name).join('、')
 const avatar=v=>socialAvatar(publicPerson(s,v.uid))
 const detail=v=>v.slot?when(s,v.slot.day,v.slot.start)+' · '+here(v.slot):when(s,v.day,v.min)
 function summary(){
   const q=uidList()[0]
   return q?row('socLetter:'+q.id,student(q.uid).name+' · '+labels[q.kind],q.text,'待回复'):''
 }
 function inbox(){
   data.unread=0
   const entries=uidList(),pending=new Set(entries.map(q=>q.id))
   const items=entries.map(q=>'<button class="requestCard '+(rose(q)?'heart':'')+'" data-do="socLetter:'+q.id+'">'+avatar(q)+'<span><b>'+student(q.uid).name+' · '+labels[q.kind]+'</b><small>'+detail(q)+'</small><p>'+safe(q.text)+'</p><em>回复　›　'+until(q)+' 分钟内</em></span></button>').join('')
   const logs=data.messages.filter(v=>!pending.has(v.incomingId)).slice(0,24).filter(v=>student(v.uid)).map(a=>row('socPerson:'+a.uid,student(a.uid).name+'　·　'+when(s,a.day,a.min),safe(a.text))).join('')
   panel('socInbox','同学来信',(items?head('等你回复 · '+entries.length)+items:note('暂时没有待回复的消息。上课前、饭点和社团活动前后，留意同学的来信。'))+
     (logs?head('聊天记录')+logs:'')+act('socRoster','叫上朋友一起走'),'socInbox')
   api.persist()
 }
 function letter(id){
   const v=lookup(id)
   if(!v)return inbox()
   const w=student(v.uid),r=publicPerson(s,v.uid)
   const together=v.party.length?'还有 '+names(v)+' 和我们一起。':''
   const info=v.slot?'<div class="letterPlan"><b>'+socialTypes[v.kind].name+'　·　'+when(s,v.slot.day,v.slot.start)+'</b><small>'+here(v.slot)+(together?'<br>'+together:'')+'</small></div>':''
   const body='<div class="letterTop">'+avatar(v)+'<div><b>'+w.name+'　'+r.relation+'</b><small>'+w.school+' · '+w.club+'</small></div></div>'+
      '<p class="letterText">'+safe(v.text)+'</p>'+info+
      act('socYes:'+v.id,accept[v.kind]+(v.slot?' · 加入日程':''),rose(v)?'rose':'teal')+
      (v.slot?act('socGoYes:'+id,'同意并快进赴约','hot'):'')+
      strip(act('socNo:'+id,decline[v.kind]||'这次先不了'),act('socLater:'+id,'稍后回复'))+
      note('还有 '+until(v)+' 个游戏分钟可回复。婉拒或不回复都不会扣好感。')
   const title=v.kind==='confess'?'一封心意信':v.title
   if(near?.id===v.id)scene(title,w.name+' · 身边的同学',body,{kind:'incoming'})
   else render('socLetter',title,when(s,v.day,v.min)+'　·　'+w.name,body,'letterPanel')
 }
 function reply(id,yes,go=false){
   const pending=lookup(id)
   if(!pending)return inbox()
   if(yes&&go&&busy())return
   if(yes&&go&&pending.slot&&blocksJump(s,pending.slot.day,pending.slot.start)){
     ui.toast('快进会错过另一项约定。可以先加入日程。','clock');return
   }
   const v=replyIncoming(s,id,yes)
   if(!v)return inbox()
   const w=student(v.uid)
   hail(s,null);near=null;shown='';$('incomingCard').hidden=true
   data.unread=uidList().length?1:0
   if(!yes){
     api.persist()
     render('socDeclined','已婉拒',w.name+' · 关系不变',
       mug(w,data.messages[0].text)+note('今天不会再收到这位同学的邀请。'+(v.kind==='confess'?'接下来七天 TA 也不会再表白。':''))+
       strip(act('socInbox','其他来信'),act('close','继续逛校园','hot')))
     return
   }
   if(v.kind==='chat'){
     api.persist()
     const t=w.style
     const markup=mug(w,v.text)+mug(w,t[1])+act('socAnswer:'+w.uid+':0',t[2],'teal')+act('socAnswer:'+w.uid+':1',t[3])+act('close','先去忙，回头聊')
     if(v.nearby)scene(w.name+' · 聊两句',w.school,markup,{kind:'incoming'})
     else render('socChat',w.name,w.school,markup)
     return
   }
   if(v.kind==='confess'){
     data.couple=w.uid;data.since=s.day
     adjust(s,w.uid,6)
     const line='真的呀？那今天就是我们的纪念日了。第一次约会，想去哪里？'
     tell(s,w.uid,line);tone(s,'good');api.persist()
     scene('我们在一起了',w.name+' 和我　·　第 '+s.day+' 天',mug(w,line)+strip(act('socLove:'+w.uid,'我们的纪念日'),act('socPick:'+w.uid+':date:0','安排约会','rose'))+act('close','回到校园'),{kind:'incoming'})
     return
   }
   if(!book(s,{...v.slot,party:v.party})){
     tell(s,w.uid,'时间和其他安排碰上了，换个时间好吗？')
     api.persist();profile(w.uid,note('时间冲突，请重新选择约定时间。'));return
   }
   const b=data.bookings.find(b=>b.day===v.slot.day&&b.uid===w.uid)
   api.persist()
   if(go)return attend(b)
   render('socPromised','已加入日程',when(s,b.day,b.start),mug(w,'说好了，'+here(b)+'见！')+
     (v.party.length?note('还有 '+names(v)+' 会来。'):'')+
     act('socAttend:'+w.uid+':'+b.day,'现在赴约','teal')+strip(act('socCalendar','查看日程'),act('close','先去忙','hot')))
 }
 function nearby(site){
   const room=api.room(),source=room?.students||api.campus()?.crowd||api.crowd||[]
   if(room?.transit?.ride||room?.transit?.stair||s.ride)return []
   return source.filter(v=>v.uid!=null&&v.active&&v.root?.visible&&v.home===site&&v.pose!=='sleep'&&!v.data?.pair&&!v.data?.lift&&
    (!room||v.floor===room.ctx.floor&&v.mode!=='stairs'&&(room.layout.locate(v)||null)===(room.current||null)))
    .map(v=>({v,d:Math.hypot(v.x-api.player.x,v.z-api.player.z)})).filter(q=>q.d<(room?6.8:17)).sort((a,b)=>a.d-b.d)
 }
 function tick(){
   const now=Math.floor(nowOf(s)),site=api.plan().id
   if(lastMinute===now&&site===lastSite)return
   lastMinute=now;lastSite=site
   const around=nearby(site)
   const quiet=inLap()||s.job||s.ride||api.room()?.transit?.ride||api.room()?.transit?.stair
   const next=quiet?null:incomingTick(s,site,around.map(q=>q.v.uid))
   const box=$('incomingCard'),pending=uidList(),v=pending[0]
   if(next){
     data.shelved=null
     tone(s,'tap')
     api.persist()
   }
   const active=v&&!quiet&&data.shelved!==v.id
   const q=active&&v.nearby&&around.find(q=>q.v.uid===v.uid)
   near=q?v:null
   const justSent=active&&s.minutes-v.min<14
   hail(s,near&&justSent?near:null)
   const key=active?v.id+'/'+justSent+'/'+!!near+'/'+pending.length:''
   if(shown===key)return
   shown=key;box.hidden=!active
   if(!active)return
   const label=(near?'身边 · ':'')+student(v.uid).name
   box.className=(rose(v)?'love ':'')+(justSent?'expanded':'')
   box.innerHTML=avatar(v)+'<span><b>'+label+' · '+labels[v.kind]+'</b><small>'+(justSent?safe(v.text):'点此回复 · '+pending.length+' 条来信')+'</small></span><kbd>I</kbd>'
 }
 function action(k,a){
   switch(k){
    case 'socIncoming':{const v=uidList()[0];if(v)letter(v.id);else inbox();break}
    case 'socInbox':inbox();break
    case 'socLetter':letter(+a);break
    case 'socYes':reply(+a,true);break
    case 'socGoYes':reply(+a,true,true);break
    case 'socNo':reply(+a,false);break
    case 'socLater':data.shelved=+a;hail(s,null);near=null;$('incomingCard').hidden=true;close();break
    default:return false
   }
   lastMinute=-1
   return true
 }
 return {action,tick,summary,inbox,count:()=>uidList().length,near:uid=>near?.uid===uid?near:null}
}
