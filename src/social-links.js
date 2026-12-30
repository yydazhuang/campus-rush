// The first two students in each building's exchange slots meet through an
// authored episode. Pair the remaining 14 in seven distinct round-trip rings.
import {crossStories} from './social-stories.js'
import {residentsPerCampus} from './population.js'
const links=new Map()
const connect=(a,i,b,j,day,place,title,episode=null)=>{
 const data={day,at:a,place,title,episode}
 for(const [id,slot,otherId,otherSlot] of [[a,i,b,j],[b,j,a,i]]){
   const key=id*residentsPerCampus+slot
   if(links.has(key))throw Error('排期重复 '+key)
   links.set(key,{...data,otherId,otherSlot})
 }
}
crossStories.forEach(({host,guest,to,place,title},i)=>connect(i,host,to,guest,i%7+1,place,title,i))
const free=crossStories.map((_,i)=>Array.from({length:residentsPerCampus},(_,j)=>j).filter(j=>!links.has(i*residentsPerCampus+j)))
const exchanges=[
 ['library','互换读书笔记'],['sports','合练接力'],['lab','排练创意展示'],['cafe','画交换明信片'],
 ['food','互荐食堂新菜'],['entry','协作拍摄校景'],['hall','排演迎新小品']
]
for(let i=0;i<53;i++)for(let k=0;k<7;k++){
 const j=(i+[3,7,11,14,18,21,25][k])%53
 connect(i,free[i][k*2],j,free[j][k*2+1],(i+k*3)%7+1,...exchanges[k])
}
// Preserve existing pairs. Distribute newer clubs over the week.
for(let i=0;i<53;i++)for(let k=7;k<(residentsPerCampus-2)/2;k++){
 const j=(i+1+(k*11+7)%52)%53
 connect(i,free[i][k*2],j,free[j][k*2+1],(i+k*3)%7+1,...exchanges[(i+k)%7])
}
export const weeklyPair=(id,slot)=>id>=0&&id<53&&slot>=0&&slot<residentsPerCampus?links.get(id*residentsPerCampus+slot):undefined
export function guestsAt(id){
 return Array.from({length:residentsPerCampus},(_,i)=>weeklyPair(id,i)).filter(l=>l?.at===id)
}
