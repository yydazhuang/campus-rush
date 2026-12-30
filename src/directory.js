import {matchTerm} from './language.js'
import {residentsOnFloor} from './enrollment.js'
import {drawLevel} from './blueprint.js'
import {clamp,TAU} from './mesh.js'
import {arrange} from './fitout.js'
import {collisionPlan} from './indoor-motion.js'
import {icon} from './icons.js'
const tone={
 sleep:'#b4a7de',wash:'#94afd1',common:'#65b9b7',pantry:'#efbd8f',class:'#88bfe3',seminar:'#65b3ca',theatre:'#78aeda',computer:'#90a8d5',
 tower:'#ffc765',show:'#f5c983',shelf:'#92c995',reading:'#7fc9ac',archive:'#95c78d',team:'#89bcc1',studio:'#e4b26d',
 stall:'#ef936c',dining:'#ecac85',coffee:'#e8a788',store:'#cb917b',lounge:'#e2c889'
}
const byId=id=>document.getElementById(id)
export function project(canvas,room,level,player,target,yaw,mini,view=null){
 const c=canvas.getContext('2d'),size=canvas.width,mid=size/2,{box}=level
 c.fillStyle='#132536';c.fillRect(0,0,size,size)
 const span=Math.max(box.r-box.l,box.b-box.t)+3.5
 const scale=mini?size/34:size*(view?.k||1)/span
 const ox=mini?player.x:(box.l+box.r)/2+(view?.x||0)*span,oz=mini?player.z:(box.t+box.b)/2+(view?.z||0)*span
 const same=level.floor===room.ctx.floor
 const pixels=mini?0:size/Math.max(285,canvas.getBoundingClientRect().width)
 c.save();c.translate(mid,mid);c.rotate(yaw);c.scale(scale,scale);c.translate(-ox,-oz)
 const rect=(a,color)=>{
   c.fillStyle=color;c.fillRect(a.l,a.t,a.r-a.l,a.b-a.t)
 }
 const line=(x,z,a,b,color,width)=>{
   c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,z);c.lineTo(a,b);c.stroke()
 }
 const label=(x,y,name,color='#233344',font=.83,limit=7)=>{
   c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';c.font='bold '+(font*scale)+'px Microsoft YaHei'
   c.save();c.translate(x,y);c.rotate(-yaw);c.scale(1/scale,1/scale)
   c.fillText(name,0,0,limit*scale);c.restore()
 }
 for(const a of level.corridors)rect(a,'#e6e1cf')
 const {stairs:S,cabin:E}=level.spec
 const focus=target?.zone
 for(const a of level.zones){
   if(mini&&Math.hypot(a.x-ox,a.z-oz)>40)continue
   const active=focus===a
   rect(a,active?'#ffc943':tone[a.type]||'#99b9b7')
   c.strokeStyle='#173447';c.lineWidth=mini?.277:.135;c.strokeRect(a.l,a.t,a.r-a.l,a.b-a.t)
   line(a.x,a.z-a.open/2,a.x,a.z+a.open/2,'#e6e1cf',mini?.499:.406)
   if(a.items){
     for(const item of a.items){
       const x=a.x-a.side*item.z,z=a.z+a.side*item.x
       c.fillStyle='#16293c43'
       c.fillRect(x-item.l*.5,z-item.w*.5,item.l,item.w)
     }
   }
   const x=a.center.x,y=a.center.z
   if(mini)label(x,y,a.code,'#142133',1.339,4.5)
   else{
     const font=clamp(14.5*pixels/scale,.57,Math.min(a.width*.384,a.depth*.325,2.196))
     c.fillStyle='#fffd';c.fillRect(x-a.depth*.435,y-font*1.113,a.depth*.87,font*2.21)
     label(x,y-font*.462,a.code,'#102534',font,a.depth*.784)
     label(x,y+font*.476,a.title,'#243d4b',font*.745,a.depth*.782)
   }
 }
 rect(S,'#628295');rect(E,'#257c7a')
 for(let k=0;k<10;k++)line(S.l+.23,S.landing+.356*k,S.r-.23,S.landing+.356*k,'#8da7b3',.118)
 label(S.mid,3,'楼梯','#fff',1.127,3.96);label(E.x,E.z,'电梯','#fff',1.079,3.1)
 if(level.floor===1)label(0,9.353,'出口','#0d7965',.912,2.722)
 if(same&&target){
   const path=room.targetRoute(player,target)
   if(path.length){
     c.lineCap='round';c.lineJoin='round';c.beginPath();for(const p of path)c.lineTo(p.x,p.z)
     c.strokeStyle='#6f531e';c.lineWidth=mini?.583:.43;c.stroke()
     c.strokeStyle='#ffca36';c.lineWidth=mini?.369:.268;c.stroke()
   }
   c.beginPath();c.arc(target.x,target.z,.619,0,TAU);c.fillStyle='#ffbf23';c.fill()
   c.strokeStyle='#192f42';c.lineWidth=.14;c.stroke()
 }
 if(same){
   for(const v of room.students||[]){
     if(v.floor!==level.floor||!v.active||v.mode==='stairs'&&Math.abs(v.elevation-room.elevation)>1.4)continue
     c.beginPath();c.arc(v.x,v.z,mini?.47:.31,0,TAU)
     c.fillStyle=v.pose==='sleep'?'#c1adf4':v.speed?'#21e7b1':'#71c6ff';c.fill()
     c.strokeStyle='#15394f';c.lineWidth=.128;c.stroke()
   }
   for(const partner of room.partners||[]){
     if(Math.abs(partner.y-room.elevation)>=1.42)continue
     c.beginPath();c.arc(partner.x,partner.z,.55,0,TAU);c.fillStyle='#ff788e';c.fill()
     c.strokeStyle='#58263d';c.lineWidth=.177;c.stroke()
   }
   c.translate(player.x,player.z);c.rotate(-room.mapHeading)
   c.scale(mini?1:1.318,mini?1:1.318)
   c.fillStyle='#fff';c.strokeStyle='#18354b';c.lineWidth=.305
   c.beginPath();c.moveTo(0,-1.26);c.lineTo(.79,.88);c.lineTo(0,.52);c.lineTo(-.79,.88);c.closePath()
   c.fill();c.stroke()
 }
 c.restore()
 return (event)=>{
   const b=canvas.getBoundingClientRect()
   const x=((event.clientX-b.x)/b.width-.5)*size/scale+ox,z=((event.clientY-b.y)/b.height-.5)*size/scale+oz
   return level.locate({x,z})
 }
}
export function planControls(canvas,tools,select){
 const view={k:1,x:0,z:0}
 let paint,hit,down,layout,pick
 const coord=e=>{
   const b=canvas.getBoundingClientRect()
   return [(e.clientX-b.left)/b.width-.5,(e.clientY-b.top)/b.height-.5]
 }
 function draw(){
   const limit=.5-.5/view.k
   view.x=clamp(view.x,-limit,limit);view.z=clamp(view.z,-limit,limit)
   hit=paint(view)
   tools.querySelector('[data-zoom="0"]').textContent=Math.round(view.k*100)+'%'
 }
 function zoom(factor,x=0,z=0){
   const k=factor?clamp(view.k*factor,1,6):1
   view.x+=x*(1/view.k-1/k);view.z+=z*(1/view.k-1/k);view.k=k
   draw()
 }
 tools.innerHTML='<button data-zoom="-1" aria-label="缩小楼层图">−</button><button data-zoom="0" aria-label="还原楼层图">100%</button><button data-zoom="1" aria-label="放大楼层图">＋</button>'
 tools.onclick=e=>{
   const v=e.target.dataset.zoom
   if(v!==undefined){e.preventDefault();e.stopPropagation();zoom(+v?1.48**Number(v):0)}
 }
 canvas.style.touchAction='none'
 canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0016),...coord(e))},{passive:false})
 canvas.onpointerdown=e=>{
   canvas.setPointerCapture(e.pointerId)
   down={x:e.clientX,y:e.clientY,sx:view.x,sz:view.z,id:e.pointerId,moved:false}
 }
 canvas.onpointermove=e=>{
   if(!down||down.id!==e.pointerId)return
   const x=e.clientX-down.x,z=e.clientY-down.y
   if(Math.hypot(x,z)>4)down.moved=true
   if(!down.moved||view.k===1)return
   view.x=down.sx-x/canvas.clientWidth/view.k;view.z=down.sz-z/canvas.clientHeight/view.k
   draw()
 }
 canvas.onpointercancel=()=>{down=null}
 canvas.onpointerup=e=>{
   if(!down||down.id!==e.pointerId)return
   const room=!down.moved&&hit(e);down=null
   if(room)select(room)
 }
 return (level,focus,render)=>{
   if(layout!==level){layout=level;view.k=1;view.x=view.z=0}
   if(pick!==focus&&focus&&view.k>1){
     const b=level.box,span=Math.max(b.r-b.l,b.b-b.t)+3.5
     view.x=(focus.center.x-(b.r+b.l)/2)/span;view.z=(focus.center.z-(b.b+b.t)/2)/span
   }
   pick=focus;paint=render;draw()
 }
}
export function miniLevel(canvas,room,player,yaw,target){
 room.mapHeading=yaw
 project(canvas,room,room.layout,player,target,yaw,true)
}
export function directoryView(open,room,player,yaw){
 const spec=room.spec
 let floor=room.ctx.floor,layout=room.layout,pick=room.current||room.getTarget()?.zone||layout.zones[0]
 const residents=a=>spec.mode==='dorm'?residentsOnFloor(room.ctx.plan.id,room.ctx.door.i,floor).filter(v=>v.zone===a.index):[]
 const itemName=(a)=>a.code+'　'+a.title
 const dormNames=a=>residents(a).map(v=>v.name+' '+v.bedNumber+'号床').join(' · ')
 const list=spec.levels.map(f=>`<button class="floorTab ${f.floor===floor?'here':''}" data-viewfloor="${f.floor}">${f.floor}F</button>`).join('')
 open('floors',room.building,room.ctx.plan.school.school+' · '+spec.style.name,'home',`
  <div class="buildingLayout">
    <div class="insideMap"><div class="flTabs" id="floorTabs">${list}</div>
      <canvas id="indoorPlan" width="1256" height="1256" aria-label="点击房间查看楼内导航"></canvas>
      <div class="floorMeta"><span id="floorMeta"></span><div id="zoomLevel"></div></div>
    </div>
    <div class="buildingTools">
      <div class="indoorTools"><button data-do="up">↑ 上楼梯</button><button data-do="down">↓ 下楼梯</button></div>
      <button class="liftButton" id="takeLift"></button>
      <input id="findRoom" aria-label="按房号、用途或同学查找" placeholder="房号、用途或同学姓名" type="search" autocomplete="off">
      <div id="roomIndex"></div>
      <div id="chosenRoom"></div>
      <button class="leaveHouse" data-do="outside">直接回到楼外　G</button>
    </div>
  </div>`,'planPanel')
 const canvas=byId('indoorPlan'),rooms=byId('roomIndex'),search=byId('findRoom')
 const display=planControls(canvas,byId('zoomLevel'),a=>{pick=a;search.value='';render()})
 function refresh(){
   const here=floor===room.ctx.floor
   byId('floorMeta').textContent=floor+'F　'+spec.levels[floor-1].roomName+'　·　'+layout.zones.length+' 间　·　游戏平面图'
   byId('takeLift').innerHTML=icon('home',17)+(here?'前往电梯轿厢':'乘电梯到 '+floor+'F')
   byId('takeLift').dataset.do='level:'+floor
   display(layout,pick,view=>project(canvas,room,layout,player,pick?{...pick.pad,zone:pick}:null,0,false,view))
   for(const o of rooms.querySelectorAll('button'))o.classList.toggle('selected',Number(o.dataset.inside)===pick?.index)
   byId('chosenRoom').innerHTML=pick?`<strong>${itemName(pick)}</strong>${dormNames(pick)?'<small>'+dormNames(pick)+'</small>':''}
     <div><button data-do="direct:${floor}:${pick.index}">${icon('pin',16)}导航</button>
     <button data-do="escort:${floor}:${pick.index}">${icon('right',16)}带我去</button></div>`:'本层没有匹配房间'
 }
 function render(){
   const q=search.value.trim(),matches=layout.zones.filter(v=>matchTerm([v.name,dormNames(v)],q))
   if(!matches.includes(pick))pick=matches[0]
   rooms.innerHTML=matches.map(a=>`<button data-inside="${a.index}"><span style="color:${tone[a.type]}">${a.code}</span>${a.title}${a===room.current?'<small>当前</small>':''}</button>`).join('')
   refresh()
   const n=rooms.querySelector('.selected')
   if(n)rooms.scrollTop=Math.max(0,n.offsetTop-42)
 }
 rooms.onclick=e=>{const a=e.target.closest('[data-inside]');if(a){pick=layout.zones[Number(a.dataset.inside)];refresh()}}
 search.oninput=render
 const tabs=byId('floorTabs')
 tabs.onclick=e=>{
   if(!e.target.dataset.viewfloor)return
   floor=Number(e.target.dataset.viewfloor)
   layout=floor===room.ctx.floor?room.layout:drawLevel(spec,floor)
   if(layout!==room.layout)arrange(layout,collisionPlan(layout))
   for(const el of tabs.children)el.classList.toggle('here',Number(el.dataset.viewfloor)===floor)
   search.value='';pick=null;render()
 }
 render()
 tabs.scrollLeft=Math.max(0,tabs.querySelector('.here').offsetLeft-tabs.clientWidth/2)
}
