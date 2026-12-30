import './localize-dom.js'
import * as T from 'three'
import {V, PI, TAU, clamp,lerp,turn,dist,Batch,releaseScene} from './mesh.js'
import {makeSky} from './sky.js'
import {campus as makeCity} from './world.js'
import {person,scooter} from './actors.js'
import {makeLife} from './life.js'
import {screen,$,keycap} from './screen.js'
import {gameplay} from './game.js'
import {load,save,fresh,tone} from './save.js'
import {places} from './data.js'
import {icon} from './icons.js'
import {roomAt,doorOutside,crossing} from './rooms.js'
import {makeBuilding} from './interiors.js'
import {listLevels} from './blueprint.js'
import {makeSchoolScene} from './school-world.js'
import {sites} from './atlas.js'
import {useTypes} from './school-plan.js'
import {initSocial,byUid} from './social-model.js'
import {positionAt} from './social-time.js'
import {refreshRoomLife} from './social-world.js'
import {createCompany} from './outing.js'
import {createMainPlan} from './main-plan.js'
import {makeRendezvous} from './shared-seats.js'
import {tours} from './tours.js'

function start(){
const canvas=$('world')
const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
if(import.meta.env.QA_MEMORY){
  window.qaLife=()=>({
    clock:s.minutes,day:s.day,id:campus?.id??53,door:room?.ctx?.door.i,floor:room?.ctx.floor,zone:room?.current?.index,
    trip:s.social.trip,companion:s.social.follow,party:s.social.party,positions:company.positions,position:company.position,attached:company.parent===(room?.scene||campus?.scene||scene),seated:company.seated,
    hero:hero.root.position,slide:room?.transit.slide,liftY:room?.transit.cabY,stair:!!room?.transit.stair,ride:!!room?.transit.ride,inCar:room?.inCar(),
    view:(room?.scene||campus?.scene||scene).uuid,focus:s.social.focus,
    students:(room?.students||campus?.crowd||life.crowd).filter(v=>v.active).map(v=>({uid:v.uid,name:v.name,slot:v.who?.slot,mode:v.mode,pose:v.pose,visible:v.root?.visible,x:v.x,z:v.z,y:v.elevation,floor:v.floor,title:v.data?.title,lift:v.data?.liftState,zone:v.data?.zone,bed:v.data?.bed})),
  })
  window.qaTime=m=>{s.minutes=m;updatePeople()}
  window.qaFreeze=on=>{s.started=!on}
  window.qaSetNear=(q)=>moveMeeting(q,!room)
  window.qaAct=cmd=>game.act(cmd)
  window.qaMemory=()=>({...renderer.info.memory,programs:renderer.info.programs.length})
  window.qaWalk=()=>({x:player.x,z:player.z,y:room?.elevation,yaw,heading,floor:room?.ctx?.floor,stairs:room?.spec?.stairs,lift:room?.spec?.cabin,room:room?.current?.name,auto:!!room?.transit?.auto,slide:room?.transit?.slide})
}
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
const scene=new T.Scene()
const camera=new T.PerspectiveCamera(59,1,.055,450)
const sky=makeSky(scene)
const world=makeCity(scene)
const s=load(),ui=screen(world)
initSocial(s)
const life=makeLife(scene,world,s)
const mainPlan=createMainPlan(world)
mainPlan.rendezvous=makeRendezvous(scene,mainPlan)
const company=createCompany(s,camera)
function showOuting(info){
  company.focus(info,room||{scene:campus?.scene||scene,elevation:0,spec:{id:campus?.id??53}})
  $('hud').hidden=true
}
function endOuting(){
  if(!company.framing)return
  company.end()
  $('hud').hidden=false
}
function moveMeeting(q,outside=true){
  stop();s.ride=false;vy=0;s.started=true
  player.set(q.x,0,q.z)
  if(!outside&&room)room.constrain(player)
  else if(campus)campus.constrain(player)
  else world.clampPos(player,.33)
  yaw=heading=(q.yaw||0)+(q.offset??(outside?.72:.28))
  pitch=.09;camDist=chase=outside?3.62:2.48
  transitionUntil=time+.69
  persist()
}
function updatePeople(){
  if(room)refreshRoomLife(room,s,campus,player,time,.01,true)
  else if(campus)campus.refreshPeople(player,time,.01)
  else life.main.update(player,time,.01)
}
function findMeeting(w){
  updatePeople()
  let v=(room?.students||campus?.crowd||life.crowd).find(a=>a.uid===w.uid&&a.active)
  if(!v?.spot)return false
  moveMeeting(v.spot,!room);updatePeople()
  return true
}
let hero=person(scene,0,s.outfit)
const bike=scooter(scene)
bike.position.set(s.bx,0,s.bz);bike.rotation.y=s.byaw
const player=V(s.x,0,s.z)
let yaw=s.yaw,heading=s.heading,pitch=.087,time=0,vy=0,walking=0,steer=0,run=false
let shot=null,drag=null,stick=null,hidden=false
const keys=new Set()
const joystick={x:0,z:0}
let room=null,performing=null,transitionUntil=0
let panorama=null
let campus=null
const proj=V()
function projection(o,h){
  proj.set(o.x,h,o.z).project(camera)
  return {x:(proj.x+1)*innerWidth/2,y:(1-proj.y)*innerHeight/2,side:proj.z>1?-proj.x:proj.x,behind:proj.z>1}
}
const spots={}
const ringGeo=new T.RingGeometry(1.21,1.31,48)
const onMat=new T.MeshBasicMaterial({color:0xffc339,transparent:true,opacity:.85,depthWrite:false})
for(const [id,p] of Object.entries(places)){
  const ring=new T.Mesh(ringGeo,new T.MeshBasicMaterial({color:p.color,transparent:true,opacity:.47,depthWrite:false}))
  ring.position.set(p.x,.076,p.z);ring.rotation.x=-PI/2
  scene.add(ring);spots[id]=ring
}
const goalRing=new T.Mesh(ringGeo,onMat)
goalRing.rotation.x=-PI/2;scene.add(goalRing)
const beacon=new T.Mesh(new T.CylinderGeometry(1.38,1.22,.92,40,1,true),new T.ShaderMaterial({
  side:T.DoubleSide,transparent:true,depthWrite:false,
  vertexShader:'varying float a;void main(){a=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying float a;void main(){gl_FragColor=vec4(1.,.72,.12,.34*pow(1.-a,2.));}'
}))
scene.add(beacon)
const ball=new Batch().ball(0,0,0,.14,.14,.14,0xff7027)
for(let i=0;i<3;i++)ball.ring(0,0,0,.138,.006,0x352820,i===0?PI/2:0,i===1?PI/2:0)
const basketball=ball.mesh(scene)
basketball.visible=false

let resetting=false
function persist(){
  if(resetting)return true
  Object.assign(s,{x:player.x,z:player.z,bx:bike.position.x,bz:bike.position.z,byaw:bike.rotation.y,yaw,heading,
    interior:room?.saved?.()||null})
  return save(s)
}
function restart(){
  resetting=true
  Object.assign(s,fresh());initSocial(s)
  save(s)
  location.reload()
}
function stop(){
  keys.clear();drag=null;stick=null;joystick.x=joystick.z=0
  $('stick').firstElementChild.style.transform=''
  walking=0;s.speed=0;steer=0
}
function outfit(){
  hero.root.removeFromParent()
  hero.root.traverse(o=>{if(o.geometry)o.geometry.dispose()})
  hero=person(room?.scene||campus?.scene||scene,0,s.outfit)
}
function jump(){
  if(room?.connected)return
  if(game.paused()||shot||s.ride||performing||player.y>.02||vy>0)return
  s.started=true
  vy=5.29;s.energy=Math.max(0,s.energy-.32);tone(s,'jump')
}
function ride(on=!s.ride,here=false){
  if(room){ui.toast('电动车停在楼外，出门后可按 F 骑车','bike');return}
  if(shot||s.ride===on)return
  stop()
  s.started=true
  player.y=0;vy=0
  if(on){
    if(!here&&dist(player,bike.position)<6.6)player.copy(bike.position)
    if(campus)campus.constrain(player)
    else world.clampPos(player,.61)
    heading=yaw
    tone(s,'bike')
  }else{
    for(const side of [1,-1]){
      const newPos=V(player.x+Math.cos(heading)*1.07*side,0,player.z-Math.sin(heading)*1.07*side)
      if(campus)campus.constrain(newPos)
      else world.clampPos(newPos,.34)
      if(dist(newPos,player)>.77){player.copy(newPos);break}
    }
    tone(s,'tap')
  }
  s.ride=on
  persist()
}
function home(){
  if(campus){
    if(room)leave()
    const bed=campus.selected.dorm
    goToSpot(bed)
    enterCampusDoor(bed)
    return
  }
  bike.position.set(12,0,41)
  enter('dorm')
}
function floorsOf(door){
  return listLevels(door,campus?.id??53)
}
function enterCampusDoor(door,floor=1,restore=false){
  if(!door||!door.room||performing)return
  const info=floorsOf(door)[floor-1]||floorsOf(door)[0]
  s.campusDoor=door.i;s.campusFloor=info.floor
  enter(door.mainId||info.roomId,restore,{...info,door,plan:campus||mainPlan,stamp:door.mainId?tours.find(t=>t.room===door.mainId):null})
}
function disposeRoom(old){
  releaseScene(old.scene)
  renderer.renderLists.dispose()
}
function enter(id,restore=false,ctx=null){
  if(!roomAt(id)||performing)return
  if(s.job?.kind==='race'){ui.toast('请先完成骑行赛或在任务中放弃','flag');return}
  const previous=room
  if(!ctx)return enterCampusDoor(mainPlan.spots.find(d=>d.mainId===id),restore&&s.interior?.site===53?s.campusFloor:1,restore)
  company.detach()
  room=makeBuilding(ctx,s,player,ui.toast);s.indoor=id
  room.scene.add(hero.root,goalRing,beacon)
  if(previous?.ctx)disposeRoom(previous)
  if(!restore){
    stop()
    if(s.ride){
      const a=ctx?.door.yaw??roomAt(id)[5]
      const out=ctx?.door||places[id]
      bike.position.set(out.x+Math.cos(a)*2.11,0,out.z-Math.sin(a)*2.11)
      campus?.constrain(bike.position)
      bike.rotation.y=a
    }
    player.set(room.spawn.x,0,room.spawn.z);yaw=heading=0
    s.started=true
  }
  if(room.connected)room.restore(player,restore?s.interior:null)
  else room.constrain(player)
  s.ride=false;vy=0;pitch=room.connected?.094:.147
  transitionUntil=time+.39;camDist=3.45;chase=3.45;camLook=room.connected?1.722:1.84
  if(!restore){tone(s,'tap');persist()}
}
function leave(){
  if(!room||performing)return
  const id=room.id,local=room.ctx?.door
  const door=campus&&local?{x:local.x+Math.sin(local.yaw)*1.24,z:local.z+Math.cos(local.yaw)*1.24,yaw:local.yaw+PI}:doorOutside(id)
  room.plateObject.visible=false
  const back=campus?.scene||scene
  back.add(hero.root,goalRing,beacon)
  company.detach()
  if(room.ctx)disposeRoom(room)
  player.set(door.x,0,door.z)
  if(campus)campus.constrain(player)
  else world.clampPos(player,.35)
  yaw=heading=door.yaw;pitch=.087;vy=0
  room=null;s.indoor=null;s.campusDoor=null;s.campusFloor=1;stop()
  camDist=chase=4.36;camLook=2.07;transitionUntil=time+.52
  tone(s);persist()
}
function clearCampus(){
  if(!campus)return
  s.social.focus=null;if(s.social.follow==null)s.social.meet=null
  if(room)leave()
  scene.add(hero.root,bike,goalRing,beacon)
  if(campus.paper)campus.paper.width=1
  company.detach();campus.dispose();campus=null
  renderer.renderLists.dispose()
  s.campusId=null;s.campusAim=null;s.campusDoor=null;s.campusFloor=1
}
function openSchool(id,restore=false){
  if(!sites[id])return
  if(!restore){
    s.social.focus=null;if(s.social.follow==null)s.social.meet=null
    if(room)leave()
    clearCampus();stop()
    s.destination=null;s.nav=null;s.tour=null;s.campusDoor=null;s.campusFloor=1
    s.ride=false;s.started=true;s.indoor=null
  }
  s.campusId=id
  campus=makeSchoolScene(id,s)
  campus.scene.add(hero.root,bike,goalRing,beacon)
  company.detach();releaseScene(scene,false)
  const here=campus.spawn
  if(!restore){
    player.set(here.x,0,here.z);vy=0;yaw=heading=here.yaw
    s.campusAim=game.storyDoor(campus)?.i??campus.entry.i
    bike.position.set(here.x+Math.cos(yaw)*3,0,here.z-Math.sin(yaw)*3)
    bike.rotation.y=yaw-.612;campus.constrain(bike.position)
  }
  pitch=clamp(.101-campus.entry.h*.009,-.29,.099)
  camDist=chase=4.36;camLook=2.07;transitionUntil=time+.6
  if(restore&&s.indoor&&campus.spots[s.campusDoor]?.room)enterCampusDoor(campus.spots[s.campusDoor],s.campusFloor,true)
  else {s.indoor=null;campus.constrain(player)}
  if(!restore)persist()
}
function goToSpot(p){
  if(!p)return
  if(room)leave()
  if(!campus){moveMeeting({...p,offset:0});return}
  stop();vy=0;s.ride=false;s.campusAim=p.i
  player.set(p.x,0,p.z)
  heading=yaw=p.yaw;pitch=.123
  const q=campus.nearby({x:p.x+Math.cos(p.yaw)*3.436,z:p.z-Math.sin(p.yaw)*3.436},18)||p
  bike.position.set(q.x,0,q.z);bike.rotation.y=p.yaw-.839
  camDist=chase=4.36;camLook=2.07;transitionUntil=time+.52
  persist()
}
function perform(point,pose,label,done){
  if(!room||!point||!point.seat){done();return}
  const seat=point.seat
  stop();vy=0;player.y=0
  performing={seat,pose,label,done,start:time}
  $('notice').classList.remove('show')
  $('hud').hidden=true
  $('sceneAction').hidden=false
  $('sceneAction').innerHTML=`<div>${icon(pose==='sleep'?'moon':pose==='eat'?'food':'book',24)}${label}</div><div class="activityTrack"><i></i></div><button data-do="skip">跳过动画　${keycap('Space')}</button>`
}
function completeAction(){
  if(!performing)return
  const run=performing.done
  performing=null
  $('sceneAction').hidden=true;$('hud').hidden=false
  if(room)room.plateObject.visible=false
  run()
}
function faceNorth(){yaw=heading=0;pitch=.087}
function travel(a){
  if(room)leave()
  clearCampus()
  stop();s.started=true;s.ride=false;vy=0
  if(a){
    const p=a.station,q=a.toWorld(3,34)
    player.set(p.x,0,p.z);bike.position.set(q.x,.01,q.z)
    heading=yaw=a.yaw;pitch=clamp(.096-a.height*.011,-.3,.04)
    bike.rotation.y=yaw-.84
  }else{
    player.set(0,0,46);bike.position.set(2.94,0,43.6)
    faceNorth();bike.rotation.y=-.92
  }
  camDist=chase=4.36;camLook=2.07
  world.clampPos(player,.35);world.clampPos(bike.position,.42)
  ui.toast(a?a.school+'站 · '+(a.park?'沿步道前往休息点':'向前走到金圈打卡'):'已返回地球oline','flag')
}
function vista(a){
  stop()
  const focus=a.focus||a.toWorld(0,Math.max(-13,a.roof*.34))
  const angle=[5,12,13,24,32,33,36,37,38,39,41,42,45,51].includes(a.id)?.36:.086
  const lift=a.id===39?.72:[19,35,51].includes(a.id)?.48:[0,1,3,5,14,15,16,21,44].includes(a.id)?.154:.255
  panorama={a,focus,angle:a.yaw+angle,lift:a.kind==='bell'?.155:lift,distance:clamp(30+Math.max(a.width*.394,a.height*.678),35,71)}
  $('hud').hidden=true;$('notice').classList.remove('show')
  $('vista').hidden=false
  $('vista').innerHTML=`<button data-do="close" aria-label="退出环视">${icon('close')}</button><small>${a.no}　/　${a.region}</small><h2>${a.school} · ${a.name}</h2><p>拖动环视　滚轮缩放　按 C 或 Esc 返回</p>`
}
function schoolVista(top=false){
  if(!campus)return
  const node=campus.tower&&((campus.spots[s.campusAim]!==campus.emblem&&dist(campus.tower,player)<150)||top)?campus.tower:campus.emblem
  const site=campus.school
  vista({...site,...node,school:site.school,id:site.id,no:site.no,region:campus.campus,height:node.h,width:node===campus.tower?24:site.width})
  if(top){
    panorama.lookout=true;panorama.angle=PI/2;panorama.lift=.331
    $('vista').querySelector('h2').textContent='薯塔观景层 · 百万大道'
  }
}
function aerial(){
  if(!campus)return
  stop()
  const {range,school,academic}=campus
  const radius=Math.max(range.x/Math.max(.5,camera.aspect),range.z)
  const size=clamp(radius*2.12,320,2450)
  panorama={aerial:true,focus:{x:0,z:range.z*.202},lift:.971,angle:-.155,distance:size,max:Math.max(800,size*1.5)}
  camera.far=3800;camera.updateProjectionMatrix()
  $('hud').hidden=true;$('notice').classList.remove('show');$('vista').hidden=false
  $('vista').innerHTML=`<button data-do="close" aria-label="退出鸟瞰">${icon('close')}</button><small>${campus.campus}　·　${academic.faculty}　/　${academic.major}</small><h2>${school.school} · 校园鸟瞰</h2><p>拖动旋转　滚轮或 W / S 缩放　按 Y 或 Esc 返回　 ·　OpenFreeMap · OpenMapTiles · © OpenStreetMap contributors</p>`
  panorama.pins=campus.mainList.filter(p=>!['shop','lab','cafe'].includes(p.kind)).map(p=>{
    const label=document.createElement('button')
    label.className='pinAir';label.dataset.do='walk:'+p.i
    label.style.setProperty('--tone',p.color)
    label.innerHTML=icon(p.icon,14)+(p.kind==='landmark'?p.name:p.kind==='bell'?'钟楼 · 薯塔':p.kind==='dept'?campus.academic.faculty:useTypes[p.kind][0])
    $('vista').append(label)
    return {p,label}
  })
}
function placePins(){
  const rects=[]
  for(const {p,label} of panorama.pins){
    const q=projection(p.focus||{x:p.cx??p.x,z:p.cz??p.z},p.h||1)
    if(q.behind||q.x<0||q.y<0||q.x>innerWidth||q.y>innerHeight){label.hidden=true;continue}
    label.hidden=false
    const w=label.offsetWidth/2,x=clamp(q.x,12+w,innerWidth-12-w)
    let up=clamp(q.y-27,44,innerHeight*.786)
    for(let i=0;i<7;i++){
      if(!rects.some(r=>Math.abs(r.x-x)<r.w+w+6&&Math.abs(r.y-up)<35))break
      up-=36
    }
    if(up<17){label.hidden=true;continue}
    rects.push({x,y:up,w})
    label.style.left=x+'px';label.style.top=up+'px'
    label.style.setProperty('--leader',Math.max(8,q.y-up-13)+'px')
  }
}
function endVista(){
  if(!panorama)return
  if(panorama.aerial){camera.far=450;camera.updateProjectionMatrix()}
  panorama=null;stop();$('vista').hidden=true;$('hud').hidden=false
}
function shoot(){
  if(s.ride)ride(false)
  stop()
  s.started=true
  shot={phase:'aim',elapsed:0,value:0,good:false,yaw,heading,pitch}
  player.set(-57.8,0,31);vy=0
  yaw=heading=-PI/2;pitch=-.06
  $('hud').hidden=true
  $('shot').hidden=false
  $('shot').innerHTML=`<div class="shotTop">${icon('ball',27)} 投篮挑战</div>
  <div class="aimUI"><p id="coach">指针进入绿色区间时出手</p><div class="gauge"><i></i><b id="needle"></b></div>
  <button class="primary" data-do="release">${keycap('Space')} 出手</button><button class="quitShot" data-do="close">退出挑战</button></div>`
  basketball.visible=true
}
function shotInput(cmd){
  if(cmd==='pause'||cmd==='close'){
    if(shot.phase==='aim')endShot(false)
    return
  }
  if(shot.phase!=='aim'||!['release','jump','use'].includes(cmd))return
  shot.good=shot.value>=.54&&shot.value<=.77
  shot.phase='flight';shot.elapsed=0
  $('coach').textContent='篮球出手！'
  tone(s,'throw')
}
function endShot(finish=true){
  const prev=shot
  shot=null;basketball.visible=false
  $('shot').hidden=true;$('shot').innerHTML='';$('hud').hidden=false
  yaw=prev.yaw;heading=prev.heading;pitch=prev.pitch
  if(finish)game.shotResult(prev.good)
}
function hoop(dt){
  shot.elapsed+=dt
  if(shot.phase==='aim'){
    shot.value=.5-.5*Math.cos(shot.elapsed*3.9)
    $('needle').style.left=shot.value*100+'%'
    basketball.position.set(-57.42,1.87,31)
    return
  }
  const a=Math.min(shot.elapsed/1.06,1.56)
  const err=shot.good?0:shot.value<.54?-1.14:1.14
  const u=Math.min(1,a)
  const x=-57.42+(5.73+err)*u
  const y=1.89+1.16*u+6.56*u*(1-u)
  basketball.position.set(x,Math.max(.15,y-Math.max(0,a-1)*6.6),31+Math.sin(PI*u)*.1)
  basketball.rotation.z=-a*PI*4
  if(a>=1)$('coach').textContent=shot.good?'好球！':'差一点！'
  if(shot.elapsed>1.76)endShot()
}

const game=gameplay(s,ui,{player,bike,showOuting,endOuting,findMeeting,updatePeople,moveMeeting,crowd:life.crowd,yaw:()=>yaw,persist,stop,jump,ride,home,faceNorth,outfit,shoot,shooting:()=>!!shot,shotInput,restart,
  room:()=>room,enter,leave,perform,busy:()=>!!performing,completeAction,travel,vista,endVista,viewing:()=>!!panorama,
  campus:()=>campus,plan:()=>campus||mainPlan,openSchool,goToSpot,enterCampusDoor,floorsOf,schoolVista,aerial})
const bindings={Escape:'pause',KeyM:'map',KeyH:'help',Tab:'phone',KeyB:'bag',KeyE:'use',KeyF:'ride',Space:'jump',KeyT:'tasks',KeyG:'leave',KeyP:'passport',KeyV:'atlas',KeyC:'panorama'}
const moveKeys=['KeyW','KeyA','KeyS','KeyD','ShiftLeft','ShiftRight','ArrowLeft','ArrowRight','ArrowDown','ArrowUp','Space']
Object.assign(bindings,{KeyI:'socIncoming',KeyQ:'socTeam',KeyZ:'socMoment',KeyU:'soc',KeyK:'side',KeyJ:'errand',KeyN:'district',KeyL:'floors',KeyY:'aerial',KeyR:'guide',KeyX:'eye'})
addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey)return
  if((e.target.tagName==='INPUT'||e.target.tagName==='SELECT')&&e.code!=='Escape')return
  if(!bindings[e.code]&&!moveKeys.includes(e.code))return
  e.preventDefault()
  if(e.repeat)return
  const cmd=bindings[e.code]
  if(panorama){
    if(cmd){endVista();return}
    keys.add(e.code);return
  }
  if(performing){if(['jump','use','pause'].includes(cmd))completeAction();return}
  if(shot){shotInput(cmd);return}
  if(game.paused()){
    if(company.framing&&moveKeys.includes(e.code)&&e.code!=='Space'){game.act('close');keys.add(e.code);return}
    if(['socIncoming','socTeam','socMoment','soc','side','errand','pause','map','phone','bag','help','tasks','passport','atlas','district','floors','aerial'].includes(cmd))game.act(cmd)
    return
  }
  s.started=true;keys.add(e.code)
  if(cmd)game.act(cmd)
})
addEventListener('keyup',e=>keys.delete(e.code))
addEventListener('blur',()=>{stop();persist()})
document.addEventListener('visibilitychange',()=>{hidden=document.hidden;stop();persist()})
addEventListener('pagehide',persist)
canvas.addEventListener('pointerdown',e=>{
  if(game.paused()||shot)return
  drag={x:e.clientX,y:e.clientY,id:e.pointerId}
  canvas.setPointerCapture(e.pointerId)
})
canvas.addEventListener('contextmenu',e=>e.preventDefault())
canvas.addEventListener('wheel',e=>{
  if(!panorama)return
  e.preventDefault()
  panorama.distance=panorama.aerial?clamp(panorama.distance*Math.exp(e.deltaY*.0012),74,panorama.max):clamp(panorama.distance+e.deltaY*.039,24,96)
},{passive:false})
canvas.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId||game.paused()||shot)return
  if(panorama){
    panorama.angle-=(e.clientX-drag.x)*.007
    panorama.lift=clamp(panorama.lift+(e.clientY-drag.y)*.004,.065,1.23)
    drag.x=e.clientX;drag.y=e.clientY;return
  }
  yaw-=(e.clientX-drag.x)*.0058
  pitch=clamp(pitch+(e.clientY-drag.y)*.0035,-.31,room?.54:.92)
  drag.x=e.clientX;drag.y=e.clientY
})
const release=e=>{if(drag?.id===e.pointerId)drag=null}
canvas.addEventListener('pointerup',release)
canvas.addEventListener('lostpointercapture',release)
const joystickEl=$('stick')
const brakeButton=$('mobile').querySelector('[data-do="jump"]')
brakeButton.addEventListener('pointerdown',e=>{
  if(!s.ride)return
  brakeButton.setPointerCapture(e.pointerId)
  keys.add('Space')
})
brakeButton.addEventListener('lostpointercapture',()=>keys.delete('Space'))
function moveStick(e){
  if(stick!==e.pointerId)return
  const r=joystickEl.getBoundingClientRect()
  const x=e.clientX-r.left-r.width/2,z=e.clientY-r.top-r.height/2
  const f=Math.max(35,Math.hypot(x,z))
  joystick.x=x/f;joystick.z=z/f
  joystickEl.firstElementChild.style.transform=`translate(${joystick.x*33}px,${joystick.z*33}px)`
}
joystickEl.addEventListener('pointerdown',e=>{
  stick=e.pointerId;s.started=true
  joystickEl.setPointerCapture(stick);moveStick(e)
})
joystickEl.addEventListener('pointermove',moveStick)
joystickEl.addEventListener('lostpointercapture',()=>{stick=null;joystick.x=joystick.z=0;joystickEl.firstElementChild.style.transform=''})
const down=code=>keys.has(code)?1:0
let blockedUntil=-1
function move(dt){
  const x=clamp(down('KeyD')-down('KeyA')+joystick.x,-1,1)
  const f=clamp(down('KeyW')+down('ArrowUp')-down('KeyS')-down('ArrowDown')-joystick.z,-1,1)
  const arrows=down('ArrowLeft')-down('ArrowRight')
  yaw+=arrows*dt*2.17
  let dx=0,dz=0
  run=false
  if(s.ride){
    const brake=keys.has('Space')
    steer=lerp(steer,-x,1-Math.exp(-dt*9))
    if(brake||!f) s.speed=Math.sign(s.speed)*Math.max(0,Math.abs(s.speed)-dt*(brake?26:4.9))
    else s.speed=clamp(s.speed+dt*f*(Math.sign(s.speed)!==f?14.4:7.8),-4.4,12.6)
    heading+=steer*dt*(2.21-Math.abs(s.speed)*.045)*(s.speed<-.2?-1:1)
    if(!drag&&!arrows&&(Math.abs(s.speed)>.1||x))yaw=turn(yaw,heading,1-Math.exp(-dt*6.3))
    dx=-Math.sin(heading)*s.speed;dz=-Math.cos(heading)*s.speed
  }else{
    const strength=Math.hypot(x,f)
    run=strength>.15&&(down('ShiftLeft')||down('ShiftRight')||Math.hypot(joystick.x,joystick.z)>.85)&&s.energy>2&&s.food>2
    const speed=(run?6.28:s.food<=2?2.39:3.31)*Math.min(strength,1)*(room?.82:1)
    walking=lerp(walking,speed,1-Math.exp(-dt*16))
    if(strength>.06)heading=turn(heading,yaw+Math.atan2(-x,f),1-Math.exp(-dt*17))
    const dir=strength>.06?yaw+Math.atan2(-x,f):heading
    dx=-Math.sin(dir)*walking;dz=-Math.cos(dir)*walking
    if(room?.connected){
      const guide=room.auto(dt,strength>.1||!!arrows||!!drag)
      if(guide){
        const v=Math.min(4.549,guide.stop/dt)
        const angle=guide.yaw??Math.atan2(-guide.dx,-guide.dz)
        dx=guide.dx*v;dz=guide.dz*v
        walking=v;run=false
        heading=guide.snap?angle:turn(heading,angle,1-Math.exp(-dt*17))
        yaw=guide.snap?angle:turn(yaw,angle,1-Math.exp(-dt*7.5))
      }
    }
    vy-=dt*14.3
    player.y=Math.max(0,player.y+vy*dt)
    if(player.y===0)vy=0
  }
  const radius=s.ride?.568:.312
  const before={x:player.x,z:player.z}
  player.x+=dx*dt;player.z+=dz*dt
  if(room){
    if(room.connected)room.move(player,before,dt)
    else room.constrain(player)
    if(room.leaving(player)&&time>transitionUntil&&dz>.01)leave()
    return
  }
  const bench=(campus||mainPlan).rendezvous
  if(bench.contains(player,radius)&&!bench.contains(before,radius)){
    if(!bench.contains({x:before.x,z:player.z},radius))player.x=before.x
    else if(!bench.contains({x:player.x,z:before.z},radius))player.z=before.z
    else {player.x=before.x;player.z=before.z}
  }
  if(campus){
    if(campus.constrain(player,before)&&s.ride)s.speed*=Math.exp(-dt*6.1)
    if(!s.ride&&time>transitionUntil){
      const near=campus.closest(player,1.826)
      if(near?.room&&(dx*Math.sin(near.yaw)+dz*Math.cos(near.yaw)<-.56))enterCampusDoor(near)
    }
    return
  }
  if(!s.ride&&time>transitionUntil&&!s.job?.place&&s.job?.kind!=='race'){
    const door=crossing(player,dx,dz)
    if(door){enter(door);return}
  }
  const crash=world.clampPos(player,radius,player.y)
  if(s.ride&&crash)s.speed*=Math.exp(-dt*7.6)
  for(const m of life.movingObjects){
    if(!m.root?.visible)continue
    const obj=m.root.position
    const d=dist(obj,player),gap=radius+m.radius
    if(d>=gap||d<.0001||player.y>.72)continue
    if(s.ride&&Math.abs(s.speed)>6&&time>blockedUntil){
      ui.toast('前方有人，已自动减速','bike')
      blockedUntil=time+4
    }
    if(s.ride)s.speed*=.5
    player.x+=(player.x-obj.x)*(gap-d)/d
    player.z+=(player.z-obj.z)*(gap-d)/d
    world.clampPos(player,radius,player.y)
  }
}

