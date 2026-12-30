import * as T from 'three'

export const TAU = Math.PI * 2, PI = Math.PI
export const clamp = (x,min,max) => Math.max(min, Math.min(max,x))
export const lerp = (a,b,t) => a+(b-a)*t
export const turn = (a,b,t) => a+Math.atan2(Math.sin(b-a), Math.cos(b-a))*t
export const dist = (a,b) => Math.hypot(a.x-b.x,a.z-b.z)
export const V = (x,y,z) => new T.Vector3(x,y,z)
export function rng(seed) {
  return (a=0,b=1) => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return a + seed / 4294967296 * (b-a)
  }
}
const geos = new Map()
function primitive(key, fn) {
  if(!geos.has(key)) geos.set(key, fn())
  return geos.get(key)
}
const unit = new T.BoxGeometry()
const rock = new T.DodecahedronGeometry(1,0)
const ball = new T.IcosahedronGeometry(1,1)
const up = V(0,1,0), quat = new T.Quaternion(), euler = new T.Euler(), m = new T.Matrix4()
const norm = new T.Matrix3(), v = V(), n = V(), color = new T.Color()
const solid = new T.MeshStandardMaterial({vertexColors:true, roughness:.86, metalness:0})
export const cityMat = new T.MeshLambertMaterial({vertexColors:true})
export class Batch {
  constructor() {
    this.pos=[]; this.norm=[]; this.col=[]; this.idx=[]
    this.frame = new T.Matrix4()
  }
  local(x,y,z,ry,fn) {
    const before = this.frame
    this.frame=before.clone().multiply(new T.Matrix4().makeRotationY(ry).setPosition(x,y,z))
    fn(this)
    this.frame=before
  }
  shape(geo,x,y,z,w,h,d,c,rx=0,ry=0,rz=0,shade=.09) {
    const start=this.pos.length/3
    if(rx?.isQuaternion) quat.copy(rx)
    else quat.setFromEuler(euler.set(rx,ry,rz,'YXZ'))
    m.compose(v.set(x,y,z),quat,n.set(w,h,d)).premultiply(this.frame)
    norm.getNormalMatrix(m)
    color.set(c)
    const {position,normal}=geo.attributes
    for(let i=0;i<position.count;i++) {
      v.fromBufferAttribute(position,i)
      const ao = 1+shade*(v.y-.25)
      v.applyMatrix4(m); n.fromBufferAttribute(normal,i).applyNormalMatrix(norm)
      this.pos.push(v.x,v.y,v.z); this.norm.push(n.x,n.y,n.z)
      this.col.push(color.r*ao,color.g*ao,color.b*ao)
    }
    if(geo.index) {
      for(const i of geo.index.array) this.idx.push(start+i)
    } else for(let i=0;i<position.count;i++) this.idx.push(start+i)
    return this
  }
  box(x,y,z,w,h,d,c,rx,ry,rz,shade) { return this.shape(unit,x,y,z,w,h,d,c,rx,ry,rz,shade) }
  blob(x,y,z,w,h,d,c,rx,ry,rz,shade=.22) { return this.shape(rock,x,y,z,w,h,d,c,rx,ry,rz,shade) }
  ball(x,y,z,w,h,d,c,rx,ry,rz,shade=.14) { return this.shape(ball,x,y,z,w,h,d,c,rx,ry,rz,shade) }
  cyl(x,y,z,rt,rb,h,c,s=10,rx,ry,rz,shade) {
    const k=rb ? Math.round(rt/rb*10000)/10000:0
    const geo=primitive('c'+s+':'+k,()=>new T.CylinderGeometry(k,1,1,s,1,false))
    return this.shape(geo,x,y,z,rb,h,rb,c,rx,ry,rz,shade)
  }
  rod(a,b,rt,rb,c,s=7) {
    const delta=V(...b).sub(V(...a)), h=delta.length()
    const mid=V(...a).addScaledVector(delta,.5)
    return this.cyl(mid.x,mid.y,mid.z,rt,rb,h,c,s,new T.Quaternion().setFromUnitVectors(up,delta.normalize()))
  }
  ring(x,y,z,r,t,c,rx,ry,rz,s=18) {
    const k=t/r
    return this.shape(primitive('t'+k+':'+s,()=>new T.TorusGeometry(1,k,6,s)),x,y,z,r,r,r,c,rx,ry,rz)
  }
  mesh(parent, opts={}) {
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(this.pos,3))
    g.setAttribute('normal',new T.Float32BufferAttribute(this.norm,3))
    g.setAttribute('color',new T.Float32BufferAttribute(this.col,3))
    g.setIndex(this.idx)
    const obj=new T.Mesh(g,opts.mat||solid)
    obj.castShadow=opts.cast??true
    obj.receiveShadow=opts.receive??true
    parent?.add(obj)
    return obj
  }
}
export function group(parent,x=0,y=0,z=0) {
  const obj=new T.Group()
  obj.position.set(x,y,z)
  parent.add(obj)
  return obj
}
const signs = new Map()
// Campus-specific name plates live only as long as the scene using them.
export function releaseScene(root,discard=true){
  const textures=new Set(),materials=new Set(),geometry=new Set()
  root.traverse(o=>{
    if(o.userData.exhibit)return
    if(o.geometry)geometry.add(o.geometry)
    if(o.material){
      materials.add(o.material)
      if(o.material.map&&o.material.map!==shadowMap)textures.add(o.material.map)
    }
    o.shadow?.dispose()
  })
  for(const g of geometry)g.dispose()
  for(const m of materials)if(m!==cityMat&&m!==solid)m.dispose()
  for(const t of textures)t.dispose()
  if(discard){
    for(const [k,m] of signs)if(materials.has(m))signs.delete(k)
    root.clear()
  }
}
export function paint(w,h,fn) {
  const canvas=document.createElement('canvas')
  canvas.width=w; canvas.height=h
  fn(canvas.getContext('2d',{willReadFrequently:true}),w,h)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  return map
}
export function sign(parent,x,y,z,w,h,ry,word,fg='#fff',bg='',font='',painter) {
  const k=[word,fg,bg,font,w/h].join('/')
  if(!signs.has(k)) {
    const map=paint(Math.round(192*w/h),192,(ctx,cw,ch)=>{
      if(bg) {ctx.fillStyle=bg;ctx.fillRect(0,0,cw,ch)}
      if(painter) {painter(ctx,cw,ch);return}
      ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=fg
      ctx.font=font || '900 138px "Microsoft YaHei", sans-serif'
      ctx.fillText(word,cw/2,ch*.53,cw*.95)
    })
    signs.set(k,new T.MeshBasicMaterial({map,transparent:!bg,alphaTest:.05,side:T.FrontSide}))
  }
  const obj=new T.Mesh(new T.PlaneGeometry(w,h),signs.get(k))
  obj.position.set(x,y,z);obj.rotation.y=ry;parent.add(obj)
  return obj
}
let shadowMap
export function blobShadow(parent,w,d,opacity=.35) {
  if(!shadowMap) shadowMap=paint(64,64,ctx=>{
    const g=ctx.createRadialGradient(32,32,1,32,32,32)
    g.addColorStop(0,'#fff');g.addColorStop(.45,'#ffffff90');g.addColorStop(1,'#ffffff00')
    ctx.fillStyle=g;ctx.fillRect(0,0,64,64)
  })
  const obj=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:shadowMap,transparent:true,depthWrite:false,color:0x181a32,opacity}))
  obj.rotation.x=-PI/2
  obj.position.y=.032
  parent.add(obj)
  return obj
}
