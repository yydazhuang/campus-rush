import {makeRendezvous} from './shared-seats.js'
import * as T from 'three'
import {Batch,PI,TAU,sign,paint,group,rng,clamp,dist,cityMat,releaseScene} from './mesh.js'
import {builder,ivory,ink,glass,stone,landmarkSurface,nightMix} from './architecture.js'
import {makeFaculty} from './faculties.js'
import {makeHeritage} from './heritage.js'
import {makeContemporary} from './contemporary.js'
import {makeSky} from './sky.js'
import {createCampusLife} from './social-world.js'
import {createPlan,boundsOf,useTypes,runsOf,rectPoly} from './school-plan.js'
import {potatoTower} from './clocktower.js'
import {styles} from './house-styles.js'
import {floorCount} from './blueprint.js'

const shades=[0xf1c27a,0xd47450,0xbf7456,0xe0d5bc,0xd27656,0xd6ccae,0xaba693,0xbf865b]
export function paintPlan(p,ctx,side,mini=false){
 const {sx,sz}=p.raw,L=2*Math.max(sx,sz)+5,unit=side/L
 ctx.save();ctx.translate(side/2,side/2);ctx.scale(unit,unit)
 function poly(arr,clr,start=0){
   ctx.beginPath()
   for(let i=start;i<arr.length;i+=2)ctx.lineTo(arr[i],arr[i+1])
   ctx.closePath();ctx.fillStyle=clr;ctx.fill()
 }
 function fill(x,z,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,z,w,h)}
 function line(a,width,clr){
   ctx.beginPath()
   for(let i=1;i<a.length;i+=2)ctx.lineTo(a[i],a[i+1])
   ctx.lineWidth=width;ctx.strokeStyle=clr;ctx.stroke()
 }
 fill(-L/2,-L/2,L,L,mini?'#27404a':'#86ac51')
 for(const a of p.raw.regions)poly(a,mini?'#45665d':'#9bc468')
 for(const a of p.raw.gardens)poly(a,a[0]===1?(mini?'#356253':'#7da045'):mini?'#55806b':'#8fb84c',1)
 for(const a of p.water)poly(a,mini?'#3085a3':'#55b3bc')
 for(const a of p.raw.fields)poly(a,mini?'#976451':a[0]===2?'#b86546':'#518d79',1)
 ctx.lineCap='round';ctx.lineJoin='round'
 for(const a of p.roads)line(a,[2.72,5.76,9.17][a[0]],mini?'#90a5a6':'#e5d8bb')
 for(const a of p.roads)line(a,[1.952,4.088,6.413][a[0]],mini?'#adbec0':a[0]===2?'#6b7079':a[0]===1?'#99958d':'#d1c8b8')
 if(!mini){
   ctx.setLineDash([2.2,3.2])
   for(const a of p.roads)if(a[0]===2)line(a,.225,'#f5d286')
   ctx.setLineDash([])
 }
 const {field}=p
 ctx.save();ctx.translate(field.x,field.z);ctx.rotate(-field.angle)
 const w=field.w,h=field.d
 const capsule=(x,z,width,height,c)=>{ctx.beginPath();ctx.roundRect(x,z,width,height,height*.425);ctx.fillStyle=c;ctx.fill()}
 fill(-w/2-1,-h/2-1,w+2,h+2,mini?'#997860':'#89bb5c')
 capsule(-w/2,-h/2,w,h,'#c85e43')
 for(let i=1;i<6;i++){
    ctx.beginPath();ctx.roundRect(-w/2+i,-h/2+i,w-2*i,h-i*2,(h-2*i)*.425)
    ctx.lineWidth=.171;ctx.strokeStyle='#ffecca';ctx.stroke()
 }
 capsule(-w/2+6,-h/2+6,w-12,h-12,'#478f5b')
 const a=(w-14)*.797,b=(h-14)*.969
 for(let x=0;x<12;x++)fill(-a/2+x*a/12,-b/2,a/12,b,x%2?'#58a65a':'#65ad68')
 ctx.strokeStyle='#fff8e2';ctx.lineWidth=.256
 ctx.strokeRect(-a/2,-b/2,a,b);ctx.strokeRect(-a/2,-b/2,a/2,b)
 ctx.beginPath();ctx.arc(0,0,b*.179,0,TAU);ctx.stroke()
 for(const s of [-1,1]){
   ctx.strokeRect(s*a*.335,-b*.29,s*a*.165,b*.58)
   ctx.strokeRect(s*a*.432,-b*.168,s*a*.068,b*.336)
 }
 ctx.restore()
 const [x,z]=p.raw.main
 fill(x-35,z-39,70,76,mini?'#6e7768':'#e1d3bb')
 for(const s of [-1,1])fill(x+s*21-11,z+11,22,20,mini?'#4b7161':'#77a942')
 if(p.id===24){
   fill(19,10,71,32,mini?'#787c67':'#ddcfb9')
   line([0,38,26,79,26,171,23,225,2,261,-48],6.18,mini?'#bfa06e':'#ecd8b7')
   for(const s of [-1,1])fill(43,26+s*8.28-2.6,21,5.2,'#348ea3')
 }else if([9,11,12,13,42,45].includes(p.id)){
   for(const s of [-1,1])fill(x+s*21-11,z+11,22,20,'#52a5ad')
 }
 if(mini){
   for(const b of p.buildings)poly(b.poly,b.primary?b.color:'#8596a7')
   fill(x-16,z-18,32,21,'#ddaa52')
   if(p.tower)fill(32,20,12,12,'#ffc244')
 }else{
   for(const b of p.buildings){
     ctx.save();ctx.translate(b.fx,b.fz);ctx.rotate(-b.yaw)
     fill(-2.907,0,5.814,4.59,'#d8cdb3');ctx.restore()
   }
 }
 ctx.restore()
}
function facades(profile){
 const mat=new T.MeshLambertMaterial({vertexColors:true})
 mat.onBeforeCompile=s=>{
   s.uniforms.night={value:0}
   mat.userData.shader=s
   s.vertexShader='varying vec3 facadeUV;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfacadeUV=uvAndType;')
   s.vertexShader='attribute vec3 uvAndType;\n'+s.vertexShader
   s.fragmentShader='varying vec3 facadeUV; uniform float night;\n'+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 uv=facadeUV.xy;
    float typ=facadeUV.z;
    vec2 t=fract(uv);
    float h=t.y;
    vec2 v=abs(t-vec2(.50,.59));
    bool lib=typ>2.5&&typ<3.5;
    bool dorm=typ>1.5&&typ<2.5;
    bool cafe=typ>3.5;
    float wx=lib?.464:(dorm?.291:${profile.arch?'.289':profile.wood?'.376':'.342'}),wy=lib?.334:${profile.stone?'.331':'.286'};
    if(${profile.arch?'true':'false'}&&!lib&&t.y>.725){
      wx*=sqrt(max(.0,1.-pow((t.y-.725)/.174,2.)));
    }
    vec2 brick=fract(uv*vec2(5.,12.)+vec2(mod(floor(uv.y*12.),2.)*.5,0.));
    float fade=1.-smoothstep(.015,.07,fwidth(uv.x));
    diffuseColor.rgb*=.978-.098*fade*step(.94,max(brick.x,brick.y));
    if(h<.053||h>.945)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.89,.847,.704),.57);
    if(uv.y<.19)diffuseColor.rgb*=.647;
    if(v.x<wx+.033&&v.y<wy+.036){
      diffuseColor.rgb=vec3(.69,.636,.516);
      if(v.x<wx&&v.y<wy){
        float k=fract(sin(dot(floor(uv),vec2(45.131,63.312)))*7689.21);
        vec3 panel=mix(vec3(.027,.085,.128),vec3(.15,.314,.449),t.y*.72+k*.305);
        panel+=.046*smoothstep(.02,.19,t.y)*sin(floor(uv.x)*.07+t.y*4.);
        if(t.y>.736)panel*=.58;
        diffuseColor.rgb=panel;
        if((v.x<.014||abs(h-.733)<.014)||(lib&&abs(v.x-.235)<.012)||(!dorm&&abs(v.x-.19)<.009&&${profile.glazing>3?'true':'false'}))
          diffuseColor.rgb=vec3(.382,.424,.419);
        else totalEmissiveRadiance+=vec3(.98,.64,.269)*night*step(.508,k);
      }
    }
    if(dorm&&h>.207&&h<.314&&v.x<.382)
      diffuseColor.rgb=mod(uv.x*18.,1.)>.765?vec3(.087,.107,.111):diffuseColor.rgb*.55;
    if(dorm&&abs(h-.313)<.017&&v.x<.382)diffuseColor.rgb=vec3(.152,.157,.17);
    if(cafe&&h<.21&&h>.127)diffuseColor.rgb=vec3(.71,.25,.118);
    diffuseColor.rgb*=.799+.201*smoothstep(0.,1.47,uv.y);
   `)
 }
 return mat
}
function massBuffers(profile){
 const positions=[],normals=[],tints=[],uvs=[],indices=[]
 function wall(a,c){
   const poly=a.poly,h=a.h,L=poly.length,clr=new T.Color(c)
   let signed=0
   for(let i=0;i<L;i+=2)signed+=poly[i]*poly[(i+3)%L]-poly[i+1]*poly[(i+2)%L]
   for(let i=0;i<L;i+=2){
     const x=poly[i],z=poly[i+1],dx=poly[(i+2)%L]-x,dz=poly[(i+3)%L]-z,d=Math.hypot(dx,dz)
     if(!d)continue
     const s=Math.sign(signed)||1
     const count=a.relatedLibrary&&profile.id===0?3*Math.max(1,Math.round(d/5)):Math.max(1,Math.round(d/(a.kind==='library'?2.73:a.kind==='dorm'?profile.bay*.813:2.671+profile.glazing*.219))),j=positions.length/3
     for(const [t,u] of [[0,0],[0,1],[1,1],[1,0]]){
       positions.push(x+dx*t,h*u,z+dz*t)
       normals.push(s*dz/d,0,-s*dx/d);tints.push(clr.r,clr.g,clr.b)
       uvs.push(t*count,u*a.levels,({hall:1,dorm:2,library:3,food:4,cafe:4,shop:4})[a.kind]||1)
     }
     if(s>0)indices.push(j,j+1,j+2,j,j+2,j+3)
     else indices.push(j,j+2,j+1,j,j+3,j+2)
   }
 }
 function mesh(root,mat){
   const g=new T.BufferGeometry()
   for(const [k,v] of Object.entries({position:positions,normal:normals,color:tints,uvAndType:uvs}))g.setAttribute(k,new T.Float32BufferAttribute(v,3))
   g.setIndex(indices)
   const m=new T.Mesh(g,mat);m.castShadow=m.receiveShadow=true;root.add(m)
 }
 return {wall,mesh,indices}
}
const commonLabel=(root,x,y,z,w,h,ry,text,fill,col)=>{
 const map=paint(Math.round(80*w/h),80,(g,cw)=>{
   g.fillStyle=fill;g.fillRect(0,0,cw,80)
   g.fillStyle=col;g.font='900 54px Microsoft YaHei';g.textAlign='center';g.textBaseline='middle';g.fillText(text,cw/2,42,cw*.94)
 })
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
 m.position.set(x,y,z);m.rotation.y=ry
 root.add(m)
}
export function makeSchoolScene(id,state={}){
 const plan=createPlan(id),{range,school,buildings,field,raw,tower,spots}=plan
 const scene=new T.Scene(),sky=makeSky(scene,1536),r=rng(34555+id)
 const profile=styles[id],wallMat=facades(profile),roofMat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const blocks=new Map(),labels=[]
 function tile(x,z){
   const u=Math.floor(x/92),v=Math.floor(z/92),k=u*1000+v
   if(!blocks.has(k))blocks.set(k,{x:(u+.5)*92,z:(v+.5)*92,b:new Batch(),roofs:new Batch(),facades:massBuffers(profile),root:group(scene)})
   return blocks.get(k)
 }
 const L=2*Math.max(range.x,range.z)+5
 const size=Math.min(2304,Math.max(1536,Math.ceil(L*2.1)))
 const groundMap=paint(size,size,(g,w)=>paintPlan(plan,g,w))
 groundMap.anisotropy=8
 const terrain=new T.PlaneGeometry(range.x*2,range.z*2)
 const uv=terrain.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setXY(i,.5+(uv.getX(i)-.5)*range.x*2/L,.5+(uv.getY(i)-.5)*range.z*2/L)
 const ground=new T.Mesh(terrain,new T.MeshLambertMaterial({map:groundMap}))
 ground.material.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
     #include <map_fragment>
     vec2 tile=vMapUv*${(L/1.74).toFixed(1)};
     float hint=1.-smoothstep(.014,.08,max(fwidth(tile.x),fwidth(tile.y)));
     vec2 grain=floor(tile*89.);
     float noise=fract(sin(dot(grain,vec2(23.61,5.23)))*928.34)-.5;
     vec2 cell=abs(fract(tile)-.5);
     float line=smoothstep(.48,.5,max(cell.x,cell.y));
     vec3 col=diffuseColor.rgb;
     bool paving=col.r>col.b*1.18&&col.b>.29&&col.r<col.g*1.5;
     diffuseColor.rgb*=1.+(noise*.11-(paving?line*.16:0.))*hint;`)
 }
 ground.rotation.x=-PI/2;ground.position.y=-.013;ground.receiveShadow=true;scene.add(ground)
 const base=new Batch()
 base.box(0,-.318,0,L+786,.3,L+786,0x81ad55)
 for(const s of [-1,1]){
   base.box(s*(range.x-1.22),.51,0,.594,1.013,range.z*2,stone)
   base.box(0,.51,s*(range.z-1.22),range.x*2,1.013,.594,stone)
 }
 const horizonBase=base.mesh(scene,{mat:cityMat,cast:false})
 const relief=new Batch()
 relief.box(0,-8.974,0,range.x*2+1.8,17.81,range.z*2+1.8,0x31514e)
 relief.box(0,-18.17,0,range.x*2+3,1.21,range.z*2+3,0xc9a464)
 relief.mesh(scene,{mat:cityMat,cast:false})
 const [mx,mz]=raw.main,modelRoot=group(scene,mx,0,mz)
 const model=builder(school,modelRoot,()=>{})
 makeFaculty(model)||makeHeritage(model)||makeContemporary(model)
 const mass=model.finish()
 plan.emblem.h=mass.geometry.boundingBox.max.y
 plan.emblem.focus={x:mx,z:mz-8}
 if(tower){
   potatoTower(scene,38,26,PI/2,1,true)
   tower.focus={x:38,z:26}
   for(let j=0;j<8;j++){
     const x=83+j*12.53,z=24
     for(const s of [-1,1]){
       const zz=z+s*9.142
       if(plan.clear(x,zz)){
         const {b}=tile(x,zz)
         b.cyl(x,2.078,zz,.147,.279,4.246,0x61402a,7)
         for(let m=0;m<8;m++)b.blob(x+r(-1.8,1.8),r(4.22,7.32),zz+r(-2,2),1.981,2.14,2.34,m%2?0xea85a1:0xffb6c5,.247,r(),.07)
       }
     }
   }
   commonLabel(scene,71.5,2.6,19.31,6.493,.795,PI/2,'百万大道   /   钟楼广场','#28544f','#ffe690')
   const post=tile(71,19).b
   for(const z of [16.91,21.727])post.box(71.35,1.262,z,.123,2.531,.113,ink)
 }
 const schoolColor=id===24?0xe5d2b6:[0xc98551,0xbb6a4d,0x925341,0xb48b6a,0xc07a55,0xe4c899,0xa1b6bd][school.district]
 const mark=({dorm:0x244470,food:0xb64128,library:0x0c624d,hall:0x196877,dept:0x723432,lab:0x275176,shop:0x90724a,cafe:0x7d5133})
 for(const a of buildings){
   if(a.kind==='library'&&a.primary){
     a.levels=floorCount(a,id);a.h=a.levels*3.728
   }
   const {b,roofs,facades,root}=tile(a.cx,a.cz),h=a.h
   const tint=({dorm:shades[id%8],hall:schoolColor,food:0xf5cf8b,library:0xd2d3ca,dept:0xdebd90,lab:0xe1e3dd})[a.kind]||0xb68962
   const color=new T.Color(id===24&&a.name.includes('书院')?0xe7d4b5:id===0&&a.relatedLibrary?0x994f3c:tint).lerp(new T.Color(profile.trim),profile.arch?.167:.073).multiplyScalar(r(.856,1.15))
   facades.wall(a,color)
   const pts=[]
   for(let i=0;i<a.poly.length;i+=2)pts.push(new T.Vector2(a.poly[i],a.poly[i+1]))
   const triangles=T.ShapeUtils.triangulateShape(pts,[])
   const rc=new T.Color(id%3===1?0x94503a:0x586671)
   for(const tri of triangles){
     const idx=roofs.pos.length/3
     for(let k of tri){const p=pts[k];roofs.pos.push(p.x,h,p.y);roofs.norm.push(0,1,0);roofs.col.push(rc.r,rc.g,rc.b)}
     roofs.idx.push(idx,idx+2,idx+1)
   }
   const edges=runsOf(a.poly)
   for(const edge of edges){
     if(edge.len<2)continue
     b.box(edge.x,h+.126,edge.z,edge.len+.117,.272,.448,0xeee2ce,0,edge.yaw)
     if(edge.len>8){
       b.box(edge.x,.318,edge.z,edge.len,.628,.24,0x9d9181,0,edge.yaw)
       if(a.kind==='dorm'){
         for(let i=1;i<a.levels;i++)b.box(edge.x,3.46*i+.363,edge.z,edge.len+.1,.192,id===24?1.744:.87,stone,0,edge.yaw)
       }
       if(a.primary||a.relatedLibrary||id===24&&a.area>225){
         const n=Math.ceil(edge.len/3.44)
         for(let j=0;j<=n;j++){
           const offset=(j/n-.5)*edge.len
           b.box(edge.x+Math.cos(edge.yaw)*offset,h/2,edge.z-Math.sin(edge.yaw)*offset,.251,h,.695,ivory,0,edge.yaw)
         }
         b.box(edge.x,h-.41,edge.z,edge.len+.528,.425,1.39,stone,0,edge.yaw)
         if(a.kind==='library'||profile.wood&&!profile.arch){
           const n=Math.min(36,Math.round(edge.len/.931))
           for(let k=0;k<n;k++){
             const pos=edge.len*((k+.5)/n-.5)
             b.box(edge.x+Math.cos(edge.yaw)*pos,h*.58,edge.z-Math.sin(edge.yaw)*pos,.096,h*.736,.687,profile.wood?0xb27a4b:stone,0,edge.yaw)
           }
         }
         if(profile.stone||a.kind==='dorm')for(let j=1;j<a.levels;j++)
           b.box(edge.x,j*h/a.levels+.713,edge.z,edge.len+.07,.068,.876,profile.accent,0,edge.yaw)
       }
       if(edge===edges[0]&&a.kind==='dorm'&&a.area>280){
         const units=Math.min(12,Math.floor(edge.len/5))
         for(let k=0;k<units;k++){
           const pos=edge.len*((k+.42)/units-.5)
           for(let j=1;j<a.levels;j++)
             b.box(edge.x+Math.cos(edge.yaw)*pos,(j+.244)*h/a.levels,edge.z-Math.sin(edge.yaw)*pos,.762,.52,.893,0xeadaca,0,edge.yaw)
         }
       }
     }
   }
   if(id===24&&/教学楼 [ABCD]|教学综合楼西座|科研综合楼/.test(a.name)){
     const y=a.h*.75
     for(const s of [-1,1]){
       b.box(a.x+(a.cx-a.x),1.7,a.cz+s*(a.d/2+.41),a.w+.689,3.37,.79,0xa76d41)
       for(let k=0;k<a.w;k+=1.06)b.box(a.l+k,1.74,a.cz+s*(a.d/2+.901),.179,3.412,.214,0xe0b06d)
       b.box(a.cx+s*(a.w/2+.19),y,a.cz,.57,a.h*.48,1.863,ivory)
       b.box(a.cx,a.h+.453,a.cz,a.w+1.777,.661,a.d+1.719,ivory)
     }
   }
   if(a.w>10&&a.d>10&&a.area>a.w*a.d*.6){
     const roof=runsOf(a.poly)[0]
     if([1,3,7,13,14,15,16,17,18,20,21,22,25,27,28,31,49,52].includes(id)&&a.area>a.w*a.d*.84&&a.levels<=5){
       const side=Math.min(a.w,a.d),len=Math.max(a.w,a.d),angle=a.w<a.d?PI/2:0
       const rise=Math.min(side*.128,2.752)
       b.local(a.cx,h,a.cz,angle,()=>{
         for(let s of [-1,1])b.box(0,rise*.5,s*side*.247,len+.4,.341,Math.hypot(rise,side*.5)+.26,[14,21,22,27,31].includes(id)?0x9c4f31:0x374b51,s*Math.atan2(rise,side*.5))
         b.box(0,rise,0,len+.574,.29,.319,0x3f4745)
       })
     }else{
       b.box(a.cx,h+.577,a.cz,Math.min(5.413,a.w*.3),1.152,3.37,stone,0,roof.yaw)
       if(a.d>16)for(let j=0;j<3;j++)b.box(a.cx+j*1.74-1.74,h+.461,a.cz+4.335,1.54,.79,1.701,slateColor)
     }
   }
   const cl=a.kind==='dept'||a.kind==='hall'?profile.accent:mark[a.kind]||0x275576
   const entryWidth=a.primary?5.382:3.547
   b.local(a.fx,0,a.fz,a.yaw,()=>{
     b.box(0,1.58,.134,entryWidth,3.161,.447,cl)
     b.box(0,1.32,.385,entryWidth-.585,2.68,.21,0x2c4854)
     b.box(0,1.36,.552,.092,2.676,.072,0xd1d0b2)
     b.box(0,3.44,.77,entryWidth+.846,.328,2.581,stone)
     b.box(0,.061,.875,entryWidth+.324,.127,1.968,0xcac5b8)
     for(let s of [-1,1]){
       b.box(s*.245,1.204,.607,.043,.594,.116,0xf7b950)
       b.box(s*(entryWidth*.5-.176),1.684,.483,.376,3.368,.319,stone)
     }
     if(a.primary){
       if(profile.arch)for(let i=0;i<15;i++){
         const t=(i+.5)*PI/15
         b.box(Math.cos(t)*2.942,4.427+Math.sin(t)*1.441,1.806,.67,.292,.309,profile.trim,0,0,-Math.atan2(1.441*Math.cos(t),2.942*Math.sin(t)))
       }
       if(profile.stone)for(const s of [-1,1])b.cyl(s*3.019,1.709,1.781,.27,.346,3.466,ivory,10)
       if(profile.wood)for(const s of [-1,1])for(let j=0;j<5;j++)b.box(s*(3.236+j*.227),1.728,.341,.114,3.42,.558,0x965535)
       if(!profile.arch&&!profile.stone){
         b.box(0,4.456,1.676,8.341,.182,3.437,ivory)
         b.box(0,4.341,2.596,7.275,.094,1.633,profile.trim)
       }
       b.box(0,3.878,1.838,entryWidth+.585,1.142,.342,cl)
       for(let s of [-1,1]){
         b.box((entryWidth*.5+.072)*s,1.637,1.667,.218,3.274,.199,slateColor)
         b.box((entryWidth*.5+.981)*s,.424,.91,1.558,.853,1.281,ivory)
         b.blob((entryWidth*.5+.981)*s,1.121,.91,1.054,.672,.834,0x5b9234,.233,r(),.239)
       }
     }
   })
   labels.push({a,width:entryWidth,color:'#'+cl.toString(16).padStart(6,'0')})
   if(a.primary){
     commonLabel(root,a.fx+2.019*Math.sin(a.yaw),3.871,a.fz+2.019*Math.cos(a.yaw),entryWidth+.499,.926,a.yaw,a.name,'#'+cl.toString(16).padStart(6,'0'),'#fff7d6')
     const n=useTypes[a.kind][0]
     const signW=clamp(n.length*1.448,4.5,10)
     commonLabel(root,a.fx+.328*Math.sin(a.yaw),h-1.607,a.fz+.328*Math.cos(a.yaw),signW,1.469,a.yaw,n,'#'+cl.toString(16).padStart(6,'0'),'#fff6da')
   }
 }

 const busy=new Set()
 function tree(x,z,cl,scale=1){
   if(!plan.clear(x,z)||plan.lane[plan.index(x,z)]>0||plan.closest({x,z},8))return
   if(Math.abs(x-mx)<31&&Math.abs(z-mz)<35||tower&&x>=25&&x<=86&&z>=9&&z<43)return
   if(Math.abs(field.x-x)<field.w*.5&&Math.abs(field.z-z)<field.w*.5)return
   const key=Math.round(x/6)*9999+Math.round(z/6)
   if(busy.has(key))return
   busy.add(key)
   const {b}=tile(x,z)
   b.cyl(x,1.814*scale,z,.127*scale,.231*scale,3.67*scale,0x714731,6)
   for(let i=0;i<4;i++){
     const a=i*1.62
     b.blob(x+Math.cos(a)*1.24*scale,r(3.79,5.69)*scale,z+Math.sin(a)*1.24*scale,2.047*scale,2.036*scale,2.268*scale,cl[i%cl.length],r(),a,.25,.38)
   }
 }
 const forest=[0x5d902f,0x88b342,0x7bad47,0x569455],golden=[0xf3aa25,0xffd550,0xe29c18,0xfbcb30],bloom=[0xf19cb5,0xfdb9ce,0xe18a93]
 const accents=[2,15,24,3,16,25].includes(id)?bloom:[0,9,19,20,28,43,47].includes(id)?golden:forest
 const glade=new Batch()
 for(const s of [-1,1]){
   for(let j=0;j<6;j++){
     const x=mx+s*(13+j%2*9),z=mz+11+j*4.949
     glade.cyl(x,1.826,z,.16,.25,3.786,0x613e31)
     for(let k=0;k<7;k++)glade.blob(x+r(-1.766,1.766),r(4.348,6.141),z+r(-1.672,1.674),2.217,2.188,2.327,accents[k%accents.length],.538,r(),r())
   }
   glade.box(mx+8.38*s,.285,mz+17.58,2.761,.593,6.242,stone)
   for(let j=0;j<8;j++)glade.blob(mx+8.38*s+r(-.65,.65),.78,mz+15.31+j*.63,.777,.482,.703,j%2?0x659735:0x8ab53c)
 }
 glade.box(mx-8.313,1.339,mz+17.36,5.57,2.682,.459,ink)
 commonLabel(scene,mx-8.314,1.911,mz+17.616,5.3,.956,0,school.short+' · '+school.name,'#153b49','#fff6c5')
 glade.mesh(scene,{mat:cityMat})
 for(const path of plan.roads){
   for(let i=1;i<path.length-2;i+=2){
     const x=path[i],z=path[i+1],dx=path[i+2]-x,dz=path[i+3]-z,len=Math.hypot(dx,dz)
     if(len<5)continue
     for(let k=4;k<len;k+=14.419){
       const xx=x+dx*k/len,zz=z+dz*k/len,dir=k%3>1.48?-1:1,ofs=path[0]===2?6.13:4.355
       if(r()<.67||path[0]===2)tree(xx+dz*dir*ofs/len,zz-dx*dir*ofs/len,r()<.456?accents:forest,r(.771,1.326))
       if(path[0]&&r()<.322){
         const lx=xx-dz*dir*ofs/len,lz=zz+dx*dir*ofs/len
         if(plan.clear(lx,lz)){
           const lamp=tile(lx,lz).b
           lamp.cyl(lx,2.76,lz,.047,.094,5.523,ink,6)
           lamp.box(lx,5.537,lz,.8,.131,.552,ink)
           lamp.box(lx,5.449,lz,.72,.093,.46,0xfff3d1)
         }
       }
     }
   }
 }
 for(let i=0;i<Math.min(1428,L*1.53);i++){
   const x=r(-range.x+3,range.x-3),z=r(-range.z+3,range.z-3)
   tree(x,z,r()<.28?accents:forest,r(.674,1.647))
 }
 const sports=new Batch()
 const trackTexture=paint(1280,768,(c,w,h)=>{
   const sc=w/field.w
   c.translate(w*.5,h*.5);c.scale(sc,h/field.d)
   c.beginPath();c.roundRect(-field.w*.5,-field.d*.5,field.w,field.d,field.d*.425);c.clip()
   c.fillStyle='#c05c49';c.fillRect(-field.w/2,-field.d/2,field.w,field.d)
   c.strokeStyle='#ffedd4';c.lineWidth=.119
   for(let j=0;j<=6;j++){
     c.beginPath();c.roundRect(-field.w/2+j,-field.d/2+j,field.w-2*j,field.d-2*j,(field.d-2*j)*.425);c.stroke()
   }
   c.beginPath();c.roundRect(-field.w/2+6,-field.d/2+6,field.w-12,field.d-12,(field.d-12)*.425);c.clip()
   const length=(field.w-14)*.797,width=(field.d-14)*.969
   c.fillStyle='#539354';c.fillRect(-field.w/2,-field.d/2,field.w,field.d)
   for(let i=0;i<12;i++){
     c.fillStyle=i%2?'#5f9e56':'#6ba85e'
     c.fillRect(-length*.5+i*length/12,-width*.5,length/12,width)
   }
   c.lineWidth=.165;c.strokeStyle='#ffffee'
   c.strokeRect(-length/2,-width/2,length,width);c.strokeRect(-length/2,-width/2,length/2,width)
   c.beginPath();c.arc(0,0,width*.179,0,TAU);c.stroke()
   for(const s of [-1,1]){
     c.strokeRect(s*length*.335,-width*.29,s*length*.165,width*.58)
     c.strokeRect(s*length*.432,-width*.168,s*length*.068,width*.336)
   }
 })
 trackTexture.anisotropy=8
 const runningTrack=new T.Mesh(new T.PlaneGeometry(field.w,field.d),new T.MeshLambertMaterial({map:trackTexture,alphaTest:.46}))
 runningTrack.position.set(field.x,.002,field.z);runningTrack.rotation.set(-PI/2,field.angle,0,'YXZ');runningTrack.receiveShadow=true;scene.add(runningTrack)
 sports.local(field.x,0,field.z,field.angle,()=>{
   for(let s of [-1,1]){
     const end=field.w*.396-5.5
     for(let z of [-3.786,3.786]){
       sports.box(s*end,1.24,z,.146,2.48,.146,ivory)
       sports.box(s*(end+1.2),1.162,z,.083,2.324,.091,ivory)
     }
     sports.box(s*end,2.424,0,.157,.156,7.711,ivory)
     for(let j=-10;j<=10;j++)sports.box(s*(end+1.2),1.18,.353*j,.024,2.314,.024,ivory)
     for(let k=0;k<6;k++)sports.box(s*(end+1.2),k*.416,0,.024,.023,7.622,ivory)
     for(let q of [-1,1]){
       const x=s*(field.w/2-3.468),z=q*(field.d/2-2.646)
       sports.cyl(x,6.31,z,.144,.279,12.779,0x4d5c67,8)
       sports.box(x,12.863,z,4.714,1.401,.366,ink)
       for(let n=-2;n<=2;n++)sports.box(x+n*.849,12.851,z-q*.203,.763,1.139,.071,0xfefdc9)
     }
   }
   for(const side of [-1,1])for(let n=0;n<5;n++)
     sports.box(side*field.w*.237,.23+.356*n,-field.d*.5-.5-n*.636,field.w*.346,.397,.702,n%2?0xffd667:0x206980)
 })
 sports.mesh(scene,{mat:cityMat})
 for(const q of blocks.values()){
   if(q.facades.indices.length)q.facades.mesh(q.root,wallMat)
   if(q.roofs.idx.length)q.roofs.mesh(q.root,{mat:roofMat})
   if(q.b.pos.length)q.b.mesh(q.root,{mat:cityMat})
   delete q.b;delete q.roofs;delete q.facades
 }
 plan.rendezvous=makeRendezvous(scene,plan)
 const courtyard=new T.PointLight(0xffdb99,0,14,1.7)
 scene.add(courtyard)
 const walkers=createCampusLife(plan,scene,state)
 const halos=plan.mainList.map(p=>{
   const marker=new T.Mesh(new T.RingGeometry(.756,.839,24),new T.MeshBasicMaterial({color:p.color,transparent:true,opacity:.896,depthWrite:false}))
   marker.rotation.x=-PI/2;marker.position.set(p.x,.041,p.z);scene.add(marker);return marker
 })
 const distant=scene.children.filter(obj=>obj.userData.distant)
 const clearSky=new T.Color(0x1f3646),darkSky=new T.Color(0x1a233a)
 function update(cam,at,minutes,t,dt,target,aerial){
   const night=sky(cam,at,minutes,t)
   plan.rendezvous.update(t,minutes,aerial)
   walkers.update(at,t,dt,aerial,cam)
   const evening=night>.4&&!aerial&&walkers.crowd.find(v=>v.data?.duo&&v.root?.visible&&dist(v,at)<14)
   courtyard.intensity=evening?night*10:0
   if(evening) courtyard.position.set(evening.spot.x,3.1,evening.spot.z)
   for(const item of distant)item.visible=!aerial
   horizonBase.visible=!aerial
   if(aerial)scene.fog.density=.000352
   scene.background=aerial?(night>.65?darkSky:clearSky):null
   nightMix.value=night
   if(wallMat.userData.shader)wallMat.userData.shader.uniforms.night.value=night
   for(const q of blocks.values())q.root.visible=!!aerial||dist(q,cam.position)<325
   for(let i=0;i<halos.length;i++)halos[i].visible=!aerial&&target!==plan.mainList[i]
 }
 function dispose(){
   releaseScene(scene)
   groundMap.image.width=trackTexture.image.width=1
   wallMat.userData.shader=null
 }
 return {...plan,scene,update,dispose,crowd:walkers.crowd,cast:walkers.cast,peers:walkers.peers,refreshPeople:walkers.update,callPeer:walkers.talkTo,groundMap,modelRoot}
}
const slateColor=0x405568
