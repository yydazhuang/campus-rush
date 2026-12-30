import * as T from 'three'
import {person,scooter} from './actors.js'
import {dist,PI,turn,paint,clamp} from './mesh.js'
import {branchLook,dressBranch,branchMarker} from './branch-art.js'
import {story,phase,affinity} from './branch-model.js'
import {student,onCampus,isFriend,alongside} from './social-model.js'
import {guestsAt} from './social-links.js'
import {positionAt,overrideOf,callOut} from './social-time.js'
import {walkSample,indoorSample,elevatorAt,residentsOnFloor} from './schedules.js'
import {places} from './data.js'
import {routes} from './paths.js'
import {approach} from './social-approach.js'

export const mainPlace=(place,slot=0)=>({entry:'lake',dept:'science',sports:'gym',dorm:['dorm','dorm2','intl'][slot%3]})[place]||place
export function socialPerson(root,w,full=true){
 const a=person(root,branchLook(w.id,w.slot,w.role).variant)
 if(full)dressBranch(a,w.id,w.slot,w.role)
 return a
}
// Display a moving speaker's name, destination, and hangout / pair status.
export function nameplate(scene,w){
 const tex=paint(512,96,()=>{}),sprite=new T.Sprite(new T.SpriteMaterial({map:tex,transparent:true,depthWrite:false,sizeAttenuation:false}))
 let previous=''
 sprite.visible=false
 scene.add(sprite)
 return (root,subtitle,d,close=false,low=false)=>{
   if(!root.visible||d>18||!subtitle){sprite.visible=false;return}
   if(previous!==subtitle){
     const g=tex.image.getContext('2d')
     g.clearRect(0,0,512,96)
     const accent=close?'#ff9dab':w.slot===3?'#ffcf65':'#95f0d3'
     g.fillStyle='#12283bf5';g.beginPath();g.roundRect(4,4,504,88,36);g.fill()
     g.lineWidth=5;g.strokeStyle=accent;g.stroke()
     g.font='900 50px Microsoft YaHei';g.fillStyle=accent;g.textAlign='center';g.textBaseline='middle'
     g.fillText(w.name+' · '+subtitle,256,48,455);tex.needsUpdate=true;previous=subtitle
   }
   const width=low?.222:clamp(.237-d*.005,.153,.225)
   sprite.position.copy(root.position);sprite.position.y+=low?1.92:2.28
   sprite.scale.set(width,width*96/512,1);sprite.visible=true
 }
}
const activityLabel=(s,w,row,local)=>s.social.follow===w.uid?'同行中':
  s.social.couple===w.uid?'恋人':row.duo?(row.duo.tense?'谈心中':'约会中'):row.pair?'联楼碰面':w.slot===3&&local?'同学委托':
  !local?'来访':isFriend(s,w.uid)?'好友':row.moving?'赶路中':row.kind==='meal'?'吃饭中':row.kind==='club'?'社团':'同学'
