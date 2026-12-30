// The companion is reparented along with the player. It never owns a scene,
// renderer, separate clock, or camera. Leave the character at the same table
// for the duration of a conversation and release only its temporary props.
import {Vector3} from 'three'
import {group,dist,releaseScene} from './mesh.js'
import {socialPerson,nameplate} from './social-world.js'
import {byUid} from './social-model.js'
import {attachMeet} from './shared-seats.js'
import {partyPath} from './company-path.js'

export function teamIds(s){
 const social=s.social
 if(!byUid.has(social.follow))return []
 return [...new Set([social.follow,...(social.party||[])])].filter(uid=>byUid.has(uid)).slice(0,3)
}
export function createCompany(s,camera){
 let meeting=null,decor=null,ordered=[]
 const actors=new Map(),track=partyPath(),projected=new Vector3()
 function detach(){
   for(const row of actors.values())row.root.removeFromParent()
   track.clear()
 }
 function bind(scene,ids){
   for(const [uid,row] of actors)if(!ids.includes(uid)){
     row.root.removeFromParent();releaseScene(row.root);actors.delete(uid)
   }
   ordered=ids.map(uid=>{
     let row=actors.get(uid)
     if(!row){
       const w=byUid.get(uid),root=group(scene)
       root.name='同行 · '+w.name
       const actor=socialPerson(root,w)
       row={uid,root,actor,plate:nameplate(root,w)}
       actors.set(uid,row)
     }
     if(row.root.parent!==scene)scene.add(row.root)
     return row
   })
 }
 function end(){
   if(!meeting)return
   decor?.dispose()
   decor=meeting=null
   if(camera.view?.enabled)camera.clearViewOffset()
 }
 function focus(info,room){
   end()
   meeting=info
   if(room&&info.pair)decor=attachMeet(room,info.kind,info.pair)
 }
 function sit(a,p,h,pose,t,dt){
   a.root.position.set(p.x,h+.021+(p.rise||0),p.z)
   a.root.visible=true
   a.root.rotation.set(0,p.yaw||0,0)
   a.pose(t,0,dt,false,0,0,pose)
 }
 function offsetForDialogue(){
   const w=innerWidth,h=innerHeight,portrait=w<=890&&h>500
   const width=document.getElementById('panel').offsetWidth
   const height=document.getElementById('panel').offsetHeight
   camera.setViewOffset(w,h,portrait?0:Math.min(w*.24,width*.5+w*.016),portrait?Math.min(h*.235,height*.49):0,w,h)
   return portrait
 }
 function framePair(pair){
   const {camera:c,focus:f}=pair
   camera.position.set(c.x,c.y,c.z)
   camera.lookAt(f.x,f.y,f.z)
   const portrait=offsetForDialogue()
   camera.fov=portrait?74:camera.aspect<1.28?66:50
   if(pair.extras?.length){
     const width=innerWidth,height=innerHeight
     const pane=document.getElementById('panel')
     const usableW=portrait?1:Math.max(.49,1-pane.offsetWidth/width-.05)
     const usableH=portrait?Math.max(.44,1-pane.offsetHeight/height-.032):1
     camera.updateMatrixWorld()
     let required=0
     for(const seat of [pair.player,pair.friend,...pair.extras]){
       for(const h of [.51,1.72]){
         projected.set(seat.x,(pair.focus.y-1.05)+(seat.rise||0)+h,seat.z).applyMatrix4(camera.matrixWorldInverse)
         if(projected.z<-.1)required=Math.max(required,(Math.abs(projected.x)+.337)/(-projected.z*camera.aspect*usableW),(Math.abs(projected.y)+.073)/(-projected.z*usableH))
       }
     }
     camera.fov=Math.max(camera.fov,Math.min(100,Math.atan(required)*360/Math.PI))
   }
   camera.updateProjectionMatrix()
 }

 function update(scene,hero,at,heading,room,plan,t,dt,hidden){
   if(meeting&&!meeting.pair)offsetForDialogue()
   const ids=teamIds(s)
   bind(scene,ids)
   if(!ids.length){track.clear();return}
   for(const row of ordered)row.root.visible=!hidden
   if(hidden)return
   const pair=meeting?.pair
   const seats=new Map()
   if(pair){
     const primary=ids.includes(meeting.who?.uid)?meeting.who.uid:ids[0]
     seats.set(primary,pair.friend)
     const more=ids.filter(id=>id!==primary)
     if(meeting.kind!=='date')for(const [i,seat] of (pair.extras||[]).entries())seats.set(more[i],seat)
     sit(hero,pair.player,room?.elevation||0,pair.pose,t,dt)
     decor?.update(t)
     framePair(pair)
   }
   const poses=track.advance(ids,at,heading,room,plan,dt,camera.aspect)
   camera.updateMatrixWorld()
   const labels=[]
   for(const [i,row] of ordered.entries()){
     const {uid,actor,plate}=row,obj=actor.root
     const seat=seats.get(uid),q=poses[i],clock=t+.65+i*.39
     row.seated=!!seat;row.pose=seat?pair.pose:''
     if(seat){
       sit(actor,seat,room?.elevation||0,pair.pose,clock,dt)
       row.mode='seat'
       plate(obj,'',0)
     }else{
       row.mode=q.mode
       obj.position.set(q.x,q.y+.018,q.z);obj.rotation.set(0,q.yaw,0)
       const d=dist(at,q)
       obj.visible=dist(camera.position,q)>.45
       // A private date keeps the two other friends close to the venue.
       // Only people blocking a face are hidden for the duration of the shot.
       if(pair&&obj.visible&&((room?.occludesMeeting?.(q))||!room&&dist(q,pair.camera)<2.34))obj.visible=false
       actor.pose(clock,q.velocity,dt)
       let title=s.social.couple===uid?'恋人同行':i?'同伴':'同行中'
       if(meeting||q.mode==='lift'||!obj.visible)title=''
       if(title){
         projected.copy(obj.position);projected.y+=2.28;projected.project(camera)
         const {x,y,z}=projected
         if(z>1||z<0||labels.some(l=>Math.abs(x-l.x)<.265&&Math.abs(y-l.y)<.08))title=''
         else labels.push({x,y})
       }
       plate(obj,title,d,s.social.couple===uid)
     }
     row.floor=room?Math.round((obj.position.y-.018)/(room.H||room.spec.height))+1:0
   }
 }
 return {focus,end,detach,update,get framing(){return !!meeting},
    get position(){return ordered[0]?.actor.root.position},
    get positions(){return ordered.map(({uid,actor,root,seated,mode,pose,floor})=>{
      const {x,y,z}=actor.root.position
      return {uid,x,y,z,visible:actor.root.visible&&root.visible&&!!root.parent,seated,mode,pose,floor}
    })},get seated(){return !!meeting?.pair},get parent(){return ordered[0]?.root.parent}}
}
