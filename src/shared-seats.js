// In-world seats for conversations, study sessions and meals. No additional
// scene, camera, render pass or character gets created here.
import * as T from 'three'
import {Batch,PI,TAU,clamp,group,rng,dist,cityMat,releaseScene} from './mesh.js'
import {styles} from './house-styles.js'
import {campusTray} from './special-meals.js'
import {lettering} from './interior-art.js'
import {expandSeats,groupPhoto} from './group-layout.js'

const participants=pair=>[pair.player,pair.friend,...(pair.extras||[])]

const white=0xfff7e9,oak=0xd8a462,wood=0x8b573c,ink=0x243549
const blossom=0xf79eb3,amber=0xffc554,mint=0x8aebc8,pine=0x2d745a
const preferredTypes={
 meal:['dining','stall','coffee'],coffee:['coffee','stall','dining','reading'],study:['reading','archive','shelf','team','class','computer'],
 class:['class','theatre','seminar','computer','studio'],date:['coffee','reading','team','dining','stall'],
 club:['studio','seminar','team','class','reading'],meet:['team','seminar','reading','coffee'],cross:['team','seminar','reading','dining','coffee']
}
const heightOf=room=>room.layout?(room.layout.floor-1)*room.spec.height:room.elevation||0
const mid=(a,b)=>({x:(a.x+b.x)*.5,z:(a.z+b.z)*.5})
function offset(pos,yaw,dx,dz){
 return {x:pos.x+Math.cos(yaw)*dx+Math.sin(yaw)*dz,z:pos.z+Math.cos(yaw)*dz-Math.sin(yaw)*dx}
}
function angle(a,b){return Math.atan2(a.x-b.x,a.z-b.z)}
function betweenLensAndPair(pair,eye,v){
 if(!v||!Number.isFinite(v.x)||!Number.isFinite(v.z))return false
 const height=v.elevation??v.y
 if(Number.isFinite(height)&&Math.abs(height+.98-pair.focus.y)>1.65)return false
 for(const face of participants(pair)){
   const dx=eye.x-face.x,dz=eye.z-face.z
   const t=((v.x-face.x)*dx+(v.z-face.z)*dz)/(dx*dx+dz*dz||1)
   if(t<=.065||t>=1.24)continue
   if(Math.hypot(face.x+t*dx-v.x,face.z+t*dz-v.z)<.488)return true
 }
 return false
}
function photoPose(room,pair,zone,ground,others=[]){
 const {player:p,friend:f}=pair
 const base=ground+Math.max(p.rise||0,f.rise||0),centre=mid(p,f)
 const distance=dist(p,f)
 const parallel=Math.cos(p.yaw-f.yaw)>.3
 const yaw=parallel?p.yaw:p.yaw+PI/2
 const aim=parallel?offset(centre,yaw,0,-.173):centre
 pair.focus={...aim,y:base+1.086}
 const best={score:-Infinity}
 // Try the front and both three-quarter angles, biasing the camera towards
 // the aisle. Rear seats in tight rooms prefer a closer, higher frame.
 const tries=parallel?[.28,-.28,0,.47,-.47,.71,-.71]:[0,PI,.26,-.26,PI+.26,PI-.26]
 for(const tilt of tries){
   const theta=yaw+tilt
   const max=clamp(2.33+distance*.52,2.86,3.64)
   let d=max
   const dx=-Math.sin(theta),dz=-Math.cos(theta)
   if(zone){
     if(Math.abs(dx)>.001)d=Math.min(d,((dx<0?zone.l+.29:zone.r-.29)-aim.x)/dx)
     if(Math.abs(dz)>.001)d=Math.min(d,((dz<0?zone.t+.29:zone.b-.29)-aim.z)/dz)
   }
   if(d<.35)continue
   const camera={x:aim.x+dx*d,z:aim.z+dz*d,y:base+(d<1.81?2.342:1.782)}
   let score=d-.33*Math.abs(Math.sin(tilt))+(Math.abs(tilt)===.28?.127:0)
   for(const other of others)if(betweenLensAndPair(pair,camera,other))score-=.98
   if(room.physics){
     for(const subject of [p,f])for(let j=1;j<10;j++){
       const t=j*.1
       const x=subject.x+(camera.x-subject.x)*t,z=subject.z+(camera.z-subject.z)*t
       const y=base-ground+1.236+(camera.y-base-1.236)*t
       if(room.physics.collisions({x,z}).some(o=>o.h>y&&x>o.l-.08&&x<o.r+.08&&z>o.t-.08&&z<o.b+.08))score-=.35
     }
   }
   if(score>best.score)Object.assign(best,{score,camera})
 }
 pair.camera=best.camera||{...offset(centre,yaw,0,-1.56),y:base+2.39}
 return pair
}
function extraBench(room,kind,others,ref,extra){
 // A folding table under a lobby window for fully booked study rooms.
 // Keep the central axis, landings, floor doors and the stamp stand clear.
 const {foyer}=room.spec
 const free=[]
 for(const s of [-1,1])for(let x=3.15;x<foyer.r-1.63;x+=.63){
   const centre={x:s*x,z:foyer.b-.756}
   const player={x:s*x-.439,z:centre.z,yaw:0,rise:0,zone:null}
   const friend={...player,x:s*x+.439}
   const table={x:s*x,z:centre.z-.718}
   const access={x:s*x,z:centre.z-(extra?2.35:1.69),yaw:PI}
   if(others.some(v=>Math.min(dist(v,table),dist(v,player),dist(v,friend),dist(v,access))<.79))continue
   if(room.physics&&room.spawn&&!room.physics.route(access,room.spawn).length)continue
   const camera={x:s*x+s*.37,z:centre.z-2.985,y:heightOf(room)+1.67}
   const focus={...table,z:centre.z-.19,y:heightOf(room)+1.076}
   const extras=extra?(extra===2?[-.439,.439]:[0]).map(dx=>({x:table.x+dx,z:table.z-.718,yaw:PI,rise:0,zone:null})):[]
   if(extras.some(q=>others.some(v=>dist(v,q)<.69)))continue
   if([player,friend,table,...extras].some(q=>room.physics?.collisions(q).some(o=>
      q.x>o.l-.285&&q.x<o.r+.285&&q.z>o.t-.285&&q.z<o.b+.285)))continue
   free.push({player,friend,table,access,focus,camera,extras,shared:!!extra,zone:null,fallback:true,floor:room.layout.floor,
     score:dist(ref,access),pose:kind==='meal'?'eat':'sit'})
 }
 const chosen=free.sort((a,b)=>a.score-b.score)[0]||null
 return chosen&&extra?groupPhoto(chosen,heightOf(room),room,others):chosen
}

