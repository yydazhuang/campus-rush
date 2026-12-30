import {matchTerm} from './language.js'
import {clamp,dist,PI,TAU} from './mesh.js'
import {useTypes,shortName} from './school-plan.js'
import {paintPlan} from './school-world.js'
import {icon} from './icons.js'

const get=id=>document.getElementById(id)
const interactivePlan=document.createElement('canvas')
interactivePlan.width=interactivePlan.height=1152
interactivePlan.id='sitePlan'
interactivePlan.setAttribute('aria-label','校内导览图')
const credits=`<div class="osmCredit"><a target="_blank" rel="noreferrer" href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a> · <a target="_blank" rel="noreferrer" href="https://openfreemap.org/">OpenFreeMap</a> · <a target="_blank" rel="noreferrer" href="https://www.openmaptiles.org/">OpenMapTiles</a></div>`
function overview(p){
 if(!p.paper){
   const c=document.createElement('canvas');c.width=c.height=1728
   paintPlan(p,c.getContext('2d'),c.width,true);p.paper=c
 }
 return p.paper
}
function draw(canvas,p,at,target,t,mini=false,angle=0){
 const c=canvas.getContext('2d'),size=canvas.width,d=size*.5,side=(2*Math.max(p.range.x,p.range.z)+5),u=size/(mini?139:side/t.zoom)
 const px=size/(mini?193:605),sn=Math.sin(angle),cs=Math.cos(angle)
 const pos=q=>({x:d+((q.x-t.x)*cs-(q.z-t.z)*sn)*u,y:d+((q.z-t.z)*cs+(q.x-t.x)*sn)*u})
 c.save()
 c.fillStyle='#1b3140';c.fillRect(0,0,size,size)
 c.translate(d,d);c.scale(u,u);c.rotate(angle);c.translate(-t.x,-t.z)
 c.drawImage(overview(p),-side*.5,-side*.5,side,side)
 if(!mini&&t.zoom>1.79){
   for(const a of p.buildings){
     c.fillStyle=a.color+'c5';c.beginPath()
     for(let i=0;i<a.poly.length;i+=2)c.lineTo(a.poly[i],a.poly[i+1])
     c.fill()
   }
 }
 c.restore()
 const dot=(x,y,r,clr)=>{c.fillStyle=clr;c.beginPath();c.arc(x,y,r*px,0,TAU);c.fill()}
 if(target){
   c.lineCap=c.lineJoin='round';c.beginPath()
   for(const v of p.route(at,target)){
     const q=pos(v);c.lineTo(q.x,q.y)
   }
   c.lineWidth=6.77*px;c.strokeStyle='#182731be';c.stroke()
   c.lineWidth=3.46*px;c.strokeStyle='#ffcc3c';c.stroke()
 }
 const labels=[]
 if(!mini||t.zoom>1.68)for(const a of p.spots)if(!a.primary&&a.poly){
   const q=pos(a);dot(q.x,q.y,1.76,a.color)
 }
 for(const a of [...p.mainList.filter(a=>a!==target),...(target?[target]:[])]){
   const on=a===target
   let {x,y}=pos(a)
   const len=Math.hypot(x-d,y-d)
   if(mini&&len>d-10*px){
     if(!on)continue
     x=d+(x-d)*(d-11*px)/len;y=d+(y-d)*(d-11*px)/len
   }
   if(x<0||y<0||x>size||y>size)continue
   const radius=mini?7.52:9.52
   dot(x,y,radius+2,on?'#ffc729':'#132536')
   dot(x,y,radius,on?'#ffcf43':a.color)
   c.textAlign='center';c.textBaseline='middle';c.font='900 '+11*px+'px Microsoft YaHei';c.fillStyle='#0f2836'
   c.fillText(({bell:'塔',landmark:'★',dept:'院',sports:'跑',library:'图',dorm:'寝',hall:'课',food:'饭',lab:'研',cafe:'咖',shop:'购'})[a.kind]||'•',x,y+.32*px)
   if(!mini){
     const name=on?shortName(a.name,12):a.kind==='landmark'?a.name:a.kind==='bell'?'薯塔':useTypes[a.kind][0]
     c.font='bold '+(on?15:13)*px+'px Microsoft YaHei'
     const w=c.measureText(name).width,h=19*px
     x=clamp(x,w/2+6*px,size-w/2-6*px)
     for(const dy of on?[24,-24,42,-42]:[24,-24,47]){
       const by=y+dy*px
       if(by<h*.5||by>size-h*.5||!on&&labels.some(c=>Math.abs(c.x-x)<(w+c.w)/2+8*px&&Math.abs(c.y-by)<h))continue
       c.lineWidth=5*px;c.strokeStyle='#112634';c.strokeText(name,x,by);c.fillStyle=on?'#ffe187':'#f9ffff';c.fillText(name,x,by)
       labels.push({x,y:by,w});break
     }
   }
 }
 const q=pos(at)
 c.save();c.translate(q.x,q.y);c.scale(px,px)
 if(!mini)c.rotate(-t.heading)
 dot(0,0,0,'#fff')
 c.lineWidth=2.411;c.strokeStyle='#112734';c.fillStyle='#fff'
 c.beginPath();c.moveTo(0,-11);c.lineTo(-7.55,7);c.lineTo(0,4);c.lineTo(7.55,7);c.closePath();c.stroke();c.fill();c.restore()
}
export function miniSchool(canvas,p,player,yaw,target){
 draw(canvas,p,player,target,{x:player.x,z:player.z,zoom:1},true,yaw)
}
export function schoolMap(open,p,at,yaw,current){
 let active=current||p.entry,t={x:0,z:0,heading:yaw,zoom:1},drag=null
 open('campusMap',p.school.school,p.campus+'　·　'+p.academic.faculty,'map',`
  <div class="atlasBody">
    <div class="atlasPaper schoolDetail">
     <div id="paperArea"></div>
     <div class="planBtns"><button class="airBtn" data-do="aerial">3D 鸟瞰</button><button id="zoomMore">＋</button><button id="zoomLess">−</button><button id="recenter">${icon('aim',16)}</button><button id="fit">全校</button></div>
     <div class="compass">↑ N</div>
     ${credits}
    </div>
    <div class="atlasTools">
      <button class="districtName requestPin" data-do="errand">${icon('users',17)} ${p.school.errand.host}的委托　·　${p.school.errand.title}　↗</button>
      <div class="atlasFilter"><input id="roomSearch" type="search" autocomplete="off" placeholder="搜索楼名、教学楼、宿舍、食堂…" aria-label="搜索校内建筑"></div>
      <div id="schools" class="facilityList"></div>
      <div id="chosenCampus"></div>
    </div>
  </div>`,'cityPanel')
 get('paperArea').replaceChildren(interactivePlan)
 const list=get('schools'),paper=interactivePlan,search=get('roomSearch'),L=2*Math.max(p.range.x,p.range.z)+5
 const refresh=()=>draw(paper,p,at,active,t)
 const position=(x,z)=>{t.x=clamp(x,-p.range.x,p.range.x);t.z=clamp(z,-p.range.z,p.range.z);refresh()}
 function select(a,move=false){
   active=a
   get('chosenCampus').innerHTML=`<div class="placeTitle"><b>${shortName(a.name,14)}</b><small>${useTypes[a.kind][0]}　·　${Math.round(dist(at,a))} m</small></div>
   <div class="atlasActions"><button data-do="choose:${a.i}">${icon('pin',18)} 导航</button><button data-do="walk:${a.i}">到达门口</button></div>
   <div class="returnLine"><button data-do="atlas">换楼区</button><button data-do="leaveSchool">返回楼群</button></div>`
   for(const n of list.children)n.classList.toggle('chosen',Number(n.dataset.facility)===a.i)
   if(t.zoom>1||move)position(a.x,a.z)
   else refresh()
 }
 function render(){
   const phrase=search.value.trim().toLowerCase()
   const match=p.spots.filter(a=>matchTerm([a.name,useTypes[a.kind][0],a.kind==='dept'?p.academic.major:''],phrase))
   const choices=phrase?match:[...p.mainList,...match.filter(a=>!p.mainList.includes(a))]
   list.innerHTML=choices.map(a=>`<button data-facility="${a.i}" style="--district:${a.color}"><span style="color:${a.color}">${icon(a.icon,17)}</span><div>${shortName(a.name,13)}<small>${useTypes[a.kind][0]} · ${Math.round(dist(at,a))} m</small></div>${icon('right',15)}</button>`).join('')||'<p>暂时没有匹配的楼名</p>'
   if(choices.length){
     if(!choices.includes(active))active=choices[0]
     select(active)
     list.scrollTop=0
     if(!phrase&&!p.mainList.includes(active))list.scrollTop=list.querySelector('.chosen').offsetTop
   }else get('chosenCampus').innerHTML='<button class="homeBus" data-do="leaveSchool">返回楼群</button>'
 }
 search.oninput=render
 list.onclick=e=>{const n=e.target.closest('[data-facility]');if(n)select(p.spots[Number(n.dataset.facility)])}
 function zoom(f){
   t.zoom=clamp(t.zoom*f,1,15);if(t.zoom===1)position(0,0);else if(t.zoom<1.81&&f>1)position(active.x,active.z);else refresh()
 }
 get('zoomMore').onclick=()=>zoom(1.65)
 get('zoomLess').onclick=()=>zoom(1/1.65)
 get('fit').onclick=()=>{t.zoom=1;position(0,0)}
 get('recenter').onclick=()=>{t.zoom=Math.max(3,t.zoom);position(at.x,at.z)}
 paper.onwheel=e=>{e.preventDefault();zoom(e.deltaY<0?1.27:1/1.27)}
 paper.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY,cx:t.x,cz:t.z};paper.setPointerCapture(e.pointerId)}
 paper.onpointermove=e=>{
   if(!drag)return
   const s=L/t.zoom/paper.getBoundingClientRect().width
   if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>5)drag.pan=true
   if(drag.pan)position(drag.cx+(drag.x-e.clientX)*s,drag.cz+(drag.y-e.clientY)*s)
 }
 paper.onpointerup=e=>{
   const prev=drag;drag=null
   if(!prev||prev.pan)return
   const rect=paper.getBoundingClientRect(),s=L/t.zoom/rect.width
   const cur={x:t.x+(e.clientX-rect.left-rect.width/2)*s,z:t.z+(e.clientY-rect.top-rect.height/2)*s}
   const a=p.closest(cur,17*s)||p.spots.filter(a=>a.poly&&cur.x>a.l&&cur.x<a.r&&cur.z>a.t&&cur.z<a.b)[0]
   if(a){search.value='';active=a;render()}
 }
 paper.onpointercancel=()=>{drag=null}
 render()
}
