import {strict as A} from 'node:assert'
import {sites} from './src/atlas.js'
import {fresh} from './src/save.js'
import {chapters,actorDoor,dailyScenes,miniTitles,affinity,agree,story,phase,ending,perk,next,reactions,castPositions,completeStory} from './src/branch-model.js'
import {endings} from './src/branch-endings.js'
import {createPlan} from './src/school-plan.js'
import {buildingSpec,drawLevel} from './src/blueprint.js'
import {arrange} from './src/fitout.js'
import {collisionPlan} from './src/indoor-motion.js'
import {dist} from './src/mesh.js'
const seen=new Set(),modes={},results=[0,0,0]
A.equal(chapters.length,53)
A.equal(endings.length,53)
A.equal(new Set(sites.map(a=>a.school)).size,53)
A.equal(new Set(endings.flat()).size,159)
A.equal(new Set(chapters.map(v=>v.theme)).size,53)
let solves=0,stakes=0,friendOffers=0,blocked=0
for(const ch of chapters){
 const id=ch.id,site=sites[id],p=createPlan(id)
 A(site.school.endsWith('楼'));A(!/大学|大學/.test(JSON.stringify([site,ch,endings[id]])))
 A.equal(ch.cast.length,3)
 A.equal(new Set(ch.cast.map(v=>v.place)).size,3)
 A(ch.inspiration.length>10)
 A(['http:','https:'].includes(new URL(ch.source).protocol))
 const pos=castPositions(p)
 for(const v of ch.cast){
   A(!seen.has(v.name),v.name);seen.add(v.name)
   const q=pos[v.slot]
   A(actorDoor(p,v.slot))
   A(dist(q,q.spot)<2.65);A(p.route(p.spawn,q.spot).length>1)
   A(p.clear(q.x,q.z));A(!p.closest(q.spot,3.45))
   A(v.issue&&v.react[0]!==v.react[1])
   A.equal(new Set(v.routes.map(x=>x.kind)).size,2,v.name)
   for(const route of v.routes){
     A(route.title&&route.item&&route.line&&miniTitles[route.kind])
     modes[route.kind]=(modes[route.kind]||0)+1
     const daily=dailyScenes[route.kind]
     if(!daily||!daily[1])continue
     const door=p.selected[daily[0]],level=drawLevel(buildingSpec(p,door),1),model=collisionPlan(level),points=arrange(level,model)
     const target=points.find(a=>a.key===daily[1])
     A(target&&model.route({x:0,z:6.631},target).length,site.school+' '+daily[1])
     if(route.kind==='meal')A(points.some(q=>q.key==='table'))
   }
 }
 const orders=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]]
 for(const order of orders)for(let mask=0;mask<8;mask++){
   let s=fresh()
   // Existing saves did not contain the new relationship model.
   delete s.friendStories
   for(const i of order){
     const state=story(s,id),r=mask>>i&1
     if(affinity(state,i)<0&&r===1){
       A.equal(agree(state,i,r),false)
       state.peace|=1<<i;blocked++
     }
     const support=r===1&&affinity(state,i)>=2
     if(support)friendOffers++
     A(agree(state,i,r,support))
     A.equal(phase(state,i),1)
     s=JSON.parse(JSON.stringify(s))
     const event=completeStory(s,id,i,r),x=story(s,id)
     A(event);A.equal(phase(x,i),2);A.equal(completeStory(s,id,i,r),null)
     A.equal(agree(x,i,0),false)
     A.equal(reactions(x,next(i)),r+1)
     for(const member of ch.cast)A.equal(s.contacts.includes(member.uid),affinity(x,member.slot)>=2)
     stakes++
   }
   const x=story(s,id),e=ending(x)
   A.equal(e,mask===0?0:mask===7?2:1)
   A(perk(s,p,e));A.equal(ending(story(s,(id+1)%53)),-1)
   A(endings[id][e]);results[e]++;solves++
 }
 const save=fresh(),x=story(save,id)
 A(agree(x,1,1));A(agree(x,0,0));A(completeStory(save,id,0,0));A(completeStory(save,id,1,1))
}
console.log({actors:seen.size,modes,solves,stakes,friendOffers,blocked,results})
