import {sites} from './atlas.js'
import {academics} from './academics.js'
import {chapters,affinity} from './branch-model.js'
import {weeklyPair} from './social-links.js'
import {crossStories} from './social-stories.js'
import {clamp} from './mesh.js'
import {residentsPerCampus,mainResidents} from './population.js'
export const clubs=['摄影社','篮球社','志愿者协会','创客社','戏剧社','天文社']
export const clubAt=(id,slot)=>(id*5+slot*5+Math.floor(slot/6)*3+Math.floor(id/3))%6
export const socialTypes={
 class:{name:'一起上课',at:'hall',length:55,bonus:13,pic:'class'},
 meal:{name:'一起吃饭',at:'food',length:35,bonus:13,pic:'meal'},
 study:{name:'共同自习',at:'library',length:40,bonus:11,pic:'study'},
 club:{name:'社团搭档',at:'sports',length:45,bonus:16,pic:'club'},
 coffee:{name:'咖啡谈心',at:'cafe',length:25,bonus:10,pic:'coffee'},
 walk:{name:'结伴散步',at:'entry',length:25,bonus:10,pic:'walk'},
 date:{name:'双人约会',at:'entry',length:50,bonus:16,pic:'date'}
}
const temperaments=[
 ['喜欢把心事画在纸上','画室最后一盏灯灭时，我才想起来晚饭还没吃。','陪我把想画的东西列出来','今晚我带你去找宵夜','你把涂鸦留给了我。我会收好它的。'],
 ['总在打听新菜单','我又在纠结点什么，后面已经排了十个人。','我们一人点一样，换着尝','闭眼选吧，冒险也挺好','好，下回我先去占座！'],
 ['做事喜欢留余量','社团的事和课程撞了，日历上连空隙都没有。','一起把最重要的两件圈出来','帮你发个延期通知','谢谢你愿意听我一点点把事情理清。'],
 ['慢热，熟了很健谈','新认识一桌人，聊到一半我就不知道怎么接了。','下次就我们俩慢慢聊','给你介绍跟你同好的朋友','跟你讲话好像不需要提前写提纲。'],
 ['擅长给朋友打气','室友比赛没发挥好，今天一直躲着大家。','陪我去给室友留张纸条吧','明天一起练两轮','那就写“下场我们还在”。'],
 ['爱为小事拍照','有个窗格每天傍晚像块会发光的糖。别人都说没什么。','晚点带我去看一眼','把窗格做成壁纸','原来你也会在意这种小事。'],
 ['爱把旧东西修好','旧台灯一直闪，我不想丢掉它。','陪你去找社团的维修摊','先把我的小灯借给你','灯修好以后，第一个给你看。'],
 ['在意被认真对待','今天鼓起勇气举手了，老师却没看见我。','我想听听你当时的想法','明天坐第一排试试','我把那道题的笔记分享给你。']
]
const surnames=Array.from('孟白贺程宋陈陆周凌席黄苏关余徐邵纪姚袁何柳钟施卫康林江叶向张邹方沈彭安卓庞任聂阮云韩杜莫陶严夏秦乔温顾邓金汪唐梅段梁卢吴米冯许朱赵石罗田邢马')
const given='知遥 梓萱 子恒 淡竹 望舒 星羽 芷宁 洛川 牧舟 予桐 小满 书墨 晓岩 若溪 初晴 轻舟 北辰 秋白 向晚 宁远 江月 松言 言希 乔木 弈安 明朗 小野 时安 远山 建宁 映月 青禾 翼飞 怀瑾 念初 书颜 沛然 知夏 西洲 子衿 晨风 一苇 清圆 南柯 沐之 沛文 岚心 小桥 遇安 晨星'.split(' ')
const mainNames='苏禾 林川 沈晴 陆宇 方桐 周星 叶晓晓 杨泽 赵一宁 许言 田甜 罗远 程雨 徐晨 宋佳 韩松 陈夏 李凯 陈思齐 于洋 唐念 吴凡 简乐 林瀚'.split(' ')
const used=new Set([...chapters.flatMap(c=>c.cast.map(v=>v.name)),...sites.map(a=>a.errand.host)])
const ensureName=(name,i)=>{
 while(!name||used.has(name)){
   name=surnames[(i*29)%surnames.length]+given[(i*7+Math.floor(i/surnames.length))%given.length]
   i++
 }
 used.add(name);return name
}
export const people=[],byUid=new Map()
export function uidFor(id,k){
 return id===53?k:k<3?18000+id*3+k:k===3?8100+id:k<16?9000+id*20+k-4:30000+id*128+k
}
export const student=(id,k)=>byUid.get(uidFor(id,k))
export const playerWho={uid:-1,player:true,name:'我',school:'地球oline',role:'在读生',relation:'自己',score:0}
const extraGiven='子 默 安 云 立 苇 知 玥 林 予 以 秋 志 双 逸 远 千 初 锦 沐 春 之 乐 方 乔 承 若 南 青 泽 舒 嘉 夏 清 晨 明 恒 语 柏 景 星 泽 子 映 岚 琴 博 维 西 天'.split(' ')
const extraLast=Array.from('航冉羽渝佳安修可望遥馨野堤宁凡青川童晴舟明希洋琪枫岳韵杰舒唯玲竹岚博恬芝旭悦南源诺昭知歌岑如轩森远晓')
function newName(n){
 for(let attempt=0;attempt<10000;attempt++){
   const k=n*48271+attempt*107
   const name=surnames[k%surnames.length]+extraGiven[Math.floor(k/13)%extraGiven.length]+extraLast[Math.floor(k/43)%extraLast.length]
   if(!used.has(name)){used.add(name);return name}
 }
 throw Error('无法分配姓名')
}
// Complete the original roster first to preserve generated names, identities and saves.
for(const expansion of [false,true])for(const id of [53,...sites.map(a=>a.id)]){
 const site=sites[id]
 for(let slot=expansion?16:0;slot<(site?(expansion?residentsPerCampus:16):expansion?0:mainResidents);slot++){
   const u=id*43+slot*71+id*slot*7
   const serial=expansion?1000+id*residentsPerCampus+slot:id*16+slot
   const v=chapters[id]?.cast[slot],t=temperaments[(serial*53+Math.floor(serial/11))%temperaments.length]
   const uid=uidFor(id,slot),club=clubs[clubAt(id,slot)]
   const name=v?.name||(site&&slot===3?site.errand.host:expansion?newName(serial):ensureName(site?null:mainNames[slot],serial))
   const major=site?academics[id].major:['建筑学','物理学','新闻学','数学','教育学','工程力学'][slot%6]
   const role=v?.role||(site&&slot===3?'迎新志愿者，'+t[0]:club+'成员，'+t[0])
   const record={uid,id,slot,name,role,school:site?.school||'主校区',major,club,
     age:18+u%6,style:t,passion:['class','meal','study','club','coffee','walk'][(serial*5+id)%6],ties:[]}
   byUid.set(uid,record);people.push(record)
 }
}
export const onCampus=Array.from({length:54},(_,id)=>people.filter(v=>v.id===id))
const connect=(a,b,tie)=>{
 if(!a||!b||a.uid===b.uid)return
 for(const [p,q] of [[a,b],[b,a]]){
   if(!p.ties.some(x=>x.uid===q.uid))p.ties.push({uid:q.uid,tie})
 }
}
for(const w of people){
 const {id,slot:k}=w,n=id===53?mainResidents:residentsPerCampus
 const pair=weeklyPair(id,k)
 if(pair)connect(w,student(pair.otherId,pair.otherSlot),pair.episode!=null?'联楼搭档':'跨楼同好')
 connect(w,student(id,k^1),'同组搭档')
 connect(w,student(id,(k+3)%n),'同班同学')
 if(k<3&&id<53)connect(w,student(id,(k+1)%3),'故事伙伴')
}
for(let j=0;j<24;j++)connect(student(53,j),student(j*11%53,4+j%12),'迎新认识')
for(const club of clubs){
 const members=people.filter(w=>w.club===club)
 members.forEach((w,i)=>connect(w,members[(i+1)%members.length],'社团伙伴'))
}
export function freshSocial(){
 return {version:2,friends:{},posts:[],serial:0,likes:{},comments:{},bookings:[],couple:null,links:{},encounters:{},trip:null,meet:null,follow:null,party:[],focus:null,clubs:[],messages:[],notice:null}
}
export function initSocial(s){
 if(!s.social)s.social=freshSocial()
 const a=s.social
 a.encounters??={}
 if(!byUid.has(a.follow)||!a.meet){a.follow=null;a.trip=null}
 if(a.follow!==a.trip?.uid)a.trip=null
 a.party=a.follow==null?[]:guests(a.party,a.follow)
 for(const b of a.bookings)b.party=guests(b.party,b.uid)
 // Version 1.7 used a rotating cast on the exterior bus plazas.
 const updated=[]
 for(let uid of s.contacts){
   if(uid>=200&&uid<730){
     const campus=Math.floor((uid-200)/10),slot=(uid-200)%10
     if(sites[campus])uid=uidFor(campus,4+slot)
   }
   if(byUid.has(uid)&&!updated.includes(uid))updated.push(uid)
 }
 s.contacts=updated
 if(!a.version){
   for(const uid of s.contacts)if(!a.friends[uid])Object.assign(historyOf(s,uid),{points:17,met:true,friend:true})
   a.version=1
 }
 a.version=2
 return a
}
export function guests(ids,lead){
 return [...new Set(Array.isArray(ids)?ids:[])].filter(v=>byUid.has(v)&&v!==lead).slice(0,2)
}
export const alongside=(s,uid)=>uid!=null&&(s.social.follow===uid||s.social.party?.includes(uid))
export const companyIds=s=>s.social.follow==null?[]:[s.social.follow,...(s.social.party||[])]
export function historyOf(s,uid){
 return s.social.friends[uid]??={points:0,met:false,friend:false,done:{},visits:0,chat:0,dates:0,repair:0}
}
export function scoreOf(s,uid){
 const p=byUid.get(uid)
 if(!p)return 0
 const x=s.friendStories?.[p.id]
 const branch=x&&p.slot<3?affinity(x,p.slot)*5:0
 const thanks=p.slot===3&&s.errands?.[p.id]===4?12:0
 const h=s.social?.friends[uid]
 return clamp(8+branch+thanks+(h?.points||0),0,100)
}
export function publicPerson(s,uid,tie){
 if(uid===-1)return playerWho
 const p=byUid.get(uid),h=s.social.friends[uid],score=scoreOf(s,uid)
 const relation=uid===s.social.couple?'恋人':h?.friend||s.contacts.includes(uid)?(score>=78?'挚友':score>=52?'密友':'好友'):h?.met?'相识':'待认识'
 return {...p,score,relation,tie}
}
export function befriend(s,uid){
 const h=historyOf(s,uid)
 h.friend=true;h.met=true
 if(!s.contacts.includes(uid))s.contacts.push(uid)
}
export function adjust(s,uid,inc){
 const h=historyOf(s,uid),prior=scoreOf(s,uid)
 h.met=true
 h.points+=clamp(prior+inc,0,100)-prior
 return scoreOf(s,uid)-prior
}
export const isFriend=(s,uid)=>!!s.social.friends[uid]?.friend||s.contacts.includes(uid)
export function romanceCheck(s,uid){
 const v=historyOf(s,uid)
 if(s.social.couple!==null)return '已有恋人'
 if(!isFriend(s,uid))return '先成为好友'
 if(s.day<=(v.cooldown||0))return '彼此先冷静一天'
 if(Object.keys(v.done).length<2)return '一起体验至少两种活动'
 if(scoreOf(s,uid)<60)return '好感达到 60'
 return ''
}
export function addPost(s,author,participants,kind,text,location,photo=true){
 const a=s.social
 const rec={key:'p'+(++a.serial),uid:author,ids:participants,kind,text,location,photo,day:s.day,min:Math.floor(s.minutes),replies:[]}
 a.posts.unshift(rec)
 if(a.posts.length>80){
   const old=a.posts.pop()
   delete a.likes[old.key];delete a.comments[old.key]
 }
 return rec
}
export const absolute=(day,minutes)=>1440*(day-1)+minutes
export const nowOf=s=>absolute(s.day,s.minutes)
export function tell(s,uid,text){
 s.social.messages.unshift({uid,day:s.day,min:Math.floor(s.minutes),text})
 s.social.messages.length=Math.min(40,s.social.messages.length)
}
export function crossPair(i){
 const e=crossStories[i]
 return [student(i,e.host),student(e.to,e.guest)]
}
export function network(s,w){
 const result=w.ties.map(({uid,tie})=>{
   let label=tie
   const v=byUid.get(uid)
   if(w.id<53&&w.id!==v.id&&tie==='联楼搭档'){
     const k=weeklyPair(w.id,w.slot)?.episode
     const record=s.social.links[k]
     if(record)label=record.choice==='C'?'默契拍档':record.repaired?'重新和好':'有点别扭'
   }
   return publicPerson(s,uid,label)
 })
 const circle=result.sort((a,b)=>Number(b.id!==w.id)-Number(a.id!==w.id))
 // A shared encounter introduces the two students to each other. Preserve
 // their original connections and let the new contact appear on both cards.
 const record=Object.values(s.social.encounters||{}).filter(a=>a.choice==='A'&&[a.friend,a.uid].includes(w.uid)).sort((a,b)=>b.day-a.day)[0]
 if(record){
   const other=record.uid===w.uid?record.friend:record.uid
   if(byUid.has(other)&&!circle.some(v=>v.uid===other))circle.unshift(publicPerson(s,other,'一起偶遇'))
 }
 return circle.slice(0,6)
}
