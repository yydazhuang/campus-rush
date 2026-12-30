import assert from 'node:assert/strict'
import {fresh} from '../src/save.js'
import {incomingTick,incomingList,replyIncoming} from '../src/social-incoming.js'
import {byUid,initSocial,nowOf,adjust,befriend,historyOf,scoreOf} from '../src/social-model.js'
import {book,positionAt,bookedFor} from '../src/social-time.js'
import {partnerOf} from '../src/social-dynamics.js'

const reload=s=>{
  const copy=JSON.parse(JSON.stringify(s))
  initSocial(copy)
  return copy
}
function trigger(s,minute,site=53,near=[]){
  s.minutes=minute-8
  assert.equal(incomingTick(s,site,near),null)
  s.minutes=minute
  return incomingTick(s,site,near)
}
{
  const s=fresh()
  assert.equal(incomingTick(s,53,[5]),null)
  s.minutes=502.99
  assert.equal(incomingTick(s,53,[5]),null)
  const save=reload(s)
  save.minutes=503
  const hello=incomingTick(save,53,[5])
  assert.equal(hello.uid,5)
  assert.equal(hello.kind,'chat')
  assert.equal(hello.nearby,true)
  assert.match(hello.text,/银杏大道/)
  assert.equal(save.social.unread,1)
  assert.equal(save.social.messages.length,1)
  assert.equal(save.social.messages[0].incomingId,hello.id)
  assert.equal(save.social.follow,null)
  assert.deepEqual(save.contacts,[])
  assert.deepEqual(save.social.bookings,[])
  const again=reload(save)
  for(let frame=0;frame<50;frame++)assert.equal(incomingTick(again,53,[5]),null)
  assert.deepEqual(incomingList(again),[hello])
  assert.equal(again.social.messages.length,1)
  assert.deepEqual(replyIncoming(again,String(hello.id),false),hello)
  assert.equal(replyIncoming(again,hello.id,true),null)
  assert.equal(incomingList(again).length,0)
  const refused=reload(again)
  for(let t=504;t<1380;t++){
    refused.minutes=t
    const v=incomingTick(refused,53,[5])
    if(v){assert.notEqual(v.uid,5);assert(!v.party.includes(5))}
  }
  save.minutes=hello.expires
  assert.deepEqual(incomingList(save),[])
  assert.equal(replyIncoming(save,hello.id,true),null)
  assert.equal(scoreOf(save,hello.uid),8)
}

const slots={chat:0,class:0,meal:0,club:0}
for(let site=0;site<=53;site++)for(const [time,kind] of [[503,'chat'],[580,'class'],[667,'meal'],[801,'class'],[905,'club'],[1070,'meal']]){
  const s=fresh(),v=trigger(s,time,site)
  assert.equal(v?.kind,kind,'site '+site+' at '+time)
  slots[kind]++
  assert.equal(v.siteId,site)
  assert.equal(v.nearby,false)
  assert(!/undefined|NaN|大学/.test(v.text),v.text)
  assert(v.title&&v.text&&v.expires>nowOf(s))
  assert(!['rest','bus'].includes(positionAt(s,byUid.get(v.uid)).kind))
  const loaded=reload(s),answer=replyIncoming(loaded,v.id,true)
  assert.deepEqual(answer,v)
  assert.equal(replyIncoming(loaded,v.id,false),null)
  assert.equal(loaded.social.bookings.length,0)
  if(kind==='chat'){assert.equal(v.slot,null);continue}
  const b=v.slot
  assert.equal(b.uid,v.uid)
  assert.equal(b.kind,kind)
  assert.equal(b.day,s.day)
  assert(b.start>=time+7&&b.start<=time+100)
  assert(b.end>b.start&&b.end<=1360)
  assert(book(loaded,{...b,party:v.party}))
  const row=positionAt(loaded,byUid.get(b.uid),b.day,b.start+1)
  assert(row.appointment&&row.place===b.place)
  if(row.indoor){
    assert.equal(row.floor,b.floor)
    assert.equal(row.code,b.code)
    assert.equal(row.doorIndex,b.doorIndex)
  }
  // An appointment made manually while an invitation is waiting invalidates
  // that invitation. It must not replace the manual booking on acceptance.
  assert(book(s,{...b}))
  assert.deepEqual(incomingList(s),[])
  assert.equal(replyIncoming(s,v.id,true),null)
}
{
  const s=fresh()
  for(let i=0;i<8;i++)befriend(s,i)
  const v=trigger(s,905,53,[1])
  assert.equal(v.kind,'club')
  assert.equal(v.uid,1)
  assert(v.party.includes(0))
  assert.equal(new Set([v.uid,...v.party]).size,3)
  assert(v.party.every(u=>s.contacts.includes(u)&&v.text.includes(byUid.get(u).name)))
  const edited=reload(s)
  assert(book(edited,{...v.slot,uid:0,start:1230,end:1260}))
  assert(!replyIncoming(edited,v.id,true).party.includes(0))
  const accepted=replyIncoming(s,v.id,true)
  assert(book(s,{...accepted.slot,party:accepted.party}))
  assert(bookedFor(s.social.bookings[0],0))
  assert(bookedFor(s.social.bookings[0],1))
}

