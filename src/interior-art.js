import * as T from 'three'
import {Batch,PI,TAU,group,clamp,dist,rng,paint,V,cityMat,releaseScene} from './mesh.js'
import {steps} from './indoor-motion.js'
import {potatoTower} from './clocktower.js'
import {exhibit} from './exhibits.js'

const chalk=0xfff8ec,cream=0xf2eadc,white=0xf9f7ef,stone=0xbfbaba,
      wood=0xa26039,oak=0xd59a61,beech=0xe9bd88,ink=0x233347,metal=0x3d5264,steel=0x94a6ac,
      glass=0x538195,leaves=0x398155,gold=0xe4ad51,blue=0x29699e,red=0xa34136,teal=0x267970
const vivid=[0x307591,0xcb7138,0x748e55,0xb95650,0x34578d,0xd6ad58,0x329c99,0xe3d4bd]
const hex=c=>'#'+new T.Color(c).getHexString()
const lit=new T.MeshBasicMaterial({vertexColors:true})
lit.userData.shared=true
export function lettering(parent,x,y,z,w,h,yaw,title,bg=ink,fg=chalk,style='bold'){
 const px=76
 const mat=new T.MeshBasicMaterial({map:paint(Math.min(1450,Math.ceil(w/h*px)),px,(g,W,H)=>{
    g.fillStyle=hex(bg);g.fillRect(0,0,W,H)
    g.textBaseline='middle';g.textAlign='center'
    g.fillStyle=hex(fg);g.font=style+' 49px Microsoft YaHei, sans-serif'
    g.fillText(title,W/2,H*.523,W*.916)
 })})
 const o=new T.Mesh(new T.PlaneGeometry(w,h),mat)
 o.position.set(x,y,z);o.rotation.y=yaw
 parent.add(o);return o
}
function potted(b,x,z,s=1,y=0){
 b.cyl(x,y+.292*s,z,.292*s,.217*s,.54*s,0xf6e7d5,9)
 b.cyl(x,y+.551*s,z,.291*s,.292*s,.062*s,0x674d34)
 for(let j=0;j<7;j++){
   const u=TAU*j/7
   b.blob(x+Math.sin(u)*.232*s,y+s*(.812+(j%3)*.116),z+Math.cos(u)*.223*s,.153*s,.433*s,.092*s,j%2?0x659e47:leaves,.644,u,.128)
 }
}
function fixture(b,x,y,z,w,h=.27){
 b.box(x,y,z,w+.087,.055,h+.069,0x59616b)
 b.box(x,y-.042,z,w,.043,h,0xfff8ce)
}
function metalRail(b,x,y0,z0,y1,z1,c){
 b.rod([x,y0+.988,z0],[x,y1+.988,z1],.042,.042,c,7)
 b.rod([x,y0+.548,z0],[x,y1+.548,z1],.023,.023,steel)
 for(let v=0;v<=6;v++)b.box(x,y0+.47+(y1-y0)*v/6,z0+(z1-z0)*v/6,.043,1.034,.051,metal)
}
export function verticalCore(scene,spec){
 const {stairs:S,cabin:E,style:s,levelCount:N,height:H}=spec
 const b=new Batch(),lights=new Batch()
 const face=s.stone?0xd9d8d1:s.wood?0xf4e7cf:0xf1f4f1
 const center=(S.l+S.r)/2
 for(const x of [S.l,S.r]){
   b.box(x,N*H/2,(S.t+S.b)/2,.142,N*H,S.b-S.t,face)
   b.box(x,N*H/2,S.b,.252,N*H,.224,s.accent)
 }
 for(const x of [E.l,E.r])b.box(x,N*H/2,E.z,.13,N*H,E.b-E.t,metal)
 b.box(E.x,N*H/2,E.t,E.r-E.l,N*H,.125,slate())
 for(let i=0;i<N;i++){
   const h=H*i
   b.box(center,h+H/2,S.t,S.r-S.l,H,.118,s.accent)
   for(const x of [S.left,S.right])b.box(x,h+H*.534,S.t+.11,1.289,H*.689,.139,glass)
   for(let j=0;j<7;j++)b.box(S.l+.337+j*.602,h+H/2,S.t+.187,.066,H,.057,stone)
   for(const y of [.15,.85])b.box(center,h+y*H,S.t+.19,S.r-S.l,.088,.057,chalk)
   if(i<N-1){
     const drop=H/(2*steps),span=S.b-S.landing,dz=span/steps
     b.box(center,h+H/2-.103,(S.landing+S.t)/2,S.r-S.l,.206,S.landing-S.t+.016,stone)
     for(let j=0;j<steps;j++){
       const z=S.b-dz*(j+.5)
       for(let k of [0,1]){
         const y=h+(k?H-drop*j:drop*(j+1)),x=k?S.left:S.right
         b.box(x,y-drop*.5-.028,z,2.135,drop+.112,dz+.005,s.wood?oak:0xd0cac1)
         b.box(x,y+.012,z,2.112,.019,dz-.01,s.wood?beech:cream)
         b.box(x,y+.027,z+(k?-1:1)*dz*.38,2.071,.015,.034,j%5===0?gold:slate())
       }
     }
     for(const k of [0,1]){
       const x=k?S.left:S.right
       b.box(x,h+H*(k?.75:.25)-.21,(S.b+S.landing)/2,2.112,.136,Math.hypot(span,H*.5),face,Math.atan2((k?-1:1)*H*.5,span))
     }
     metalRail(b,S.mid+.086,h,S.b,h+H/2,S.landing,oak)
     metalRail(b,S.mid-.086,h+H,S.b,h+H/2,S.landing,oak)
     for(let sign of [-1,1])metalRail(b,sign<0?S.l+.112:S.r-.112,h+(sign<0?H:0),S.b,h+H*.5,S.landing,s.trim)
     lettering(scene,center,h+H*.5+1.592,S.t+.236,1.188,.684,0,`${i+1} — ${i+2} F`,s.accent)
   }
   for(const x of [S.r-.108,S.l+.108])b.box(x,h+1.816,S.b-.16,.238,3.6,.174,s.trim)
   b.box(center,h+H-.393,S.b,S.r-S.l+.14,.742,.256,s.accent)
   const txt=i===0?'楼梯     ↑  上 行':i===N-1?'楼梯     ↓  下 行':'下行  ↓      楼梯      ↑  上行'
   lettering(scene,center,h+H-.405,S.b+.136,3.677,.508,0,txt,s.accent)
   if(i===0||i===N-1){
     const x=i===0?S.left:S.right
     b.box(x,h+1.282,S.b-.29,2.119,2.571,.167,face)
     lettering(scene,x,h+1.654,S.b-.184,1.282,.903,0,(i+1)+' F',s.accent,gold)
   }
   for(const sign of [-1,1]){
     b.box(E.x+sign*1.328,h+H/2,E.b,.694,H,.201,face)
     b.box(E.x+sign*1.022,h+1.376,E.b+.087,.111,2.776,.344,s.stone?metal:s.accent)
   }
   b.box(E.x,h+H-.5*(H-2.636),E.b,E.r-E.l,H-2.636,.21,face)
   b.box(E.x,h+2.674,E.b+.103,2.23,.154,.231,steel)
   lettering(scene,E.x,h+2.985,E.b+.144,2.941,.462,0,`${i+1}F    电梯   LIFT`,ink,0xffdf95)
   b.box(E.r-.32,h+1.362,E.b+.133,.203,.576,.051,metal)
   lights.box(E.r-.32,h+1.455,E.b+.172,.108,.119,.03,gold)
   lights.box(E.r-.32,h+1.255,E.b+.172,.108,.119,.03,0x61d3be)
 }
 // Each landing has sliding doors. Only the current pair move.
 const shutters=[],innerDoors=[]
 for(let i=0;i<N;i++){
   const panels=[]
   for(const sign of [-1,1]){
     const p=new Batch()
     p.box(0,1.316,0,.981,2.632,.084,steel)
     p.box(0,1.311,.046,.713,2.588,.012,0xb9c2c0)
     p.box(sign*.447,1.313,.064,.016,2.626,.012,0xeae6c4)
     const leaf=p.mesh(scene,{mat:cityMat,cast:false})
     leaf.position.set(E.x+sign*.493,H*i,E.b+.021)
     panels.push(leaf)
   }
   shutters.push(panels)
 }
 // Keep the doorway hollow at the carriage, with opaque shaft backing only behind the car.
 const car=group(scene,0,0,0),cab=new Batch()
 // The car has its own doors. Landing doors stay in their respective frames,
 // so passengers turning around never see the floor slabs through an open shaft.
 for(const side of [-1,1]){
   const doors=new Batch()
   doors.box(0,1.32,0,.985,2.64,.043,steel)
   doors.box(0,1.32,-.029,.827,2.454,.024,0xafb9b9)
   doors.box(-side*.463,1.32,-.047,.038,2.53,.024,metal)
   for(let j=-1;j<=1;j++)doors.box(0,.581+j*.038,-.055,.709,.017,.015,j?cream:gold)
   const mesh=doors.mesh(car,{mat:cityMat,cast:false})
   mesh.position.set(E.x+side*.493,0,E.b-.074)
   innerDoors.push(mesh)
 }
 cab.box(E.x,-.083,E.z,E.r-E.l,.166,E.b-E.t+.31,0xa59a89)
 cab.box(E.x,2.757,E.z,E.r-E.l,.139,E.b-E.t+.235,0xfff8ec)
 cab.box(E.x,1.316,E.t+.169,E.r-E.l,2.766,.114,0x85583f)
 for(const side of [-1,1]){
    cab.box(E.x+1.551*side,1.359,E.z,.114,2.748,3.761,steel)
    cab.box(E.x+1.424*side,.983,E.z,.089,.066,3.353,gold)
    cab.box(E.x+side*.788,1.365,E.t+.236,1.422,2.49,.062,0x654837)
    cab.box(E.x+side*1.225,1.34,E.b-.177,.573,2.615,.11,metal)
 }
 cab.box(E.x,1.737,E.t+.304,1.368,.72,.104,ink)
 cab.box(E.x,1.063,E.t+.306,2.961,.073,.059,gold)
 cab.mesh(car,{mat:cityMat,cast:false})
 const glow=new Batch()
 glow.box(E.x,2.664,E.z,2.72,.072,2.96,0xfff5cc)
 glow.mesh(car,{mat:lit,cast:false})
 const led=lettering(car,E.x,1.758,E.t+.364,1.256,.586,0,'01 F',ink,gold)
 lettering(car,E.x,2.364,E.t+.288,2.282,.315,0,'选层   E    /    L',0x68472f)
 b.mesh(scene,{mat:cityMat,cast:false});lights.mesh(scene,{mat:lit,cast:false})
 // One shared hall-indicator texture, redrawn only when the displayed level changes.
 const hallIndicator=lettering(scene,E.l+.309,1.98,E.b+.124,.487,.372,0,'01',ink,gold)
 for(let i=1;i<N;i++){
   const screen=hallIndicator.clone()
   screen.position.y+=H*i;scene.add(screen)
 }
 let prior=-1
 return st=>{
   car.position.y=st.cabY
   const current=1+Math.round(st.cabY/H)
   const status=current*2+Number(st.slide>.92)
   if(status!==prior){
     const g=led.material.map.image.getContext('2d')
     g.clearRect(0,0,g.canvas.width,g.canvas.height)
     g.fillStyle='#122133';g.fillRect(0,0,g.canvas.width,g.canvas.height)
     g.fillStyle='#ffdf69';g.font='bold 51px Arial';g.fillText(String(current).padStart(2,'0')+' F',g.canvas.width/2,39)
     led.material.map.needsUpdate=true;prior=status
     const c=hallIndicator.material.map.image.getContext('2d')
     c.fillStyle='#11253a';c.fillRect(0,0,c.canvas.width,c.canvas.height)
     c.fillStyle=st.slide>.92?'#8eecc9':'#ffcf54';c.font='bold 53px Arial'
     c.fillText(String(current).padStart(2,'0'),c.canvas.width/2,39)
     hallIndicator.material.map.needsUpdate=true
   }
   function slide(m,j,f){
     m.scale.x=1-.565*f
     m.position.x=E.x+(j?1:-1)*(.493+.715*f)
   }
   shutters.forEach((pair,i)=>pair.forEach((m,j)=>slide(m,j,st.car===i+1?st.slide:0)))
   innerDoors.forEach((m,j)=>slide(m,j,st.slide))
 }
}
function slate(){return 0x394957}

