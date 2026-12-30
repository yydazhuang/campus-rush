// The social screens use only inline vectors and ordinary HTML. There is no
// DOM dependency here, including when rendering photos for the offline guide.
import {branchLook,branchPortrait} from './branch-art.js'
import {crossStories} from './social-stories.js'

const safe=t=>String(t??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[k])
const number=n=>Number.isFinite(+n)?Math.round(+n):0
const maxScore=who=>Math.max(0,Math.min(100,number(who?.score)))
const uid=who=>who?.player?-1:number(who?.uid)
const dayNum=n=>Math.max(1,number(n))
const nameOf=who=>who?.name||(who?.player?'我':'同学')
const short=(str,n)=>{const s=Array.from(str??'');return s.length>n?s.slice(0,n-1).join('')+'…':s.join('')}
const clock=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(Math.floor(m%60)).padStart(2,'0')
const white='#fff8e9',navy='#182c40',wood='#ab653e',peach='#ffae85',gold='#ffd060'
const p=(d,c,stroke='none',w=1)=>`<path d="${d}" fill="${c}" stroke="${stroke}" stroke-width="${w}"/>`
const line=(d,c,w=2)=>p(d,'none',c,w)
const rect=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const oval=(x,y,rx,ry,c)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"/>`
const inG=(transform,s)=>`<g transform="${transform}">${s}</g>`
const place=(x,y,s,a='',k=1)=>inG(`translate(${x} ${y}) scale(${k})${a?' rotate('+a+')':''}`,s)
const spark=(x,y,k,c=white)=>place(x,y,p('M0-11 2-3 10 0 2 3 0 11-2 3-10 0-2-3Z',c),0,k)
const heart=(x,y,k,c)=>place(x,y,p('M0 9Q-15-2-8-7Q-4-10 0-5Q5-10 8-7Q15-2 0 9Z',c,white,1.1),-9,k)
const word=(x,y,text,size,c,angle=0)=>`<text x="${x}" y="${y}" transform="rotate(${angle} ${x} ${y})" font-family="Microsoft Yahei, sans-serif" fill="${c}" font-size="${size}" font-weight="800">${safe(text)}</text>`
const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const glyphs={
 pin:'M12 22Q3 13 4 9a8 8 0 1 1 16 0Q21 13 12 22ZM15 9a3 3 0 1 0-6 0 3 3 0 1 0 6 0',
 clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6v6l4 2',
 heart:'M12 21 4 13C-3 6 6-2 12 5 18-2 27 6 20 13Z',
 speech:'M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-8l-5 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2M7 10h.5m4 0h.5m4 0h.5',
 network:'M9 5a3 3 0 1 1 6 0 3 3 0 1 1-6 0M2 18a3 3 0 1 1 6 0 3 3 0 1 1-6 0M16 18a3 3 0 1 1 6 0 3 3 0 1 1-6 0M5 15v-3h14v3M12 8v4',
 left:'M15 5 8 12l7 7',right:'M9 5l7 7-7 7',
 class:'M3 4q5-2 9 1 5-3 9-1v15q-5-2-9 1-5-3-9-1ZM12 5v15',
 meal:'M3 11h18q0 7-7 8h-4q-7-1-7-8M9 21h6M8 3q-3 3 0 5M13 3q-3 3 0 5M18 3q-3 3 0 5',
 club:'M4 9h4l11-5v16L8 15H4ZM8 9v6M6 15l1 5h3l-1-4M22 10v4',
 rest:'M20 16A9 9 0 0 1 8 4 9 9 0 1 0 20 16ZM17 3v6m-3-3h6',
 walk:'M15 4a2 2 0 1 1-4 0 2 2 0 0 1 4 0M4 14l3-5 5-1 4 4h4M12 8l-2 6 5 2 2 6M9 16l-5 6',
 bus:'M4 7q0-4 4-4h8q4 0 4 4v12H4ZM5 6h14M5 13h14M8 16h.4m7.2 0h.4M7 19v2m10-2v2',
 free:'M3 12h18M12 3v18M5 5l14 14M5 19 19 5',
 meet:'M3 19q0-6 6-6t6 6M12 7a3 3 0 1 1-6 0 3 3 0 1 1 6 0M16 4q6 3 0 6M17 13q5 1 4 6',
 coffee:'M4 10h13v5q0 5-6 5H9q-5 0-5-5ZM17 11h2q5 0 2 5l-4 1M8 3q-2 2 0 4M14 3q-2 2 0 4'
}
function symbol(key,d=16,fill=false){
 const kind=({date:'heart',study:'class',cross:'meet',sports:'club'})[key]||key
 return `<svg viewBox="0 0 24 24" width="${d}" height="${d}" fill="${fill?'currentColor':'none'}" aria-hidden="true" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${glyphs[kind]||glyphs.free}"/></svg>`
}
function art(who={}){
 const n=maxScore(who),player=who.player||who.uid===-1
 const bond=player?1:Number.isFinite(who.affinity)?who.affinity:n>=85?4:n>=65?3:n>=46?2:n>=25?1:0
 // Keep the same actor indices as the scene, including mentors and passers-by.
 const id=player?9:number(who.id),slot=player?0:number(who.slot),role=player?'scarf':who.role||''
 const view=branchLook(id,slot,role)
 const svg=branchPortrait(id,slot,bond,role)
 // Slots beyond the three story portraits need their own paper pattern.
 const serial=slot<16||id===53?id*25+slot:2000+id*64+slot
 const pattern=slot<3?'':times(5,i=>{
   const gap=(serial%17)*2
   const angle=117+(serial%73)
   return p(`M0 ${41+i*48+gap}l200-${angle}v17L0 ${58+i*48+gap}Z`,view.color)
 })
 const full=slot>2?svg.replace('undefined',pattern):svg
 // Extract the foreground just after the last sparkle on the printed paper.
 // The original avatar stays intact for small profile and feed icons.
 const edge=full.indexOf('translate(183 79)')
 const cut=edge<0?-1:full.indexOf('</g>',edge)
 let face=cut<0?full:full.slice(cut+4,full.lastIndexOf('</svg>'))
 if(player){
   face=face.replaceAll('#336398','#1B63B9').replaceAll('#193D6C','#0E4187')
     .replaceAll('#7775CF','#F6EEDC').replaceAll('#ADC1FF','#DED5CA').replaceAll('#E8C998','#29374B')
   face+=pathPlayer()
 }
 return {full,face,player,accent:player?'#FFCB5C':view.color}
}
function pathPlayer(){
 return p('M54 160 64 173 54 185 44 173Z','#FA7230',navy,2)+line('M51 170v5m5-5v5',navy,1.7)
}
export function socialAvatar(who){
 const {full,face,player}=art(who)
 if(!player)return full.replace('class="br-portrait"','class="br-portrait sa-avatar"')
 return `<svg class="sa-avatar" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">${rect(0,0,200,200,'#E48C33')}${dot(100,95,92,gold)}${dot(100,95,74,white)}${spark(24,65,.78)}${spark(176,48,.68)}${face}</svg>`
}