export function pairedSeats(room,kind,origin,occupied=[],extra=0){
 extra=kind==='date'?0:clamp(extra|0,0,2)
 if(!room?.layout||room.transit?.ride||room.transit?.stair)return null
 const priority=preferredTypes[kind]||preferredTypes.meet,ref=origin||room.current||room.spawn||{x:0,z:6.6}
 const already=[...(occupied||[])].map(q=>q?.root?.position||q?.position||q).filter(v=>v&&Number.isFinite(v.x)&&Number.isFinite(v.z))
 const choices=[]
 for(const zone of room.layout.zones){
   if(!zone.pairs?.length)continue
   const rank=priority.indexOf(zone.type)
   for(const {first,second,table} of zone.pairs){
     if(already.some(v=>dist(v,first)<.665||dist(v,second)<.665))continue
     const player=dist(ref,first)<=dist(ref,second)?first:second,friend=player===first?second:first
     const priorityCost=rank<0?320:rank*2
     const d=dist(ref,player)
     const same=room.current===zone||origin?.zone===zone
     const score=priorityCost+d-(same?(extra?500:100):0)
     const pair={player,friend,zone,table,score,extras:[]}
     const seating=extra?expandSeats(room,pair,kind,already,extra):pair
     if(seating)choices.push(seating)
   }
 }
 if(!choices.length)return extraBench(room,kind,already,ref,extra)
 choices.sort((a,b)=>a.score-b.score)
 const p=choices[0]
 const spot=p.zone.points.reduce((best,t)=>!best||dist(t.seat||t,p.player)<dist(best.seat||best,p.player)?t:best,null)
 p.access=spot?{x:spot.x,z:spot.z,yaw:p.player.yaw,zone:p.zone}:p.zone.pad
 p.pose=kind==='meal'?'eat':'sit'
 p.floor=room.layout.floor
 return extra?groupPhoto(p,heightOf(room),room,already):photoPose(room,p,p.zone,heightOf(room),already)
}

