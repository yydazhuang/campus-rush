import {people,onCampus,byUid,student,addPost,publicPerson,adjust,isFriend,socialTypes} from './social-model.js'
import {agenda,here,when,venue,positionAt} from './social-time.js'
import {crossStories} from './social-stories.js'
import {socialPost} from './social-art.js'
import {sites} from './atlas.js'
import {recentEvents} from './social-dynamics.js'

const scraps={
 class:['刚才那道题我一直没敢举手。转头一看，同桌也卡在同一步。','老师说这段不用抄，全班举起了手机。','好不容易抢到前排，忘记带笔了。','投影仪热身的时间，刚够补完昨晚的最后一题。'],
 meal:['这次没点老三样。你们这个窗口还有什么隐藏吃法？','食堂碰上室友，今天又成功交换了半碗菜。','我负责占座，搭子负责叫醒正在占座的我。','拍照前还是满的，转眼只剩一口了。'],
 free:['今天路过了一扇以前从没注意过的窗。','有空的同学来碰头呀，刚好留了个位置。','在路上捡到一枚校徽，已经交到服务台啦。','新生问路，差一点把自己也绕晕。'],
 rest:['定了三个闹钟，第一声还没响就醒了。','这周最幸福的事，是有空回寝室晒被子。','室友们终于把桌上的纸箱全拆了。'],
 club:['临时缺人，结果路过的同学比我们还熟练。','今天合练，第一次没有人为谁记考勤这件事吵架。','每次排练结束都说下次一定早点到。','有人愿意负责拍合照吗？又忘了开倒计时。'],
 study:['图书馆靠窗的那个座位，天黑的时候能看见两个月亮。','笔记借你们抄，最后两行我自己也认不出来。','谁说早到一定能占到插座的？'],
 walk:['近路变远路，还好路边的花开了。','提着早餐跑了一路，连豆浆都没洒。'],
 bus:['我开始怀疑这趟校巴是在带我兜风。','最后一排赶作业，字迹像心电图。']
}
function ambient(s,w,day,limit,offset=0){
 const rows=agenda(s,w,day).filter(q=>!q.appointment&&q.start+6<limit&&q.start>360&&q.start<1320&&!q.moving&&q.kind!=='bus')
 const row=rows.at(-1-offset)
 if(!row)return null
 const k=w.uid+day*17+offset*3,venueName=here(row)
 const others=row.pair?[student(row.otherId,row.otherSlot)]:[]
 let text=(scraps[row.kind]||scraps.free)[k%(scraps[row.kind]||scraps.free).length]
 if(row.pair){
   const v=others[0],ch=crossStories[row.episode]
   text=ch?(w.id===row.at?ch.hook:ch.reply):'和'+v.name+'约好一起'+row.title+'。'+text
 }else if(row.kind==='meal'&&sites[w.id])text='今天这份'+sites[w.id].errand.dish+'。'+text
 else if(w.id!==53&&offset===0&&w.slot<4)text=sites[w.id].quip
 else text=row.title+'。'+text
 const peer=others[0]||byUid.get(w.ties[(day+w.slot)%w.ties.length].uid)
 return {key:'a'+w.uid+'_'+day+'_'+Math.floor(row.start),uid:w.uid,day,min:Math.floor(row.start+6),ids:[w.uid,...others.map(v=>v.uid)],location:venueName,
    kind:row.pair?'cross':row.kind,text,photo:row.pair||row.kind!=='rest'&&k%4!==1,
    replies:[{name:peer.name,text:(row.pair?['你先别走！我把合照发到群里。','才发现我俩跑错楼了，难怪没有人。','下周换我请客，不许抢单。']:['前排围观。','下次记得叫我。','看到你啦！我就在你身后。','借我看一眼你的课表？'])[k%(row.pair?3:4)]}]}
}
export function buildFeed(s,id,mode='all'){
 const a=s.social
 const list=[...a.posts],shown=new Set(list.map(x=>x.key))
 const nearby=onCampus[id]
 let total=0
 for(const e of recentEvents(s)){
   if(shown.has(e.key)||!['friend','couple','repair','group'].includes(e.kind))continue
   if(e.at!==id&&!isFriend(s,e.a)&&!isFriend(s,e.b))continue
   const title=e.kind==='couple'?'date':e.kind==='group'?'meal':'meet'
   list.push({key:e.key,uid:e.a,ids:[e.a,e.b],day:e.day,min:e.min,location:e.location,kind:title,photo:true,
      text:e.text,replies:[{name:byUid.get(e.b).name,text:e.kind==='couple'?'明天我也来等你。':e.kind==='repair'?'谢谢你愿意听我说完。':'下次再见！'}]})
   shown.add(e.key)
   if(++total===4)break
 }
 const seeds=[...(s.social.couple!==null?[s.social.couple]:[]),...s.contacts.slice(-17),...nearby.map(w=>w.uid)]
 for(let i=0;i<4;i++){
   const link=nearby[i%nearby.length].ties.find(v=>byUid.get(v.uid).id!==id)
   if(link)seeds.push(link.uid)
 }
 for(const uid of new Set(seeds)){
   const w=byUid.get(uid)
   if(!w)continue
   const q=ambient(s,w,s.day,s.minutes,uid%4===0?1:0)||(s.day>1?ambient(s,w,s.day-1,1440):null)
   if(q&&!shown.has(q.key)){list.push(q);shown.add(q.key)}
 }
 for(const q of Object.values(a.bookmarks||{}))if(!shown.has(q.key)){list.push(q);shown.add(q.key)}
 return list.filter(q=>mode==='mine'?q.ids.includes(-1)||q.uid===-1:mode==='friends'?q.uid===-1||q.ids.some(u=>isFriend(s,u)):true)
  .sort((a,b)=>(b.day-a.day)*1440+b.min-a.min)
}
export function postCard(s,q){
 const me=s.social,author=publicPerson(s,q.uid)
 return socialPost({key:q.key,original:q.original??q.uid===-1,author,people:q.ids.map(v=>publicPerson(s,v)),kind:q.kind,location:q.location,
   time:when(s,q.day,q.min),text:q.text,liked:!!me.likes[q.key],likes:Math.abs((q.uid+q.day*3+q.min)%16)+(me.likes[q.key]?1:0),
   comments:[...(q.replies||[]),...(me.comments[q.key]||[])],photo:q.photo})
}
export function savePost(s,q){
 if(!q.key.startsWith('a'))return
 const b=s.social.bookmarks??={}
 b[q.key]=q
 if(Object.keys(b).length>60){
   const id=Object.keys(b)[0]
   delete b[id];delete s.social.likes[id];delete s.social.comments[id]
 }
}
export function replyPost(s,q,message){
 const a=s.social,comments=a.comments[q.key]??=[]
 savePost(s,q)
 const text=message.trim().slice(0,90)
 if(!text)return false
 const response=q.uid===-1?byUid.get(s.contacts.at(-1)):byUid.get(q.uid)
 if(!comments.length&&q.uid!==-1)adjust(s,q.uid,1)
 comments.push({name:'我',text,original:true})
 if(response&&comments.length<=4)comments.push({name:response.name,text:/一起|约|见|来|等|meet|join|hang out|together/i.test(text)?'好呀，点开我的课表，挑个都有空的时间吧！':/加油|棒|喜欢|好看|厉害|great|nice|love|amazing|cool/i.test(text)?'收到你的鼓励！下次我也来给你打气。':'刚下课才看到。'+(response.uid%2?'我记下啦。':'晚点见面再聊！')})
 if(comments.length>20)comments.splice(0,comments.length-20)
 return true
}
export function recordBranch(s,v,other,r){
 const p=addPost(s,v.uid,[v.uid,other.uid],'club',v.routes[r].line,venue(v.id)+' · '+v.routes[r].item)
 p.replies.push({name:other.name,text:other.react[r]})
 s.social.unread=1
}
