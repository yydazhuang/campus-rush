import * as T from 'three'
import {Batch,PI,TAU,rng,group,turn,blobShadow,clamp} from './mesh.js'
import {span,lots} from './atlas.js'
import {makeMainLife,socialPerson} from './social-world.js'
import {onCampus,alongside} from './social-model.js'
import {positionAt} from './social-time.js'
import {releaseScene} from './mesh.js'
function shuttle(parent,c){
  const root=group(parent),b=new Batch()
  for(const s of [-1,1])for(const d of [-1,1]){
    b.cyl(s*.759,.34,1.25*d,.33,.33,.199,0x1b2131,16,0,0,PI/2)
    b.cyl(s*.765,.34,1.25*d,.197,.197,.208,0xc6c3aa,12,0,0,PI/2)
    b.box(s*.638,.74,d*1.911,.309,.159,.038,d<0?0xfff4cb:0xe74724)
    b.box(s*.789,1.43,d*1.6,.07,1.28,.089,0xe7e8d7)
  }
  b.box(0,.68,0,1.62,.647,3.79,c)
  b.box(0,.976,0,1.64,.14,3.82,0xf8f4de)
  b.box(0,1.508,0,1.54,.94,3.26,0x33536a)
  b.box(0,2.044,0,1.79,.154,3.723,0xf8f4de)
  for(const s of [-1,1]){
    b.box(s*.78,1.49,0,.05,1,.105,0xe7e8d7)
    b.box(s*.78,1.49,.99,.05,1,.105,0xe7e8d7)
    b.box(s*.78,1.49,-1,.05,1,.105,0xe7e8d7)
    b.box(0,.464,s*1.92,.43,.147,.04,0xffce62)
  }
  b.mesh(root);blobShadow(root,3.12,5.51,.63)
  return root
}
export function makeLife(scene,world,state){
  const rand=rng(946)
  const main=makeMainLife(scene,world,state),traffic=[]
  // Exterior plazas mirror the people currently in transit, never an
  // additional set of permanent quest-givers. Reassign only on a clock tick.
  const plazas=[],crowd=[...main.crowd]
  const anchors=lots.filter(l=>l.id>=0).map(l=>({site:l,...l.toWorld(0,25)}))
  let priorX=Infinity,priorZ=Infinity,priorMinute=-1
  function assign(player,t,dt){
    const minute=Math.floor(state.minutes)
    if(Math.hypot(player.x-priorX,player.z-priorZ)>=18||minute!==priorMinute){
      priorX=player.x;priorZ=player.z;priorMinute=minute
      const near=anchors.filter(a=>Math.hypot(a.x-player.x,a.z-player.z)<85)
      const ids=new Map()
      for(const {site} of near){
        let count=0
        for(const w of onCampus[site.id]){
          const row=positionAt(state,w)
          if(row.at!==site.id||row.indoor||row.pair||(!row.moving&&row.place!=='entry'))continue
          ids.set(w.uid,{site,w})
          if(++count>=5)break
        }
      }
      for(let i=plazas.length-1;i>=0;i--){
        const v=plazas[i]
        if(ids.delete(v.id))continue
        v.root.removeFromParent();releaseScene(v.root)
        plazas.splice(i,1);crowd.splice(crowd.indexOf(v),1)
      }
      for(const [uid,{site,w}] of ids){
        const a=socialPerson(scene,w)
        const v={...a,id:uid,uid,who:w,site,name:w.name,note:site.quip,radius:.27}
        plazas.push(v);crowd.push(v)
      }
    }
    for(const v of plazas){
      const w=v.who,row=positionAt(state,w)
      const f=clamp((state.minutes-row.start)/(row.end-row.start),0,1)
      const speed=row.moving?1.5:0,sign=w.slot%2?1:-1
      const pos=v.site.toWorld(sign*(2.8+w.slot%5*1.69),row.moving?38-f*18:25+w.slot%4)
      v.root.position.set(pos.x,.018,pos.z);v.root.rotation.y=v.site.yaw
      v.x=pos.x;v.z=pos.z;v.data=row;v.home=w.id
      v.root.visible=!alongside(state,w.uid)&&distXZ(v.root.position,player)<73;v.active=v.root.visible
      if(v.root.visible)v.pose(t,speed,dt)
    }
  }
  function distXZ(a,b){return Math.hypot(a.x-b.x,a.z-b.z)}
  function addTraffic(model,points,speed,ride) {
    model.position.set(points[0][0],0,points[0][1])
    model.rotation.y=Math.atan2(points[0][0]-points[1][0],points[0][1]-points[1][1])
    traffic.push({root:model,idx:1,points,v:speed,ride,radius:ride?.45:1.22})
  }
  addTraffic(shuttle(scene,0x19867a),[[23,5.86],[-38,5.86],[-38,63],[42,63],[42,5.86]],4.6)
  addTraffic(shuttle(scene,0x4479b8),[[-42,1],[-42,-45],[38,-45],[38,10],[-42,10]],4.4)
  for(let k=1;k<=4;k++)for(const side of [-1,1]){
    const radius=span*k+side*2.86
    const route=[[-radius,-radius],[radius,-radius],[radius,radius],[-radius,radius]]
    if(side<0)route.reverse()
    for(let shift=0;shift<k;shift++){
      const points=route.slice(shift).concat(route.slice(0,shift))
      addTraffic(shuttle(scene,[0x2f8981,0xd99b33,0x3466ac,0xb44e38][k-1]),points,7.32+k*.37)
    }
  }
  const leaves=new T.InstancedMesh(new T.PlaneGeometry(.114,.075),new T.MeshBasicMaterial({side:T.DoubleSide,color:0xffb327}),136)
  scene.add(leaves);leaves.frustumCulled=false
  const tform=new T.Object3D()
  const info=Array.from({length:136},()=>[rand(-9,9),rand(0,67),rand(0,8),rand(.38,.95)])
  const birds=[]
  for(let i=0;i<9;i++){
    const b=new Batch()
    for(let j of [-1,1]){
      b.rod([0,0,0],[j*.47,.22,.21],.054,.099,0x435569)
      b.rod([j*.47,.22,.21],[j*.91,.138,.37],.01,.059,0x435569)
    }
    const bird=b.mesh(scene,{cast:false})
    bird.position.set(rand(-24,-9),rand(17.6,22.2),rand(-26,-14))
    birds.push(bird)
  }
  function animate(dt,time,player,camera){
    main.update(player,time,dt);assign(player,time,dt)
    const nav=(p,auto)=>{
      const {root,points}=p
      const pos=root.position
      const dp=pos.distanceToSquared(player)
      const moving=points.length>1 && dp>(auto?6.5:1.04)
      if(moving) {
        const [x,z]=points[p.idx]
        const dx=x-pos.x,dz=z-pos.z,len=Math.hypot(dx,dz)
        const t=clamp(p.v*dt/len,0,1)
        pos.x+=t*dx;pos.z+=t*dz
        if(len<.32)p.idx=(p.idx+1)%points.length
        root.rotation.y=turn(root.rotation.y,Math.atan2(-dx,-dz),1-Math.exp(-dt*9))
      }
      if(!auto&&dp<3&&!moving){
        root.rotation.y=turn(root.rotation.y,Math.atan2(pos.x-player.x,pos.z-player.z),dt*4)
        if(dp<1.02&&dp>.001&&points.length>1){
          // Pass on the pedestrian's right instead of locking both actors in place.
          const dx=(pos.x-player.x)/Math.sqrt(dp),dz=(pos.z-player.z)/Math.sqrt(dp)
          pos.x+=(dx*.36-dz)*dt*1.6;pos.z+=(dz*.36+dx)*dt*1.6
        }
      }
      root.visible=dp<6300
      if(root.visible){
        if(!auto)p.pose(time,moving?p.v:0,dt)
        else p.ride?.pose(time,0,dt,true)
      }
    }
    for(const p of traffic)nav(p,true)
    for(let i=0;i<info.length;i++){
      const [x,z,h,v]=info[i],t=time*v
      tform.position.set(x+1.5*Math.sin(t+h),8-(h+t)%8,z+Math.cos(t+i))
      tform.rotation.set(t+i,t*3,t*1.2)
      tform.scale.setScalar(clamp((tform.position.distanceTo(camera)-1.1)*.75,0,1))
      tform.updateMatrix();leaves.setMatrixAt(i,tform.matrix)
    }
    leaves.instanceMatrix.needsUpdate=true
    for(const [i,bird] of birds.entries()){
      bird.position.x+=1.38*dt
      if(bird.position.x>65)bird.position.x=-63
      bird.rotation.z=Math.sin(time*2+i)*.17
      bird.rotation.x=Math.cos(time+i)*.3
    }
  }
  return {crowd,traffic,animate,main,get movingObjects(){return [...crowd,...traffic]}}
}
