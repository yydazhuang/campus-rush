import {branchA} from './branch-a.js'
import {branchB} from './branch-b.js'
import {gameTitles} from './side-games.js'
import {dist} from './mesh.js'

export const dailyScenes={
 study:['library','study','去馆里自习'],meal:['food','food','吃本楼限定餐'],
 latte:['cafe','coffee','喝杯拿铁'],nap:['dorm','bed','在床边小睡'],jog:['sports',null,'跑完一圈']
}
export const miniTitles={...gameTitles,...Object.fromEntries(Object.entries(dailyScenes).map(([k,a])=>[k,a[2]])),talk:'当面交接'}
export const chapters=[...branchA,...branchB].map(({theme,source,inspiration,cast},id)=>({
 id,theme,source,inspiration,
 cast:cast.map(([name,role,place,issue,a,b,left,right],slot)=>({
   id,slot,name,role,place,issue,react:[left,right],uid:18000+id*3+slot,
   routes:[a,b].map(([title,kind,item,line],index)=>({title,kind,item,line,index,game:gameTitles[kind]}))
 }))
}))
export const next=i=>(i+1)%3,previous=i=>(i+2)%3
export function blankStory(){return {choices:[0,0,0],track:null,peace:0,team:0,order:[],assist:0}}
export function story(s,id){
 s.friendStories??={}
 return s.friendStories[id]??=blankStory()
}
export const total=x=>x.choices.filter(v=>v>0).length
export const completed=s=>Object.values(s.friendStories||{}).reduce((v,x)=>v+total(x),0)
export const phase=(x,i)=>x.choices[i]>0?2:x.choices[i]<0?1:0
export const affinity=(x,i)=>{
 const before=x.choices[previous(i)],now=x.choices[i]
 const prior=before===1?(x.peace&(1<<i)?0:-1):before===2?2:0
 return Math.min(5,(now===1?3:now===2?1:0)+prior+((x.team&(1<<next(i)))?1:0))
}
export const ending=x=>{
 if(!x||total(x)<3)return -1
 const both=x.choices.filter(v=>v===2).length
 return both===0?0:both===3?2:1
}
export const epilogueTitles=['独当一面','各有着落','并肩同行']
export const perks=['本楼限定餐半价','本楼普通自习多 1 人气','本楼拿铁半价']
export const perk=(s,p,n)=>p!=null&&ending(s.friendStories?.[p.id])===n
export const reactions=(x,i)=>{
 const a=x.choices[previous(i)]
 return a>0?a:0
}
export function relationLabel(n){return n>=4?'知己':n>=2?'好友':n===1?'投缘':n<0?'有心结':'初识'}
export function validChoice(x,i,choice){
 return [0,1,2].includes(i)&&[0,1].includes(choice)&&x.choices[i]<=0&&!(choice===1&&affinity(x,i)<0)
}
export function agree(x,i,r,aid=false){
 if(!validChoice(x,i,r)||aid&&(r!==1||affinity(x,i)<2))return false
 x.choices[i]=-1-r
 x.assist=aid?x.assist|(1<<i):x.assist&~(1<<i)
 x.track=i
 return true
}
export function pending(x,i=x.track){
 if(!Number.isInteger(i)||!(x.choices[i]<0))return null
 return -x.choices[i]-1
}
export function completeStory(s,id,i,r){
 const x=story(s,id)
 // An accepted promise survives a change in another person's attitude.
 if((r!==0&&r!==1)||pending(x,i)!==r)return null
 const before=chapters[id].cast.map((_,j)=>affinity(x,j))
 x.choices[i]=r+1
 if(x.assist&(1<<i))x.team|=1<<i
 x.order.push(i)
 x.track=null
 const changes=[]
 for(const v of chapters[id].cast){
   const score=affinity(x,v.slot),delta=score-before[v.slot]
   const friends=s.contacts.includes(v.uid)
   if(score>=2&&!friends)s.contacts.push(v.uid)
   if(score<2&&friends&&!s.social?.friends?.[v.uid]?.friend&&s.social?.couple!==v.uid)s.contacts=s.contacts.filter(k=>k!==v.uid)
   if(delta)changes.push({name:v.name,delta,score})
 }
 return {changes,cash:r===0?24:12,rep:r===0?1:3,final:ending(x)}
}
export function actorDoor(p,slot){
 const place=chapters[p.id].cast[slot].place
 return place==='entry'?p.entry:p.selected[place]
}
// Pick a walkable spot beside the entrance, plus a position facing each speaker.
// Both are on the campus path network. Avoid blocking incoming players.
export function castPositions(p,mentor=p.spawn){
 const used=[mentor,p.spawn]
 return chapters[p.id].cast.map(actor=>{
   const door=actorDoor(p,actor.slot)
   const at=(d,theta)=>({x:door.x+Math.sin(theta)*d,z:door.z+Math.cos(theta)*d})
   for(let limit of [1,0]){
     for(let d=4;d<44;d+=1.16)for(let k=0;k<28;k++){
       const angle=(door.yaw||0)+(k%2?-1:1)*(Math.floor(k/2)+1)*Math.PI/14
       const a=at(d,angle)
       if(!p.clear(a.x,a.z)||p.closest(a,2.9)||used.some(v=>dist(v,a)<(limit?4.15:2.95)))continue
       for(let n=0;n<8;n++){
         const yaw=angle+(n%2?-1:1)*Math.ceil(n/2)*Math.PI/4
         const b={x:a.x+1.78*Math.sin(yaw),z:a.z+1.78*Math.cos(yaw)}
         if(!p.clear(b.x,b.z)||p.closest(b,3.55)||used.some(v=>dist(v,b)<2.6))continue
         used.push(a)
         return {...a,yaw:yaw+Math.PI,door,spot:{...b,yaw:yaw+.89,i:door.i,icon:'users',name:actor.name}}
       }
     }
   }
   throw Error('无法安排角色站位 '+p.id+' '+actor.name)
 })
}