function tower(i,dusk){
 const wall=['#D18762','#E6B68B','#B9715A','#E1B67A'][i%4]
 const windows=dusk?'#FFDE8D':'#6691A6'
 const base=rect(0,0,260,97,wall)+rect(-4,-6,268,7,'#7D5A51')+
   times(11,k=>times(3,j=>rect(9+k*22,6+27*j,14,18,windows,1.5)))+
   times(3,j=>rect(-2,25+27*j,264,4,'#F0D4A9'))
 if(i===24){
   return base+rect(104,-68,52,150,wall)+times(13,j=>p(`M${80+j*.7} ${45-j*9}q${50-j*.7} 7 ${100-j*1.4} 0l-6 6h${-88+j*1.4}Z`,'#86584C'))
 }
 const crown=[
   p('M87-45 130-85 173-45Z','#466071')+rect(93,-47,74,5,white)+dot(130,-24,14,white)+line('M130-34v10l7 4',navy,2.7),
   p('M94-40Q98-83 130-84T166-40Z','#537D79')+rect(95,-43,72,7,white)+rect(124,-93,12,9,'#985B43')+times(3,n=>rect(106+n*18,-26,12,24,windows,5)),
   p('M75-40Q121-36 130-64Q139-36 185-40L166-28H94Z','#39566B')+p('M82-26Q130-29 130-38Q145-25 178-26L165-16H95Z','#55777E')+rect(103,-7,54,8,white),
   rect(86,-55,88,35,wall)+rect(83,-58,94,7,white)+times(6,j=>rect(96+j*12,-47,9,75,windows))
 ][i%4]
 return base+rect(94,-42,72,131,wall)+crown+rect(88,2,84,7,'#F7E1BF')+
   times(4,j=>rect(94+j*22,9,6,74,'#F3DDC0'))+
   times(3,j=>rect(101+22*j,17,13,63,'#775448',6))
}
function tree(x,y,k,goldHour=false){
 const leaf=goldHour?'#B75B53':'#286A63',tips=goldHour?'#F39370':'#74AA6D'
 return place(x,y,line('M0 6v-66M-12-61-1-36 21-69','#704C44',5)+
   dot(-17,-58,20,leaf)+dot(12,-74,27,leaf)+dot(-9,-89,25,tips)+dot(-25,-72,18,tips)+dot(16,-73,14,tips),0,k)
}
function outdoor(kind,index){
 const date=kind==='date',sport=kind==='sports',cross=kind==='cross'
 const sky=date?'#EDA7A7':cross?'#91BABE':'#74C7D7'
 const bands=date?['#F9BA97','#FFD9A2','#AC7896','#7B647C']:['#9EDCDC','#C8E9DF','#76ADC0','#538FA3']
 let s=rect(0,0,500,250,sky)+rect(0,37,500,120,bands[0])+rect(0,92,500,81,bands[1])
 s+=dot(date?265:394,65,39,date?'#FFE8B6':'#FFF0B1')
 for(const [x,y,k] of [[9,35,.8],[328,28,.48],[422,72,.67],[102,72,.47]])s+=place(x,y,dot(28,-6,13,white)+dot(49,-14,18,white)+dot(75,-6,15,white)+rect(-7,-5,105,8,white,4),0,k)
 s+=p('M0 98 62 67 117 109 168 84 200 88 250 98 330 82 385 103 470 75 500 94V180H0Z',bands[2])
 s+=p('M0 88 52 110 112 94 180 115 240 97 330 126 374 104 437 114 500 104V201H0Z',bands[3])
 s+=rect(0,136,500,114,date?'#D26260':sport?'#78A361':'#76AF88')
 s+=place(index%2?18:232,89,tower(index,date),0,.86)
 s+=tree(14,188,1.34,date)+tree(482,170,.98,date)+tree(455,175,.77,date)
 if(cross){
   s+=rect(0,166,500,84,'#697685')+times(7,j=>rect(j*88,198,44,5,'#EFE5CF'))
   s+=place(246,83,rect(0,0,244,88,gold,11)+rect(0,50,244,10,'#CC7949')+times(6,j=>rect(10+39*j,9,31,37,navy,4)+rect(12+39*j,11,27,29,'#7BA3AB',3))+
      times(2,j=>dot(48+j*159,86,15,navy)+dot(48+j*159,86,7,'#BDD3CF'))+rect(219,64,21,10,white,3))
   s+=line('M35 161V76',navy,5)+rect(6,44,58,47,navy,9)+rect(10,48,50,39,gold,6)+word(15,73,'校巴',19,navy)
 }else if(sport){
   s+=p('M0 173Q145 147 500 180V250H0Z','#B65D4D')+times(4,i=>p(`M0 ${180+i*16}Q145 ${158+i*16} 500 ${189+i*16}`,'none','#FFEDC7',2.3))
   s+=rect(434,72,8,112,'#495069')+rect(400,43,75,50,white,5)+rect(417,58,40,32,'#EE7041')+rect(420,61,34,25,'#FBF6E6')+line('M414 83h44','#BF412F',6)
 }else if(date){
   s+=line('M0 2Q241 74 500 7','#804F5C',1.5)+times(17,k=>dot(10+k*30,10+30*Math.sin(k/16*Math.PI),3.6,'#FFFACC'))
   s+=times(9,j=>heart((j*67+203)%491,49+(j*67)%62,.5+(j%3)*.28,j%2?'#F45075':'#FD8782'))
 }else{
   s+=p('M0 180 278 139 500 172V260H0Z','#D7AB76')+line('M0 207 273 149 500 193','#FFE4AF',4)
   s+=line('M39 159V74M22 75q17 -15 34 0',navy,4)+dot(22,76,8,white)+dot(56,76,8,white)
 }
 return s
}

