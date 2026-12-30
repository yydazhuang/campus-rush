import {searchable,label,isEnglish} from './language.js'
import {sites,stops,destinations,regions,lots,span,atLot,oldCampus} from './atlas.js'
import {dist,TAU} from './mesh.js'
import {icon} from './icons.js'
import {searchTerms} from './school-keys.js'
import {chapters} from './branch-model.js'
import {academics} from './academics.js'

export function atlasView(open,ui,s,player,initial,homeMap){
  let active=sites[initial]||destinations[s.destination]||atLot(player.x,player.z)||sites[0],filter=-1,missing=false
  const el=name=>document.getElementById(name)
  const seen=a=>s.visited.includes(a.id)
  open('atlas','楼群总图',`地球oline　·　已到访 ${s.visited.length} / 53`,'map',`
    <div class="atlasBody">
      <div class="atlasPaper">
        <canvas id="atlasCanvas" width="1420" height="1420" aria-label="53 楼地标全图，选择楼名切换目的地"></canvas>
        <div class="atlasFooter"><span>${icon('pin',15)} 选择楼名查看路线</span><button data-do="localmap">主校区详图 ${icon('right',14)}</button></div>
      </div>
      <div class="atlasTools">
        <div class="atlasFilter">
          <input id="schoolSearch" type="search" placeholder="搜楼名、地标、专业或薯塔" autocomplete="off" aria-label="搜索楼群">
          <div><select id="region" aria-label="分区"><option value="-1">全部片区</option>${regions.map(([n,,list],i)=>`<option value="${i}">${n}　${list.length}</option>`).join('')}<option value="7">公园与绿地　7</option></select>
          <button id="unvisited">仅看未到访</button></div>
        </div>
        <div id="schools"></div>
        <div id="chosenCampus"></div>
      </div>
    </div>`,'cityPanel')
  const paper=el('atlasCanvas'),list=el('schools'),search=el('schoolSearch')
  const c=paper.getContext('2d'),S=paper.width,px=S/1024
  const pos=n=>n*px+S/2
  function draw(){
    const side=span*px
    const {overview,cover,route}=ui.map
    c.fillStyle='#112131';c.fillRect(0,0,S,S)
    c.drawImage(overview,pos(-cover),pos(-cover),2*cover*px,2*cover*px)
    c.fillStyle='#06142273';c.fillRect(0,0,S,S)
    c.textAlign='center';c.textBaseline='middle'
    for(const l of lots){
      const x=pos(l.cx),y=pos(l.cz)
      c.fillStyle=l.id<0?'#15766c55':l.color+'33'
      c.fillRect(x-side*.421,y-side*.421,side*.842,side*.842)
      if(l.id<0){
        if(active.park&&active.cx===l.cx&&active.cz===l.cz){
          c.lineWidth=5;c.strokeStyle='#ffce33';c.strokeRect(x-side*.44,y-side*.44,side*.88,side*.88)
        }
        c.fillStyle='#c3e8db';c.font='bold 19px Microsoft YaHei'
        c.fillText(l.name,x,y,side*.96)
      }
    }
    c.lineJoin='round';c.lineCap='round';c.beginPath()
    for(const p of route(player,active))c.lineTo(pos(p.x),pos(p.z))
    c.strokeStyle='#181e26c4';c.lineWidth=14;c.stroke()
    c.strokeStyle='#ffcb32';c.lineWidth=8;c.stroke()
    function tag(x,y,w,h,fill,stroke){
      c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,h/3);c.fillStyle=fill;c.fill()
      if(stroke){c.strokeStyle=stroke;c.lineWidth=3;c.stroke()}
    }
    tag(S/2,S/2,229,79,'#0c1b32ec','#b7cde7')
    c.font='900 29px Microsoft YaHei';c.fillStyle='#fff4c3';c.fillText('地球oline',S/2,S/2-11)
    c.font='bold 17px Microsoft YaHei';c.fillStyle='#cedeef';c.fillText('主 校 区',S/2,S/2+21)
    for(const a of sites){
      const x=pos(a.cx),y=pos(a.cz),sel=a===active
      if(filter>=0&&filter!==a.district||missing&&seen(a))c.globalAlpha=.36
      if(sel){
        c.lineWidth=6;c.strokeStyle='#ffd241'
        c.strokeRect(x-side*.44,y-side*.44,side*.88,side*.88)
      }
      const w=isEnglish?side*.91:Math.max(84,a.short.length*24+20)
      tag(x,y,w,47,sel?'#ffce33':'#101f31ef',sel?'#fff4b1':a.color)
      c.fillStyle=sel?'#132237':'white';c.font='bold 25px Microsoft YaHei'
      const name=isEnglish?label(a.short).replace(/ Hall$/,''):a.short
      if(isEnglish)c.font='bold 22px Segoe UI,Arial'
      c.fillText(name,x,y+.8,Math.min(w-12,side*.8))
      if(seen(a)){
        c.fillStyle='#6aeab4';c.beginPath();c.arc(x+w/2-1,y-22,12,0,TAU);c.fill()
        c.fillStyle='#0e2234';c.font='bold 17px Arial';c.fillText('✓',x+w/2-1,y-22)
      }
      c.globalAlpha=1
    }
    c.fillStyle='#f9fdff';c.font='bold 23px Arial';c.fillText('↑ N',54,56)
    c.fillStyle='#bdccda';c.font='bold 20px Arial'
    for(let i=0;i<8;i++){
      const q=pos((i-3.5)*span)
      c.fillText('ABCDEFGH'[i],q,47);c.fillText(String(i+1),43,q)
    }
    c.beginPath();c.arc(pos(player.x),pos(player.z),13,0,TAU)
    c.fillStyle='#80edff';c.fill();c.lineWidth=5;c.strokeStyle='#fff';c.stroke()
    c.strokeStyle='#abc8cb';c.lineWidth=4;c.beginPath();c.moveTo(60,S-50);c.lineTo(60+px*100,S-50);c.stroke()
    c.fillStyle='#d8e8f3';c.font='19px Arial';c.fillText('100 m',60+px*50,S-25)
  }
  function select(a,scroll=true){
    active=a
    el('chosenCampus').innerHTML=`<div class="placeTitle"><b>${a.school}</b><small>${a.region}　·　${Math.round(dist(a,player))} m</small></div><p>${a.park?'':academics[a.id].faculty+'　·　'}${a.id===24?'图书馆 / 钟楼「薯塔」':a.name}　${seen(a)?'已到访':''}</p>
      ${a.park?'':`<button class="sideTease" data-do="sideVisit:${a.id}">${icon('users',16)} ${chapters[a.id].theme} · 三人支线 ${icon('right',15)}</button><div class="campusEntry"><button class="campusStart" data-do="university:${a.id}">${icon('cap',19)} 进入楼区 · ${academics[a.id].major}</button><button class="requestOpen" data-do="request:${a.id}">${icon('flag',16)} 委托</button></div>`}
      <div class="atlasActions"><button data-do="way-${a.id}">${icon('aim',18)} 导航</button><button data-do="bus-${a.id}">${icon('flag',17)} 坐校巴前往</button></div>
      <button data-do="bus-home" class="homeBus">${icon('home',16)} 返回主校区</button>`
    for(const el of list.children)el.classList.toggle('chosen',el.dataset.site===String(a.id))
    const current=list.querySelector('.chosen')
    if(current&&scroll)list.scrollTop=current.offsetTop-list.clientHeight*.5+current.offsetHeight*.5
    draw()
  }
  function renderList(preserve=false){
    const term=search.value.trim().toLowerCase()
    const matches=destinations.filter(a=>(filter<0||filter===(a.park?7:a.district))&&(!missing||!seen(a)&&!a.park)&&[a.school,a.name,a.short,a.no,a.region,academics[a.id]?.major||'',academics[a.id]?.faculty||'',chapters[a.id]?.theme||'',...(chapters[a.id]?.cast.map(v=>v.name)||[]),a.errand?.title||'',a.errand?.dish||'',...(searchTerms[a.id]||[])].some(k=>searchable(k).includes(term)))
    list.innerHTML=matches.map(a=>`<button data-site="${a.id}" style="--district:${a.color}"><span>${a.no}</span><div>${a.school}<small>${a.name}${a.park?'':' · '+academics[a.id].faculty}</small></div>${seen(a)?icon('check',18):icon('right',16)}</button>`).join('')||'<p>没有匹配的地点</p>'
    list.scrollTop=0
    if(matches.length)select(preserve&&matches.includes(active)?active:matches[0],preserve)
    else {el('chosenCampus').innerHTML='<button class="homeBus" data-do="bus-home">返回主校区</button>';draw()}
  }
  list.onclick=e=>{const item=e.target.closest('[data-site]');if(item)select(destinations[Number(item.dataset.site)],false)}
  search.oninput=()=>renderList()
  el('region').onchange=e=>{filter=Number(e.target.value);renderList()}
  el('unvisited').onclick=e=>{missing=!missing;e.currentTarget.classList.toggle('chosen',missing);renderList()}
  paper.onclick=e=>{
    const rect=paper.getBoundingClientRect()
    const x=(e.clientX-rect.x)*1024/rect.width-512,z=(e.clientY-rect.y)*1024/rect.height-512
    if(oldCampus({x,z})){homeMap();return}
    const a=atLot(x,z)||stops.find(p=>Math.abs(x-p.cx)<56&&Math.abs(z-p.cz)<56)
    if(!a)return
    filter=-1;missing=false;el('region').value='-1';search.value='';el('unvisited').classList.remove('chosen')
    active=a;renderList(true)
  }
  renderList(true)
}