function entity(w){
 return {id:w.uid,uid:w.uid,home:w.id,slot:w.slot<3&&w.id!==53?w.slot:undefined,host:w.slot===3&&w.id!==53,i:w.slot-4,who:w,name:w.name,note:w.style[1],radius:.27,root:null,active:false}
}
function realize(scene,peer){
 const w=peer.who
 const actor=peer.actor=socialPerson(scene,w)
 peer.root=actor.root
 peer.plate=nameplate(scene,w)
 return peer
}
function visiblePeers(p){
 const list=[...onCampus[p.id]]
 for(const link of guestsAt(p.id))list.push(student(link.otherId,link.otherSlot))
 return list
}
function hide(v){
 v.active=false
 v.greeting=null
 if(v.root){
   v.root.visible=false
   v.plate?.(v.root,'',100)
   if(v.marker)v.marker.sprite.visible=false
 }
}
function outdoor(scene,v,s,data,at,dt,t,aerial,p){
 const w=v.who,home=!p||p.id===w.id
 v.data=data
 const called=[s.social.meet,s.social.call].some(q=>q?.uid===w.uid&&q.day===s.day&&s.minutes<q.end)
 if(!data||alongside(s,w.uid)){hide(v);return}
 const q=approach(s,v,data,at,dt,p)
 v.data=q
 v.x=q.x;v.z=q.z;v.yaw=q.yaw;v.spot=q.spot
 v.active=!data.indoor||called
 const d=dist(v,at)
 if(!v.active||aerial||d>80){const present=v.active;hide(v);v.active=present;return}
   if(!v.root)realize(scene,v)
 const obj=v.root
 obj.visible=true
 obj.position.set(q.x,.018,q.z)
 let yaw=q.yaw||0
 if(!q.speed&&d<4&&!q.duo)yaw=Math.atan2(v.x-at.x,v.z-at.z)
 else if(!q.speed&&q.pair){
   const other=v.peers?.get(student(q.otherId,q.otherSlot)?.uid)
   if(other?.data)yaw=Math.atan2(v.x-other.x,v.z-other.z)
 }
 obj.rotation.y=turn(obj.rotation.y,yaw,Math.min(1,dt*12))
 v.actor.pose(t+w.slot*.57,q.cycling?0:q.speed||0,dt,!!q.cycling)
 const label=q.greeting?'想和你聊聊':activityLabel(s,w,q,home),tracked=q.greeting||s.social.focus===w.uid
 const labelled=d<(w.slot<4||tracked?22:q.pair||q.duo?14:6.3)
 if(home&&p&&w.slot<3&&!(q.greeting||q.pair||q.duo||s.social.couple===w.uid)){
   v.plate(obj,'',d)
   v.marker??=branchMarker(scene,v.actor,w.id,w.slot,w.name,w.role)
   const x=story(s,w.id)
   v.marker.update(t,d,phase(x,w.slot),affinity(x,w.slot),aerial)
 }else{
   if(v.marker)v.marker.sprite.visible=false
   v.plate(obj,labelled?label:'',d,s.social.couple===w.uid)
 }
}
export function createCampusLife(plan,scene,s){
 const crowd=visiblePeers(plan).map(entity)
 const peers=new Map(crowd.map(v=>[v.id,v]))
 for(const v of crowd)v.peers=peers
 const cast=crowd.slice(0,3)
 const update=(at,t,dt,aerial=false,camera=null)=>{
   for(const v of crowd){
     const w=v.who,over=overrideOf(s,v.id)
     const q=walkSample(plan,w.id,w.slot,s.day,s.minutes,over)
     outdoor(scene,v,s,q,at,dt,t,aerial,plan)
     if(camera&&v.root?.visible){
       const camD=dist(v,camera.position)
       if(camD<1.75){
         v.root.visible=false;v.plate?.(v.root,'',0)
         if(v.marker)v.marker.sprite.visible=false
       }else if(camD<3){
         v.plate?.(v.root,'',0)
         if(v.marker)v.marker.sprite.visible=false
       }
     }
   }
 }
 // A requested story meet-up brings that classmate to the nearest forecourt
 // of their current building. Free-roaming and timetable visits do not use it.
 const talkTo=slot=>{
   const v=cast[slot],w=v.who,r=positionAt(s,w)
   const place=r.at===plan.id?r.place:'entry'
   callOut(s,w,plan.id,place)
   update(plan.spawn,0,.1)
   return v.spot
 }
 update(plan.spawn,0,.1)
 return {cast,crowd,update,talkTo,peers}
}