const books=['#F2C568','#7F9CA8','#D07E6D','#4F7F7A','#EFE0BC','#8B86AE']
function lamp(x,y){
 return place(x,y,line('M0 -95V-24',navy,3)+dot(0,2,8,'#FFF7A5')+p('M-26 1Q-19-23-4-23H4Q19-23 26 1Z',navy)+rect(-29,-2,58,5,gold,2))
}
function windowFrame(x,y){
 return place(x,y,rect(-5,-5,130,146,wood)+rect(0,0,120,136,'#B7E3ED')+
   dot(28,98,51,'#7FB65E')+dot(96,114,54,'#62996A')+rect(0,63,120,6,white)+rect(56,0,6,136,white))
}
function room(kind,seed){
 let s=rect(0,0,500,250,'#DBC392')+windowFrame(13,12)+windowFrame(362,12)
 if(kind==='class'){
   s+=rect(62,14,379,152,'#955A3D')+rect(69,21,365,138,'#235B5C')+rect(57,159,390,10,'#BD8252')
   s+=line('M82 46h128M89 55h74M274 100V35m-14 57h88m-62 0 39-38 26 33','#B0D4B9',2)
   s+=word(86,98,'x + y = 42',21,'#EBE6A8',-5)+word(362,61,'ABC',21,white,6)+starNotes(394,96)
   s+=rect(296,154,29,5,'#F0E9DB')+rect(198,152,22,6,'#F2CD7E')
 }else if(kind==='study'){
   for(const offset of [-8,136,280,424])for(let j=0;j<3;j++){
     const x=offset,y=54+j*58
     s+=rect(x,y-64,144,70,'#80513C')+rect(x+6,y-55,132,58,'#352F39')+
       times(11,i=>{
         const h=28+(seed*5+i*7+j*19)%20,l=x+8+i*12
         return rect(l,y-h,11,h,books[(i+j+seed)%books.length],1)+rect(l,y-h+5,10,2,'#FFFCDEB0')
       })+rect(x,y,144,7,'#CB915D')
   }
   s+=lamp(51,44)+lamp(448,37)
 }else if(kind==='club'){
   s+=rect(0,0,500,240,'#395B77')+dot(248,93,88,'#FFD365')+dot(248,93,71,'#FF8972')
   s+=p('M36 0H84L184 204H-18ZM404 0H460L520 204H320Z','#FFF2B94E')
   s+=p('M0 0H132Q93 90 18 109H0ZM500 0H369Q407 90 480 109H500Z','#923C52')
   s+=line('M31 15Q42 77 4 113M474 15Q469 81 495 108','#DC7971',8)
   s+=times(14,i=>place((i*57+33)%500,(i*39+18)%145,rect(-3,-6,7,12,[gold,'#ADFFEC',white,'#FDA99D'][i%4]),(i*27)%180))
   s+=noteIcon(94,95,1,white)+noteIcon(420,95,1.4,white)
 }else if(kind==='rest'){
   s+=rect(122,0,248,203,'#B57854')+rect(133,20,226,153,'#886246')+
     rect(128,50,239,42,white,9)+rect(122,89,248,14,'#DF9F55')+
     rect(281,18,78,37,'#B1C2D2',12)+times(7,i=>rect(126+i*40,46,5,44,'#D09268'))+
     rect(0,167,500,80,'#E19F65')+lamp(204,39)
 }else{
   const meal=kind==='meal'
   s+=rect(0,0,500,157,meal?'#86ADA1':'#956048')
   s+=times(4,i=>rect(16+i*123,9,101,102,meal?'#E0AF68':'#734232',3)+
     rect(20+i*123,13,93,94,'#204047',2)+times(4,j=>rect(30+i*123,28+j*19,42+(j*6+i*3)%28,4,j===0?gold:'#E8EDC98F',1)))
   s+=times(19,i=>rect(-7+28*i,0,28,17,i%2?white:meal?'#D65238':'#448074')+oval(7+28*i,18,14,10,i%2?white:meal?'#D65238':'#448074'))
   s+=rect(0,125,500,132,'#B7794E')+rect(0,119,500,11,'#704738')+lamp(63,59)+lamp(435,59)
   for(let i=0;i<8;i++)s+=rect(8+i*62,109,46,11,white,6)+rect(11+i*62,94,40,16,white,3)
 }
 return s
}
function starNotes(x,y){
 return line(`M${x-15} ${y-5}h30l-24 19 9-30 9 30Z`,gold,2.3)
}
function noteIcon(x,y,k,c){
 return place(x,y,line('M0 7v-20l17-5V2',c,3)+oval(-4,7,6,4,c)+oval(13,2,6,4,c),15,k)
}
function drink(x,y,c,k=1){
 return place(x,y,p('M-17-51H17L13-3Q0 2-13-3Z',c,white,2.8)+
   p('M-13-43H12L11-28H-11Z','#FFCE7F')+line('M0-52 5-75H16',navy,4)+rect(-19,-55,38,7,navy,3)+
   times(6,i=>dot((i%3-1)*7,i<3?-9:-17,3.5,'#58372F')),0,k)
}
function tray(kind,id){
 let s=''
 if(['meal','study','coffee','date','rest','class'].includes(kind))s=rect(0,217,500,37,'#A35E3B')+rect(0,217,500,6,'#D79559')
 if(kind==='meal'){
   for(const x of [61,425])s+=place(x,235,
     p('M-53 -33Q-49 -7-23-2H23Q48-8 53-33Z',white,navy,2)+oval(0,-33,53,15,navy)+
     oval(0,-33,50,12,'#C77435')+times(5,i=>dot(-29+i*14,-35+(i%2)*6,6,i%2?'#7B973D':'#F3D668'))+
     line('M10-36 59-68M2-37 51-72','#E1B167',4))
   if(id===24)s+=line('M248 151V234',wood,4)+times(14,i=>oval(247+3*Math.sin(i),222-i*4.5,18-i*.36,4,i%2?'#ED9336':gold))
 }
 if(kind==='coffee'||kind==='date'){
   s+=drink(44,232,'#BB8B68',.85)+drink(459,233,'#E7AF83',.94)
   if(kind==='date')s+=heart(43,205,.85,'#EE546B')+heart(457,200,.77,'#D1355D')
 }
 if(kind==='study'||kind==='class'){
   s+=times(3,j=>rect(370+8*Math.cos(j*3),195+j*13,107,14,books[(id+j+2)%6],3)+rect(377+8*Math.cos(j*3),198+j*13,100,8,white,1))
   s+=p('M16 236 40 210Q78 207 95 217Q112 203 148 210L171 235Q135 233 97 242Q56 232 16 236',white,navy,1.7)+line('M95 216 98 241','#D6C1AB')
 }
 if(kind==='sports'){
   s+=place(451,216,dot(0,0,32,navy)+dot(0,0,30,'#ED7B3B')+line('M-31 0H31M0-31V31M-22-20Q1 0-22 22M22-20Q-1 0 22 22',navy,3),-23)
 }
 return s
}
function stamp(kind,theme){
 if(kind==='date')return heart(420,51,1.44,'#F67082')+heart(446,33,.89,'#FF99AD')
 if(!theme)return spark(453,41,.78)+spark(465,26,1.19)
 let art
 if(/钟|铃|闹|时间|点播|赶|六点/.test(theme)){
   art=dot(0,0,20,'#FEA43A')+dot(0,0,16,white)+line('M0-12V0l8 4',navy,3)+rect(-5,-25,10,6,navy,2)
 }else if(/声|音|配|吉他|鼓/.test(theme)){
   art=noteIcon(-5,4,1.3,navy)
 }else if(/花|叶|园|树|秋/.test(theme)){
   art=times(6,i=>inG('rotate('+i*60+')',oval(0,-13,7,10,'#EE8871')))+dot(0,0,9,gold)
 }else if(/雪|灯|星|光|窗|风|云/.test(theme)){
   art=times(3,i=>inG('rotate('+i*60+')',line('M0-20V20M-6-17 0-11 6-17M-6 17 0 11 6 17','#4C90C0',3)))
 }else if(/车|站|路|船|终点|跑道/.test(theme)){
   art=rect(-20,-14,40,26,'#E78D36',4)+rect(-17,-11,34,13,navy,2)+line('M0-12V2',gold,3)+dot(11,12,5,navy)+dot(-11,12,5,navy)
 }else if(/照|影|头条|播|收招|片/.test(theme)){
   art=rect(-21,-11,42,25,navy,3)+rect(-9,-16,16,6,navy,1)+dot(0,1,11,white)+dot(0,1,7,'#398F95')+dot(2,-2,2,white)
 }else if(/摊|糖|水|食|餐|锅|气|口|薯/.test(theme)){
   art=rect(-17,3,34,11,'#DF5746',4)+line('M-20 0h40M-8-4l-4-5 5-5M3-4l-4-5 5-5M14-4l-4-5 5-5',navy,3)
 }else{
   art=p('M-20-13Q-10-17 0-11Q11-17 20-13V14Q10 9 0 16Q-8 9-20 14Z',gold,navy,2.4)+line('M0-11V15',navy,2.3)
 }
 return place(459,42,dot(0,0,27,white)+art,11)
}
function crossScene(party){
 for(const a of party){
   if(a.player)continue
   const data=crossStories[a.id]
   if(!data||data.host!==a.slot||!party.some(b=>b.id===data.to&&b.slot===data.guest))continue
   const setting={entry:'walk',dept:'class',hall:'club',food:'meal',library:'study',dorm:'rest',shop:'coffee',lab:'class',cafe:'coffee',sports:'sports'}[data.place]
   return {setting,title:data.title}
 }
 return null
}
export function activityPicture(kind,people=[],caption=''){
 const party=people.filter(Boolean).slice(0,4)
 const lead=party.find(v=>!v.player)||party[0]||{}
 const index=number(lead.id),cross=kind==='cross'
 const scene=cross?crossScene(party):null
 const setting=scene?.setting||kind
 const interior=['class','study','meal','coffee','club','rest'].includes(setting)
 let s=interior?room(setting,index):outdoor(setting,index)
 const date=setting==='date'
 const atTable=['meal','study','coffee','date','rest','class'].includes(setting)
 const spots=party.length===4?[[67,79,.72,7],[190,63,.77,3],[310,63,.77,-3],[434,79,.72,-7]]:
   party.length===3?[[97,79,.86,5],[249,60,.95,-2],[404,79,.88,-5]]:
   party.length===2?[[date?176:156,65,1.01,6],[date?323:349,61,1.02,-6]]:
   [[index%2?181:318,47,1.1,index%2?4:-4]]
 // People overlap slightly at the shoulders, with the centre person in front.
 for(const i of party.length===3?[0,2,1]:party.map((_,i)=>i)){
   const [x,y,k,a]=spots[i]
   const person=party[i]
   const v=art(date?{...person,affinity:5}:person)
   s+=inG(`translate(${x} ${y-(atTable?19:0)}) rotate(${a}) scale(${k}) translate(-100 0)`,v.face)
 }
 s+=tray(setting,index)+stamp(setting,scene?.title||'')+spark(26,124,.91)+spark(39,112,.58)
 if(caption){
   const label=short(caption,16),w=37+Array.from(label).reduce((v,k)=>v+(k.charCodeAt(0)<128?9:16.5),0)
   s+=rect(12,12,w,30,'#102338DC',7)+dot(26,27,4.2,date?'#FF97A9':gold)+word(37,33,label,16,white)
 }
 const title=safe([caption,...party.map(nameOf)].filter(Boolean).join(' · ')||'校园生活')
 return `<svg class="sa-memory" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 250" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="${title}" overflow="hidden">${s}</svg>`
}

