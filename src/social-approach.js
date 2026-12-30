// A nearby student can step out of their ordinary route to say hello.
// Store only the invitation; this short movement is local to the current view.
const callers=new WeakMap()
export function hail(s,rec){
 if(rec)callers.set(s,rec)
 else callers.delete(s)
}
export function approach(s,v,q,at,dt,plan=null,room=null){
 const event=callers.get(s)
 const near=event?.uid===v.uid
 const eligible=near&&!s.ride&&(!room||!q.pose&&q.mode==='corridor')&&
    !q.cycling&&!q.pair&&!q.lift&&(!q.indoor||!!room)&&q.kind!=='rest'
 const distance=Math.hypot(at.x-q.x,at.z-q.z)
 if(!eligible&&!v.greeting)return q
 if(!eligible&&!room&&q.indoor||q.lift||room&&(q.mode!=='corridor'||q.pose)){
   v.greeting=null;return q
 }
 if(!v.greeting&&distance>17)return q
 const pos=v.greeting??={x:q.x,z:q.z}
 const gap=Math.hypot(at.x-pos.x,at.z-pos.z)
 const active=eligible&&gap<18
 const goal=active?at:q
 const d=Math.hypot(goal.x-pos.x,goal.z-pos.z)
 const length=Math.min(Math.max(0,d-(active?1.92:0)),dt*(active?2.05:4.6))
 if(!active&&(d<.15||d>26)){v.greeting=null;return q}
 const k=d>.02?length/d:0
 const dest={x:pos.x+(goal.x-pos.x)*k,z:pos.z+(goal.z-pos.z)*k}
 if(room)room.constrain(dest)
 else if(plan)plan.constrain?.(dest,pos)
 else v.clamp?.(dest)
 if(Math.hypot(pos.x-dest.x,pos.z-dest.z)<.35)Object.assign(pos,dest)
 const yaw=Math.atan2(pos.x-goal.x,pos.z-goal.z)
 return {...q,...pos,pose:'',speed:length/Math.max(dt,.0001),yaw,greeting:active}
}
