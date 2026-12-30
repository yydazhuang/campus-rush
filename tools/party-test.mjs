import assert from 'node:assert/strict'
import {fresh} from '../src/save.js'
import {byUid,people,companyIds,initSocial,befriend,adjust} from '../src/social-model.js'
import {callOut,leaveMember,overrideOf,positionAt,eveningPlan,book,checkClock} from '../src/social-time.js'
import {evolve,partnerOf} from '../src/social-dynamics.js'
import {groupGoal,groupWindow} from '../src/social-group.js'
import {walkSample} from '../src/schedules.js'
import {createPlan} from '../src/school-plan.js'

// Upgrade a single-companion 1.9 save without losing a relationship, activity or booking.
const s=fresh()
s.social.version=1
callOut(s,byUid.get(0),53,'entry',true)
s.social.trip=groupGoal(s,53,'meal')
delete s.social.party
s.social.couple=0
befriend(s,0);adjust(s,0,75)
assert(book(s,{uid:1,day:2,start:1100,end:1135,kind:'meal',place:'food',at:53}))
delete s.social.bookings[0].party
const copy=JSON.parse(JSON.stringify(s))
initSocial(copy);evolve(copy)
assert.deepEqual(companyIds(copy),[0])
assert.equal(copy.social.couple,0)
assert.equal(copy.social.trip.kind,'meal')
assert.equal(copy.social.bookings[0].uid,1)
assert.deepEqual(copy.social.bookings[0].party,[])
assert.equal(partnerOf(copy,0),null)
for(const id of [1,2])befriend(copy,id)
copy.social.party=[1,2]
assert(companyIds(copy).every(u=>positionAt(copy,byUid.get(u)).withMe))
assert(leaveMember(copy,0))
assert.equal(copy.social.trip.uid,1)
assert.deepEqual(companyIds(copy),[1,2])
assert.equal(copy.social.couple,0)
copy.day++
checkClock(copy);assert.deepEqual(companyIds(copy),[])
const first=fresh()
const ab=groupWindow(first,0)
assert(ab.at>first.minutes)
first.minutes=ab.at
assert.equal(groupWindow(first,0).at,first.minutes)
const evening=fresh()
let walks=0
for(const day of [1,2,3,4,5,6,7]){
 evening.day=day;evening.minutes=1311;evolve(evening)
 for(const w of people){
   const v=eveningPlan(evening,w.uid)
   if(!v||v.duo.uid<w.uid)continue
   const other=byUid.get(v.duo.uid)
   const r=positionAt(evening,w),q=positionAt(evening,other)
   assert.equal(q.duo.uid,w.uid)
   assert.equal(q.start,r.start)
   assert.equal(q.end,r.end)
   if(day===1&&w.id<53){
     const p=createPlan(w.id)
     const pose=a=>walkSample(p,a.id,a.slot,1,1311,overrideOf(evening,a.uid))
     const u=pose(w),z=pose(other)
     assert(Math.hypot(u.x-z.x,u.z-z.z)<3.2)
     for(const at of [u,z,u.spot,z.spot])assert(p.accessible(at.x,at.z))
   }
   walks++
 }
}
assert(walks>0)
console.log('PASS 1.9 migration, team succession, timetable priority, mutual evening plans',walks)
