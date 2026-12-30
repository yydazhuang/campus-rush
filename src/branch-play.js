import {matchTerm} from './language.js'
import {sites} from './atlas.js'
import {academics} from './academics.js'
import {chapters,previous,next,actorDoor,story,affinity,phase,total,pending,ending,epilogueTitles,perks,agree,completeStory,dailyScenes,miniTitles,completed,relationLabel} from './branch-model.js'
import {endings} from './branch-endings.js'
import {branchCard,branchSpeaker,branchPortrait} from './branch-art.js'
import {mountSideGame} from './side-games.js'
import {dist} from './mesh.js'
import {tone} from './save.js'
import {icon} from './icons.js'
import {shortName} from './school-plan.js'

const byId=id=>document.getElementById(id)
const signed=n=>n>0?'+'+n:String(n)
const act=(name,label,cls='')=>`<button class="sideAction ${cls}" data-do="${name}">${label}</button>`
const back=text=>act('sideHome','← '+(text||'本楼同学'),'quiet')
const facts=(id)=>`<details class="storySource"><summary>校园原型 · 创作说明</summary><p>${chapters[id].inspiration}</p>人物和分歧为原创。<a href="${chapters[id].source}" target="_blank" rel="noreferrer noopener">查看公开记录 ↗</a></details>`
const tag=(v)=>`<span class="sidePill">${v}</span>`
const signedBond=(v,who)=>`<span class="bondDelta ${v<0?'loss':''}">${who} ${signed(v)}</span>`
const caption=(id)=>sites[id].school+'　/　'+academics[id].faculty
const member=(id,i,x)=>({...chapters[id].cast[i],affinity:affinity(x,i),phase:phase(x,i)})
const speaker=(v,line)=>branchSpeaker({...v,text:line})
const afterword=(id,x)=>{
 const result=ending(x)
 if(result<0)return ''
 return `<article class="sideEnd"><small>本楼结局　/　${epilogueTitles[result]}</small><p>${endings[id][result]}</p><b>已解锁　${perks[result]}</b></article>`
}
export function createBranches(s,ui,api,tools){
 const {open,close,menu,travel,inLap,stats,fail}=tools
 const local=()=>api.campus()
 const get=p=>story(s,p.id)
 let dispose,filter=''
 function cleanup(){
   dispose?.();dispose=null
 }
 function show(view,title,category,html){
   open(view,title,category,'users',html,'branchPanel')
 }
 function book(){
   const done=Object.values(s.friendStories).filter(x=>ending(x)>=0).length
   show('sideBook','楼间故事',completed(s)+' / 159 条支线　·　'+done+' / 53 个结局',
     `<input id="findSide" type="search" placeholder="搜楼名、同学、院系、故事或地标" aria-label="查找故事" autocomplete="off">
      <div id="sideFilter"><button data-type="" class="on">全部</button><button data-type="active">进行中</button><button data-type="friends">好友</button><button data-type="finished">有结局</button></div>
      <div id="sideList"></div>`)
   const input=byId('findSide'),box=byId('sideList')
   input.value=filter
   let type=''
   function draw(){
     filter=input.value.trim()
     const group=sites.filter(a=>{
       const ch=chapters[a.id],m=academics[a.id],x=s.friendStories[a.id]
       if(type==='friends'&&!ch.cast.some(v=>s.contacts.includes(v.uid)))return false
       if(type==='active'&&(!x||ending(x)>=0||!x.choices.some(Boolean)))return false
       if(type==='finished'&&ending(x)<0)return false
       return matchTerm([a.school,a.short,a.name,a.no,m.major,m.faculty,ch.theme,ch.inspiration,...ch.cast.flatMap(v=>[v.name,v.role,v.issue,...v.routes.flatMap(r=>[r.title,r.item,miniTitles[r.kind]])])],filter)
     })
     box.innerHTML=group.map(a=>{
       const id=a.id,ch=chapters[id],x=s.friendStories[id],r=ending(x)
       const byline=ch.cast.map(v=>v.name).join(' · ')
       return `<button data-do="sideVisit:${id}" class="sideTower"><b style="color:${a.color}">${a.no}</b><span>${ch.theme}<small>${a.school}　/　${academics[id].faculty}</small><small>${byline}</small></span><em>${r>=0?epilogueTitles[r]:x?total(x)+' / 3':'初访'}</em>${icon('right',16)}</button>`
     }).join('')||'<p class="note">这里还没有故事，换个条件试试。</p>'
     box.scrollTop=0
   }
   input.oninput=draw
   byId('sideFilter').onclick=e=>{
     if(e.target.dataset.type==null)return
     type=e.target.dataset.type
     for(const b of byId('sideFilter').children)b.classList.toggle('on',b.dataset.type===type)
     draw()
   }
   draw()
 }
 function home(){
   const p=local()
   if(!p)return book()
   const id=p.id,x=get(p),ch=chapters[id]
   const cards=ch.cast.map(({slot})=>branchCard({...member(id,slot,x),place:shortName(actorDoor(p,slot).name,16)})).join('')
   const n=total(x)
   const progress=`<div class="stageStrip"><span>${n} / 3　人物故事</span><span>${x.order.length?x.order.map(j=>ch.cast[j].name).join(' → '):'可任选一位同学开始'}</span></div>`
   const summary=`<div class="castList">${cards}</div>`
   show('sideHome',ch.theme,caption(id),progress+afterword(id,x)+summary+
     (n<3?'<p class="sideTip">每位同学都有自己的打算。你帮谁、怎么帮，会改变另两人的回应与可选路线。</p>':'')+
     `<div class="branchLinks">${act('sideBook','全部 53 栋楼')}${act('errand',p.school.errand.host+'的委托')}</div>`+facts(id))
 }
 function previousLine(v,x){
   const r=x.choices[previous(v.slot)]
   if(r<=0)return ''
   const line=v.react[r-1]
   return `<div class="sideMemory"><small>${chapters[v.id].cast[previous(v.slot)].name}那件事之后</small><p>“${line}”</p></div>`
 }
 function canTravel(){
   if(s.job||inLap()){fail('先完成计时活动，或在任务面板中结束计时');return false}
   if(api.room()?.transit?.stair){fail('请先走到楼梯平台');return false}
   return true
 }
 const withUs=v=>s.social.follow===v?.uid||s.social.party?.includes(v?.uid)
 const at=(p,i)=>!api.room()&&(withUs(p.cast[i])||p.cast[i]?.active&&dist(api.player,p.cast[i])<2.82)
 function visit(id,i){
   if(!sites[id]||!canTravel())return
   if(local()?.id!==id)travel(id)
   if(local()?.id!==id)return
   if(chapters[id].cast[i])who(i);else home()
 }
 function mapTo(p,i,go){
   if(api.room())api.leave()
   if(withUs(p.cast[i])){s.sideGuide=null;return}
   const b=p.callPeer(i)
   s.social.focus=p.cast[i].uid
   s.campusAim=b.i;s.sideGuide={id:p.id,i}
   if(go)api.goToSpot({...b,yaw:b.yaw+.83})
   api.persist()
 }
 function guideTarget(p){
   if(!p||p.id!==s.sideGuide?.id)return null
   const pos=p.cast[s.sideGuide.i]?.spot
   return pos?.i===s.campusAim?pos:null
 }
 function hint(v,choice,unhappy){
   const option=v.routes[choice],other=chapters[v.id].cast[next(v.slot)]
   const caption=unhappy?'先化解心结':miniTitles[option.kind]
   return `<button data-do="${unhappy?'sideFix:'+v.slot:'sideChoose:'+v.slot+':'+choice}" class="sideOption"><span class="optText"><strong>${option.title}</strong><small>${caption}　·　${option.item}</small></span><span class="optBonds">${signedBond(choice===0?3:1,v.name)}${signedBond(choice===0?-1:2,other.name)}</span></button>`
 }
 function who(i){
   const p=local()
   if(!p||!chapters[p.id].cast[i])return home()
   const id=p.id,x=get(p),v=member(id,i,x),other=chapters[id].cast[previous(i)]
   const choice=pending(x,i)
   if(choice!==null)return resume(i)
   const done=x.choices[i]>0
   const where=actorDoor(p,i)
   const quote=done?v.routes[x.choices[i]-1].line:v.issue
   const low=v.affinity<0
   const title=done?'后来怎么样了':chapters[id].theme
   let actions=''
   if(done){
     const path=v.routes[x.choices[i]-1]
     actions=tag('你的决定 · '+path.title)+tag(relationLabel(v.affinity))+
       (x.team&(1<<i)?tag('与'+other.name+'合作'):'')+afterword(id,x)
     if(ending(x)<0)actions+=act('sideWho:'+next(i),'看看'+chapters[id].cast[next(i)].name+'怎么说','hot')
   }else{
     actions=`<div class="sideOptions">${hint(v,0,false)}${hint(v,1,low)}</div>`
     if(low)actions+=`<p class="sideTip">${v.name}心里还堵着。想走第二条路线，先去找${other.name}把话说开。</p>`
     else if(v.affinity>=2)actions+=act('sideAssist:'+i,'合作路线 · 请'+other.name+'一起帮忙','friend')
     else if(x.peace&(1<<i))actions+=tag('已化解心结')
   }
   const nav=at(p,i)?'':`<div class="branchLinks">${act('sideMeet:'+i,'当面聊聊')}${act('sideMap:'+i,'步行导航')}</div>`
   show('sideWho',title,p.school.school+'　·　'+shortName(where.name.replace(p.school.short+' · ',''),14),
      previousLine(v,x)+speaker(v,quote)+act('socPerson:'+v.uid,'联系'+v.name+' · 课表与邀约','friend')+actions+nav+back())
 }
 function meeting(p,slot,reason,owner){
   if(!canTravel())return
   close()
   const x=get(p)
   x.meeting={slot,reason,owner}
   mapTo(p,slot,true)
   encounter(slot)
 }
 function encounter(i){
   const p=local(),x=get(p),id=p.id,ch=chapters[id],m=x.meeting
   const prev=previous(i)
   if(!at(p,i))return who(i)
   if(m?.slot===i&&m.reason==='peace'&&i===previous(m.owner)&&affinity(x,m.owner)<0){
     const a=member(id,i,x),b=ch.cast[m.owner]
     show('sidePeace','把话说开',caption(id),
       speaker(a,'那次你帮我做了「'+a.routes[x.choices[i]-1].title+'」，却让'+b.name+'有点为难。要不我们把落下的活一起补上？')+
       act('sideTogether:'+m.owner,'一起补做　·　花 15 分钟','hot')+back())
     return
   }
   const j=x.track,r=pending(x),trip=r!==null&&((x.assist&(1<<j))?previous(j)===i:prev===j&&ch.cast[j].routes[r].kind==='talk')
   if(trip){
     const a=member(id,i,x),v=ch.cast[j],path=v.routes[r],team=!!(x.assist&(1<<j))
     show('sideHandoff',team?'一起做这件事':'捎来的口信',caption(id),
       speaker(a,team?'上回你们帮了我，这次换我来。'+v.name+'要的「'+path.item+'」，咱们一人做一半。':'原来'+v.name+'让你送的是「'+path.item+'」。别急，我来接手。')+
       act('sideHand:'+j,team?'和'+a.name+'一起完成　·　20 分钟':'当面交接　·　'+path.item,'hot')+back())
     return
   }
   who(i)
 }
 function decide(i,choice,assist){
   if(!canTravel())return
   const p=local(),x=get(p)
   if(!agree(x,i,choice,assist))return who(i)
   x.meeting=null;s.sideGuide=null
   api.persist()
   const path=chapters[p.id].cast[i].routes[choice]
   if(path.game&&!assist){
     if(!at(p,i))mapTo(p,i,true)
     puzzle(i)
   }else resume(i)
 }
 function resume(i){
   const p=local(),x=get(p),id=p.id,ch=chapters[id],r=pending(x,i)
   if(r===null)return who(i)
   const actor=member(id,i,x),pick=actor.routes[r]
   const teamwork=!!(x.assist&(1<<i)),delivery=teamwork||pick.kind==='talk'
   const companion=ch.cast[teamwork?previous(i):next(i)]
   const daily=dailyScenes[pick.kind]
   const text=delivery?(teamwork?'请'+companion.name+'一起分担这件事。':'去找'+companion.name+'，当面交接「'+pick.item+'」。'):
    daily?(pick.kind==='meal'?'请去食堂吃完「'+p.school.errand.dish+'」，取餐后按 R 找座位。':daily[2]+'，回来再告诉我结果。'):'在'+actorDoor(p,i).name+'见。我们得把「'+pick.item+'」做完。'
   show('sideNext',pick.title,caption(id),speaker(actor,text)+
     act('sideStart:'+i,delivery?'去见'+companion.name:daily?'去'+p.selected[daily[0]].name:'继续 · '+miniTitles[pick.kind],'hot')+
     act('sideGuide:'+i,'只标记路线')+act('sideReset:'+i,'还没交付，重新选择','quiet')+back())
 }
 function run(i,go){
   if(!canTravel())return
   const p=local(),x=get(p),r=pending(x,i)
   if(r===null)return who(i)
   x.track=i
   const path=chapters[p.id].cast[i].routes[r],team=!!(x.assist&(1<<i))
   const daily=dailyScenes[path.kind]
   close()
   if(api.room())api.leave()
   if(team||!daily){
     const slot=team?previous(i):path.kind==='talk'?next(i):i
     mapTo(p,slot,go)
     if(!go)return ui.toast('到 '+p.cast[slot].name+' 身边按 E','users')
     if(team||path.kind==='talk')encounter(slot)
     else puzzle(i)
     return
   }
   const [kind,key]=daily,door=p.selected[kind]
   s.sideGuide=null;s.campusAim=door.i;api.persist()
   if(!go)return ui.toast('已标记 '+door.name,'pin')
   api.goToSpot(door)
   if(kind==='sports')return ui.toast('按 E 开始校园跑','ball')
   api.enterCampusDoor(door)
   const room=api.room()
   const q=room?.spots.find(a=>a.key===(s.meal&&kind==='food'?'table':key))
   if(q)room.leadTo(q)
 }
 function puzzle(i){
   const p=local(),x=get(p),r=pending(x,i)
   if(r===null||!at(p,i))return
   const v=member(p.id,i,x),op=v.routes[r]
   if(!op.game)return resume(i)
   show('sidePlay',op.title,p.school.school+'　·　'+v.name+(v.affinity>=2?'　·　同伴帮忙':''),
    '<div id="sideGame"></div>'+act('sideWho:'+i,'暂时离开 · 下次重试本关','quiet'))
   dispose=mountSideGame(byId('sideGame'),{kind:op.kind,seed:p.id*6+i*2+r,item:op.item,goodwill:v.affinity},()=>{
     if(p===local()&&menu()==='sidePlay'&&pending(x,i)===r)finish(p,i,r)
   })
   byId('sideGame').querySelector('.sgm-shell')?.focus({preventScroll:true})
 }
 function finish(p,i,r){
   const id=p.id,x=get(p),result=completeStory(s,id,i,r)
   if(!result)return false
   const v=member(id,i,x),other=member(id,next(i),x)
   x.meeting=null;s.sideGuide=null
   const teamed=!!(x.team&(1<<i))
   stats({rep:result.rep,cash:result.cash,mins:teamed?20:8});tools.socialOutcome?.(v,other,r);api.persist();tone(s,'good')
   const summary=result.changes.map(q=>signedBond(q.delta,q.name)).join('')
   show('sideDone',result.final===-1?'有了新的回音':'这一楼的故事',caption(id),
     speaker(v,v.routes[r].line)+`<div class="sideLoot">${summary}${tag('¥ +'+result.cash)}${tag('人气 +'+result.rep)}</div>`+
     `<div class="sideMemory"><small>${other.name} 收到消息</small><p>“${other.react[r]}”</p></div>`+
     afterword(id,x)+
     (result.final===-1?act('sideWho:'+other.slot,'继续听'+other.name+'的故事','hot'):act('sideBook','去看看其他楼','hot'))+back('查看关系与回忆'))
   return true
 }
 function wants(event){
   const p=local()
   if(!p)return false
   const x=get(p),r=pending(x)
   if(r===null||x.assist&(1<<x.track))return false
   const path=chapters[p.id].cast[x.track].routes[r]
   return path.kind===event&&dailyScenes[event]&&(event==='jog'||api.room()?.ctx?.door.room===dailyScenes[event][0])
 }
 function daily(event){
   if(!wants(event))return false
   const p=local(),x=get(p)
   return finish(p,x.track,pending(x))
 }
 function action(cmd){
   if(!cmd.startsWith('side'))return false
   const [op,a,b]=cmd.split(':'),i=Number(a),p=local()
   if(op==='side'){
     if(menu()==='sideHome'||menu()==='sideBook')close()
     else home()
   }else if(op==='sideBook')book()
   else if(op==='sideVisit')visit(i,Number(b))
   else if(!p)book()
   else if(op==='sideHome')home()
   else if(chapters[p.id].cast[i]){
     const x=get(p)
     if(op==='sideWho')who(i)
     if(op==='sideChoose')decide(i,Number(b),false)
     if(op==='sideAssist')decide(i,1,true)
     if(op==='sideFix')meeting(p,previous(i),'peace',i)
     if(op==='sideTogether'&&menu()==='sidePeace'&&at(p,previous(i))&&affinity(x,i)<0){
       x.peace|=1<<i;x.meeting=null;s.sideGuide=null
       stats({mins:15});api.persist();who(i)
     }
     if(op==='sideHand'&&menu()==='sideHandoff'&&pending(x,i)!==null&&at(p,(x.assist&(1<<i))?previous(i):next(i)))finish(p,i,pending(x,i))
     if(op==='sideStart'||op==='sideGuide')run(i,op==='sideStart')
     if(op==='sideReset'&&pending(x,i)!==null){
       x.choices[i]=0;x.assist&=~(1<<i);if(x.track===i)x.track=null
       s.sideGuide=null;api.persist();who(i)
     }
     if(op==='sideMeet')meeting(p,i,'chat',i)
     if(op==='sideMap'&&canTravel()){close();mapTo(p,i,false);ui.toast('靠近 '+p.cast[i].name+' 后按 E','users')}
   }
   return true
 }
 return {action,cleanup,encounter,guideTarget,daily,wants}
}
