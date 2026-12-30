import assert from 'node:assert/strict'
import fs from 'node:fs'
import {english} from './src/localize.js'
import {branch} from './src/en/branch.js'
import {campus} from './src/en/campus.js'
import {stories} from './src/en/stories.js'
import {people} from './src/social-model.js'
import {sites} from './src/atlas.js'
import {createPlan} from './src/school-plan.js'
import {scheduleFor} from './src/schedules.js'
import {here} from './src/social-time.js'
import {academics} from './src/academics.js'
const check=(v,where)=>{
 const result=english(v)
 assert(result.trim()&&!/[\u3400-\u9fff]|undefined|NaN/.test(result),where+' '+v+' -> '+result)
}
assert(Object.keys(branch).length>=1855)
assert.equal(Object.keys(stories).length,1166)
for(const source of [branch,campus,stories])for(const [key,value] of Object.entries(source)){
 assert(!/[\u3400-\u9fff]/.test(value),key)
 check(key,'dialogue')
}
assert.equal(english('马清圆'),'Ma Qingyuan')
assert.equal(english('龙岗薯塔楼'),'Longgang Spiral Hall')
assert.equal(english('走进201 标准教室'),'Enter 201 Classroom')
assert.equal(english('离开301 4人寝室'),'Leave 301 4-person room')
let buildings=0
for(const s of sites){
 const p=createPlan(s.id)
 check(s.school,s.id);check(s.name,s.id);check(academics[s.id].major,s.id)
 for(const e of p.spots){
   check(e.name,s.id)
   if(e.room)buildings++
 }
}
for(const student of people){
 check(student.name,student.uid)
 check(student.role,student.uid)
 for(const row of scheduleFor(student.id,student.slot,1)){
   check(row.title,student.uid)
   check(here(row),student.uid)
 }
}
assert.equal(people.length,3416)
assert.equal(buildings,6397)
const bundle=fs.readFileSync('index.html','utf8')
assert(!bundle.includes('window.qaLife')&&!bundle.includes('window.qaAct'))
assert(bundle.includes('Campus Rush · EarthOline'))
console.log('English coverage verified', {students:people.length,buildings,districts:sites.length,storyEntries:Object.keys(stories).length,branchEntries:Object.keys(branch).length})