export function groupBench(plan,extra=0){
 const original=plan.rendezvous.pair
 extra=clamp(extra|0,0,2)
 const base={...original,extras:[]}
 if(!extra)return base
 const pairing=expandSeats(null,base,'walk',[],extra)
 return pairing?groupPhoto(pairing,0,null,[],plan):base
}
function cup(b,x,y,z,c){
 b.cyl(x,y+.089,z,.076,.054,.178,c,14)
 b.cyl(x,y+.178,z,.078,.078,.019,white,14)
 b.cyl(x,y+.19,z,.059,.068,.012,0x974e31,14)
 b.cyl(x,y+.079,z,.072,.061,.066,oak,14)
 b.rod([x+.026,y+.183,z],[x+.054,y+.304,z],.008,.008,ink)
}
function basicMeal(root){
 const b=new Batch()
 b.box(0,0,0,.609,.031,.436,0x325f61)
 b.cyl(-.11,.08,0,.134,.107,.126,white,14)
 b.ball(-.11,.147,0,.116,.063,.119,0xffefc5)
 for(let n=0;n<7;n++)b.blob(.135+.065*Math.cos(n),.071,.079*Math.sin(n),.058,.059,.067,n%2?0xf08c4f:0x4d944b)
 b.mesh(root)
}
function smallBouquet(b,x,y,z,shade){
 b.cyl(x,y+.085,z,.064,.09,.17,0xb8d4d6,10)
 for(let k=0;k<5;k++){
   const a=k*2.48,h=.238+.104*Math.cos(k*1.47)
   const x1=x+.08*Math.sin(a),z1=z+.08*Math.cos(a)
   b.rod([x,y+.1,z],[x1,y+h,z1],.007,.011,pine)
   b.ball(x1,y+h,z1,.062,.042,.057,k%2?shade:white)
   b.cyl(x1,y+h+.037,z1,.018,.019,.012,amber,7)
 }
}
export function attachMeet(room,kind,pair){
 if(!pair||!room?.scene)return {update(){},dispose(){}}
 const root=group(room.scene),b=new Batch(),moving=[]
 const ground=heightOf(room),id=room.spec?.id??53
 const tone=(styles[id]||styles[0]).accent
 const table=pair.table
 pair.active=true
 root.name='共同活动 · '+kind
 const chairs=pair.fallback?participants(pair):pair.chairs||[]
 for(const [j,seat] of chairs.entries())b.local(seat.x,ground,seat.z,seat.yaw,()=>{
   b.box(0,.47,0,.537,.077,.489,tone)
   b.box(0,.792,.213,.55,.367,.081,oak)
   b.box(0,.927,.167,.506,.041,.021,j%2?mint:amber)
   for(const u of [-1,1]){
     b.box(u*.192,.251,0,.044,.444,.391,ink)
     b.box(u*.192,.626,.207,.044,.415,.037,ink)
   }
 })
 if(pair.fallback){
   b.box(table.x,ground+.786,table.z,1.83,.081,.695,oak)
   for(const s of [-1,1])b.box(table.x+s*.713,ground+.373,table.z,.091,.749,.524,ink)
 }
 const occludes=v=>betweenLensAndPair(pair,pair.camera,v)
 room.occludesMeeting=occludes
 room.photoZone=pair.zone
 for(const [i,seat] of participants(pair).entries()){
   const y=ground+(seat.rise||0)+(pair.outdoor?.716:.836)
   let reach=pair.outdoor?.692:.68
   if(pair.shared&&table){
     const setBack=(seat.x-table.x)*Math.sin(seat.yaw)+(seat.z-table.z)*Math.cos(seat.yaw)
     reach=clamp(setBack-(pair.outdoor?.102:.192),.433,.682)
   }
   const top=offset(seat,seat.yaw,0,-reach)
   if(kind==='meal'){
     const plate=group(root,top.x,y+.025,top.z)
     plate.rotation.y=seat.yaw
     // The unusually tall potato tower on this tray otherwise hides the
     // smaller diners' faces in the shared camera's front view.
     if(pair.shared)plate.scale.set(.88,id===24?.67:.95,.78)
     else if(id===24)plate.scale.set(1,.76,1)
     if(id<53)campusTray(plate,id)
     else basicMeal(plate)
     continue
   }
   if(kind==='coffee'||kind==='date'||kind==='walk'){
     b.local(top.x,y,top.z,seat.yaw,()=>cup(b,0,0,0,[0x468b85,0xe996a3,0xc18e37,0x6883c4][i]))
     // Small curls of steam move independently of the table.
     for(let j=0;j<2;j++){
       const steam=new Batch()
       steam.ball(0,0,0,.009,.036,.009,0xe0e6d8)
       const tip=steam.mesh(root,{mat:cityMat,cast:false})
       tip.position.set(top.x,y+.27,top.z)
       moving.push({tip,x:top.x,y:y+.216,z:top.z,steam:true,delay:j*.52+i*.32})
     }
   }else{
     const pad=group(root,top.x,y+.033,top.z);pad.rotation.y=seat.yaw+(i?-.132:.128)
     const notes=new Batch()
     notes.box(0,0,0,.446,.022,.287,i?0x3b7167:tone)
     for(const s of [-1,1]){
       notes.box(s*.102,.019,0,.206,.012,.261,white,0,0,s*.052)
       for(let j=0;j<5;j++)notes.box(s*.102,.03,-.086+j*.038,.152-j%2*.03,.009,.006,0x8597a8,0,0,s*.052)
     }
     notes.mesh(pad,{mat:cityMat})
     const pen=new Batch()
     pen.cyl(0,.078,0,.009,.009,.156,i?0x9e373f:ink,8)
     pen.cyl(0,.008,0,.009,.001,.016,amber,8)
     const tip=pen.mesh(pad,{cast:false})
     tip.rotation.z=-.49;tip.rotation.x=.53
     moving.push({tip,x:.055,y:.038,z:0,delay:i*1.234})
   }
 }
 if(kind==='date'&&table)smallBouquet(b,table.x,ground+(pair.outdoor?.716:.834),table.z,blossom)
 if(b.pos.length)b.mesh(root,{mat:cityMat})
 let released=false
 return {root,update(t){
   if(released)return
   for(const row of moving){
     const f=t+row.delay
     if(row.steam){
       const y=f%1
       row.tip.position.set(row.x+Math.sin(f*7)*.024,row.y+y*.135,row.z+Math.cos(f*7)*.022)
       row.tip.scale.setScalar(Math.max(.01,Math.sin(y*PI)))
     }else row.tip.position.set(row.x+.049*Math.sin(f*3),row.y+.003*Math.cos(f*9),row.z+.071*Math.cos(f*2.5))
   }
 },dispose(){
   if(released)return
   pair.active=false
   if(room.occludesMeeting===occludes){room.occludesMeeting=null;room.photoZone=null}
   releaseScene(root);root.removeFromParent();released=true
 }}
}

