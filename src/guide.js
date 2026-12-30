import {createPlan} from './school-plan.js'
import {buildingSpec,drawLevel} from './blueprint.js'
import {arrange} from './fitout.js'
import {collisionPlan} from './indoor-motion.js'
import {branchPortrait} from './branch-art.js'

const $=id=>document.getElementById(id)
const {campuses,titles,placeTypes,totals}=JSON.parse($('data').textContent)
const fmt=value=>value.toLocaleString('en-US')
const icon=id=>'<svg class="ic" aria-hidden="true"><use href="#'+id+'"/></svg>'
const arrow=icon('arrow')
const esc=str=>String(str).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const norm=str=>String(str).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'')
const current=ok=>ok?' aria-current="true"':''
const empty=text=>'<p class="empty">'+text+'</p>'
const colors={landmark:'#ffcc4c',bell:'#ffcc4c',library:'#b19afe',dorm:'#52bcdd',food:'#ef9263',shop:'#ef9263',cafe:'#ef9263',
  dept:'#62ddbb',hall:'#62ddbb',lab:'#62ddbb',museum:'#ffcc4c'}
const shortName=(s,n)=>s.length>n?s.slice(0,n-1).trim()+'…':s
const rootURL='./index.html#'
const chart=$('chart')
let id=-1,site,plan,door,spec,floor,zone,tab,building,physics
let levels=new Map(),view,fit,pointer
const rect=(x,y,w,h,fill,more='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'" '+more+'/>'
const box=(r,fill,more='')=>rect(r.l,r.t,r.r-r.l,r.b-r.t,fill,more)
const dot=(x,y,r,c,more='')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" '+more+'/>'
const line=(d,c,w,more='')=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" fill="none" '+more+'/>'
const shape=(d,c,more='')=>'<path d="'+d+'" fill="'+c+'" '+more+'/>'
const many=(n,fn)=>Array.from({length:n},(_,k)=>fn(k)).join('')
const badge=(x,y,txt,size,color,turn=false)=>'<text font-size="'+size+'" fill="'+color+'" transform="translate('+x+' '+y+')'+(turn?' rotate(-90)':'')+'">'+esc(txt)+'</text>'

// The header is a small drawn illustration, independent of map geometry.
function panorama(){
 const sky='#78d5d0',cream='#ffedbb',shade='#397c8a',navy='#173951'
 const windows=(x,y,n,gap,h=9)=>many(n,k=>rect(x+k*gap,y,gap*.53,h,navy))
 const trees=(x,y,k)=>'<g transform="translate('+x+' '+y+') scale('+k+')">'+
  shape('M0 0 -13 -28 -5 -56 7 -70 18 -45 15 -18Z','#249284')+
  shape('M0 0 7 -70 18 -45 15 -18Z','#106270')+line('M0 0V-42',navy,2)+'</g>'
 const style=id===24?4:[0,1,3,14,15,16,20,25,41,47].includes(id)?0:id%4
 let scene=dot(270,108,81,'#ffcb65')+
  shape('M27 164 146 69 182 94 216 81 270 113 342 78 357 92 434 38 460 54V210H60Z','#316176')+
  many(15,j=>{
    const x=92+23*j,y=85+(j*39+id*29)%72
    return rect(x,y,17+(j%3)*6,121,'#245268')+many(4,k=>rect(x+4,y+7+9*k,8,3,'#407387'))
  })+
  line('M100 62h69M130 55h20M339 45h73M373 39h14','#b0dad8',2.4)+
  line('M194 49q6 -2 11 4q3 -7 11 -7M177 29q5 0 7 4q3 -5 7 -4M235 23q5 -2 8 3q2 -6 8 -6',navy,2.5)+
  rect(85,148,386,70,shade)+rect(83,144,370,5,cream)+many(2,j=>windows(95,155+21*j,23,15,12))
 if(style===0){
   scene+=rect(131,119,277,84,'#dc9264')+many(3,i=>{
     const x=139+i*91,h=i===1?83:62
     return rect(x,186-h,79,h+17,cream)+shape('M'+x+' '+(187-h)+'l39 -22 40 22z','#b95541')+
       shape('M'+(x+13)+' 201v-34a26.5 26.5 0 0 1 53 0v34Z',navy)
   })+rect(204,105,135,7,'#bb5949')+rect(216,97,110,7,cream)
 }else if(style===1){
   scene+=rect(199,116,142,86,'#df7b52')+windows(209,128,8,16,14)+
    rect(238,75,65,122,cream)+rect(245,85,51,76,'#bd5d47')+
    dot(271,108,19,cream)+line('M261 108h10v-13',navy,3)+rect(234,72,74,6,cream)+
    shape('M232 71l39 -45 38 45z',navy)+line('M271 28V14',cream,2)+windows(249,134,4,12,19)
 }else if(style===2){
   scene+=many(3,j=>{
     const x=139+j*70,y=68+j*28
     return shape('M'+x+' '+y+'l80 -24v147h-80Z','#63aeaf')+
       many(4,k=>rect(x+k*18+5,y+9-k*5,10,109,navy))+many(4,k=>rect(x,y+4+k*29,79,3,sky))+
       shape('M'+(x+80)+' '+(y-24)+'l37 26v117h-37Z','#a9593e')+line('M'+x+' '+y+'l80 -24 37 26',cream,5)
   })
 }else if(style===3){
   scene+=many(3,j=>{
     const w=91-j*16,y=151-43*j
     return rect(264-w,y,w*2,48,'#ca6c47')+windows(277-w,y+8,8,2*w/9,28)+
       shape('M'+(264-w-24)+' '+(y-10)+'q34 7 54 -11h'+(w*2-60)+'q26 20 54 11l-19 14h-'+(2*w+10)+'Z',navy)+
       line('M'+(264-w-23)+' '+(y-8)+'l17 10h'+(2*w+12)+'l17 -10',cream,4)
   })
 }else{
   scene+=rect(152,112,118,85,'#f8d796')+rect(157,119,112,78,shade)+
     many(4,k=>windows(163,123+k*16,8,13,10))+rect(277,35,64,167,'#d17045')+rect(278,36,34,166,'#f9a14e')+
     many(14,j=>{
       const y=34+j*11,w=34+j*1.32
       return shape('M'+(308-w)+' '+y+'q'+w+' 13 '+(2*w)+' 0l-4 6q-'+(w-4)+' 12 -'+(2*w-8)+' 0Z',cream)+
         line('M'+(312-w)+' '+(y+6)+'q'+(w-4)+' 12 '+(2*w-8)+' 0','#935437',1.5)
     })+rect(294,26,29,9,'#f9a14e')
 }
 scene+=many(9,j=>trees([86,111,143,158,173,356,379,407,435][j],210,.65+((j*83+id)%10)*.075))+
   shape('M43 219 164 195 272 202 382 185 465 194V235H45Z',navy)+
   shape('M62 233 197 203 289 215 452 196V240H51Z','#0f2e45')
 $('art').innerHTML='<svg viewBox="0 0 440 222"><defs><linearGradient id="fade"><stop offset=".04" stop-color="white" stop-opacity="0"/><stop offset=".44" stop-color="white"/></linearGradient><mask id="sceneMask"><rect width="440" height="222" fill="url(#fade)"/></mask></defs><g mask="url(#sceneMask)">'+scene+'</g></svg>'
}

function updateHash(){
 const hash=site.no+(tab==='map'?'':tab==='people'?'-people':'-'+door.i+'-'+floor.floor+'-'+zone.index)
 if(location.hash!==('#'+hash))history.replaceState(null,'','#'+hash)
 document.title=(tab==='floor'?building.name+' · '+zone.code:site.name)+' · Campus guide'
}
function reveal(parent){
 const marked=parent.querySelector('[aria-current]')
 if(!marked)return
 const y=marked.getBoundingClientRect().top-parent.getBoundingClientRect().top
 if(y<0||y+marked.offsetHeight>parent.clientHeight)parent.scrollTop+=y-parent.clientHeight*.43
}
function campusList(){
 const term=norm($('search').value)
 const matches=campuses.filter(s=>[s.no,s.name,s.region,s.major,s.landmark,s.faculty,s.course,...(s.no==='25'?['Spiral Spud Tower']:[])].some(v=>norm(v).includes(term)))
 $('count').textContent=matches.length+' / '+campuses.length
 $('list').innerHTML=matches.map(s=>'<button data-campus="'+(+s.no-1)+'"'+current(site===s)+'><span class="num">'+s.no+'</span><span>'+esc(s.name)+'<small>'+esc(s.major)+'</small></span></button>').join('')||empty('No matches. Try a different major or hall.')
 reveal($('list'))
}
function switchTab(next){
 tab=next
 document.querySelectorAll('[data-tab]').forEach(b=>{
   if(b.dataset.tab===tab)b.setAttribute('aria-current','true')
   else b.removeAttribute('aria-current')
 })
 $('campusView').hidden=tab==='people'
 $('directory').hidden=tab!=='people'
 $('places').hidden=tab!=='map'
 $('rooms').hidden=tab!=='floor'
}
function openSite(key,doorIndex,n=1,k=0){
 id=key;site=campuses[id];plan=createPlan(id)
 $('title').textContent=site.name
 $('subject').textContent=site.major+' · '+site.landmark
 $('region').textContent=site.region
 $('number').textContent=site.no
 $('visit').href=rootURL+'school-'+site.no
 $('toggle').querySelector('span').textContent='Campuses · '+site.name
 for(const field of ['placeSearch','peopleSearch','roomSearch'])$(field).value=''
 $('building').replaceChildren(...site.buildings.map(b=>new Option(b.name,b.i)))
 const host=site.students[3],no=site.no
 const links=[['story-'+no,'Campus story',site.story,'Three students, different endings'],['request-'+no,'Student request',site.errand,'Meet '+host[1]],['cross-'+no,'Across campus',site.cross,'With '+site.partner]]
 $('links').innerHTML=links.map(([hash,label,title,more])=>'<a href="'+rootURL+hash+'"><div class="linkTitle">'+label+arrow+'</div><b>'+esc(title)+'</b><small>'+esc(more)+'</small></a>').join('')
 $('note').textContent='“'+site.quip+'”'
 $('stats').textContent=campuses.length+' campuses · '+fmt(totals.buildings)+' buildings · '+fmt(totals.floors)+' floors · '+fmt(totals.rooms)+' rooms'
 $('sources').innerHTML=site.links.map((url,i)=>'<a href="'+esc(url)+'" rel="noreferrer" target="_blank">'+['Landmark source','Public spaces','Student housing'][i]+' ↗</a>').join('')
 panorama()
 campusList()
 building=site.buildings.find(d=>d.i===+doorIndex)||site.buildings.find(d=>d.i===site.featured)||site.buildings[0]
 if(doorIndex==='people')showPeople()
 else if(doorIndex!=null)openDoor(building.i,n,k)
 else showMap()
}
function showPeople(){
 switchTab('people')
 const q=norm($('peopleSearch').value)
 const list=site.students.flatMap(([uid,name,club,buildingId,f,z,code,bed,prop],i)=>{
   const home=site.buildings.find(b=>b.i===buildingId)
   if(![name,club,home.name,code,uid].some(t=>norm(t).includes(q)))return []
   const href=rootURL+'student-'+uid
   return ['<div class="student"><a href="'+href+'" aria-label="View '+esc(name)+'">'+branchPortrait(id,i,0,prop)+'</a><div><a href="'+href+'"><b>'+esc(name)+' ↗</b><small>'+esc(club)+'</small></a><button data-home="'+i+'" title="'+esc(home.name)+'">Room '+code+' · Bed '+bed+'</button></div></div>']
 })
 $('people').innerHTML=list.join('')||empty('No students found.')
 $('studentCount').textContent=list.length+' students'
 updateHash()
}

function resetView(){
 if(!fit)return
 view={...fit};redraw()
}
function redraw(){
 chart.setAttribute('viewBox',[view.x,view.y,view.w,view.h].join(' '))
}
function zoom(step,center){
 if(!step)return resetView()
 const scale=Math.max(1,Math.min(tab==='floor'?9:15,fit.w/view.w*(step>0?1.5:1/1.5)))
 if(scale===1)return resetView()
 const w=fit.w/scale,h=fit.h/scale
 const point=center||{x:view.x+view.w*.5,y:view.y+view.h*.5}
 view.x=point.x+(view.x-point.x)*w/view.w
 view.y=point.y+(view.y-point.y)*h/view.h
 view.w=w;view.h=h
 redraw()
}
const svgPoint=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(chart.getScreenCTM().inverse())
function renderChart(bounds,svg,legend,reset=true){
 fit=bounds
 chart.innerHTML=svg
 chart.setAttribute('aria-label',tab==='map'?site.name+' campus map':building.name+' floor '+floor.floor)
 $('legend').innerHTML=legend.map(([c,t])=>'<span><i style="background:'+c+'"></i>'+t+'</span>').join('')
 if(reset||!view)resetView()
}
function shapeOf(points,color,skip=0){
 return '<polygon points="'+points.slice(skip).join(' ')+'" fill="'+color+'"/>'
}
function buildingList(){
 const q=norm($('placeSearch').value)
 const list=site.buildings.filter(b=>norm([b.name,placeTypes[b.type],placeTypes[b.kind],b.kind].join(' ')).includes(q))
 $('buildingCount').textContent=list.length
 const pins=plan.mainList.filter(b=>b.room).map(b=>b.i)
 const mark=b=>pins.includes(b.i)?'<span class="num" style="background:'+colors[b.type]+';color:#0c2432">'+(pins.indexOf(b.i)+1)+'</span>':'<b style="--c:'+colors[b.type]+'"></b>'
 $('placeList').innerHTML=list.map(b=>'<button data-spot="'+b.i+'"'+current(b===building)+'>'+mark(b)+'<span>'+esc(b.name)+'<small>'+placeTypes[b.type]+' · '+b.counts.length+' floors</small></span>'+arrow+'</button>').join('')||empty('No matches in this campus.')
 const shown=new Set(list.map(d=>d.i))
 chart.querySelectorAll('[data-spot]').forEach(el=>el.style.opacity=shown.has(+el.dataset.spot)?1:.12)
 if(!q)reveal($('placeList'))
}
function showMap(){
 switchTab('map')
 $('mapTitle').textContent='Campus map'
 $('mapNote').textContent='Select a building for floor plans'
 const {x,z}=plan.range
 const w=Math.max(x,z)
 const pins=new Set(plan.mainList.filter(d=>d.room).map(d=>d.i))
 const base=plan.raw.gardens.map(poly=>shapeOf(poly,'#184845',1)).join('')+
   plan.water.map(poly=>shapeOf(poly,'#225581')).join('')+
   plan.raw.fields.map(poly=>shapeOf(poly,'#286563',1)).join('')+shapeOf(plan.field.poly,'#386a66')+
   plan.roads.map(r=>'<polyline points="'+r.slice(1).join(' ')+'" stroke="#406177" fill="none" stroke-width="'+[2.2,4.5,7.2][r[0]]+'" stroke-linecap="round" stroke-linejoin="round"/>').join('')
 const footprints=site.buildings.map(b=>{
   const p=plan.spots[b.i]
   return p.poly?'<g data-spot="'+p.i+'"><title>'+esc(b.name)+'</title><polygon fill="'+colors[b.type]+'" fill-opacity="'+(pins.has(p.i)?.94:.51)+'" points="'+p.poly.join(' ')+'" stroke="#142b3d" stroke-width="1.6"/></g>':''
 }).join('')
 const primary=site.buildings.filter(b=>pins.has(b.i))
 const locations=[]
 const spots=primary.map((b,index)=>{
   const p=plan.spots[b.i],size=w*.057
   const ox=p.cx??p.x,oy=p.cz??p.z
   let a=ox,bz=oy
   for(let k=1;k<=40&&locations.some(q=>Math.hypot(a-q.x,bz-q.y)<size*2.12);k++){
     a=ox+Math.cos(k*2.4)*size*Math.sqrt(k)*.93
     bz=oy+Math.sin(k*2.4)*size*Math.sqrt(k)*.93
   }
   locations.push({x:a,y:bz})
   return '<g data-spot="'+p.i+'"><title>'+esc(b.name)+'</title>'+line('M'+ox+' '+oy+'L'+a+' '+bz,colors[b.type],size*.2)+
     dot(a,bz,size,colors[b.type],'stroke="#12263c" stroke-width="'+size*.12+'"')+
     badge(a,bz,index+1,size*1.04,'#102237')+'</g>'
 }).join('')
 const pad=w*.12
 renderChart({x:-x-pad,y:-z-pad,w:x*2+pad*2,h:z*2+pad*2},base+footprints+spots,
   [['#ffcc4c','Landmark'],['#62ddbb','Academic'],['#52bcdd','Housing'],['#b19afe','Library'],['#ef9263','Food & shops']])
 buildingList()
 updateHash()
}

function openDoor(i,n=1,index=0){
 building=site.buildings.find(b=>b.i===i)
 if(!building)return
 switchTab('floor')
 door=plan.spots[i]
 spec=buildingSpec(plan,door)
 $('building').value=i
 $('roomSearch').value=''
 levels.clear()
 openFloor(n,index)
}
function loadLevel(n){
 if(!levels.has(n))levels.set(n,drawLevel(spec,n))
 return levels.get(n)
}
function openFloor(n,k=0){
 if(!Number.isInteger(n)||n<1||n>spec.levelCount)n=1
 floor=loadLevel(n)
 if(!floor.collisions){
   floor.collisions=collisionPlan(floor)
   arrange(floor,floor.collisions)
 }
 physics=floor.collisions
 zone=floor.zones[k]||floor.zones[0]
 $('floors').innerHTML=spec.levels.map(l=>'<button data-floor="'+l.floor+'"'+current(l.floor===n)+'>'+l.floor+'F</button>').join('')
 $('mapTitle').textContent=building.name
 $('mapNote').textContent='Floor '+n+' · '+floor.zones.length+' rooms'
 paintLevel()
 selectRoom()
 roomList()
}
function roomList(){
 const q=norm($('roomSearch').value)
 const hits=q?spec.levels.flatMap(f=>loadLevel(f.floor).zones.filter(z=>[z.code,titles[z.title],z.type].some(t=>norm(t).includes(q))).map(z=>[z,f.floor])):floor.zones.map(z=>[z,floor.floor])
 $('roomList').innerHTML=hits.map(([z,n])=>'<button data-index="'+z.index+'" data-level="'+n+'"'+current(z===zone)+'><span class="num">'+esc(z.code)+'</span>'+esc(titles[z.title])+'</button>').join('')||empty('No such room here. Check the building or try another number.')
 $('destination').parentElement.hidden=!hits.length
 if(!q)reveal($('roomList'))
}
function findRoom(){
 const query=$('roomSearch').value.trim()
 if(query)for(const f of spec.levels){
   const hit=loadLevel(f.floor).zones.find(z=>z.code===query)
   if(hit){openFloor(f.floor,hit.index);return}
 }
 roomList()
}
function selectRoom(){
 $('destination').textContent='Room '+zone.code+' · '+titles[zone.title]
 $('go').innerHTML='Go to room '+esc(zone.code)+arrow
 $('go').href=rootURL+'inside-'+[site.no,building.i,floor.floor,zone.index].join('-')
 updateHash()
}
function paintLevel(reset=true){
 const {box:b}=floor
 const w=b.r-b.l,h=b.b-b.t
 // Long teaching blocks fit better across the display. Rotate the drawing
 // only, and keep room numbers and the route legend upright.
 const sideways=h>w*1.22&&$('viewport').clientWidth>$('viewport').clientHeight
 const label=(a,text,size,color)=>badge((a.l+a.r)*.5,(a.t+a.b)*.5,text,size,color,sideways)
 const edge='rx=".16" stroke="#152a40" stroke-width=".12"'
 const shell=floor.corridors.map(a=>box(a,'#c4dbdb')).join('')
 const rooms=floor.zones.map(z=>{
   const selected=zone===z
   const fill=selected?'#ffcf46':z.type==='sleep'?'#64b4cf':z.type==='wash'||z.type==='common'?'#ac98d5':'#539f9b'
   const width=sideways?z.b-z.t:z.r-z.l
   const size=Math.min(2.15,(width-.4)/(.64*z.code.length),(sideways?z.r-z.l:z.b-z.t)*.42)
   return '<g data-index="'+z.index+'"><title>'+esc(z.code+' · '+titles[z.title])+'</title>'+box(z,fill,edge)+
    line('M'+z.x+' '+(z.z-z.open/2)+'v'+z.open,'#ddf8e9',.34)+label(z,z.code,size,selected?'#15243a':'#081f31')+'</g>'
 }).join('')
 const {cabin,stairs}=spec
 const marks=box(cabin,'#a390fd',edge)+label(cabin,'L',1.59,'#14253a')+
   box(stairs,'#5a7490',edge)+many(6,k=>line('M'+(stairs.l+.5)+' '+(stairs.t+.65+k*.845)+'h3.3','#a8c1cd',.18))
 const route=physics.route({x:0,z:6.631},zone.pad)
 const path=route.length>1?'<polyline points="'+route.map(a=>a.x+','+a.z).join(' ')+'" fill="none" stroke="#075760" stroke-width=".49" stroke-dasharray=".57 .73" stroke-linecap="round" pointer-events="none"/>':''
 const start=dot(0,6.631,.84,'#003d43','stroke="#73ffd1" stroke-width=".42"')
 const image=shell+rooms+marks+path+start
 const pad=Math.max(1.8,Math.min(w,h)*.065)
 renderChart(sideways?{x:-b.b-pad,y:b.l-pad,w:h+pad*2,h:w+pad*2}:{x:b.l-pad,y:b.t-pad,w:w+pad*2,h:h+pad*2},
   sideways?'<g transform="rotate(90)">'+image+'</g>':image,[['#ffcf46','Selected'],['#72e7c0','Lobby'],['#c4dbdb','Corridor'],['#a390fd','Lift'],['#5a7490','Stairs']],reset)
}
function goRoom(k,n=floor.floor){
 if(!loadLevel(n).zones[k])return
 $('roomSearch').value=''
 if(n!==floor.floor){openFloor(n,k);return}
 zone=floor.zones[k]
 paintLevel(false);selectRoom();roomList()
}

function toggle(open){
 $('toggle').parentElement.classList.toggle('open',open)
 $('toggle').setAttribute('aria-expanded',String(open))
 $('toggle').querySelector('b').textContent=open?'−':'＋'
 if(open)reveal($('list'))
}
function seeMap(){
 if(innerWidth<=620&&$('viewport').getBoundingClientRect().top<0){
   document.querySelector('nav').scrollIntoView({block:'start'})
 }
}
$('toggle').onclick=()=>toggle(!$('toggle').parentElement.classList.contains('open'))
$('search').oninput=campusList
$('placeSearch').oninput=buildingList
$('roomSearch').oninput=findRoom
$('peopleSearch').oninput=showPeople
$('building').onchange=()=>{openDoor(+$('building').value);seeMap()}
for(const [key,list] of [['search','list'],['placeSearch','placeList'],['roomSearch','roomList']]){
 $(key).onkeydown=e=>{
   if(e.key!=='Enter')return
   const exact=key==='roomSearch'&&$(key).value.trim()===zone?.code
   if(exact){$('go').click();return}
   $(list).querySelector('button')?.click()
 }
}
document.addEventListener('click',e=>{
 const btn=e.target.closest('button')
 if(!btn)return
 const d=btn.dataset
 if(d.campus!=null){
    $('search').value='';toggle(false);openSite(+d.campus)
    scrollTo({top:0,behavior:'instant'})
 }else if(d.tab==='floor'){openDoor(building.i,door?.i===building.i?floor?.floor:1,door?.i===building.i?zone?.index:0)}
 else if(d.tab==='people')showPeople()
 else if(d.tab==='map'){ $('placeSearch').value='';showMap() }
 else if(d.spot!=null){openDoor(+d.spot);seeMap()}
 else if(d.floor){$('roomSearch').value='';openFloor(+d.floor);seeMap()}
 else if(d.index!=null){goRoom(+d.index,+d.level);seeMap()}
 else if(d.zoom)zoom(+d.zoom)
 else if(d.home!=null){
   const [, , ,doorId,level,index]=site.students[+d.home]
   openDoor(doorId,level,index)
   document.querySelector('nav').scrollIntoView({block:'start'})
 }
})
chart.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0)return
 pointer={id:e.pointerId,x:e.clientX,y:e.clientY,view:{...view},target:e.target.closest('[data-spot],[data-index]')}
 chart.setPointerCapture(e.pointerId)
})
chart.addEventListener('pointermove',e=>{
 if(!pointer||pointer.id!==e.pointerId)return
 const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y
 if(Math.hypot(dx,dy)<5&&!pointer.dragged)return
 pointer.dragged=true
 const scale=chart.getScreenCTM().a
 if(!scale)return
 const clamp=(q,lo,hi)=>Math.max(lo,Math.min(hi,q))
 view.x=clamp(pointer.view.x-dx/scale,fit.x-view.w*.36,fit.x+fit.w-view.w*.64)
 view.y=clamp(pointer.view.y-dy/scale,fit.y-view.h*.36,fit.y+fit.h-view.h*.64)
 redraw()
})
chart.addEventListener('pointerup',e=>{
 if(!pointer||pointer.id!==e.pointerId)return
 const {target,dragged}=pointer
 pointer=null
 if(!dragged&&target){
   if(tab==='map')openDoor(+target.dataset.spot)
   else goRoom(+target.dataset.index)
 }
})
chart.addEventListener('pointercancel',()=>{pointer=null})
chart.addEventListener('wheel',e=>{
 if(!e.ctrlKey&&!e.shiftKey)return
 e.preventDefault();zoom(e.deltaY<0?1:-1,svgPoint(e))
},{passive:false})
function init(){
 const [no,i,f,k]=location.hash.slice(1).replace(/^(?:school|inside|campus)-/,'').split('-')
 const idx=+no-1
 openSite(campuses[idx]?idx:24,i,+f,+k)
}
addEventListener('hashchange',init)
init()
new ResizeObserver(()=>{if(tab==='floor')paintLevel()}).observe($('viewport'))
