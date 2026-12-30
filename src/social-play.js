import {matchTerm} from './language.js'
import {createCircle} from './social-circle.js'
import {createNotices} from './social-notices.js'
import {evolve,pairsFor,bondGroup,partnerOf,pairOf} from './social-dynamics.js'
import {alongside,companyIds} from './social-model.js'
import {groupIds} from './social-group.js'
import {createTeam} from './social-company.js'
import {sites} from './atlas.js'
import {academics} from './academics.js'
import {chapters} from './branch-model.js'
import {mountSideGame} from './side-games.js'
import {hhmm,weekday,places,courses} from './data.js'
import {tone} from './save.js'
import {icon} from './icons.js'
import {crossStories} from './social-stories.js'
import {compromises} from './social-compromises.js'
import {weeklyPair} from './social-links.js'
import {socialProfile,socialAvatar,socialPost,socialSchedule,activityPicture} from './social-art.js'
import {positionAt,agenda,when,here,venue,callOut,clearMeeting,nextSlot,book,unbook,pendingVisits,checkClock,blocksJump,pairNow} from './social-time.js'
import {people,onCampus,student,byUid,publicPerson,playerWho,historyOf,network,scoreOf,adjust,befriend,addPost,absolute,nowOf,tell,crossPair,clubs,socialTypes,isFriend,romanceCheck} from './social-model.js'
import {buildFeed,postCard,savePost,replyPost,recordBranch} from './social-feed.js'
import {mainPlace} from './social-world.js'