function siteChoice(plan){
 const anchor=plan.entry||plan.spawn||{x:0,z:0},yaw=anchor.yaw||0
 const clear=plan.clear||(()=>true),id=plan.id
 let best,cost=Infinity
 // Decorative planters and the twin reflecting pools are not collision-grid
 // buildings. Keep both the table and the camera away from those meshes.
 const obstacle=q=>{
   if(plan.tower){
     const x=q.x-38,z=Math.abs(q.z-26)
     return x>-7&&x<31&&z<13.24||x>22&&z<4.5
   }
   if(!plan.raw?.main)return false
   const x=Math.abs(q.x-plan.raw.main[0]),z=q.z-plan.raw.main[1]
   if(z<11||x<2.45&&z<34)return true
   if(x>5.1&&x<11.5&&z>13.3&&z<21.65)return true
   return Math.abs(x-13)<1.73||Math.abs(x-22)<1.73
 }
 // Select a free patch beside the landmark. Requiring clear ground under the
 // seat, the approach and the view avoids fountains, building shells and gates.
 for(const r of [7.25,9.5,12.1,15.3,19.25,24,30,38]){
   for(let k=0;k<24;k++){
     const theta=yaw+(k+4)*(id%2===0?1:-1)*TAU/24
     const pos=offset(anchor,theta,0,r)
     if(!clear(pos.x,pos.z)||plan.closest?.(pos,4.75)||obstacle(pos))continue
     const camera=offset(pos,theta,.549,3.107)
     if(obstacle(camera)||!clear(camera.x,camera.z))continue
     let blocked=false,score=r*.71+Math.abs(Math.cos(theta-yaw)-.31)*2
     for(const x of [-2.17,-1.05,0,1.05,2.17])for(const z of [-1.05,.18,1.26,2.46]){
       const q=offset(pos,theta,x,z)
       if(!clear(q.x,q.z)||obstacle(q)||plan.closest?.(q,2.6)||plan.spawn&&dist(q,plan.spawn)<2.93){blocked=true;break}
       if(plan.lane?.[plan.index(q.x,q.z)]>0)score+=.24
     }
     if(blocked)continue
     if(score<cost){best={pos,theta};cost=score}
   }
   if(best&&r>=9.5)break
 }
 if(best)return best
 const pos=plan.nearby?.(offset(anchor,yaw,7,4))||anchor
 return {pos,theta:yaw}
}