function admirer(uid=0){
  const s=fresh()
  befriend(s,uid)
  adjust(s,uid,52)
  Object.assign(historyOf(s,uid),{done:{meal:1,class:1},visits:2,last:'一起吃饭'})
  return s
}
function pairSave(s){
  // The lower UID is zero, which must never be treated as an empty value.
  s.social.dynamics={v:1,cursor:905,serial:0,edges:{'0:1':[3,84,3,0,900,'class',0,53,1500,0,1]},events:[]}
}
{
  const s=admirer(),v=trigger(s,905)
  assert.equal(v.kind,'confess')
  assert.equal(v.uid,0)
  assert(v.text.includes('上次一起吃饭'))
  assert.equal(s.social.couple,null)
  const cancel=reload(s)
  assert.equal(replyIncoming(cancel,v.id,false)?.uid,0)
  assert.equal(cancel.social.couple,null)
  assert.equal(scoreOf(cancel,0),60)
  assert(cancel.social.incoming.recent[0].privateUntil>=905+7*1440)
  const changed=reload(s)
  changed.social.couple=1
  assert.equal(replyIncoming(changed,v.id,true),null)
  const unavailable=reload(s)
  pairSave(unavailable)
  assert.equal(partnerOf(unavailable,1),0)
  assert.equal(replyIncoming(unavailable,v.id,true),null)
  assert.equal(replyIncoming(s,v.id,true)?.kind,'confess')
  assert.equal(s.social.couple,null) // UI applies the change once after consent.
  const love=admirer()
  love.social.couple=0
  const date=trigger(love,905)
  assert.equal(date.kind,'date')
  assert.equal(date.uid,0)
  assert.deepEqual(date.party,[])
  love.social.couple=null
  assert.equal(replyIncoming(love,date.id,true),null)
}
for(const change of [
  s=>adjust(s,1,-1),
  s=>delete historyOf(s,1).done.meal,
  s=>{s.social.couple=0},
  s=>{historyOf(s,1).cooldown=s.day},
  s=>{s.contacts=[];historyOf(s,1).friend=false},
  pairSave
]){
  const s=admirer(1)
  change(s)
  assert.notEqual(trigger(s,905,53,[1])?.kind,'confess')
}
{
  let s=fresh()
  const ids=new Set()
  for(let day=1;day<=7;day++){
    s.day=day
    let count=0,last=0
    for(let minute=0;minute<1440;minute+=2){
      s.minutes=minute
      if(minute%144===0)s=reload(s)
      const v=incomingTick(s,53,[5,8])
      if(!v)continue
      assert(!ids.has(v.id));ids.add(v.id)
      assert(minute>=450&&minute<1310)
      assert(minute-last>=48)
      assert(incomingList(s).length<=2)
      last=minute;count++
    }
    assert(count>0&&count<=8)
  }
  assert(s.social.messages.length<=40)
  assert(s.social.incoming.serial===ids.size)
  console.log('PASS 54 maps',slots,'weekly prompts',ids.size,'expiry, reload, refusal, groups and romance checks')
}