function floorSlab(b,l,r,t,bt,c){
 if(r<=l||bt<=t)return
 b.box((r+l)/2,-.075,(t+bt)/2,r-l,.15,bt-t,c)
}
function sidePane(b,w,h,style,glassDoor=false){
 const m=style.id===0&&style.historicalWing?3*Math.max(1,Math.round(w/5)):Math.max(1,Math.round(w/(style.glazing*.46)))
 b.box(0,.464,0,w,.92,.138,style.stone?stone:cream)
 b.box(0,h-.257,0,w,.523,.185,cream)
 b.box(0,.927,0,w,.094,.28,style.wood?oak:ivory())
 const trim=style.wood?wood:metal
 for(let i=0;i<=m;i++)b.box(-w/2+w*i/m,h/2,0,.088,h,.173,trim)
 b.box(0,h-.933,0,w,.071,.127,trim)
 if(glassDoor)b.box(0,h/2,0,w,.076,.166,trim)
 if(style.arch&&w>2.7){
   const count=Math.round(w/2.428),len=w/count
   for(let i=0;i<count;i++)for(let k=0;k<10;k++){
     const a=PI*(k+.5)/10
     b.box(-w/2+(i+.5)*len+Math.cos(a)*len*.467,h-1.242+Math.sin(a)*.785,0,.126,.342,.222,style.trim,0,0,a)
   }
 }
}
function ivory(){return 0xffedc9}
function shelf(b,x,y,z,w,h,l,r,kind){
 b.box(x,y+h*.49,z,w,h*.98,l*.625,wood)
 const count=Math.floor(h/.39)
 for(let i=0;i<count;i++){
   const py=y+(i+.09)*h/count
   b.box(x,py,z+.067,w+.022,.041,l,beech)
   const n=Math.floor(w/.149)
   for(let j=0;j<n;j++){
     const tint=vivid[Math.floor(r(0,vivid.length))]
     if(kind==='goods')b.cyl(x+(j+.5)*w/n-w/2,py+.16,z+l*.426,.063,.072,.245,tint,6)
     else b.box(x+(j+.5)*w/n-w/2,py+.185,z+l*.394,w/n-.015,r(.222,.351),.161,tint)
   }
 }
}
function furniture(a,item,b,r,ctx,g,light){
 const {kind:k,x,z,w,l,h}=item,{style:s}=ctx.spec
 if(k==='tier'){
   b.box(x,h/2,z,w,h,l,wood)
   b.box(x,h,z,w,.042,l,beech)
   b.box(x,h+.027,z-l/2+.032,w,.017,.064,gold)
 }else if(k==='pantry'){
   b.box(x,.43,z,w,.86,l,beech)
   b.box(x,.896,z,w+.057,.093,l+.04,white)
   for(let j=-1;j<=1;j++)b.box(x+j*w*.323,.412,z+l*.51,w*.309,.737,.045,s.accent)
   b.box(x-w*.29,1.369,z,.6,.844,.625,white)
   b.box(x-w*.29,1.401,z+.322,.469,.437,.032,ink)
   b.cyl(x-w*.29,1.972,z,.235,.239,.428,blue,12)
   b.box(x+w*.29,1.178,z,.682,.439,.538,metal)
   b.box(x+w*.29,1.181,z+.278,.509,.307,.031,ink)
   b.cyl(x,1.057,z,.093,.085,.218,white)
 }else if(k==='seat'){
   const dir=item.reverse?-1:1
   b.box(x,.475,z,w,.085,l,s.accent)
   b.box(x,.815,z+dir*l*.43,w,.276,.069,oak)
   for(const u of [-1,1]){
     b.box(x+u*w*.359,.246,z,.043,.455,l*.736,ink)
     b.box(x+u*w*.359,.65,z+dir*l*.421,.051,.426,.046,ink)
   }
 }else if(['single','loft','bunk'].includes(k)){
   const frame=s.wood?beech:(s.stone?metal:0xe4e4dc)
   for(let u of [-1,1])for(let v of [-1,1])b.box(x+u*(w/2-.047),h/2,z+v*(l/2-.045),.083,h,.081,frame)
   const tint=[s.accent,s.trim,teal,blue,0x6786b3][Math.floor(r(0,5))]
   for(let py of k==='bunk'?[.456,1.756]:k==='loft'?[1.756]:[.456]){
     b.box(x,py,z,w,.112,l,frame)
     b.box(x,py+.119,z,w-.05,.147,l-.104,white)
     b.box(x,py+.21,z+.19,w-.059,.094,l-.51,tint)
     b.box(x,py+.257,z-.094-l*.26,w-.065,.047,.149,white)
     b.ball(x,py+.245,z-l*.376,.397,.115,.168,cream)
     if(py>1)b.box(x+item.flip*w*.441,2.318,z-l*.144,.081,.146,l*.621,frame)
   }
   if(k==='loft'){
     b.box(x,.801,z,w-.076,.081,l-.113,oak)
     b.box(x-item.flip*.366,1.28,z,.237,.948,l-.093,beech)
     b.box(x,.868,z-.31,.316,.062,.431,s.trim)
     b.box(x+item.flip*.362,.458,z,.461,.092,.42,s.accent)
     b.cyl(x+item.flip*.37,.227,z,.053,.164,.449,ink)
   }
   if(k!=='single'){
     for(let i=0;i<6;i++)b.box(x+item.flip*w*.501,.252+i*.291,z+l*.326,.071,.041,.4,frame)
     b.box(x+item.flip*w*.501,.933,z+l*.232,.071,1.891,.06,frame)
   }
 }else if(k==='wardrobe'){
    b.box(x,h*.5,z,w,h,l,oak)
    for(let s of [-1,1]){
      b.box(x+s*w*.241,h*.514,z+l*.5,w*.452,h*.905,.05,beech)
      b.box(x+s*.074,h*.5,z+l*.537,.032,.329,.051,metal)
    }
 }else if(k==='wash'){
   b.box(x,h/2,z,w,h,l,white)
   b.cyl(x,.5,z+l*.5,.353,.364,.091,ink,16,PI/2)
   b.cyl(x,.5,z+l*.5+.061,.256,.251,.084,glass,16,PI/2)
   b.box(x+.157,.966,z+l*.511,.367,.141,.082,metal)
 }else if(k==='sofa'){
   b.box(x,.329,z,w,.553,l,s.accent);b.box(x,.677,z-l*.445,w,.68,.221,s.accent)
   for(let v of [-1,1])b.box(x+v*w*.281,.675,z-l*.328,w*.215,.511,.223,s.trim,-.156)
 }else if(k==='shelf'||k==='goods')shelf(b,x,0,z,w,h,l,r,k)
 else if(k==='plant')potted(b,x,z,.869)
 else if(k==='model'){
   b.box(x,.487,z,w,.961,l,s.accent)
   b.box(x,.985,z,w+.1,.097,l+.09,beech)
   if(ctx.spec.mode!=='bell'&&!ctx.plan.modelRoot){
     // A miniature campus gate for the original silver-apricot campus.
     for(let side=-1;side<=1;side++){
       const px=x+side*w*.258,ph=side===0?.819:.535
       b.box(px,1.033+ph/2,z,w*.219,ph,l*.528,side===0?stone:s.trim)
       b.box(px,1.075+ph,z,w*.263,.094,l*.636,s.accent)
       for(const j of [-1,0,1])b.box(px+j*w*.061,1.124+ph*.34,z+l*.269,w*.041,ph*.469,.017,glass)
     }
     return
   }
   const m=ctx.spec.mode==='bell'?potatoTower(g,0,0,0,1,false):ctx.plan.modelRoot.clone(true)
   if(ctx.spec.mode!=='bell'){
     g.add(m)
     m.traverse(o=>{o.userData.exhibit=true})
   }
   m.rotation.y=.22
   // Calculate in the display case coordinates, independently of the floor transform.
   const owner=m.parent;owner.remove(m)
   const bounds=new T.Box3().setFromObject(m),sz=bounds.getSize(V()),mid=bounds.getCenter(V())
   const scale=Math.min((w-.2)/sz.x,(l-.15)/sz.z,(ctx.spec.height-1.48)/sz.y)
   m.scale.multiplyScalar(scale);m.position.set(x-mid.x*scale,1.033-bounds.min.y*scale,z-mid.z*scale);owner.add(m)
 }else if(k==='podium'||k==='stall'||k==='store'||k==='coffee'){
   b.box(x,.523,z,w,1.046,l,wood)
   b.box(x,.537,z+l*.508,w-.086,.811,.068,s.accent)
   b.box(x,1.077,z,w+.103,.112,l+.174,beech)
   if(k==='podium'){
     b.box(x,1.223,z,.534,.301,.068,ink,-.26)
     b.rod([x+.479,1.112,z],[x+.41,1.525,z-.131],.021,.026,ink)
   }else{
     for(let j=-2;j<=2;j++){
       const px=x+j*w*.181
       b.cyl(px,1.191,z,.214,.162,.12,white,10)
       b.blob(px,1.275,z,.172,.094,.165,j%2?0xf4aa38:0x78a451)
     }
     for(let u of [-1,1])b.box(x+u*w*.483,1.861,z,.081,1.687,.084,metal)
     b.box(x,2.461,z,w,.423,.633,s.accent)
     lettering(g,x,2.462,z+.327,w-.106,.378,0,k==='stall'?ctx.plan.school.short+'限定   /   '+(ctx.plan.school.errand?.dish||'番茄鸡蛋饭'):k==='coffee'?ctx.plan.school.short+'   ·   校园咖啡':'收 银 台',s.accent)
   }
 }else{
   b.box(x,.787,z,w,.072,l,oak)
   for(const u of [-1,1])b.box(x+u*w*.41,.373,z,.063,.753,l*.713,metal)
   if(k==='exhibit'){
     exhibit(b,x,z,a.exhibit,s.accent,a.variant+Math.floor(x))
   }else if(k==='monitor'||k==='work'&&a.index%2){
     b.box(x,1.19,z-.142,.673,.421,.057,ink)
     light.box(x,1.201,z-.109,.609,.36,.012,0x2b7692)
     b.box(x,.941,z-.15,.077,.254,.124,ink)
     b.box(x,.848,z+.131,.432,.034,.132,ink)
   }else if(k==='work'){
     for(const u of [-1,1]){
       b.cyl(x+u*.231,1.159,z,.03,.06,.668,steel)
       b.ring(x+u*.231,1.517,z,.241,.023,s.trim,.844,u*.722)
       b.ball(x+u*.231,1.51,z,.13,.133,.13,s.accent)
     }
   }else if(k==='cafeTable'){
     // Shared meals use the centre of the table for trays and cups.
     const dx=x+Math.sign(x||1)*(w*.5-.123)
     b.box(dx,.885,z-l*.351,.165,.124,.153,white)
     b.box(dx,.968,z-l*.351,.084,.084,.019,0xfff7d2)
     b.box(dx,.893,z-l*.351+.082,.129,.024,.018,s.accent)
   }else{
     const writing=k!=='reading'&&a.type!=='class'&&a.type!=='theatre'
     if(writing){
       b.box(x,.834,z,.359,.022,.227,white,0,r(-.14,.14))
       b.box(x+.069,.851,z,.013,.012,.211,s.accent,0,.327)
     }else{
       b.box(x,.837,z-l*.29,.291,.024,.149,white,0,r(-.14,.14))
       b.box(x,.864,z-l*.23,.273,.021,.139,s.trim)
     }
     if(writing&&r()>.588)b.box(x-w*.339,.872,z,.239,.091,.314,r()>.5?teal:red)
     if(k==='reading'){
       b.cyl(x+w*.387,1.043,z-.146,.019,.034,.447,metal)
       b.cyl(x+w*.387,1.284,z-.146,.085,.186,.145,0x268354)
     }
   }
 }
}
function roomInterior(level,a,g,ctx){
 const {spec}=level,s=spec.style,r=rng(a.variant),H=spec.height
 const b=new Batch(),light=new Batch(),w=a.width,d=a.depth
 for(const v of a.items){
   if(v.angle||v.rise)b.local(v.x,v.rise||0,v.z,v.angle||0,()=>{
     furniture(a,{...v,x:0,z:0},b,r,ctx,g,light)
   })
   else furniture(a,v,b,r,ctx,g,light)
 }
 if(['class','computer','seminar','studio','theatre'].includes(a.type)){
   const panelW=Math.min(8.89,w-.85),blackboard=s.wood?0x183e39:0x234451
   b.box(0,1.896,-d+.176,panelW,1.877,.186,wood)
   b.box(0,1.891,-d+.284,panelW-.12,1.759,.088,blackboard)
   lettering(g,0,2.176,-d+.339,panelW*.87,.563,0,ctx.plan.academic.major+'   /   '+ctx.plan.academic.title,blackboard,white)
   lettering(g,0,1.562,-d+.348,panelW*.67,.385,0,ctx.plan.school.school+'    '+a.code,blackboard,0xf7d77f)
   b.box(0,.963,-d+.312,panelW,.132,.273,beech)
 }else if(['sleep','common','wash'].includes(a.type)){
   const sx=Math.min(1.773,w*.41)
   b.box(0,H-.596,-d+.3,sx,.397,.327,white)
   b.box(0,H-.682,-d+.473,sx*.872,.055,.031,metal)
   for(let u of [-1,1])b.box(u*(w*.5-.183),1.761,-d+.208,.285,2.403,.237,s.accent)
   if(a.type==='sleep')b.box(0,.019,-d*.486,Math.min(1.277,w*.285),.014,d*.44,s.trim)
 }else if(['shelf','reading','team','archive','show'].includes(a.type)){
   lettering(g,0,H-.65,-d+.156,Math.min(w-.6,5.275),.582,0,a.title+'    /    '+ctx.plan.school.short,s.accent)
 }
 for(let u of [-1,1])for(let z=-1.17;z>-d;z-=2.854){
   fixture(b,u*w*.21,H-.216,z,Math.min(2.616,w*.365))
   light.box(u*w*.21,H-.28,z,Math.min(2.597,w*.354),.031,.232,0xfff6df)
 }
 b.mesh(g,{mat:cityMat});if(light.pos.length)light.mesh(g,{mat:lit,cast:false})
}

