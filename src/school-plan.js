import {isEnglish,label} from './language.js'
import cityPlans from '../data/grounds.json' with {type:'json'}
import landmarkHeights from '../data/landmark-heights.json' with {type:'json'}
import {sites} from './atlas.js'
import {buildingLabel} from './school-keys.js'
import {academics} from './academics.js'
import {clamp,rng,dist,PI} from './mesh.js'

export const useTypes={
  landmark:['校园地标','star','#ffcf61'],bell:['薯塔钟楼','star','#ffae47'],dept:['特色学院','cap','#f3ba57'],
  hall:['教学楼','cap','#5bd5e6'],dorm:['学生宿舍','home','#a6a5fb'],food:['食堂','food','#ff9469'],
  library:['图书馆','book','#58d69b'],sports:['田径场','ball','#f29865'],
  cafe:['咖啡店','coffee','#dba36f'],shop:['便利店','bag','#e695c2'],lab:['实训楼','book','#99b8d4']
}
export const campusName='水木园|五山校区|四平路校区|卫津路校区|海淀校区|本部校园|海淀校区|之江校区|南湖校区|燕园|八里台校区|沙田校园|昆山校园|中山北路校区|思明校区|珞珈山校园|岳麓山校园|鼓楼校区|四牌楼校区|清水河校区|东陆校区|洪家楼校区|天赐庄校区|海淀校区|龙岗校园|广州南校园|虎溪校区|鱼山校区|华西校区|凌水校区|榆中校区|徐汇校区|西丽校园|张江校区|清水湾校园|南沙校园|红磡校园|苏州校园|宁波校园|云谷校区|邯郸校区|兴庆校区|潇湘校区|一校区|学院路校区|长安校区|良乡校区|校园体验区|西校区|北校区|东校区|主校区|朝阳校区'.split('|')
export function shortName(n,len=9){
 const v=isEnglish?label(n):n
 const max=isEnglish?Math.max(13,len*2):len
 return v.length>max?v.slice(0,max-1)+'…':v
}
export function rectPoly(x,z,w,d,angle=0){
 const c=Math.cos(angle),s=Math.sin(angle)
 return [[-1,-1],[1,-1],[1,1],[-1,1]].flatMap(([a,b])=>[x+a*w*c/2+b*d*s/2,z-a*w*s/2+b*d*c/2])
}
export function boundsOf(poly,start=0){
 let l=Infinity,t=l,r=-Infinity,b=r,area=0
 for(let k=start;k<poly.length;k+=2){
   const x=poly[k],z=poly[k+1],j=k+2>=poly.length?start:k+2
   l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,z);b=Math.max(b,z)
   area+=x*poly[j+1]-z*poly[j]
 }
 return {l,t,r,b,x:(l+r)/2,z:(t+b)/2,w:r-l,d:b-t,area:Math.abs(area)/2}
}
const touches=(a,b)=>a.r>b.l&&a.l<b.r&&a.b>b.t&&a.t<b.b
export function runsOf(poly){
 const runs=[]
 for(let k=0;k<poly.length;k+=2){
   const j=(k+2)%poly.length,x=poly[k],z=poly[k+1],dx=poly[j]-x,dz=poly[j+1]-z,len=Math.hypot(dx,dz)
   if(len>1)runs.push({x:x+dx/2,z:z+dz/2,len,yaw:Math.atan2(-dz,dx)})
 }
 return runs.sort((a,b)=>b.len-a.len)
}
export function createPlan(id){
 const raw=cityPlans[id],school=sites[id],academic=academics[id],random=rng(3916+id*6)
 const {sx,sz,regions,fields}=raw
 const water=raw.water.filter(p=>{
   const b=boundsOf(p)
   return raw.buildings.filter(f=>{
     const m=boundsOf(f,3)
     if(!touches(m,b))return false
     let inPoly=false
     for(let i=0,j=p.length-2;i<p.length;j=i,i+=2)
       if((p[i+1]>m.z)!==(p[j+1]>m.z)&&m.x<p[i]+(p[j]-p[i])*(m.z-p[i+1])/(p[j+1]-p[i+1]))inPoly=!inPoly
     return inPoly
   }).length<4
 })
 const [mx,mz]=raw.main,range={x:sx,z:sz}
 const W=sx*2+1,H=sz*2+1,total=W*H
 const grid=new Uint8Array(total),lane=new Uint8Array(total)
 const index=(x,z)=>Math.round(x)+sx+(Math.round(z)+sz)*W
 const coord=i=>({x:i%W-sx,z:Math.floor(i/W)-sz})
 const valid=(x,z)=>Math.abs(x)<sx-2&&Math.abs(z)<sz-2
 const free=(x,z)=>valid(x,z)&&grid[index(x,z)]===0
 function fill(poly,value){
   const {t,b}=boundsOf(poly)
   for(let z=Math.max(-sz+1,Math.floor(t));z<=Math.min(sz-1,Math.ceil(b));z++){
     const cuts=[]
     for(let i=0,j=poly.length-2;i<poly.length;j=i,i+=2){
       const x=poly[i],zz=poly[i+1],nx=poly[j],nz=poly[j+1]
       if((zz>z)!==(nz>z))cuts.push(x+(z-zz)*(nx-x)/(nz-zz))
     }
     cuts.sort((x,y)=>x-y)
     for(let k=0;k+1<cuts.length;k+=2){
       const a=Math.max(-sx,Math.ceil(cuts[k])),b=Math.min(sx,Math.floor(cuts[k+1]))
       if(a<=b)grid.fill(value,index(a,z),index(b,z)+1)
     }
   }
 }
 const roads=raw.roads.map(line=>line.slice()),buildings=[],spots=[],selected={},reserved=[]
 const emblem={x:mx,z:mz+12,yaw:0,kind:'landmark',name:school.name,icon:'star',key:'landmark',h:landmarkHeights[id]}
 const isGate=[0,1,3,16,47].includes(id)
 const symbolic=[9,11,34,35].includes(id)
 const isBook=[2,15,19,24,26,29,30,31,32,33,42,45,46,50].includes(id)
 emblem.room=isGate||symbolic?'museum':isBook?'library':'dept'
 const tower=id===24?{x:46,z:26,kind:'bell',key:'bell',name:'钟楼 · 薯塔',room:'museum',yaw:PI/2,icon:'star',h:37,landmark:true}:null
 function addSpot(p){p.i=spots.length;spots.push(p);p.icon=useTypes[p.kind][1];p.color=useTypes[p.kind][2];if(!selected[p.kind])selected[p.kind]=p;return p}
 if(tower)addSpot(tower)
 addSpot(emblem)
 const plaza=rectPoly(mx,mz-1,73,78), plazaBounds=boundsOf(plaza)
 reserved.push(plazaBounds)
 if(tower)reserved.push({l:24,r:86,t:10,b:42})
 for(const p of water)fill(p,2)
 function trace(line,width,level,bridge){
   for(let i=1;i<line.length-2;i+=2){
     const x=line[i],z=line[i+1],dx=line[i+2]-x,dz=line[i+3]-z,steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)))
     for(let n=0;n<=steps;n++){
       const cx=x+dx*n/steps,cz=z+dz*n/steps
       for(let u=-width;u<=width;u++)for(let v=-width;v<=width;v++)if(valid(cx+u,cz+v)){
         const k=index(cx+u,cz+v);lane[k]=Math.max(lane[k],level)
         if(bridge&&grid[k]===2)grid[k]=0
       }
     }
   }
 }
 for(const road of roads)trace(road,road[0]===2?3:road[0]===1?2:1,road[0]+1,true)
 fill(plaza,0)
 if(tower)fill(rectPoly(55,26,66,34),0)
 const shapes=raw.buildings.map(([kind,name,h,...poly])=>({kind,name,h,poly,...boundsOf(poly)})).filter(a=>a.area>44&&a.w>=3&&a.d>=3&&!reserved.some(v=>touches(a,v)))
 if(id===24){
   for(const [x,z,w,d,h,kind,name] of [
     [20,-19,23,27,29,'lab','科研综合楼'],[14,71,27,26,25,'hall','教学综合楼西座'],
     [70,-18,22,26,15,'hall','教学楼 A 座'],[69,62,34,19,18,'hall','教学楼 B 座'],
     [120,-37,31,21,21,'hall','教学楼 C 座'],[156,-34,24,20,16,'hall','教学楼 D 座']
   ]){
     const poly=rectPoly(x,z,w,d)
     shapes.push({kind,name,h,poly,...boundsOf(poly)})
   }
   const lake=[-145,-101,-83,-147,-6,-148,54,-126,63,-99,35,-83,-46,-76,-89,-49,-135,-72]
   water.push(lake);fill(lake,2)
   for(const road of [[2,-347,-137,-236,-94,-169,-66,-106,-29,-82,-4,28,26,85,26,155,23,243,3],[1,85,26,88,92,67,100,21,102,6,203],[1,26,26,4,-9,-7,-52,-76,-44,-137,-29]]){
     roads.push(road);trace(road,3,2,true)
   }
 }
 for(const a of shapes){
   if(a.kind==='hall'&&/舞蹈|工作室|钢琴/.test(a.name)){a.kind='';a.name=''}
   if(id===24&&a.x<0&&a.z<150&&a.kind==='dept')a.kind='dorm'
 }
 // Pick a stadium from mapped tracks and ballfields. Preserve the track direction.
 const pitches=fields.map(([type,...p])=>{
   const {x,z,area}=boundsOf(p),t=runsOf(p)[0]?.yaw||0
   const c=Math.cos(t),s=Math.sin(t)
   const q=boundsOf(p.map((v,k)=>k%2?c*v+s*p[k-1]:c*v-s*p[k+1]))
   const len=Math.max(q.w,q.d),dia=Math.min(q.w,q.d)
   return {x,z,type,len,dia,area,angle:t+(q.w<q.d?PI/2:0),score:area*(type===2?3.4:1)}
 }).filter(o=>o.area>300&&o.len<245&&o.dia<190&&o.len>30).sort((a,b)=>b.score-a.score)
 function noOverlap(poly,buff=0){
   const f=boundsOf(poly)
   return valid(f.l-buff,f.t-buff)&&valid(f.r+buff,f.b+buff)&&!reserved.some(q=>touches(q,f))&&!shapes.some(q=>touches(q,f))
 }
 let field
 for(const a of pitches){
   const w=clamp(a.len*.97,67,149),d=clamp(a.dia*.94,35,Math.min(92,w*.704))
   const poly=rectPoly(a.x,a.z,w,d,a.angle),bounds=boundsOf(poly)
   if(reserved.some(v=>touches(v,bounds))||shapes.some(q=>touches(q,bounds)&&Math.hypot(q.x-a.x,q.z-a.z)<d*.57))continue
   if(!valid(bounds.r,bounds.t)||!valid(bounds.l,bounds.b))continue
   field={...a,w,d,poly,mapped:true};break
 }
 if(!field){
   const opts=[]
   for(let x=-sx+50;x<sx-45;x+=16)for(let z=-sz+49;z<sz-44;z+=16){
     const flag= Math.abs(x/sx)>Math.abs(z/sz),ang=flag?PI/2:0
     const poly=rectPoly(x,z,78,43,ang)
     if(noOverlap(poly,4)&&free(x,z))opts.push({x,z,w:78,d:43,angle:ang,poly})
   }
   field=opts.sort((a,b)=>dist(a,emblem)-dist(b,emblem))[0]||{x:sx-26,z:0,w:64,d:33,angle:PI/2,poly:rectPoly(sx-26,0,64,33,PI/2)}
 }
 const fieldBounds=boundsOf(field.poly)
 reserved.push(fieldBounds)
 fill(field.poly,0)
 const sw=Math.sin(field.angle),cw=Math.cos(field.angle)
 field.project=(x,z)=>({x:field.x+cw*x+sw*z,z:field.z-sw*x+cw*z})
 field.pole=field.project(0,field.d/2-2.9)
 field.goals=Array.from({length:8},(_,i)=>{
   const t=i*PI*.25
   return field.project((field.w/2-3)*Math.sin(t), (field.d/2-3)*Math.cos(t))
 })
 // Designated teaching buildings follow the school map. Missing functions get their own wing.
 const supports=['dept','hall','library','dorm','food','lab','shop','cafe']
 const supply=()=>{
   for(let j=0;j<320;j++){
     const x=Math.round(random(-sx+22,sx-22)),z=Math.round(random(-sz+22,sz-22))
     const poly=rectPoly(x,z,26,18)
     if(noOverlap(poly,6)&&free(x,z)){
       const a={poly,...boundsOf(poly),kind:'',h:12};shapes.push(a);return a
     }
   }
 }
 const prioritized=[]
 for(const kind of supports){
   const named=shapes.filter(p=>p.kind===kind&&!prioritized.includes(p))
   let choices=named.length?named:shapes.filter(p=>!p.kind&&!prioritized.includes(p)&&p.area>=98)
   const focus=kind==='dorm'&&id===24?{x:-302,z:-142}:kind==='food'&&selected.dorm?selected.dorm:emblem
   const score=a=>dist(a,focus)*.75-Math.min(115,Math.sqrt(a.area)*2.77)
   const manual=id===24?({dept:[321,-146],hall:[356,-195],food:[134,55],lab:[119,170],dorm:[-321,-92],shop:[173,121],cafe:[-204,223]})[kind]:null
   const pick=(manual?shapes.filter(a=>!prioritized.includes(a)&&a.kind!=='library').sort((a,b)=>Math.hypot(a.x-manual[0],a.z-manual[1])-Math.hypot(b.x-manual[0],b.z-manual[1]))[0]:null)||choices.sort((a,b)=>score(a)-score(b))[0]||supply()||shapes.find(p=>!prioritized.includes(p))
   if(manual&&pick&&pick.kind!==kind)pick.name=''
   if(manual&&kind==='food')pick.name='学生中心餐厅'
   if(manual&&kind==='hall')pick.name='教学综合楼'
   if(!pick)throw Error('Incomplete campus '+id+' '+kind)
   pick.kind=kind;pick.key=kind;pick.primary=true
   prioritized.push(pick);selected[kind]=pick
 }
 const counters={}
 for(const a of [...prioritized,...shapes.filter(a=>!a.primary)]){
   const n=dist(a,selected.dorm),m=dist(a,selected.hall)
   if(!a.kind){
     if(n<Math.min(m,134))a.kind='dorm'
     else if(a.area<124)a.kind='cafe'
     else a.kind=random()<.46?'hall':random()<.58?'lab':random()<.62?'dept':'dorm'
   }
   const k=a.kind,number=counters[k]=(counters[k]||0)+1
   a.key??='block-'+buildings.length
   a.room=k
   if(a.primary&&k==='dept')a.name=school.short+' · '+academic.faculty
   else if(a.primary&&k==='lab')a.name=academic.major+'实训楼'
   else if(k==='dept')a.name=academic.faculty+' · '+number+'号楼'
   else if(k==='library'&&a.primary&&id===36)a.name='包玉刚图书馆'
   else if(k==='library'&&a.primary&&id===33)a.name='图书馆 · 研习分馆'
   else if(!a.name||a.name.match(/教职工|教職員|校長宿舍|校长宿舍|附小|附中|中学|标记|老师|公交|酒店|体检|医院/)){
      a.name=(k==='dorm'?'学生公寓':useTypes[k][0])+(number>1?' '+number+'号':'')
   }
   a.name=buildingLabel(id,a.name,school.short)
   a.h=Math.max(k==='dorm'?12:k==='cafe'?5.2:8,a.h)
   a.levels=clamp(Math.round(a.h/3.46),2,10)
   a.h=a.levels*3.46
   a.cx=a.x;a.cz=a.z
   buildings.push(a)
   fill(a.poly,1)
 }
 // Give a previously unlabelled teaching block a library programme, leaving
 // the named specialist libraries in place. These are game locations.
 const extraLibrary={0:['图书馆 · 新馆研习区',5],5:['总图书馆 · 新旧两翼',7],17:['鼓楼老馆 · 校史博物馆',3]}[id]
 if(extraLibrary){
   const pick=buildings.filter(d=>!d.primary&&/^教学楼 \d+号$/.test(d.name)).sort((a,b)=>b.area-a.area)[0]
   if(pick){
     pick.relatedLibrary=true;pick.name=extraLibrary[0];pick.levels=extraLibrary[1]
     pick.h=pick.levels*3.728;pick.kind=pick.room='library'
   }
 }
 // The landmark carries its own collision profile. Keep the portals open under the arches.
 const profile={0:[45,5,-3],1:[35,5,-3],3:[12,12,-5],9:[13,13,-8],11:[30,24,-7],12:[33,18,-6],16:[39,9,-2],18:[32,31,-10],19:[43,44,-14],34:[43,17,-8],35:[44,22,-10],39:[51,36,-10],47:[57,10,-4]}
 const [width,depth,dz]=profile[id]||[39,22,-9]
 const direction=isGate?1:0
 if(isGate){
   for(const s of [-1,1])fill(rectPoly(mx+s*(width*.25+1.55),mz+dz,width*.5-3.1,depth),1)
 }else fill(rectPoly(mx,mz+dz,width,depth),1)
 if(tower)fill(rectPoly(38,26,11,11),1)
 const markers=new Int32Array(total),queue=new Int32Array(total),offsets=[1,-1,W,-W]
 function flood(start,marks,goal=-1){
   let first=0,last=0;marks.fill(0)
   queue[last++]=start;marks[start]=-1
   while(first<last){
     const v=queue[first++]
     for(let j=0;j<4;j++){
       const k=v+offsets[j]
       if(marks[k]||grid[k])continue
       marks[k]=v
       if(k===goal)return
       queue[last++]=k
     }
   }
 }
 for(let i=0;i<W;i++){grid[i]=grid[total-i-1]=1}
 for(let i=0;i<H;i++){grid[i*W]=grid[i*W+W-1]=1}
 const start=index(mx,mz+25)
 grid[start]=0
 flood(start,markers)
 const accessible=(x,z)=>valid(x,z)&&!!markers[index(x,z)]
 const clear=(x,z)=>accessible(x,z)&&accessible(x-1,z)&&accessible(x+1,z)&&accessible(x,z-1)&&accessible(x,z+1)
 const nearby=(p,max=50)=>{
   if(clear(p.x,p.z))return p
   for(let j=1;j<=max;j++)for(let k=-j;k<=j;k++)for(const [dx,dz] of [[k,j],[k,-j],[j,k],[-j,k]]){
     if(clear(p.x+dx,p.z+dz))return {x:p.x+dx,z:p.z+dz}
   }
   return null
 }
 const joins=[]
 let unreachable=0
 for(const a of buildings){
   const candidates=[]
   for(const edge of runsOf(a.poly)){
     if(edge.len<2.36)continue
     for(const u of [0,.26,-.26]){
       const yaw=edge.yaw,xx=edge.x+Math.cos(yaw)*edge.len*u,zz=edge.z-Math.sin(yaw)*edge.len*u
       for(const rot of [yaw,yaw+PI]){
         const sn=Math.sin(rot),cs=Math.cos(rot)
         const x=xx+sn*2.47,z=zz+cs*2.47
         if(!clear(x,z)||grid[index(xx-sn*1.1,zz-cs*1.1)]!==1)continue
         const val=Math.min(edge.len,12)*1.78+lane[index(x,z)]*9+lane[index(xx+sn*6,zz+cs*6)]*3-Math.abs(u)*14
         candidates.push({x,z,yaw:rot,fx:xx,fz:zz,val})
       }
     }
   }
   let chosen=candidates.sort((a,b)=>b.val-a.val)[0]
   if(!chosen){
     for(const e of runsOf(a.poly)){
       for(const rot of [e.yaw,e.yaw+PI]){
         const dx=Math.sin(rot),dz=Math.cos(rot)
         if(grid[index(e.x+dx*2,e.z+dz*2)]!==2)continue
         for(let d=3;d<34;d++){
           const x=e.x+dx*d,z=e.z+dz*d
           if(grid[index(x,z)]===1)break
           if(!clear(x,z))continue
           const bridge=[1,e.x,e.z,x,z]
           joins.push(bridge);trace(bridge,2,2,true);flood(start,markers)
           chosen={x:e.x+dx*2.47,z:e.z+dz*2.47,yaw:rot,fx:e.x,fz:e.z};break
         }
         if(chosen)break
       }
       if(chosen)break
     }
   }
   if(!chosen){
     const edge=runsOf(a.poly)[0]
     let p=nearby(edge||a,40)||nearby(a,130)
     if(!p)throw Error('No outdoor access '+id+' '+a.name)
     const yaw=Math.atan2(p.x-edge.x,p.z-edge.z)
     // Courtyard annexes are reached through the shared exterior lobby.
     chosen={x:p.x,z:p.z,fx:p.x-1.97*Math.sin(yaw),fz:p.z-1.97*Math.cos(yaw),yaw}
     a.name='内院 · '+a.name
   }
   Object.assign(a,chosen)
   addSpot(a)
   if(a.primary||lane[index(a.x,a.z)]===0){
     let found=null
     for(let j=2;j<=26&&!found;j+=2)for(let k=0;k<24;k++){
       const dx=Math.cos(k*PI/12),dz=Math.sin(k*PI/12)
       const x=a.x+dx*j,z=a.z+dz*j
       if(!valid(x,z)||!lane[index(x,z)])continue
       let good=true
       for(let t=1;t<j;t++)if(!accessible(a.x+dx*t,a.z+dz*t))good=false
       if(good){found=[x,z];break}
     }
     if(found)joins.push([0,a.x,a.z,...found])
   }
 }
 for(const p of [emblem,tower].filter(Boolean))Object.assign(p,nearby(p,70))
 const sports=addSpot({kind:'sports',name:'田径运动场',key:'sports',yaw:field.angle,...nearby(field.pole,90)})
 field.goals=field.goals.map(g=>nearby(g,48)||sports)
 const entry=tower||emblem
 const begin=tower?{x:80,z:26,yaw:PI/2}:{x:mx,z:mz+32,yaw:0}
 const spawn={...nearby(begin),yaw:begin.yaw}
 const paths=new Int32Array(total)
 let end
 function route(from,to){
   if(!to)return []
   const k=index(to.x,to.z)
   if(k!==end){end=k;flood(k,paths)}
   let q=index(from.x,from.z),last=0
   const pts=[from]
   if(!paths[q])return pts
   while(paths[q]>0){
     if(paths[q]-q!==last)pts.push(coord(q))
     last=paths[q]-q;q=paths[q]
   }
   pts.push(to);return pts
 }
 function constrain(p,before){
   p.x=clamp(p.x,2-sx,sx-2);p.z=clamp(p.z,2-sz,sz-2)
   if(accessible(p.x,p.z))return false
   if(before){
     if(accessible(before.x,p.z))p.x=before.x
     else if(accessible(p.x,before.z))p.z=before.z
     else {p.x=before.x;p.z=before.z}
   }else{
     const q=nearby(p,70)||spawn;p.x=q.x;p.z=q.z
   }
   return true
 }
 function cameraDistance(x,z,dx,dz,ideal){
   for(let k=.25;k<ideal;k+=.155)if(grid[index(x+k*dx,z+k*dz)]===1)return Math.max(.27,k-.315)
   return ideal
 }
 function closest(p,range=3){
   let best=null,d=range
   for(const a of spots){
     if(Math.abs(a.x-p.x)>range||Math.abs(a.z-p.z)>range)continue
     const n=dist(p,a);if(n<d){best=a;d=n}
   }
   return best
 }
 const mainList=[tower,emblem,selected.dept,selected.hall,selected.dorm,selected.food,selected.library,sports,selected.lab,selected.shop,selected.cafe].filter(Boolean)
 return {id,school,academic,raw,water,buildings,spots,mainList,selected,entry,emblem,tower,field,spawn,roads:[...roads,...joins],range,grid,lane,index,accessible,nearby,clear,route,constrain,cameraDistance,closest,unreachable,
  campus:campusName[id],label:school.school+' · '+campusName[id]}
}
