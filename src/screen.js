import {label,isEnglish} from './language.js'
import {icon} from './icons.js'
import {maps} from './map.js'
import {places,areas,weekday,hhmm} from './data.js'
import {dist,clamp} from './mesh.js'
import {cityArea} from './atlas.js'
import {miniSchool} from './school-map.js'
import {atLot} from './atlas.js'
import {miniLevel} from './directory.js'

export const $=id=>document.getElementById(id)
export const keycap=txt=>`<kbd>${txt}</kbd>`
export const tag=(name,text)=>`<span class="tag">${icon(name,16)}${text}</span>`
function shortcut(id,ico,key,title) {
  return `<button class="action" data-do="${id}" title="${title} (${key})" aria-label="${title}">${icon(ico,26)}${keycap(key)}</button>`
}
export function screen(world){
  $('ui').innerHTML=`
    <div id="hud">
      <header class="leftTop">
        <div class="brand" aria-label="校园风云 CAMPUS RUSH">
          <div><span>校园</span><span>风云</span></div>
          <small><i></i>${isEnglish?'EARTHOLINE':'CAMPUS RUSH'}<i></i></small>
        </div>
        <button id="mission" data-do="tasks" title="打开任务列表"></button>
        <div class="placeButtons"><button id="atlasKey" data-do="atlas">${icon('map',16)} 楼群 ${keycap('V')}</button><button id="passport" data-do="passport">${icon('book',16)} 校园护照 <b id="collected">0/11</b> ${keycap('P')}</button><button id="leave" data-do="leave" hidden>出楼 ${keycap('G')}</button></div>
        <div class="detailActions"><button id="campusSwitch" data-do="district"></button><button id="errandKey" data-do="errand" hidden></button><button id="level" data-do="floors" hidden>楼层图 ${keycap('L')}</button></div>
        <div class="detailActions" id="storyActions"><button id="socialKey" data-do="soc">${icon("users",16)} 朋友圈 ${keycap("U")}<b id="socialDot" hidden></b></button><button data-do="side" id="storyKey">${icon('users',16)} 楼间故事 <b id="sideCount"></b> ${keycap('K')}</button></div>
        <div class="detailActions" id="houseKeys" hidden><button data-do="guide" id="followInside">带路 ${keycap('R')}</button><button data-do="eye">切换视角 ${keycap('X')}</button></div>
      </header>
      <div class="rightTop">
        <div class="moneyline">
          <button id="watch" data-do="phone"><span id="weather"></span><span id="day"></span><b id="clock"></b></button>
          <button id="wallet" data-do="phone">${icon('cash',21)}<b id="cash"></b></button>
          <button id="langToggle" data-do="language" aria-label="${isEnglish?'Language settings':'语言设置'}" title="${isEnglish?'Language':'语言'}">${isEnglish?'EN':'中文'}</button>
          <button class="pause" data-do="pause" aria-label="暂停" title="暂停 (Esc)">${icon('pause',21)}</button>
        </div>
        <button id="bars" data-do="phone">
          ${[['bolt','energy','精力'],['food','food','饱腹'],['star','rep','人气']].map(([i,k,t])=>`<span class="meter ${k}" title="${t}">${icon(i,18)}${k==='rep'?'':`<em><i id="${k}Bar"></i></em>`}<strong id="${k}Value"></strong></span>`).join('')}
        </button>
      </div>
      <div id="waypoint"><div class="pinTag"><div id="wayIcon"></div></div><b id="meters"></b><span></span></div>
      <button id="bikeTag" data-do="ride">${keycap('F')} 骑车</button>
      <button id="interact" data-do="use"></button>
        <aside id="companyBar"><button id="crewHud" data-do="socTeam" hidden></button><button id="moment" data-do="socMoment" hidden></button><button id="incomingCard" aria-live="polite" data-do="socIncoming" hidden></button></aside>
        <button id="campusDialogue" hidden></button>
      <div class="bottomLeft">
        <div id="dataMark" hidden>© OpenStreetMap · OpenFreeMap</div>
        <button id="radar" data-do="map" title="校园地图 (M)" aria-label="校园地图">
          <canvas id="mini" width="440" height="440"></canvas><span id="north">N</span>
        </button>
        <button id="location" data-do="map">${icon('pin',16)}<b id="area"></b>${keycap('M')}</button>
      </div>
      <div class="bottomRight">
        <div id="speed"></div>
        <div id="shortcuts">
          ${shortcut('phone','phone','Tab','手机')}
          ${shortcut('bag','bag','B','背包')}
          ${shortcut('help','help','H','操作说明')}
        </div>
        <div id="hints"></div>
      </div>
      <div id="mobile"><div id="stick"><span></span></div><button data-do="use">互动</button><button data-do="ride">骑车</button><button data-do="jump">跳跃</button></div>
    </div>
    <div id="shade" hidden><section id="panel" role="dialog" aria-modal="true"></section></div>
    <div id="shot" hidden></div>
    <div id="vista" hidden></div>
    <div id="sceneAction" hidden></div>
    <div id="notice" role="status"></div>`
  const map=maps(world,$('mini'))
  let oldGoal='',oldTarget,oldRide,oldWeather,oldUse,lastMap=0,noteTime
  function set(id,value) {if(typeof value==="string")value=label(value);const o=$(id);if(o.textContent!==String(value))o.textContent=value}
  function hud({s,player,yaw,goal,target,bike,projection,use,now,room,campus}) {
    const isDay=s.minutes<1100
    if(isDay!==oldWeather){
      $('weather').innerHTML=icon(isDay?'sun':'moon',20)
      oldWeather=isDay
    }
    set('day',weekday(s.day));set('clock',hhmm(s.minutes));set('cash','¥ '+s.cash)
    set('area',room?room.name:campus?campus.campus:cityArea(player.x,player.z)||areas(player.x,player.z))
    const link=campus?'校内地图':atLot(player.x,player.z)&&!room?'进入楼区':'探索 53 楼'
    if($('campusSwitch').dataset.label!==link){
      $('campusSwitch').dataset.label=link
      $('campusSwitch').innerHTML=icon(campus?'map':'cap',17)+link+keycap('N')
    }
    $('dataMark').hidden=!campus||!!room
    $('socialDot').hidden=!s.social?.bookings?.length&&!(s.social?.unread>0)
    set('sideCount',campus?(s.friendStories?.[campus.id]?.choices.filter(x=>x>0).length||0)+'/3':'53 栋')
    $('level').hidden=!room?.ctx
    const ej=$('errandKey'),stage=campus?(s.errands?.[campus.id]||0):0
    ej.hidden=!campus
    if(campus&&ej.dataset.step!==String(stage)){
      ej.dataset.step=stage
      ej.innerHTML=icon(stage===4?'check':'users',16)+(stage===4?'已留念':stage?'委托 '+(stage-1)+'/3':'同学委托')+keycap('J')
    }
    $('houseKeys').hidden=!room?.connected
    if(room?.connected){
      const running=!!room.transit.auto
      if($('followInside').dataset.active!==String(running)){
        $('followInside').dataset.active=String(running)
        $('followInside').innerHTML=(running?'停止':'带路')+keycap('R')
      }
    }
    $('mission').dataset.do=room?.connected?'floors':campus?'district':'tasks'
    $('leave').hidden=!room
    set('collected',s.stamps.length+'/11')
    $('mobile').querySelector('[data-do="ride"]').hidden=!!room
    for(const k of ['energy','food','rep']){
      set(k+'Value',Math.ceil(s[k]))
      if(k!=='rep')$(k+'Bar').style.width=clamp(s[k],0,100)+'%'
    }
    const desc=[...goal].join()
    if(oldGoal!==desc){
      $('mission').innerHTML=`<div>${icon('flag',16)}<span>${goal[0]}</span><b>${goal[1]}</b>${icon('right',15)}</div><p>${goal[2]}</p>`
      oldGoal=desc
    }
    if((room?.connected?'building':s.ride)!==oldRide){
      $('mobile').querySelector('[data-do="ride"]').textContent=s.ride?'下车':'骑车'
      $('mobile').querySelector('[data-do="jump"]').textContent=s.ride?'刹车':'跳跃'
      const hints=s.ride?[['W S','油门 / 倒车'],['A D','转向'],['Space','刹车'],['F','下车']]:[['WASD','移动'],['Shift','奔跑'],['Space','跳跃'],['E','互动']]
      if(room?.connected)hints[2]=['L','楼层图']
      $('hints').innerHTML=hints.map(([k,v])=>`<span>${keycap(k)}${v}</span>`).join('')
      oldRide=room?.connected?'building':s.ride
      $('mobile').querySelector('[data-do="jump"]').hidden=!!room?.connected
    }
    $('speed').hidden=!s.ride
    if(s.ride)set('speed',Math.round(Math.abs(s.speed)*3.6)+' km/h')
    if(now-lastMap>65){
      if(room?.connected)miniLevel($('mini'),room,player,yaw,target)
      else if(room)roomMap($('mini'),room,player,yaw,target)
      else if(campus)miniSchool($('mini'),campus,player,yaw,target)
      else map.mini(player,yaw,target,s.ride?null:bike)
      $('north').style.left=(50+Math.sin(yaw)*48)+'%'
      $('north').style.top=(50-Math.cos(yaw)*48)+'%'
      lastMap=now
    }
    const d=target?dist(player,target):0, wp=$('waypoint')
    wp.hidden=!target||d<3
    if(!wp.hidden){
      if(target!==oldTarget){$('wayIcon').innerHTML=icon(target.icon,27);oldTarget=target}
      const p=projection(target,room?(room.elevation||0)+.786:clamp(2.1-d*.018,1.05,2))
      const x=clamp(p.x,40,innerWidth-40),y=clamp(p.y,124,(target.school||campus&&!room)?innerHeight*.47:innerHeight-126)
      const off=p.behind||p.x<34||p.x>innerWidth-34
      wp.style.left=(off?(p.side>0?innerWidth-42:42):x)+'px'
      wp.style.top=(off?innerHeight*.48:y)+'px'
      wp.className=off?(p.side>0?'east':'west'):''
      set('meters',Math.round(d)+' m')
    }
    const bt=$('bikeTag'),bd=dist(bike,player)
    bt.hidden=true
    if(!room&&!s.ride&&bd<6.5&&!use){
      const p=projection(bike,1.64)
      if(!p.behind&&p.x>45&&p.x<innerWidth-45&&p.y>85&&p.y<innerHeight-94){
        bt.hidden=false
        bt.style.left=p.x+'px';bt.style.top=p.y+'px'
      }
    }
    if(use!==oldUse){
      $('interact').innerHTML=use?keycap('E')+use:''
      oldUse=use
    }
    $('interact').hidden=!use
  }
  function toast(text,i='check'){
    const o=$('notice')
    o.innerHTML=icon(i,21)+`<b>${text}</b>`
    o.classList.add('show')
    clearTimeout(noteTime)
    noteTime=setTimeout(()=>o.classList.remove('show'),2700)
  }
  function panel(title,category,ico,html,cls=''){
    $('notice').classList.remove('show')
    const shade=$('shade'),o=$('panel')
    o.className=cls
    o.innerHTML=`<div class="panelTop"><div class="avatar">${icon(ico,28)}</div><div><small>${category}</small><h2>${title}</h2></div><button class="x" data-do="close" aria-label="关闭">${icon('close')}</button></div><div class="content">${html}</div>`
    shade.hidden=false
    o.scrollTop=0
  }
  function hide(){
    const c=$('sitePlan')
    if(c){
      c.onwheel=c.onpointerdown=c.onpointerup=c.onpointermove=c.onpointercancel=null
      c.remove()
    }
    $('shade').hidden=true;$('panel').innerHTML=''
  }
  return {hud,panel,hide,toast,map}
}