const floorTone=0xe1dbcc
function tileLines(b,a,pitch,tone=0xccc8be){
 for(let x=a.l+pitch;x<a.r-.015;x+=pitch)b.box(x,.008,(a.t+a.b)/2,.013,.008,a.b-a.t,tone)
 for(let z=a.t+pitch;z<a.b-.01;z+=pitch)b.box((a.l+a.r)/2,.008,z,a.r-a.l,.007,.012,tone)
}
export function hallCore(scene,spec,ground){
 const b=new Batch(),light=new Batch(),{stairs:S,cabin:E,style:s,height:H,levelCount:N,foyer:lobby}=spec
 const span=lobby.spread,half=1.858+span,wide=2*half
 const sections=[S,E].sort((a,b)=>a.l-b.l)
 const c=s.stone?0xeae5d5:s.wood?0xe8caa0:0xe1e4e2
 for(let i=0;i<N;i++){
   const y=i*H
   b.local(0,y,0,0,()=>{
     floorSlab(b,lobby.l,lobby.r,S.b,lobby.b,c)
     const [a,v]=sections
     floorSlab(b,lobby.l,a.l,0,S.b,c)
     floorSlab(b,a.r,v.l,0,S.b,c)
     floorSlab(b,v.r,lobby.r,0,S.b,c)
     floorSlab(b,E.l,E.r,E.b,S.b,c)
     floorSlab(b,E.l,E.r,0,E.t,c)
     floorSlab(b,S.l,S.r,0,S.t,c)
     if(i===0)floorSlab(b,S.l,S.r,S.t,S.b,stone)
     floorSlab(b,-.94,.94,0,lobby.b,c)
     if(span>1.12&&s.wood){
       b.box(0,.009,3.116,wide-.379,.012,6.231,beech)
       for(let j=0;j<16;j++)b.box(0,.019,.4*j,wide-.381,.006,.024,oak)
     }
     b.box(0,.016,4.66,1.509,.018,9.291,s.accent)
     for(const u of [-1,1]){
       b.box(u*.694,.026,4.66,.038,.01,9.291,0xdbb872)
       for(let j=0;j<3;j++)b.box(u*.156,.03,2.861+.348*j,.376,.015,.068,0xf8e5aa,0,-u*.584)
       if(s.arch)b.cyl(u*half,H*.5,S.b+.026,.144,.205,H,s.stone?stone:beech,12)
       else b.box(u*half,H/2,S.b+.026,.238,H,.35,s.stone?grayM():s.wood?oak:metal)
     }
     for(let j=0;j<=5;j++){
       const z=j*1.81+.57
       b.box(0,H-.139,z,wide,.127,.153,s.wood?wood:0xada69a)
       if(j<5)b.box(0,H-.097,z+.928,wide,.149,1.724,cream)
       if(j<3&&span>1.1)for(let u of [-1,1]){
         if(s.wood){
           for(let n=0;n<8;n++){
             const width=(half-1.32)/8
             b.box(u*(1.32+width*(n+.5)),H-.284,z+.904,.086,.299,1.784,n%2?oak:wood)
           }
         }else if(s.arch){
           b.box(u*(half-.173),H-.459,z+.896,.356,.593,1.795,s.trim)
         }else b.box(u*(half*.681),H-.367,z+.934,half*.567,.114,1.77,white,0,0,u*.184)
       }
     }
     if(s.wood){
       for(const u of [-1,1]){
         const x=S.mid*u>0?S.mid:E.x,z=x===S.mid?S.b:E.b
         for(let k=0;k<10;k++)b.box(x+.365*(k-4.5),H-.242,z+.211,.06,.295,.203,beech)
       }
     }
     for(let x of [-4-span*.67,0,4+span*.67])b.box(x,H-.166,8.332,3.678+.622*span,.17,1.12,metal)
     if(i===0){
       b.box(0,.024,9.471,3.123,.041,1.731,s.accent)
       for(let u of [-1,1])b.box(u*1.59,1.523,lobby.b,.207,3.059,.349,metal)
       b.box(0,(H+2.831)/2,lobby.b,3.21,H-2.831,.328,metal)
     }
     b.box(0,H-.416,.029,3.756,.571,.317,s.accent)
     if(s.arch){
       for(let k=0;k<20;k++){
          const a=(k+.5)*PI/20
          b.box(half*Math.cos(a),H-1.111+.754*Math.sin(a),S.b-.189,.179*half,.183,.404,s.trim,0,0,-Math.atan2(.754*Math.cos(a),half*Math.sin(a)))
       }
     }
     if(i===N-1)b.box(0,H-.069,5.24,14.529+2*span,.139,10.48,cream)
     potted(b,-6.397-span,9.247,1.465);potted(b,6.397+span,9.247,1.327)
   })
   for(let x of [-4-span*.67,0,4+span*.67])light.box(x,y+H-.266,8.332,3.47+.622*span,.053,.944,0xfff9e6)
   for(let j=0;j<5;j++){
     const z=j*1.81+.573
     light.box(0,y+H-.244,z,1.8,.047,.248,0xfff5db)
     if(j<3&&span>1.1)for(let u of [-1,1])light.box(u*(half-.778),y+H-.532,z+.951,.112,.037,1.572,0xfff3d9)
   }
   lettering(scene,0,y+H-.414,.197,3.6,.539,0,(i+1)+'F   /   '+ground.school.short+'　↑',s.accent,0xffedc7)
   for(const u of [-1,1]){
     const x=5.734*u
     const clockX=(S.mid>0?1:-1)*(6.872+span)
     if(s.arch){
       b.cyl(x,y+H-.69,8.138,.084,.102,.898,gold,8)
       b.ball(x,y+H-1.081,8.138,.275,.377,.273,s.trim)
       b.cyl(x,y+H-1.457,8.137,.121,.132,.085,gold)
     }else if(s.wood&&u*S.mid>0){
       for(let k=0;k<21;k++)b.box(clockX,y+H*.5,6.29+.147*k,.143,H,.087,k%2?oak:wood)
     }
   }
   if(i===0)lettering(scene,0,3.069,lobby.b-.166,2.87,.448,PI,'出 口    EXIT',0x126446)
   for(const u of [-1,1]){
     const sign=u*S.mid>0?'楼 梯':'电 梯'
     const yaw=u>0?-PI/2:PI/2
     lettering(scene,(1.883+span)*u,y+1.762,4.55,1.865,.466,yaw,sign+(u===1?' →':' ←'),s.accent)
     b.box(u*(1.947+span),y+1.762,4.55,.105,.532,1.908,s.accent)
   }
 }
 b.mesh(scene,{mat:cityMat,cast:false});light.mesh(scene,{mat:lit,cast:false})
}
function grayM(){return 0x968e84}
export function stampDesk(root,spec,stamp,physics,spots){
 const x=spec.foyer.r-.585,z=7.866
 const kiosk=group(root,x,0,z)
 kiosk.rotation.y=-PI/2
 const b=new Batch(),light=new Batch()
 b.box(0,.658,0,1.356,1.317,.683,0x22485a)
 b.box(0,.104,0,1.437,.196,.72,0x162f42)
 b.box(0,1.333,0,1.489,.115,.794,oak)
 b.box(0,1.67,-.322,1.453,.663,.04,spec.style.accent)
 b.box(0,2.031,-.322,1.494,.073,.133,gold)
 b.box(-.217,1.409,.052,.398,.053,.376,ink)
 b.cyl(-.217,1.482,.052,.137,.151,.096,red,16)
 b.cyl(-.217,1.596,.052,.054,.066,.159,red)
 b.ball(-.217,1.708,.052,.141,.129,.141,0xeb713b)
 for(let i=0;i<3;i++)b.box(.253,1.415+i*.032,.068,.359,.026,.231,i%2?white:cream,0,.16*i)
 light.box(0,1.981,-.298,1.396,.022,.04,0xffe796)
 lettering(kiosk,0,.88,.353,1.196,.418,0,'集 章　'+String(stamp.id+1).padStart(2,'0'),0xad402b,white)
 lettering(kiosk,0,1.764,-.291,1.296,.308,0,stamp.name,spec.style.accent)
 b.mesh(kiosk,{mat:cityMat});light.mesh(kiosk,{mat:lit,cast:false})
 physics.prop(x,z,.795,1.483,2.091)
 spots.push({key:'stamp',x:x-1.105,z,rad:1.9,label:'集章 · '+stamp.name,icon:'star',stampId:stamp.id})
}

