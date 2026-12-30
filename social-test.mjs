import assert from 'node:assert/strict'
import {people,byUid,scoreOf,network,adjust,historyOf,befriend,initSocial,freshSocial,crossPair,romanceCheck,socialTypes,absolute} from './src/social-model.js'
import {weeklyPair} from './src/social-links.js'
import {crossStories} from './src/social-stories.js'
import {fresh} from './src/save.js'
import {book,unbook,checkClock,blocksJump,nextSlot,positionAt,agenda,pairNow} from './src/social-time.js'
import {buildFeed,replyPost,postCard} from './src/social-feed.js'
const s=fresh()
assert.equal(people.length,3416)
assert.equal(byUid.size,3416)
assert.equal(new Set(people.map(v=>v.name)).size,3416)
assert.equal(new Set(people.map(v=>JSON.stringify(agenda(s,v)))).size,3416)
const all=new Set()
let dates=0
for(const w of people){
  assert(w.age>=18)
  assert(w.ties.length>=4&&network(s,w).some(v=>v.id!==w.id),w.name)
  for(const tie of w.ties)assert(byUid.get(tie.uid).ties.some(v=>v.uid===w.uid&&v.tie===tie.tie))
  if(w.id!==53){
    const p=weeklyPair(w.id,w.slot)
    assert.notEqual(p.otherId,w.id)
    const q=weeklyPair(p.otherId,p.otherSlot)
    assert.equal(q.otherId,w.id);assert.equal(q.otherSlot,w.slot)
    assert.equal(q.day,p.day)
    all.add([w.id*64+w.slot,p.otherId*64+p.otherSlot].sort().join('-'))
  }
  for(const k of Object.keys(socialTypes)){
    const v=nextSlot(s,w,k)
    assert(v&&v.start<v.end&&v.end<=1360&&v.day>=s.day,w.name+' '+k)
    assert(book(s,v))
    const row=positionAt(s,w,v.day,v.start+1)
    assert(row.appointment&&row.place===v.place&&row.at===v.at)
    assert(!book(s,v));assert(blocksJump(s,v.day,v.end))
    unbook(s,s.social.bookings[0]);dates++
  }
}
assert.equal(all.size,1696)
assert.equal(crossStories.length,53)
for(let i=0;i<53;i++){
  const [a,b]=crossPair(i),link=weeklyPair(a.id,a.slot)
  const event={...s,day:link.day,minutes:1000}
  assert.equal(pairNow(event,a)?.uid,b.uid)
  assert.equal(pairNow(event,b)?.uid,a.uid)
  assert.equal(positionAt(event,b).at,a.id)
  assert.equal(positionAt(event,b).place,crossStories[i].place)
}
const w=people[0],uid=w.uid
s.day=1;s.minutes=495
assert(romanceCheck(s,uid))
adjust(s,uid,88);befriend(s,uid)
assert(romanceCheck(s,uid))
historyOf(s,uid).done={class:1,meal:2}
assert.equal(romanceCheck(s,uid),'')
s.social.couple=uid
assert(romanceCheck(s,uid))
const ap=nextSlot(s,w,'date')
assert(book(s,ap))
const loaded=JSON.parse(JSON.stringify(s));initSocial(loaded)
assert.equal(loaded.social.couple,uid);assert.equal(loaded.social.bookings.length,1)
const before=scoreOf(loaded,uid)
loaded.day=ap.day;loaded.minutes=ap.start+21;checkClock(loaded)
assert.equal(scoreOf(loaded,uid),before-5)
assert(!loaded.social.bookings.length)
assert(loaded.social.friends[uid].missed)
checkClock(loaded);assert.equal(scoreOf(loaded,uid),before-5)
const old={...fresh(),contacts:[0,200,8102,18007],social:{...freshSocial(),version:0}}
initSocial(old);assert.equal(old.contacts.length,4);assert(old.contacts.every(n=>old.social.friends[n].friend))
const serialized=JSON.stringify(old);initSocial(old);assert.equal(JSON.stringify(old),serialized)
const post=buildFeed(s,53)[0]
assert(replyPost(s,post,'<script>bad</script>'))
assert(!postCard(s,post).includes('<script>'))
console.log('Verified 3416 distinct students, 1696 recurring pairs, 53 cross stories,',dates,'bookable events, legacy contacts, romance thresholds, timeline, cancellation and no-show effects.')
