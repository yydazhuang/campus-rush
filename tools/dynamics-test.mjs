import assert from 'node:assert/strict'
import {fresh} from '../src/save.js'
import {people,student,byUid,adjust,befriend} from '../src/social-model.js'
import {statusAt,studentHome} from '../src/schedules.js'
import {evolve,pairsFor,recentEvents,partnerOf,pairOf,bondGroup,mediate} from '../src/social-dynamics.js'

const copy=s=>JSON.parse(JSON.stringify(s))
const jump=(s,day,minutes)=>{s.day=day;s.minutes=minutes;return evolve(s)}
const same=(x,y)=>assert(JSON.stringify(x.social.dynamics)===JSON.stringify(y.social.dynamics),'快进、逐时推进与读档后结果不一致')
const initial=fresh()
assert(evolve(initial)>0)
assert.equal(evolve(initial),0)
const seeds=recentEvents(initial)
assert.equal(new Set(seeds.filter(e=>e.canMediate).map(e=>e.at)).size,54)
assert(seeds.some(e=>e.kind==='couple')&&seeds.some(e=>e.kind==='crush'))
const watch=seeds.find(e=>e.kind==='couple')
assert.equal(partnerOf(initial,watch.a),watch.b)
assert.equal(partnerOf(initial,watch.b),watch.a)
assert.equal(mediate(initial,watch.a,watch.b),null)

// A legacy player relationship takes precedence even when restored after a
// pre-existing NPC relationship. UID 0 is a valid student.
const loaded=copy(initial)
loaded.social.couple=watch.a
assert.equal(partnerOf(loaded,watch.a),null)
assert.equal(partnerOf(loaded,watch.b),null)
assert.equal(pairOf(loaded,watch.a,watch.b).stage,'ex')
const protectedSave=fresh()
protectedSave.social.couple=watch.a
const closeFriend=seeds.find(e=>e.kind==='crush').a
adjust(protectedSave,closeFriend,80);befriend(protectedSave,closeFriend)
evolve(protectedSave)
assert.equal(partnerOf(protectedSave,watch.a),null)
assert.equal(pairOf(protectedSave,watch.a,watch.b).stage,'friend')

// A group creates new contacts in both directions, once per pair per day.
const party=copy(initial),a=student(53,0).uid,b=student(8,27).uid,c=student(18,29).uid
assert.equal(pairOf(party,a,b),null)
const group=bondGroup(party,[-1,a,a,b,c,9999999],'meal')
assert.equal(group.length,3)
assert(group.every(e=>e.kind==='meet'))
assert(pairsFor(party,b).some(v=>v.uid===a))
assert.equal(pairOf(party,a,b).score,pairOf(party,b,a).score)
assert.equal(bondGroup(party,[b,c,a],'party').length,0)
for(let d=2;d<=4;d++){
  jump(party,d,800);bondGroup(party,[a,b,c],'club')
}
assert(pairOf(party,a,b).score>34)
assert.notEqual(pairOf(party,a,b).stage,'known')

// Compare the same disagreement with and without timely intervention.
const unattended=copy(initial)
jump(unattended,2,1439)
const split=recentEvents(unattended).find(e=>e.kind==='breakup'&&pairOf(initial,e.a,e.b)?.canMediate)
assert(split)
const helped=copy(initial)
const resolution=mediate(helped,split.b,split.a)
assert.equal(resolution.kind,'repair')
assert.equal(mediate(helped,split.a,split.b),null)
jump(helped,2,1439)
assert.equal(partnerOf(helped,split.a),split.b)
assert.equal(pairOf(unattended,split.a,split.b).stage,'ex')
assert.equal(partnerOf(unattended,split.a),null)
const conflict=seeds.find(e=>e.canMediate&&partnerOf(initial,e.a)==null)
assert.equal(bondGroup(copy(initial),[conflict.a,conflict.b],'party')[0].kind,'repair')

// Check every physical meeting against the source clock and floor plan.
const stepped=copy(initial),direct=copy(initial)
let reloaded=copy(initial),checked=0,example=null
const seen=new Set(),kinds=new Set(),active=new Set()
for(let day=1;day<=7;day++){
  for(const minute of [495,720,960,1200,1439]){
    jump(stepped,day,minute)
    jump(reloaded,day,minute)
    for(const e of recentEvents(stepped)){
      if(seen.has(e.key))continue
      seen.add(e.key);kinds.add(e.kind);active.add(e.a);active.add(e.b)
      assert(e.a!==e.b&&e.text&&e.location&&e.reason)
      if(e.location.endsWith('群')||e.location.endsWith('私信'))continue
      const [u,v]=[e.a,e.b].map(id=>byUid.get(id))
      if(e.location.endsWith('寝室留言板')){
        const x=studentHome(u.id,u.slot),y=studentHome(v.id,v.slot)
        assert.deepEqual([x.id,x.doorIndex,x.floor,x.code],[y.id,y.doorIndex,y.floor,y.code])
        continue
      }
      const [x,y]=[u,v].map(p=>statusAt(p.id,p.slot,e.day,e.min))
      assert(!x.moving&&!y.moving&&!['bus','rest'].includes(x.kind)&&!['bus','rest'].includes(y.kind))
      assert.equal(x.at,e.at)
      assert.deepEqual([x.at,x.place,x.doorIndex,x.floor,x.zone],[y.at,y.place,y.doorIndex,y.floor,y.zone])
      if(e.day===1&&!example)example=e
      checked++
    }
  }
  reloaded=copy(reloaded)
}
assert.deepEqual([...active].sort(),people.map(w=>w.uid).sort())
assert(checked>2000)
for(const name of ['friend','couple','meet','crush','conflict','repair','breakup'])assert(kinds.has(name),name)
jump(direct,7,1439);same(stepped,direct);same(reloaded,direct)
const reserved=copy(initial)
reserved.social.bookings=[{uid:example.a,party:[example.b],day:1,start:example.min-3,end:example.min+15}]
jump(reserved,1,example.min)
assert(!recentEvents(reserved).some(e=>e.min===example.min&&[e.a,e.b].some(id=>id===example.a||id===example.b)))

function exclusive(s){
  let matches=0
  for(const w of people){
    const other=partnerOf(s,w.uid)
    const pairs=pairsFor(s,w.uid).filter(v=>v.partner)
    assert.equal(pairs.length,other==null?0:1)
    if(other==null)continue
    assert.notEqual(other,s.social.couple)
    assert.equal(partnerOf(s,other),w.uid)
    assert.equal(pairs[0].uid,other)
    matches++
  }
  assert(matches>0&&matches%2===0)
}
exclusive(direct)
jump(protectedSave,92,1350)
assert.equal(partnerOf(protectedSave,watch.a),null)
assert.equal(partnerOf(protectedSave,closeFriend),null)
exclusive(copy(protectedSave))
const d=protectedSave.social.dynamics
assert(Object.keys(d.edges).length<=5400)
assert(d.events.length<=432)
assert(Buffer.byteLength(JSON.stringify(d))<500000)
console.log('关系网通过', {students:active.size,weeklyEvents:seen.size,inPerson:checked,days:92,
  livePairs:Object.keys(d.edges).length,storedEvents:d.events.length,bytes:Buffer.byteLength(JSON.stringify(d))})
