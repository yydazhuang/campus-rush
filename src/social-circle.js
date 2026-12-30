// An explorable ego network. Nodes are actual students; every strand and
// event opens the same pair record, including the present state after repair.
import {byUid,onCampus,network,publicPerson,adjust,isFriend,tell,companyIds,addPost} from './social-model.js'
import {evolve,pairOf,pairsFor,recentEvents,partnerOf,mediate} from './social-dynamics.js'
import {socialAvatar} from './social-art.js'
import {when,venue,eveningPlan,positionAt} from './social-time.js'
import {hhmm} from './data.js'
import {tone} from './save.js'

const palette={known:'#85b9dc',friend:'#75e5c3',crush:'#e0b4ff',couple:'#ff98af',conflict:'#ffc767',ex:'#b5bccf'}
const tags={known:'相识',friend:'好友',crush:'心动',couple:'恋人',conflict:'争执',ex:'前任'}
const color=k=>palette[k]||palette.known
const student=uid=>byUid.get(uid)
const name=uid=>student(uid)?.name||'同学'
const pairKey=(a,b)=>'socPair:'+a+':'+b
const accent=(stage,label)=>'<em style="color:'+color(stage)+'">'+(label||tags[stage]||'同学')+'</em>'
export function createCircle(s,ui,api,tools){
 const {panel,render,act,note,head,strip,row,mug,stats,menu}=tools
 const person=u=>publicPerson(s,u)
 const avatar=u=>socialAvatar(person(u))
 const site=()=>api.plan().id
 let scope='here',focus=null,limit=7,selected=null
 const list=uid=>pairsFor(s,uid)||[]
 const involved=(e,uid)=>uid===e.a||uid===e.b
 const local=e=>e.at===site()||student(e.a)?.id===site()||student(e.b)?.id===site()
 function changes(){
   const events=recentEvents(s)
   if(scope==='here')return events.filter(local)
   if(scope==='friends')return events.filter(e=>isFriend(s,e.a)||isFriend(s,e.b))
   if(scope==='conflicts')return events.filter(e=>e.kind==='conflict'&&pairOf(s,e.a,e.b)?.canMediate)
   return events
 }
 function card(e){
   return '<button class="circleEvent" data-do="'+pairKey(e.a,e.b)+'"><div class="circleIcons">'+avatar(e.a)+avatar(e.b)+'</div><span><b>'+name(e.a)+' × '+name(e.b)+'</b><small>'+e.title+' · '+when(s,e.day,e.min)+'</small><p>'+e.text+'</p></span>'+accent(e.stage)+'</button>'
 }
 function connections(uid){
   const people=list(uid).map(v=>({...v,name:name(v.uid)}))
   for(const tie of network(s,student(uid)))if(!people.some(v=>v.uid===tie.uid))people.push({uid:tie.uid,name:tie.name,stage:'known',label:tie.tie})
   return people
 }
 function diagram(uid){
   const nodes=connections(uid).slice(0,6)
   const slots=[[22,19],[78,19],[85,51],[71,83],[29,83],[15,51]]
   const spots=nodes.map((v,i)=>slots[Math.floor(i*6/nodes.length)])
   let lines='',buttons=''
   for(const [i,v] of nodes.entries()){
     const [x,y]=spots[i]
     const path=(x0,y0,stage,sub)=>'<path d="M'+x0+','+y0+' L'+x+','+y+'" stroke="'+color(stage)+'" stroke-width="'+(sub?.4:.81)+'" opacity="'+(sub?.5:.93)+'" '+(stage==='conflict'||stage==='ex'?'stroke-dasharray="2.3 1.55"':'')+'/>'
     lines+=path(50,50,v.stage,false)
     for(let j=0;j<i;j++){
       const edge=pairOf(s,nodes[j].uid,v.uid)
       if(edge)lines+=path(...spots[j],edge.stage,true)
     }
     buttons+='<button class="circlePerson" style="--bond:'+color(v.stage)+';left:'+x+'%;top:'+y+'%" data-do="'+pairKey(uid,v.uid)+'">'+avatar(v.uid)+'<span>'+v.name+'</span><small>'+v.label+'</small></button>'
   }
   return '<div class="circleMap"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+lines+'</svg>'+buttons+
     '<button class="circlePerson centre" data-do="socPerson:'+uid+'">'+avatar(uid)+'<span>'+name(uid)+'</span></button></div>'
 }
 function open(uid=null,more=false){
   evolve(s)
   if(!more)limit=7
   const events=changes()
   if(uid!=null&&student(uid))focus=uid
   if(!student(focus)){
     const group=onCampus[site()]
     const v=group.find(w=>list(w.uid).some(e=>e.canMediate))||group.find(w=>list(w.uid).length>0)||group[0]
     focus=events[0]?.a??v.uid
   }
   const candidates=[...new Set([focus,...companyIds(s),...s.contacts.slice(-5),...onCampus[site()].filter(w=>list(w.uid).length).map(w=>w.uid)])].slice(0,15)
   const nodes=list(focus)
   const pick='<div class="circlePick">'+candidates.map(u=>act('socNet:'+u,name(u),u===focus?'teal':'')).join('')+'</div>'
   const history=events.slice(0,limit).map(card).join('')
   const tabs=[['here','本楼'],['friends','好友'],['all','全校'],['conflicts','待调解']]
   panel('socNet','关系网',pick+diagram(focus)+
     '<div class="circleLegend">'+Object.entries(tags).map(([k,l])=>accent(k,'● '+l)).join('')+'</div>'+
     strip(act('socPerson:'+focus,'看'+name(focus)+'的档案'),act('socCircle:'+focus,'关系详情 · '+nodes.length,'teal'))+
     head('最近发生的事')+'<div class="socModes">'+tabs.map(([k,t])=>act('socScope:'+k,t,scope===k?'on':'')).join('')+'</div>'+
     (history||note('这个范围暂时没有新消息。换个范围，或者过一会儿再来看看。'))+
     (limit<events.length?act('socNetMore','更多近况'):'')+act('socCalendar','打开日程 · 快进时间'),'socNet','netPanel')
 }
 function all(uid){
   if(!student(uid))return open()
   const rows=connections(uid)
   render('socCircle',name(uid)+'的关系',student(uid).school,
     strip(act('socNet:'+uid,'看关系图'),act('socPerson:'+uid,'个人档案'))+
     rows.map(v=>row(pairKey(uid,v.uid),v.name+' · '+v.label,(v.reason||v.tie||'校园相识')+(v.next?'　'+v.next:''),v.score==null?'查看':'亲近 '+v.score)).join(''))
 }
 function detail(a,b,message=''){
   const x=student(a),y=student(b)
   if(!x||!y||a===b)return open()
   selected=[a,b]
   const pair=pairOf(s,a,b),state=pair?.stage||'known',label=pair?.label||x.ties.find(t=>t.uid===b)?.tie||'同学'
   const log=recentEvents(s).filter(e=>involved(e,a)&&involved(e,b)).slice(0,5)
   const walk=pair?.partner&&eveningPlan(s,a)
   const intro='<div class="pairHead" style="--bond:'+color(state)+'"><button data-do="socPerson:'+a+'">'+avatar(a)+'<b>'+x.name+'</b></button><div><strong>'+label+'</strong><span>'+ (pair?.score!=null?'亲近 '+pair.score: x.school)+'</span></div><button data-do="socPerson:'+b+'">'+avatar(b)+'<b>'+y.name+'</b></button></div>'
   render('socPair',x.name+' 和 '+y.name,x.school+'　×　'+y.school,
      intro+(message?note(message):'')+
      (walk&&s.minutes<walk.end?act('socEvening:'+a+':'+b,(s.minutes<walk.start?'快进到 '+hhmm(walk.start)+' · ':'现在去看看 · ')+(walk.duo.tense?'晚间谈心':'两人的晚间约会'),'rose'):'')+
      (pair?.reason?note(pair.reason+(pair.next?'　'+pair.next:'')):'')+
      (pair?.canMediate?act('socMediate:'+a+':'+b,'约两个人把话说开 · 10 分钟','teal'):'')+
      strip(act('socNet:'+a,'看'+x.name+'的关系'),act('socNet:'+b,'看'+y.name+'的关系'))+
      (log.length?head('两人的近况')+log.map(e=>'<div class="pairHistory"><small>'+when(s,e.day,e.min)+'　'+(e.location||venue(e.at))+'</small><b>'+e.title+'</b><p>'+e.text+'</p></div>').join(''):note('还没有新的共同经历。一起聚餐或参加社团，可以让他们有更多接触。'))+
      act('socNet','回关系网'))
 }
 function visit(a,b){
   const walk=eveningPlan(s,a)
   if(!walk||walk.duo.uid!==b||walk.end<=s.minutes)return detail(a,b,'他们今天有别的安排。')
   if(!tools.moveTime(s.day,Math.max(s.minutes,walk.start+.4)))return
   if(positionAt(s,student(a)).duo?.uid!==b)return detail(a,b,'日程有变，他们没有在原地碰面。')
   tools.locate(a)
 }
 let checked=-1,owner=null,conversation=null
 function listen(box,all){
   const r=api.room(),now=Math.floor(s.minutes*2)
   if(!all||s.ride||s.job||r?.transit?.ride||r?.transit?.stair)return false
   if(checked===now&&owner===(r||api.plan())&&box.dataset.chat===conversation?.key)return !!conversation
   checked=now;owner=r||api.plan();conversation=null
   const present=all.filter(v=>v.active&&v.root?.visible&&v.uid!=null&&v.pose!=='sleep'&&v.data?.kind!=='rest'&&!v.data?.greeting&&
     Math.hypot(v.x-api.player.x,v.z-api.player.z)<9&&(!r||v.floor===r.ctx.floor&&(r.layout.locate(v)||null)===(r.current||null)))
   let best=0
   for(let i=0;i<present.length;i++)for(const v of present.slice(i+1)){
     const u=present[i],gap=Math.hypot(v.x-u.x,v.z-u.z)
     if(gap>4.6||v.data?.pair||u.data?.pair)continue
     const date=u.data?.duo?.uid===v.uid&&v.data?.duo?.uid===u.uid
     if(!date&&(u.speed||v.speed||u.data?.moving||v.data?.moving||s.minutes%18>6))continue
     const edge=pairOf(s,u.uid,v.uid)
     if(!edge||!date&&(!edge.day||edge.stage==='known'))continue
     const rank=(date?30:edge.partner?20:12)-gap
     if(rank<=best)continue
     best=rank
     const side=Math.floor(s.minutes/3)%2
     const lines={
       couple:['今天多走这段路，值得吗？','值得。明天还想等你下课。'],
       conflict:['刚才那句话，我想听你重新说一次。','我有点着急了。咱们慢慢讲。'],
       crush:['那张照片我洗了两份，你留一份吧。','好，我把它夹进课本里。'],
       friend:['下次还跟我组队吗？','行啊，换我来挑地方。'],
       ex:['最近还好吗？','好些了。今天就先聊到这里吧。']
     }
     const text=lines[edge.stage]?.[side]
     if(text)conversation={key:[u.uid,v.uid,edge.stage,side].join('-'),speaker:side?v:u,other:side?u:v,text}
   }
   if(!conversation){box.dataset.chat='';return false}
   const {key,speaker,other,text}=conversation
   box.innerHTML='<strong>'+speaker.name+'　对　'+other.name+'</strong><span>'+text+'</span>'
   box.dataset.chat=key;box.dataset.do=pairKey(speaker.uid,other.uid)
   return true
 }
 function repair(a,b){
   if(menu()!=='socPair'||selected?.[0]!==a||selected?.[1]!==b)return
   if(s.minutes>1429)return detail(a,b,'太晚了，让两人先休息，明天再聊。')
   const result=mediate(s,a,b)
   if(!result)return detail(a,b,'他们已经处理好这件事了。')
   adjust(s,a,2);adjust(s,b,2)
   tell(s,a,'谢谢你愿意听我们俩说完。以后我会先问问'+name(b)+'的想法。')
   stats({mins:10,rep:2});tone(s,'good');api.persist()
   detail(a,b,'两人愿意再谈谈了。人气 +2，双方对你的好感也提升了。')
 }
 function profileCard(uid){
   const ties=list(uid),partner=partnerOf(s,uid)
   const line=partner!=null?'正在和'+name(partner)+'交往':ties.find(v=>v.canMediate)?'和'+name(ties.find(v=>v.canMediate).uid)+'有些误会':ties[0]?name(ties[0].uid)+' · '+ties[0].label:'看看同学和社团伙伴'
   return row('socNet:'+uid,'关系网 · '+name(uid),line,'查看')
 }
 function feedItem(){
   const items=recentEvents(s)
   const e=items.find(local)||items[0]
   return e?row(pairKey(e.a,e.b),name(e.a)+' × '+name(e.b),e.title+'　·　'+when(s,e.day,e.min),'近况'):''
 }
 function chatLine(uid){
   const event=recentEvents(s).find(e=>involved(e,uid))
   if(!event)return ''
   const other=event.a===uid?event.b:event.a
   const rel=pairOf(s,uid,other)
   const line=({friend:'最近常和'+name(other)+'碰面，下次喊你一起。',couple:'我和'+name(other)+'在一起了，想把好消息告诉你。',crush:'最近见到'+name(other)+'，总会有点紧张。',ex:'和'+name(other)+'分开了。我想花点时间照顾好自己。',conflict:'和'+name(other)+'闹了点别扭。我也在想，哪句话让对方不开心了。'})[rel?.stage]
   return line?mug(student(uid),line)+act(pairKey(uid,other),'看看他们的近况'):''
 }
 function action(k,a,b){
   switch(k){
     case 'socNet':open(a!=null?+a:null);break
     case 'socCircle':all(+a);break
     case 'socScope':scope=a;focus=null;open();break
     case 'socPair':detail(+a,+b);break
     case 'socEvening':visit(+a,+b);break
     case 'socMediate':repair(+a,+b);break
     case 'socNetMore':open(focus,true);break
     default:return false
   }
   return true
 }
 return {action,profileCard,chatLine,feedItem,listen}
}
