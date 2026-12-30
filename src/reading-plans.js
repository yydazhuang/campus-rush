// Calibrated public-space diagrams. Dimensions below are game metres. They
// preserve programme, adjacency and building character, not survey coordinates.
export const readingSites=[0,1,2,3,5,9,12,14,15,17,24,25,27,29,32,33,34,36,37,38,39,46,50]
export const residenceSites=[5,12,24]
export function specialLayout(spec){
 if(spec.mode==='dorm'&&spec.door.primary&&residenceSites.includes(spec.id))return '书院分区'
 if(!spec.ref||!readingSites.includes(spec.id))return ''
 if([0,5,17].includes(spec.id))return spec.door.relatedLibrary?'阅览分区':''
 if(spec.id===15)return spec.door.primary?'阅览分区':''
 if(![2,24,29,32,33,46,50].includes(spec.id)||spec.kind==='landmark')return '阅览分区'
 return ''
}
export function readingPlan(spec,n,corridors,zones,sections){
 if(!specialLayout(spec))return
 const id=spec.id
 corridors.length=1;zones.length=0;sections.length=0
 let z=0
 function cross(l,r,d){
   sections.push(z-d/2);corridors.push({l,r,t:z-d,b:z,what:'link'});z-=d
 }
 function wing(start,end,x,w,left,right){
   const i=corridors.length
   corridors.push({l:x-w/2,r:x+w/2,t:end,b:start,what:'corridor'})
   for(const [s,roomList] of [[-1,left],[1,right]]){
     let b=start
     for(const data of roomList){
       const [u,D,program,caption]=data
       const t=b-(start-end)*u,face=x+s*w/2,outer=face+s*D
       if(program)zones.push({l:Math.min(face,outer),r:Math.max(face,outer),i,j:zones.length,
         t,b,x:face,depth:D,side:s,skin:true,aisle:x,program,caption,what:'room'})
       b=t
     }
   }
 }
 const room=(use,depth,title)=>[[1,depth,use,title]]
 const two=(a,b,d=8)=>[[.5,d,a],[.5,d,b]]
 const small=n%2===0
 if(spec.mode==='dorm'){
   // Proportions are adapted for third-person navigation and do not
   // identify any real room. A shared bay has its own physical doorway.
   const rooms=(count,depth,others={})=>Array.from({length:count},(_,i)=>[1/count,depth,...(others[i]||['sleep'])])
   if(id===12){
     cross(-16.5,16.5,5)
     for(const sign of [-1,1]){
       const shared={2:['common','楼层客厅'],4:['pantry','茶水间'],7:['wash','洗衣间']}
       const outside=rooms(9,5.7),inside=rooms(9,5.81,shared)
       if(n===1)inside[3]=[1/9,5.81,'pantry','共享厨房']
       wing(z,-45.5,sign*15,3,sign<0?outside:inside,sign<0?inside:outside)
     }
     z=-45.5;cross(-16.5,16.5,4.57)
   }else if(id===5){
     cross(-12.65,12.65,4.49)
     wing(z,-36.3,-11.2,2.9,rooms(7,5.163),rooms(7,4.831,{1:['common','楼层客厅'],2:['pantry','共享厨房'],5:['wash']}))
     wing(z,small?-27.5:-31.2,11.2,2.9,rooms(small?5:6,5.341,n===3?{3:['common','活动室']}:{}),rooms(small?5:6,5.159))
     for(const a of zones)if(a.program==='sleep'&&(a.j+n)%7===0){a.beds=1;a.berth='single'}
   }else{
     cross(-13.49,13.49,4.26)
     wing(z,-26.5,-12,2.98,rooms(5,5.762),rooms(5,5.153,{2:['pantry','公共茶水间'],4:['common','书院客厅']}))
     wing(z,-26.5,12,2.98,rooms(5,5.471,{3:['pantry','公共茶水间']}),rooms(5,5.817))
     z=-26.5;cross(-13.49,13.49,4.36)
     wing(z,-44.61,small?-12:12,2.98,rooms(3,5.358,{1:['wash']}),rooms(3,5.704,{2:['common','共享自习厅']}))
   }
   return
 }
 if(id===0){
   // Western stacks and an enlarged second-floor catalog hall.
   cross(-20,19,n===2?9.6:5.34)
   wing(z,-31,-17.5,5,room('shelf',9,'西侧书库'),two('reading','team',8.8))
   wing(z,-31,8.5,5,two(n===2?'computer':'team','reading',8),room(n===1?'reading':'shelf',10,n===1?'阅报室':'开架阅览'))
   z=-31;cross(-20,11,5)
   wing(z,-53,-4,5,room(n===1?'archive':'reading',12,n===1?'新书编目':'北翼阅览'),two('team','reading',9))
   return
 }
 if(id===1){
   cross(-6,12.5,4.6)
   wing(z,-25,5,4,room('archive',10.55,'旧馆书房'),two('reading','team',8.61))
   z=-25;cross(-14.17,7,5.323)
   wing(z,-56,-11.8,4.74,room('shelf',8.296,'新馆开架区'),two('reading','computer',10.45))
   return
 }
 if(id===2){
   cross(-14,14,5)
   wing(z,-23,-11.5,5,room('reading',11.7,'科技阅览'),n===1?[[.5,7,'team','卡座学习'],[.5,7,'coffee','咖啡角']]:two('reading','team',7))
   wing(z,-23,11.5,5,two('shelf','archive',8.1),room(n===1?'studio':'reading',9.8,n===1?'建筑制图':'综合阅读'))
   z=-23;cross(-14,14,5)
   wing(z,-37,0,5,room('reading',10,'单人阅览'),room('reading',10,'综合自习'))
   return
 }
 if(id===3){
   cross(-5,5,6)
   wing(z,-36,0,5,[[.35,12,n===1?'show':'archive',n===1?'文化展厅':'特藏书室'],[.65,12,'reading','日新书斋']],
    [[.41,9.18,n===1?'computer':'team',n===1?'新技术体验':'研究厢'],[.59,10.9,'reading','春水阅读']])
   return
 }
 if(id===5){
   // Map G, 1 ... 6 onto the game's continuous 1 ... 7.
   if(n>5){
     cross(-7,9,4.532)
     wing(z,-32,1,4.13,room('shelf',8,'旧翼开架'),two('reading','archive',9.673))
   }else{
     cross(-11.25,16.85,n===1?7.868:4.28)
     wing(z,-27,-9.1,4.3,two('reading','shelf',9.25),room('team',8,'旧翼研习'))
     wing(z,-31,14.6,4.5,room('reading',8,'新翼阅览'),two(n===1?'computer':'shelf','team',8.544))
   }
   return
 }
 if(id===9){
   cross(-18,16,6.4)
   wing(z,-30,-12,5,room(n===3?'reading':'archive',9.324,n===3?'西区自习室':'人文阅览'),two('shelf','reading',7.83))
   wing(z,-30,13.5,5,two('reading','team',6.8),room('archive',8.32,'专题研习'))
   z=-30;cross(-14.5,16,4.7)
   if(n<3)wing(z,-47,5,4.25,room('reading',9.47,'古籍研读'),room('team',7.5))
   return
 }
 if(id===14){
   cross(-22.5,22.5,4.465)
   for(const u of [-1,1])wing(z,-19,u*20,5,room('reading',8.87),room('shelf',8.763))
   wing(z,-19,0,5,room('lounge',5.955,'中庭会客'),room('team',5.931,'共享研讨'))
   z=-19;cross(-22.5,22.5,6.11)
   wing(z,-44,-12.86,4.55,two('archive','team',8),room('reading',8.77,'海洋文献'))
   wing(z,-44,12.86,4.55,room('shelf',8.27),two('reading','archive',10.111))
   return
 }
 if(id===15){
   cross(-16.21,14.38,7.2)
   wing(z,-33,-13.61,5.2,room(n===3?'archive':'reading',11.3,n===3?'珞珈文库':n===1?'学习共享区':'文科阅览'),two('shelf','team',7.91))
   wing(z,-33,12,4.76,two('computer','reading',7.31),room('reading',10.832,n===4?'理科外文阅览':'理科阅览'))
   z=-33;cross(-16.21,14.38,4.45)
   if(n<=4)wing(z,-51,0,4.21,room('team',7.2),room('shelf',8))
   return
 }
 if(id===17){
   cross(-6,6,n===2?8:5)
   wing(z,-24,0,5.5,n===1?two('reading','archive',12.6):room(n===2?'reading':'show',n===2?12.6:6.71,n===2?'西阅览室':'校史展室'),
    n===1?two('seminar','show',12.6):room(n===2?'reading':'archive',n===2?12.6:6.71,n===2?'东阅览室':'历史档案'))
   if(n===1)zones[0].caption='阅报室'
   return
 }
 if(id===29){
   cross(-17,13,small?6:4.25)
   wing(z,-29,-14.5,5,two('reading','archive',10),room('shelf',8.864,'开架借阅'))
   wing(z,-29,10.5,5,room('reading',9.53,'工科阅览'),two('team','computer',9.512))
   z=-29;cross(-17,13,4.68)
   wing(z,-53,-7.64,4.81,two('shelf','reading',9),room(small?'team':'reading',10.254))
   return
 }
 if(id===38){
   cross(-12.9,10.9,n===1?8:4.102)
   wing(z,-35,-10.44,4.92,room('reading',11.379,n<3?'开放学习':'安静阅读'),two('team','team',6.369))
   wing(z,-35,8.79,4.22,two('shelf','reading',6.402),room(n<3?'computer':'archive',8.769))
   z=-35;cross(-12.9,10.9,4.181)
   return
 }
 if(id===50){
   const west=['综合阅览','英才书苑','社科图书','科技图书','外文期刊','数学阅览'][n-1]
   cross(-14.33,n===6?2.85:14.33,4.925)
   wing(z,-29.8,-12,4.66,room('reading',9.4,west),n===5?room('archive',9.4,'特藏书库'):two(n===4?'archive':'shelf','team',7.29))
   if(n<6)wing(z,-29.8,12,4.66,room('shelf',7.29),room('reading',9.4,n===3?'社科借阅':n===4?'科技借阅':'东侧阅览'))
   return
 }
 if(id===24){
   // Main library. Stepped pair of study wings with cross-gallery, compact upper lounge.
   if(n===6){
     cross(-7,15,6)
     wing(z,-23,5,5,room('reading',8,'开放研习'),two('team','lounge',9))
     return
   }
   cross(-21,15,7.6)
   wing(z,-26,-15,5,room('reading',11.7,'临窗阅览'),[[.68,8.9,n===1?'computer':'shelf','开放研习'],[.32,8.9,'team']])
   wing(z,-26,10,4.6,two('reading','team',7.7),room(n===1?'archive':'reading',10.37,n===1?'密集书库':'采光阅览'))
   z=-26;cross(-17.5,24.25,5.72)
   wing(z,-49,18.43,5.57,room('reading',10.64,'共享学习区'),small?room('shelf',7.62):two('team','reading',8))
   if(n<=3)wing(z,-45,-13.581,4.1,two('archive','reading',11),room('team',6.1))
   return
 }
 if(id===12){
   cross(-15,15,4.72)
   wing(z,-35,-12,4.75,room(n<=2?'computer':'shelf',7.77,n<=2?'数字体验室':'开架图书'),[[.44,7.2,n<=2?'show':'reading'],[.31,7.2,'team'],[.25,7.2,'team']])
   wing(z,-35,12,4.75,two(n<=2?'show':'archive',n<=2?'team':'studio',7.8),room('reading',9.691,'新刊与阅览'))
   z=-35;cross(-14.375,14.375,5.693)
 }else if(id===25){
   cross(-17.24,15,5)
   wing(z,-22,-14,5,two('archive','reading',8.332),room('reading',13.312,'中文阅览'))
   wing(z,-22,12.8,4.4,[],room(small?'team':'computer',7.163))
   z=-22;cross(-16.5,15,4.578)
   wing(z,-48,9.865,4.1,room('shelf',12.85),two('team','reading',7.56))
 }else if(id===27){
   cross(-16,16,5.278)
   wing(z,-22,-12,3.423,room('reading',8.49,'中文社科阅览'),room('shelf',7.987,'书刊区'))
   wing(z,-22,11,3.19,two('archive','team',7.42),room('reading',9.23,'临窗阅览'))
   z=-22;cross(-13.7115,12.595,3.34)
 }else if(id===37){
   cross(-12,13,n===1?9:4.45)
   wing(z,-32,-9.19,4.5,two('team','archive',9.233),n===1?room('computer',6.7,'自助借还'):room('reading',6.7))
   wing(z,-32,9.11,4.5,two('reading','computer',6.63),room(n===1?'lounge':'shelf',10.56))
   z=-32;cross(-11.44,11.36,4.492)
 }else if(id===32){
   cross(-12.4,14,6)
   wing(z,-26,-9.425,4.62,room('reading',9.62,'阶梯阅读'),two('team','computer',6.24))
   wing(z,-26,10.313,4.717,[],room(n===1?'theatre':'reading',8.32,n===1?'放映厅':'安静研读'))
   z=-26;cross(-11.735,12.6715,4.947)
   wing(z,-46,2,5,two('reading','shelf',9),room('archive',11))
 }else{
   const map={
     33:[10.912,4.6,21.721,17.063,4.68,'reading','team','computer','reading'],
     34:[15.286,3.696,22.916,19.776,3.791,'reading','team','shelf','reading'],
     36:[13.193,5.526,17.827,22.243,5.204,'studio','computer','team','reading'],
     39:[11.682,5.871,18.352,15.696,6.882,'shelf','reading','team','shelf'],
     46:[15.612,4.031,27.334,14.059,4.235,'theatre','reading','lounge','shelf']
   }
   const [x,w,l,d,g,p,q,u,v]=map[id]
   cross(-x-w/2,x+w/2,g)
   wing(z,z-l,-x,w,id===36&&n===6?room('lounge',9.34,'天窗共享空间'):room(n===3&&id===33?'theatre':p,9.34),two(q,u,7))
   wing(z,z-l,x,w,two(v,q,7),room('reading',8.61))
   z-=l;cross(-x-w/2,x+w/2,w)
   const a=id===34?x:id===39?0:-x*.45
   wing(z,z-d,a,w,two('shelf','team'),room(small?'archive':v,9.753))
   if(id===36||id===46)wing(z,z-d,x,w,[],two('reading','team',7))
 }
}
