import {places} from './data.js'
import {rectPoly} from './school-plan.js'
import {dist} from './mesh.js'
import {roomAt} from './rooms.js'
const buildings=[
 ['hall','hall',3,28,43],['food','food',3,29,36],['dorm','dorm',6,24,53],
 ['library','library',4,34,49],['lab','lab',4,32,44],['cafe','cafe',2,17,24],
 ['shop','shop',2,18,24],['science','dept',4,30,47],['lit','library',3,24,38],
 ['dorm2','dorm',4,20,41],['intl','dorm',5,23,45]
]
export function createMainPlan(world=null){
 const selected={},raw={scale:1}
 const spots=buildings.map(([mainId,room,levels,width,depth],i)=>{
   const p=places[mainId],yaw=roomAt(mainId)[5],primary=!selected[room]
   const door={...p,mainId,room,kind:room,i,yaw,primary,levels,h:levels*3.6,poly:rectPoly(0,0,width,depth,0)}
   if(primary)selected[room]=door
   return door
 })
 const entry={...places.lake,name:'明镜湖广场',kind:'landmark',i:11,yaw:-.75}
 const sports=selected.sports={...places.gym,name:'西区球场',kind:'sports',i:12,yaw:PI_OVER_TWO}
 const club={...places.club,kind:'club',i:13,yaw:0}
 spots.push(entry,sports,club)
 const clear=(x,z)=>{
   if(!world)return true
   const pt={x,y:0,z}
   world.clampPos(pt,.6)
   return Math.hypot(pt.x-x,pt.z-z)<.01
 }
 const closest=(point,r=3)=>spots.find(k=>dist(k,point)<r)
 function nearby(q){
   if(clear(q.x,q.z))return q
   for(let i=1;i<35;i++)for(let n=0;n<32;n++){
     const x=q.x+i*Math.cos(n*.196),z=q.z+i*Math.sin(n*.196)
     if(clear(x,z))return {x,z}
   }
   return entry
 }
 const school={school:'地球oline',short:'主楼',id:53,errand:{dish:'番茄鸡蛋饭'}}
 const constrain=q=>world?.clampPos(q,.31)
 return {id:53,name:'主校区',label:'地球oline · 主校区',raw,school,academic:{faculty:'通识学院',major:'通识课程',title:'新生课堂'},entry,spawn:{x:0,z:46,yaw:0},spots,buildings:spots.slice(0,11),selected,clear,nearby,closest,constrain}
}
const PI_OVER_TWO=Math.PI/2
