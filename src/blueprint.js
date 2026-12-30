import {styles,libraryFloors,roomTitles} from './house-styles.js'
import {rng,clamp,PI} from './mesh.js'
import {readingPlan} from './reading-plans.js'
import {workshops} from './workshops.js'
import {runsOf} from './school-plan.js'

export const stair={l:-6.58,r:-2.12,t:.23,b:5.85,mid:-4.35,landing:1.99,left:-5.465,right:-3.235}
export const lift={x:4.19,l:2.53,r:5.85,t:.67,b:4.43,z:2.64}
export const lobby={l:-7.26,r:7.26,t:0,b:10.45}
export const entry={x:0,z:7.5}
export const modeFor=(d)=>d.kind==='bell'?'bell':d.room||d.kind
export function floorCount(door,id){
 if(door.kind==='bell')return 14
 if(door.kind==='landmark'&&[0,1,3,11,16,47].includes(id))return 2
 if(door.room==='library'&&(door.primary||door.kind==='landmark')&&libraryFloors[id])return libraryFloors[id]
 return door.levels||Math.max(2,Math.min(12,Math.round((door.h||10)/3.64)))
}
const dims=[
 [17,22],[24,22],[38,55],[16,18],[37,53],[38,62],[32,64],[22,27],[33,36],[16,19],[27,73],
 [16,19],[17,30],[17,32],[36,41],[35,51],[24,42],[27,48],[33,43],[50,55],[24,45],[20,36],[29,46],
 [26,37],[48,63],[23,33],[34,57],[22,41],[17,25],[45,63],[38,59],[23,46],[28,51],[43,57],[32,50],
 [42,60],[30,41],[42,47],[19,26],[49,62],[36,59],[28,39],[41,58],[29,61],[31,49],[34,55],[36,51],
 [20,25],[24,49],[24,51],[25,45],[35,51],[26,59]
]
const names={hall:'教学区',dept:'学院课堂',dorm:'学生公寓',food:'学生餐厅',library:'阅览层',lab:'实训区',cafe:'咖啡休闲',shop:'校园商店',museum:'建筑展览',bell:'钟楼'}
const idByType={dept:'science',lab:'studio',bell:'museum',museum:'museum'}
export function listLevels(door,id){
 const mode=modeFor(door),count=floorCount(door,id),s=styles[id]
 return Array.from({length:count},(_,k)=>{
   const name=mode==='bell'?(k===13?'观景层':k===0?'钟楼展厅':k%2?'研习层':'观景回廊'):
    mode==='library'?s.library[k%3]:mode==='dept'&&k%3===1?'实践工作室':
    mode==='dorm'?((k+1)*100+1)+' 起 · 寝室层':names[mode]||'活动层'
   const roomId=mode==='dept'&&k%3===1?'studio':idByType[mode]||mode
   return {floor:k+1,roomId,roomName:name}
 })
}
export function buildingSpec(ground,door){
 const id=ground.id,p=styles[id],mode=modeFor(door)
 const seed=(id+1)*1000109+(door.i+17)*7949
 const R=rng(seed)
 let w,d,samples=null
 if(mode==='bell'){w=12;d=15}
 else if(door.poly){
   // Rectify the dominant edge, then sample the two sides of every proposed bay.
   const bearing=runsOf(door.poly)[0]?.yaw||0
   const c=Math.cos(bearing),s=Math.sin(bearing)
   const points=[]
   for(let i=0;i<door.poly.length;i+=2){
     const a=door.poly[i],b=door.poly[i+1]
     points.push([c*a-s*b,s*a+c*b])
   }
   const range=(j)=>Math.max(...points.map(q=>q[j]))-Math.min(...points.map(q=>q[j]))
   if(range(0)>range(1))for(const v of points)v.reverse()
   const l=Math.min(...points.map(q=>q[0])),t=Math.min(...points.map(q=>q[1]))
   const xSize=range(0),zSize=range(1)
   samples=points.map(([x,z])=>[(x-l)/(xSize||1),(z-t)/(zSize||1)])
   w=xSize/ground.raw.scale;d=zSize/ground.raw.scale
 }else [w,d]=dims[id]
 const original=[w,d]
 const dorm=mode==='dorm',lib=mode==='library',landmark=door.kind==='landmark'
 const ref=lib&&(door.relatedLibrary||landmark||door.primary&&![2,24,29,32,33,46,50].includes(id))
 if(ref){
   const fixed={5:[37,60],12:[42,52],13:[39,56],24:[52,69],25:[54,65],27:[27,55],29:[49,65],32:[37,60],33:[39,54],35:[42,63],36:[37,60],37:[43,46],39:[46,64],46:[40,59]}
   if(fixed[id]){[w,d]=fixed[id];samples=null}
 }
 w=clamp(w,dorm?13.3:15.8,95)
 d=clamp(d,dorm?21.2:22.3,126)
 const cw=mode==='bell'?2.8:dorm?R(2.19,2.865):lib?R(3.6,5.117):R(2.74,3.672)
 const depthMin=dorm?(p.beds>4?5.77:4.757):6.5
 let count=clamp(Math.round(w/(2*(depthMin+1.81)+cw)),1,4)
 let form=ref||landmark?p.form:['axis','court','bend','cross','twin','terrace','fan','ring'][(id+door.i+Math.floor(R(0,5)))%8]
 if(door.primary&&(mode==='dept'||mode==='hall'))form=p.form
 if(mode==='bell'){count=1;form='bell'}
 else if(ref&&['ring','court','fan','cross','twin'].includes(form))count=Math.max(2,count)
 let ends=form==='court'||form==='ring'||form==='fan'||form==='twin'||form==='terrace'
 const voidW=count>1&&ends?clamp(w*.15,3,11.8):0
 const depth=clamp((w-cw*count-voidW*(count-1))/(count*2),depthMin,dorm?8.1:13.275)
 const pitch=2*depth+cw+voidW
 const width=pitch*count-voidW
 const bay=dorm?Math.max(p.beds>4?5.395:4.18,p.bay):lib?R(8.43,12.35):mode==='food'?R(9.347,14.411):R(6.937,10.432)
 const rows=mode==='bell'?1:clamp(Math.round((d-9.128)/bay),2,dorm?19:12)
 const cross=clamp(cw+.44,3.15,5.1)
 const height=mode==='bell'?3.18:lib?4.47:dorm?3.29:landmark?4.26:R(3.698,4.112)
 const length=clamp(d-10.45-cross,rows*Math.max(bay*.824,dorm?4.08:6.18),rows*bay*1.23)
 const levelCount=floorCount(door,id)
 const flip=mode!=='bell'&&((seed+id*11)%7<3)
 const spread=mode==='bell'||dorm||mode==='shop'||mode==='cafe'?0:
   clamp(((lib&&ref?2.45:0)+w*.053-1.27)*(.79+.076*p.glazing),0,4.872)
 const foyer={...lobby,l:lobby.l-spread,r:lobby.r+spread,spread}
 const sh=(flip?8.7:0)+(flip?spread:-spread),el=(flip?-8.38:0)+(flip?-spread:spread)
 const stairs={...stair,l:stair.l+sh,r:stair.r+sh,mid:stair.mid+sh,left:stair.left+sh,right:stair.right+sh}
 const cabin={...lift,x:lift.x+el,l:lift.l+el,r:lift.r+el}
 const residenceType=id===12&&dorm&&door.i===ground.spots.find(a=>a.room==='dorm'&&!a.primary)?.i?'bunk':p.berth
 return {mode,id,seed,style:p,residenceType,samples,ref,original,cw,count,form,ends,voidW,depth,pitch,width,rows,cross,height,length,levelCount,levels:listLevels(door,id),kind:door.kind,door,stairs,cabin,foyer}
}
function inside(p,x,z){
 if(!p)return true
 let yes=false
 for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!==(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])yes=!yes
 return yes
}
const order={
 hall:['class','class','seminar','class','computer','theatre','class','team'],
 dept:['seminar','studio','computer','class','seminar','team','studio','theatre'],
 dorm:['sleep','sleep','sleep','sleep','sleep','sleep','sleep'],
 library:['reading','shelf','team','archive','computer','reading','shelf','reading'],
 lab:['studio','computer','seminar','studio','class','team'],
 museum:['show','archive','studio','reading','show','team'],food:['stall','dining','dining','stall','coffee','lounge'],
 cafe:['coffee','lounge','coffee','team'],shop:['store','store','coffee','lounge'],bell:['tower','show']
}
function styleLibrary(profile,floor,j,defaultUse){
 const i=profile.id
 if(i===24)return (floor===6?['team','lounge','reading']:floor===1?['reading','archive','computer','team']:['reading','team','shelf','reading'])[j%(floor===6?3:4)]
 if(i===12)return (floor<=2?['computer','show','team','lounge']:['shelf','reading','computer','archive'])[j%4]
 if(i===25)return ['reading','archive','studio','shelf','reading'][j%5]
 if(i===33&&floor===3)return ['theatre','studio','team','reading'][j%4]
 if(i===37&&floor===1)return ['lounge','reading','computer','team'][j%4]
 if(i===32&&floor===1)return ['reading','theatre','computer','shelf'][j%4]
 if(i===46&&floor===1)return ['reading','theatre','reading','lounge'][j%4]
 if(i===27&&floor===1)return ['reading','shelf','reading','archive'][j%4]
 return defaultUse
}
export function drawLevel(spec,floor){
 const {seed,id,form,count,mode,depth,cw,cross,rows,pitch,width,style,samples}=spec
 const random=rng(seed+floor*32653)
 const corridors=[],zones=[],cells=[],sections=[],rear=spec.ends||count>1&&rows>4
 const bridges=new Set()
 const mid=Math.max(1,Math.floor(rows/2))
 if((count>1&&['cross','bend','twin','fan'].includes(form))||rows>=8)bridges.add(mid)
 if(count>2&&rows>7)bridges.add(Math.floor(rows*.76))
 const actualDepth=spec.length
 const laneX=n=>(n-(count-1)/2)*pitch
 const left=laneX(0)-cw/2,right=laneX(count-1)+cw/2
 const add=(l,t,r,b,what='corridor')=>{const rect={l,t,r,b,what};corridors.push(rect);return rect}
 add(spec.foyer.l,0,spec.foyer.r,spec.foyer.b,'foyer')
 const rowsZ=[]
 let z=0
 function crosswalk(){
   sections.push(z-cross*.5)
   add(Math.min(left,-2.41),z-cross,Math.max(right,2.41),z,'link')
   z-=cross
 }
 crosswalk()
 const factors=Array.from({length:rows},()=>random(.933,1.082)),sum=factors.reduce((a,b)=>a+b,0)
 for(let j=0;j<rows;j++){
   if(bridges.has(j))crosswalk()
   const deep=actualDepth*factors[j]/sum
   rowsZ.push([z-deep,z]);z-=deep
 }
 if(rear)crosswalk()
 const top=z
 for(let i=0;i<count;i++){
   const x=laneX(i),half=cw/2
   let z0=-cross
   for(let j=0;j<rows;j++){
     const [t,b]=rowsZ[j]
     if(bridges.has(j))z0=b
     if(bridges.has(j+1)||j===rows-1)add(x-half,t,x+half,z0)
     for(const side of [-1,1]){
       const along=(j+.5)/rows
       const east=x+side*half
       const outside=(i===0&&side===-1)||(i===count-1&&side===1)
       const f=1-along
       const hits=[.18,.5,.83].filter(u=>inside(samples,.5+(east+side*depth*u)/width,f)).length
       let use=j===0||hits>0
       if(!outside&&count>1&&j>0&&j<rows-1){
         if(form==='ring'&&along>.28&&along<.72)use=false
         if(form==='court'&&i%2===0&&along>.24&&along<.65)use=false
         if(form==='terrace'&&side===1&&j%3===2)use=false
       }
       if(outside&&j>0&&j!==rows-1&&form==='bend'&&side*((floor%2)?1:-1)>0&&along<.64)use=false
       if(outside&&form==='fan'&&j>=2&&along>.81&&floor%2===0)use=false
       if(!use)continue
       let size=depth*(hits===1?.77:hits===2?.89:1)
       if(outside&&(form==='fan'||form==='terrace'))size*=.755+.24*Math.sin(PI*along)
       if(spec.ref&&id===24&&i===count-1)size*=.81+.19*(1-along)
       const D=mode==='bell'?4.45:Math.min(depth,Math.max(mode==='dorm'?4.81:6.12,size))
       const a=east+side*D
       cells.push({l:Math.min(a,east),r:Math.max(a,east),t,b,skin:outside||spec.voidW>0,
         i,j,side,x:east,aisle:x,depth:D,what:'room'})
     }
   }
 }
 cells.sort((a,b)=>a.i-b.i||a.side-b.side||a.j-b.j)
 for(const row of cells){
   const prev=zones.at(-1)
   const merge=prev&&prev.i===row.i&&prev.side===row.side&&Math.abs(prev.depth-row.depth)<.12&&Math.abs(prev.t-row.b)<.04&&prev.b-prev.t<12
   if(merge&&mode!=='dorm'&&random()<(mode==='food'?.56:mode==='library'?.348:.14)){
     prev.t=row.t
   }else zones.push({...row})
 }
 readingPlan(spec,floor,corridors,zones,sections)
 zones.sort((a,b)=>b.b-a.b||Math.abs(a.x)-Math.abs(b.x)||a.x-b.x)
 const off=(seed+floor*7)%order[mode].length
 let bedrooms=0
 for(let n=0;n<zones.length;n++){
   const zone=zones[n],j=zone.j
   let type=order[mode][(n+off)%order[mode].length]
   if(n===0)type=order[mode][0]
   if(mode==='food'&&n===1)type='dining'
   if(mode==='dorm'){
     if(n>=2&&zones.length>=5&&n===zones.length-1)type='wash'
     if(n>=2&&zones.length>=6&&n===Math.floor(zones.length/2))type='common'
   }
   if(mode==='library')type=styleLibrary(spec,floor,n,type)
   if(zone.program)type=zone.program
   if(mode==='dept'&&floor%3===2&&n===0)type='studio'
   if(mode==='bell')type=n===0?'tower':(floor%2?'show':'reading')
   if(mode==='hall'&&n>1&&zone.b-zone.t>12)type='theatre'
   const code=n<99?String(floor)+String(n+1).padStart(2,'0'):floor+'-'+(n+1)
   let title=roomTitles[type]
   if(['dept','lab'].includes(mode)&&(type==='studio'||n===0)){
     const lab=workshops[id]||workshops[45]
     title=lab.title
     zone.exhibit=lab.exhibit
   }
   if(mode==='library'&&['archive','reading','shelf'].includes(type))title=style.library[(n+floor-1)%3]
   if(type==='sleep'){
     bedrooms++
     zone.beds=zone.beds||style.beds
     zone.berth=zone.berth||spec.residenceType
     title=zone.beds+'人寝室'
   }
   if(zone.caption)title=zone.caption
   if(mode==='bell'&&type==='tower')title=floor===14?'云端观景台':'钟楼展廊'
   zone.type=type;zone.title=title;zone.code=code;zone.index=n;zone.name=code+' '+title
   zone.z=(zone.t+zone.b)*.5
   zone.width=zone.b-zone.t
   zone.open=clamp(zone.width*.255,1.36,mode==='library'?3.36:2.16)
   zone.yaw=-zone.side*PI/2
   zone.pad={x:zone.x+zone.side*1.15,z:zone.z}
   zone.hall={x:zone.aisle,z:zone.z}
   zone.center={x:(zone.l+zone.r)*.5,z:zone.z}
   zone.variant=Math.floor(random(0,1000000))
 }
 const all=[...zones,...corridors]
 const edges=[]
 for(const hall of corridors){
   for(const [side,key,opp,horizontal] of [[0,'t','b',true],[1,'r','l',false],[2,'b','t',true],[3,'l','r',false]]){
     const left=horizontal?'l':'t',right=horizontal?'r':'b'
     let remain=[[hall[left],hall[right]]]
     for(const a of all){
       if(a===hall||Math.abs(a[opp]-hall[key])>.003)continue
       const lo=a[left],hi=a[right]
       remain=remain.flatMap(([x,y])=>[[x,Math.min(y,lo)],[Math.max(x,hi),y]].filter(([u,v])=>v-u>.012))
     }
     for(const [a,b] of remain)edges.push({side,axis:hall[key],a,b,horizontal,foyer:hall.what==='foyer'})
   }
 }
 const box={l:Math.min(...all.map(a=>a.l)),r:Math.max(...all.map(a=>a.r)),t:Math.min(...all.map(a=>a.t)),b:lobby.b}
 return {spec,floor,zones,corridors,sections,edges,box,bedrooms,cw,top,
   locate(q){return zones.find(a=>q.x>a.l&&q.x<a.r&&q.z>a.t&&q.z<a.b)||null}}
}
