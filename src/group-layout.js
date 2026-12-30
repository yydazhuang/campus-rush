// Additional chairs can be unfolded opposite a table only when its aisle is
// free. Lectures retain the real desk layout and choose the next nearest pair.
import {PI,dist,clamp} from './mesh.js'

const allSeats=p=>[p.player,p.friend,...(p.extras||[])]
const offset=(pos,yaw,x,z)=>({x:pos.x+Math.cos(yaw)*x+Math.sin(yaw)*z,z:pos.z-Math.sin(yaw)*x+Math.cos(yaw)*z})
const clear=(seat,taken)=>taken.every(q=>dist(seat,q)>.665)
const around=(player,friend)=>Math.cos(player.yaw-friend.yaw)>.86
function opposite(pair,extra){
 const {player,friend,table}=pair
 const yaw=player.yaw+Math.atan2(Math.sin(friend.yaw-player.yaw),Math.cos(friend.yaw-player.yaw))*.5
 const setback=pair.outdoor?.755:Math.max(.724,Math.abs((player.x-table.x)*Math.sin(yaw)+(player.z-table.z)*Math.cos(yaw)))
 const gap=clamp(dist(player,friend)*.5,.395,.5)
 return (extra===1?[0]:[-gap,gap]).map(side=>({
    ...offset(table,yaw,side,-setback),yaw:yaw+PI,rise:0,zone:pair.zone||null
 }))
}
function canUnfold(room,zone,chair){
 if(chair.x<zone.l+.36||chair.x>zone.r-.36||chair.z<zone.t+.36||chair.z>zone.b-.36)return false
 if(room.physics?.collisions(chair).some(o=>chair.x>o.l-.304&&chair.x<o.r+.304&&chair.z>o.t-.304&&chair.z<o.b+.304))return false
 return dist(chair,zone)>1.17
}
export function expandSeats(room,pair,kind,taken,extra){
 const {player,friend,zone}=pair
 const open=q=>clear(q,taken)&&dist(player,q)>.695&&dist(friend,q)>.695
 // Avoid desks with monitors, exhibits, a podium or a raised platform between
 // the students. A shared table uses one distinctive place setting per person.
 const common=pair.outdoor||['coffee','stall','dining','reading','archive','shelf'].includes(zone.type)
 if(common&&around(player,friend)){
   const chairs=opposite(pair,extra)
   if(chairs.every(q=>open(q)&&(pair.outdoor||canUnfold(room,zone,q)))){
     return {...pair,extras:chairs,chairs,shared:true}
   }
 }
 if(pair.outdoor||kind==='meal'||kind==='coffee')return null
 const others=[]
 for(const desk of zone.pairs){
   const seats=[desk.first,desk.second].filter(open)
   if(seats.length<extra)continue
   seats.sort((a,b)=>dist(a,pair.table)-dist(b,pair.table))
   const d=dist(pair.table,desk.table)
   if(d>5.6)continue
   others.push({extras:seats.slice(0,extra),score:d+Math.abs(desk.first.rise-player.rise)*.4})
 }
 if(!others.length)return null
 const next=others.sort((a,b)=>a.score-b.score)[0]
 return {...pair,extras:next.extras,score:pair.score+next.score*.43}
}
export function groupPhoto(pair,height,room,taken=[],plan=null){
 const points=allSeats(pair),n=points.length
 const centre={x:0,y:height+1.092,z:0}
 for(const p of points){
   centre.x+=p.x/n;centre.z+=p.z/n;centre.y+=(p.rise||0)/n
 }
 const span=Math.max(...points.map(q=>dist(q,centre)))
 // Look along the long edge of a dining table or from the front of a lecture.
 // Crop to all heads, reject a wall behind the lens and penalize overlapping
 // silhouettes, signs and tall display cabinets between a face and the lens.
 const theta=pair.player.yaw+(pair.shared?PI/2:0)
 const box=pair.zone||room?.spec.foyer
 let best=-Infinity,camera=null
 for(let i=0;i<28;i++){
   const turn=PI*i/14
   const yaw=theta+turn,dx=-Math.sin(yaw),dz=-Math.cos(yaw)
   let d=clamp(span*1.727+2.025,3.43,6.32)
   if(box){
     if(Math.abs(dx)>.001)d=Math.min(d,((dx<0?box.l+.282:box.r-.282)-centre.x)/dx)
     if(Math.abs(dz)>.001)d=Math.min(d,((dz<0?box.t+.282:box.b-.282)-centre.z)/dz)
   }
   if(d<.853)continue
   const c={x:centre.x+d*dx,y:Math.min(height+(room?.spec.height||4)-.325,centre.y+1.39+.414*Number(d<2.93)+.366*Number(span>1.45)+.444*Number(!!pair.zone?.exhibit)),z:centre.z+d*dz}
   if(plan&&(!plan.clear(c.x,c.z)||plan.rendezvous?.contains(c,.08)))continue
   let score=d-.273*Math.abs(Math.sin(turn))
   const projection=[]
   const length=Math.hypot(d,c.y-centre.y),cos=d/length,sin=(c.y-centre.y)/length
   let width=0
   for(const p of points){
     const px=p.x-centre.x,pz=p.z-centre.z,axis=px*dx+pz*dz
     const cross=px*dz-pz*dx
     const depth=length-axis*cos-(height+(p.rise||0)+1.512-centre.y)*sin
     if(depth<.6){score-=12;continue}
     const a=cross/depth,b=((height+(p.rise||0)+1.512-centre.y)*cos-axis*sin)/depth
     for(const q of projection){
       // Estimate visible face separation at the actual camera pitch.
       const gap=Math.hypot(a-q.a,b-q.b)*Math.min(depth,q.depth)
       score-=Math.max(0,.542-gap)*24+Math.max(0,.41-gap)*55
     }
     projection.push({a,b,depth})
     for(const h of [.51,1.736]){
       const up=height+(p.rise||0)+h-centre.y
       const z=length-axis*cos-up*sin
       width=Math.max(width,(Math.abs(cross)+.337)/z,(Math.abs(up*cos-axis*sin)+.073)/z)
     }
     const dx1=c.x-p.x,dz1=c.z-p.z
     for(const other of taken){
       const k=((other.x-p.x)*dx1+(other.z-p.z)*dz1)/(dx1*dx1+dz1*dz1||1)
       if(k>.09&&k<1.12&&Math.hypot(p.x+k*dx1-other.x,p.z+k*dz1-other.z)<.553)score-=1.3
     }
     if(room?.physics)for(let i=1;i<=13;i++){
       const k=i/13,x=p.x+dx1*k,z=p.z+dz1*k,y=(1.513+(p.rise||0))*(1-k)+(c.y-height)*k
       if(room.physics.collisions({x,z}).some(o=>o.h>y&&x>o.l-.09&&x<o.r+.09&&z>o.t-.09&&z<o.b+.09))score-=.94
     }
   }
   score-=Math.max(0,width-.493)*37
   if(score>best){camera=c;best=score}
 }
 return {...pair,focus:centre,camera:camera||pair.camera||{...offset(centre,theta,0,-2),y:height+2.4}}
}