function bedPlates(parent,zone,style){
 const root=group(parent),b=new Batch()
 for(const bed of zone.berths){
   const data=bed.resident
   if(!data&&!bed.owner)continue
   const {x,z,w,flip}=bed.item
   const px=x+flip*(w*.5+.046),h=bed.upper?1.745:.435
   // Mount the plate on the long aisle face, away from ladder rungs.
   const pz=z-.261,yaw=flip*PI/2
   b.box(px,h,pz,.059,.27,.934,bed.owner?gold:style.trim)
   b.box(px+flip*.01,h,pz,.025,.313,.996,ink)
   const name=data?.name||'我的床位'
   lettering(root,px+flip*.035,h,pz,.922,.241,yaw,(bed.index+1)+' · '+name,bed.owner?0xe2b346:style.accent,bed.owner?ink:white)
 }
 if(b.pos.length)b.mesh(root,{mat:cityMat,cast:false})
 return root
}
export function buildStorey(root,level,ctx,physics){
 const {spec,zones,corridors,edges}=level,{height:H,style:s,mode,foyer:lobby}=spec
 const b=new Batch(),lights=new Batch(),ceil=new Batch(),wallTone=s.stone?0xe3dbcb:s.wood?0xf8f1df:0xf0eee7
 const doors=[],parts=[]
 const corridorFloor=s.wood?0xe0b886:s.stone?0xd5cec0:0xd0d5cd
 function glowBox(x,y,z,w,d){
   ceil.box(x,H-.146,z,w+.153,.069,d+.089,0x938f84)
   lights.box(x,y,z,w,.037,d,0xfff9db)
 }
 for(const edge of edges){
   const {axis,side,a,c,b:to,horizontal,foyer}=edge
   if(foyer&&side===2&&level.floor===1){
     for(const s of [-1,1]){
       const x=s*(lobby.r+1.613)*.5
       b.local(x,0,lobby.b,PI,()=>sidePane(b,lobby.r-1.578,H,spec.style))
     }
     continue
   }
   const middle=(a+to)/2,length=to-a
   const x=horizontal?middle:axis,z=horizontal?axis:middle,ry=-side*PI/2
   const endcap=side===0&&a<=1.85&&to>=-1.85
   b.local(x,0,z,ry,()=>{
     if(length>1.926&&!endcap){
       sidePane(b,length,H,s,true)
     }else{
       b.box(0,H/2,0,length,H,.15,wallTone)
       b.box(0,.5,0,length,1,.166,s.accent)
       b.box(0,1.023,0,length,.078,.182,oak)
     }
   })
   if(endcap&&length>2.162){
     const size=Math.min(length-.212,7.521),fx=clamp(0,a+size/2+.09,to-size/2-.09)
     if(s.wood||mode==='library'||s.id===36){
       const count=Math.floor(length/.536)
       for(let j=0;j<count;j++)b.box(a+(j+.5)*length/count,H*.5,z+.162,.066,H,.199,s.wood?oak:ivory())
       for(let j=0;j<Math.floor(H/.37);j++)b.box(x,.28+j*.382,z+.171,length,.049,.196,s.wood?beech:stone)
       for(let j=0;j<count;j++){
         if(j%4===0)continue
         const at=a+(j+.5)*length/count
         for(let k=0;k<3;k++)b.box(at,.421+.387*((j*3+k*7+level.floor)%9),z+.126,.318,.255,.116,vivid[(k+j)%8])
       }
     }
     b.box(fx,1.93,z+.289,size+.071,1.337,.101,s.accent)
     lettering(root,fx,2.101,z+.349,size,.866,0,ctx.plan.school.school,s.accent)
     lettering(root,fx,1.479,z+.356,size,.365,0,s.name+'    /    '+level.floor+' F',s.trim)
   }
 }
 for(const a of corridors){
   if(a.what==='foyer')continue
   floorSlab(b,a.l,a.r,a.t,a.b,corridorFloor)
   const x=(a.l+a.r)*.5,z=(a.t+a.b)*.5,w=a.r-a.l,d=a.b-a.t
   ceil.box(x,H-.053,z,w,.105,d,0xf6f2df)
   const turn=a.what==='link'
   tileLines(b,a,s.stone?1.21:1.56,s.wood?0xbc9469:0xa7aca9)
   for(const k of [-1,1]){
     if(turn)b.box(x,.014,z+k*(d/2-.216),w,.012,.061,s.accent)
     else b.box(x+k*(w/2-.265),.014,z,.079,.012,d,s.accent)
   }
   const length=turn?w:d,parts=Math.max(1,Math.round(length/3.47))
   for(let j=0;j<parts;j++){
     const at=(j+.5)*length/parts-length*.5
     glowBox(x+(turn?at:0),H-.189,z+(turn?0:at),turn?1.86:.494,turn?.414:1.881)
     if(s.wood||s.arch){
       const p=at-length/parts*.5
       ceil.box(x+(turn?p:0),H-.22,z+(turn?0:p),turn?.092:w,.246,turn?d:.139,s.wood?wood:s.trim)
     }else if(s.id===36||s.id===35||s.id===33){
       for(let a of [-1,1])ceil.box(x+(turn?at:a*w*.314),H-.241,z+(turn?a*d*.317:at),turn?3.59:.244,.174,turn?.248:3.65,white,0,a*.16)
     }
   }
   if(!turn&&length>6){
     lettering(root,x,H-.485,a.b-.187,Math.min(2.827,w-.135),.517,0,level.floor+'F　'+String.fromCharCode(65+Math.max(0,Math.round(x/spec.pitch+(spec.count-1)*.5)))+' 区　 ↑',s.accent)
     ceil.box(x,H-.464,a.b-.27,Math.min(2.902,w-.093),.577,.134,s.accent)
   }
 }
 for(const a of zones){
   const w=a.width,d=a.depth,g=group(root,a.x,0,a.z),o=a.open
   g.rotation.y=a.yaw
   const local=new Batch(),panel=new Batch()
   local.box(0,-.071,-d/2,w,.144,d,s.wood||['sleep','studio','show','reading'].includes(a.type)?0xe5b984:floorTone)
   ceil.box(a.center.x,H-.071,a.z,d,.142,w,cream)
   if(a.type==='sleep'||a.type==='wash')tileLines(local,{l:-w/2,r:w/2,t:-d,b:0},.92,0xbb9c76)
   const gap=a.type==='reading'||a.type==='shelf'||a.type==='dining'||a.type==='show'
   for(let u of [-1,1]){
     const dx=u*(w+o)/4,len=(w-o)/2
     local.box(u*(w/2-.026),H/2,-d/2,.079,H,d,wallTone)
     local.box(u*(w/2-.076),.202,-d/2,.053,.401,d,oak)
     if(mode==='dorm'||len<1.29){
       local.box(dx,H/2,0,len,H,.14,wallTone)
     }else{
       local.box(dx,.501,0,len,1,.139,wallTone)
       local.box(dx,H-.32,0,len,.642,.144,wallTone)
       local.box(dx,H-.872,0,len,.091,.168,metal)
       const n=Math.ceil(len/1.67)
       for(let i=0;i<n;i++)local.box(dx+len*((i+.5)/n-.5),H/2,0,.086,H,.184,s.stone?metal:wood)
     }
     local.box(dx,.491,.072,len,.982,.092,s.wood?wood:s.accent)
     local.box(dx,1.011,.091,len,.07,.145,s.wood?oak:beech)
     if(s.wood)for(let j=0;j<Math.floor(len/.22);j++)
       local.box(dx-len/2+j*.22+.123,.531,.138,.039,.922,.047,beech)
     local.box(u*(o*.5+.056),1.313,.045,.109,2.635,.24,s.stone?metal:wood)
     if(s.wood||s.arch)local.box(u*(w*.5-.13),H/2,.092,.23,H,.239,s.trim)
   }
   local.box(0,(H+2.536)/2,0,o+.1,H-2.532,.217,wallTone)
   local.box(0,2.578,.085,o+.227,.099,.205,s.accent)
   const rw=Math.min(w-.125,Math.max(2.26,o+.73))
   local.box(0,2.914,.131,rw,.526,.21,s.accent)
   if(a.skin){
     local.local(0,0,-d,0,()=>sidePane(local,w,H,spec.door.relatedLibrary?{...s,historicalWing:true}:s))
   }else{
     local.box(0,H/2,-d,w,H,.118,wallTone)
     local.box(0,.54,-d+.07,w,1.071,.063,s.trim)
   }
   if(!gap){
     panel.box(0,1.279,0,o-.076,2.537,.081,s.wood?0x925c3c:s.accent)
     panel.box(0,1.733,.054,o*.608,.665,.041,beech)
     panel.box(0,1.733,.086,o*.556,.59,.024,glass)
     panel.box(-.339*o,1.111,.112,.072,.357,.053,0xe6c36a)
     panel.box(0,.204,.052,o-.152,.278,.026,0x718184)
   }
   local.mesh(g,{mat:cityMat,cast:false})
   const leaf=gap?null:panel.mesh(g,{mat:cityMat,cast:false})
   const label=lettering(g,0,2.918,.251,rw-.035,.495,0,a.name,s.accent)
   if(a.width>4.56){
     const badge=group(g,-w/2+.272,2.369,.35)
     b.local(a.x,0,a.z,a.yaw,()=>b.box(-w/2+.272,2.369,.389,.108,.421,.701,s.trim))
     for(const u of [-1,1])lettering(badge,u*.067,0,.026,.67,.349,u*PI/2,a.code,s.trim,white)
   }
   doors.push({a,leaf,slide:0})
   parts.push({a,g,content:null})
 }
 // Daylit courtyards visible through the windows; shell stays independent of furniture.
 const view=new Batch(),q=level.box,R=rng(spec.seed)
 view.box((q.l+q.r)/2,-(level.floor-1)*H-.22,(q.t+q.b)/2,q.r-q.l+145,.271,q.b-q.t+168,0x92b75b)
 for(let j=0;j<48;j++){
   const side=j%4
   const x=side===0?q.l-R(5,21):side===1?q.r+R(5,21):R(q.l-18,q.r+18)
   const z=side===2?q.b+R(6,21):side===3?q.t-R(5,21):R(q.t-19,q.b+19)
   const floor=-(level.floor-1)*H
   view.cyl(x,3.74+floor,z,.129,.34,7.482,0x795237,8)
   for(let u=0;u<5;u++)view.blob(x+R(-2.1,2.1),floor+R(4.71,10.451),z+R(-2.046,2.135),2.93,3.11,2.789,[0x72a24c,0x84ac46,0xd39839,0xa4bf61][u%4],.25,R(),.19)
 }
 for(const u of [-1,1])for(let j=-3;j<=3;j++){
   const x=(u>0?q.r:q.l)+38*u,z=(q.t+q.b)/2+j*22.358,h=R(12,34),y0=-(level.floor-1)*H
   view.box(x,y0+h*.5,z,10,h,19,s.stone?stone:0xb67b58)
   for(let f=1;f<h;f+=3.47)view.box(x,y0+f,z,10.185,1.777,17,glass)
 }
 view.mesh(root,{mat:cityMat,cast:false})
 if(mode==='library'&&spec.ref){
   const w=spec.id===24?16.126:10.43
   const z=-Math.min(spec.cross*.45,2.4)
   for(let side of [-1,1])for(let i=0;i<5;i++){
     const x=side*(i+.5)*w/10
     lights.box(x,H-.193,z,w/10-.111,.036,2.116,0xfffae8)
     b.box(x,H-.249,z-1.066,w/10,.106,.076,s.wood?oak:metal)
   }
 }
 // Vary the foyer and the first court using the school-specific building character.
 const entrance=corridors[1]
 if(entrance){
   const span=entrance.r-entrance.l,high=H-.248
   const width=Math.min(1.448,(entrance.b-entrance.t)*.256)
   if(s.id===0&&spec.door.relatedLibrary&&level.floor===2){
     for(let i=0;i<8;i++){
       const u=i*PI*.25
       ceil.box(2.96*Math.sin(u),H-.345,-4.86+2.96*Math.cos(u),2.485,.451,.344,wood,0,u)
       lights.box(2.96*Math.sin(u),H-.575,-4.86+2.96*Math.cos(u),2.206,.067,.176,0xffe4a9,0,u)
     }
     lettering(root,0,H-.96,-7.798,4.33,.615,0,'目 录    ·    借 阅 大 厅',0x862d25)
   }else if(s.id===36&&spec.ref&&level.floor===6){
     const z=(entrance.b+entrance.t)/2
     lights.box(0,H-.314,z,15.173,.044,3.18,0xb6eeff)
     for(let i=-6;i<=6;i++)ceil.box(i*1.243,H-.382,z,.094,.147,3.346,white)
     ceil.box(0,H-.419,z,15.33,.145,.099,white)
   }else if(s.id===24&&spec.ref){
     for(const u of [-1,1])for(let n=0;n<26;n++){
       const angle=(n+.5)*PI/26,dx=u*(3.744+.966*Math.sin(angle)),z=-2.947-2.364*Math.cos(angle)
       b.box(dx,H-.602,z,.145,.884,.132,n%2?0xc3874c:0xdbac76)
     }
   }else if(s.arch){
     for(let k of [-1,1])for(let i=0;i<13;i++){
       const a=(i+.5)*PI/13
       ceil.box(1.807*Math.cos(a),H-1.115+Math.sin(a)*.859,2.469+k*.943,.443,.149,.167,s.trim,0,0,-Math.atan2(.859*Math.cos(a),1.807*Math.sin(a)))
     }
   }else if(['ring','fan','terrace'].includes(spec.form)){
     for(let i=0;i<6;i++){
       const x=Math.cos(i*PI/3)*1.17,z=-width-.623+Math.sin(i*PI/3)*.615
       const hh=.274+i*.061
       ceil.cyl(x,high-hh/2,z,.014,.014,hh,metal,6)
       lights.ball(x,high-hh,z,.173,.173,.173,0xffe7b7)
     }
   }
   // Flower displays flank both ends of wider circulation galleries.
   if(span>17)for(let k of [-1,1]){
     const x=k<0?entrance.l+.565:entrance.r-.565
     potted(b,x,entrance.t+.618,.812)
   }
 }
 b.mesh(root,{mat:cityMat,cast:false})
 ceil.mesh(root,{mat:cityMat,cast:false})
 lights.mesh(root,{mat:lit,cast:false})
 let rosterKey='',revision=0
 function setResidents(list=[]){
   if(mode!=='dorm')return
   const rows=list.filter(v=>v.floor===level.floor||v.floor==null)
   const key=rows.map(v=>[v.uid,v.zone,v.bed,v.name].join('/')).join('|')
   if(key===rosterKey)return
   rosterKey=key;revision++
   for(const a of zones)for(const seat of a.berths||[])seat.resident=null
   for(const row of rows){
     const berth=zones[row.zone]?.berths?.[row.bed]
     if(berth&&!berth.owner)berth.resident=row
   }
 }
 return {doors,parts,setResidents,update(p,dt,time,guests=[],photoZone=null){
   // Actors on other levels must not trigger doors below or above them.
   const traffic=guests.filter(q=>q.active!==false&&q.pose!=='sleep'&&q.pose!=='sit'&&q.pose!=='eat'&&
      (q.floor==null||q.floor===level.floor)&&Number.isFinite(q.x)&&Number.isFinite(q.z))
   for(const o of doors){
     if(!o.leaf)continue
     let d=Math.hypot(p.x-o.a.x,p.z-o.a.z)
     for(const v of traffic)if(Math.abs(v.x-o.a.x)<2.61&&Math.abs(v.z-o.a.z)<2.61)d=Math.min(d,Math.hypot(v.x-o.a.x,v.z-o.a.z))
     o.slide=clamp(o.slide+dt*(d<2.56?3.524:-2.86),clamp((1.824-d)*1.225,0,1),1)
     const w=o.a.open,pocket=Math.min(w,(o.a.width-w)*.466)
     o.leaf.scale.x=1-o.slide*(1-pocket/w)
     o.leaf.position.set((w+pocket)*.5*o.slide,0,-.087)
   }
   for(const o of parts){
     const d=o.a===photoZone?0:Math.hypot(p.x-o.a.x,p.z-o.a.z)
     const visible=d<21+o.a.width
     o.g.visible=d<48+o.a.width
     if(visible&&!o.content){
       o.content=group(o.g)
       roomInterior(level,o.a,o.content,ctx)
     }
     if(visible&&o.a.berths?.length&&o.revision!==revision){
       if(o.badges){releaseScene(o.badges);o.badges.removeFromParent()}
       o.badges=bedPlates(o.content,o.a,s)
       o.revision=revision
     }
     if(o.content)o.content.visible=visible
   }
 }}
}
