import * as T from 'three'
import {PI,TAU,Batch,group,sign} from './mesh.js'
import {landmarkSurface,ivory,stone,ink,glass,gold} from './architecture.js'

// CUHK-Shenzhen: fourteen shallow, slightly concave eaves with lifted corners.
function deck(b,y,r,thick,color){
 const outline=[]
 for(let side=0;side<4;side++)for(let j=0;j<12;j++){
   const a=side*PI/2,u=j/6-1,x=u*r,z=r*(.927+.073*u*u)
   outline.push([x*Math.cos(a)+z*Math.sin(a),y+.136*u*u,z*Math.cos(a)-x*Math.sin(a)])
 }
 const p=[]
 for(let i=0;i<outline.length;i++){
   const l=outline[i],r=outline[(i+1)%outline.length],L=[l[0]*.947,l[1]-thick,l[2]*.947],R=[r[0]*.947,r[1]-thick,r[2]*.947]
   p.push(...l,...r,0,y,0,...l,...L,...r,...L,...R,...r,...R,...L,0,y-thick,0)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals()
 b.shape(g,0,0,0,1,1,1,color,0,0,0,0)
}
export function potatoTower(parent,x,z,yaw=0,scale=1,withCourt=true){
 const root=group(parent,x,0,z);root.rotation.y=yaw;root.scale.setScalar(scale)
 const b=new Batch()
 const cl=0xc79554
 for(let j=0;j<4;j++)b.box(0,.14+j*.244,0,12-j*1.09,.254,11-j*.96,stone)
 b.box(0,17.93,0,4.855,35.91,4.94,0xa6763d)
 for(let i=0;i<14;i++){
   const y=3.752+i*2.364,rad=5.632-i*.122
   deck(b,y-.094,rad*.99,.272,0x95714f)
   deck(b,y,rad,.19,0xfff0ce)
   for(let k=0;k<4;k++)b.local(0,0,0,PI*k/2,()=>{
     const h=y+1.021
     b.box(0,h,2.596,5.326,2.031,.161,i%3===1?0x6a6051:0x536773)
     for(let m=-4;m<=4;m++)b.box(m*.58,h,2.709,.073,2.182,.081,cl)
     for(const side of [-1,1]){
       b.box(side*2.772,h,2.74,.406,2.28,.55,0xe3c59c)
       b.box(side*2.453,h,2.887,.137,2.13,.183,ivory)
     }
     if(i<13){
       b.box(0,y+.655,rad*.846,rad*1.737,.069,.08,0x654c33)
       for(let m=-5;m<=5;m++)b.box(m*.171*rad,y+.38,rad*.846,.045,.684,.051,0x846541)
     }
   })
 }
 for(let k=0;k<4;k++)b.local(0,0,0,k*PI/2,()=>{
   b.box(0,2.24,2.617,4.378,2.71,.239,ink)
   for(const s of [-1,1]){
     b.box(s*1.013,2.29,2.763,1.92,2.582,.059,glass)
     b.box(s*.193,2.03,2.847,.082,.786,.082,gold)
     b.box(s*2.732,2.271,2.717,.609,2.749,.51,stone)
   }
 })
 b.box(0,36.278,0,5.264,.339,5.298,ivory)
 b.box(0,36.502,0,4.213,.211,4.266,0xd5ac7c)
 b.cyl(0,37.23,0,.053,.076,1.583,0xaa875e,9)
 if(withCourt){
   for(let s of [-1,1]){
     b.box(s*8.477,.125,15.1,5.162,.211,17.28,0x489bb1)
     for(let a of [-1,1])b.box(s*8.477+a*2.666,.195,15.1,.23,.399,17.697,stone)
     for(let j=0;j<4;j++)b.box(s*8.477,.26,8.217+j*4.635,5.266,.219,.34,stone)
   }
   for(let j=0;j<2;j++){
     const z0=27+j*2.1
     for(let s of [-1,1])for(let k=0;k<26;k++){
       const a=(k+.5)/26*PI,dx=4.52*Math.cos(a),dy=5.737*Math.sin(a)
       b.box(s*7.29+dx,dy,z0,.376,.729,.364,ivory,0,0,Math.atan2(4.52*Math.sin(a),5.737*Math.cos(a)))
     }
   }
   // Two side arches frame a third pedestrian passage through the centre.
   for(const side of [-1,1])b.box(side*11.76,.307,16.899,1.212,.636,23.24,0x347452)
 }
 b.mesh(root,{mat:landmarkSurface})
 sign(root,0,3.233,2.889,3.973,.527,0,'钟 楼  ·  薯 塔','#ffdc94','#714623')
 return root
}
