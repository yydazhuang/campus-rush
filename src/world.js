import * as T from 'three'
import {Batch, rng, paint, sign, group, PI, TAU, cityMat, clamp, blobShadow, V} from './mesh.js'
import {xRoad,zRoad,bounds} from './data.js'
import {buildings} from './buildings.js'
import {furnish} from './props.js'
import {landmarks} from './landmarks.js'
import {city} from './city.js'

export function campus(scene) {
  const barriers=[], patches=[], lamps=[], clocks=[], water=[], r=rng(349)
  function block(x,z,w,d,h=2,type='prop'){
    barriers.push({x,z,w,d,h,type,x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2})
  }
  function rect(x,z,w,d,col,kind=''){
    patches.push({x,z,w,d,col,kind})
  }
  const mats={}
  function groundMat(color,tex) {
    const k=color+tex
    if(mats[k])return mats[k]
    const map=paint(512,512,(ctx,w,h)=>{
      const im=ctx.createImageData(w,h)
      for(let i=0;i<im.data.length;i+=4) {
        const a=252-r()*(tex=='road'?43:tex=='grass'?38:20)
        im.data[i]=im.data[i+1]=im.data[i+2]=a;im.data[i+3]=255
      }
      ctx.putImageData(im,0,0)
      if(tex=='pave'||tex=='brick') {
        const s=tex=='pave'?96:45
        for(let i=0;i<8;i++)for(let j=-1;j<8;j++) {
          const x=i*64,y=j*64+(i%2)*32
          ctx.fillStyle='rgba(100,80,70,'+r(0,.095)+')'
          ctx.fillRect(x,y,64,64)
          ctx.strokeStyle='rgba(80,66,60,'+s/400+')';ctx.lineWidth=1.25;ctx.strokeRect(x,y,64,64)
        }
      } else if(tex=='grass'){
        for(let i=0;i<850;i++){
          ctx.fillStyle=r()>.5?'#fff4':'#6552'
          ctx.fillRect(r(0,512),r(0,512),r(1,4),r(1,4))
        }
      }
    })
    map.wrapS=map.wrapT=T.RepeatWrapping
    mats[k]=new T.MeshStandardMaterial({map,color,roughness:.97})
    return mats[k]
  }
  function surface(x,z,w,d,y,c,tex='pave') {
    const g=new T.PlaneGeometry(w,d)
    const uv=g.attributes.uv
    const size={road:11,grass:10,pave:8,brick:3.5}[tex]||6
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/size,uv.getY(i)*d/size)
    const obj=new T.Mesh(g,groundMat(c,tex))
    obj.rotation.x=-PI/2;obj.position.set(x,y,z);obj.receiveShadow=true;scene.add(obj)
    return obj
  }
  const ground=new Batch()
  surface(0,0,1050,1050,-.055,0x9cc661,'grass')
  function path(x,z,w,d){
    surface(x,z,w,d,-.029,0xe3d4bc)
    rect(x,z,w,d,'#65736e','walk')
  }
  path(0,-3,39,15);path(0,78,60,21)
  path(-14,27,11,25);path(14,39,12,20);path(-57,-7,29,13);path(61,-5,29,13)
  path(-55,31,12,8);path(64,30,30,17);path(64,53,26,7);path(47,-43,10,9)
  path(-12,-44,5,53);path(16,-43,5,54)
  function street(x,z,length,vertical,main=false) {
    const width=main?11:8,sw=main?4.9:3.1,angle=vertical?0:PI/2
    const plane=(a,y,b,w,d,c,tex)=>surface(x+(vertical?a:b),z+(vertical?b:-a),vertical?w:d,vertical?d:w,y,c,tex)
    plane(0,vertical?-.018:-.014,0,width+2*sw,length,0xe2d7c1,'pave')
    plane(0,vertical?-.008:-.004,0,width,length,0x676c74,'road')
    const mapRect=(w,c)=>rect(x,z,vertical?w:length,vertical?length:w,c,'road')
    mapRect(width+2,'#5e787d');mapRect(width,'#99adb2')
    const across=vertical?zRoad:xRoad
    const blocked=(p,s)=>across.some(a=>Math.abs(a-(p+(vertical?z:x)))<(a===0?6:4.5)+s)
    ground.local(x,0,z,angle,b=>{
      if(main)for(const side of [-1,1]) {
        for(let t=-length/2+.5;t<length/2;t+=1) if(!blocked(t,.1))
          b.box(side*(width/2-.7),-.001,t,1.37,.008,1.003,0xc0816b)
      }
      for(let t=-length/2+1.6;t<length/2;t+=4.5) if(!blocked(t,2.35))
        b.box(0,.005,t,.125,.008,2.35,0xffcf54)
      for(let t=-length/2+.5;t<length/2;t+=1) if(!blocked(t,0)){
        for(const side of [-1,1]){
          b.box(side*(width/2+.09),.034,t,.18,.091,.989,0xc7c3b5)
          b.box(side*(width/2-(main?1.43:.35)),.005,t,.115,.009,1.008,0xede8cf)
        }
      }
      for(const cr of across) {
        const dz=cr-(vertical?z:x)
        if(Math.abs(dz)>length/2+4)continue
        for(const side of [-1,1]) {
          const a=dz+side*(cr===0?7.6:6.2)
          if(Math.abs(a)>length/2-1)continue
          for(let dx=-width/2+.5;dx<width/2;dx+=.75)
            b.box(dx,.012,a,.40,.011,2.4,0xf9f4dd)
          b.box(-side*width*.25,.01,a+side*1.75,width*.46,.009,.26,0xf9f4dd)
        }
      }
    })
  }
  street(0,46,90,true,true)
  for(const side of [-1,1]) street(side*40,4,168,true)
  street(0,8,186,false);street(0,61,186,false)
  street(-40,-43,82,false);street(20.5,-43,41,false)
  ground.mesh(scene,{mat:cityMat,cast:false})
  const ctx={scene,r,block,rect,path,surface,lamps,clocks,water}
  buildings(ctx)
  furnish(ctx)
  const animateLandmarks=landmarks(ctx)
  const expansion=city(ctx)
  const clampPos=(p,radius=.35,y=0)=>{
    p.x=clamp(p.x,-bounds.x+radius,bounds.x-radius);p.z=clamp(p.z,bounds.n+radius,bounds.s-radius)
    let hit=false
    for(let i=0;i<barriers.length;i++){
      const b=barriers[i]
      if(y>b.h||p.x<b.x0-radius||p.x>b.x1+radius||p.z<b.z0-radius||p.z>b.z1+radius) continue
      const dx=p.x-clamp(p.x,b.x0,b.x1), dz=p.z-clamp(p.z,b.z0,b.z1), d=dx*dx+dz*dz
      if(d>=radius*radius)continue
      hit=true
      if(d>.00001){
        const k=radius/Math.sqrt(d)-1
        p.x+=dx*k;p.z+=dz*k
      }else {
        const px=p.x-b.x,pz=p.z-b.z
        if(Math.abs(px)-b.w*.5>Math.abs(pz)-b.d*.5)p.x=b.x+Math.sign(px||1)*(b.w/2+radius)
        else p.z=b.z+Math.sign(pz||1)*(b.d/2+radius)
      }
    }
    return hit
  }
  function cameraDistance(x,z,dx,dz,target){
    let closest=target
    for(const a of barriers){
      if(a.h<1.65||a.w<.8&&a.d<.8)continue
      const l=(a.x0-.26-x)/(dx||.000001),h=(a.x1+.26-x)/(dx||.000001)
      const f=(a.z0-.26-z)/(dz||.000001),b=(a.z1+.26-z)/(dz||.000001)
      const near=Math.max(Math.min(l,h),Math.min(f,b))
      if(near>0&&near<closest&&near<Math.min(Math.max(l,h),Math.max(f,b))) closest=near
    }
    return Math.max(.44,closest)
  }
  return {barriers,patches,clampPos,cameraDistance,expansion,update(t,time,night,at){
    expansion.update(at,night)
    animateLandmarks(t,time,night)
    for(const m of lamps){
      if(m.isMeshBasicMaterial)m.opacity=night*.43
      else m.emissiveIntensity=night*(m.userData.atNight??2.35)
    }
    for(const [i,o] of clocks.entries())o.rotation.z=-time*TAU/(i%2?60:720)
    for(const w of water)w.material.map.offset.x=t*.023
  }}
}
