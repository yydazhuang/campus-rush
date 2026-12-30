export const places = {
  hall:   {x:0,z:-6.4, name:'致远楼', icon:'cap', label:'去上课',color:'#ffbc38', sub:'课程与学分'},
  food:   {x:60,z:-4, name:'一食堂', icon:'food',label:'去吃饭',color:'#ff8656',sub:'补充饱腹'},
  club:   {x:62,z:28,name:'社团广场',icon:'users',label:'参加活动',color:'#c190ff',sub:'结识同学'},
  cafe:   {x:-13.4,z:27,name:'半日咖啡',icon:'coffee',label:'进入咖啡店',color:'#55e2bb',sub:'兼职与咖啡'},
  gym:    {x:-59,z:31,name:'西区球场',icon:'ball',label:'投篮挑战',color:'#fa9658',sub:'篮球与人气'},
  library:{x:-56,z:-11,name:'图书馆',icon:'book',label:'去自习',color:'#6bbdff',sub:'自习与学分'},
  lake:   {x:47,z:-42,name:'明镜湖',icon:'leaf',label:'湖边休息',color:'#4adeac',sub:'恢复精力'},
  shop:   {x:63,z:54,name:'校园超市',icon:'bag',label:'去购物',color:'#fd94b5',sub:'零食与饮料'},
  dorm:   {x:15.8,z:39,name:'青禾宿舍',icon:'home',label:'回宿舍',color:'#62c9ff',sub:'休息与换装'},
  gate:   {x:0,z:81,name:'南校门',icon:'flag',label:'查看骑行赛',color:'#e9e9fb',sub:'校园计时赛'},
  lab:    {x:-60,z:-48,name:'新工科楼',icon:'star',label:'去工坊',color:'#82cafa',sub:'飞行展与自习'},
  science:{x:-25,z:-34,name:'理学楼',icon:'cap',label:'科学教室',color:'#f7be70',sub:'随堂测验'},
  lit:    {x:23,z:-34,name:'文学院',icon:'book',label:'求是讲堂',color:'#ace2c4',sub:'文学自习'},
  intl:   {x:-20,z:76,name:'留学生公寓',icon:'home',label:'进入公寓',color:'#74c9ff',sub:'交流与休息'},
  dorm2:  {x:63,z:78,name:'青禾二舍',icon:'home',label:'进入宿舍',color:'#7bc7fb',sub:'休息与换装'},
  ring:   {x:0,z:-53,name:'学术环',icon:'star',label:'参观设计展','color':'#ff8865',sub:'创新建筑群与红鸟'}
}
export const missions = [
  ['hall','开学第一课','前往致远楼，参加第一堂课'],
  ['food','干饭时间','到一食堂吃一顿午饭'],
  ['club','社团招新','在社团广场加入一个社团'],
  ['cafe','赚取零花钱','在半日咖啡接单并完成配送'],
  ['gym','球场新星','在西区球场命中一次投篮'],
  ['library','图书馆打卡','到图书馆完成一次自习'],
  ['lake','忙里偷闲','去明镜湖畔放松一下'],
  ['dorm','充实的一天','回青禾宿舍，睡到第二天']
]
export const days=['周一','周二','周三','周四','周五','周六','周日']
export const courses=[
  ['高等数学','函数 f(x) = x² 在 x = 3 处的导数是多少？',['3','6','9'],1,'求导得到 f′(x) = 2x，代入 3 即可。'],
  ['综合英语','Which word means “校园”？',['Campus','Course','College'],0,'Campus 指学校的校园、校区。'],
  ['中国文学','“落霞与孤鹜齐飞，秋水共长天一色”出自哪篇作品？',['岳阳楼记','赤壁赋','滕王阁序'],2,'这是王勃在《滕王阁序》中描写的江上秋景。'],
  ['基础物理','不计空气阻力，物体自由下落时哪一项保持不变？',['高度','加速度','速度'],1,'在近地面的自由落体运动中，重力加速度近似恒定。'],
  ['程序设计','一个字节通常包含多少个比特？',['8','16','32'],0,'1 byte = 8 bits。'],
  ['音乐鉴赏','标准钢琴共有多少个琴键？',['72','80','88'],2,'标准钢琴有 52 个白键和 36 个黑键。'],
  ['通识选修','下列哪颗行星距离太阳最近？',['水星','地球','金星'],0,'水星的公转周期也最短，约为 88 个地球日。']
]
export const xRoad=[-40,0,40], zRoad=[-43,8,61]
export const bounds={x:460,n:-460,s:460}
export const hhmm = t=> String(Math.floor(t/60)%24).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0')
export const weekday = day=>days[(day-1)%7]
export const areas = (x,z)=>{
  for(const p of Object.values(places)) if(Math.hypot(x-p.x,z-p.z)<9) return p.name
  if(z>69) return '南门广场'
  if(z<-28 && x>38) return '明镜湖畔'
  if(z<-26) return '求知路'
  if(Math.abs(z-8)<6) return '学府路'
  if(Math.abs(z-61)<6) return '南苑路'
  if(x<-45) return '西区运动场'
  if(x<-27) return '书香路'
  if(x>44) return '东苑生活区'
  if(x>28) return '青禾路'
  if(z<0) return '钟楼广场'
  return '银杏大道'
}
