import {PI,clamp,rng} from './mesh.js'

export function arrange(level,physics){
 const {spec}=level,{style,mode}=spec
 const spots=[]
 function common(key,x,z,label,icon,rad){
   const a={key,x,z,label,icon,rad};spots.push(a);return a
 }
 if(level.floor===1)common('exit',0,9.67,'走出大楼','right',1.55)
 common('floors',spec.cabin.x,spec.cabin.b+.58,'电梯 · 楼层导览','right',1.997)
 common('floors',spec.cabin.x,spec.cabin.z,'选择目的楼层','right',1.782)
 for(const a of level.zones){
   const r=rng(a.variant)
   a.items=[];a.points=[];a.berths=[];a.pairs=[]
   const half=a.width/2,d=a.depth,k=a.type,s=a.side
   // Furniture is dimensioned in metres in each room's coordinate system.
   const world=(x,z)=>({x:a.x-z*s,z:a.z+x*s})
   function put(kind,x,z,w,l,h,config={}){
     const part={kind,x,z,w,l,h,...config}
     a.items.push(part)
     const p=world(x,z)
     if(!config.pass)physics.prop(p.x,p.z,l,w,h)
     return part
   }
   function point(key,x,z,label,icon,seat,rad=1.64){
     if(spec.id===53&&key==='course'){
       key=mode==='lab'?'study':'class'
       label=key==='study'?'入座 · 自习':'入座 · 上课'
     }
     const p=world(x,z)
     const sit=seat?{...world(seat[0],seat[1]),yaw:a.yaw+(seat[2]||0),zone:a,bed:seat[3]||false}:null
     const spot={key,...p,label,icon,seat:sit,rad,zone:a}
     a.points.push(spot);spots.push(spot)
     return spot
   }
   // Both seats and the visible tabletop use the same local-to-world transform.
   // Non-interactive seats stay available to students in the timetable.
   function pair(first,second,table,rise=0){
     function place([x,z,rotation=0]){
       return {...world(x,z),yaw:a.yaw+rotation,zone:a,rise}
     }
     const [tx,tz]=table
     a.pairs.push({first:place(first),second:place(second),table:world(tx,tz),type:k})
   }
   function bench(x,z,wide,setback,rise=0){
     const spread=clamp(wide*.228,.38,.496),side=Math.sign(x)||1
     const inner=[x-side*spread,z+setback],outer=[x+side*spread,z+setback]
     for(const seat of [inner,outer])put('seat',seat[0],seat[1],.49,.48,.921+rise,{rise})
     pair(inner,outer,[x,z],rise)
     return inner
   }
   function wallDesk(x,z,wide=1.1,display=false,rise=0){
     put(display?'monitor':'desk',x,z,wide,.58,(display?1.345:.823)+rise,{rise})
     put('seat',x,z+.553,.48,.474,.854+rise,{rise})
   }
   const band=half-.63
   if(k==='sleep'){
     const count=a.beds
     const bunks=a.berth==='bunk'||(a.berth==='mixed'&&a.index%2===1)||count>4&&d<6.367
     const twin=a.berth==='twin'&&(count===2||a.index%3===1)
     const layout=(a.berth==='mixed'||a.berth==='twin')&&count===4
     const leftCount=count===2&&bunks?1:Math.ceil(count/2)
     const rightCount=count-leftCount
     const set=[]
     if(twin||count<=2){
       for(let j=0;j<(bunks?1:count);j++){
         const x=(j%2?1:-1)*(half-.674)
         set.push([x,-d+1.334+Math.floor(j/2)*2.068,bunks?'bunk':'single'])
       }
     }else if(bunks){
       const n=Math.ceil(count/2)
       for(let j=0;j<n;j++)set.push([(j%2?1:-1)*(half-.663),-d+1.238+2.148*Math.floor(j/2),j===n-1&&count%2?'single':'bunk'])
     }else if(layout){
       set.push([half-.617,-d+1.197,'bunk'],[-half+.644,-d+1.198,'loft'],[-half+.644,-d+3.298,'loft'])
     }else{
       for(const side of [-1,1]){
         const n=side<0?leftCount:rightCount
         const gap=Math.min((d-.23)/n,2.17)
         for(let j=0;j<n;j++)set.push([side*(half-.638),-d+.214+gap*(j+.5),'loft',Math.min(1.996,gap-.079)])
       }
     }
     const myBed=set[a.index%set.length]
     for(const bed of set){
       const [x,z,type,len=spec.id===12?2.1:2.035]=bed
       const item=put(type,x,z,spec.id===12?.97:1.063,len,type==='single'?.73:2.433,{owner:myBed===bed,flip:x<0?1:-1})
       for(const upper of type==='bunk'?[false,true]:[type==='loft']){
         const height=upper?2.03:.736
         const windowDesk=spec.id!==12&&(bunks||twin||count===1)
         const access=world(x+item.flip*1.071,windowDesk&&z<-d+1.62?z+.851:z)
         a.berths.push({...world(x,z),index:a.berths.length,item,zone:a,upper,height,length:len,
           owner:myBed===bed&&(type!=='bunk'||!upper),yaw:a.yaw,rise:height-.897,bed:true,access})
       }
     }
     const [bx,bz,bt]=myBed
     const side=Math.sign(bx)
     const windowDesk=spec.id!==12&&(bunks||twin||count===1)
     const bedAccess=windowDesk&&bz<-d+1.62?bz+.851:bz
     const rest=point('bed',bx-side*1.071,bedAccess,'在床位休息','moon',[bx,bz,0,true],1.684)
     rest.seat.height=bt==='loft'?2.03:.736
     rest.seat.length=myBed[3]||(spec.id===12?2.1:2.035)
     const deskW=Math.min(1.14,half*2-2.432)
     if(spec.id===12&&bunks){
       for(const z of [-d+.711,-d+2.502])wallDesk(half-.724,z,1.048,z>-d+1)
     }else if(spec.id===12&&d>5.31&&half>2.12){
       for(const sign of [-1,1]){
         const x=sign*(half-.706)
         wallDesk(x,-d+3.098,1.116,sign===1)
       }
     }else if(bunks||twin||count===1){
       wallDesk(0,-d+.497,Math.max(1.05,deskW),a.index%2===0)
       if(half>=2.46)put('plant',-.863,-d+.404,.46,.429,.94)
     }
     point('study',windowDesk?-side*.296:0,-d+1.888,'寝室书桌 · 自习','book',null,1.19)
     const wardrobeX=-half+.527
     if(!set.some(b=>b[0]<0&&b[1]>-1.72))put('wardrobe',wardrobeX,-.547,.849,.744,2.171)
     point('wardrobe',-Math.min(1.01,half-1.301),-.876,'整理衣柜 · 换装','shirt',null,.994)
     point('bag',Math.min(1.09,half-1.31),-.951,'打开储物柜','bag',null,1.011)
   }else if(['class','computer','theatre','seminar','studio'].includes(k)){
     const elective=mode==='dept'||mode==='lab'||mode==='museum'||mode==='bell'
     const lesson=mode==='library'?'study':elective?'course':'class'
     const spotName=lesson==='study'?'自习':elective?'专业选修':'上课'
     const layout=(k==='seminar'||k==='studio')?'island':k==='computer'?'computer':'rows'
     if(a.exhibit){
       const w=clamp(half-.975,1.33,2.965)
       const rows=clamp(Math.floor((d-1.626)/2.184),1,4)
       const line=['screen','camera','chart','books'].includes(a.exhibit)
       for(let j=0;j<rows;j++)for(const sign of [-1,1]){
         const wide=line?w*.91:w
         const x=sign*(.814+wide*.5),z=-1.911-j*(d-2.21)/rows
         const display=j===0||j===rows-1&&!line
         put(display?'exhibit':line?'monitor':'desk',x,z,wide,.953,display?1.91:1.01)
         const chair=bench(x,z,wide,.829)
         if(!j)point(lesson,sign*.391,z+.794,'入座 · '+spotName,'cap',chair,1.496)
       }
     }else if(k==='seminar'&&half>3.96&&d>7.2&&(spec.id+a.variant)%3!==0){
       const side=half*.59
       const front=-d+2.856
       put('desk',0,front,side*2+.85,.817,.84)
       for(const u of [-1,1]){
         put('desk',u*side,(front-1.04)/2,.88,-front-1.906,.84)
         const n=clamp(Math.floor((-front-1.811)/1.31),2,6)
         for(let j=0;j<n;j++)put('seat',u*(side+.851),front+1+j*(-front-2)/n,.51,.5,.91,{angle:-u*PI/2})
         put('seat',u*.832,front+.867,.501,.502,.915)
         point(lesson,u*.84,front+1.715,'入座 · '+spotName,'cap',[u*.832,front+.867])
       }
       pair([-.832,front+.867],[.832,front+.867],[0,front])
     }else if(layout==='island'){
       const w=clamp(a.width*.251,1.323,2.171)
       for(let u of [-1,1]){
         const x=u*(.835+w/2)
         put(k==='studio'?'work':'desk',x,-d*.486,w,1.143,.877)
         put('seat',x,-d*.486+.961,.51,.495,.951)
         put('seat',x,-d*.486-.922,.51,.495,.916,{reverse:true})
         pair([x,-d*.486+.961],[x,-d*.486-.922,PI],[x,-d*.486])
       }
       point(lesson,0,-d*.412,'入座 · '+spotName,'cap',[-.835-w/2,-d*.486+.946])
       if(d>7.6)put('shelf',-half+.932,-d+.526,1.442,.562,2.106)
     }else{
       const n=clamp(Math.floor((d-1.761)/1.56),2,7),perSide=clamp(Math.floor((half-.839)/1.223),1,5)
       const gap=(d-2.292)/n,w=Math.min((half-.982)/perSide,1.497)
       for(let j=0;j<n;j++)for(const sign of [-1,1])for(let i=0;i<perSide;i++){
         const x=sign*(.687+w*(i+.5)),z=-1.739-j*gap
         const rise=k==='theatre'?(n-j-1)*.135:0
         if(rise&&i===0){
           const width=w*perSide+.09
           put('tier',sign*(.665+width/2),z+.297,width,gap-.007,rise,{pass:true})
         }
         let chair
         if(perSide===1){
           put(layout==='computer'?'monitor':'desk',x,z,w-.069,.58,(layout==='computer'?1.345:.823)+rise,{rise})
           chair=bench(x,z,w,.586,rise)
         }else{
           wallDesk(x,z,w-.106,layout==='computer',rise)
           chair=[x,z+.553]
           if(i%2===0&&i+1<perSide)pair(chair,[x+sign*w,z+.553],[x+sign*w*.5,z],rise)
         }
         if(i===0&&(j===0||j===n-1)){
           const place=point(lesson,sign*.343,z+.64,'入座 · '+spotName,'cap',chair,1.489)
           place.seat.rise=rise
         }
       }
     }
     put('podium',0,-d+.961,1.573,.629,1.046)
     if(a.width>7.307)put('plant',half-.517,-d+.589,.817,.736,1.422)
   }else if(k==='stall'||k==='store'||k==='coffee'){
     put(k,0,-d+.928,a.width-1.082,1.228,1.381)
     point(k==='stall'?'food':k==='store'?'shop':'coffee',0,-d+2.37,k==='stall'?'档口打饭':k==='store'?'挑选商品':'买杯咖啡',k==='stall'?'food':k==='store'?'bag':'coffee',null,2.113)
     if(k==='store'){
       for(const u of [-1,1])put('goods',u*(half-1.05),-2.237,1.519,.732,1.875)
     }else {
       const tw=clamp(half*.51,1.188,1.843)
       for(const u of [-1,1]){
         const x=u*(half*.54)
         put('cafeTable',x,-2.279,tw,.813,.817)
         const chair=bench(x,-2.279,tw,.792)
         if(k==='stall')point('table',u*.386,-1.395,'坐下吃饭','food',chair,1.371)
       }
     }
   }else if(k==='show'||k==='tower'){
     put('model',0,-d*.604,Math.min(4,a.width-2.158),Math.min(2.72,d*.303),1.021)
     point(k==='tower'?'observatory':'course',0,-d*.284,k==='tower'?'登塔俯瞰校园':'地标研修','star',null,1.484)
     for(const u of [-1,1])put('plant',u*band,-d+.79,.616,.618,1.43)
   }else if(k==='pantry'){
     put('pantry',0,-d+.721,a.width-1,.93,2.067)
     point('water',0,-d+1.946,'接一杯水','coffee',null,1.593)
     put('plant',band,-1.17,.472,.484,1.367)
   }else if(k==='common'||k==='wash'||k==='lounge'){
     if(k==='wash'){
       const cnt=clamp(Math.floor((a.width-1.147)/1.04),2,6)
       for(let i=0;i<cnt;i++)put('wash',i*1.002-(cnt-1)*.501,-d+.689,.957,.91,1.152)
       point('laundry',0,-d+1.95,'使用洗衣机','shirt',null,1.751)
     }else{
       put('sofa',0,-d+.936,Math.min(a.width-1.085,3.21),1.073,.947)
       put('plant',band,-d+.841,.472,.484,1.367)
       point('relax',0,-d+2.134,'在沙发上小憩','leaf',null,1.75)
     }
     for(let u of [-1,1])put('shelf',u*(half-.779),-.636,1.173,.631,1.523)
   }else{
     const food=k==='dining',compact=k==='shelf'||k==='archive'
     if(!food){
       const n=clamp(Math.floor((a.width-.835)/1.965),1,7)
       for(let j=0;j<n;j++)put('shelf',1.86*(j-(n-1)*.5),-d+.434,1.838,.592,2.348)
     }
     for(const u of [-1,1]){
       const tw=clamp(half-1.293,1.123,2.536)
       if(compact&&u>0){
         for(let i=0;i<Math.max(1,Math.floor((d-2)/1.816));i++)
           put('shelf',u*(.871+tw/2),-1.8-i*1.816,tw,.591,2.065)
         continue
       }
       const count=clamp(Math.floor((d-1.457)/(food?2.131:1.73)),2,5)
       for(let i=0;i<count;i++){
         const x=u*(.744+tw/2),z=-1.823-i*(d-2.627)/count
         put(food?'cafeTable':k==='team'?'monitor':'reading',x,z,tw,.744,.88)
         const chair=bench(x,z,tw,.709)
         point(food?'table':'study',u*.326,z+.691,food?'坐下吃饭':'在这里自习',food?'food':'book',chair,1.426)
       }
     }
   }
   if(k==='dining')point('food',0,-d+1.129,'自助点餐','food',null,1.443)
 }
 return spots
}
