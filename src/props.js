import * as T from 'three'
import {Batch,group,sign,paint,PI,TAU,cityMat,blobShadow,rng} from './mesh.js'
const wood=0xac623b,slate=0x2b3c48,white=0xfff0cd
export function furnish({scene,block,rect,water,lamps,r}) {
  const props=new Batch(),lights=new Batch()
  const treeColors=[
    [0xe48b20,0xf5af21,0xffcc27,0xffdc55,0xffb927],
    [0x587e38,0x78a332,0x9cbe36,0xb6d445,0x83b939],
    [0x347348,0x559539,0x7fb639,0x9eca53,0x619e43],
    [0xbc5027,0xe16b27,0xff872d,0xffb44c,0xf69020],
    [0xcf6680,0xf197ab,0xffb7c4,0xffdbdc,0xffc5d5]
  ]
  function tree(x,z,scale,style=0,far=false){
    const colors=treeColors[style],c=0x734530
    const b=far?props:new Batch()
    b.local(x,0,z,r(0,TAU),()=>{
      const h=scale*3.9
      b.cyl(0,h*.49,0,.129*scale,.254*scale,h,c,8)
      if(!far) {
        b.cyl(0,.56,0,.206*scale,.299*scale,1.16,0xffecce,8)
        b.cyl(0,1.12,0,.229*scale,.227*scale,.09,0x914932,8)
      }
      for(let j=0;j<(far?3:6);j++){
        const a=TAU*j/(far?3:6),rc=r(1.22,2.06)*scale
        const dx=Math.cos(a)*rc,dz=Math.sin(a)*rc,ht=h+r(.06,1.75)*scale
        if(!far){
          b.rod([0,h*r(.52,.8),0],[dx*.83,ht,dz*.83],.067*scale,.129*scale,c)
          b.rod([dx*.44,ht*.79,dz*.44],[dx*1.2,ht,dz*1.2],.048,.094,c)
        }
        const rad=r(1.15,1.87)*scale
        b.blob(dx,ht,dz,rad,rad*r(.77,1.25),rad,colors[j%2],r(0,1),a,r(0,1),.42)
        if(!far) {
          for(let i=0;i<7;i++){
            const t=r(-PI,PI),d=r(.6,1.13)*rad
            const f=r(.37,.74)*rad,sy=r(-.6,.95)
            b.blob(dx+Math.cos(t)*d,ht+sy*rad,dz+Math.sin(t)*d,f,f*r(.6,.98),f,colors[sy<-.28?0:Math.floor(r(1,5))],r(0,PI),t,r(0,1),.34)
          }
        }
      }
      b.blob(0,h+2.18*scale,0,2.35*scale,2.14*scale,2.37*scale,colors[2],.23,r(),.3,.44)
      if(!far) for(let i=0;i<8;i++){
        const a=r(0,TAU)
        b.blob(Math.cos(a)*1.65*scale,h+r(1.78,3.55)*scale,Math.sin(a)*1.65*scale,1.23*scale,1.06*scale,1.38*scale,colors[i%4+1],r(),a,r(),.34)
      }
    })
    if(!far) {
      b.mesh(scene,{mat:cityMat})
      block(x,z,.48*scale,.48*scale,5)
      rect(x,z,2,2,'#3d7562','tree')
    }
  }
  function hedge(x,z,w,d,h=.85,flowers=false) {
    props.box(x,.19,z,w,.38,d,0xc6bdab)
    props.box(x,.37,z,w+.12,.13,d+.12,0xf6e3c2)
    props.box(x,.44+h*.38,z,w-.13,h*.72,d-.14,0x4d883e)
    for(let i=0;i<w*d*1.85;i++){
      const xx=x+r(.44-w/2,w/2-.44), zz=z+r(.44-d/2,d/2-.44)
      props.blob(xx,.43+h*r(.45,.69),zz,r(.44,.7),r(.42,.61)*h,r(.42,.68),r()>.5?0x7fb137:0x659937,.32,r(),.04)
      if(flowers){
        const color=[0xff5d34,0xffb521,0xffe497,0xf7857d][i%4]
        for(let j=0;j<3;j++)props.blob(xx+r(-.26,.26),h+.44+r(0,.16),zz+r(-.4,.4),.153,.12,.138,color,r())
      }
    }
    block(x,z,w,d,h+.3)
    rect(x,z,w,d,'#487457','tree')
  }
  function flag(x,z,side,i) {
    const c=i%2?'#12627a':'#cb552d'
    props.box(x+side*.72,5.45,z,1.68,.077,.08,slate)
    props.box(x+side*.72,3.07,z,1.49,.05,.073,slate)
    for(const a of [0,PI])sign(scene,x+side*.72,4.26,z+(a?-.014:.014),1.18,2.34,a,'flag'+i%2,'',c,'',(g,w,h)=>{
      g.fillStyle='#ffffdf'
      g.textAlign='center';g.font='italic 900 27px Arial';g.fillText('oline',w/2,37,w-13)
      g.strokeStyle='#fff6d7';g.lineWidth=2.5
      g.beginPath();g.moveTo(18,53);g.lineTo(w-18,53);g.lineTo(w-18,81);g.quadraticCurveTo(w-15,102,w/2,116);g.quadraticCurveTo(17,104,18,81);g.closePath();g.stroke()
      g.beginPath();g.arc(w/2,81,19,0,TAU);g.stroke()
      g.beginPath();g.ellipse(w/2,81,8,19,0,0,TAU);g.stroke()
      for(const y of [75,87]){g.beginPath();g.moveTo(w/2-18,y);g.lineTo(w/2+18,y);g.stroke()}
      g.font='bold 14px Microsoft YaHei';g.fillText('地球oline',w/2,145,w-8)
      g.fillRect(w*.25,159,w*.5,3)
      g.beginPath();g.moveTo(0,h-27);g.lineTo(w/2,h-7);g.lineTo(w,h-27);g.lineTo(w,h);g.lineTo(0,h);g.fill()
    })
  }
  const glow=new T.MeshBasicMaterial({color:0xffbd67,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0,map:paint(128,128,c=>{
    const gradient=c.createRadialGradient(64,64,0,64,64,64)
    gradient.addColorStop(0,'#fff');gradient.addColorStop(.4,'#ffffff85');gradient.addColorStop(1,'#ffffff00')
    c.fillStyle=gradient;c.fillRect(0,0,128,128)
  })})
  lamps.push(glow)
  const pool=new T.PlaneGeometry(12,13)
  function lamp(x,z,side,i,banner=true) {
    const c=0x253544
    props.cyl(x,.21,z,.19,.26,.45,c)
    props.cyl(x,3.21,z,.074,.12,6.32,c)
    props.cyl(x,1,z,.123,.15,1,c)
    props.rod([x,5.67,z],[x+side*.94,6.61,z],.066,.09,c)
    props.box(x+side*.67,6.62,z,2.06,.11,.14,c)
    props.box(x+side*1.48,6.64,z,.96,.16,.52,c)
    lights.box(x+side*1.48,6.55,z,.81,.079,.45,0xffefbe)
    const patch=new T.Mesh(pool,glow)
    patch.rotation.x=-PI/2
    patch.position.set(x+side*2.34,.037,z);scene.add(patch)
    block(x,z,.24,.24,6.5)
    if(banner)flag(x,z,side,i)
  }
  function bench(x,z,angle) {
    props.local(x,0,z,angle,()=>{
      for(let i=0;i<4;i++)props.box(0,.48,.17-i*.132,2.35,.085,.113,wood)
      for(let i=0;i<3;i++)props.box(0,.675+i*.148,-.31-i*.025,2.35,.121,.09,wood,-.14)
      for(const s of [-1,1]){
        props.box(s*.88,.25,0,.133,.53,.43,slate)
        props.box(s*.88,.74,-.292,.081,.62,.09,slate,-.14)
        props.box(s*1.07,.64,0,.075,.36,.086,slate)
        props.box(s*1.07,.84,0,.102,.071,.53,slate)
      }
    })
    block(x,z,angle?.63:2.31,angle?2.31:.63,.94)
  }
  for(const side of [-1,1]){
    for(const [i,z] of [17.1,26.3,36.6,48.4,55.1,70.5,81.4].entries()){
      const x=side*7.91
      tree(x,z,r(1.06,1.39),[4,4,0,1,3,4,4][(i+(side>0?1:0))%7])
      hedge(x,z,2.68,z===55.1?3.04:4.76,.52,i%2===0)
      if(i<6)lamp(side*6.12,z+3.38,-side,i)
      if(i<4)bench(side*9.77,z,-side*PI/2)
    }
    for(const z of [-70,-52,-34,-23,-3,19,32,44,55,71,83]){
      tree(side*34,z,r(.83,1.17),Math.floor(r(0,4)),false)
      if(z%2===0)lamp(side*35.51,z,side,0,false)
    }
    for(const z of [-68,-56,-36,-25,-14,0,16,37,46,71,84]){
      tree(side*86,z,r(1.03,1.54),Math.floor(r(0,4)))
    }
    for(const x of [12,22,30,49,75]){
      for(const z of [1.2,15,54.6,67]){
        if(z===54.6&&x===49&&side>0)continue
        const type=Math.floor(r(0,4))
        tree(side*x,z,r(.89,1.26),z<3||z===67?4:type)
      }
    }
    for(let x=-92;x<95;x+=8)if(Math.abs(Math.abs(x)-40)>6&&Math.abs(x)>7)
      tree(x,side*94,r(.8,1.42),Math.floor(r(1,3)),true)
    for(let z=-84;z<93;z+=9)if(Math.abs(z-8)>6&&Math.abs(z-61)>6)
      tree(97*side,z,r(1,1.76),Math.floor(r(1,3)),true)
    hedge(side*12,-5.7,9.48,1.86,.67,true)
    for(const x of [7.6,10.9,14.2]){
      props.cyl(side*x,3.16,-7.9,.039,.091,6.35,0x93a2a7)
      props.box(side*x+.62,5.85,-7.9,1.21,.89,.067,x===10.9?0xe7b74b:0x24768a)
    }
  }
  // Campus wayfinding
  function board(x,z,ry){
    props.local(x,0,z,ry,()=>{
      for(const s of [-1,1])props.box(s*1.26,1.49,0,.106,3.12,.138,slate)
      props.box(0,2.11,0,2.84,1.92,.15,0x21465a)
    })
    for(const a of [ry,ry+PI]){
      sign(scene,x+.079*Math.sin(a),2.11,z+.079*Math.cos(a),2.72,1.81,a,'guide','#fff','#19485b','',(c,w,h)=>{
        c.fillStyle='#fff2cc';c.font='900 32px Microsoft YaHei'
        c.fillText('↑    致 远 楼',25,50,244);c.fillText('←   图 书 馆',25,107,244);c.fillText('→   一 食 堂',25,165,244)
        c.fillStyle='#ffffff66';c.fillRect(17,65,w-34,1);c.fillRect(17,122,w-34,1)
      })
    }
    block(x,z,2.58,.24,3)
  }
  board(10.7,21.9,-.17)
  // Coffee tables and parasols
  for(const z of [19.4,34.1]){
    const x=-12.65
    props.cyl(x,.47,z,.071,.128,.89,slate)
    props.cyl(x,.9,z,.81,.81,.138,wood,14)
    props.cyl(x,1.55,z,.044,.048,3,slate)
    props.cyl(x,2.74,z,.14,1.85,.68,0xffdb91,12)
    props.cyl(x,2.36,z,1.85,1.85,.17,0xd55537,12)
    for(const s of [-1,1]){
      props.cyl(x,.53,z+s*1.16,.36,.36,.082,wood)
      props.cyl(x,.26,z+s*1.16,.086,.18,.52,slate)
      props.box(x,.78,z+s*1.48,.61,.53,.078,wood)
    }
    block(x,z,1.68,2.89,1.2)
  }
  // Bike racks
  for(const [x,z] of [[12.3,30.1],[-13.6,40.2],[-20,-3.2],[25,50.2],[-51,-3]]){
    for(let k=0;k<4;k++){
      props.local(x,0,z+k*.74,x<0?-PI/2:PI/2,()=>{
        const c=[0x39a8ce,0xffb91d,0xd76543,0x6aa897][k]
        for(const s of [-1,1]){
          props.ring(0,.36,.62*s,.32,.039,slate,0,PI/2)
          props.ring(0,.36,.62*s,.275,.018,0x9ab1b9,0,PI/2)
          props.rod([0,.36,.62*s],[0,.39,0],.032,.032,c)
          props.rod([0,.36,.62*s],[0,.91,.39*s],.028,.028,c)
          props.rod([0,.39,0],[0,.91,.39*s],.036,.036,c)
        }
        props.rod([0,.88,.39],[0,1.14,.33],.028,.028,slate)
        props.box(0,1.12,.36,.53,.068,.061,slate)
        props.box(0,.92,-.36,.19,.097,.24,slate)
        props.box(0,.89,.67,.38,.26,.38,0x415867)
      })
    }
    block(x,z+1.1,1.9,2.86,1.1)
  }
  // Court
  const court=group(scene,-64,0,31)
  const lines=new Batch()
  lines.box(0,0,0,30,.031,18,0x259689)
  lines.box(0,.016,0,28,.018,15,0xd77a4c)
  const w=0xfff9df
  for(const s of [-1,1]){
    lines.box(0,.036,7.46*s,28,.014,.08,w)
    lines.box(s*13.96,.036,0,.08,.014,15,w)
    lines.box(s*11.2,.034,0,5.48,.012,4.7,0x308b93)
    lines.ring(s*8.48,.04,0,1.82,.046,w,PI/2,0,0,42)
    for(let i=0;i<42;i++){
      const segment=j=>[s*(13-6.16*Math.cos(j*PI/42-PI/2)),.046,6.16*Math.sin(j*PI/42-PI/2)]
      lines.rod(segment(i),segment(i+1),.036,.036,w)
    }
    for(const dir of [-1,1])lines.box(s*11.18,.042,dir*2.36,5.54,.012,.08,w)
    lines.box(s*8.48,.042,0,.08,.012,4.78,w)
    lines.box(s*14.65,1.86,0,.23,3.72,.25,0x226b6b)
    lines.box(s*13.77,3.36,0,1.82,.16,.15,0x226b6b)
    lines.box(s*12.81,3.58,0,.112,1.23,2.19,0xe9ead9)
    lines.box(s*12.74,3.52,0,.057,.68,.79,0xc15339)
    lines.box(s*12.7,3.52,0,.053,.58,.68,0xe9ead9)
    lines.ring(s*12.31,3.05,0,.32,.049,0xd94c21,PI/2)
    for(let j=0;j<12;j++){
      const a=j*TAU/12
      lines.rod([s*12.31+Math.cos(a)*.32,3.05,Math.sin(a)*.32],[s*12.31+Math.cos(a+.5)*.19,2.52,Math.sin(a+.5)*.19],.016,.016,w)
    }
    block(-64+14.65*s,31,.28,.28,3.8)
    for(const x of [-73,-64,-55])bench(x,31+s*10.2,s===1?PI:0)
    for(let j=0;j<5;j++) {
      lines.box(0,j*.33+.23,s*(11.78+j*.78),25,.44,.81,j%2?0xe1b481:0x677c8c)
    }
    block(-64,31+s*13.33,25,3.92,1.74)
  }
  lines.box(0,.036,0,.086,.012,14.9,w)
  lines.ring(0,.055,0,1.85,.046,w,PI/2,0,0,48)
  lines.mesh(court,{mat:cityMat})
  rect(-64,31,30,18,'#af7754','court')
  // Lake, pier and pergola
  const lake=new T.Mesh(new T.PlaneGeometry(33,36),new T.MeshStandardMaterial({color:0x43c4c7,roughness:.24,map:paint(512,512,(c,w,h)=>{
    c.fillStyle='#bacbea';c.fillRect(0,0,w,h)
    for(let j=0;j<380;j++){c.fillStyle=r()>.5?'#ffffff87':'#2d9aaf35';c.fillRect(r(0,512),r(0,512),r(7,42),r(1,5))}
  })}))
  lake.material.map.wrapS=T.RepeatWrapping;lake.material.map.wrapT=T.RepeatWrapping
  lake.material.map.repeat.set(5,5)
  lake.rotation.x=-PI/2;lake.position.set(65,.001,-47);lake.receiveShadow=true;scene.add(lake);water.push(lake)
  block(65,-47,33,36,2,'water')
  rect(65,-47,33,36,'#377f99','lake')
  for(let j=0;j<=32;j++) {
    for(const side of [-1,1]){
      for(const [x,z] of [[65+16.5*side,-65+j*1.125],[49+j,-47+18*side]]){
        props.blob(x,.12,z,.98,r(.28,.85),.94,0x888a77,.17,r(),r())
        if(j%4===1)props.blob(x,.64,z,.86,.82,1.15,0x739a3c,.27,r())
      }
    }
  }
  props.box(47,.027,-42,3,.1,6,wood)
  for(const s of [-1,1])for(const u of [-1,1])props.cyl(47+s*1.26,1.72,-42+u*2.78,.12,.14,3.5,wood)
  props.cyl(47,4,-42,0,4.76,1.65,0x337081,4,0,PI/4)
  // Recruitment booths
  for(const [i,x] of [55,62,69].entries()){
    const c=[0x345a94,0xef7334,0x227e7d][i]
    props.box(x,.58,24.5,4,1.15,1,c)
    props.cyl(x,3.61,23.45,.37,4.05,1.29,c,4,0,PI/4)
    props.box(x,2.94,23.45,5.68,.58,5.68,c)
    for(const s of [-1,1])for(const t of [-1,1])props.box(x+s*2.57,1.48,23.45+t*2.57,.11,2.98,.11,white)
    sign(scene,x,2.95,26.301,4.34,.64,0,['篮 球 社','社 团 招 新','摄 影 社'][i],'#fffbde')
    block(x,24.5,4,1,1.14)
  }
  // The original roads now continue into the university districts.
  props.mesh(scene,{mat:cityMat})
  const mat=new T.MeshStandardMaterial({vertexColors:true,emissive:0xffd087,emissiveIntensity:0})
  lamps.push(mat);lights.mesh(scene,{mat,cast:false})
  // Scattered ginkgo leaves
  const leaves=new Batch()
  for(let j=0;j<1050;j++){
    const x=(r()>.5?1:-1)*Math.pow(r(.1,1),.5)*10.6,z=r(14,62)
    const col=[0xffbd25,0xf7a529,0xc87623,0xf8ce37][j%4]
    leaves.box(x,.024,z,r(.044,.112),.008,r(.032,.087),col,.071,r(0,PI),.12)
  }
  leaves.mesh(scene,{mat:cityMat,cast:false})
}