function planter(b,x,z,r,flower,tone,small=false){
 const s=small?.64:1
 b.box(x,.24*s,z,.704*s,.46*s,.698*s,tone)
 b.box(x,.476*s,z,.765*s,.059*s,.755*s,white)
 b.box(x,.517*s,z,.684*s,.035*s,.68*s,0x6a4b33)
 for(let j=0;j<10;j++){
   const a=j*2.41,dx=.238*Math.cos(a)*s,dz=.229*Math.sin(a)*s
   const y=r(.622,.847)*s
   b.rod([x+dx*.6,.48*s,z+dz*.6],[x+dx,y,z+dz],.019*s,.025*s,pine,6)
   b.blob(x+dx*.726,y-.067*s,z+dz*.726,.097*s,.202*s,.08*s,j%3===1?0x57944e:pine,.87,a)
   b.blob(x+dx,y,z+dz,.122*s,.107*s,.126*s,j%4?flower:white,0,a)
   b.cyl(x+dx,y+.091*s,z+dz,.044*s,.052*s,.025*s,amber,6)
 }
}
function gardenArc(b,s,id,flower){
 const trim=s.wood?wood:s.stone?0x81888e:s.trim
 for(const k of [-1,1]){
   const x=k*1.796
   b.box(x,.111,-.484,.301,.195,.346,white)
   if(s.arch){
     b.cyl(x,1.217,-.484,.091,.123,2.211,trim,12)
     b.cyl(x,2.387,-.484,.161,.16,.172,white,12)
   }else b.box(x,1.352,-.484,.107,2.657,.123,trim)
   for(let j=0;j<6;j++){
     const a=j*2.51,dy=.65+j*.297
     b.blob(x+Math.sin(a)*.072,dy,-.484+Math.cos(a)*.077,.088,.184,.076,j%2?pine:0x57944e,.78,a)
     if(j%2)b.blob(x+.061*Math.cos(a),dy+.109,-.395,.093,.081,.105,flower)
   }
 }
 if(s.arch){
   for(let j=0;j<18;j++){
     const t=(j+.5)*PI/18,dx=1.798*Math.cos(t),dy=.945*Math.sin(t)
     b.box(dx,2.495+dy,-.484,.357,.153,.234,j%3===1?white:s.trim,0,0,-Math.atan2(.945*Math.cos(t),1.798*Math.sin(t)))
   }
 }else if(s.wood){
   b.box(0,2.582,-.484,4.02,.133,.18,trim)
   b.box(0,2.69,-.484,4.2,.16,.817,oak)
   for(let n=-7;n<=7;n++)b.box(n*.276,2.823+.009*n*n,-.465,.177,.156,1.173,s.accent,.095,0,-.061*n)
 }else if(id%2){
   for(let k=0;k<5;k++){
     b.box(0,2.596+.108*k,-.464,4.201-.539*k,.102,1.707-.188*k,k%2?s.trim:s.accent)
     b.box(0,2.645+.108*k,-.445,4.235-.54*k,.025,1.745-.188*k,white)
   }
 }else{
   b.box(0,2.59,-.484,3.948,.16,.316,trim)
   for(let k=-6;k<=6;k++)b.box(k*.305,2.742,-.457,.112,.155,1.01+Math.cos(k*.521)*.378,Math.abs(k)%3===0?s.accent:oak)
 }
}