const $=id=>document.getElementById(id)
const safe=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const act=(id,label,cls='')=>`<button class="socAction ${cls}" data-do="${id}">${label}</button>`
const note=t=>`<div class="socNote">${t}</div>`
const head=t=>`<h3 class="socLabel">${t}</h3>`
const strip=(...actions)=>`<div class="socStrip">${actions.join('')}</div>`
const row=(id,title,sub='',badge='')=>`<button class="socRow" data-do="${id}"><span><b>${title}</b><small>${sub}</small></span><em>${badge}</em>${icon('right',15)}</button>`
const mug=(v,text)=>`<div class="socQuote">${socialAvatar(v)}<div><small>${v.name}</small><p>${safe(text)}</p></div></div>`
const plural=n=>n>=0?'+'+n:String(n)
const activityList=['class','meal','study','club','coffee','walk','date']
const approach=(i,a,b)=>strip(act('socPerson:'+i,a||'回到档案'),act('socInvite:'+i,b||'约 TA 见面','hot'))
const dayStamp=(s,d)=>'第 '+d+' 天 · '+weekday(d)
const byDate=(v,d)=>v.day===d
const relationState=(s,w)=>publicPerson(s,w.uid).relation
const nearTime=(s,b)=>Math.ceil(absolute(b.day,b.start)-nowOf(s))
const topic=(p)=>p.id===53?'校园日常':sites[p.id].errand.title
const companionClubs={摄影社:['frame','校景合照'],篮球社:['balance','分队球衣'],志愿者协会:['route','迎新路线'],创客社:['wire','展台接线'],戏剧社:['light','谢幕舞台'],天文社:['lens','星光光路']}
const datePlaces=['去看晚霞','写一封未来信','绕湖散步']
export function createSocial(s,ui,api,tools){
 const {open,close,stats,fail,menu,inLap,travel,sleep}=tools
 const data=s.social,current=()=>api.campus()?.id??53
 const kit={act,note,strip,head,row,mug,render,close,scene,profile,invitation,list,start:beginActivity,stats,busy,changeSite,moveTime,attend,safe,panel,answer,inLap,menu,locate}
 const team=createTeam(s,ui,api,kit)
 const circle=createCircle(s,ui,api,kit)
 const notices=createNotices(s,ui,api,kit)
 let lastClock=-1
 let lastBanter=''
 function banter(){
   const box=$('campusDialogue')
   if(!box)return
   const all=api.room()?.students||api.campus()?.crowd||api.crowd
   let pick=null,range=11
   if(all)for(const v of all){
     if(!v.active||!v.data?.pair||!v.root?.visible)continue
     const d=Math.hypot(v.x-api.player.x,v.z-api.player.z)
     if(d<range){pick=v;range=d}
   }
   if(!pick){lastBanter='';box.hidden=!circle.listen(box,all);return}
   const row=pick.data,b=pairNow(s,pick.who)
   if(!b){box.hidden=true;return}
   const left=pick.home===row.at?pick.who:b,right=left===b?pick.who:b
   const side=Math.floor(s.minutes/3)%2
   const ch=crossStories[row.episode],event=data.links[row.episode]
   const who=side?right:left
   const line=event?(side?event.guest:event.host):ch?(side?ch.reply:ch.hook):
     (side?'下周也留这个时间吧。我会早点坐车过来。':'上次说好的「'+row.title+'」，我把材料都带过来了。')
   const label=who.name+'　'+line
   if(label!==lastBanter){
     box.dataset.chat=''
     box.innerHTML=`<strong>${who.name}　·　${row.title}</strong><span>${safe(line)}</span>`
     box.dataset.do=ch?'socCross:'+row.episode:'socPerson:'+who.uid
     lastBanter=label
   }
   box.hidden=false
 }
 const person=uid=>publicPerson(s,uid)
 let mode='all',page=1,filter='',listMode='near',matches=[],posts=[],course=null,firstSlot=null,preview=null,dispose=null,crossId=-1,albumIdx=0
 function cleanup(){
   if(dispose){dispose();dispose=null}
   api.endOuting()
 }
 function render(id,title,category,html,cls=''){
   open(id,title,category,'users',html,'socialPanel '+cls)
 }
 function panel(id,title,html,tab='',cls=''){
   const tabs=[['socFeed','动态'],['socList','同学'],['socCalendar','约定'],['socAll','联楼'],['socNet','关系'],['socInbox','消息']]
   const bar=`<nav class="socTabs">${tabs.map(([k,label])=>act(k,label+(k==='socCalendar'&&data.bookings.length?' '+data.bookings.length:k==='socInbox'&&(data.unread||notices.count())?' •':''),tab===k?'sel':'')).join('')}</nav>`
   render(id,title,dayStamp(s,s.day)+'　/　'+hhmm(s.minutes)+'　·　'+s.contacts.length+' 位好友',bar+html,cls)
 }
 function busy(){
   if(s.job||inLap()){fail('先结束计时活动，再安排行程');return true}
   if(api.room()?.transit?.stair){fail('请先走到楼层平台');return true}
   return false
 }
 function changeSite(id){
   if(id===current())return true
   if(busy())return false
   if(id===53){close();api.travel(null)}
   else travel(id)
   return id===current()
 }
 function readyForTravel(id){
   if(busy())return false
   if(!changeSite(id))return false
   close()
   if(api.room())api.leave()
   if(s.ride)api.ride(false)
   s.started=true;s.sideGuide=null
   return true
 }
 function moveTime(day,min,ignore){
   if(busy())return false
   const other=blocksJump(s,day,min,ignore)
   if(other){calendar('先处理与'+byUid.get(other.uid).name+'的约定，免得失约。');return false}
   while(s.day<day){sleep(false);close()}
   const diff=Math.max(0,min-s.minutes)
   if(diff>0)stats({mins:diff,food:-Math.min(30,diff*.032),energy:-Math.min(18,diff*.017)})
   s.started=true;checkClock(s);evolve(s);notices.tick();api.persist()
   return true
 }
 function visitsDue(){
   const next=pendingVisits(s)[0]
   if(!next)return ''
   return row('socPlan:'+next.uid+':'+next.day,byUid.get(next.uid).name+' · '+socialTypes[next.kind].name,when(s,next.day,next.start)+'　'+here(next),nearTime(s,next)<=0?'已到约定时间':'赴约')
 }
 function feed(){
   checkClock(s)
   posts=buildFeed(s,current(),mode)
   panel('socFeed','校园朋友圈',
      (data.follow!==null?row('socTeam',byUid.get(data.follow)?.name+' 正在同行',data.trip?'接下来 · '+here(data.trip):'一起上楼、下楼，靠近同学可能触发偶遇','同行菜单'):'')+
      notices.summary()+visitsDue()+
      strip(act('socRoster','组队同行','teal'),act('socNet','看看关系网'))+
      (mode==='all'?circle.feedItem():'')+
      `<div class="socModes">${[['all','校园'],['friends','好友'],['mine','与我有关']].map(([v,t])=>act('socMode:'+v,t,mode===v?'on':'')).join('')}${act('socCompose','＋ 发动态','teal')}</div>`+
      (posts.length?posts.slice(0,page*7).map(q=>`<div id="socPost-${q.key}">${postCard(s,q)}</div>`).join(''):note('新故事会出现在这里。先去认识一位同学吧。'))+
      (posts.length>page*7?act('socMore','更多动态'):'')+note('仅保存在本机游戏存档中。'),'socStream')
 }
 function postFocus(key){
   const element=$('socPost-'+key)
   if(element)$('panel').scrollTop=Math.max(0,element.offsetTop-110)
 }
 function editPost(q){
   const album=data.posts.filter(v=>v.ids.includes(-1)&&v.photo&&v.uid!==-1)
   const who=q&&person(q.uid)
   render(q?'socReply':'socWrite',q?'写评论':'分享校园生活','仅游戏好友可见',
      (q?(q.original?'<p translate="no">'+safe(q.text)+'</p>':mug(who,q.text)):note('记录今天的小事，或搭配一张最近的活动合照。'))+
      `<textarea id="socText" aria-label="输入文字" placeholder="${q?'说点什么…':'今天想分享什么？'}" maxlength="${q?90:180}"></textarea>`+
      (!q&&album.length?strip(act('socImage','选活动照片（'+album.length+'）'),act('socNoImage','只发文字'))+'<div id="socPreview"></div>':'')+
      strip(act('socFeed','返回'),act(q?'socReplySend:'+q.key:'socPublish',q?'回复':'发布','hot')))
   preview=null
 }
 function selectImage(){
   const album=data.posts.filter(v=>v.ids.includes(-1)&&v.photo&&v.uid!==-1)
   if(!album.length)return
   preview=album[albumIdx++%album.length]
   $('socPreview').innerHTML=activityPicture(preview.kind,preview.ids.map(person),preview.location)+note(preview.location+'　·　再次点击切换照片')
 }
 function sendPost(key){
   const text=$('socText')?.value.trim().slice(0,key?90:180)
   if(!text&&(!preview||key)){fail('写点内容再发送');return}
   if(key){
     const q=posts.find(v=>v.key===key)
     if(q)replyPost(s,q,text)
   }else{
     const q=addPost(s,-1,preview?.ids||[-1],preview?.kind||'free',text||'和朋友一起的好时光',preview?.location||venue(current()),Boolean(preview))
     q.original=!!text
     const u=byUid.get(q.ids.find(id=>id!==-1)??s.contacts.at(-1))
     if(u)q.replies.push({name:u.name,text:preview?'收图了！下次换我掌镜。':'来啦，刚从'+here(positionAt(s,u))+'回来。'})
     mode='all';page=1
   }
   api.persist();feed();if(key)postFocus(key)
 }
 function list(){
   const nearby=current()
   panel('socList','同学录',
     `<input id="socSearch" type="search" aria-label="查找同学" placeholder="搜名字、楼名、专业或社团" autocomplete="off">
       <div class="socModes">${[['near','本楼'],['friends','好友'],['met','认识的'],['all','全部']].map(([v,t])=>act('socFilter:'+v,t,listMode===v?'on':'')).join('')}</div>
       <div id="socMatches"></div><div id="socPeers"></div>`,'socList')
   const input=$('socSearch')
   input.value=filter
   function paint(){
     filter=input.value.trim().toLowerCase()
     matches=people.filter(w=>{
       if(listMode==='near'&&!filter&&w.id!==nearby)return false
       if(listMode==='friends'&&!isFriend(s,w.uid)||listMode==='met'&&!data.friends[w.uid]?.met)return false
       return !filter||matchTerm([w.name,w.role,w.major,w.club,w.school],filter)
     })
     matches.sort((a,b)=>(b.uid===data.couple)-(a.uid===data.couple)||scoreOf(s,b.uid)-scoreOf(s,a.uid)||a.slot-b.slot)
     $('socMatches').textContent=matches.length+' 位同学'+(filter&&listMode==='near'?' · 搜索覆盖全校':'')
     page=1;drawNames()
   }
   input.oninput=paint;paint()
 }
 function drawNames(){
   $('socPeers').innerHTML=matches.slice(0,18*page).map(w=>{
     const info=person(w.uid),q=positionAt(s,w)
     return `<button class="socName" data-do="socPerson:${w.uid}">${socialAvatar(info)}<span><b>${w.name}　<small>${info.relation} · ${w.school}</small></b><small>${q.title}　·　${here(q)}</small></span><i>♥ ${info.score}</i></button>`
   }).join('')+(matches.length>18*page?act('socNamesMore','再看 18 位'):'')+(!matches.length?note('没有找到，试试搜索角色名或切换到全部。'):'')
 }
 function profile(uid,notice=''){
   if(uid===-1){mode='mine';page=1;feed();return}
   const w=byUid.get(uid)
   if(!w)return list()
   const h=data.friends[uid],v=person(uid),r=positionAt(s,w)
   const pair=weeklyPair(w.id,w.slot),mate=pairNow(s,w),target=uid===data.couple
   const title=here(r)+'　·　'+r.title
   const dynamic=pairsFor(s,uid).filter(v=>v.day||v.partner||v.canMediate).map(v=>publicPerson(s,v.uid,v.label))
   const links=dynamic.concat(network(s,w).filter(n=>!dynamic.some(v=>v.uid===n.uid))).slice(0,6)
   const openB=pair?.episode!=null
   let html=`<section class="socNow"><b>${r.kind==='bus'?'在校巴上':r.moving?'赶路中':'此刻'}　·　${r.title}</b><small>${here(r)}　到 ${hhmm(r.end)}</small></section>`+
      strip(act('socDay:'+uid+':'+s.day,'看课表'),act('socFind:'+uid,'去找 TA'),act('socInvite:'+uid,'发邀约','hot'))+
      strip(act('socChat:'+uid,'聊两句'),target?act('socLove:'+uid,'恋爱纪念','rose'):isFriend(s,uid)?act('socLove:'+uid,'表达心意','rose'):act('socFriend:'+uid,'加好友','teal'),alongside(s,uid)?act('socTeam','同行菜单'):data.follow!=null?act('socJoin:'+uid,'加入队伍'):act('socRoam:'+uid,'结伴逛校园'))
   html+=circle.profileCard(uid)+team.homeCard(w)
   if(h?.chance)html+=note('那次偶遇 · '+h.chance.title+'　'+h.chance.line)
   if(mate)html+=row('socPerson:'+mate.uid,'正在和'+mate.name+'碰面',r.title,'见同伴')
   if(h?.missed)html+=act('socSorry:'+uid,'为上次失约道歉','rose')
   if(notice)html=notice+html
   if(openB)html+=row('socCross:'+pair.episode,crossStories[pair.episode].title,'和'+student(pair.otherId,pair.otherSlot).name+'的联楼故事',data.links[pair.episode]?'回看':'参与')
   if(w.id<53&&w.slot<3)html+=row('sideVisit:'+w.id+':'+w.slot,chapters[w.id].theme,'楼间故事 · '+w.name,'支线')
   if(w.id<53&&w.slot===3)html+=row('request:'+w.id,sites[w.id].errand.title,'同学委托','查看')
   const bio='年龄 '+w.age+'　·　'+w.club+'　·　喜欢'+socialTypes[w.passion].name
   const seen=h?.visits?note('一起活动 '+h.visits+' 次　·　上次 '+(h.last||'见面')+(target?'　·　约会 '+(h.dates||0)+' 次':'')):''
   panel('socPerson',w.name,socialProfile(v)+html+note(bio)+socialProfile(v,links,true)+seen,'socList')
 }
 function dayView(uid,day){
   const w=byUid.get(uid)
   if(!w)return
   day=Math.max(1,day)
   const items=agenda(s,w,day).map(r=>({...r,location:here(r)+(r.pair?' · '+student(r.otherId,r.otherSlot).name:'')}))
   render('socSchedule',w.name+'的课表',w.school+'　·　'+w.major,
     strip(act('socPerson:'+uid,'个人档案'),act('socFind:'+uid,'去找 TA'),act('socInvite:'+uid,'发邀约','hot'))+
     (alongside(s,uid)&&s.day===day?note('正在一起行动。这里是原定课表，结束同行后 TA 会按当时的安排继续活动。'):'')+
     socialSchedule(person(uid),day,items,s.day,s.minutes),'socSchedule')
 }
 function chat(uid){
   const w=byUid.get(uid),h=historyOf(s,uid),t=w.style,met=h.chat===s.day
   const pair=weeklyPair(w.id,w.slot),link=data.links[pair?.episode]
   const topic=link?(w.id===pair.at?link.host:link.guest):w.id===53?'我最喜欢在明镜湖边散步。':sites[w.id].quip
   const chart=positionAt(s,w)
   const opening=h.missed?'那天等了你一会儿，还以为你没找到地方。':data.couple===uid?'今天想起了我们一起'+(h.last||'散步')+'的事。':h.visits?'上次'+h.last+'之后，我还留了一张照片。':chart.kind==='class'?'我正在上'+chart.title+'，课间才能回得快一点。':''
   const keepsake=h.chance?.choice==='B'?'那天的「'+h.chance.title+'」，就当我们俩的暗号吧。':h.chance?'上次你们帮忙的事我还记得。要不要再叫上'+byUid.get(h.chance.friend).name+'？':''
   const chatLine=met?(h.lastLine||'晚一点再聊吧。'):(h.missed?opening:keepsake||opening)+t[1]
   let second=met?act('socInvite:'+uid,'一起做点什么','teal'):act('socAnswer:'+uid+':0',t[2],'teal')+act('socAnswer:'+uid+':1',t[3])
   const current=positionAt(s,w),buddy=pairNow(s,w)
   if(buddy)second+=row('socPerson:'+buddy.uid,'打个招呼 · '+buddy.name,current.title,'认识一下')
   if(pair?.episode!=null)second+=row('socCross:'+pair.episode,crossStories[pair.episode].title,'我的联楼故事','看一看')
   render('socChat',w.name,relationState(s,w)+' · '+current.title,
    mug(w,topic)+mug(w,chatLine)+second+circle.chatLine(uid)+act('socPerson:'+uid,'课表 · 好感 · 关系网'))
 }
 function answer(uid,choice){
   const w=byUid.get(uid),h=historyOf(s,uid)
   if(h.chat===s.day)return chat(uid)
   const gain=adjust(s,uid,choice===0?12:8)
   h.chat=s.day;h.lastLine=choice===0?w.style[4]:'好，听你的！下次我也想听听你的事。'
   tell(s,uid,h.lastLine);stats({mins:4,rep:1})
   api.persist()
   profile(uid,mug(w,h.lastLine)+note('这次聊天　好感 '+plural(gain)+'　·　人气 +1'))
 }
 function makeFriend(uid){
   const w=byUid.get(uid)
   if(isFriend(s,uid))return profile(uid)
   if(scoreOf(s,uid)<18)return profile(uid,mug(w,'先聊两句，或者一起吃顿饭怎么样？')+note('好感达到 18 就能申请加好友。'))
   befriend(s,uid);stats({rep:2});tell(s,uid,'已经加上好友啦，下一次换我约你。')
   data.unread=1;api.persist()
   profile(uid,note('已成为好友　·　人气 +2　·　可以在消息里收到 TA 的邀约'))
 }
 function locate(uid,follow=false){
   const w=byUid.get(uid)
   if(!w||busy())return
   if(alongside(s,uid))return team.team()
   if(follow&&data.follow!=null)return team.action('socJoin',String(uid))
   const row=positionAt(s,w)
   if(row.kind==='bus'){
     render('socBus',w.name+'在路上',here(row),mug(w,'我还在校巴上，'+hhmm(row.end)+' 到站。')+
       act('socWait:'+uid,'等到站再见面','hot')+act('socPerson:'+uid,'返回档案'))
     return
   }
   if(follow&&!isFriend(s,uid))return profile(uid,note('成为好友后才能结伴逛校园。先一起做点什么吧。'))
   if(follow&&row.pair)return profile(uid,mug(w,'我答应了和搭档碰面，晚点再约我吧。'))
   if(follow&&['class','rest'].includes(row.kind)){
     render('socLaterWalk','换个时间',w.school,mug(w,'我现在在'+row.title+'。我们约个有空的时间去散步吧。')+
       act('socPick:'+uid+':walk:0','看看我什么时候有空','hot')+act('socPerson:'+uid,'先去找别人'));return
   }
   if(follow){
     if(!changeSite(row.at))return
     close()
     if(s.ride)api.ride(false)
     callOut(s,w,row.at,'entry',true)
     data.focus=null
     api.updatePeople()
     ui.toast('和'+w.name+'同行中 · Q 互动','users')
   }else{
     if(!readyForTravel(row.at))return
     const plan=api.plan()
     data.focus=uid
     if(row.indoor&&data.meet?.uid!==uid){
       const door=plan.spots[row.doorIndex]||plan.selected[row.place]
       if(door?.room){
         api.goToSpot(door)
         api.enterCampusDoor(door,row.floor||1)
         if(row.moving){
           api.updatePeople()
           const q=api.room()?.locatedPeer
           if(q?.uid===uid&&q.floor!==api.room().ctx.floor)api.enterCampusDoor(door,q.floor)
         }
       }
     }
     const found=api.findMeeting(w)
     if(found&&row.duo){const tip=$('notice');tip?.classList.remove('show')}
     else if(found)ui.toast(w.name+' · '+row.title+'　靠近按 E','users')
     else ui.toast('到达'+here(row)+'，'+(row.moving?'TA 正在换楼层':'按 U 联系同学'),'pin')
   }
   api.persist()
 }
 function stopWalking(){
   const uid=data.follow
   clearMeeting(s);data.focus=null;api.persist()
   if(uid!==null)profile(uid,note('结束同行。TA 会继续原来的日程。'))
   else feed()
 }
 function invitation(uid){
   const w=byUid.get(uid),q=positionAt(s,w)
   const offered=activityList.filter(k=>k!=='date'||data.couple===uid)
   const earlier=data.bookings.find(a=>a.uid===uid)
   render('socInvite','约'+w.name+'见面',w.school+'　·　'+relationState(s,w),
    note('此刻　'+q.title+'　·　'+here(q))+
    (earlier?row('socPlan:'+uid+':'+earlier.day,'已有约定 · '+socialTypes[earlier.kind].name,when(s,earlier.day,earlier.start),'查看'):'')+
    offered.map(k=>{
      const next=nextSlot(s,w,k)
      return next?row('socPick:'+uid+':'+k+':0',socialTypes[k].name+(k===w.passion?'　♥':''),when(s,next.day,next.start)+'  /  '+(k==='club'?w.club:k==='class'?next.subject:here(next)),nearTime(s,next)<=1?'现在可约':socialTypes[k].length+' 分钟'):''
    }).join('')+
    note('♥ 是 TA 喜欢的活动。已排除上课、校巴、联楼碰面和其他预约的冲突时段。')+
    act('socPerson:'+uid,'返回档案'))
 }
 function pick(uid,kind,after=0){
   const w=byUid.get(uid),activity=socialTypes[kind]
   if(!w||!activity||kind==='date'&&data.couple!==uid)return
   firstSlot=nextSlot(s,w,kind,after)
   if(!firstSlot)return invitation(uid)
   if(kind!=='date'&&alongside(s,uid))firstSlot.party=companyIds(s).filter(id=>uid!==id)
   const b=firstSlot,alt=Math.ceil(absolute(b.day,b.end+10)-nowOf(s))
   const start=when(s,b.day,b.start),available=nearTime(s,b)<=1
   const reply=available?'我现在正好能去，咱们直接碰面？':
     positionAt(s,w).title+'还没结束。'+start+' 我有空，去'+here(b)+'怎么样？'
   render('socPick',activity.name+' · '+w.name,w.school+'　/　邀约确认',
    activityPicture(kind,[playerWho,person(uid),...(b.party||[]).map(person)],activity.name)+
    (b.party?.length?note('一起去的还有 '+b.party.map(id=>byUid.get(id).name).join('、')):'')+
    mug(w,reply)+head(start+' — '+hhmm(b.end))+note(here(b)+'　·　'+activity.length+' 分钟'+(kind==='club'?'　·　'+w.club:'')+'。开场后等你 20 分钟。')+
    act('socBookGo',available?'现在就去':'约好并快进到见面时间','hot')+
    strip(act('socBookLater','加入日程'),act('socPick:'+uid+':'+kind+':'+alt,'换个时间'))+act('socInvite:'+uid,'换个活动'))
 }
 function confirm(immediate){
   const b=firstSlot
   if(!b||menu()!=='socPick')return
   if(immediate&&busy())return
   if(!book(s,b)){fail('已有时间冲突，或待赴约达到六项');return}
   firstSlot=null;api.persist()
   if(immediate)attend(find(b.uid,b.day))
   else calendar('已约好 '+byUid.get(b.uid).name+'。按 U 随时查看。')
 }
 const find=(uid,day)=>data.bookings.find(x=>x.uid===uid&&x.day===day)
 function calendar(notice=''){
   checkClock(s)
   const bookings=pendingVisits(s)
   const labels=[...new Set([s.club,...data.clubs].filter(Boolean))]
   panel('socCalendar','我的约定',
    (notice?note(notice):'')+notices.summary()+
    (data.follow!=null?row('socTeam',byUid.get(data.follow).name+' 正在同行',data.trip?here(data.trip):'校园漫步','继续'):'')+
    (bookings.length?bookings.map(b=>row('socPlan:'+b.uid+':'+b.day,byUid.get(b.uid).name+' · '+socialTypes[b.kind].name,
        when(s,b.day,b.start)+'　'+here(b),nearTime(s,b)<=0?'已到场':'待赴约')).join(''):note('还没有约定。在同学档案点「发邀约」，可以先约好再去做别的事。'))+
    strip(act('socList','找同学','hot'),act('socRoster','组队同行','teal'),act('socAll','跨楼活动'))+
    head('快进校园时间')+
    strip(...[30,60,180].map(v=>act('socSkip:'+v,'＋'+v+' 分钟')))+
    note('会同步推进所有人的课表。不能越过待赴约的时限。迟到超过 20 分钟会降低好感，事先取消不扣分。')+
    head('我的社团')+note(labels.length?labels.join(' · '):'社团体验后可成为社员，也能去主楼的社团广场报名。')+
    act('socClubs','查看社团与社员')+
    head('双人回忆')+
    (data.couple!==null?row('socLove:'+data.couple,'和'+byUid.get(data.couple).name+'的纪念日','第 '+(s.day-data.since+1)+' 天','恋人'):'')+
    act('socMode:mine','翻看相册与动态'),'socCalendar')
 }
 function bookingPage(b){
   if(!b)return calendar()
   const w=byUid.get(b.uid),d=socialTypes[b.kind]
   render('socPlan',d.name,when(s,b.day,b.start)+'　/　'+here(b),
     (b.party?.length?note('同行伙伴 · '+b.party.map(id=>byUid.get(id).name).join('、')):'')+
     mug(w,'记得咱们的约定吗？'+(nearTime(s,b)>0?'到时候见！':'我在等你。'))+
     act('socAttend:'+b.uid+':'+b.day,nearTime(s,b)>1?'快进到约定时间并赴约':'现在赴约','hot')+
     strip(act('socPerson:'+b.uid,'联系同学'),act('socCancel:'+b.uid+':'+b.day,'提前取消'))+
     act('socCalendar','我的约定'))
 }
 function enterLocation(row,w){
   if(!readyForTravel(row.at))return false
   const p=api.campus()
   if(p){
     const door=row.place==='entry'?p.entry:p.selected[row.place]
     if(door)api.goToSpot(door)
   }else api.moveMeeting(places[mainPlace(row.place,w.slot)]||places.club)
   return true
 }
 function scene(title,by,markup,opts){
   render('socScene',title,by,markup,'socScene')
   api.showOuting(opts)
 }
 function attend(b){
   checkClock(s)
   if(!b||!data.bookings.includes(b))return calendar('这个约定已经结束。')
   if(b.kind==='date'&&data.couple!==b.uid){unbook(s,b);return calendar()}
   if(!moveTime(b.day,b.start,b)||!changeSite(b.at))return
   team.introduce(b)
 }
 function beginActivity(b,pair){
   const w=byUid.get(b.uid),type=b.kind,info=socialTypes[type]
   if(!info||b!==data.trip)return
   course=b
   const state=person(b.uid),dish=sites[b.at]?.errand.dish||'番茄鸡蛋饭',placestr=here(b)
   const ids=groupIds(s,type),count=ids.length+1,more=ids.slice(1).map(person)
   const conf={kind:type,pair,who:w,title:info.name},prefix='socDo:'
   let title=info.name+' · '+w.name,html=''
   if(type==='class'){
     const m=academics[b.at],unit=courses[(s.day-1)%7]
     b.right=m?m.at:unit[3]
     conf.setting=b.subject+'　/　'+(m?.title||unit[0])
     html=mug(state,m?.q||unit[1])+(m?.choices||unit[2]).map((opt,i)=>act(prefix+i,String.fromCharCode(65+i)+'　'+opt)).join('')
   }
   if(type==='meal'){
     title=dish+(count===2?' · 双人桌':' · '+count+' 人聚餐')
     html=mug(state,count===2?'终于有两个挨着的空位了！今天怎么吃？':'占到连座了！大家都想尝尝什么？')+
       (more.length?mug(more[0],more[0].passion==='meal'?'听我的，拼一桌，别点重复的菜。':'我带了餐券，大家一起用吧。'):'')+
       act(prefix+'0','我请客，'+count+' 份特餐 ¥ '+count*9,'hot')+act(prefix+'1','各付各的 ¥ 9')+act(prefix+'2',count>2?'大家用餐券拼菜':'用餐券，交换一口尝尝')
   }
   if(type==='coffee'){
     conf.setting='半日咖啡　·　'+w.club
     html=mug(state,w.style[1])+act(prefix+'0',w.style[2]+'　¥ 10','hot')+act(prefix+'1','用赠饮券，慢慢聊')
   }
   if(type==='study'){
     conf.setting=w.major+'　/　'+count+' 人自习'
     html=mug(state,'我带了笔记，咱们怎么复习？')+act(prefix+'0','各自专注，结束后交换笔记','hot')+act(prefix+'1','给对方讲一遍难点')
   }
   if(type==='club'){
     conf.setting=w.club+'　·　今日搭档'
     title=w.club+' · '+count+' 人活动'
     html=mug(state,'今天咱们合作完成「'+companionClubs[w.club][1]+'」。我负责给提示，你来动手。')+
       (more.length?mug(more.at(-1),'我来帮忙检查。拿不准的时候，看高亮提示就好。'):'')+
       act('socPlay','一起完成 · '+w.club,'hot')+act(prefix+'1','先当场边志愿者，帮忙收尾')
   }
   if(type==='walk'){
     html=mug(state,'今天天气正好。下次要不要一起加入'+w.club+'？')+
       act(prefix+'0','一边散步一边聊社团','hot')+act(prefix+'1','散步后继续结伴逛楼')
   }
   if(type==='date'){
     html=mug(state,'想把今天记进我们的相册。要选哪一幕？')+datePlaces.map((t,j)=>act(prefix+j,t,j===0?'rose':'')).join('')
   }
   if(more.length)html='<div class="groupRoll">'+ids.map(id=>socialAvatar(person(id))).join('')+'<b>'+ids.map(id=>byUid.get(id).name).join('、')+' 和我</b></div>'+html
   scene(title,placestr+'　/　'+hhmm(s.minutes),html+act('close','先起身，等会儿继续'),conf)
 }
 function clubGame(){
   if(!course||course.kind!=='club'||data.trip!==course)return
   const w=byUid.get(course.uid),[kind,item]=companionClubs[w.club]
   const members=companyIds(s)
   render('socPlay',w.club+' · '+(members.length+1)+' 人练习',members.map(id=>byUid.get(id).name).join('、')+' 和我','<div id="socGame"></div>'+act('socStart','先回活动现场'))
   dispose=mountSideGame($('socGame'),{kind,item,seed:course.day*761+w.uid,goodwill:(scoreOf(s,w.uid)>=50?4:2)+members.length-1},()=>complete(0))
 }
 function complete(choice){
   const b=course
   if(!b||data.trip!==b||!['socScene','socPlay'].includes(menu()))return
   const w=byUid.get(b.uid),t=b.kind,h=historyOf(s,w.uid),what=socialTypes[t]
   const ids=groupIds(s,t),others=ids.slice(1),count=ids.length+1
   let cost=0,boost=0,food=0,energy=0,credits=0,rep=1,comment='',response='',activity=what.name
   const title=t==='meal'?sites[b.at]?.errand.dish||'番茄鸡蛋饭':activity
   if(t==='meal'){
     cost=[count*9,9,0][choice];food=58;energy=12;boost=choice===0?4:1
     comment=title+'，这次终于一起吃到了！';response=['下回换我请，拉钩。','拼桌成功，AA 也自在。','你那半份果然比我这份好吃。'][choice]
   }
   if(t==='coffee'){cost=choice?0:10;energy=21;boost=choice?1:4;comment='把课间聊成了半小时的故事会。';response=w.style[4]}
   if(t==='class'){
     const correct=choice===b.right
     const m=academics[b.at],c=courses[(s.day-1)%7]
     comment='同桌最懂我，今天一起上了'+b.subject+'。'
     response=(correct?'答对了。':'这题我们再看一眼。')+(m?.why||c[4])
     energy=-7;food=-5;boost=correct?4:0
     if(s.social.lastCourse!==s.day){credits=correct?2:1;s.social.lastCourse=s.day}
   }
   if(t==='study'){
     if(s.studied<2){credits=1;s.studied++}
     energy=-6;comment=choice?'给同桌讲完以后，自己也懂了。':'借到一页字写得比印刷体还好的笔记。';response='下次还坐这儿。'
   }
   if(t==='walk'){energy=7;comment='路是平时走的路，有人一起走就多了几个故事。';response=choice?'那就再绕一圈。':'明天带你去认识社团的朋友。'}
   if(t==='club'){
     const tookPart=!choice
     if(!data.clubs.includes(w.club))data.clubs.push(w.club)
     if(!s.club)s.club=w.club
     activity=w.club+'活动';rep=tookPart?6:3;energy=-4;boost=tookPart?5:0
     comment='和'+ids.map(id=>byUid.get(id).name).join('、')+'一起参加'+w.club+'，'+(tookPart?'拿下了团队挑战！':'场边也能帮上忙。')
     response=tookPart?'默契有点超乎预料，下次还组队。':'最后一个收好道具的人也很了不起。'
   }
   if(t==='date'){
     h.dates++;boost=5;energy=8;activity=datePlaces[choice]
     comment=['落日快消失的时候，我们在湖边多站了一会儿。','给未来的我们写了第一封信。','一圈，两圈，谁也没说先回去。'][choice]
     response=['下次看日出好不好？','等毕业那天再拆信。','希望回去的路再长一点。'][choice]
   }
   if(cost>s.cash){fail('零钱不够，换个免费的选项也能赴约');return}
   const first=!h.done[t],gain=adjust(s,w.uid,Math.max(3,what.bonus+boost+(t===w.passion?3:0)-(h.done[t]===s.day?8:0)))
   h.done[t]=s.day;h.visits++;h.last=activity;h.missed=false
   if(first&&t==='club'&&s.club===w.club)s.joined=true
   const min=Math.max(0,Math.min(1439-s.minutes,what.length))
   data.trip=null;course=null;stats({cash:-cost,food,energy,credits,rep,mins:min})
   if(others.length&&t==='meal'){
     comment=count+' 人一桌，'+title+' 连最后一口都没剩。'
     response=['谢谢大厨请客，下回换我！','AA 成功，下次还坐一桌。','一人挑一道菜，大家都尝到新口味了。'][choice]
   }
   const q=addPost(s,w.uid,[...ids,-1],t,comment,here(b))
   const gains=others.map(uid=>{
     const guest=byUid.get(uid),mem=historyOf(s,uid)
     const gain=adjust(s,uid,Math.max(3,what.bonus+boost+(t===guest.passion?3:0)-(mem.done[t]===s.day?8:0)))
     mem.done[t]=s.day;mem.visits++;mem.last=activity;mem.missed=false
     const reaction=t==='meal'?(guest.passion==='meal'?'我来列下次聚餐的菜单！':'筷子一放下就开始想念这顿饭了。'):t==='club'?(guest.club===w.club?'欢迎再来我们社！':'下回换我带队，来'+guest.club+'玩。'):guest.style[4]
     q.replies.push({name:guest.name,text:reaction});tell(s,uid,reaction)
     return guest.name+' '+plural(gain)
   })
   const bonds=others.length?bondGroup(s,ids,t):[]
   q.replies.push({name:'我',text:choice===0?'下次见！':'今天也辛苦啦！'})
   tell(s,w.uid,response)
   if(t==='class')s.attended=true
   const mission=({class:'hall',meal:'food',study:'library',club:'club'})[t]
   const result=mission?tools.progress(mission):''
   data.unread=1
   checkClock(s);tone(s,'good');api.persist()
   const earned=[(others.length?w.name+' ':'好感 ')+plural(gain),...gains,'人气 +'+rep,credits?'学分 +'+credits:'',cost?'¥ −'+cost:'',food>0?'饱腹 +'+food:''].filter(Boolean)
   render('socDone',activity+' · 已完成',when(s,s.day,s.minutes),
     mug(w,response)+note(earned.join('　·　'))+result+
     (bonds.length?row('socPair:'+bonds[0].a+':'+bonds[0].b,bonds[0].title,bonds[0].text,'看关系'):'')+
     (others.length?strip(...ids.map(id=>act('socPerson:'+id,byUid.get(id).name))):'')+
     (!isFriend(s,w.uid)&&scoreOf(s,w.uid)>=18?act('socFriend:'+w.uid,'加为好友','teal'):'')+
     strip(act('socMode:mine','查看朋友圈'),act('socPerson:'+w.uid,'联系'+w.name))+
     act('close',data.follow===w.uid?'结伴出发':'回到校园','hot'))
 }

 function clubsPanel(){
   panel('socClubs','社团广场',clubs.map((n,i)=>{
     const members=people.filter(w=>w.club===n)
     const joined=s.club===n||data.clubs.includes(n)
     return row('socClub:'+i,n,companionClubs[n][1]+'　·　'+members.length+' 位社员',joined?'已加入':'开放招新')
   }).join('')+note('可体验多个社团。和社员完成活动即可加入，也能完成社团招新任务。'),'socCalendar')
 }
 function clubView(i){
   const n=clubs[i]
   const members=people.filter(w=>w.club===n).sort((a,b)=>(b.id===current())-(a.id===current())||scoreOf(s,b.uid)-scoreOf(s,a.uid))
   const joined=s.club===n||data.clubs.includes(n)
   render('socClub',n,companionClubs[n][1]+'　/　'+(joined?'正式社员':'体验活动'),
    activityPicture('club',[person(members[0].uid),playerWho],n)+note('本次搭档将和你一起挑战「'+companionClubs[n][1]+'」。也可以从场边志愿者开始。')+
    members.slice(0,8).map(w=>row('socPick:'+w.uid+':club:0',w.name,w.school+' · '+w.role,'邀约')).join('')+act('socClubs','回社团广场'))
 }
 function love(uid){
   const w=byUid.get(uid),h=historyOf(s,uid),partner=partnerOf(s,uid)
   const check=partner!=null?'TA 正在和'+byUid.get(partner).name+'交往。':romanceCheck(s,uid)
   if(data.couple===uid){
     render('socLove','相恋第 '+(s.day-data.since+1)+' 天',w.name+' 与我',
       activityPicture('date',[playerWho,person(uid)],'我们的纪念日')+
       mug(w,h.dates?'一起去过 '+h.dates+' 次约会了。今天的小事也想讲给你听。':'我想把第一场约会留给你。')+
       note('从第 '+data.since+' 天开始交往　·　好感 '+scoreOf(s,uid)+' / 100')+
       act('socPick:'+uid+':date:0','安排约会','rose')+
       strip(act('socMode:mine','双人回忆'),act('socRoam:'+uid,'结伴散步'))+
       act('socSplit:'+uid,'聊聊彼此的关系'))
     return
   }
   const done=Object.keys(h.done).length
   render('socLove','一封心意信',w.name+'　·　'+relationState(s,w),
     mug(w,h.last?'还记得上次和你'+h.last+'。我挺喜欢那一天的。':'先多认识一下吧，我也想了解你的日常。')+
     note('好感 '+scoreOf(s,uid)+' / 60　·　共同活动 '+done+' / 2 种　·　'+(isFriend(s,uid)?'已是好友':'还没有加好友'))+
     (check?note(check):act('socConfess:'+uid,'认真表白，询问 TA 的心意','rose'))+
     approach(uid,'保持现在的关系','再约一次'))
 }
 function confess(uid){
   if(partnerOf(s,uid)!=null||romanceCheck(s,uid)||menu()!=='socLove')return love(uid)
   const w=byUid.get(uid),h=historyOf(s,uid)
   data.couple=uid;data.since=s.day
   adjust(s,uid,6)
   const line='我也喜欢你。从那次'+(h.last||'一起散步')+'开始，我就一直想再约你。我们在一起吧。'
   tell(s,uid,line);tone(s,'good');api.persist()
   scene('我们在一起了',w.name+'　/　第 '+s.day+' 天',
      mug(w,line)+strip(act('socLove:'+uid,'纪念日'),act('socPick:'+uid+':date:0','去约会','rose')),
      {kind:'date',who:w,title:'我们的纪念日'})
 }
 function split(uid){
   if(uid!==data.couple)return
   const w=byUid.get(uid)
   render('socSplit','谈谈我们的关系',w.name+'　/　纪念日',
      note('你们可以继续交往，或者约定回到朋友关系。分开后保留共同回忆，未来的双人约会会取消，明天可以重新表达心意。')+
      act('socLove:'+uid,'我想继续和你在一起','rose')+act('socBreak:'+uid,'确认回到朋友关系'))
 }
 function breakUp(uid){
   if(menu()!=='socSplit'||uid!==data.couple)return
   if(data.trip?.kind==='date'&&data.trip.uid===uid)data.trip=null
   data.couple=null;data.since=null;historyOf(s,uid).cooldown=s.day
   for(const q of data.bookings.filter(b=>b.uid===uid&&b.kind==='date'))unbook(s,q)
   adjust(s,uid,-6);tell(s,uid,'谢谢你愿意认真说清楚。一起度过的那些日子我会记得。')
   api.persist();profile(uid,note('你们已回到朋友关系。'))
 }
 function crossList(){
   const at=current()
   const order=crossStories.map((e,i)=>({e,i})).sort((a,b)=>Number(b.i===at||b.e.to===at)-Number(a.i===at||a.e.to===at)||Number(!!data.links[a.i])-Number(!!data.links[b.i]))
   panel('socAll','联楼小组',
    note(Object.keys(data.links).length+' / 53 个故事　·　每周有固定的见面时间。可线下旁听，也能随时加入小组聊天。')+
    '<input id="socLinkSearch" type="search" placeholder="搜楼名、同学或故事" aria-label="查找联楼故事"><div id="socPairs"></div>','socAll')
   function paint(){
     const t=$('socLinkSearch').value.trim().toLowerCase()
     $('socPairs').innerHTML=order.map(({e,i})=>{
       const [a,b]=crossPair(i)
       if(!matchTerm([a.name,a.school,b.name,b.school,e.title,sites[i].no],t))return ''
       const done=data.links[i],now=pairNow(s,a)
       return row('socCross:'+i,e.title,a.school+' × '+b.school+'　·　'+a.name+'与'+b.name,done?(done.repaired||done.choice==='C'?'默契':'可和好'):now?'见面中':weekday(i%7+1))
     }).join('')||note('没有匹配项。')
   }
   $('socLinkSearch').oninput=paint;paint()
 }
 function cross(i,message=''){
   const e=crossStories[i],pair=crossPair(i),[a,b]=pair
   if(!e)return
   const k=data.links[i],u=person(a.uid),v=person(b.uid)
   const due=weeklyPair(a.id,a.slot)
   const together=!!pairNow(s,a),good=isFriend(s,a.uid)&&isFriend(s,b.uid)
   const focus=sites[i].school+'　×　'+sites[b.id].school
   const feet=strip(act('socPerson:'+a.uid,a.name+'的档案'),act('socPerson:'+b.uid,b.name+'的档案'))
   const top=note(weekday(due.day)+' 16:30　·　'+here(due)+(together?'　·　正在碰面':''))+
    (message?note(message):'')
   const actions=k?(k.choice!=='C'&&!k.repaired?act('socRepair:'+i,'帮他们把话说开','teal'):note('两人已成为默契拍档。关系网和朋友圈都留下了记录。')):
     act('socDecide:'+i+':A',e.A[0]+'　·　'+a.name+' +4　'+b.name+' −1')+
     act('socDecide:'+i+':B',e.B[0]+'　·　'+b.name+' +4　'+a.name+' −1')+
     (good?act('socDecide:'+i+':C',compromises[i][0]+'　·　双方 +3','teal'):note('与两人都成为好友，可以一起商量第三种办法。'))
   const body=top+mug(u,k?k.host:e.hook)+mug(v,k?k.guest:e.reply)+actions
   const more=feet+act('socAll','全部联楼故事')
   crossId=i
   if(together&&current()===i){
     scene(e.title,focus,body+more,{kind:'cross',who:a,guests:[b],title:e.title,setting:e.title})
   }else render('socCross',e.title,focus,body+act('socWatch:'+i,together?'去见两位同学':'排到下次碰面 · 查看时间','hot')+more)
 }
 function watch(i,confirmed=false){
   const [a,b]=crossPair(i),e=crossStories[i],link=weeklyPair(a.id,a.slot)
   let d=s.day+(link.day-(s.day-1)%7-1+7)%7
   if(d===s.day&&s.minutes>=1050)d+=7
   while(!positionAt(s,a,d,993).pair||!positionAt(s,b,d,993).pair)d+=7
   const target=d===s.day?Math.max(s.minutes,993):993
   if(!confirmed&&absolute(d,target)>nowOf(s)+1){
     render('socWatch','联楼见面时间',e.title,note('两人将在第 '+d+' 天 '+weekday(d)+' 16:30 到场。选择快进会让游戏日历和所有人的课表一起推进，跨日时照常结算。')+
       act('socWatchGo:'+i,'快进到第 '+d+' 天并前往','hot')+act('socCross:'+i,'先在群里聊'))
     return
   }
   if(!moveTime(d,target))return
   if(!enterLocation({at:i,place:e.place},a))return
   clearMeeting(s)
   const p=api.campus(),door=p.selected[e.place]
   if(door?.room)api.enterCampusDoor(door,1)
   api.updatePeople()
   const audience=api.room()?.students||p.crowd
   const one=audience.find(v=>v.uid===a.uid),two=audience.find(v=>v.uid===b.uid)
   if(one&&two){
     const x=(one.x+two.x)/2,z=(one.z+two.z)/2
     const yaw=Math.atan2(two.z-one.z,one.x-two.x)
     const options=[yaw,yaw+Math.PI,yaw+.32,yaw-.32]
     for(const dir of options){
       const near={x:x+2.3*Math.sin(dir),z:z+2.3*Math.cos(dir),yaw:dir,offset:.07}
       if(api.room()){
         near.x=x;near.z=9.23;near.yaw=0
       }else if(!p.clear(near.x,near.z))continue
       api.moveMeeting(near,!api.room());api.updatePeople();break
     }
   }
   cross(i)
 }
 function resolveCross(i,choice){
   const [a,b]=crossPair(i),event=crossStories[i]
   if(crossId!==i||data.links[i]||!['A','B','C'].includes(choice))return
   if(choice==='C'&&(!isFriend(s,a.uid)||!isFriend(s,b.uid)))return
   const [label,host,guest,text]=choice==='C'?compromises[i]:event[choice]
   data.links[i]={choice,host,guest,label,day:s.day}
   const aa=adjust(s,a.uid,choice==='A'?4:choice==='B'?-1:3)
   const bb=adjust(s,b.uid,choice==='B'?4:choice==='A'?-1:3)
   const post=addPost(s,a.uid,[a.uid,b.uid],'cross',text,venue(i))
   post.replies.push({name:b.name,text:guest})
   tell(s,a.uid,host);tell(s,b.uid,guest)
   data.unread=1;stats({rep:2,mins:5});api.persist()
   cross(i,a.name+' '+plural(aa)+'　·　'+b.name+' '+plural(bb)+'　·　两人的朋友圈已更新。')
 }
 function repair(i){
   const k=data.links[i]
   if(!k||k.choice==='C'||k.repaired)return
   const [a,b]=crossPair(i),hurt=k.choice==='A'?b:a
   if(!isFriend(s,hurt.uid)){
     render('socRepair','先听听另一边',crossStories[i].title,mug(hurt,k.choice==='A'?k.guest:k.host)+note('先和'+hurt.name+'成为好友，再帮忙协调。')+approach(hurt.uid,'去聊聊','约一次活动'));return
   }
   k.repaired=true;k.host='我把上次的安排说清楚了，这次听听你的办法。';k.guest='好啊，我们重新分一下工。我想下次再跟你搭档。'
   const q=addPost(s,b.uid,[a.uid,b.uid],'cross','上回在「'+crossStories[i].title+'」里起的小别扭，今天终于说开了。',b.school)
   q.replies.push({name:a.name,text:k.host});adjust(s,hurt.uid,3);stats({rep:2,mins:10});api.persist()
   cross(i,'两人和好，'+hurt.name+' 好感 +3。')
 }
 function action(cmd){
   if(!cmd.startsWith('soc'))return false
   const [k,a,b,c]=cmd.split(':'),id=Number(a)
   const w=byUid.get(id)
   s.started=true
   if(notices.action(k,a)||circle.action(k,a,b)||team.action(k,a))return true
   switch(k){
     case 'soc':if(menu().startsWith('soc')){close();break}mode='all';page=1;feed();break
     case 'socFeed':mode='all';page=1;feed();break
     case 'socMode':mode=a;page=1;feed();break
     case 'socMore':{const y=$('panel').scrollTop;page++;feed();$('panel').scrollTop=y;break}
     case 'socLike':{
       const q=posts.find(v=>v.key===a)
       if(!q)break
       savePost(s,q)
       const on=data.likes[a]=!data.likes[a]
       if(on&&q.uid!==-1){
         const h=historyOf(s,q.uid)
         if(h.lastLiked!==s.day){adjust(s,q.uid,1);h.lastLiked=s.day}
       }
       $('socPost-'+a).innerHTML=postCard(s,q);api.persist();break
     }
     case 'socComment':editPost(posts.find(q=>q.key===a));break
     case 'socCompose':albumIdx=0;editPost(null);break
     case 'socImage':selectImage();break
     case 'socNoImage':preview=null;$('socPreview').replaceChildren();break
     case 'socPublish':sendPost();break
     case 'socReplySend':sendPost(a);break
     case 'socList':listMode='near';filter='';list();break
     case 'socFilter':listMode=a;filter='';list();break
     case 'socNamesMore':page++;drawNames();break
     case 'socPerson':profile(id);break
     case 'socDay':dayView(id,Number(b));break
     case 'socChat':chat(id);break
     case 'socAnswer':answer(id,+b);break
     case 'socFriend':makeFriend(id);break
     case 'socLove':love(id);break
     case 'socConfess':confess(id);break
     case 'socSplit':split(id);break
     case 'socBreak':breakUp(id);break
     case 'socFind':locate(id);break
     case 'socWait':if(moveTime(s.day,Math.ceil(positionAt(s,w).end)))locate(id);break
     case 'socRoam':locate(id,true);break
     case 'socStop':stopWalking();break
     case 'socInvite':invitation(id);break
     case 'socPick':pick(id,b,+c);break
     case 'socBookGo':confirm(true);break
     case 'socBookLater':confirm(false);break
     case 'socCalendar':calendar();break
     case 'socPlan':bookingPage(find(id,+b));break
     case 'socAttend':attend(find(id,+b));break
     case 'socCancel':{const ap=find(id,+b);if(ap){unbook(s,ap);tell(s,id,'好，收到啦。我们下次再约。');api.persist()}calendar('已取消约定。');break}
     case 'socSkip':if(moveTime(s.day,Math.min(1439,s.minutes+id)))calendar();break
     case 'socClubs':clubsPanel();break
     case 'socClub':clubView(id);break
     case 'socDo':complete(id);break
     case 'socPlay':clubGame();break
     case 'socSorry':{
       const h=historyOf(s,id)
       if(h.missed){h.missed=false;adjust(s,id,2);tell(s,id,'谢谢你解释，下次我们提前说好。');api.persist()}
       profile(id,note('道歉已收到　·　好感 +2'));break
     }
     case 'socAll':crossList();break
     case 'socCross':cross(id);break
     case 'socWatch':watch(id);break
     case 'socWatchGo':watch(id,true);break
     case 'socDecide':resolveCross(id,b);break
     case 'socRepair':repair(id);break
   }
   return true
 }
 return {action,cleanup,profile,banter,incoming:notices.near,ready:team.ready,destination:team.destination,recordBranch:(v,o,r)=>recordBranch(s,v,o,r),tick(){
   checkClock(s)
   const minute=Math.floor(nowOf(s))
   if(lastClock!==minute){evolve(s);lastClock=minute}
   notices.tick()
   team.hud()
   if(data.notice&&!menu()){
     ui.toast(data.notice,'users');data.notice=null
   }
 }}
}
