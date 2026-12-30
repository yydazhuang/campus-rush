import {matchTerm} from './language.js'
import {sites} from './atlas.js'
import {academics} from './academics.js'
import {dist,clamp} from './mesh.js'
import {tone} from './save.js'
import {icon} from './icons.js'
import {shortName} from './school-plan.js'
import {jacketNames} from './actors.js'
const $=id=>document.getElementById(id)

export const activities={
 meal:['food','food','食堂','吃完本校特餐'],
 study:['library','study','图书馆','在阅览座自习'],
 nap:['dorm','bed','寝室','小睡一小时'],
 wear:['dorm','wardrobe','寝室','换上指定外套'],
 jog:['sports',null,'田径场','完成一圈校园跑'],
 coffee:['cafe','coffee','咖啡店','喝一杯拿铁'],
 drink:['shop','shop','便利店','领一瓶柠檬汽水']
}
const games={order:'排出顺序',beat:'抓准时机',dial:'调节刻度',pick:'挑选两件',match:'翻牌配对'}
export const stage=(s,p)=>s.errands[p.id]||0
export function errandDoor(s,p){
 if(!p)return null
 const n=stage(s,p)
 return n===1?p.entry:n===2?p.selected[activities[p.school.errand.life][0]]:n===3?p.selected.dept:null
}
export function lifeText(site){
 const e=site.errand
 if(e.life==='meal')return '在食堂吃完「'+e.dish+'」'
 if(e.life==='wear')return '在衣柜换上「'+jacketNames[site.id%6]+'」'
 return activities[e.life][3]
}
export const readyFor=(s,p,life)=>!!p&&stage(s,p)===2&&p.school.errand.life===life
export const hostId=i=>8100+i
const hostLine=(site,words)=>`<div class="hostLine"><b style="--club:${site.color}">${site.errand.host.slice(-1)}</b><div><small>${site.errand.host}　·　${academics[site.id].faculty}</small><p>${words}</p></div></div>`
const trail=(site,n)=>{
 const e=site.errand
 const rows=[[site.id===24?'薯塔钟楼':site.name,games[e.game]],[activities[e.life][2],lifeText(site)],[academics[site.id].faculty,'答对「'+academics[site.id].title+'」选修题']]
 return '<div class="errandSteps">'+rows.map(([name,task],j)=>`<div class="${n>j+1?'got':n===j+1?'now':''}"><b>${n>j+1?'✓':j+1}</b><span>${name}<small>${task}</small></span></div>`).join('')+'</div>'
}
export const rollCall=s=>sites.filter(v=>s.errands[v.id]===4).length
export function schoolmate(p,i,phase){
 const site=p.school,e=site.errand
 const lines=[site.quip,site.lore,e.brief,'今天窗口供应「'+e.dish+'」。别人记课表，我先记菜单。',p.academic.faculty+'在上「'+p.academic.title+'」。带上校园卡，别又拿饭票去签到。']
 if(phase===1)lines[2]=e.host+'已经去'+p.entry.name+'了。去看看「'+e.title+'」还缺什么。'
 if(phase===2)lines[2]='我收到消息了。'+lifeText(site)+'，这一步就靠你啦。'
 if(phase===3)lines[2]='最后一站是'+p.academic.faculty+'，选修课的题跟'+p.entry.name+'有关。'
 if(phase===4)lines[2]='我认得你！拿到「'+e.reward+'」的就是你吧？'
 return lines[i%lines.length]
}
export function makeErrandBoard(s,ui,api,tools){
 const {open,close,button,major,note,fail,stats,menu,inLap}=tools
 const current=()=>api.campus()
 function list(only=false){
   const count=rollCall(s)
   const group=sites.filter(a=>!only||s.errands[a.id]===4).sort((a,b)=>priority(a)-priority(b))
   function priority(a){const n=s.errands[a.id];return n===4?2:n?0:1}
   open('errands','校园委托','楼群手记　·　'+count+' / 53 枚纪念品','users',
     `<div class="errandSwitch"><button class="${only?'':'chosen'}" data-do="requests">全部委托</button><button class="${only?'chosen':''}" data-do="trophies">我的纪念品 · ${count}</button></div><input id="findErrand" type="search" placeholder="搜外号、院系、委托或特餐" aria-label="搜索委托" autocomplete="off"><div id="errandList"></div>`,'questPanel')
   function paint(){
     const term=$('findErrand').value.toLowerCase().trim()
     const matches=group.filter(a=>matchTerm([a.no,a.school,a.short,a.name,a.errand.host,a.errand.title,a.errand.dish,a.errand.reward,academics[a.id].faculty,academics[a.id].major,a.id===24?'薯塔':''],term))
     $('errandList').innerHTML=matches.map(a=>{
       const n=s.errands[a.id]||0
       return `<button data-do="request:${a.id}" class="requestRow"><b style="color:${a.color}">${a.no}</b><span>${only?a.errand.reward:a.errand.title}<small>${a.school}　·　${academics[a.id].faculty}</small></span><i>${n===4?'已留念':n?'第 '+n+' 步':'可接'}</i></button>`
     }).join('')||note(only&&!count?'完成一条校园委托，在这里收下同学送的纪念品。':'没有匹配项，换个词试试。')
   }
   $('findErrand').oninput=paint;paint()
 }
 function atLandmark(p){
   const room=api.room()
   return room?room.ctx?.door.i===p.entry.i:dist(api.player,p.entry)<3.58
 }
 function describe(i=current()?.id){
   const a=sites[i];if(!a){list();return}
   const p=current(),local=p?.id===i,n=s.errands[i]||0,e=a.errand
   const msg=[e.brief,e.clue,'辛苦啦！接下来，'+lifeText(a)+'。'+(e.life==='meal'?'记得端到桌边坐下，光取餐可不算。':e.life==='coffee'||e.life==='drink'?'这次我请客。':''),'把你的发现带回'+academics[i].faculty+'。在座位旁按 E，答对「'+academics[i].title+'」就交差了。',e.end][n]
   const target=local?errandDoor(s,p):null
   const action=!local?major('requestVisit:'+i,'前往'+a.short+'见'+e.host,'pin'):
     !n?major('acceptErrand','接下委托','users'):
     n===4?major('trophies','查看纪念品册','star'):
     n===1&&atLandmark(p)?major('fieldwork','开始'+games[e.game],'play'):
     major('requestTravel',n===1?'去地标现场':e.life==='jog'&&n===2?'前往起跑点':'带我去互动点','pin')
   const reward=n===4?`<div class="errandGift">${icon('star',24)}<span>已收藏　${e.reward}<small>${e.host} 已加入好友</small></span></div>`:''
   open('request',e.title,a.no+'　/　'+a.school+'　·　'+(a.id===24?'钟楼 · 薯塔':a.name),'users',
     hostLine(a,msg)+reward+trail(a,n)+action+button('socPerson:'+hostId(a.id),'联系'+e.host,'课表与邀约','users')+
     (target?button('requestRoute','只标路线',shortName(target.name,13),'map'):'')+
     `<details class="errandLore"><summary>为什么叫「${a.school}」？</summary><p>${a.lore}</p><small>${a.kind}　·　“${a.quip}”</small></details>`+
     (n<4?note('纪念品「'+e.reward+'」　·　¥ 28　·　人气 +5'):'')+
     button('requests','全部校园委托',rollCall(s)+' / 53','flag'),'questPanel')
 }
 function advance(p,from){
   if(!p||stage(s,p)!==from)return false
   s.errands[p.id]=from+1
   s.sideGuide=null
   const door=errandDoor(s,p)
   if(door)s.campusAim=door.i
   else if(from===3){
     const fid=hostId(p.id)
     if(!s.contacts.includes(fid))s.contacts.push(fid)
     stats({cash:28,rep:5})
   }
   api.persist();tone(s,'good')
   return true
 }
 function daily(kind){
   const p=current()
   if(!readyFor(s,p,kind))return false
   if(kind!=='jog'&&api.room()?.ctx?.door.room!==activities[kind][0])return false
   if(advance(p,2)){describe();return true}
   return false
 }
 function submit(){
   const p=current()
   return p&&api.room()?.ctx?.door.room==='dept'&&advance(p,3)
 }
 function route(fast){
   const p=current(),door=errandDoor(s,p)
   if(!door)return
   if(inLap()){fail('请先完成校园跑，或在校内地图结束计时');return}
   if(api.room()?.transit?.stair){fail('请先走完这段楼梯');return}
   close()
   if(api.room())api.leave()
   s.sideGuide=null;s.campusAim=door.i
   const n=stage(s,p)
   if(!fast){api.persist();ui.toast('已标记 '+door.name,'map');return}
   api.goToSpot(door)
   if(n===1){ui.toast('按 E 处理现场委托','users');return}
   if(door.kind==='sports'){ui.toast('按 E 开始校园跑','ball');return}
   api.enterCampusDoor(door)
   const room=api.room(),e=p.school.errand
   if(room?.connected){
     const key=n===3?'course':e.life==='meal'&&s.meal?'table':activities[e.life][1]
     const spot=room.spots.find(z=>z.key===key)
     if(spot)room.leadTo(spot)
     else room.followTarget()
   }
 }
 function field(){
   const p=current()
   if(!p||stage(s,p)!==1||!atLandmark(p)){describe();return}
   const e=p.school.errand
   open('fieldwork',e.title,p.school.short+'　·　'+p.entry.name+'　/　'+games[e.game],'flag',
     hostLine(p.school,e.clue)+'<div id="fieldGame"></div><div id="fieldFeedback" aria-live="polite"></div>'+
     (!api.room()?button('enterLandmark','先进入建筑',p.entry.name,'home'):'')+button('errand','返回委托','J','users'),'questPanel')
   fieldGame(e,()=>{
     if(menu()==='fieldwork'&&current()===p&&atLandmark(p)&&advance(p,1))describe()
   })
 }
 function action(cmd){
   const [op,arg]=cmd.split(':'),p=current()
   if(op==='errand'){
     if(menu()==='request'||menu()==='errands'){close();return true}
     if(!p)list();else describe()
   }else if(op==='requests')list()
   else if(op==='trophies')list(true)
   else if(op==='request')describe(Number(arg))
   else if(op==='requestVisit'){
     if(s.job||inLap()){fail('请先完成或结束计时活动');return true}
     if(!sites[+arg])return true
     tools.travel(+arg)
     if(current()?.id===+arg)describe()
   }else if(!p)return false
   else if(op==='acceptErrand'&&menu()==='request'){
     if(inLap()){fail('请先完成或结束校园跑');return true}
     if(advance(p,0))describe()
   }else if(op==='fieldwork')field()
   else if(op==='enterLandmark'&&menu()==='fieldwork'){
     close();api.enterCampusDoor(p.entry)
   }else if(op==='requestTravel'||op==='requestRoute')route(op==='requestTravel')
   else return false
   return true
 }
 return {action,daily,submit,describe,field}
}