export function makeRendezvous(scene,plan){
 const id=plan.id,s=styles[id]||styles[0],{pos,theta}=siteChoice(plan)
 const root=group(scene,pos.x,0,pos.z),b=new Batch(),bulbs=new Batch(),r=rng(id*30011+991)
 root.name='校园约会角';root.rotation.y=theta
 const flower=[0xe88283,0xf1ae55,0xb392e3,0xfef0ca,0xee85b5,0x8dd2fa][id%6]
 const location=['花影长廊','晚风小站','晴日茶座','灯下小庭','落日花架','月光长椅'][id%6]
 b.box(0,.017,.083,4.674,.048,2.215,s.stone?0xbfb6a6:0xe4c295)
 for(let j=-5;j<=5;j++)b.box(j*.413,.045,.083,.401,.017,2.143,j%2?0xd2b693:0xc8ad8f)
 for(let k of [-1,1]){
   b.box(k*.937,.244,.021,.102,.422,.583,ink)
   b.box(k*.937,.671,-.263,.094,.946,.076,ink,-.101)
   b.box(k*.937,.693,0,.129,.066,.641,oak)
   b.box(k*.937,.592,.218,.071,.244,.077,ink)
   planter(b,k*1.633,.282,r,flower,s.accent)
   planter(b,k*2.051,-.353,r,flower,s.trim,true)
 }
 const seatColor=s.wood?oak:s.accent
 for(let j=-2;j<=2;j++)b.box(0,.463,j*.106,1.965,.088,.095,seatColor)
 for(let n=0;n<4;n++)b.box(0,.621+.136*n,-.284-.017*n,1.881,.112,.073,n===3?s.trim:seatColor,-.11)
 b.box(0,.659,.674,1.652,.091,.471,oak)
 b.box(0,.375,.674,.198,.545,.169,ink)
 b.box(0,.087,.674,.88,.069,.369,ink)
 gardenArc(b,s,id,flower)
 const lantern=(i)=>[i*.519,2.23+.0401*i*i,-.376]
 for(let i=-3;i<=3;i++){
   const [x,y,z]=lantern(i)
   if(i<3)b.rod([x,y,z],lantern(i+1),.013,.013,ink,6)
   const length=i%2?.145:.086
   b.cyl(x,y-length*.5,z,.011,.013,length,ink,6)
   b.cyl(x,y-length,z,.047,.041,.043,ink,6)
   bulbs.ball(x,y-length-.087,z,.083,.104,.083,i%3===1?0xffda93:0xfff5bd)
 }
 if(typeof document!=='undefined'){
   const name=(plan.school?.short||'校园')+' · '+location
   b.box(-1.796,1.521,-.317,1.365,.437,.091,s.accent)
   lettering(root,-1.796,1.521,-.265,1.302,.372,0,name,s.accent,white)
 }
 b.mesh(root,{mat:cityMat})
 const dayLight=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})
 bulbs.mesh(root,{mat:dayLight,cast:false})
 const petals=[]
 for(let j=0;j<7;j++){
   const petal=new Batch()
   petal.blob(0,0,0,.029,.009,.044,j%3?flower:amber)
   const mesh=petal.mesh(root,{mat:cityMat,cast:false})
   petals.push({mesh,j,x:r(-1.87,1.87),z:r(-.966,.456)})
 }
 const coords=(x,z)=>offset(pos,theta,x,z)
 const spot={...coords(0,1.784),yaw:theta,name:location,icon:'leaf',i:plan.entry?.i??-1}
 const player={...coords(.44,0),yaw:theta+PI+.127,rise:0,zone:null}
 const friend={...coords(-.44,0),yaw:theta+PI-.127,rise:0,zone:null}
 const pair={player,friend,extras:[],pose:'sit',outdoor:true,access:spot,zone:null,table:coords(0,.67),
   camera:{...coords(.549,3.107),y:1.569},focus:{...coords(0,.06),y:1.167}}
 const c=Math.cos(theta),sn=Math.sin(theta)
 function contains(point,pad=0){
   const dx=point.x-pos.x,dz=point.z-pos.z
   return Math.abs(c*dx-sn*dz)<2.36+pad&&Math.abs(sn*dx+c*dz-.06)<.973+pad
 }
 let released=false
 return {root,pair,spot,contains,update(t,minutes=870,aerial=false){
   if(released)return
   const evening=minutes>1090||minutes<390
   root.visible=!aerial
   if(aerial)return
   dayLight.color.setScalar((evening?1.63:1)+.055*Math.sin(t*2))
   for(const {mesh,j,x,z} of petals){
     const phase=(t*.225+j*.371)%1
     mesh.position.set(x+.283*Math.sin(j+phase*6.28),.082+(1-phase)*2.689,z+.325*Math.cos(phase*4+j))
     mesh.rotation.set(t*.88+j,t+j,phase*6.28)
   }
 },dispose(){
   if(released)return
   releaseScene(root);root.removeFromParent();released=true
 }}
}
