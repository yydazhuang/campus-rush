import {selectLanguage,isEnglish} from './language.js'
import {places,missions,days,courses,weekday,hhmm} from './data.js'
import {clamp,dist} from './mesh.js'
import {tone} from './save.js'
import {icon} from './icons.js'
import {$,keycap,tag} from './screen.js'
import {jackets,jacketNames} from './actors.js'
import {tours,tourNumber} from './tours.js'
import {roomAt} from './rooms.js'
import {sites,stops,destinations,regions,atLot,oldCampus} from './atlas.js'
import {atlasView} from './atlas-screen.js'
import {details} from './details.js'
import {schoolMap} from './school-map.js'
import {shortName} from './school-plan.js'
import {academics} from './academics.js'
import {createSocial} from './social-play.js'
import {historyOf,adjust,befriend,byUid} from './social-model.js'
import {pairNow} from './social-time.js'
import {createBranches} from './branch-play.js'
import {perk,completed,chapters} from './branch-model.js'
import {makeErrandBoard,errandDoor,stage,rollCall,readyFor,schoolmate} from './errand-board.js'
import {directoryView} from './directory.js'

export const checkpoints=[
  {x:0,z:61,name:'银杏大道南',icon:'flag'},
  {x:-40,z:61,name:'南苑路西',icon:'flag'},
  {x:-40,z:8,name:'书香路北',icon:'flag'},
  {x:40,z:8,name:'学府路东',icon:'flag'},
  {x:40,z:61,name:'青禾路南',icon:'flag'},
  {x:0,z:61,name:'南苑路口',icon:'flag'},places.gate
]
const button=(name,title,info='',ico='right',cls='')=>`<button data-do="${name}" class="row ${cls}">${ico?icon(ico,20):''}<span>${title}</span><small>${info}</small>${icon('right',16)}</button>`
const major=(id,text,i='check')=>`<button class="primary" data-do="${id}">${icon(i)}${text}</button>`
const note=text=>`<p class="note">${text}</p>`
const heading=text=>`<h3>${text}</h3>`
const locKeys=Object.keys(places)
const dateOf=s=>`第 ${Math.ceil(s.day/7)} 周　${weekday(s.day)}　${hhmm(s.minutes)}`
const clubNames=['摄影社','篮球社','志愿者协会']
const shopItems=[
  ['eat0','番茄鸡蛋饭',8,38,8,20],['eat1','招牌鸡腿饭',15,62,16,30],['eat2','热粥和馒头',0,22,3,15],['eat3','双鸭山双拼饭',18,68,18,25]
]
const instructions=[
  ['W A S D','移动。骑车时 W 加速，S 减速或倒车，A / D 转向'],
  ['鼠标拖动','环顾四周。也可以用左右方向键转动视角'],
  ['Shift','按住奔跑，消耗精力和饱腹'],
  ['Space','步行时跳跃，骑车时急刹，球场上出手'],
  ['E','步行走入楼门或按 E 进楼，靠近座位、档口或床位互动'],
  ['G','走向绿色出口或按 G 出楼。楼内不能骑车'],
  ['P','校园护照，选择集章点导航，找红色印台答题'],
  ['U','校园朋友圈。查看同学的课表和位置，约饭、上课、社团活动、约会和跨楼碰面'],
  ['I','查看同学发来的消息和邀约，同意、婉拒或稍后回复'],
  ['Q / Z','邀请至多三位同伴，聚餐、社团活动或分开 / 回应路上偶遇的同学'],
  ['K','楼间故事。选同学、做决定，查看关系与每栋楼的结局'],
  ['J','同学委托。地标做挑战、体验校园生活、到特色学院交作业'],
  ['T','查看任务和本周目标，或放弃正在进行的计时挑战'],
  ['F','骑上附近的电动车或下车。车在远处时可直接召回'],
  ['M','打开校园地图，选择地点进行导航'],
  ['V','楼群总图。搜索 53 栋楼，步行、骑车或坐校巴前往'],
  ['N','进入附近楼区。在校区内按 N 或 M 打开校内地图'],
  ['L','打开楼层图，选房间、楼梯或电梯。靠近房门会自动开门'],
  ['R / X','跟着路线走或停止带路 / 在第一与第三人称之间切换'],
  ['Y','进入楼区后鸟瞰校园。鼠标拖动旋转，滚轮或 W / S 缩放'],
  ['C','到地标广场后环视建筑。拖动旋转，滚轮调整距离，Esc 退出'],
  ['Tab','查看校园手机、任务、课表与本周目标'],
  ['B','打开背包，使用零食和饮料'],
  ['H / Esc','操作说明 / 暂停。菜单中按 Esc 返回']
]
export function gameplay(s,ui,api){
  const {player,bike,crowd}=api
  let menu='',near=null,selected='',person=null,insideSpot=null,doneHere=false
  let lap=null
  const district=()=>api.campus()
  const board=makeErrandBoard(s,ui,api,{open,close,button,major,note,fail,stats,menu:()=>menu,inLap:()=>!!lap,travel:i=>campusActions('university:'+i)})
  const helpers={open,close,menu:()=>menu,travel:i=>campusActions('university:'+i),inLap:()=>!!lap,stats,fail,sleep,progress}
  const social=createSocial(s,ui,api,helpers)
  const sides=createBranches(s,ui,api,{...helpers,socialOutcome:social.recordBranch})
  const storyDoor=p=>errandDoor(s,p)
  function did(kind){
    const legacy=board.daily(kind)
    return sides.daily(kind==='coffee'?'latte':kind)||legacy
  }
  const coffeePrice=()=>linked('coffee')||sides.wants('latte')?0:perk(s,district(),2)?6:12
  const linked=k=>readyFor(s,district(),k)&&api.room()?.ctx?.door.room===({drink:'shop',meal:'food',study:'library',nap:'dorm',wear:'dorm',coffee:'cafe'})[k]
  function menuFood(){
    const campus=district()
    if(!campus)return shopItems
    return [['eat4',campus.school.errand.dish,linked('meal')||sides.wants('meal')?0:perk(s,campus,0)?5:10,56,14,25],...shopItems.slice(0,3)]
  }
  const activeStory=()=>missions[s.step]||null
  const course=()=>courses[(s.day-1)%courses.length]
  const routeKey=()=>s.job?.place||tours[s.tour]?.room||s.nav||activeStory()?.[0]
  const campusPosition=()=>district()?.school|| (api.room()?places[api.room().id]:player)
  const roomKey=room=>{
    if(s.job||doneHere||destinations[s.destination])return 'exit'
    if(room.ctx){
      if(room.kind==='studio'||room.kind==='museum')return room.ctx.door.kind==='bell'?'observatory':'course'
      if(room.elective&&room.kind==='hall')return 'class'
    }
    if(tours[s.tour])return tours[s.tour].room===room.id?'stamp':'exit'
    if(s.nav&&s.nav!==room.id)return 'exit'
    return ({hall:s.attended?'schedule':'class',food:s.meal?'table':'food',library:'study',lab:'stamp',shop:'shop',dorm:'bed',cafe:'cafe'})[room.kind]
  }
  function nearestSpot(room,key){
    const choices=room.spots.filter(p=>p.key===key)
    return choices.reduce((best,p)=>!best||dist(player,p)<dist(player,best)?p:best,null)
  }
  const target=()=>{
    const room=api.room()
    if(room?.ctx?.stamp&&room.ctx.floor===1&&tours[s.tour]?.room===room.id)return nearestSpot(room,'stamp')
    if(room?.connected)return room.getTarget()
    if(!s.job&&!lap&&!s.sideGuide&&social.destination())return social.destination()
    if(room)return nearestSpot(room,roomKey(room))
    const p=district()
    if(p)return lap?p.field.goals[lap.i]:sides.guideTarget(p)||p.spots[s.campusAim]||null
    if(s.job?.kind==='race')return checkpoints[s.job.index]
    if(!s.job&&destinations[s.destination])return destinations[s.destination]
    if(!s.job&&tours[s.tour])return tours[s.tour].room?places[tours[s.tour].room]:tours[s.tour]
    return places[routeKey()]
  }
  function goal(){
    const room=api.room()
    if(room?.connected)return room.title()
    if(room){
      const a=target()
      if(s.job)return ['兼职',`还剩 ${Math.ceil(s.job.left)} 秒`,'按 <strong>G</strong> 出楼，送到'+places[s.job.place].name+'门口']
      return ['室内',room.name,a?.key==='exit'?'走到绿色出口，或按 <strong>G</strong> 出楼':`跟随金圈，按 E <strong>${a?.label||'互动'}</strong>`]
    }
    const school=district()
    if(school){
      const goal=target()
      if(lap)return ['田径',`校园跑　${lap.i+1} / 8`,`跟随赛道上的金色标记　<strong>${lap.seconds.toFixed(1)} 秒</strong>`]
      if(goal&&goal===sides.guideTarget(school))return ['支线',chapters[school.id].theme,'去找 <strong>'+goal.name+'</strong>　K 手记']
      if(goal&&goal===storyDoor(school))return ['委托 '+stage(s,school)+'/3',school.school.errand.title,'去 <strong>'+shortName(goal.name,11)+'</strong>　J 详情']
      if(goal)return ['校内',shortName(school.school.school,11),`前往 <strong>${shortName(goal.name,12)}</strong>　·　M 地图`]
      return ['校内',shortName(school.school.school,11),`${school.academic.major}选修　·　<strong>M</strong> 校内地图`]
    }
    const job=s.job
    if(job?.kind==='race')return ['计时赛',`${job.index+1} / ${checkpoints.length}　${Math.ceil(job.left)} 秒`,'骑车经过 <strong>'+target().name+'</strong> 的光圈']
    if(job?.kind==='delivery')return ['兼职',`送达倒计时　${Math.ceil(job.left)} 秒`,'将咖啡送到 <strong>'+target().name+'</strong>']
    const landmark=destinations[s.destination]
    if(landmark?.park)return ['休息',landmark.school,'到绿地休息点按 <strong>E</strong> 补充精力']
    if(landmark)return ['漫游',landmark.school,`到 <strong>${landmark.name}</strong> 前按 E 打卡`]
    if(tours[s.tour])return ['集章',tours[s.tour].name,`前往<strong>${tours[s.tour].room?places[tours[s.tour].room].name+'室内':'红色印台'}</strong>，按 E 答题`]
    if(s.nav)return ['导航',places[s.nav].name,places[s.nav].sub+'　·　<strong>打开地图</strong> 更改']
    const a=activeStory()
    if(!a)return ['自由生活','本周计划',`学分 <strong>${s.weekCredits} / 15</strong>　人气 <strong>${s.weekRep} / 30</strong>`]
    return ['主线',a[1],a[2].replace(places[a[0]].name,`<strong>${places[a[0]].name}</strong>`)]
  }
  function closest(){
    const room=api.room()
    if(!lap&&!s.job&&social.ready())return {id:'socStart',label:social.ready()}
    if(!lap){
      const peers=room?.students||district()?.crowd||crowd
      const wave=!s.sideGuide&&!s.job&&!room?.transit?.auto&&!room?.nearest?.()&&!district()?.closest(player,3.5)&&peers.find(v=>v.data?.greeting&&v.active&&v.root?.visible&&dist(player,v)<2.55&&social.incoming(v.uid))
      if(wave)return {id:'socWave',friend:wave,label:wave.name+' · 听 TA 说'}
      const selected=s.social.focus
      const person=selected!=null&&peers.find(v=>v.uid===selected&&v.active&&v.root?.visible&&dist(player,v.root.position)<2.86)
      if(person&&!s.sideGuide&&(!room||!room.transit?.auto)&&(!district()||room||!district().closest(player,2.12)))return {id:'socPeer',friend:person,label:person.name+' · 交谈'}
      if(room&&!room.transit?.stair&&!room.transit?.ride){
        const v=peers.find(v=>v.active&&v.root?.visible&&dist(player,v.root.position)<1.91)
        if(v&&!(room.connected?room.nearest():room.spots.some(q=>dist(player,q)<q.rad)))return {id:'socPeer',friend:v,label:'与'+v.name+'交谈'}
      }
    }
    if(room?.connected)return room.nearest()
    if(room){
      const list=room.spots.filter(p=>dist(p,player)<=p.rad&&(p.key!=='table'||!!s.meal))
      const wanted=roomKey(room)
      const score=p=>dist(p,player)-(p.key===wanted?.94:0)
      const a=list.sort((a,b)=>score(a)-score(b))[0]
      return a&&{id:room.kind,point:a,label:a.label}
    }
    if(district()){
      if(lap)return null
      const campus=district(),near=campus.closest(player,3.453)
      const guided=sides.guideTarget(campus)
      if(guided&&dist(player,guided)<.86){
        const v=campus.cast[s.sideGuide.i]
        return {id:'campusPeer',friend:v,label:'与'+v.name+'交谈 · 支线'}
      }
      if(stage(s,campus)===1&&dist(player,campus.entry)<3.5)return {id:'fieldwork',label:'委托 · '+campus.school.errand.title}
      let candidate=null,range=2.65
      for(const peer of campus.crowd){
        if(!peer.root?.visible||!peer.active)continue
        const d=dist(peer.root.position,player)-(peer.host&&peer.data?.welcome?.95:0)
        if(d<range){candidate=peer;range=d}
      }
      if(candidate&&(!near||dist(player,near)>range+.38))return {id:'campusPeer',friend:candidate,label:'与'+candidate.name+'交谈'+(candidate.host?' · 委托':candidate.slot!=null?' · 支线':'')}
      if(near)return {id:'site',door:near,label:(near.kind==='sports'?'开始跑步':'进入 · '+shortName(near.name,12))}
      return null
    }
    const park=stops.find(a=>dist(a,player)<4.9)
    if(park)return {id:'park',park,label:park.school+' · 休息'}
    const site=atLot(player.x,player.z)
    if(site&&dist(site,player)<5.4)return {id:'visit',site,label:(s.visited.includes(site.id)?'查看':'打卡')+' · '+site.name}
    const stand=tours.find(a=>!a.room&&dist(a,player)<2.42)
    if(stand&&(!s.job||s.tour===stand.id))return {id:'tour',stand,label:'集章 · '+stand.name}
    const priorities=[routeKey(),...locKeys]
    const id=priorities.find(k=>places[k]&&dist(player,places[k])<3.55)
    let d=2.58,friend=null
    for(const a of crowd){
      if(!a.root?.visible||!a.active)continue
      const n=dist(player,a.root.position)
      if(n<d){d=n;friend=a}
    }
    if(id&&(id===routeKey()||!friend||dist(player,places[id])<d+.45)){
      return {id,label:s.job?.place===id?'交付咖啡':roomAt(id)?'进入'+places[id].name:places[id].label}
    }
    return friend?{id:'npc',label:'与'+friend.name+'交谈',friend}:null
  }
  function open(id,title,line,i,html,cls=''){
    social.cleanup();sides.cleanup();api.stop()
    menu=id;ui.panel(title,line,i,html,cls)
  }
  function close(){
    social.cleanup();sides.cleanup();ui.hide();menu='';api.stop();api.persist()
  }
  function fail(msg){tone(s,'bad');ui.toast(msg,'flag')}
  function pay(v){
    if(s.cash<v){fail('零钱不足，可以去半日咖啡兼职');return false}
    s.cash-=v;return true
  }
  function showResult(title,msg,ico='check'){
    open('result',title,dateOf(s),ico,note(msg)+major('close','继续校园生活','play'))
    api.persist()
  }
  function stats({energy=0,food=0,rep=0,credits=0,cash=0,mins=0}={}){
    s.energy=clamp(s.energy+energy,0,100)
    s.food=clamp(s.food+food,0,100)
    s.cash+=cash;s.rep+=rep;s.credits+=credits
    s.weekCredits+=credits;s.weekRep+=rep
    s.minutes+=mins
  }
  function progress(id) {
    if(s.nav===id)s.nav=null
    if(activeStory()?.[0]!==id)return ''
    s.step++;s.nav=null;s.cash+=20
    return `<div class="success">${icon('flag',17)}${activeStory()?'主线完成　+ ¥ 20　·　下一站 '+places[activeStory()[0]].name:'全部主线完成　+ ¥ 20　·　开启自由生活'}</div>`
  }
  function finish(id,title,desc,changes){
    stats(changes)
    const next=progress(id)
    if(api.room())doneHere=true
    tone(s,'good')
    if(s.minutes>=1440){sleep(true,desc+next);return}
    if(next||id==='hall'){
      showResult(title,desc+next,places[id]?.icon||'check')
    }else {
      close();ui.toast(desc,places[id]?.icon||'check')
    }
    api.persist()
  }
  function sleep(late=false,previous=''){
    const weekend=s.day%7===0
    let text=previous+`<div class="report"><span>${weekday(s.day)}结束</span><b>累计 ${s.credits} 学分 · ${s.rep} 人气</b></div>`
    if(weekend){
      const prize=(s.weekCredits>=15?150:0)+(s.weekRep>=30?100:0)
      text+=note(`本周获得 ${s.weekCredits} 学分、${s.weekRep} 人气。周末奖励 ¥ ${prize}。`)
      s.cash+=prize;s.weekCredits=0;s.weekRep=0
    }
    if(s.job)text+=note('未完成的计时活动已结束。')
    s.day++;s.attended=false;s.studied=0;s.joined=false;s.talked=[];s.job=null
    s.minutes=480;s.energy=100;s.food=Math.max(40,s.food-18)
    if(s.ride)api.ride(false)
    lap=null
    if(!api.room()?.ctx||api.room().kind!=='dorm')api.home()
    s.nav=null;s.destination=null;doneHere=true
    text+=note('睡了个好觉，精力已恢复。今天的课是「'+course()[0]+'」。')
    if(!late)text+=progress('dorm')
    showResult(late?'已到午夜，自动回寝':'早安，'+(district()?.school.school||'地球oline'),text,'sun')
  }
  function phone(){
    const badges=[['学分',s.credits,'cap'],['人气',s.rep,'star'],['好友',s.contacts.length,'users'],['送单',s.deliveries,'coffee']]
    open('phone','校园手机',dateOf(s),'phone',
      `<div class="student"><small>地球oline　·　大一学生</small><b>${s.club||'暂未加入社团'}</b><div>${badges.map(([k,v,i])=>`<span>${icon(i,19)}<strong>${v}</strong>${k}</span>`).join('')}</div></div>`+
      `<div class="vitals">${tag('bolt','精力 '+Math.ceil(s.energy))}${tag('food','饱腹 '+Math.ceil(s.food))}${tag('cash','¥ '+s.cash)}</div>`+
      button('socFeed','校园朋友圈','U','users')+
      button('socCalendar','我的约定',s.social.bookings.length+' 项','clock')+
      button('side','楼间故事 · 人物关系',completed(s)+' / 159　K','users')+
      button('tasks','任务与周目标',activeStory()?.[1]||'自由生活','flag')+
      button('errand','同学委托',rollCall(s)+' / 53','users')+
      button('trophies','纪念品册',rollCall(s)+' 枚','star')+
      (district()?button('district',district().school.short+'校内地图','M','map'):'')+
      button('electives','院系选修课',s.electives.length+' / 53','cap')+
      button('passport','校园护照',s.stamps.length+' / 11','star')+
      button('atlas','楼群总图',s.visited.length+' / 53','map')+
      button('map','校园地图',places[routeKey()]?.name||'自由探索','map')+
      button('timetable','本周课表',course()[0]+' · '+(s.attended?'已上课':'待上课'),'book')+
      button('bag','随身背包',(s.snacks+s.drinks)+' 件物品','bag')+
      button('help','操作说明','H','help'))
  }
  function timetable(){
    open('timetable','本周课表',dateOf(s),'book',
      note('每天在致远楼上一节课。09:00 前签到加 2 人气，迟到仍可补课。答对得 3 学分，答错得 1 学分。')+
      courses.map(([name],i)=>`<div class="line ${i===(s.day-1)%7?'current':''}">${days[i]}<b>${name}</b><span>${i===(s.day-1)%7&&s.attended?'已完成':'08:30　致远楼'}</span></div>`).join('')+
      major('nav-hall','导航到致远楼','pin'))
  }
  function tasks(){
    const list=missions.map(([id,title,desc],i)=>`<button class="step ${i<s.step?'done':i===s.step?'current':''}" data-do="view-${id}"><b>${i<s.step?icon('check',16):String(i+1).padStart(2,'0')}</b><span>${title}</span><small>${places[id].name}</small>${icon('right',15)}</button>`).join('')
    open('tasks','任务与周目标','地球oline　·　新生周','flag',
      button('side','楼间故事 · 人物关系',completed(s)+' / 159　K','users')+
      button('errand',district()?district().school.errand.title:'同学委托',rollCall(s)+' / 53　J','users')+
      (s.job?button('cancelJob','放弃计时活动',goal()[1],'close'):'')+
      `<div class="vitals">${tag('cap',`本周学分 ${s.weekCredits} / 15`)}${tag('star',`本周人气 ${s.weekRep} / 30`)}</div>`+
      note('每周日结算，学分达标奖 ¥ 150，人气达标奖 ¥ 100。')+
      heading('新生主线　'+s.step+' / 8')+list+
      (s.nav||tours[s.tour]||destinations[s.destination]?major('resume','恢复主线导航','aim'):major('close','继续游戏','play')))
  }
  function bag(){
    open('bag','随身背包','地球oline　·　物品','bag',
      `<div class="vitals">${tag('bolt','精力 '+Math.ceil(s.energy))}${tag('food','饱腹 '+Math.ceil(s.food))}${tag('cash','¥ '+s.cash)}</div>`+
      button('snack','三明治 × '+s.snacks,'饱腹 +35','food')+
      button('drink','柠檬汽水 × '+s.drinks,'精力 +35','bolt')+
      button('nav-shop','前往校园超市','补充物品','bag')+
      heading('随身装备')+
      button('nav-dorm',jacketNames[s.outfit]+'棒球服','回宿舍换装','shirt')+
      button('ride','共享电动车',s.ride?'下车':'免费召回并骑车','bike'))
  }
  function openMap(id){
    selected=id&&places[id]?id:routeKey()||'hall'
    const p=places[selected]
    open('map','校园地图','地球oline　·　'+weekday(s.day)+' '+hhmm(s.minutes),'map',
      `<div class="mapbody"><div class="bigmap"><canvas id="mapCanvas" width="1180" height="1180"></canvas><span>↑ N</span></div><div class="mapoptions"><div class="maplist">${locKeys.map(k=>{
        const a=places[k]
        return `<button class="place ${selected===k?'current':''}" data-do="view-${k}"><span style="color:${a.color}">${icon(a.icon,18)}</span>${a.name}<small>${Math.round(dist(campusPosition(),a))} m</small></button>`
      }).join('')}</div><div class="sub">${p.name}　·　${p.sub}</div>${major('nav-'+selected,'导航至'+p.name,'pin')}<button class="textbtn" data-do="atlas">${icon('map',16)} 展开楼群总图　V</button>${s.nav||tours[s.tour]||destinations[s.destination]?`<button class="textbtn" data-do="resume">恢复主线导航</button>`:''}</div></div>`,'mapPanel')
    const canvas=$('mapCanvas')
    ui.map.full(canvas,campusPosition(),api.yaw(),p,s.ride?null:bike.position)
    const options=canvas.closest('.mapbody').querySelector('.maplist')
    const active=options.querySelector('.current')
    options.scrollTop=Math.max(0,active.offsetTop-options.clientHeight*.5)
    canvas.onclick=e=>{
      const r=canvas.getBoundingClientRect(),at={x:(e.clientX-r.x)/r.width*202-101,z:(e.clientY-r.y)/r.height*202-97}
      const key=locKeys.find(k=>dist(at,places[k])<8)
      if(key)openMap(key)
    }
  }
  function pause(){
    const stored=api.persist()
    open('pause','游戏暂停',dateOf(s),'pause',major('close','继续游戏','play')+
      button('help','操作说明','H','help')+
      button('language','语言设置',isEnglish?'English':'简体中文','book')+
      button('audio','游戏音效',s.muted?'关':'开',s.muted?'muted':'sound')+
      button('full','全屏显示',document.fullscreenElement?'退出':'进入','expand')+
      button('home','回到宿舍','卡住时使用','home')+
      button('restart','重新开始','清除当前进度','restart')+note(stored?'进度已保存在本机浏览器。':'当前浏览器禁止本地存储，离开后进度会丢失。'))
  }
  function help(){
    open('help','操作说明','校园风云　·　CAMPUS RUSH','help',
      instructions.map(([k,t])=>`<div class="instruction">${keycap(k)}<span>${t}</span></div>`).join('')+
      note('新生主线按顺序结算，每步奖励 ¥ 20。自由探索期间可随时按 M 改道。菜单打开时游戏时间暂停，午夜自动回寝。')+
      major('close','知道了'))
  }

  function interact(){
    near=closest()
    if(!near){ui.toast('靠近建筑入口或同学，再按 E 互动','pin');return}
    const id=near.id,p=places[id]
    if(id==='socStart'){social.action('socStart');return}
    if(id==='socWave'){social.action('socLetter:'+social.incoming(near.friend.uid).id);return}
    if(id==='socPeer'){s.social.focus=null;social.profile(near.friend.uid);return}
    if(id==='fieldwork'){board.field();return}
    if(id==='campusPeer'){
      const campus=district(),v=near.friend,n=stage(s,campus),e=campus.school.errand
      if(v.home!==campus.id||v.data?.pair||v.data?.appointment){social.profile(v.uid);return}
      if(v.slot!=null){sides.encounter(v.slot);return}
      if(v.host){board.describe();return}
      person=v
      const chatted=s.talked.includes(v.id)
      open('npc',v.name,campus.school.school+' · '+campus.academic.faculty,'users',
        note('“'+schoolmate(campus,v.i,n)+'”')+
        button('socPerson:'+v.uid,'认识'+v.name,'课表 · 关系 · 邀约','users')+
        button('side',chapters[campus.id].theme,'其他同学','users')+
        button('errand',n===4?'看看纪念品':e.host+'的委托',e.title,'flag')+
        (!chatted?button('talk','聊聊校园生活','人气 +2','users')+button('treat','请喝咖啡　¥ 12','人气 +5','coffee'):note('今天已经聊过，明天再见。'))+
        button('close','回头见','','right'))
      return
    }
    if(id==='site'){
      if(near.door.kind==='sports'){
        open('athletic','田径场',district().school.school,'ball',note('沿跑道依次通过八个金色标记，计时到回到起点为止。跑完奖励 4 人气。')+
          note(s.records[s.campusId]?'本校最好成绩 '+s.records[s.campusId].toFixed(1)+' 秒。':'可在校内地图结束计时。')+major('jog','慢跑一圈','play'));return
      }
      doneHere=false
      api.enterCampusDoor(near.door)
      return
    }
    if(id==='park'){
      open('park',near.park.school,'楼群　·　公园休息点','leaf',
        note('歇一会儿，看看沿途风景。')+button('parkRest','休息 20 分钟','精力 +20','leaf')+button('atlas','继续选下一站','V','map'))
      return
    }
    if(id==='visit'){landmarkCard(near.site);return}
    if(id==='tour'){tourPage(near.stand,true);return}
    if(api.room()){
      insideSpot=near.point
      if(insideSpot.key==='water'){
        stats({mins:3,energy:3});ui.toast('喝了杯水，精力 +3','coffee');return
      }
      if(insideSpot.key==='laundry'){
        stats({mins:25});ui.toast('洗衣结束 · 衣物已经收好','shirt');return
      }
      if(insideSpot.key==='relax'){
        stats({mins:15,energy:15});ui.toast('休息片刻，精力 +15','leaf');return
      }
      if(insideSpot.key==='floors'){floors();return}
      if(insideSpot.key==='observatory'){
        open('bell','钟楼 · 薯塔',sites[24].school+'　·　钟塔广场','star',
          note('钟楼在校园中轴西端，14 层弧形挑檐向上收拢。登上观景层，沿百万大道望向图书馆和教学区。')+
          major('lookout','登塔俯瞰','expand')+button('floors','参观其他楼层','L','right')+button('elective','数据科学小课','广场客流','cap'))
        return
      }
      if(insideSpot.key==='course'||(insideSpot.key==='class'&&api.room().elective)){
        elective();return
      }
      switch(insideSpot.key){
        case 'exit':api.leave();return
        case 'schedule':timetable();return
        case 'bag':bag();return
        case 'wardrobe':act('outfit');return
        case 'study':
          if(linked('study')||sides.wants('study')){
            open('library',sides.wants('study')?'支线自习':'委托自习',sides.wants('study')?chapters[district().id].theme:district().school.errand.title,'book',note('整理现场记录，用时 20 分钟。委托自习不消耗普通自习次数。')+major('errandStudy','整理记录','book'));return
          }
          open('library','安静自习',api.room().name,'book',note(s.studied>=2?'今天已自习两次，明天再来。':'花 60 分钟专心自习，获得 1 学分。需要 15 精力。')+(s.studied>=2?button('close','收起书本'):button('study','开始学习','精力 −15','book')));return
        case 'stamp':tourPage(tours.find(a=>a.room===api.room().id),true);return
        case 'table':{
          if(!s.meal)return
          const special=s.meal==='eat4',served=s.mealCampus
          const [,name,,food,energy,mins]=special?[null,sites[served]?.errand.dish||'本校特餐',0,56,14,25]:shopItems.find(item=>item[0]===s.meal)
          api.perform(insideSpot,'eat','享用'+name,()=>{
            s.meal=null;s.mealCampus=null;finish('food','吃饱了',`${name}　饱腹 +${food}　精力 +${energy}`,{energy,food,mins})
            if(special&&served===district()?.id)did('meal')
          });return
        }
        case 'coffee':
          open('coffee','靠窗的座位',api.room().name,'coffee',note(district()?.school.quip||'课间喝一杯，回点精力。')+(!district()?(s.job?button('cancelJob','放弃当前计时活动','','close'):button('job','接受配送兼职','¥ 36 ~ 54','bike')):'')+button('buyCoffee',coffeePrice()===0?'同学请喝拿铁':'拿铁　¥ '+coffeePrice(),'精力 +28','coffee'));return
      }
    }else if(roomAt(id)&&s.job?.place!==id){
      if(s.job?.kind==='race'){fail('骑行赛期间不能进楼');return}
      doneHere=false
      api.enter(id);return
    }
    if(id==='npc'){
      person=near.friend
      const known=s.talked.includes(person.id)
      open('npc',person.name,s.contacts.includes(person.id)?'校园好友':'地球oline　·　同学','users',note('“'+person.note+'”')+
        button('socPerson:'+person.id,'认识'+person.name,'课表 · 关系 · 邀约','users')+
        (sites[person.campusId]?button('request:'+person.campusId,sites[person.campusId].school,sites[person.campusId].errand.title,'flag'):'')+
        (!known?button('talk','聊聊校园生活','人气 +2','users')+button('treat','请喝咖啡　¥ 12','人气 +5','coffee'):note('今天已经聊过了，明天再见！'))+
        button('close','回头见','','right'))
      return
    }
    if(s.job?.place===id){
      const wage=36+Math.ceil(s.job.left*.2)
      s.job=null;s.deliveries++
      finish('cafe','咖啡准时送达',`配送完成　+ ¥ ${wage}　人气 +3`,{cash:wage,rep:3,mins:24,energy:-6})
      return
    }
    const at=(text,buttons)=>open(id,p.name,dateOf(s),p.icon,note(text)+buttons)
    switch(id){
      case 'ring':tourPage(tours[7],true);break
      case 'hall': {
        const [subject,question,answers]=course()
        if(s.attended){at('今天的'+subject+'课已经结束。明天是'+courses[s.day%7][0]+'，记得 09:00 前到。',button('timetable','查看本周课表','','book')+button('nav-library','去图书馆自习','','book'));break}
        open('hall',subject+' · 随堂测验',`${api.room().building}　·　90 分钟　·　${s.minutes<=540?'准时签到':'课后补课'}`,'cap',
          note(question)+answers.map((t,i)=>button('answer'+i,String.fromCharCode(65+i)+'　'+t,'','')).join('')+note('参与获得 1 学分，答对共得 3 学分。'))
        break
      }
      case 'food':
        if(s.meal){ui.toast('已打好饭，去蓝色座椅旁吃饭','food');return}
        at('当前饱腹 '+Math.ceil(s.food)+'。先在窗口取餐，再到金圈旁按 E 坐下吃饭。',
          menuFood().map(([action,name,price,food,energy])=>button(action,(action==='eat4'?'本楼限定 · ':'')+name+(price?'　¥ '+price:'　免费'),`饱腹 +${food}　精力 +${energy}`,'food')).join(''))
        break
      case 'library':
        at(s.studied>=2?'今天的自习已经完成，明天再来吧。':'这里很安静。每天可自习两次，每次获得 1 学分。需要至少 15 精力。',
          s.studied>=2?button('close','离开图书馆'):button('study','专注学习 60 分钟','精力 −15','book'))
        break
      case 'dorm':
        at('已修 '+s.credits+' 学分。上床休息可以补充精力，衣柜在门边。',button('sleep','睡到明天 08:00','精力回满','moon')+button('nap','小睡 1 小时','精力 +35','bolt'))
        break
      case 'club':
        at(s.club?'你是'+s.club+'的成员。每天可以参加一次社团活动。':'今天是招新日。选一个社团认识新朋友，入社后可以每天参加活动。',
          s.club?(s.joined?button('close','今天已参加过活动'):button('clubEvent','参加'+s.club+'活动','人气 +8','users')):clubNames.map((n,i)=>button('join'+i,'加入'+n,'人气 +10','users')).join(''))
        break
      case 'cafe':
        if(district()){at('校园咖啡吧 · 课间休息',button('buyCoffee','喝杯拿铁　¥ 12','精力 +28','coffee'));break}
        at('店长正在找人送咖啡。接单后在 90 秒内送到指定地点，按 E 交付。越快送到，小费越多。',(!s.job?button('job','接受配送兼职','¥ 36 ~ 54','bike'):button('cancelJob','放弃当前计时活动','','close'))+button('buyCoffee','喝杯拿铁　¥ 12','精力 +28','coffee'))
        break
      case 'shop':
        at('随身物品可以在背包里使用。当前零钱 ¥ '+s.cash+'。',button('buySnack','三明治　¥ 10','饱腹 +35','food')+button('buyDrink',linked('drink')?'委托补给 · 柠檬汽水　免费':'柠檬汽水　¥ 8','精力 +35','bolt')+button('bag','查看背包','B','bag'))
        break
      case 'lake':
        at('湖面倒映着钟楼，长椅上落满了银杏叶。坐一会儿，听听风声。',button('lakeRest','休息 30 分钟','精力 +26','leaf'))
        break
      case 'gym':
        at('在指针进入绿色区间时按空格，或点击「出手」。每次投篮消耗 4 精力，命中可获得 5 人气。',button('shoot','开始投篮','Space','ball'))
        break
      case 'gate':
        at('从南校门出发，在 75 秒内依次骑过 7 个光圈。完成奖励 ¥ 60。'+(s.best?' 个人最佳 '+s.best.toFixed(1)+' 秒。':''),!s.job?button('race','开始校园骑行赛','7 个检查点','bike'):button('cancelJob','放弃当前计时活动','','close'))
        break
    }
  }
  function passport(){
    const list=tours.map(a=>`<button class="tourTile ${s.stamps.includes(a.id)?'visited':''}" data-do="tour-${a.id}">
      <b>${s.stamps.includes(a.id)?icon('check',20):tourNumber(a.id)}</b>
      <span>${a.name}<small>${a.room?places[a.room].name+'内':'校园户外'} · ${a.schools.length} 所</small></span>${icon('right',16)}</button>`).join('')
    open('passport','校园护照','地球oline漫游季　·　53 楼趣闻','book',
      button('atlas','楼群建筑巡游',s.visited.length+' / 53','map')+
      `<div class="passportHead"><strong>${s.stamps.length} / 11</strong><span>在红色印台答对趣题，收集印章<br>每站 +3 人气，集齐另奖 ¥ 168</span></div><div class="tourGrid">${list}</div>`+
      (tours[s.tour]?button('resume','结束集章导航','回到主线','flag'):'')+
      note('选一站查看校园趣闻与路线。楼名取自校园梗和原创段子。'),'passportPanel')
  }
  function tourPage(a,here=false){
    if(!a)return
    const collected=s.stamps.includes(a.id)
    const facts=a.schools.map(([n,t])=>`<div class="school"><b>${n}</b><span>${t}</span></div>`).join('')
    const interactive=here&&!collected?heading(a.q)+a.answers.map((t,i)=>button('stamp-'+a.id+'-'+i,t,'','')).join(''):
      (collected?`<div class="joke">${a.story}</div>`:'')+(!here?major('trace-'+a.id,'导航去'+(a.room?places[a.room].name:a.name),'pin'):'')
    open('tour',a.name,'地球oline漫游季　/　'+tourNumber(a.id)+(collected?'　已盖章':''),'star',
      `<div class="schoolList">${facts}</div>`+interactive+
      (a.id===7?button('nav-ring','去北区看学术环与双塔','建筑展','pin'):'')+
      button('passport','查看全部站点','P','book'),'tourPanel')
  }
  function openAtlas(id){
    atlasView(open,ui,s,campusPosition(),id??s.campusId??undefined,()=>openMap())
  }
  function landmarkCard(a){
    const first=!s.visited.includes(a.id)
    if(first)s.visited.push(a.id)
    const district=regions[a.district][2]
    const count=district.filter(k=>s.visited.includes(k)).length
    const bonus=first?10+(district.length===count?65:0)+(s.visited.length===53?530:0):0
    if(first){stats({rep:2,cash:bonus});tone(s,'good')}
    if(s.destination===a.id)s.destination=null
    api.persist()
    const next=district.find(k=>!s.visited.includes(k))??sites.find(p=>!s.visited.includes(p.id))?.id
    open('landmark',a.school,a.region+'　·　'+a.no+' / 53','flag',
      heading(a.name+' · '+academics[a.id].faculty)+note(details[a.id])+`<div class="joke">“${a.quip}”</div>`+
      (first?`<div class="success">${icon('check',17)}首次到访　+ ¥ ${bonus}　人气 +2</div>`:'')+
      `<div class="vitals">${tag('map',a.region+' '+count+' / '+district.length)}${tag('flag','到访 '+s.visited.length+' / 53')}</div>`+
      button('sideVisit:'+a.id,chapters[a.id].theme,'三人支线','users')+
      button('request:'+a.id,'同学委托',a.errand.title,'users')+
      major('university:'+a.id,'进入楼区 · '+academics[a.id].major,'cap')+button('vista-'+a.id,'环视建筑','C','expand')+
      (next!=null?button('way-'+next,'导航去下一站',sites[next].school,'pin'):'')+
      button('atlas','楼群总图','V','map'))
  }
  function runAtSpot(pose,label,process){
    const point=insideSpot
    close();api.perform(point,pose,label,process)
  }
  function floors(){
    const ctx=api.room()?.ctx
    if(!ctx){ui.toast('在校区的楼内按 L 选择楼层','right');return}
    if(api.room().connected){
      if(api.room().transit.stair){ui.toast('请先走完这段楼梯','right');return}
      directoryView(open,api.room(),player,api.yaw());return
    }
    open('floors',shortName(ctx.door.name,14),ctx.plan.school.school+'　·　楼层导览','home',
      api.floorsOf(ctx.door).map(f=>button('level:'+f.floor,f.floor+'F　'+f.roomName,f.floor===ctx.floor?'当前楼层':'前往',f.floor===ctx.floor?'check':'right')).join('')+
      major('outside','返回楼外','flag'))
  }
  function elective(){
    const p=district(),a=p.academic
    open('lesson',a.title,p.school.short+'　·　'+a.faculty,'cap',
      (stage(s,p)===3?note(p.school.errand.host+'等你的答案 · '+p.school.errand.title):'')+
      note(a.q)+a.choices.map((q,i)=>button('quiz:'+i,String.fromCharCode(65+i)+'　'+q,'','')).join('')+
      note(s.electives.includes(p.id)?'已获得学分，可以重温本课。':'首次答对可获 2 学分与 ¥ 15 校际奖学金。'))
  }
  function directory(){
    open('electives','院系选修课',s.electives.length+' / 53　·　选择楼区前往特色学院','cap',
      sites.map(a=>button('studytrip:'+a.id,a.short+' · '+academics[a.id].major,s.electives.includes(a.id)?'已修读':'去上课',s.electives.includes(a.id)?'check':'book')).join(''))
  }
  function detailMap(){
    const p=district()
    if(!p)return
    schoolMap(open,p,api.room()?.ctx?.door||player,api.yaw(),p.spots[s.campusAim]||api.room()?.ctx?.door)
    if(lap)$('chosenCampus').insertAdjacentHTML('beforeend',button('stopjog','结束校园跑','','close'))
  }
  function campusActions(cmd){
    const [action,num]=cmd.split(':'),i=Number(num),p=district()
    const house=api.room()
    if(house?.connected){
      if(cmd==='eye'){house.eye=!house.eye;return true}
      if(cmd==='guide'){
        if(!menu){
          if(!house.transit.auto&&house.ctx.stamp&&tours[s.tour]?.room===house.id&&house.ctx.floor===1)house.leadTo(nearestSpot(house,'stamp'))
          else house.followTarget()
        }
        return true
      }
      if(action==='level'){
        close()
        if(i===house.ctx.floor)house.walkToLift()
        else house.ride(i)
        return true
      }
      if(cmd==='up'||cmd==='down'){
        if((cmd==='up'&&house.ctx.floor>=house.spec.levelCount)||(cmd==='down'&&house.ctx.floor<=1)){
          fail(cmd==='up'?'已经到顶层':'已经在一层');return true
        }
        close();house.followTarget(cmd);return true
      }
      if(action==='direct'||action==='escort'){
        const zone=Number(cmd.split(':')[2])
        close()
        if(i!==house.ctx.floor)house.ride(i,zone,action==='escort')
        else house.selectRoom(zone,action==='escort')
        return true
      }
    }
    if(action==='university'||action==='studytrip'){
      if(!s.job)s.sideGuide=null
      if(s.job){fail('请先完成计时活动，或在任务中放弃');return true}
      if(!sites[i])return true
      lap=null;close()
      doneHere=false
      if(!s.visited.includes(i)){
        s.visited.push(i)
        stats({rep:2,cash:10+(regions[sites[i].district][2].every(k=>s.visited.includes(k))?65:0)+(s.visited.length===53?530:0)})
      }
      api.openSchool(i)
      if(action==='studytrip')api.goToSpot(district().selected.dept)
      api.persist();return true
    }
    if(cmd==='district'||(p&&cmd==='map')){
      if(menu==='campusMap'){close();return true}
      if(p)detailMap()
      else{
        const a=atLot(campusPosition().x,campusPosition().z)
        if(a&&!api.room()&&dist(a,player)<74)return campusActions('university:'+a.id)
        openAtlas(24)
      }
      return true
    }
    if(cmd==='electives'){directory();return true}
    if(cmd==='aerial'){
      if(!p){openAtlas();return true}
      close();if(api.room())api.leave()
      api.aerial();return true
    }
    if(cmd==='floors'){if(menu==='floors')close();else floors();return true}
    if(cmd==='outside'){close();api.leave();return true}
    if(!p)return false
    if(cmd==='elective'){elective();return true}
    if(action==='quiz'&&menu==='lesson'){
      const a=p.academic,pass=i===a.at,first=!s.electives.includes(p.id)
      const earn=pass&&first
      runAtSpot('sit',a.major+' · '+a.title,()=>{
        if(earn)s.electives.push(p.id)
        stats({credits:earn?2:0,cash:earn?15:0,energy:first?-4:0,mins:first?35:0})
        if(pass&&board.submit()){board.describe();return}
        showResult(pass?'回答正确':'再想一想',a.why+(earn?'<div class="success">获得 2 学分　+ ¥ 15</div>':pass?' 本校学分已领取。':' 回到互动点可以重试。'),'cap')
      });return true
    }
    if(action==='level'&&api.room()?.ctx){
      const old=api.room().ctx.door;close();doneHere=false;api.enterCampusDoor(old,i);return true
    }
    if(cmd==='leaveSchool'){lap=null;close();api.travel(p.school);s.destination=null;api.persist();return true}
    if(cmd==='lookout'){close();if(api.room())api.leave();api.schoolVista(true);return true}
    if(cmd==='panorama'&&!api.room()){close();api.schoolVista(false);return true}
    if(action==='choose'||action==='walk'){
      if(!p.spots[i])return true
      lap=null;close();if(api.room())api.leave()
      doneHere=false;s.sideGuide=null;s.campusAim=i
      if(action==='walk')api.goToSpot(p.spots[i])
      api.persist();return true
    }
    if(cmd==='jog'){
      close();api.goToSpot(p.selected.sports);lap={i:1,seconds:0};s.campusAim=null;return true
    }
    if(cmd==='stopjog'){lap=null;close();return true}
    if(lap&&cmd==='ride'){fail('跑步计时中，请先在校内地图结束跑步');return true}
    return false
  }
  function act(cmd){
    if(!cmd)return
    if(api.room()?.connected&&api.room().transit.ride)return
    if(api.viewing()){api.endVista();if(!cmd.startsWith('walk:'))return}
    if(api.busy()){if(cmd==='skip')api.completeAction();return}
    if(api.shooting()){api.shotInput(cmd);return}
    if(cmd==='language'){
      open('language','语言设置',isEnglish?'EarthOline · Settings':'地球oline · 设置','book',
       '<div class="languageChoices" translate="no">'+
       button('lang-en','English',isEnglish?'Selected':'English',isEnglish?'check':'book')+
       button('lang-zh','简体中文',!isEnglish?'当前语言':'Chinese',!isEnglish?'check':'book')+'</div>'+
       note(isEnglish?'Changing language saves your progress and reloads the game.':'切换语言会保存当前进度并重新载入游戏。'))
      return
    }
    if(cmd==='lang-en'||cmd==='lang-zh'){
      const selected=cmd.slice(5)
      if(isEnglish===(selected==='en')){close();return}
      if(!selectLanguage(selected,api.persist))fail(isEnglish?'Save failed. Your language has not changed.':'存档失败，语言未切换。')
      return
    }
    if(social.action(cmd))return
    if(sides.action(cmd))return
    if(board.action(cmd))return
    if(campusActions(cmd))return
    if(cmd==='atlas'){if(menu==='atlas')close();else openAtlas();return}
    if(cmd==='localmap'){openMap();return}
    if(cmd==='panorama'||cmd.startsWith('vista-')){
      const site=atLot(player.x,player.z)
      if(!site||api.room()){ui.toast('按 V 选择一栋楼，到地标广场后可环视建筑','map');return}
      if(s.job){fail('请先完成计时活动');return}
      close();api.vista(site);return
    }
    if(cmd.startsWith('way-')||cmd.startsWith('bus-')){
      if(s.job){fail('请先完成计时活动，或按 T 放弃');return}
      const home=cmd==='bus-home',a=home?null:destinations[Number(cmd.split('-')[1])]
      if(!home&&!a)return
      s.destination=a?.id??null;s.tour=null;s.nav=null;doneHere=false
      close()
      lap=null
      if(cmd.startsWith('bus-'))api.travel(a)
      else {if(district())api.travel(district().school);ui.toast('已导航至'+a.school,'pin')}
      api.persist();return
    }
    if(cmd==='leave'){if(!menu)api.leave();return}
    if(cmd==='passport'){if(menu==='passport')close();else passport();return}
    if(cmd.startsWith('tour-')){tourPage(tours[+cmd.slice(5)]);return}
    if(cmd.startsWith('trace-')){
      if(s.job){fail('计时活动中，完成后再集章');return}
      if(district()){lap=null;api.travel(null)}
      s.tour=+cmd.slice(6);s.nav=null;s.destination=null;doneHere=false
      close();ui.toast('集章导航 · '+tours[s.tour].name,'star');return
    }
    if(cmd.startsWith('stamp-')){
      const [,idx,ans]=cmd.split('-'),a=tours[+idx]
      if(!a||s.stamps.includes(a.id))return
      if(+ans!==a.right){fail('差一点，再想一想');return}
      s.stamps.push(a.id)
      const prize=s.stamps.length===tours.length?168:0
      stats({rep:3,cash:prize});tone(s,'good')
      if(a.id===s.tour)s.tour=null
      showResult(a.name+' · 已盖章',a.story+`<div class="success">人气 +3　·　${prize?'集齐印章！奖励 ¥ 168':'收集进度 '+s.stamps.length+' / 11'}</div>`,'star')
      return
    }
    if(cmd==='close'||(cmd===menu&&['bag','pause','phone','map','help','tasks'].includes(menu))){close();return}
    if(cmd==='ride'){if(menu)close();api.ride();return}
    if(cmd==='jump'){api.jump();return}
    tone(s)
    if(cmd==='use'){if(!menu)interact();return}
    if(cmd==='pause'){if(menu)close();else pause();return}
    if(cmd==='help'){help();return}
    if(cmd==='bag'){bag();return}
    if(cmd==='phone'){phone();return}
    if(cmd==='tasks'){tasks();return}
    if(cmd==='timetable'){timetable();return}
    if(cmd==='map'){
      if(menu==='atlas')close()
      else if(!oldCampus(campusPosition())||destinations[s.destination])openAtlas()
      else openMap()
      return
    }
    if(cmd.startsWith('view-')){openMap(cmd.slice(5));return}
    if(cmd.startsWith('nav-')){
      const k=cmd.slice(4)
      if(s.job){fail('计时活动中，请先完成或在任务中放弃');return}
      if(district()){lap=null;api.travel(null)}
      s.nav=k===activeStory()?.[0]?null:k;s.tour=null;s.destination=null;doneHere=false
      close();ui.toast('已导航至'+places[k].name,'pin');return
    }
    if(cmd==='resume'){s.nav=null;s.tour=null;s.destination=null;doneHere=!!api.room()&&api.room().id!==routeKey();close();return}
    if(!menu&&cmd!=='outfit')return
    if(cmd.startsWith('eat')){
      const option=menuFood().find(item=>item[0]===cmd)
      if(!option)return
      const [,name,price,food,energy,mins]=option
      if(!s.meal&&pay(price)){
        s.meal=cmd;s.mealCampus=district()?.id??null;doneHere=false;close()
        ui.toast('已取餐，去餐桌边按 E 吃饭','food')
      }
      return
    }
    if(cmd.startsWith('answer')){
      if(s.attended)return
      const [,,answers,ok,explain]=course(),right=+cmd.at(-1)===ok
      const rep=s.minutes<=540?2:0,credits=right?3:1
      runAtSpot('sit','正在上课 · '+course()[0],()=>{
        s.attended=true
        finish('hall',right?'回答正确！':'下次再接再厉',`正确答案是 ${answers[ok]}。${explain}<br><br>学分 +${credits}　人气 +${rep}　精力 −12`,{credits,rep,energy:-12,food:-14,mins:90})
      })
      return
    }
    if(cmd.startsWith('join')){
      s.club=clubNames[+cmd.at(-1)]
      finish('club','欢迎加入'+s.club,'交到了新朋友　人气 +10',{mins:35,rep:10,energy:-5});return
    }
    if(cmd.startsWith('wear')){
      s.outfit=+cmd.at(-1);api.outfit();close();if(district()&&s.outfit===district().id%6&&board.daily('wear'))return
      ui.toast('已换上'+jacketNames[s.outfit]+'棒球服','shirt');return
    }
    switch(cmd){
      case 'outfit':
        open('outfit','宿舍衣柜',linked('wear')?'委托需要 · '+jacketNames[district().id%6]:'选择棒球服颜色','shirt',
          jackets.map((c,i)=>`<button class="row" data-do="wear${i}"><i class="swatch" style="background:#${c.toString(16)}"></i><span>${jacketNames[i]}</span>${s.outfit===i?icon('check'):''}</button>`).join(''));break
      case 'talk':case 'treat':{
        const treat=cmd==='treat'
        if(treat&&!pay(12))break
        s.talked.push(person.id)
        const friend=!s.contacts.includes(person.id)
        if(friend)s.contacts.push(person.id)
        if(byUid.has(person.id)){adjust(s,person.id,treat?16:10);befriend(s,person.id)}
        finish('npc','认识新同学',`${friend?'新好友':'聊得开心'}　${person.name}　人气 +${treat?5:2}`,{rep:treat?5:2,mins:10});break
      }
      case 'nap':runAtSpot('sleep','午休一小时',()=>{stats({mins:60,energy:35,food:-4});api.persist();if(!did('nap'))ui.toast('小睡结束　精力 +35','bolt')});break
      case 'sleep':
        if(s.job)open('confirm','结束今天？','青禾宿舍','moon',note('睡觉会放弃当前计时活动。')+major('yesSleep','结束今天并睡觉','moon')+button('close','继续活动'))
        else runAtSpot('sleep','晚安，地球oline',()=>sleep())
        break
      case 'yesSleep':runAtSpot('sleep','晚安，地球oline',()=>sleep());break
      case 'parkRest':
        if(destinations[s.destination]?.park)s.destination=null
        finish('park','休息片刻','公园休息　精力 +20',{energy:20,mins:20});break
      case 'lakeRest':finish('lake','湖边散步','湖风很舒服　精力 +26',{energy:26,mins:30});break
      case 'errandStudy':
        if(linked('study')||sides.wants('study'))runAtSpot('sit','整理现场记录',()=>{stats({mins:20});did('study')});break
      case 'study':
        if(s.energy<15){fail('精力不足，去明镜湖休息或喝点饮料');break}
        runAtSpot('sit','专注学习中',()=>{s.studied++;const extra=perk(s,district(),1)?1:0;finish('library','自习完成','学分 +1　精力 −15'+(extra?'　人气 +1':''),{credits:1,rep:extra,mins:60,energy:-15,food:-8})});break
      case 'clubEvent':
        s.joined=true;finish('club','社团活动','社团活动完成　人气 +8',{mins:60,energy:-12,food:-8,rep:8});break
      case 'buyCoffee':
        if(pay(coffeePrice())){stats({energy:28,mins:10});runAtSpot('sit','咖啡时间',()=>{if(!did('coffee'))ui.toast('拿铁　精力 +28','coffee')})}break
      case 'snack':case 'drink':{
        const drink=cmd==='drink',key=drink?'drinks':'snacks',stat=drink?'energy':'food'
        if(s[key]<1){fail('已经用完，去校园超市补充吧');break}
        if(s[stat]>=100){fail('状态已满，留着之后再用吧');break}
        s[key]--;stats({[stat]:35});bag();ui.toast(drink?'精力 +35':'饱腹 +35',drink?'bolt':'food');break
      }
      case 'buySnack':case 'buyDrink':{
        const drink=cmd==='buyDrink'
        if((drink&&linked('drink'))||pay(drink?8:10)){s[drink?'drinks':'snacks']++;if(drink&&board.daily('drink'))break;interact();ui.toast('已放入背包','bag')}
        break
      }
      case 'job':
        s.job={kind:'delivery',place:['dorm','library','club','hall','shop','gym'][s.deliveries%6],left:90}
        s.nav=null;s.tour=null;s.destination=null;close();ui.toast('接单成功　请送往'+places[s.job.place].name+'门口','coffee');break
      case 'race':
        s.job={kind:'race',left:75,index:0};s.nav=null;s.tour=null;s.destination=null
        if(!s.ride)api.ride(true,true)
        api.faceNorth();close();ui.toast('出发！骑过前方光圈','bike');break
      case 'cancelJob':s.job=null;close();ui.toast('计时活动已取消','flag');break
      case 'shoot':
        if(s.energy<4){fail('精力不足，先休息一下');break}
        close();api.shoot();break
      case 'home':
        s.job=null
        if(s.ride)api.ride(false)
        lap=null;api.home();close();ui.toast('已返回宿舍','home');break
      case 'audio':s.muted=!s.muted;pause();break
      case 'full':{
        const result=document.fullscreenElement?document.exitFullscreen?.():document.documentElement.requestFullscreen?.()
        result?.then(pause).catch(()=>fail('浏览器不支持全屏，请试试 F11'))
        break
      }
      case 'restart':
        open('confirm','重新开始？','新生周　·　清除本地存档','restart',note('将清除目前的学分、零钱、任务和好友进度。此操作无法撤销。')+
          major('yesRestart','确认重开','restart')+button('close','保留进度，继续游戏'));break
      case 'yesRestart':api.restart();break
    }
    api.persist()
  }
  function shotResult(scored){
    if(scored)finish('gym','空心入网！','投篮命中　人气 +5',{rep:5,energy:-4,mins:10})
    else {
      stats({energy:-4,mins:5});tone(s,'bad')
      open('miss','差一点！','西区球场　·　投篮挑战','ball',note('指针滑进绿色区间时立即出手。')+major('shoot','再试一次','ball')+button('close','结束投篮'))
    }
  }
  let lastRoom=null
  function tick(dt,speed,running,now) {
    if(menu||api.shooting())return
    if(lastRoom!==api.room()){lastRoom=api.room();doneHere=false;insideSpot=null}
    if(s.started){
      const food=s.food
      s.minutes+=dt*.78
      s.food=Math.max(0,s.food-dt*(running?.115:.041))
      s.energy=clamp(s.energy-dt*(running?.69:!s.ride&&speed>.1?.046:0)+(speed<.1&&s.food>15?dt*.32:0),0,100)
      if(food>15&&s.food<=15)ui.toast('有点饿了，按 B 使用三明治','food')
    }
    social.tick()
    social.banter()
    if(s.minutes>=1440){sleep(true);return}
    if(s.job){
      const job=s.job
      job.left-=dt
      if(job.left<=0){s.job=null;fail(job.kind==='race'?'骑行超时，回南门可再试':'配送超时，回咖啡店可重新接单')}
      else if(job.kind==='race'&&s.ride&&dist(player,target())<4.9){
        job.index++
        if(job.index===checkpoints.length){
          const elapsed=75-job.left
          s.best=s.best?Math.min(elapsed,s.best):elapsed
          s.job=null
          finish('gate','骑行赛完成',`完成用时 ${elapsed.toFixed(1)} 秒　+ ¥ 60`,{cash:60,rep:6,mins:20})
        } else {tone(s,'good');ui.toast('通过检查点　'+job.index+' / '+checkpoints.length,'flag')}
      }
    }
    if(lap&&district()&&!api.room()){
      lap.seconds+=dt
      if(dist(player,district().field.goals[lap.i])<4.59){
        if(lap.i===0){
          s.records[s.campusId]=Math.min(s.records[s.campusId]||Infinity,lap.seconds)
          const elapsed=lap.seconds;lap=null
          stats({energy:-8,rep:4,mins:15});if(!did('jog'))showResult('校园跑完成','本圈 '+elapsed.toFixed(1)+' 秒　人气 +4','ball')
        }else{
          lap.i=(lap.i+1)%8;tone(s,'good')
        }
      }
    }
    near=closest()
    if(s.job?.kind==='race')near=null
  }
  $('ui').addEventListener('click',e=>{
    const b=e.target.closest('[data-do]')
    if(b){b.blur();act(b.dataset.do)}
    else if(e.target===$('shade'))act('close')
  })
  return {act,tick,goal,target,storyDoor,shotResult,openAtlas,paused:()=>!!menu,use:()=>near?.label||'',menu:()=>menu}
}
