import * as T from 'three'
import {Batch,PI,clamp,dist,group,rng,releaseScene,cityMat} from './mesh.js'
import {buildingSpec,drawLevel,entry,lobby} from './blueprint.js'
import {collisionPlan,transit,inside} from './indoor-motion.js'
import {arrange} from './fitout.js'
import {buildStorey,hallCore,verticalCore,stampDesk} from './interior-art.js'
import {shortName} from './school-plan.js'
import {tone} from './save.js'
import {campusTray} from './special-meals.js'

export function makeBuilding(context,state,player,notify){
 const ctx={...context},spec=buildingSpec(ctx.plan,ctx.door)
 ctx.spec=spec
 const H=spec.height,E=spec.cabin,S=spec.stairs
 const scene=new T.Scene()
 scene.background=new T.Color(0xaedffa)
 scene.fog=new T.Fog(0xb4e5ff,35,127)
 const ambient=new T.HemisphereLight(0xfff9ee,0xffe1cd,1.682)
 const sun=new T.DirectionalLight(0xffe5bd,1.87)
 const fill=new T.DirectionalLight(0xd7edff,.733);fill.position.set(5,3,-7)
 sun.castShadow=true;sun.shadow.mapSize.set(1024,1024)
 Object.assign(sun.shadow.camera,{left:-15,right:15,top:15,bottom:-15,near:.3,far:83})
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00035;sun.shadow.normalBias=.014
 scene.add(ambient,sun,fill,sun.target)
 const core=verticalCore(scene,spec)
 hallCore(scene,spec,ctx.plan)
 const tray=new Batch()
 tray.box(0,0,0,.643,.039,.413,0xc6ced9)
 tray.cyl(-.13,.039,0,.152,.114,.114,0xffffff,12)
 tray.ball(-.13,.141,0,.129,.073,.13,0xfff5df)
 for(let j=0;j<7;j++)tray.blob(.063+j*.021,.089,.09*Math.sin(j*11),.062,.052,.086,j%2?0x68aa44:0xff863d)
 const plateObject=group(scene),standard=tray.mesh(plateObject)
 let special=null,from=-1
 plateObject.visible=false
 const marker=new T.Mesh(new T.RingGeometry(.522,.615,36),new T.MeshBasicMaterial({color:0xffc63c,transparent:true,opacity:.924,depthWrite:false}))
 marker.rotation.x=-PI/2;scene.add(marker)
 let floor,geo,phys,display,pending=null,guide=null,selection=null,turnTo=null,escort=true,first=true
 let revision=0,visitors=[]
 const model={scene,ctx,spec,building:ctx.door.name,H,plateObject,connected:true,spawn:{x:0,z:6.631},
   elective:spec.id!==53&&['dept','lab','bell','museum'].includes(spec.mode)}
 const track=transit(spec,ctx.floor,changeFloor)
 const {st}=track
 model.transit=st
 function changeFloor(n){
   if(display){releaseScene(display);display.removeFromParent()}
   const info=spec.levels[n-1]
   Object.assign(ctx,info)
   state.campusFloor=n
   state.indoor=model.id=spec.id===53?(ctx.door.mainId||info.roomId):info.roomId
   model.kind=spec.mode==='dept'?'hall':spec.mode
   model.name=n+'F · '+shortName(ctx.door.name,12)
   model.current=null;model.zone=null
   floor=model.layout=drawLevel(spec,n);phys=model.physics=collisionPlan(floor)
   visitors=[]
   model.spots=arrange(floor,phys)
   display=group(scene,0,H*(n-1),0)
   if(n===1&&ctx.stamp)stampDesk(display,spec,ctx.stamp,phys,model.spots)
   model.obstacles=phys.walls.concat(phys.props)
   geo=buildStorey(display,floor,ctx,phys)
   guide=null;selection=null;revision++;model.revision=revision
   if(!first){notify(ctx.door.name+'  ·  '+n+'F','home');tone(state,'bike')}
   first=false
 }
 changeFloor(ctx.floor)
 function inCar(){return track.inCab(player)}
 function accessibleSpot(p){
   if(!p)return false
   if(p.key==='table'&&!state.meal)return false
   return true
 }
 function preferred(zone){
   const points=zone.points.filter(accessibleSpot)
   if(state.meal&&spec.mode==='food')return points.find(p=>p.key==='table')||points[0]
   return points.find(p=>['bed','study','class','course','observatory','food'].includes(p.key))||points[0]
 }
 function getTarget(){
   if(st.ride||st.stair)return null
   if(st.destination||inCar())return model.spots.find(p=>p.key==='floors'&&p.z<E.b)
   let a=guide
   if(a&&a.zone&&model.current===a.zone&&a.key!=='wardrobe')a=preferred(a.zone)
   if(!a&&model.current)a=preferred(model.current)
   if(!a){
     let z=selection||floor.zones[0]
     if(state.meal&&spec.mode==='food')z=floor.zones.find(a=>a.points.some(p=>p.key==='table'))||z
     a=preferred(z)
   }
   return a
 }
 function nearest(){
   if(st.ride||st.stair)return null
   const active=model.current
   const list=(active?active.points:model.spots.filter(p=>!p.zone)).filter(p=>accessibleSpot(p)&&dist(player,p)<p.rad)
   const score=p=>dist(p,player)-(p.key==='bed'?.13:0)-(p.key==='table'&&state.meal?.521:0)
   const guided=active&&guide?.zone===active?(guide.key==='wardrobe'?guide:preferred(active)):null
   const a=guided&&list.includes(guided)?guided:list.sort((a,b)=>score(a)-score(b))[0]
   if(a)return {id:({bed:'dorm',class:'hall',food:'food',shop:'shop',coffee:'cafe'})[a.key]||model.kind,label:a.label,point:a}
   return null
 }
 function walk(t,n=null){
   if(st.ride||st.stair)return false
   const path=phys.route(player,t)
   if(!path.length){notify('请先走到走廊，再启动带路','map');return false}
   return track.schedule(path,n)
 }
 function ride(n,zone=null,lead=true){
   if(st.ride||st.stair){notify('请在楼层平台上换乘','home');return}
   escort=lead
   if(!spec.levels[n-1])return
   pending=zone
   if(n===st.floor){
     if(zone!==null)selectRoom(zone,true)
     return
   }
   selection=guide=null
   if(!walk({x:E.x,z:E.z},n))return
   notify('电梯前往 '+n+'F · 方向键可取消带路','right')
 }
 function selectRoom(index,auto=false){
   pending=null
   const a=floor.zones[index];if(!a)return
   track.cancel();selection=a;guide=preferred(a)
   if(auto&&guide)walk(guide)
 }
 function locate(v){
   if(st.stair||inCar())return null
   return floor.locate(v)
 }
 function followTarget(key){
   if(st.ride)return
   if(st.auto){track.cancel();pending=null;notify('已停止带路','pin');return}
   if(st.stair)return
   const target=key==='up'?{x:S.right,z:S.b+.951,label:'上行楼梯',icon:'right'}:key==='down'?{x:S.left,z:S.b+.951,label:'下行楼梯',icon:'right'}:
      key==='exit'?{x:0,z:9.189,label:'一层出口',icon:'right'}:getTarget()
   if(!target)return
   if(key==='exit'&&st.floor>1){ride(1);return}
   guide=target
   if(key==='up'||key==='down'){
     const up=key==='up',inX=up?S.right:S.left,outX=up?S.left:S.right
     const path=phys.route(player,target)
     if(!path.length)return
     pending=null
     const turn=(S.landing+S.t)*.5
     path.push({x:inX,z:S.b+.3},{x:inX,z:turn},{x:outX,z:turn},{x:outX,z:S.b+.91})
     track.schedule(path)
     return
   }
   walk(target)
 }
 function move(p,before,dt){
   const n=st.floor
   track.constrain(p,before,dt,phys.constrain)
   if(st.arrived){
     st.arrived=false;turnTo=pending===null||!escort?PI:null
     if(pending!==null){selectRoom(pending,escort)}
     else{
       const point={x:E.x,z:E.b+1.634}
       if(!walk(point))turnTo=PI
     }
   }
   if(!st.ride&&!st.stair&&!st.auto){
     if(n!==st.floor)selection=null
   }
   model.elevation=st.y
   const z=locate(p)
   if(z!==model.current){
     if(z&&!st.auto&&!st.destination){selection=z;guide=null}
     model.current=z
   }
   if(guide&&!guide.zone&&!st.auto&&dist(guide,player)<.36)guide=null
   model.name=st.stair?'楼梯 · '+st.stair+' — '+(st.stair+1)+'F':inCar()?'电梯 · '+(Math.round(st.y/H)+1)+'F':z?z.name:st.floor+'F · '+shortName(ctx.door.name,11)
 }
 function auto(dt,interrupted){
   if(interrupted&&!st.ride){
     track.cancel();pending=null
     if(model.current&&guide?.zone===model.current)guide=null
   }
   if(st.ride)return {dx:0,dz:0,stop:0,yaw:0}
   const aim=st.auto
   const motion=track.autoMotion(player)
   if(motion)return motion
   if(aim&&!st.destination)turnTo=model.current?model.current.yaw:PI
   if(turnTo!==null){const a=turnTo;turnTo=null;return {dx:0,dz:0,stop:0,yaw:a,snap:true}}
   return null
 }
 function title(){
   const floorNo=st.floor+'F'
   if(st.ride)return ['电梯',ctx.plan.school.short,`${st.ride.from}F → <strong>${st.ride.to}F</strong>　正在运行`]
   if(st.stair)return ['楼梯',ctx.plan.school.short,`${st.stair}F ⇄ ${st.stair+1}F　沿平台转弯`]
   if(st.destination)return [floorNo,'正在前往电梯',`目的楼层 <strong>${st.destination}F</strong>　移动可取消`]
   if(inCar())return [floorNo,'电梯轿厢','按 <strong>E</strong> 选择目标楼层']
   const aim=getTarget()
   const t=aim?.zone
   const desc=t&&model.current!==t?`去 <strong>${t.code} ${t.title}</strong>　R 带路`:aim?`<strong>${aim.label}</strong>　E 互动`:'按 L 查看楼层导览'
   return [floorNo,shortName(model.current?.name||ctx.door.name,12),desc]
 }
 function update(t,dt,minutes,target,state,pose){
   model.elevation=st.y
   if(spec.mode==='food'){
     const campus=state.mealCampus??spec.id
     if(state.meal==='eat4'&&campus!==from&&campus>=0&&campus<53){
       if(special){releaseScene(special);special.removeFromParent()}
       special=campusTray(plateObject,campus);from=campus
     }
     standard.visible=state.meal!=='eat4'||!special||campus!==from
     if(special)special.visible=!standard.visible
   }
   const night=minutes>=1140||minutes<365
   const quiet=spec.mode==='dorm'&&(minutes>1320||minutes<365)
   ambient.intensity=quiet?.91:night?1.376:1.713;sun.intensity=quiet?.36:night?.74:1.667
   ambient.color.set(quiet?0xb6cbff:0xfff9ee)
   fill.intensity=quiet?.54:.733
   scene.background.set(night?0x1a314e:0xbbdffa)
   scene.fog.color.copy(scene.background)
   sun.position.set(player.x-12,st.y+19,player.z+8);sun.target.position.set(player.x,st.y,player.z)
   core(st);geo.update(player,dt,t,visitors,model.photoZone)
   marker.visible=!!target&&!pose&&!st.stair&&!st.ride
   if(target)marker.position.set(target.x,st.y+.063,target.z)
 }
 function restore(p,info){
   if(info?.version===2&&info.site===ctx.plan.id&&info.building===ctx.door.i){
     if(info.stair>=1&&info.stair<spec.levelCount){st.stair=info.stair}
     if(!info.stair&&inside(p,E)){st.slide=1;st.car=st.floor;st.cabY=(st.floor-1)*H}
     if(!floor.corridors.concat(floor.zones).some(a=>inside(p,a,.02)))p.set(model.spawn.x,0,model.spawn.z)
   }else p.set(model.spawn.x,0,model.spawn.z)
   p.y=0;move(p,p.clone(),0)
 }
 function saved(){
   return {version:2,site:ctx.plan.id,building:ctx.door.i,stair:st.stair}
 }
 function cameraDistance(x,z,dx,dz,ideal){
   if(inCar()||st.ride||st.stair)return .44
   if(!track.lift.open()&&z>E.b&&dz<0){
     const v=(E.b-z)/dz
     if(v>0&&v<ideal&&Math.abs(x+v*dx-E.x)<1.35)ideal=Math.max(.16,v-.17)
   }
   return phys.cameraDistance(x,z,dx,dz,ideal)
 }
 function leaving(p){return st.floor===1&&!st.ride&&!st.stair&&p.z>10.129&&Math.abs(p.x)<1.29}
 function targetRoute(p,q){return st.stair||st.ride||!q?[]:phys.route(p,q)}
 model.elevation=(st.floor-1)*H
 function leadTo(point){
   if(!point||!model.spots.includes(point))return
   track.cancel();pending=null;guide=point;selection=point.zone;walk(point)
 }
 function setVisitors(list){visitors=list||[]}
 function setResidents(list){geo.setResidents(list)}
 function setElevator(data){track.lift.setClock(data,player)}
 return Object.assign(model,{move,auto,title,getTarget,nearest,ride,selectRoom,leadTo,followTarget,update,restore,saved,inCar,walkToLift:()=>walk({x:E.x,z:E.z}),
    setVisitors,setResidents,setElevator,sampleLift:(q,uid)=>track.lift.sample(q,uid,phys),cabinSpot:track.lift.place,liftOpen:track.lift.open,
    cameraDistance,leaving,targetRoute,constrain:p=>phys.constrain(p),cancel:()=>track.cancel()})
}