const avatarButton=(person,cls='')=>`<button class="sa-person ${cls}" data-do="socPerson:${uid(person)}" aria-label="查看${safe(nameOf(person))}的档案" title="${safe(nameOf(person))}">${socialAvatar(person)}</button>`
export function socialProfile(who,neighbors=[],onlyNetwork=false){
 const score=maxScore(who),couple=who.relation==='恋人'
 const friends=neighbors.filter(Boolean).slice(0,6)
 const row=(list,side)=>`<div class="sa-ties sa-${side} sa-n${list.length}">${list.map(n=>`<button class="sa-node" data-do="socPerson:${uid(n)}" title="${safe([n.school,n.name,n.tie].filter(Boolean).join(' · '))}">
   <span>${socialAvatar(n)}</span><b>${safe(nameOf(n))}</b><small>${safe(n.tie||n.relation||'同学')}</small>
 </button>`).join('')}</div>`
 const split=Math.min(3,Math.ceil(friends.length/2))
 const lines=friends.length<=3?row(friends,'below'):row(friends.slice(0,split),'above')+
    `<div class="sa-hub"><b>${safe(nameOf(who))}</b></div>`+row(friends.slice(split),'below')
 const network=friends.length?`<details class="sa-network" open>
  <summary>${symbol('network',16)} 同学关系 <small>${friends.length} 人</small>${symbol('right',14)}</summary>
  ${lines}
 </details>`:''
 const tint=art(who).accent
 if(onlyNetwork)return `<section class="sa-profile socPeopleNet" style="--sa-accent:${tint}">${network}</section>`
 const social=who.player?'':`<div class="sa-score"><div><span>${symbol('heart',14,true)} 好感度</span><span><b>${score}</b> / 100</span></div>
  <div class="sa-progress" role="meter" aria-label="好感度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${score}"><i style="width:${score}%"></i></div></div>`
 return `<section class="sa-profile${couple?' sa-couple':''}" style="--sa-accent:${tint}">
  <header>
    <div class="sa-mainAvatar">${socialAvatar(who)}${couple?`<span>${symbol('heart',17,true)}</span>`:''}</div>
    <div class="sa-about"><div><b>${safe(nameOf(who))}</b><span>${couple?symbol('heart',13,true):''}${safe(who.relation||'同学')}</span></div>
      <strong>${safe([who.school,who.major].filter(Boolean).join(' · '))}</strong>
      <p>${safe(who.role)}</p>
    </div>
  </header>${social}${network}
 </section>`
}
const toneMap={
 class:'#8EC6F9',meal:'#FFB47F',club:'#C3A5FF',free:'#78DDBA',rest:'#BAABF5',
 walk:'#A4D58B',bus:'#FFCE65',meet:'#6BE3D7',date:'#FF98B5',study:'#9CDAF5',
 coffee:'#EACAAA',sports:'#FEAB6F',cross:'#72CFC8'
}
const dayLabels=['一','二','三','四','五','六','日']
const toDate=(who,date,label,classes='',tip='',more='')=>`<button data-do="socDay:${uid(who)}:${date}" class="${classes}" aria-label="${safe(tip)}" ${more}>${label}</button>`
export function socialSchedule(who,day,items,currentDay,minutes){
 const d=dayNum(day),today=dayNum(currentDay),start=d-(d-1)%7,week=Math.floor((d-1)/7)+1
 const days=dayLabels.map((name,i)=>{
   const value=start+i,selected=d===value
   const status=value===today?'今天':'周'+name
   return toDate(who,value,`<small>${status}</small><b>${value}</b>`,
     'sa-day'+(selected?' sa-selected':'')+(value===today?' sa-today':''),
     '第 '+value+' 天，'+status,`aria-pressed="${selected}"`)
 }).join('')
 const slots=items.map(e=>{
   const current=d===today&&minutes>=e.start&&minutes<e.end
   const past=d<today||(d===today&&e.end<=minutes)
   const tip=current?'<em>现在</em>':''
   return `<li class="sa-slot${current?' sa-live':''}${past?' sa-past':''}" style="--sa-tone:${toneMap[e.kind]||toneMap.free}">
     <div><time>${clock(e.start)}</time><time>${clock(e.end)}</time></div>
     <i>${symbol(e.kind,16)}</i>
     <div><strong>${safe(e.title)}</strong>${e.location?`<small>${safe(e.location)}</small>`:''}</div>${tip}
   </li>`
 }).join('')
 return `<section class="sa-schedule">
  <header>${avatarButton(who)}
   <div><b>${safe(nameOf(who))} · 第 ${week} 周</b><small>周${dayLabels[d-start]}　${d===today?'现在 '+clock(minutes):d<today?'已过去':'即将到来'}</small></div>
   <div class="sa-week">
    ${start>1?toDate(who,d-7,symbol('left',15),'','上一周'):'<button disabled aria-label="上一周">'+symbol('left',15)+'</button>'}
    ${toDate(who,today,'今天','','回到今天')}
    ${toDate(who,d+7,symbol('right',15),'','下一周')}
   </div>
  </header>
  <div class="sa-cal">${days}</div>
  <ol class="sa-slots">${slots||'<li class="sa-empty">这天还没有安排</li>'}</ol>
 </section>`
}
const kindTitle={class:'一起上课',meal:'食堂见',club:'社团活动',date:'双人约会',study:'图书馆自习',walk:'校园漫步',meet:'相约见面',coffee:'咖啡时间',sports:'运动日',cross:'串楼日记',bus:'坐上校巴',rest:'课间休息'}
export function socialPost({key,original=false,author,people=[],kind,time,location,text,liked,likes,comments=[],photo=true}){
 const cast=[...(people||[]).filter(Boolean)]
 if(!cast.some(w=>uid(w)===uid(author)))cast.unshift(author)
 const faces=cast.slice(0,4)
 const others=cast.filter(v=>uid(v)!==uid(author))
 const date=kind==='date',desc=kindTitle[kind]||'校园日常'
 const extra=others.length?`<div class="sa-with"><small>和</small>${others.map(v=>`<button data-do="socPerson:${uid(v)}">${socialAvatar(v)}<b>${safe(nameOf(v))}</b></button>`).join('')}<small>一起</small></div>`:''
 const snapshot=photo?`<figure class="sa-photo">${activityPicture(kind,faces,desc)}</figure>`:''
 const replies=comments?.length?`<div class="sa-thread">${comments.map(r=>`<p><b>${safe(r.name||'同学')}</b>　<span${r.original?' translate="no"':''}>${safe(r.text)}</span></p>`).join('')}</div>`:''
 return `<article class="sa-post${date?' sa-date':''}" style="--sa-tone:${toneMap[kind]||toneMap.free}">
  <header>${avatarButton(author)}
   <div><b>${safe(nameOf(author))}</b><small>${safe(author.school)}</small></div>
   <time>${safe(time)}</time>
  </header>
  <p class="sa-text"${original?' translate="no"':''}>${safe(text)}</p>${snapshot}
  ${extra}
  <div class="sa-socialRow">
   <span>${symbol('pin',14)} ${safe(location||desc)}</span>
   <div>
    <button class="sa-like" data-do="socLike:${safe(key)}" aria-label="${liked?'取消赞':'点赞'}" aria-pressed="${!!liked}">${symbol('heart',17,!!liked)} ${likes>0?number(likes):'赞'}</button>
    <button data-do="socComment:${safe(key)}" aria-label="评论">${symbol('speech',17)} ${comments?.length||'评论'}</button>
   </div>
  </div>${replies}
 </article>`
}
