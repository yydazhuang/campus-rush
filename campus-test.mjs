import {createPlan} from './src/school-plan.js'
import {sites} from './src/atlas.js'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const results=[]
for(const user of sites){
 const t=performance.now(),p=createPlan(user.id)
 const errors=[]
 for(const a of [p.spawn,...p.spots,...p.field.goals]){
   if(!p.accessible(a.x,a.z)||!Number.isFinite(a.x+a.z))errors.push(a.name||'操场')
   if(a.room&&p.closest(a)!==a)errors.push(a.name+'入口重叠')
 }
 let far=0
 for(const a of p.buildings)if(Math.hypot(a.fx-a.x,a.fz-a.z)>5)far++
 for(const kind of ['dept','hall','dorm','food','library','sports','lab'])assert(p.mainList.some(a=>a.kind===kind))
 const length=p.route(p.spawn,p.selected.food).length
 if(length<2)errors.push('route '+length)
 const item={school:user.school,campus:p.campus,buildings:p.buildings.length,doors:p.spots.filter(a=>a.room).length,roads:p.roads.length,field:p.field.mapped?'base':'added',errors,far,faculty:p.academic.faculty,major:p.academic.major}
 console.log(p.id,p.school.school,p.buildings.length,p.roads.length,p.field.mapped?'field':'extra',p.unreachable,far,errors.join('/'),Math.round(performance.now()-t)+'ms')
 results.push(item)
}
console.log('All',results.reduce((n,a)=>n+a.buildings,0),results.reduce((n,a)=>n+a.doors,0),results.reduce((n,a)=>n+a.roads,0))
writeFileSync('data/stats.json',JSON.stringify(results,null,1))
assert.equal(results.reduce((n,a)=>n+a.errors.length,0),0)