let chase=4.36,camLook=2.07,camDist=4.35
function follow(dt) {
  if(panorama){
    const m=panorama
    m.angle+=(down('KeyA')+down('ArrowLeft')-down('KeyD')-down('ArrowRight'))*dt
    if(m.aerial){
      m.distance=clamp(m.distance*Math.exp((down('KeyS')-down('KeyW'))*dt),74,m.max)
      const d=m.distance*Math.cos(m.lift)
      camera.position.set(Math.sin(m.angle)*d,Math.sin(m.lift)*m.distance,m.focus.z+Math.cos(m.angle)*d)
      camera.lookAt(0,0,m.focus.z)
      return
    }
    m.distance=clamp(m.distance+(down('KeyS')-down('KeyW'))*dt*16,24,96)
    if(m.lookout){
      camera.position.set(m.focus.x+5.318*Math.sin(m.angle),36.893,m.focus.z+5.318*Math.cos(m.angle))
      camera.lookAt(m.focus.x+64*Math.sin(m.angle),37-65*m.lift,m.focus.z+64*Math.cos(m.angle))
      return
    }
    const d=m.distance*Math.cos(m.lift),h=m.a.height*.38
    camera.position.set(m.focus.x+d*Math.sin(m.angle),h+m.distance*Math.sin(m.lift),m.focus.z+d*Math.cos(m.angle))
    camera.lookAt(m.focus.x,h,m.focus.z)
    return
  }
  if(performing){
    const {seat,pose,start}=performing
    const a=Math.min(1,(time-start)/2.6)
    if(room?.connected){
      const h=room.elevation+(seat.rise||0),angle=seat.yaw||0,offset=seat.zone.side
      const lateral=pose==='sleep'?-Math.sign((seat.z-seat.zone.z)*offset)*1.93:(seat.z-seat.zone.z)*offset>0?-1.418:1.418
      const ahead=pose==='sleep'?1.311:-1.432
      camera.position.set(seat.x+lateral*Math.cos(angle)+ahead*Math.sin(angle),h+(pose==='sleep'?Math.min(room.H-.27,seat.height+.982):1.862),seat.z-lateral*Math.sin(angle)+ahead*Math.cos(angle))
      camera.lookAt(seat.x,h+(pose==='sleep'?seat.height+.125:1.047),seat.z)
      return
    }
    if(pose==='sleep'){
      camera.position.set(seat.x-3.67+a*.45,2.81,seat.z+1.87);camera.lookAt(seat.x,1.14,seat.z)
    }else{
      const offset=seat.x>0?-1:1
      camera.position.set(seat.x+offset*(2.25+a*.32),1.88,seat.z-1.58)
      camera.lookAt(seat.x,1,seat.z-.29)
    }
    return
  }
  if(shot){
    camera.position.set(-61,2.37,32.3)
    camera.lookAt(-53,2.39,31.05)
    return
  }
  const sin=Math.sin(yaw),cos=Math.cos(yaw)
  const targetDist=room?.connected?2.995:room?3.49:s.ride?5.05+Math.abs(s.speed)*.054:4.36
  chase=lerp(chase,targetDist,1-Math.exp(-dt*7))
  const followHeight=player.y*.61+(room?.connected?1.658:room?1.84:s.ride?2.27:2.07)
  camLook=lerp(camLook,followHeight,1-Math.exp(-dt*13))
  const desired=room?.eye?.056:(room||campus||world).cameraDistance(player.x,player.z,sin,cos,chase*Math.cos(pitch))
  camDist=desired<camDist?desired:lerp(camDist,desired,1-Math.exp(-dt*10))
  const height=clamp(camLook+Math.tan(pitch)*camDist,.3,room?room.H-.314:20)
  const distance=room?.connected&&camDist<1.148?.022:camDist
  camera.position.set(player.x+sin*distance,height+(room?.elevation||0),player.z+cos*distance)
  camera.rotation.set(-pitch,yaw,0,'YXZ')
  const fov=(room?.connected?75:innerWidth/innerHeight<.76?71:room?66:59)+(s.ride?Math.abs(s.speed)*.38:0)
  if(Math.abs(camera.fov-fov)>.03){camera.fov=fov;camera.updateProjectionMatrix()}
}
function resize(){
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.6,Math.max(.78,2060/innerWidth)))
  renderer.setSize(innerWidth,innerHeight,false)
}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();stop();persist();ui.toast('正在恢复 3D 画面','clock')})
canvas.addEventListener('webglcontextrestored',()=>{ui.toast('画面已恢复','check')})
resize()
addEventListener('resize',resize)
let prev=performance.now(),lastSave=0
function frame(now){
  requestAnimationFrame(frame)
  const dt=clamp((now-prev)*.001,0,.082)
  prev=now
  if(hidden)return
  if(game.paused()&&!company.framing)return
  time+=dt
  if(performing){
    if(time-performing.start>2.58)completeAction()
  }else if(shot)hoop(dt)
  else if(!panorama&&!game.paused()){
    const steps=Math.max(1,Math.ceil(dt/.0167))
    if(s.started)for(let i=0;i<steps;i++)move(dt/steps)
    game.tick(dt,s.ride?Math.abs(s.speed):walking,run,now)
  }
  if(!room&&!campus)life.animate(dt,time,player,camera.position)
  if(s.ride){
    bike.rotation.set(0,heading,steer*Math.abs(s.speed)*.017,'YXZ')
    bike.position.set(player.x-Math.sin(heading)*.254,.01,player.z-Math.cos(heading)*.254)
  }else bike.rotation.z=0
  hero.root.position.copy(player)
  hero.root.position.y+=.02+(room?.elevation||0)
  hero.root.rotation.set(0,heading,s.ride?bike.rotation.z:0,'YXZ')
  hero.shadow.position.y=.02-player.y
  if(performing){
    const {seat}=performing
    hero.root.position.set(seat.x,.021+(room?.elevation||0)+(seat.bed&&seat.height?seat.height-.897:seat.rise||0),seat.z);hero.root.rotation.y=seat.yaw||0
  }
  hero.pose(time,walking,dt,s.ride,clamp(player.y*1.85,0,1),shot?1:0,performing?.pose||(s.meal&&room?.id==='food'?'tray':''))
  follow(dt)
  if(room)refreshRoomLife(room,s,campus,player,time,dt,false,camera)
  hero.root.visible=!panorama&&(!!shot||!!performing||camDist>(room?.connected?1.148:.94))
  bike.visible=!panorama
  if(!room&&!campus){
    const night=sky(camera,player,s.minutes,time)
    world.update(time,s.minutes,night,player)
    mainPlan.rendezvous.update(time,s.minutes,!!panorama)
  }
  const target=game.target()
  if(campus&&!room)campus.update(camera,player,s.minutes,time,dt,target,panorama?.aerial)
  if(room){
    room.update(time,dt,s.minutes,target,s,performing?.pose)
    const tray=room.plateObject
    tray.visible=!!s.meal&&room.kind==='food'
    if(tray.visible){
      const y=room.elevation||0
      if(performing)tray.position.set(performing.seat.x-Math.sin(performing.seat.yaw||0)*.7,y+.883,performing.seat.z-Math.cos(performing.seat.yaw||0)*.7)
      else tray.position.set(player.x-Math.sin(heading)*.47,y+1.19+player.y,player.z-Math.cos(heading)*.47)
      tray.rotation.y=performing?(performing.seat.yaw||0):heading
    }
  }
  for(const k of Object.keys(spots)){
    const p=places[k]
    spots[k].visible=p!==target&&dist(player,p)<23&&!shot
  }
  goalRing.visible=beacon.visible=!!target&&!shot&&!room&&!panorama
  if(target){
    const size=s.job?.kind==='race'?2.87:1
    goalRing.position.set(target.x,.104,target.z);goalRing.scale.setScalar(size*(1+.08*Math.sin(time*3.7)))
    beacon.position.set(target.x,.557,target.z);beacon.scale.set(size,1,size)
  }
  const visibleWorld=room?.scene||campus?.scene||scene
  company.update(visibleWorld,hero,player,heading,room,campus||mainPlan,time,dt,!!panorama||!!shot)
  if(room){room.partner=company.position;room.partners=company.positions}
  if(company.framing){
    goalRing.visible=beacon.visible=false
    for(const v of room?.students||campus?.crowd||life.crowd){
      if(!v.root?.visible)continue
      v.plate?.(v.root,'',0)
      if(v.marker)v.marker.sprite.visible=false
    }
  }
  renderer.render(visibleWorld,camera)
  if(panorama?.aerial)placePins()
  if(!shot&&!performing&&!panorama&&!game.paused())ui.hud({s,player,yaw,bike:bike.position,goal:game.goal(),target,projection,use:game.use(),now,room,campus})
  if(now-lastSave>2500&&s.started&&!shot){persist();lastSave=now}
}
if(sites[s.campusId])openSchool(s.campusId,true)
else if(roomAt(s.indoor))enter(s.indoor,true)
else {s.indoor=null;world.clampPos(player,s.ride?.568:.312)}
frame(prev)
$('splash').remove()
// Start the shared campus clock even if the player stands and watches.
s.started=true
function followGalleryLink(){
  const link=location.hash.match(/^#campus-(\d{2})$/)
  const id=link?Number(link[1])-1:-1
  if(id>=0&&id<53&&!performing&&!shot&&!panorama)game.openAtlas(id)
  const detail=location.hash.match(/^#school-(\d{2})$/)
  if(detail&&sites[Number(detail[1])-1]&&!performing&&!shot&&!panorama)game.act('university:'+(Number(detail[1])-1))
  const inside=location.hash.match(/^#inside-(\d{2})-(\d+)-(\d+)-(\d+)$/)
  if(inside&&sites[Number(inside[1])-1]&&!performing&&!shot&&!panorama){
    const school=Number(inside[1])-1
    game.act('university:'+school)
    if(!s.job&&campus?.id===school){
      const door=campus.spots[Number(inside[2])]
      if(door?.room){
        goToSpot(door)
        enterCampusDoor(door,Number(inside[3]))
        if(room?.connected)room.selectRoom(Number(inside[4]))
      }
    }
  }
  const request=location.hash.match(/^#request-(\d{2})$/)
  if(request&&sites[Number(request[1])-1]&&!performing&&!shot&&!panorama)game.act('requestVisit:'+(Number(request[1])-1))
  const chapter=location.hash.match(/^#story-(\d{2})(?:-([0-2]))?$/)
  if(chapter&&sites[Number(chapter[1])-1]&&!performing&&!shot&&!panorama)game.act('sideVisit:'+(Number(chapter[1])-1)+(chapter[2]===undefined?'':':'+chapter[2]))
  const socialLink=location.hash.match(/^#(friends|social|cross|student|circle|party|inbox|pair)(?:-(\d+))?(?:-(\d+))?$/)
  if(socialLink&&!performing&&!shot&&!panorama){
    const op=socialLink[1],num=Number(socialLink[2])
    const buttons={friends:'socList',party:'socRoster',circle:byUid.has(num)?'socNet:'+num:'socNet',inbox:'socInbox'}
    if(op==='pair'&&byUid.has(num)&&byUid.has(+socialLink[3]))game.act('socPair:'+num+':'+socialLink[3])
    else if(op==='cross'&&sites[num-1])game.act('socCross:'+String(num-1))
    else if(op==='student'&&byUid.has(num))game.act('socPerson:'+num)
    else game.act(buttons[op]||'socFeed')
  }
  if(detail||link||inside||request||chapter||socialLink)history.replaceState(null,'',location.pathname+location.search)
}
followGalleryLink()
addEventListener('hashchange',followGalleryLink)
}
try{start()}catch(error){
  console.error(error)
  $('splash').innerHTML='<div>校园风云</div><span>游戏未能启动，请在支持 WebGL 2 的新版 Chrome 或 Edge 中启用硬件加速后重试。</span>'
}