export function makeMainLife(scene,world,state){
 const path=routes(world.barriers,world.patches),base=new Map(),segments=new Map()
 const crowd=onCampus[53].map(entity)
 for(const v of crowd)v.clamp=pos=>world.clampPos(pos,.38)
 function anchor(place,k,door,morning=false){
   if(door&&places[door]){
     const q=places[door],spot={x:q.x-1.32,z:q.z+1.07,y:0,yaw:-.38,icon:'users',name:student(53,k).name}
     world.clampPos(spot,.45)
     return {x:q.x,z:q.z,speed:0,yaw:0,spot}
   }
   if(morning&&(place==='entry'||place==='sports')){
     const x=(k%2?1:-1)*(2.28+(k%4)*.83),z=place==='sports'?44:7
     return {x,z,yaw:0,speed:0,spot:{x:x-1.36,z:z+1.05,yaw:-.5,icon:'users',name:student(53,k).name}}
   }
   const id=door||mainPlace(place,k),key=id+'-'+k
   if(!base.has(key)){
     const center=places[id]||places.club
     const a=(k*.61803399%1)*2*PI,d=3.77+Math.floor(k/6)*1.09
     const q={x:center.x+d*Math.sin(a),z:center.z+d*Math.cos(a),y:0}
     world.clampPos(q,.5)
     const spot={x:q.x-1.3,z:q.z+1.25,y:0,yaw:-.32,i:-1,icon:'users'}
     world.clampPos(spot,.5)
     base.set(key,{x:q.x,z:q.z,yaw:a,speed:0,spot:{...spot,name:student(53,k).name}})
   }
   return base.get(key)
 }
 function sample(w,row){
   if(row.indoor&&!row.appointment)return null
   // During the morning PE / observation period, alternate jogging and
   // survey groups use both sides of the avenue in front of the main hall.
   const morning=row.start<590&&row.end>455&&!row.appointment&&!row.pair
   const evening=state.minutes>1200&&overrideOf(state,w.uid)
   const rendezvous=evening?.duo&&anchor('entry',Math.min(w.slot,evening.duo.slot))
   let meetingPoint=null
   if(rendezvous){
     const q=w.slot<evening.duo.slot?rendezvous:rendezvous.spot
     const spot={x:q.x+1.1,z:q.z+1.4,yaw:.57,icon:'users',name:w.name}
     world.clampPos(spot,.45)
     meetingPoint={x:q.x,z:q.z,spot,yaw:w.slot<evening.duo.slot?2.32:-.82,speed:0}
     if(row.duo)return {...row,...meetingPoint}
   }
   const b=meetingPoint&&row.toPlace==='entry'&&row.end===evening.start?meetingPoint:anchor(row.place,w.slot,row.toMainId||row.mainId,morning)
   if(!row.moving&&morning&&row.kind==='class'&&['entry','sports'].includes(row.place)){
     const run=row.place==='sports'
     const duration=row.end-row.start,f=(state.minutes-row.start)/duration
     const cycles=run?3+Math.floor(w.slot/6)%3:1+Math.floor(w.slot/6)%2
     const a=f*cycles%1,extent=run?36:31
     const z=b.z+extent*(run?-1:1)*(1-Math.abs(a*2-1))
     const x=b.x+Math.sin(a*2*PI)*.51
     return {...row,x,z,speed:extent*cycles*1.56/duration,yaw:(a<.5)===run?0:PI,spot:{...b.spot,x:x-1.36,z:z+1.08}}
   }
   if(!row.moving)return {...row,...b}
   const origin=meetingPoint&&row.fromPlace==='entry'&&row.start===evening.end?meetingPoint:anchor(row.fromPlace,w.slot,row.fromMainId,morning)
   const key=[w.slot,origin.x,origin.z,b.x,b.z].join('-')
   if(!segments.has(key)){
     const pts=path(origin,b)
     let length=0
     const lines=[]
     for(let j=1;j<pts.length;j++){
       const a=pts[j-1],e=pts[j],d=dist(a,e)
       if(d>.001)lines.push({a,e,d,start:length,yaw:Math.atan2(a.x-e.x,a.z-e.z)})
       length+=d
     }
     segments.set(key,{lines,length})
   }
   const seg=segments.get(key),along=seg.length*(state.minutes-row.start)/(row.end-row.start)
   const l=seg.lines.find(l=>l.start+l.d>along)
   if(!l)return {...row,...b}
   const f=clamp((along-l.start)/l.d,0,1),q={x:l.a.x+(l.e.x-l.a.x)*f,z:l.a.z+(l.e.z-l.a.z)*f}
   const point={x:q.x-1.35,z:q.z+1.05,y:0}
   world.clampPos(point,.5)
   const speed=seg.length*.78/(row.end-row.start)
   return {...row,...q,speed:clamp(speed,.45,3.65),cycling:seg.length>53&&speed>2.2&&w.slot%3!==1,yaw:l.yaw,spot:{...point,yaw:-.4,icon:'users',name:w.name}}
 }
 function update(player,t,dt){
   for(const v of crowd){
     const q=sample(v.who,positionAt(state,v.who))
     outdoor(scene,v,state,q,player,dt,t,false,null)
     v.radius=q?.cycling?.49:.27
     if(v.root?.visible&&q?.cycling){
       const a=v.root.rotation.y
       v.bike??=scooter(scene,[0xe9932b,0xeca882,0xc84035][v.uid%3])
       v.bike.visible=true
       v.bike.position.set(v.x-.24*Math.sin(a),.01,v.z-.24*Math.cos(a))
       v.bike.rotation.y=a
     }else if(v.bike)v.bike.visible=false
   }
 }
 return {crowd,update}
}

