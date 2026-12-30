import {places,bounds,xRoad,zRoad} from './data.js'
import {clamp,TAU,dist} from './mesh.js'
import {icon} from './icons.js'

import {destinations,extent,oldCampus} from './atlas.js'
import {routes} from './paths.js'
export function maps(world,mini) {
  const route=routes(world.barriers,world.patches),images={}
  for(const p of Object.values(places)) {
    const img=new Image()
    img.src='data:image/svg+xml,'+encodeURIComponent(icon(p.icon,64).replace('<svg','<svg xmlns="http://www.w3.org/2000/svg"').replaceAll('currentColor','#102134'))
    images[p.icon]=img
  }
  const overview=document.createElement('canvas')
  const cover=552
  overview.width=overview.height=cover*6
  const paper=overview.getContext('2d')
  paper.translate(cover*3,cover*3);paper.scale(3,3)
  paper.fillStyle='#25363e';paper.fillRect(-cover,-cover,cover*2,cover*2)
  paper.fillStyle='#416d5e';paper.fillRect(-extent,-extent,extent*2,extent*2)
  for(const a of world.patches){
    paper.fillStyle=a.col
    paper.fillRect(a.x-a.w/2,a.z-a.d/2,a.w,a.d)
  }
  paper.lineWidth=.29;paper.strokeStyle='#deeee675';paper.setLineDash([2,2])
  for(const z of zRoad){paper.beginPath();paper.moveTo(z===-43?-81:-93,z);paper.lineTo(z===-43?41:93,z);paper.stroke()}
  for(const x of xRoad){paper.beginPath();paper.moveTo(x,x===0?0:-80);paper.lineTo(x,88);paper.stroke()}
  paper.setLineDash([])
  paper.fillStyle='#c6d4db66';paper.font='900 6px Arial';paper.textAlign='center'
  paper.fillText('oline',0,-21)
  function draw(canvas,player,yaw,target,bike,full=false) {
    const c=canvas.getContext('2d'),d=canvas.width,mid=d/2,size=full?202:145,s=d/size,pix=d/(full?555:195),a=full?0:yaw
    const cx=full?0:player.x,cz=full?4:player.z
    function project(p) {
      const x=p.x-cx,z=p.z-cz
      return {x:mid+(x*Math.cos(a)-z*Math.sin(a))*s,y:mid+(z*Math.cos(a)+x*Math.sin(a))*s}
    }
    c.save()
    c.fillStyle='#25363e';c.fillRect(0,0,d,d)
    c.translate(mid,mid);c.rotate(a);c.scale(s,s);c.translate(-cx,-cz)
    c.drawImage(overview,-cover,-cover,cover*2,cover*2);c.restore()
    if(target){
      c.lineJoin=c.lineCap='round'
      c.beginPath()
      for(const p of route(player,target)){
        const {x,y}=project(p);c.lineTo(x,y)
      }
      c.strokeStyle='#472d0c85';c.lineWidth=6.6*pix;c.stroke()
      c.strokeStyle='#ffca28';c.lineWidth=3.9*pix;c.stroke()
    }
    function disc(x,y,r,color){
      c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=color;c.fill()
    }
    if(!full&&bike){
      const p=project(bike)
      disc(p.x,p.y,3.6*pix,'#18202a');disc(p.x,p.y,2.45*pix,'#51ffe5')
    }
    const dots=Object.values(places).filter(p=>p!==target)
    if(!full)for(const a of destinations)if(a!==target&&dist(player,a)<86)dots.push(a)
    if(target)dots.push(target)
    for(const p of dots){
      const active=target===p
      let {x,y}=project(p)
      const radius=(!full?(active?10:8.9):13)*pix
      const len=Math.hypot(x-mid,y-mid)
      if(!full&&len>mid-radius-2*pix){
        if(!active)continue
        x=mid+(x-mid)/len*(mid-radius-2*pix);y=mid+(y-mid)/len*(mid-radius-2*pix)
      }
      if(active)disc(x,y,radius*1.42,'#ffc42d4f')
      disc(x,y,radius+pix*1.75,'#182233')
      disc(x,y,radius,active?'#ffca28':p.color)
      const img=images[p.icon]
      if(img?.naturalWidth)c.drawImage(img,x-radius*.695,y-radius*.695,radius*1.39,radius*1.39)
      if(full){
        c.textAlign='center';c.textBaseline='middle'
        c.lineWidth=4.3*pix;c.strokeStyle='#182231'
        c.font=`bold ${13*pix}px Microsoft YaHei`
        c.strokeText(p.name,x,y+radius*1.87)
        c.fillStyle=active?'#ffda55':'#fff'
        c.fillText(p.name,x,y+radius*1.87)
      }
    }
    if(!full){
      const shade=c.createRadialGradient(mid,mid,mid*.63,mid,mid,mid)
      shade.addColorStop(0,'#14212b00');shade.addColorStop(1,'#1320315e')
      c.fillStyle=shade;c.fillRect(0,0,d,d)
    }
    const pos=project(player)
    if(full&&!oldCampus(player))return
    c.save();c.translate(pos.x,pos.y);c.rotate(a-yaw);c.scale(pix,pix)
    const beam=c.createLinearGradient(0,-40,0,0)
    beam.addColorStop(0,'#cbfaff00');beam.addColorStop(1,'#d7f7ffb5')
    c.fillStyle=beam;c.beginPath();c.moveTo(0,0);c.lineTo(-26,-42);c.lineTo(26,-42);c.fill()
    disc(0,0,11.5,'#0d18287a')
    c.beginPath();c.moveTo(0,-11.8);c.lineTo(-8.3,8);c.lineTo(0,4.5);c.lineTo(8.3,8);c.closePath()
    c.lineJoin='round';c.lineWidth=3.4;c.strokeStyle='#102237';c.stroke()
    c.fillStyle='white';c.fill();c.restore()
  }
  return {mini:(...args)=>draw(mini,...args),full:(canvas,...args)=>draw(canvas,...args,true),overview,cover,route}
}
