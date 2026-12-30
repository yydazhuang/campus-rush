import {PI,clamp,dist,turn} from './mesh.js'
import {lobby} from './blueprint.js'
import {sharedLift} from './shared-lift.js'

export const inside=(p,a,pad=0)=>p.x>a.l-pad&&p.x<a.r+pad&&p.z>a.t-pad&&p.z<a.b+pad
export const radius=.266
export const steps=11

export function collisionPlan(level){
 const walls=[],props=[],{spec}=level,h=spec.height
 const {stairs:S,cabin:E}=spec
 const wall=(x,z,w,d,height=h,extra='')=>{
   const b={x,z,w,d,l:x-w/2,r:x+w/2,t:z-d/2,b:z+d/2,h:height,extra}
   walls.push(b);return b
 }
 function edge(part,from,to){
   if(to-from<.001)return
   const q=(from+to)/2
   if(part.horizontal)wall(q,part.axis,to-from,.14,h,'edge')
   else wall(part.axis,q,.14,to-from,h,'edge')
 }
 for(const section of level.edges){
   if(section.side===2&&section.foyer&&level.floor===1){
     edge(section,section.a,-1.496);edge(section,1.496,section.b)
     wall(0,lobby.b+.38,3.211,.196,h,'sill')
   }else edge(section,section.a,section.b)
 }
 for(const a of level.zones){
   const x=a.x+a.side*a.depth
   wall(x,a.z,.13,a.width,h,'back')
   for(const z of [a.t,a.b])wall(a.center.x,z,a.depth,.137,h,'side')
   const n=(a.width-a.open)/2
   for(const k of [-1,1])wall(a.x,a.z+k*(a.open/2+n/2),.14,n,h,'jamb')
 }
 // A dog-leg stair has parallel flights and an uninterrupted intermediate landing.
 for(const x of [S.l,S.r])wall(x,(S.t+S.b)/2,.168,S.b-S.t,h,'stair')
 wall((S.l+S.r)/2,S.t,S.r-S.l,.17,h,'stair')
 wall(S.mid,(S.b+S.landing)/2,.16,S.b-S.landing,h,'stair')
 for(const x of [E.l,E.r])wall(x,E.z,.16,E.b-E.t,h,'cab')
 wall(E.x,E.t,E.r-E.l,.17,h,'cab')
 for(const s of [-1,1])wall(E.x+s*1.312,E.b,.699,.148,h,'cab')
 // Spatial buckets keep movement cost independent of the number of rooms.
 const map=new Map(),key=(x,z)=>Math.floor(x/4)*1000+Math.floor(z/4)
 function file(v){
   for(let x=Math.floor((v.l-.65)/4);x<=Math.floor((v.r+.65)/4);x++)
   for(let z=Math.floor((v.t-.65)/4);z<=Math.floor((v.b+.65)/4);z++){
    const k=x*1000+z;if(!map.has(k))map.set(k,[]);map.get(k).push(v)
   }
 }
 walls.forEach(file)
 const prop=(x,z,w,d,height=1)=>{
   const p={x,z,w,d,l:x-w/2,r:x+w/2,t:z-d/2,b:z+d/2,h:height}
   props.push(p);file(p)
 }
 const collisions=p=>map.get(key(p.x,p.z))||[]
 function constrain(p){
   for(let k=0;k<3;k++){
     let contact=false
     for(const a of collisions(p)){
       if(!inside(p,a,radius))continue
       const x=p.x-a.x,z=p.z-a.z,dx=a.w/2+radius-Math.abs(x),dz=a.d/2+radius-Math.abs(z)
       if(dx<=.00001||dz<=.00001)continue
       if(dx<dz)p.x+=Math.sign(x||1)*dx
       else p.z+=Math.sign(z||1)*dz
       contact=true
     }
     if(!contact)break
   }
 }
 function cameraDistance(x,z,dx,dz,ideal){
   for(let d=.185;d<ideal;d+=.075){
    const p={x:x+d*dx,z:z+d*dz}
    if(collisions(p).some(a=>a.h>=1.49&&inside(p,a,.126)))return Math.max(.091,d-.135)
   }
   return ideal
 }
 let nav=null
 function route(from,to){
   if(!nav)nav=pathfinder(level,[...walls,...props])
   return nav(from,to)
 }
 return {walls,props,constrain,cameraDistance,collisions,prop,route}
}
function pathfinder(level,items){
 const s=4,limit=level.box,X=Math.ceil(-limit.l*s)+7,Z=Math.ceil(-limit.t*s)+7
 const W=X+Math.ceil(limit.r*s)+8,H=Z+Math.ceil(limit.b*s)+8
 const total=W*H,cost=new Uint8Array(total),prev=new Int32Array(total),q=new Int32Array(total)
 const idx=p=>Math.round(p.x*s)+X+(Math.round(p.z*s)+Z)*W
 const xy=i=>({x:(i%W-X)/s,z:(Math.floor(i/W)-Z)/s})
 function fill(a,v,pad=0){
   const l=Math.ceil((a.l-pad)*s)+X,r=Math.floor((a.r+pad)*s)+X
   for(let j=Math.ceil((a.t-pad)*s)+Z;j<=Math.floor((a.b+pad)*s)+Z;j++)cost.fill(v,j*W+l,j*W+r+1)
 }
 for(const v of [...level.corridors,...level.zones])fill(v,1)
 for(const a of items)fill(a,0,.322)
 fill(level.spec.stairs,0,.16)
 function valid(p){
   const key=idx(p)
   if(cost[key])return key
   for(let k=1;k<=25;k++)for(let x=-k;x<=k;x++)for(let v of [-1,1]){
     const a=key+x+v*k*W,b=key+v*k+x*W
     if(cost[a])return a
     if(cost[b])return b
   }
   return -1
 }
 const da=[1,-1,W,-W,1+W,1-W,-1+W,-1-W]
 let last=-1
 return (from,to)=>{
   const start=valid(from),end=valid(to)
   if(start<0||end<0)return []
   if(last!==end){
     prev.fill(-1);q[0]=end;prev[end]=end;last=end
     let h=0,n=1
     while(h<n){
       const node=q[h++]
       for(let i=0;i<8;i++){
         const a=node+da[i]
         if(!cost[a]||prev[a]!==-1)continue
         if(i>3&&(!cost[node+(i<6?1:-1)]||!cost[node+(i%2?-W:W)]))continue
         q[n++]=a;prev[a]=node
       }
     }
   }
   if(prev[start]===-1)return []
   const points=[from]
   let dir=0,i=start
   while(i!==end){
     if(prev[i]-i!==dir){points.push(xy(i));dir=prev[i]-i}
     i=prev[i]
   }
   points.push(xy(end))
   return points
 }
}
export function transit(spec,initial,onLevel){
 const high=spec.levelCount,H=spec.height
 const {stairs:S,cabin:E}=spec,span=S.b-S.landing
 const st={floor:initial,y:(initial-1)*H,stair:0,car:initial,cabY:(initial-1)*H,slide:0,ride:null,destination:null,auto:null}
 const lift=sharedLift(spec,st)
 const inCab=p=>inside(p,E)&&p.z<E.b-.28
 function blocked(p){
   const z=p.z
   return p.x>E.l+.08&&p.x<E.r-.08&&Math.abs(z-E.b)<.316&&!lift.open()
 }
 function change(f){
   if(f!==st.floor){
     st.floor=f
     onLevel(f)
   }
 }
 function schedule(a,n){
   if(!a.length||st.ride||st.stair)return false
   st.auto={path:a.slice(1),n,idx:0}
   st.destination=n||null
   return true
 }
 function stepCab(p,dt){
   lift.tick(dt)
   if(st.ride){
     const a=st.ride
     a.time+=dt
     const f=clamp((a.time-.615)/a.duration,0,1)
     st.slide=clamp(1-a.time*1.936,0,1)
     st.y=st.cabY=(a.from-1+(a.to-a.from)*f*f*(3-2*f))*H
     if(f>=1){
       st.car=a.to;change(st.car)
       st.slide=clamp((a.time-a.duration-.615)*1.886,0,1)
       if(st.slide>=1){st.ride=null;st.destination=null;st.arrived=true}
     }
     return
   }
   if(lift.override(p,dt))return
   const near=Math.abs(p.x-E.x)<2.64&&p.z<E.b+2.448&&p.z>E.t
   if(near&&st.car!==st.floor){st.car=st.floor;st.cabY=(st.floor-1)*H;st.slide=0}
   st.slide=clamp(st.slide+dt*(near&&st.car===st.floor?2.438:-2),0,1)
   if(st.destination&&inCab(p)&&p.z<E.b-.854&&st.slide>.98&&!lift.blocked()){
     if(st.destination===st.floor){st.auto=null;st.destination=null;return}
     st.ride={from:st.floor,to:st.destination,time:0,duration:1.07+Math.abs(st.floor-st.destination)*.348}
     st.auto=null
   }
 }
 function autoMotion(p){
   if(!st.auto||st.ride)return null
   const auto=st.auto
   while(auto.idx<auto.path.length&&dist(p,auto.path[auto.idx])<.083)auto.idx++
   if(auto.idx>=auto.path.length){st.auto=null;return null}
   const a=auto.path[auto.idx],d=dist(p,a)
   return {dx:(a.x-p.x)/d,dz:(a.z-p.z)/d,stop:d}
 }
 function constrain(p,before,dt,collide){
   if(st.ride){
     p.x=before.x;p.z=before.z;stepCab(p,dt);return
   }
   collide(p)
   if(blocked(p))p.z=before.z>=E.b?E.b+.321:E.b-.321
   if(p.z>=S.b||p.x<=S.l||p.x>=S.r){
     if(st.stair){
       const level=st.stair+(p.x<S.mid?1:0)
       st.stair=0;change(level)
     }
     st.y=(st.floor-1)*H
   }else if(p.z>S.t){
     if(!st.stair){
       if((p.x>S.mid&&st.floor>=high)||(p.x<S.mid&&st.floor===1)){
         p.z=S.b+.018;stepCab(p,dt);return
       }
       st.stair=p.x>S.mid?st.floor:st.floor-1
     }
     const phase=clamp((S.b-p.z)/span,0,1)
     const u=p.x>S.mid?phase*.5:1-phase*.5
     st.y=(st.stair-1+u)*H
     change(st.stair+Number(u>.5))
   }
   stepCab(p,dt)
 }
 return {st,constrain,schedule,inCab,blocked,autoMotion,lift,cancel(){if(!st.ride){st.auto=null;st.destination=null}}}
}
