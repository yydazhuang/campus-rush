// Character art for the three students at each location. No canvas or DOM is
// created by the thumbnail functions, so the offline guides can use them too.
import * as T from 'three'
import {Batch,PI,paint} from './mesh.js'

// First columns in these tables mirror the compact wardrobe in actors.person.
// The other swatches are drawn highlights, shadows and printed-card backgrounds.
const jackets=[
 ['#336398','#193D6C','#C4E6FF'],['#D46448','#8C3730','#FFD4AF'],
 ['#E3A137','#A55A21','#FFF0BE'],['#E5D8B4','#AB916D','#FFF1D4'],
 ['#369684','#12625C','#B8F5EB'],['#D27486','#993A5C','#FFD9D6'],
 ['#334253','#1E253B','#CCD8EC'],['#84BEC9','#37728A','#E0FCF1'],
 ['#7B75AD','#4C4681','#F1DDFF']
]
const skinTones=[
 ['#F0AF80','#D88363','#FFE5B5'],['#F7BF94','#D98B6D','#FFE9C8'],
 ['#E7A473','#BE705E','#FFD49F'],['#C68C62','#9F5750','#EFB081'],
 ['#F3BC94','#CD7762','#FFDDAD'],['#FAC296','#DF8772','#FFE8C1']
]
const hairTones=[
 ['#281F24','#4C3943'],['#3C2A26','#704437'],['#201D26','#39384E'],
 ['#482E25','#774836'],['#1B1A20','#343141'],['#58332A','#904B3B']
]
const accents=['#FFBF5A','#7AD9EF','#77E3C3','#FF988E','#FFE274','#ADC1FF','#FFB1D4','#8EE0D8']
const pigment=['#EC8D35','#45A5D9','#228A77','#E76055','#E8A92E','#7775CF','#D36594','#239AA4']
const props=[
 ['cap',/小红帽|车协|帐篷|智能车|野营|路痴|探险|护鸟队员|迎新向导|网页维护|铁道迷|车迷|光电社学妹/],
 ['camera',/陪拍|直播|过曝|微距|隧道照片|快拍|镜头|夜拍|赛场记录|毕业照|采样员/],
 ['star',/天协|汉服|吉他手|造型|导演|灯光师/],
 ['art',/写生|美术|服设|服装设计|书协|版画|画师|拼图摊主|漫画|修图|剪纸|手绘|画图|色卡|书法社/],
 ['book',/年册|领诵|背朝代|数学|化学|翻译|校对|实验员|北方新生|交换生.*俚语|自习室|邮差|物质系|能源社|拾叶|收藏家|科普夜讲/],
 ['press',/票根|口述史|评审|学生主播|值勤|排班|讲坛|文创摊主|播音员|寝室长|校巴常客/],
 ['scarf',/档口|借袍|香囊|布料|刺绣|茶社|点心社|主厨|板凳队员|试吃/],
 ['band',/毅行|赛艇|田径|领骑|劳动课|领跑|跑团|接力|桨手/],
 ['phones',/字幕组|值班编辑|听鸟人|乐手/],
 ['roll',/木作|布景|桥模|船模/],
 ['camera',/摄影|相机|视频|摄像|纪实|镜头|拍照|拍片|影像|胶片|快门|跟拍|航拍|剪辑|拍客|摄影师/],
 ['phones',/音乐|说唱|广播|音响|耳机|配音|收音|电台|话筒|演出|听歌|录音|混音|声控|合唱|节拍|DJ|吉他|乐队|鼓手|播音|播客/],
 ['roll',/建筑|测绘|图纸|桥|绘图|制图|土木|规划|结构|模型|搭建|工地|木工|施工|城建|地图|勘测/],
 ['band',/运动|篮球|球员|跑步|晨跑|骑行|体育|长跑|田径|足球|拉练|健身|马拉松|短跑|训练|体委|教练|队长|夜跑/],
 ['press',/记者|新闻|校报|联络|办事|策划|协调|干事|社长|秘书|委员|负责人|宣传|组织|班长|编辑|志愿|导览|讲解|向导|值班|迎新/],
 ['art',/画|漫画|美术|手工|美工|设计|海报|速写|艺术|视觉|美编|文创|印刷|涂鸦|排版|插图|手账/],
 ['star',/星|天文|观测|月亮|应援|主持|时尚|舞|追光|浪漫|夜猫|戏剧|偶像|甜品|爱笑/],
 ['cap',/球迷|地质|地理|机械|航模|无人机|维修|编程|程序|代码|户外|工程|外勤|考察|驯|车手|登山|田野|车队|技术/],
 ['book',/读|文史|学霸|学委|作业|研究|实验|图书|书|研一|资料|辩论|诗|历史|逻辑|考据|数据|调查|统计|档案|记录|笔记/],
 ['scarf',/冬|雪|暖|怕冷|织|纺|温柔|照顾|调解|后勤|食堂|美食|探店|咖啡|饲养|猫|动物|吃货/]
]
const score=v=>Math.max(-4,Math.min(5,Math.round(Number(v)||0)))
const colorInt=hex=>parseInt(hex.slice(1),16)
const esc=s=>String(s??'').replace(/[&<>"']/g,v=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[v]))
export function branchLook(id,slot,role=''){
 const serial=slot<16||id===53?3*id+slot:500+id*64+slot
 const seed=Math.imul(serial+91,2654435761)>>>0
 // A coprime stride keeps neighbouring people in distinct clothes and casts.
 let variant=1+(serial*41+26)%180
 if((/学姐|姐姐|姑娘|师姐|女[生孩]/.test(role)&&variant%2===0)||
    (/学长|哥哥|小哥|师兄|男[生孩]/.test(role)&&variant%2===1))variant+=9
 const item=(props.find(([code,re])=>code===role||re.test(role))||props[(serial*7+3)%props.length])[0]
 const tint=/小红帽/.test(role)?3:(id*3+slot*5+Math.floor(id/4)+(id<53&&slot>=16?2:0))%8
 return {
   variant,seed,item,color:accents[tint],ink:pigment[tint],
   jacket:jackets[variant%9],skin:skinTones[variant%6],hair:hairTones[variant%6],
   female:variant%2===1,glasses:variant%5===2,varsity:variant%4===2,
   hood:variant%3===2,backpack:variant%4!==3,fringe:(seed>>>13)%8
 }
}

const outline='#202336',paper='#FFF9E9'
const path=(d,fill,stroke='none',w=1)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`
const line=(d,c=outline,w=2)=>path(d,'none',c,w)
const circle=(cx,cy,r,c)=>`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${c}"/>`
const oval=(cx,cy,rx,ry,c)=>`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${c}"/>`
const box=(x,y,w,h,r,c,stroke='none',sw=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${stroke}" stroke-width="${sw}"/>`
const at=(transform,body)=>`<g transform="${transform}">${body}</g>`
const star=(x,y,k,col=paper)=>at(`translate(${x} ${y}) scale(${k})`,path('M0-10 2-2 10 0 2 2 0 10-2 2-10 0-2-2Z',col))

// Windblown, cropped, wavy, parted and blunt fringe silhouettes. These paths
// overlap the brow only at the temples to leave facial expressions readable.
const fringe=[
 'M43 85Q32 51 51 36L46 28 62 29Q81 4 116 20L132 17 128 23Q164 33 155 85L145 95 140 63Q127 63 111 44Q105 62 74 70L80 61 57 69 54 95Z',
 'M44 85Q31 33 73 23L68 14Q82 12 97 19Q121 6 143 26L143 37 157 34Q164 49 155 64L157 85 145 96 139 59 123 53 126 60 95 47 99 57 75 53 58 63 54 93Z',
 'M45 89C32 83 35 60 39 55Q33 36 55 31Q55 17 74 19Q81 4 104 17Q122 9 133 25Q153 21 152 39Q165 49 156 62Q163 78 149 96L142 83 140 62Q123 70 118 57Q101 66 96 57Q86 69 72 60Q62 69 56 66L52 95Z',
 'M45 85Q29 48 54 29Q66 15 93 21Q134 5 153 39Q164 60 154 86L145 96 137 65Q106 66 94 39Q88 64 62 71L57 66 54 94Z',
 'M44 85C32 52 50 15 101 17Q153 16 157 64L154 93 146 102 140 64 119 64 115 54 113 65 90 64 86 57 84 65 61 63 53 103 47 94Z',
 'M42 87Q31 48 60 29Q88 6 113 19Q149 18 158 50L154 88 145 99 140 62 121 41Q108 63 80 65L84 60 61 67 53 96Z',
 'M42 86Q36 76 42 58Q33 47 45 34L54 35 55 24 68 25Q82 11 95 19Q117 7 132 22L144 22 140 29 158 39 154 54Q165 68 154 88L146 95 138 64 129 56 119 64 102 51 109 62 84 54 76 62 63 58 56 69 53 95Z',
 'M42 86Q22 49 60 25Q86 12 103 19Q132 12 143 31Q165 47 155 88L147 97 142 69 132 59Q108 58 97 43Q92 57 78 67L76 61 59 71 53 96Z'
]
function backdrop(info,slot){
 const {ink,color}=info
 const pattern=[
   path('M0 43 116 0H200L0 97ZM200 137 54 200H0L200 102Z',color),
   circle(30,161,94,color)+circle(149,25,65,color),
   path('M0 108 80 0H121L0 164ZM200 33 78 200H22L180 0H200Z',color)
 ][slot]
 return box(0,0,200,200,0,ink)+`<g opacity=".52">${pattern}</g>`+
   circle(100,95,84,color)+circle(100,95,76,'#fff6df')+
   `<g opacity=".6">${path('M0 154 31 125 48 125 58 135 95 135 129 113 163 128 200 105V200H0Z',ink)}</g>`+
   star(24,56,.83)+star(14,69,.42)+star(175,91,.9)+star(183,79,.44)
}

function outfit(info){
 const {skin:[skin,shadow],jacket:[j,d,h],color,ink,varsity,backpack,hood}=info
 let svg=''
 const torso='M15 211 25 166Q27 154 45 148L78 137 122 137 156 148Q172 154 175 166L185 211Z'
 svg+=path(torso,j,paper,8)+path(torso,j,outline,2.6)
 svg+=path('M28 171Q31 159 46 153L70 144 63 155 44 160ZM139 148 157 153Q172 159 173 173L157 163Z',h)
 svg+=path('M36 204 47 162 52 194 83 192 102 201 144 188 151 169 163 204Z',d)
 svg+=path('M78 116 122 116 123 139 137 147 104 172 66 148 78 138Z',skin,outline,2)
 svg+=path('M78 126 122 119V136L102 153 78 142Z',shadow)
 svg+=path('M74 142 Q99 169 125 142L111 202H88Z',paper)
 if(varsity){
   svg+=path('M50 147 40 160 32 203H15L26 164Q31 151 50 147M150 147 162 164 168 203H185L174 164Q170 151 150 147Z',paper,outline,2)
   svg+=path('M76 135Q99 165 124 135L131 142Q100 177 69 142Z',d)
   svg+=line('M75 138Q99 167 125 138',paper,3)
   svg+=path('M73 144 96 160H104L126 144 135 201H65Z',j)
   svg+=line('M102 161V201',paper,3)
   for(let y=168;y<200;y+=14)svg+=circle(97,y,2,paper)
 }else if(!hood){
   svg+=path('M77 132 99 159 74 171 61 145ZM123 132 101 159 126 171 139 145Z',h,outline,2)
   svg+=path('M63 148 75 169 91 162 76 177 69 171ZM134 150 125 169 110 164 126 177Z',d)
 }
 if(backpack){
   for(let i=0;i<2;i++){
     const p=['#60452F','#AB633B','#E8C998','#2E3447'][info.variant%4]
     const strap=path('M49 147 62 143Q49 159 51 203H37Q36 163 49 147',p,outline,2)+line('M52 151Q43 168 45 194','#ffffff55',2)+box(38,180,12,8,1,outline)+box(40,182,8,3,1,'#B7C8D4')
     svg+=i?at('translate(200 0) scale(-1 1)',strap):strap
   }
 }
 if(hood){
   svg+=path('M76 132Q46 122 50 146Q58 164 97 170L103 164Q64 151 76 132M124 132Q153 123 150 147Q143 165 104 170L98 164Q135 148 124 132Z',paper,outline,2)
   svg+=path('M51 141Q59 157 92 163L99 170Q53 163 51 141M149 142Q134 159 106 164L104 170Q146 164 149 142','#D7D4D0')
   svg+=line('M81 164 76 193M119 164 125 190',paper,3)
 }
 svg+=circle(135,178,8,outline)+circle(135,178,6,ink)+star(135,178,.5,color)
 return svg
}

function expression(info,bond){
 const {seed,hair:[hair],skin:[skin,shadow,bright],glasses,female}=info
 const happy=bond>2,cool=bond<-1
 const tilt=cool?-3:happy?2:(seed%3)-1
 const wide=(seed>>>17)%3
 let svg=path('M49 76Q48 42 97 34Q148 41 151 73L146 105Q141 124 111 137Q99 142 88 137Q58 124 54 105Z',skin,outline,2.7)
 svg+=path('M50 89Q51 63 61 49L132 50 145 76 130 64 112 66 103 58 87 70 68 71 60 78 57 96Z',shadow)
 svg+=path('M58 107Q72 128 95 131Q116 134 142 111Q135 126 109 137Q94 143 76 130Q59 119 58 107Z',shadow)
 for(const s of [-1,1]){
   const x=100+22*s
   svg+=oval(100+s*33,103,9,4,'#DB685984')
   if(seed%3===1){
     for(let j=0;j<3;j++)svg+=circle(100+s*(27+j*4),100+j%2*3,1,'#9D513F')
   }
   svg+=line(`M${x-10*s} ${74+tilt}Q${x+1*s} 68 ${x+9*s} ${73-tilt}`,hair,female?3:4)
   if(happy){
     svg+=line(`M${x-7} 90q7 -11 14 0`,outline,3.8)
   }else{
     svg+=oval(x,89,8.8+wide,7.8,bright)+oval(x-s,88,5.5+wide*.35,7.1,outline)
     svg+=line(`M${x-8*s} 85q${8*s} -4 ${(female?20:17)*s} ${female?-2:0}`,outline,2.8)
     svg+=circle(x-2,85,1.8,'white')
   }
 }
 if(glasses){
   const lens=info.fringe%2===0
   for(const x of [77,123]){
     svg+=lens?box(x-18,76,36,26,9,'#D7F8FF18',outline,3):`<circle cx="${x}" cy="88" r="16" fill="#D7F8FF18" stroke="${outline}" stroke-width="3"/>`
     svg+=line(`M${x-11} 86l5 -6`,'#FAF8EEb8',2)
   }
   svg+=line('M94 87Q100 84 106 87M52 84H59M141 84H149',outline,2.6)
 }
 svg+=line('M98 93 95 101 100 102',shadow,2.5)
 if(happy||(bond>0&&seed%7===0)){
   svg+=path('M86 111Q99 118 115 110Q108 126 99 125Q90 123 86 111','#A94745',outline,2)
   svg+=path('M90 113Q100 116 112 112L109 116Q100 120 91 116Z',paper)
 }else if(cool){
   svg+=line('M91 117Q100 111 108 116','#793736',2.6)
 }else if(bond<0)svg+=line('M93 116L108 114','#743435',2.6)
 else svg+=line(`M89 113Q98 ${bond>0?124:120} 111 111`,'#76312E',2.8)
 return svg
}

function hairBack(info){
 const {hair:[hair,highlight],female,variant,seed}=info
 if(!female)return path('M45 96C21 25 93 2 139 37Q176 72 146 100L137 65 63 65Z',hair,outline,2)
 let svg=''
 if(variant%4===1){
   svg+=path('M42 120Q18 157 63 159L57 151 83 149 62 77Q76 21 28 29Q9 33 13 61L22 50Q25 72 21 82Q16 96 24 113Z',hair,outline,3)
   svg+=line('M26 48Q38 31 49 48M36 136Q49 148 64 144',highlight,5)
   svg+=line('M39 36 56 48',info.color,7)
 }
 if(seed%4<2){
   svg+=path('M42 58Q43 30 92 25Q147 23 156 57L163 131Q166 154 176 155L156 160 163 165Q122 169 100 147Q69 174 29 156L41 153 28 146Q44 132 42 58Z',hair,outline,2.5)
   svg+=path('M46 106Q46 134 38 143L50 145Q59 133 53 111M150 92Q149 126 159 149L151 144 148 152Q135 136 150 92Z',highlight)
 }else{
   svg+=path('M38 70Q45 9 95 20Q161 16 161 80Q157 113 165 126L158 124 161 132Q113 151 72 137L48 139 50 134 33 130 41 120 32 121Q40 101 38 70Z',hair,outline,2.6)
   svg+=line('M44 104 41 117M150 93 154 117',highlight,5)
 }
 return svg
}
function headpiece({color,ink,item}){
 switch(item){
   case 'phones':return path('M34 84C12 -16 185 -23 163 81L154 80C167 -7 37 -2 45 76Z',outline)+
     line('M41 47Q46 33 56 26M144 25Q161 42 161 64',color,4)+
     [39,160].map((x,i)=>at(`rotate(${i?-6:6} ${x} 89)`,
       box(x-10,68,20,42,8,outline)+box(x-8,71,16,35,6,ink)+box(x-5,75,10,23,5,color)+line(`M${x-3} 80v12`,paper,2))).join('')
   case 'cap':return path('M42 64Q30 3 94 9Q156 0 160 58L141 62 101 48Z',ink,outline,3)+
     path('M42 59Q36 26 73 16Q64 37 69 57Z',color)+line('M72 17Q91 13 102 12',paper,4)+
     path('M104 12Q146 20 146 53L118 57Q122 34 104 12Z',color)+
     path('M41 60Q103 42 159 55Q139 65 121 66L100 62 57 72Q34 73 23 68Z',color,outline,3)+
     path('M77 27 91 24 87 34 96 32 80 47 82 37 75 38Z',paper)
   case 'band':return path('M41 51Q105 35 157 51L156 67Q97 55 41 70Z',ink,outline,2.5)+
     line('M47 61Q100 47 152 58',color,6)+
     path('M49 61 22 77 38 80 22 96 53 67Z',ink,outline,2)+line('M121 50l-4 9M129 51l-4 9',paper,3)
   case 'star':return at('rotate(16 143 54)',path('M143 39 147 49 159 49 150 56 153 67 143 61 133 67 136 56 127 49 139 49Z','#FFD767',outline,2)+circle(143,53,3,paper))+line('M144 70l7 -7',color,3)
   default:return ''
 }
}
function accessories(info){
 const {item,ink,color}=info
 const band=path('M68 142 77 141 97 165 121 142 129 142 99 179Z',outline)
 switch(item){
   case 'camera':return band+box(72,167,57,34,4,'#303D55',outline,2.2)+box(84,161,24,11,2,outline)+
     box(76,171,49,9,1,'#CDD5D6')+box(114,173,7,4,1,paper)+circle(99,185,16,outline)+circle(99,185,12,'#89B3C3')+circle(99,185,9,'#203449')+circle(96,181,3,paper)+circle(120,193,2,color)
   case 'press':return band+line('M75 142 98 172 124 142',color,3)+at('rotate(7 99 178)',box(82,168,36,35,2,paper,outline,2)+box(86,173,28,6,1,ink)+box(86,182,10,12,1,color)+line('M99 184h13M99 189h9',outline,2)+box(94,164,9,7,1,'#82909F'))
   case 'art':
   case 'book':{
     const art=item==='art'
     return at('rotate(-11 54 181)',box(23,149,65,63,3,art?'#DD9E5F':ink,outline,2.8)+
       (art?box(28,155,54,53,1,paper)+box(43,147,24,7,2,outline)+path('M34 187 50 162 61 178 72 171 78 190Z',ink)+circle(68,164,5,color):
         box(28,150,7,55,1,color)+line('M43 164h33M43 170h25',paper,3)+star(68,185,.73))+
       box(84,161,4,40,1,'#EA8148',outline,1.4)+path('M85 159 86 152 88 159Z',paper,outline,1.2))
   }
   case 'scarf':return path('M59 142Q70 126 88 139L136 137Q161 158 119 170L141 203H108L99 176Q58 175 59 142Z',ink,outline,2.5)+
     path('M60 152Q88 163 138 139L143 150Q100 173 65 165Z',color)+line('M72 140Q84 151 112 144M106 182l16 -4M111 192l18 -5',paper,4)
   default:return ''
 }
}
export function branchPortrait(id,slot,affinity=0,role=''){
 const info=branchLook(id,slot,role),a=score(affinity)
 const {hair:[hair,highlight],skin:[skin,shadow],seed,color,item,ink}=info
 const angle=((seed>>>21)%5)-2+(a>2?3:a<0?-3:0)
 const side=(seed&16)?1:-1
 const bangs=at(`translate(${side===1?0:200} 0) scale(${side} 1)`,
   path(fringe[info.fringe],hair,outline,2.7)+
   path('M50 45Q56 30 81 27L69 34 81 31Q67 34 55 50L58 41ZM110 25Q130 23 144 41L134 36 140 44Z',highlight)+
   line('M62 43l-4 6M67 25l5 -2',highlight,3))
 let face=''
 for(const x of [52,148])face+=oval(x,92,11.5,15,outline)+oval(x,92,9.5,12,skin)+oval(x,93,5,7,shadow)
 face+=expression(info,a)+bangs+headpiece(info)
 if(item==='roll')face+=at('rotate(29 168 136)',box(155,117,23,109,3,ink,outline,2.8)+box(154,113,25,11,2,outline)+box(156,116,21,5,1,paper)+box(155,133,23,6,1,color))
 const mood=a===5?star(42,95,.96)+star(148,81,.76):a===-4?line('M57 74L58 82M62 72L63 80','#666c9f',2.4):''
 const view=backdrop(info,slot)+hairBack(info)+outfit(info)+at(`rotate(${angle} 99 122)`,face)+accessories(info)+mood
 return `<svg class="br-portrait" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">${view}</svg>`
}

const heart=`<svg width="14" height="14" viewBox="0 0 20 20" aria-hidden="true"><path fill="currentColor" d="M10 18 2.6 10.2Q-1.1 6.3 2.6 2.9Q6 .1 10 4.3Q14 .1 17.4 2.9Q21 6.3 17.4 10.2Z"/></svg>`
const pin=`<svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M8 14Q2 8.8 2.7 6a5.3 5.3 0 1 1 10.6 0Q14 9 8 14Z"/><circle cx="8" cy="6" r="1.8"/></svg>`
const arrow=`<svg class="br-arrow" width="13" height="16" viewBox="0 0 13 16" aria-hidden="true"><path d="m3 3 5 5-5 5" stroke="currentColor" fill="none" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`
function bondTag(v){
 const n=score(v),s=n>0?'+'+n:String(n)
 return `<span class="br-bond" data-bond="${n<0?'chill':n===0?'new':'warm'}" aria-label="好感度 ${s}" title="好感度 ${s}">${heart}${s}</span>`
}
export function branchSpeaker({id,slot,affinity=0,name,role='',text=''}){
 const look=branchLook(id,slot,role)
 return `<div class="br-speaker" style="--br-accent:${look.color}">
   <div class="br-print">${branchPortrait(id,slot,affinity,role)}</div>
   <div class="br-words"><div class="br-byline"><b>${esc(name)}</b>${bondTag(affinity)}</div>
   <div class="br-role">${esc(role)}</div><div class="br-quote">${esc(text)}</div></div>
 </div>`
}
export function branchCard({id,slot,affinity=0,name,role='',place='',phase=0}){
 const look=branchLook(id,slot,role),p=[0,1,2].includes(+phase)?+phase:0
 return `<button data-do="sideWho:${slot}" class="br-card" style="--br-accent:${look.color}" data-phase="${p}">
   <span class="br-picture">${branchPortrait(id,slot,affinity,role)}</span>
   <span class="br-person"><span class="br-byline"><b>${esc(name)}</b>${bondTag(affinity)}</span>
   <span class="br-role">${esc(role)}</span>
   <span class="br-place">${pin}${esc(place)}</span></span>
   <span class="br-access"><span>${['可接取','进行中','已完成'][p]}</span>${arrow}</span>
 </button>`
}

// Props on the actor's existing animated groups, never freestanding in the scene.
// Actors look towards local -Z. The head group follows both the walk and idle pose.
export function dressBranch(actor,id,slot,role=''){
 const {item,color,ink}=branchLook(id,slot,role)
 const main=colorInt(ink),accent=colorInt(color),dark=0x212939,cream=0xfff6df
 const upper=actor.upper,head=upper.children.find(p=>p.isGroup&&Math.abs(p.position.y-.666)<.01)
 const b=new Batch(),sides=[-1,1]
 const rod=(a,z,r,c)=>b.rod(a,z,r,r,c,8)
 const onHead=['phones','cap','band','star'].includes(item)
 if(item==='phones'){
   for(const s of sides){
     rod([s*.205,.062,0],[s*.20,.263,.025],.024,dark)
     rod([s*.20,.263,.025],[s*.117,.333,.025],.024,dark)
     b.cyl(s*.204,.013,0,.078,.078,.075,dark,14,0,0,PI/2)
     b.cyl(s*.244,.013,0,.064,.064,.025,main,14,0,0,PI/2)
     b.cyl(s*.258,.013,0,.042,.042,.011,accent,14,0,0,PI/2)
     b.box(s*.206,.028,-.066,.054,.055,.031,accent)
   }
   rod([-.12,.333,.025],[.12,.333,.025],.03,main)
 }else if(item==='cap'){
   b.ball(0,.212,.019,.241,.165,.245,main)
   b.cyl(0,.176,-.004,.228,.231,.057,main,16)
   b.cyl(0,.154,-.004,.232,.232,.014,accent,16)
   b.cyl(0,.146,-.188,.162,.171,.025,accent,16,.036)
   b.cyl(0,.376,.018,.032,.033,.017,accent,12)
   b.box(0,.247,-.218,.058,.06,.012,cream,0,0,PI/4)
 }else if(item==='band'){
   b.cyl(0,.127,.009,.239,.236,.074,main,16)
   b.cyl(0,.122,.009,.241,.239,.029,accent,16)
   b.box(-.092,.134,-.212,.019,.069,.028,cream,-.13,.413,-.33)
   b.box(-.059,.134,-.22,.019,.069,.028,cream,-.13,.313,-.33)
   rod([.179,.124,.052],[.263,-.034,.119],.033,main)
 }else if(item==='star'){
   b.local(-.16,.116,-.152,.63,()=>{
     b.cyl(0,0,0,.047,.047,.023,0xffcb46,10,PI/2)
     for(let j=0;j<5;j++){
       const a=j*PI*.4
       b.cyl(Math.sin(a)*.045,Math.cos(a)*.045,0,.002,.034,.063,0xffcb46,5,0,0,-a)
     }
     b.cyl(0,0,-.013,.019,.019,.014,cream,10,PI/2)
     rod([-.043,-.075,-.006],[.017,-.042,-.012],.009,accent)
   })
 }else if(item==='roll'){
   rod([-.175,-.116,.351],[-.354,.665,.256],.077,main)
   rod([-.347,.641,.258],[-.358,.689,.253],.084,dark)
   rod([-.358,.689,.253],[-.362,.706,.251],.066,cream)
   rod([-.318,.51,.274],[-.328,.552,.269],.08,accent)
   rod([-.18,.471,.261],[.175,.024,.145],.024,dark)
   rod([-.193,.51,-.099],[-.169,.398,-.138],.023,dark)
   rod([-.169,.398,-.138],[.11,.109,-.173],.022,dark)
   rod([.11,.109,-.173],[.186,.038,-.127],.022,dark)
   b.box(.033,.184,-.204,.058,.057,.011,accent,0,0,.72)
 }else if(item==='art'||item==='book'){
   const art=item==='art',j=art?0xd59151:main
   rod([-.18,.489,-.116],[-.117,.369,-.151],.023,dark)
   rod([-.117,.369,-.151],[.139,.062,-.194],.023,dark)
   rod([.162,.49,-.125],[.182,.094,-.153],.02,dark)
   b.box(.111,.157,-.205,.279,.345,.051,j,-.054,0,-.162)
   if(art){
     b.box(.115,.156,-.233,.244,.305,.009,cream,0,0,-.162)
     b.box(.147,.309,-.243,.082,.033,.018,dark,0,0,-.162)
     b.box(.101,.173,-.243,.087,.092,.008,main,0,0,-.934)
     b.cyl(.183,.231,-.243,.028,.028,.011,accent,12,PI/2)
   }else{
     b.box(.218,.144,-.239,.022,.343,.009,accent,0,0,-.162)
     for(let j=0;j<2;j++)b.box(.106,.239-.028*j,-.243,.141-.037*j,.012,.01,cream,0,0,-.162)
     b.box(.048,.113,-.24,.04,.04,.01,cream,0,0,PI/4)
   }
   rod([-.033,.06,-.233],[.018,.329,-.232],.009,0xee783e)
   b.box(.09,.032,-.232,.287,.086,.033,dark,-.054,0,-.162)
   b.box(.09,.049,-.254,.071,.04,.019,accent,-.054,0,-.162)
 }else if(item==='scarf'){
   b.ring(0,.488,-.001,.188,.071,main,PI/2,0,.063)
   b.ring(0,.469,-.002,.198,.065,main,PI/2,0,-.176)
   b.ring(0,.483,-.007,.237,.026,accent,PI/2,0,-.164)
   b.box(-.074,.309,-.215,.109,.347,.039,main,.066,0,-.268)
   for(let j=0;j<2;j++)b.box(-.109+j*.011,.176+j*.044,-.242,.11,.018,.015,accent,.058,0,-.269)
 }else if(item==='camera'||item==='press'){
   for(const s of sides)rod([s*.14,.524,-.118],[s*.018,.246,-.217],.014,item==='press'?main:dark)
   if(item==='camera'){
     b.box(0,.23,-.233,.269,.167,.094,dark)
     b.box(0,.278,-.238,.261,.047,.098,cream)
     b.box(.02,.324,-.25,.087,.039,.05,dark)
     b.cyl(.019,.219,-.286,.079,.079,.108,dark,16,PI/2)
     b.cyl(.019,.219,-.343,.068,.068,.011,accent,16,PI/2)
     b.cyl(.019,.219,-.35,.051,.051,.011,0x194062,16,PI/2)
     b.cyl(.044,.233,-.358,.012,.012,.004,cream,9,PI/2)
     b.box(-.099,.281,-.297,.037,.023,.011,main)
   }else{
     b.box(0,.174,-.231,.144,.164,.019,cream)
     b.box(0,.235,-.244,.134,.031,.012,main)
     b.box(.035,.168,-.244,.055,.066,.017,accent)
     b.box(0,.259,-.244,.059,.028,.018,dark)
     for(let j=0;j<3;j++)b.box(-.029,.187-j*.019,-.244,.055,.008,.012,0x627181)
     rod([-.145,.289,-.174],[-.152,.393,-.174],.01,0xff8539)
   }
 }
 const mesh=b.mesh(onHead&&head?head:upper,{cast:false})
 if(onHead&&!head)mesh.position.set(0,.666,-.024)
 return mesh
}

// The marker is painted only on a phase/relationship transition. Its texture
// and material follow the scene's normal resource-release path.
export function branchMarker(scene,actor,id,slot,name,role=''){
 const {color}=branchLook(id,slot,role)
 const tex=paint(512,160,()=>{})
 const sprite=new T.Sprite(new T.SpriteMaterial({map:tex,transparent:true,depthWrite:false,toneMapped:false}))
 let previous=''
 const repaint=(p,a)=>{
   const c=tex.image.getContext('2d'),status=p===2?'✓':p===1?'…':'!'
   const shade=p===2?'#96e6c7':p===1?'#ffcd53':color
   c.clearRect(0,0,512,160)
   c.fillStyle=shade
   c.beginPath();c.roundRect(5,4,502,126,54);c.fill()
   c.beginPath();c.moveTo(229,124);c.lineTo(256,157);c.lineTo(283,124);c.fill()
   c.fillStyle='#102636';c.beginPath();c.roundRect(11,10,490,114,50);c.fill()
   c.fillStyle=shade;c.beginPath();c.arc(70,67,43,0,2*PI);c.fill()
   c.textAlign='center';c.textBaseline='middle'
   c.font='900 65px "Microsoft YaHei", sans-serif';c.fillStyle='#14293a'
   c.fillText(status,70,p===1?57:66,76)
   c.font='bold 55px "Microsoft YaHei", sans-serif';c.fillStyle='#fff9e9'
   c.fillText(String(name),229,66,204)
   c.font='bold 39px "Microsoft YaHei", sans-serif';c.fillStyle=shade
   c.fillText(['支线','进行中','已完成'][p],412,66,136)
   if(a){
     c.beginPath();c.moveTo(111,45);c.bezierCurveTo(85,28,98,12,111,23);c.bezierCurveTo(124,12,137,28,111,45)
     c.fillStyle=a>0?'#ff8b98':'#a5b3da';c.strokeStyle='#132637';c.lineWidth=4;c.stroke();c.fill()
   }
   tex.needsUpdate=true
 }
 const update=(t=0,distance=0,phase=0,affinity=0,aerial=false)=>{
   const p=phase===2?2:phase===1?1:0,a=Math.sign(score(affinity))
   const visible=actor.root.visible&&!aerial&&distance<34
   sprite.visible=visible
   if(!visible)return
   const key=3*p+a
   if(previous!==key){repaint(p,a);previous=key}
   const width=Math.min(3.96,Math.max(1.44,1.26+distance*.133))
   sprite.material.opacity=Math.min(1,(34-distance)*.16666)
   sprite.scale.set(width,width*160/512,1)
   sprite.position.copy(actor.root.position)
   sprite.position.y+=2.32+(actor.body.scale.y-1)*1.4+Math.sin(t*2.3+slot*2.1)*.042+width*.097
 }
 scene.add(sprite)
 update()
 return {sprite,update}
}