function roomMap(canvas,room,player,yaw,target){
  const ctx=canvas.getContext('2d'),mid=canvas.width/2,s=canvas.width/(Math.max(room.w,room.d)*1.35)
  ctx.save();ctx.fillStyle='#172739';ctx.fillRect(0,0,canvas.width,canvas.height)
  ctx.translate(mid,mid);ctx.rotate(yaw);ctx.scale(s,s)
  ctx.fillStyle='#9aafa9';ctx.fillRect(-room.w/2,-room.d/2,room.w,room.d)
  ctx.fillStyle='#465a66'
  for(const a of room.obstacles)ctx.fillRect(a.l,a.f,a.w,a.d)
  const dot=(p,r,color)=>{
    ctx.beginPath();ctx.fillStyle=color;ctx.arc(p.x,p.z,r,0,Math.PI*2);ctx.fill()
  }
  for(const p of room.spots){
    dot(p,p===target?1:.724,'#21374a')
    dot(p,p===target?.829:.554,p===target?'#ffc934':p.key==='exit'?'#42ffc7':p.key==='stamp'?'#ff805c':'#98d8ff')
  }
  ctx.translate(player.x,player.z);ctx.rotate(-yaw)
  ctx.beginPath();ctx.moveTo(0,-1.67);ctx.lineTo(-.997,1.081);ctx.lineTo(0,.593);ctx.lineTo(.997,1.081);ctx.closePath()
  ctx.strokeStyle='#0c1b2b';ctx.lineWidth=.5;ctx.stroke();ctx.fillStyle='white';ctx.fill();ctx.restore()
}