// A fixed roster drives the outdoor meshes, stairs, lift, classrooms and beds.
// Sample movement continuously, including between storeys and across midnight.
export function refreshRoomLife(room,s,p,at,t,dt,force=false,camera=null){
 if(!room?.ctx)return []
 const {plan,door,floor}=room.ctx,id=plan.id
 room.socialPool??=new Map()
 room.roster??=p?p.crowd.map(v=>v.who):onCampus[53]
 if(room.residentFloor!==floor){
   room.residentFloor=floor
   room.setResidents?.(residentsOnFloor(id,door.i,floor))
 }
 room.setElevator?.(elevatorAt(room.spec,s.minutes))
 room.locatedPeer=null
 const before=room.students||[]
 for(const v of before)v.active=false
 const people=room.students=[]
 for(const w of room.roster){
   if(alongside(s,w.uid)||s.social.meet?.uid===w.uid||s.social.call?.uid===w.uid)continue
   let q=indoorSample(room,w.id,w.slot,s.day,s.minutes,overrideOf(s,w.uid))
   if(room.sampleLift)q=room.sampleLift(q,w.uid)
   if(!q)continue
   if(s.social.focus===w.uid)room.locatedPeer={uid:w.uid,floor:q.floor,spot:q.spot}
   const y=q.elevation??((q.floor-1)*room.H+(q.seat?.rise||0))
   const dy=Math.abs(y-room.elevation)
   if(q.mode==='stairs'||q.lift||room.transit.stair?dy>room.H+.03:q.floor!==floor)continue
   let v=room.socialPool.get(w.uid)
   if(!v){v=realize(room.scene,entity(w));room.socialPool.set(w.uid,v)}
   q=approach(s,v,q,at,dt,null,room)
   Object.assign(v,{data:q,x:q.x,z:q.z,floor:q.floor,elevation:y,spot:q.spot,pose:q.pose||'',speed:q.speed||0,mode:q.mode,active:true})
   const obj=v.root,d=dist(at,v)
   obj.position.set(q.x,y+.018,q.z)
   obj.rotation.y=q.yaw||0
   const selected=s.social.focus===w.uid
   obj.visible=!room.occludesMeeting?.(v)&&(d<35||selected)&&(!camera||camera.position.distanceTo(obj.position)>1.2||selected)
   if(obj.visible)v.actor.pose(t+w.slot*.77,v.speed,dt,false,0,0,v.pose)
   const show=selected||d<(v.pose?1.86:3.53)||q.pair&&d<8
   const label=q.greeting?'想和你聊聊':q.lift?'乘电梯':q.mode==='stairs'?'走楼梯':q.pose==='sleep'?'休息中':q.kind==='class'?'上课中':activityLabel(s,w,q,w.id===id)
   v.plate(obj,show?label:'',d,s.social.couple===v.uid,!!v.pose)
   people.push(v)
 }
 for(const v of before)if(!v.active)hide(v)
 room.setVisitors?.(room.partners?.length?[...people,...room.partners]:people)
 return people
}