function fieldGame(e,success){
 const zone=$('fieldGame'),output=$('fieldFeedback')
 const {game,items}=e
 const shuffled=a=>{
   let arr=a.map((_,i)=>i)
   for(let j=arr.length-1;j>0;j--){const k=Math.floor(Math.random()*(j+1));[arr[j],arr[k]]=[arr[k],arr[j]]}
   if(arr.every((v,i)=>i===v))arr.push(arr.shift())
   return arr
 }
 const ctl=(code,name,cls='')=>`<button class="${cls}" data-field="${code}">${name}</button>`
 const msg=t=>{output.textContent=t}
 let progress=0,number=0,slow=false,picks=[],paired=new Set()
 const deck=shuffled(game==='match'?items.concat(items):items)
 function render(){
   if(game==='dial'){
     zone.innerHTML=`<div class="turnWheel">${ctl('minus','−')}<b>${number} <small>${items[1]}</small></b>${ctl('plus','＋')}</div>
       <input id="fieldRange" aria-label="调节刻度" type="range" min="0" max="30" value="${number}">${ctl('send','提交读数','commitField')}`
     $('fieldRange').oninput=ev=>{number=+ev.target.value;zone.querySelector('b').innerHTML=number+' <small>'+items[1]+'</small>'}
   }else if(game==='beat'){
     zone.innerHTML=`<div class="beatGauge"><b></b><i></i></div><div class="beatCount">${progress} / 2　·　金色区内按下</div>${ctl('tap',items[0],'commitField')}${ctl('slow','切换慢速','slowField')}`
   }else if(game==='match'){
     zone.innerHTML=`<div class="flipDeck">${deck.map((id,i)=>{
       const matched=paired.has(i),show=matched||picks.includes(i)
       return ctl(i,show?items[id%items.length]:'？',matched?'paired':show?'chosen':'')
     }).join('')}</div>`
   }else{
     const complete=picks.length===(game==='pick'?2:items.length)
     zone.innerHTML=`<div class="fieldSelection">${picks.map(k=>items[k]).join(game==='order'?' → ':' ＋ ')||(game==='order'?'按顺序依次选择':'选中两项，再确认')}</div><div class="choiceDeck">${deck.map(k=>ctl(k,items[k],picks.includes(k)?'chosen':'')).join('')}</div>
      <div class="fieldBottom">${ctl('reset','重选')}${ctl('send',complete?'确认提交':'还差 '+((game==='pick'?2:items.length)-picks.length)+' 项',complete?'commitField':'')}</div>`
   }
 }
 zone.onclick=ev=>{
   const b=ev.target.closest('[data-field]');if(!b||!zone.isConnected)return
   const code=b.dataset.field,n=Number(code)
   msg('')
   if(game==='dial'){
     if(code==='send'){
       if(number===Number(items[0]))success()
       else msg(number<Number(items[0])?'还有点少，再往上调。':'读数偏大，再试一次。')
       return
     }
     number=clamp(number+(code==='plus'?1:-1),0,30);render()
   }else if(game==='beat'){
     const hand=zone.querySelector('i'),gold=zone.querySelector('b').getBoundingClientRect()
     if(code==='slow'){
       slow=!slow
       for(const anim of hand.getAnimations())anim.playbackRate=slow?.36:1
       b.textContent=slow?'恢复常速':'切换慢速';return
     }
     const rect=hand.getBoundingClientRect(),x=rect.x+rect.width/2
     if(x>=gold.left&&x<=gold.right){
       if(++progress>=2){success();return}
       zone.querySelector('.beatCount').textContent='1 / 2　·　还差一次';msg('漂亮，再来一次！')
     }else msg('这次没对准，已完成的次数保留。')
   }else if(game==='match'){
     if(paired.has(n))return
     if(picks.length===2)picks=[]
     if(picks.includes(n))return
     picks.push(n)
     if(picks.length===2){
       if(deck[picks[0]]%items.length===deck[picks[1]]%items.length){
         picks.forEach(i=>paired.add(i));picks=[]
         if(paired.size===deck.length){success();return}
         msg('配对成功！')
       }else msg('记住这两张。点下一张继续。')
     }
     render()
   }else if(code==='reset'){picks=[];render()}
   else if(code==='send'){
     const full=game==='pick'?2:items.length
     if(picks.length!==full){msg('请把选项补齐。');return}
     if(picks.every((v,i)=>game==='pick'?v<2:v===i)){success();return}
     picks=[];render();msg(game==='pick'?'再想想委托人要的是什么。':'顺序还有问题，再试试。')
   }else{
     if(picks.includes(n))picks=picks.filter(v=>v!==n)
     else if(game!=='pick'||picks.length<2)picks.push(n)
     else msg('已选两项，取消一个就能换。')
     render()
   }
 }
 render()
}
