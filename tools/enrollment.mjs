// Regenerate after changing room geometry, furniture, campus doors or population.
// Only room/seat identifiers and access cells are saved, never a scene or a path grid.
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {residentsPerCampus,mainResidents} from '../src/population.js'
import {createPlan} from '../src/school-plan.js'
import {createMainPlan} from '../src/main-plan.js'
import {buildingSpec,drawLevel} from '../src/blueprint.js'
import {arrange} from '../src/fitout.js'
import {collisionPlan} from '../src/indoor-motion.js'

const keys=['dorm','hall','dept','lab','food','library','cafe','shop']
const wanted={
 dorm:['sleep'],hall:['class','theatre','seminar','computer'],
 dept:['studio','seminar','computer','class','theatre'],lab:['studio','computer','seminar','class'],
 food:['dining','stall','coffee'],library:['reading','team','shelf','archive','computer','seminar','theatre','studio'],
 cafe:['coffee','team','reading'],shop:['store','coffee','team']
}
const hub={x:0,z:6.75}
const near=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const round=q=>({x:Math.round(q.x*4)/4,z:Math.round(q.z*4)/4})
function allocation(ground,d,floor,place,needed){
 const level=drawLevel(buildingSpec(ground,d),floor),physics=collisionPlan(level)
 const spots=arrange(level,physics),used=[],benches=[],space=[]
 // Protect the same seats and beds used by the player's action animations.
 const owned=spots.flatMap(x=>x.seat?[x.seat]:[])
 function access(q,zone,max=1.64){
   const path=physics.route(q,hub)
   if(path.length<2)return
   const p=path[1]
   if(near(q,p)>max||level.locate(p)!==zone)return
   const legal={...p}
   physics.constrain(legal)
   if(near(p,legal)>.03)return
   let steps=0
   for(let j=2;j<path.length;j++)steps+=near(path[j],path[j-1])
   return [Math.round(p.x*4),Math.round(p.z*4),Math.ceil(steps)]
 }
 for(const z of level.zones){
   if(!wanted[place].includes(z.type))continue
   const home=place==='dorm'
   const row=[]
   for(const [j,item] of (home?z.berths:z.items).entries()){
     if(home?item.owner:item.kind!=='seat')continue
     const q=home?item:{x:z.x-item.z*z.side,z:z.z+item.x*z.side}
     if(!home&&(used.some(v=>near(v,q)<.57)||owned.some(v=>near(v,q)<.58)))continue
     const approach=access(home?item.access:q,z,home?1.73:2.13)
     if(!approach)continue
     used.push(q)
     // 1 = seated, 2 = low bed, 3 = upper/loft bed
     row.push({d,floor,z,key:j,flag:home?(item.upper?3:2):1,approach})
   }
   if(row.length)benches.push(row)
   if(home&&used.length>=needed||!home&&used.length>=needed+8)break
 }
 if(place!=='dorm'&&used.length<needed){
   // In a small lounge or shop use a legal standing position near a table or
   // window instead of assigning a player seat or reusing someone else's chair.
   for(const z of level.zones){
     const row=[]
     for(let depth=.84;depth<z.depth-.45&&space.length<needed;depth+=1.15){
       for(const dir of [-1,1])for(let x=z.width/2-.75;x>.26;x-=1.17){
         const q=round({x:z.x+depth*z.side,z:z.z+x*z.side*dir})
         if(used.some(v=>near(v,q)<1)||owned.some(v=>near(v,q)<.87)||z.points.some(v=>near(v,q)<.84))continue
         const approach=access(q,z,.01)
         if(!approach)continue
         used.push(q)
         row.push({d,floor,z,key:-1,flag:0,approach})
       }
       if(row.length>=needed)break
     }
     if(row.length)space.push(row)
     if(space.reduce((n,x)=>n+x.length,0)>=needed)break
   }
 }
 // Detach the small room records from furniture and physics before collecting
 // another level. The actual model will be built lazily in the game.
 return [benches,space].map(groups=>groups.map(group=>group.map(({d,floor,z,key,flag,approach})=>({
   door:d.i,name:d.name,main:d.mainId||'',floor,zone:z.index,room:z.title,code:z.code,key,flag,approach
 }))))
}
function fillAcrossFloors(groups,capacity){
 const result=[]
 // A room is filled as a unit, then the next group takes a classroom on
 // another floor. Leave room for several classes even in one large hall.
 let remain=true
 while(remain&&result.length<capacity){
   remain=false
   for(const rows of groups){
     if(!rows.length)continue
     const row=rows[0],chunk=row.splice(0,Math.min(8,capacity-result.length))
     result.push(...chunk)
     if(!row.length)rows.shift()
     remain=true
     if(result.length===capacity)break
   }
 }
 return result
}
function assignments(p,place,n){
 const primary=p.selected[place]
 const doors=[primary,...p.spots.filter(d=>d!==primary&&d.room===place&&!d.landmark&&d.kind!=='landmark')]
 const selected=[],backups=[]
 for(const d of doors){
   const spec=buildingSpec(p,d),primaryMain=p.id===53&&['dorm','library'].includes(place)
   const cap=primaryMain?Math.ceil(n/doors.length):n-selected.length
   const byFloor=[],extra=[]
   for(let f=1;f<=spec.levelCount;f++){
     const [rows,space]=allocation(p,d,f,place,cap)
     byFloor.push(rows);extra.push(space)
   }
   selected.push(...fillAcrossFloors(byFloor,cap))
   backups.push(...fillAcrossFloors(byFloor,n),...fillAcrossFloors(extra,n))
   if(selected.length>=n)break
   if(!primaryMain&&place==='shop'&&selected.length+backups.length>=n)break
 }
 if(selected.length<n){
   backups.sort((a,b)=>b.flag-a.flag)
   selected.push(...backups.slice(0,n-selected.length))
 }
 assert.equal(selected.length,n,p.id+' '+place+' slots')
 if(p.id===53&&['dorm','library'].includes(place)){
   // Keep the 24 original students' three home buildings in slot % 3 order.
   const stride=Math.ceil(n/doors.length)
   return Array.from({length:n},(_,i)=>selected[i%doors.length*stride+Math.floor(i/doors.length)])
 }
 return selected
}
function campus(p){
 const n=p.id===53?mainResidents:residentsPerCampus
 const rooms=[],doors={},index=new Map(),places={}
 const lifts=new Map()
 for(const place of keys){
   const data=assignments(p,place,n)
   places[place]=data.map(o=>{
     const roomKey=[o.door,o.floor,o.zone].join('.')
     if(!index.has(roomKey)){
       index.set(roomKey,rooms.length)
       rooms.push([o.door,o.floor,o.zone,o.code,o.room])
       doors[o.door]=[o.name,o.main]
     }
     const bucket=o.door+':'+o.floor
     const count=lifts.get(bucket)||0
     lifts.set(bucket,count+1)
     const elevator=o.floor>1&&count<4?count:-1
     return [index.get(roomKey),o.key,o.flag,...o.approach,elevator]
   })
   assert.equal(new Set(places[place].map(a=>a.join(','))).size,n)
   if(place==='dorm')assert(data.every(d=>d.flag>=2))
 }
 return {doors,rooms,places}
}
const all=[]
for(let i=0;i<54;i++){
 const plan=i===53?createMainPlan():createPlan(i)
 const c=campus(plan)
 all.push(c)
 if(process.env.DEBUG_ENROLLMENT)console.log(i,c.rooms.length,Object.keys(c.doors).length,Object.fromEntries(keys.map(k=>[k,c.places[k].filter(a=>!!a[2]).length])))
}
const encoded=JSON.stringify(all)+'\n'
writeFileSync(new URL('../data/enrollment.json',import.meta.url),encoded)
console.log('Precomputed',all.length,'campuses,',all.reduce((s,c)=>s+c.places.dorm.length,0),'residents,',Buffer.byteLength(encoded),'bytes.')
