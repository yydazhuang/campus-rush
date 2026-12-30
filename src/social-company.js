import {dist} from './mesh.js'
import {tone} from './save.js'
import {socialTypes,byUid,adjust,addPost,historyOf,tell,publicPerson,scoreOf,alongside,companyIds} from './social-model.js'
import {createRoster,groupIds} from './social-group.js'
import {bondGroup} from './social-dynamics.js'
import {here,venue,callOut,unbook,locateActivity} from './social-time.js'
import {pairedSeats,groupBench} from './shared-seats.js'
import {encounters} from './encounters.js'
import {studentHome,residentsOnFloor} from './enrollment.js'
import {socialAvatar} from './social-art.js'

const $=id=>document.getElementById(id)
const garden=k=>k==='entry'
const onFoot=b=>b.place==='sports'||garden(b.place)
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const mainEvent={title:'明镜湖的纸船',hook:'你们也看到那只纸船了吗？背面写着迎新晚会的最后一句台词，戏剧社找了半天。',choiceA:'请 TA 一起把台词录下来',afterA:'三个人一人一句，戏剧社说想把这段当花絮。',choiceB:'念给身边的人听',afterB:'听到啦！你们把这句当暗号吧，我去跟社长报个平安。',post:'明镜湖捡到一句台词，还凑齐了三位配音。'}
const localTypes={food:'meal',cafe:'coffee',library:'study',lab:'club',dept:'class',hall:'class'}
export function createTeam(s,ui,api,tools){
 const {act,note,strip,head,row,mug,render,close,scene,profile,invitation,list,start,stats,busy,changeSite}=tools
 const d=s.social,active=()=>byUid.get(d.follow),place=()=>api.plan().id
 const roster=createRoster(s,ui,api,tools)
 let passer=null,offered=null,shown='',notice='',cooldown=0
 const destination=()=>{
   const b=d.trip,p=api.plan()
   if(!b||p.id!==b.at||api.room())return null
   return garden(b.place)?p.rendezvous.spot:p.spots[b.doorIndex]||p.selected[b.place]
 }
 const atTable=b=>{
   const r=api.room()
   return r&&r.ctx.plan.id===b.at&&r.ctx.door.i===b.doorIndex&&r.ctx.floor===b.floor&&
      r.current?.index===b.zone&&!r.transit.stair&&!r.transit.ride
 }
 function ready(){
   const b=d.trip
   if(!b||!active()||b.at!==place()||s.ride)return ''
   if(onFoot(b)){
     const dest=destination()
     if(!dest||dist(api.player,dest)>(garden(b.place)?3.35:9))return ''
   }else if(!atTable(b))return ''
   return groupIds(s,b.kind).length>1?(d.party.length+2)+' 人 · '+socialTypes[b.kind].name:'和'+active().name+socialTypes[b.kind].name
 }
 function introduce(b){
   const w=byUid.get(b.uid)
   if(s.ride)api.ride(false)
   unbook(s,b)
   d.notice=null
   callOut(s,w,place(),'entry',true,b.party)
   d.focus=null
   d.trip={...locateActivity(b,w)}
   s.sideGuide=null
   close()
   api.updatePeople()
   ui.toast((d.party.length?d.party.length+2+' 人小队':w.name)+' 已会合，按 Q 带路或继续逛校园','users')
 }
 function route(){
   const b=d.trip
   if(!b||busy()||!changeSite(b.at))return
   close()
   if(s.ride)api.ride(false)
   const p=api.plan(),r=api.room()
   const door=garden(b.place)?p.rendezvous.spot:p.spots[b.doorIndex]||p.selected[b.place]
   if(!door){ui.toast('暂时找不到地点，请换一个活动','pin');return}
   if(onFoot(b)){
     if(r||distance(door,api.player)>2.7)api.goToSpot(door)
     ui.toast('已到'+door.name+'，按 E 开始','users')
     return
   }
   if(!r||r.ctx.door.i!==door.i){
     if(r||distance(api.player,door)>2.8)api.goToSpot(door)
     api.enterCampusDoor(door,1)
   }
   const room=api.room()
   if(!room)return
   if(b.floor!==room.ctx.floor)room.ride(b.floor,b.zone,true)
   else if(!atTable(b))room.selectRoom(b.zone,true)
   ui.toast(b.building+' '+b.floor+'F · '+b.code+'，到了按 E','users')
   api.persist()
 }
 function visitHome(uid){
   const w=byUid.get(uid)
   if(!w||busy()||!changeSite(w.id))return
   const a=studentHome(w.id,w.slot),p=api.plan(),door=p.spots[a.doorIndex]
   close()
   if(api.room()?.ctx?.door.i!==a.doorIndex){
     api.goToSpot(door)
     api.enterCampusDoor(door,1)
   }
   const r=api.room()
   if(!r)return
   r.ride(a.floor,a.zone,true)
   ui.toast(w.name+' · '+a.code+' 室 '+a.bedNumber+' 号床','home')
   api.persist()
 }
 function homeCard(w){
   const a=studentHome(w.id,w.slot)
   const roommates=residentsOnFloor(w.id,a.doorIndex,a.floor).filter(b=>b.uid!==w.uid&&b.zone===a.zone)
   return row('socHome:'+w.uid,a.building+' · '+a.floor+'F · '+a.code+' 室',a.room+'　'+a.bedNumber+' 号床'+(a.upper?' · 上铺':''),'去串门')+
     (roommates.length?'<div class="dormMates"><small>室友</small>'+roommates.map(b=>act('socPerson:'+b.uid,b.name)).join('')+'</div>':'')
 }
 function suggest(){
   const room=api.room()
   if(!room)return ['walk',...(d.couple===d.follow?['date']:[])]
   const k=localTypes[room.spec.mode]
   if(!k||!room.current||!room.current.pairs?.length)return []
   return [k,...(d.couple===d.follow&&['meal','coffee','study'].includes(k)?['date']:[])]
 }
 function spontaneous(kind){
   const w=active(),r=api.room()
   if(!w||!suggest().includes(kind)||busy())return
   const b={uid:w.uid,kind,at:place(),place:r?.spec.mode||'entry',day:s.day,start:s.minutes,end:Math.min(1439,s.minutes+socialTypes[kind].length),subject:r?.current?.title||w.major}
   if(r)Object.assign(b,{doorIndex:r.ctx.door.i,floor:r.ctx.floor,building:r.building,zone:r.current.index,code:r.current.code})
   d.trip=b
   if(!ready()){close();ui.toast('已标记长椅，Q 可以带路','pin');return}
   begin()
 }
 function begin(){
   const b=d.trip,w=active(),r=api.room()
   if(!b||!w)return team()
   if(!ready())return route()
   let pair=null
   const extra=b.kind==='date'?0:d.party.length
   if(garden(b.place))pair=extra?groupBench(api.plan(),extra):api.plan().rendezvous.pair
   else if(r){
     api.updatePeople()
     pair=pairedSeats(r,b.kind,api.player,r.students,extra)
     if(!pair||(!pair.fallback&&pair.zone!==r.current)){
       if(pair){
         b.zone=pair.zone.index;b.code=pair.zone.code
         close();r.selectRoom(b.zone,true)
         ui.toast('这里没连座了，一起去 '+b.code+' 找座位','users')
       }else{
         const free=r.layout.zones.filter(a=>a.pairs?.length)
         if(!free.length&&r.spec.levelCount>1){
           b.floor=b.floor%r.spec.levelCount+1;b.zone=0;b.code='同层空座'
           route()
         }else team('这一层暂时没有双人空位。可以先逛逛，或换一间有空位的教室。')
       }
       return
     }
     r.cancel()
   }
   start(b,pair)
 }
 function team(msg=''){
   const w=active()
   if(!w)return roster.manage()
   const b=d.trip,arrived=ready(),p=api.plan(),r=api.room(),dest=destination()
   const text=b?here(b):r?r.building+' · '+r.ctx.floor+'F':p.label||p.school.school
   const line=arrived?'就这儿吧，刚好有空。':b?('咱们去'+text+'吧，路上可以慢慢逛。'):d.couple===w.uid?'还想再和你走一会儿。':'去哪儿都行，今天你带路。'
   const buttons=b?act(arrived?'socStart':'socRoute',arrived?'现在开始 · '+socialTypes[b.kind].name:onFoot(b)?'一起前往约定地点':r?.ctx.door.i===b.doorIndex&&place()===b.at?'带路到 '+b.code+' 室':'到楼门口，再一起上楼','hot')+
     note(text+(dest?'　·　'+Math.ceil(dist(dest,api.player))+' 米':'')+'　·　也可以自己走，到了按 E'):''
   const multi=d.party.length>0
   render('socTeam',multi?(d.party.length+2)+' 人同行':w.name+' · 同行中',multi?w.name+' 带队　·　'+venue(place()):(d.couple===w.uid?'恋人':'同伴')+'　♥ '+scoreOf(s,w.uid)+'　·　'+venue(place()),
    (msg?note(msg):'')+mug(w,line)+buttons+
    (multi?roster.members():'')+
    strip(act('socRoster',multi?'管理成员':'＋ 邀请同行','teal'),act('socGather:meal','聚餐'),act('socGather:club','社团活动'))+
    (!b?strip(...suggest().map(k=>act('socNow:'+k,r?'在这里'+socialTypes[k].name:('去长椅 · '+socialTypes[k].name),'teal'))):'')+
    (passer?act('socMoment','偶遇 '+passer.who.name+' · '+passer.story.title,'teal'):'')+
    strip(act('socChat:'+w.uid,'聊两句'),act('socInvite:'+w.uid,b?'换个活动':'发邀约'),act('socPerson:'+w.uid,'看课表'))+
    strip(act('close','继续走','hot'),act('socStop',multi?'解散小队':'结束同行')))
 }
 function scan(){
   const w=active(),p=api.plan(),r=api.room()
   if(!w||s.ride||r?.transit.ride||r?.transit.stair||s.job||d.encounters[p.id]?.day===s.day||s.day*1440+s.minutes<cooldown)return null
   const candidates=r?.students||api.campus()?.crowd||api.crowd
   const near=v=>{
     if(alongside(s,v.uid)||!v.active||!v.root?.visible||!v.who||v.pose==='sleep'||v.data?.kind==='rest')return false
     if(r&&(v.floor!==r.ctx.floor||v.mode==='stairs'||v.data?.lift||(r.layout.locate(v)||null)!==(r.current||null)))return false
     return dist(v,api.player)<(r?5.8:8.6)
   }
   if(passer&&passer.id===p.id&&passer.friend===w.uid&&passer.room===r&&near(passer.peer))return passer
   const peer=candidates.filter(near).sort((a,b)=>dist(a,api.player)-dist(b,api.player))[0]
   if(!peer)return null
   return {peer,who:peer.who,friend:w.uid,id:p.id,room:r,story:encounters[p.id]||mainEvent}
 }
 function hud(){
   const w=active(),bar=$('crewHud'),hint=$('moment')
   if(w&&d.meet){
     const room=api.room()
     d.meet.at=place()
     d.meet.location=room?room.building+' '+room.ctx.floor+'F '+(room.current?.code||'走廊'):'在校园里同行'
   }
   const b=d.trip,arrived=ready()
   const text=w?companyIds(s).join(',')+'/'+(d.couple===w.uid)+'/'+(b?.kind||'')+'/'+(b?.code||'')+'/'+arrived:''
   if(shown!==text){
     shown=text;bar.hidden=!w
     if(w){
       const sub=arrived?'到了 · E 开始':b?socialTypes[b.kind].name+(b.code?' · '+b.code:''):'聊天 · 邀约 · 带路'
       bar.innerHTML=(d.party?.length?roster.headshots(companyIds(s)):socialAvatar(publicPerson(s,w.uid)))+'<span><b>'+(d.party?.length?(d.party.length+2)+' 人同行':w.name+' · '+(d.couple===w.uid?'恋人':'同行'))+'</b><small>'+sub+'</small></span><kbd>Q</kbd>'
     }
   }
   passer=scan()
   const label=passer?passer.id+'/'+passer.who.uid:''
   if(label!==notice){
     notice=label;hint.hidden=!passer
     if(passer)hint.innerHTML='<span><b>偶遇 '+passer.who.name+'</b><small>'+passer.story.title+'</small></span><kbd>Z</kbd>'
   }
 }
 function moment(){
   if(!passer){ui.toast('结伴走近其他同学，遇见新故事','users');return}
   offered=passer
   const {who,story}=offered
   scene(story.title,'偶遇 '+who.name+'　·　'+venue(offered.id),
     mug(who,story.hook)+act('socChoose:A',story.choiceA,'teal')+act('socChoose:B',story.choiceB)+act('socPass','先继续走'),{kind:'cross'})
 }
 function choose(side){
   if(!offered||!active()||offered.friend!==d.follow)return
   const {who,story,id}=offered,w=active()
   offered=null
   const a=side==='A',line=a?story.afterA:story.afterB,listener=a?who:w
   const delta=adjust(s,listener.uid,a?7:5)
   const memo={day:s.day,uid:who.uid,friend:w.uid,choice:side,title:story.title,line}
   d.encounters[id]=memo
   historyOf(s,listener.uid).chance=memo
   if(a){
     adjust(s,w.uid,2)
     bondGroup(s,[who.uid,w.uid],'encounter')
     const q=addPost(s,who.uid,[who.uid,w.uid,-1],'cross',story.post,venue(id))
     q.replies.push({name:w.name,text:'很开心碰到你，下次见！'})
   }
   tell(s,who.uid,line)
   d.unread=1
   stats({mins:a?6:3,rep:a?2:1})
   tone(s,'good');api.persist()
   scene(story.title,a?'三人合照已发到朋友圈':'两个人的小秘密',
     mug(who,line)+note(listener.name+' 好感 +'+delta+(a?'　·　'+w.name+' 好感 +2':''))+
     (a?act('socPerson:'+who.uid,'认识 '+who.name):'')+act('close','继续同行','hot'),{kind:'cross'})
 }
 function action(k,a){
   if(roster.action(k,a))return true
   switch(k){
     case 'socTeam':team();break
     case 'socRoute':route();break
     case 'socHome':visitHome(+a);break
     case 'socStart':begin();break
     case 'socNow':spontaneous(a);break
     case 'socMoment':moment();break
     case 'socPass':cooldown=s.day*1440+s.minutes+5;offered=passer=null;close();break
     case 'socChoose':choose(a);break
     default:return false
   }
   return true
 }
 return {action,ready,destination,introduce,hud,homeCard,team}
}
