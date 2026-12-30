// The simulation keeps stable IDs and original story keys in both languages.
// Translate complete lines first, then compose their variable-length labels.
import ui from './en/interface.json' with {type:'json'}
import readings from './en/names.json' with {type:'json'}
import {branch} from './en/branch.js'
import {stories} from './en/stories.js'
import {campus} from './en/campus.js'
import {copy} from './en/copy.js'
import {places as guidePlaces} from './guide.places.js'

const han=/[\u3400-\u9fff]/u
const words=Object.assign(Object.create(null),ui,branch,stories,campus,readings.proper,guidePlaces,copy)
const placeTypes={'教工食堂':'Faculty Dining','教工餐厅':'Faculty Dining','餐厅':'Dining Hall','食堂':'Dining Hall','学生公寓':'Residence','學生宿舍':'Dorm','学生宿舍':'Dorm','宿舍':'Dorm','公寓':'Residence','图书馆':'Library','圖書館':'Library','实训楼':'Lab','教学楼':'Lecture Hall','学部':'Department','研究院':'Institute','学院':'College','书院':'College','便利店':'Store','超市':'Market','咖啡':'Café','咖啡厅':'Café','咖啡店':'Café','餐廳':'Dining Hall','斋':'House','舍':'House','书舍':'Residence','舍栋':'Dorm','商店':'Shop','体育场':'Field','运动场':'Field','综合楼':'Center'}
const suffixes=Object.keys(placeTypes).sort((a,b)=>b.length-a.length)
function placeLabel(text){
 if(!/^[\u3400-\u9fffa-zA-Z0-9]{2,20}$/.test(text))return ''
 const key=suffixes.find(k=>text.endsWith(k))
 if(!key)return ''
 const start=text.slice(0,-key.length)
 if(!start||/^(前往|加入|进入|离开|到|去|约|在|回|一起|先|返回|选择|想|换|查看|邀请)/.test(start))return ''
 if(words[start])return words[start]+' '+placeTypes[key]
 const name=start.replace(/[\u3400-\u9fff]+/gu,t=>{
   const letters=Array.from(t,c=>readings.letters[c]||'').join('')
   return letters.charAt(0).toUpperCase()+letters.slice(1)
 })
 return name+' '+placeTypes[key]
}
const roots=new Map(),memo=new Map()
for(const [key,value] of Object.entries(words)){
 if(!key||!han.test(key)||!value)continue
 let node=roots
 for(const letter of key){
   if(!node.has(letter))node.set(letter,new Map())
   node=node.get(letter)
 }
 node.value=String(value)
}
function match(source,i){
 let node=roots,best=null
 for(let j=i;j<source.length;j++){
   node=node.get(source[j])
   if(!node)break
   if(node.value)best=[j+1,node.value]
 }
 return best
}
function compose(source){
 let out=''
 for(let i=0;i<source.length;){
   const hit=match(source,i)
   if(hit){
     out+=' '+hit[1]+' '
     i=hit[0]
   }else if(han.test(source[i])){
     const first=i
     let part=''
     do{
       const c=source[i++],p=readings.letters[c]
       part+=p&& !han.test(p)?p:''
     }while(i<source.length&&han.test(source[i])&&!match(source,i))
     if(typeof window!=='undefined'&&window.qaLexicon)window.qaLexicon.add(source.slice(first,i))
     out+=' '+(part?part[0].toUpperCase()+part.slice(1):'Campus')+' '
   }else out+=source[i++]
 }
 return out
}
const marks={'，':', ','。':'. ','；':'. ','！':'! ','？':'? ','：':': ','、':', ','「':'“','」':'”','《':'“','》':'”','（':' (','）':') ','　':'  ','～':'–','／':'/'}
const clean=s=>s.replace(/[，。；！？：、「」《》（）　～／]/g,c=>marks[c])
 .replace(/[ \t]+/g,' ').replace(/ +([,.?!:”)])/g,'$1').replace(/([“(]) +/g,'$1').replace(/[,.!?]\./g,m=>m[0])
 .replace(/\bNo\. (\d+) day\b/gi,'Day $1').replace(/No\. (\d+) week/gi,'Week $1')
 .replace(/No\. (\d+) F\b/g,'$1F').replace(/\b(\d+) person (room|event|practice|study group)/gi,'$1-person $2')
 .replace(/(\d+) No\.(?= |$)/g,'$1').replace(/(\d+) bed\b/g,'Bed $1')
 .replace(/(College|Hall|Dorm|Classroom|Center) (\d+) Block\b/g,'$1 $2')
 .replace(/\b(\d+) rooms\b/g,'$1 rooms').replace(/\b(\d+) Block\b/g,'Block $1')
 .replace(/\b1 (friends|plans|students|items|souvenirs)\b/ig,(_,w)=>'1 '+w.slice(0,-1)).trim()
function translate(value){
 const raw=String(value)
 if(!han.test(raw)&&!/[「」《》，。！？]/.test(raw))return raw
 const text=raw.trim()
 const compact=text.replace(/(?<=[\u3400-\u9fff])[ 　]+(?=[\u3400-\u9fff])/gu,'')
 const whole=words[text]||words[compact]||placeLabel(text)
 if(whole)return whole
 const patterns=[
 [/^走进(.+)$/,m=>'Enter '+english(m[1])],
 [/^离开(.+)$/,m=>'Leave '+english(m[1])],
 [/^(.+)内 · (\d+) 所$/,m=>'Inside '+english(m[1])+' · '+m[2]+' sites'],
 [/^(.+)　到 (\d+:\d+)$/,m=>english(m[1])+' until '+m[2]],
 [/^(.+) · (\d+)F · (\d+) 室$/,m=>english(m[1])+' · '+m[2]+'F · Room '+m[3]],
 [/^(\d+)人寝室　(\d+) 号床(.*)$/,m=>m[1]+'-bed dorm · Bed '+m[2]+(m[3]?' · Upper bunk':'')],
 [/^与(.+)交谈 · (.+)$/,m=>'Talk to '+english(m[1])+' · '+english(m[2])],
 [/^含你在内 (\d+) \/ 4 人$/,m=>'Party of '+m[1]+' / 4 · including you'],
 [/^([0-9]+) 人聚餐$/,m=>'Table for '+m[1]],
 [/^我请客，(\d+) 份特餐 ¥ (\d+)$/,m=>'My treat · '+m[1]+' meals for ¥'+m[2]],
 [/^还有 (\d+) 个游戏分钟可回复。婉拒或不回复都不会扣好感。$/,m=>m[1]+' game minutes to reply. Passing or ignoring this invitation costs no affinity.'],
 [/^点此回复 · (\d+) 条来信$/,m=>m[1]==='1'?'One invitation · Tap to reply':m[1]+' invitations · Tap to reply'],
 [/^(.+)收到你的鼓励/,m=>english(m[1])+'Thanks for your support!'],
 [/^(.+)　·　喜欢(.+)$/,m=>english(m[1])+' · Favorite · '+english(m[2])],
 [/^第 (\d+) 天 · (周.)　\/　(\d+:\d+)　·　(\d+) 位好友$/,m=>'Day '+m[1]+' · '+words[m[2]]+' '+m[3]+' · '+m[4]+(m[4]==='1'?' friend':' friends')],
 [/^第\s*(\d+)\s*周\s*(周[一二三四五六日])\s*(.*)$/,m=>'Week '+m[1]+' · '+words[m[2]]+'  '+m[3]],
 [/^第\s*(\d+)\s*天(.*)$/,m=>'Day '+m[1]+' '+english(m[2])],
 [/^探索\s*53\s*楼$/,()=> '53 districts'],
 [/^(\d+) 栋$/,m=>m[1]+' halls'],
 [/^(.+)的课表$/,m=>english(m[1])+'’s schedule'],
 [/^(.+)的档案$/,m=>english(m[1])+'’s profile'],
 [/^(.+)的关系$/,m=>english(m[1])+'’s connections'],
 [/^(.+)的回复$/,m=>english(m[1])+' replied'],
 [/^(.+)的委托$/,m=>english(m[1])+'’s errand'],
 [/^约(.+)见面$/,m=>'Invite '+english(m[1])],
 [/^邀请(.+)见面$/,m=>'Invite '+english(m[1])],
 [/^与(.+)交谈(.*)$/,m=>'Talk to '+english(m[1])+english(m[2])],
 [/^(.+) · 听 TA 说$/,m=>'Hear '+english(m[1])+' out'],
 [/^和(.+)一起上课$/,m=>'Attend with '+english(m[1])],
 [/^和(.+)一起吃饭$/,m=>'Dine with '+english(m[1])],
 [/^(\d+)\s*人同行$/,m=>'Party of '+m[1]],
 [/^(\d+)\s*人聚餐$/,m=>'Table for '+m[1]],
 [/^(\d+)\s*人寝室$/,m=>m[1]+'-bed dorm'],
 [/^(\d+)号楼$/,m=>'Block '+m[1]],
 [/^(\d+)\s*号床(.*)$/,m=>'Bed '+m[1]+english(m[2])],
 [/^(.+) 已会合，按 Q 带路或继续逛校园$/,m=>english(m[1])+' joined you. Press Q for directions.'],
 [/^(.+) 正在同行$/,m=>english(m[1])+' is with you'],
 [/^相恋第 (\d+) 天$/,m=>'Together for '+m[1]+(m[1]==='1'?' day':' days')],
 [/^(.+) 到了，按 U 查看约定$/,m=>english(m[1])+' is here. Press U for plans.'],
 [/^与(.+)晚间约会$/,m=>'Evening date with '+english(m[1])],
 [/^与(.+)聊聊分歧$/,m=>'Talking it out with '+english(m[1])],
 [/^(.+)实训楼$/,m=>english(m[1])+' Lab'],
 [/^(.+?)([A-Z])座$/,m=>english(m[1])+' '+m[2]],
 [/^(.+?)\s*([0-9]+)\s*号楼$/,m=>english(m[1])+' '+m[2]],
 [/^(.+?)\s*([0-9]+)\s*号$/,m=>english(m[1])+' '+m[2]],
 [/^(.+?) 第(\d+)层$/,m=>english(m[1])+' F'+m[2]]
 ]
 for(const [re,format] of patterns){const m=text.match(re);if(m)return format(m).trim()}
 return clean(compose(text))
}
export function english(source){
 if(source==null)return ''
 const raw=String(source)
 if(memo.has(raw))return memo.get(raw)
 const v=translate(raw)
 if(memo.size>16000)memo.clear()
 memo.set(raw,v)
 return v
}
export const originalNames=readings.proper
