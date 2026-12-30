import * as T from 'three'
import {PI,TAU,group,clamp,dist,rng,sign,paint,V,Batch,blobShadow,cityMat} from './mesh.js'
import {places,courses,days} from './data.js'
import {potatoTower} from './clocktower.js'

export const roomSpecs={
  museum:['校园展厅','校园展厅','看展',22,21,0],
  studio:['专业实验楼','专业实训室','选修',22,21,0],
  hall:['致远楼','101 大教室','上课',22,22,0],
  dorm:['青禾宿舍','306 四人寝','休息',13,16,-PI/2],
  food:['一食堂','风味餐厅','打饭',26,23,0],
  library:['图书馆','昆仑阅览室','自习',23,22,0],
  cafe:['半日咖啡','咖啡吧台','接单',17,17,PI/2],
  shop:['校园超市','地球oline便利店','购物',17,19,0],
  lab:['新工科楼','飞行工坊','参观',24,22,0],
  science:['理学楼','204 科学教室','上课',22,22,PI],
  lit:['文学院','求是讲堂','自习',23,22,PI],
  intl:['留学生公寓','501 交流宿舍','休息',13,16,0],
  dorm2:['青禾二舍','208 四人寝','休息',13,16,0]
}
export const roomAt=id=>roomSpecs[id]||null
export const activity=id=>({science:'hall',lit:'library',intl:'dorm',dorm2:'dorm'})[id]||id
export const doorOutside=id=>{
  const angle=roomSpecs[id][5],p=places[id]
  return {x:p.x+Math.sin(angle)*1.35,z:p.z+Math.cos(angle)*1.35,yaw:angle+PI}
}
export function crossing(p,dx,dz){
  for(const id of Object.keys(roomSpecs)){
    if(!places[id])continue
    const door=places[id],a=roomSpecs[id][5],sn=Math.sin(a),cs=Math.cos(a)
    const d=(p.x-door.x)*sn+(p.z-door.z)*cs,across=(p.x-door.x)*cs-(p.z-door.z)*sn
    if(d<.02&&d>-2.75&&Math.abs(across)<1.69&&dx*sn+dz*cs<-.6)return id
  }
}
const wood=0xb66b3e,oak=0xe3a86b,light=0xf7d5a0,cream=0xfff4d7,black=0x233044,
  metal=0x384554,green=0x19524e,blue=0x286997,red=0xcb5035,sea=0x268675
const palette=[0x218f96,0xdd5e3d,0xfcaf39,0x316994,0x324060,0xf5e8bc,0x8db092]
const bright=new T.MeshBasicMaterial({vertexColors:true})
export function makeRoom(id,ctx=null){
  const [base,defaultName,verb,w,d]=roomSpecs[id],kind=activity(id),half=w/2,depth=d/2
  const building=ctx?.door.name||base,name=ctx?ctx.floor+'F · '+ctx.roomName:defaultName
  const campus=ctx?.plan,subject=campus?.academic,school=campus?.school.school
  const elective=ctx&&['dept','lab','landmark','bell'].includes(ctx.door.kind)
  const classroom=kind==='hall',cafe=kind==='cafe',bedroom=kind==='dorm',food=kind==='food'
  const color=({food:0xd1502c,library:0x244447,dorm:0x2e7694,lab:0x245288,cafe:0x883b24,shop:0x128672,hall:0x146962,museum:0x175271,studio:0x4c5076})[kind]
  const scene=new T.Scene(),b=new Batch(),lightBox=new Batch(),r=rng(789+id.length+(ctx?campus.id*53+ctx.door.i*41+ctx.floor*31:0))
  let blanket,projector,currentDay=0
  const obstacles=[],spots=[],students=[],seats=[],rotors=[]
  const H=bedroom?4.05:cafe?4.6:kind==='lab'?7.3:5.8
  const daylight=new T.HemisphereLight(0xfff9ed,0xffdfc0,1.63)
  scene.background=new T.Color(0xbde2f4)
  const sun=new T.DirectionalLight(0xffecd0,1.91)
  sun.position.set(-10,13,6);sun.castShadow=true
  sun.shadow.mapSize.set(1024,1024)
  Object.assign(sun.shadow.camera,{left:-17,right:17,top:17,bottom:-17,near:.1,far:56})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.bias=-.00027;sun.shadow.normalBias=.012
  const fill=new T.DirectionalLight(0xdfecff,.85)
  fill.position.set(4,6,-5)
  scene.add(daylight,sun,fill)
  function block(x,z,width,length,h=1){
    obstacles.push({x,z,w:width,d:length,h,l:x-width/2,r:x+width/2,f:z-length/2,b:z+length/2})
  }
  function spot(key,x,z,label,icon,rad=2.15,seat=null){
    const p={key,x,z,label,name:label,icon,rad,seat}
    spots.push(p);return p
  }
  function text(x,y,z,width,height,txt,bg,fg='#fff9dc',ry=0,font){
    return sign(scene,x,y,z,width,height,ry,txt,fg,bg,font)
  }
  function shadow(x,z,width,length,opacity=.28){
    const m=blobShadow(scene,width,length,opacity);m.position.set(x,.022,z)
  }
  function plant(x,z,size=1){
    const h=size*.54
    b.cyl(x,h/2,z,size*.32,size*.223,h,0xe5d3b6,12)
    b.cyl(x,h,z,size*.348,size*.335,.085,cream,12)
    for(let i=0;i<12;i++){
      const a=r(0,TAU),top=[x+Math.sin(a)*size*r(.2,.58),h+r(.41,1.3)*size,z+Math.cos(a)*size*r(.2,.58)]
      b.rod([x,h,z],top,.018,.025,0x316237)
      b.blob(...top,.18*size,.38*size,.123*size,i%2?0x348553:0x629d42,.58,a,.06)
    }
    shadow(x,z,size*1.5,size*1.5)
    block(x,z,.59*size,.59*size,1.19)
  }
  function student(x,z,variant,angle=0,sitting=true){
    students.push({x,z,yaw:angle,sitting})
  }
  function bench(x,z,width,c=wood){
    b.box(x,.48,z,width,.097,.483,c)
    b.box(x,.794,z+.222,width,.22,.068,c)
    for(const s of [-1,1]){
      b.box(x+s*width*.402,.27,z,.053,.49,.295,metal)
      b.box(x+s*width*.402,.666,z+.23,.054,.47,.058,metal)
    }
  }
  function desk(x,z,width,length=.65,c=oak){
    b.box(x,.809,z,width,.092,length,c)
    b.box(x,.726,z,width-.047,.091,length-.06,wood)
    for(const s of [-1,1]){
      b.box(x+s*(width/2-.13),.374,z,.081,.74,length*.81,metal)
      b.box(x+s*(width/2-.13),.056,z,.13,.085,length*.91,black)
    }
    block(x,z,width,length,.97)
    shadow(x,z,width*1.5,length*2.95,.24)
  }
  function book(x,z,qty=1,y=.885){
    for(let j=0;j<qty;j++){
      const c=palette[Math.floor(r(0,palette.length))]
      b.box(x,y+.055*j,z,.35,.051,.267,c,0,j*.098)
      b.box(x,y+.055*j,z,.355,.033,.239,cream,0,j*.098)
    }
  }
  function notebook(x,z){
    b.box(x,.868,z,.448,.026,.303,0xfef7e8,0,-.08)
    b.box(x,.886,z,.009,.005,.29,wood,0,-.08)
    b.box(x+.156,.891,z,.014,.014,.23,0x4775a5,0,-.4)
  }
  function cup(x,z,c=sea,y=.86){
    b.cyl(x,y+.12,z,.09,.07,.24,c)
    b.cyl(x,y+.25,z,.092,.094,.032,cream)
  }
  function monitor(x,z,y=.86){
    b.box(x,y+.026,z,.33,.042,.19,black)
    b.box(x,y+.163,z,.086,.326,.059,metal)
    b.box(x,y+.4,z,.78,.466,.052,black)
    lightBox.box(x,y+.403,z+.029,.712,.394,.009,0x22536b)
    for(let i=0;i<4;i++)lightBox.box(x-.152,y+.537-i*.07,z+.04,r(.11,.29),.016,.009,0x70dbc4)
    b.box(x,y+.025,z+.23,.45,.027,.157,black)
  }
  function plate(x,z,n=1,y=.872){
    b.box(x,y,z,.66,.04,.422,0xc5cac7)
    b.cyl(x-.114,y+.057,z,.157,.12,.069,0xf8f0da,12)
    b.ball(x-.114,y+.095,z,.143,.095,.151,0xfff8df)
    for(let k=0;k<8;k++)b.blob(x+r(.054,.231),y+.076,z+r(-.109,.113),.066,.056,.066,k%3?(n===1?0xb65623:0xe04f23):0x77aa35)
    for(const a of [0,1])b.box(x,y+.041,z+.166+a*.021,.375,.012,.012,0x734222)
  }
  function shelf(x,z,width,levels=5,products=false){
    const h=.37+levels*.454
    b.box(x,h*.5,z,width,h,.42,wood)
    for(let j=0;j<levels;j++){
      const y=.35+j*.454
      b.box(x,y,z+.16,width,.059,.468,light)
      for(let i=0;i<Math.floor(width/.148)-1;i++){
        const x0=x-width/2+.147+i*.148,c=palette[Math.floor(r(0,7))]
        if(products){
          b.cyl(x0,y+.156,z+.244,.064,.061,.24,c)
          b.cyl(x0,y+.295,z+.244,.036,.063,.058,c)
          b.cyl(x0,y+.321,z+.244,.037,.036,.03,cream)
          b.cyl(x0,y+.16,z+.244,.066,.066,.068,cream)
        }else{
          b.box(x0,y+.214,z+.23,.137,r(.27,.36),.241,c)
          b.box(x0,y+.15,z+.354,.099,.02,.009,light)
        }
      }
    }
    block(x,z+.073,width,.67,h)
  }
  // Wood planks, terrazzo and plaster, with actual openings onto a planted courtyard.
  const planks=bedroom||cafe||kind==='library'
  for(let i=0;i<d*(planks?2:1);i++) {
    const width=planks?2.25:1,height=planks?.5:1
    for(let x=-half-(planks?i%2*1.1:0);x<half;x+=width)
      b.box(x+width*.5,-.044,-depth+(i+.5)*height,width-.009,.089,height-.01,planks?(r()>.5?0xdaab7c:0xe5ba86):(r()>.5?0xe5ded0:0xebe3d8))
  }
  b.box(0,-.089,0,w+.1,.13,d+.1,0x9c9384)
  const shell=new Batch()
  shell.box(0,H+.12,0,w+.55,.24,d+.58,0xfef6e5)
  for(const s of [-1,1]){
    const z=s*depth
    if(s<0)shell.box(0,H/2,z,w+.22,H,.2,0xfff2d6)
    else{
      for(const k of [-1,1])shell.box(k*(half/2+.77),H/2,z,half-1.54,H,.24,0xfbf0df)
      shell.box(0,(H+3.15)/2,z,3.13,H-3.15,.24,cream)
    }
    for(const u of [-1,1]){
      b.box(u*(half*.5+.84),.54,z-s*.126,half-1.6,1.09,.073,planks?wood:color)
      b.box(u*(half*.5+.84),1.094,z-s*.126,half-1.56,.069,.117,planks?oak:light)
    }
    const x=s*half,base=.92,top=H-.64
    shell.box(x,base/2,0,.22,base,d,cream)
    shell.box(x,H-.31,0,.22,.65,d,cream)
    b.box(x-s*.08,.925,0,.486,.13,d,light)
    b.box(x-s*.106,.159,0,.1,.267,d,wood)
    b.box(x,top-.59,0,.125,.097,d,metal)
    const bays=Math.floor(d/3.6)
    for(let i=0;i<=bays;i++){
      const z0=-depth+i*d/bays
      shell.box(x,H/2,z0,.4,H,.37,cream)
      b.box(x-s*.045,(top+base)/2,z0,.33,top-base+.12,.493,0x365568)
      if(i<bays)b.box(x,(top+base)/2,z0+d/bays/2,.118,top-base,.094,metal)
      b.box(x-s*.251,(top+base)/2,z0,.18,top-base,.61,color)
      b.box(x-s*.29,H-.5,z0,.28,.36,.82,light)
    }
    for(let k=0;k<12;k++){
      const z0=-depth-7+3.4*k
      const xx=x+s*r(4,8)
      b.cyl(xx,1,z0,.16,.28,4.75,wood)
      for(let j=0;j<6;j++){
        b.blob(xx+r(-1.4,1.4),r(2.3,5.9),z0+r(-1.4,1.4),2.26,2.12,2.13,[0x7aa83a,0x92c84b,0xedaa2e,0xf2ca4d][(j+k)%4],0,r(),r())
      }
      b.box(x+18*s,3.4,z0,4,14,3.43,0xbe7553)
      for(let h=0;h<3;h++)b.box(x+15.88*s,h*3.6+.99,z0,.25,2.18,2.02,0x4080a3)
    }
    b.box(x+6*s,-.22,0,13,.15,d+14,0x88b847)
  }
  shell.mesh(scene,{mat:cityMat,cast:false})
  for(let z=-depth+1.2;z<depth-.5;z+=3.29){
    b.box(0,H-.085,z,w,.175,.14,planks?wood:0xe4d7c4)
    for(const x of [-w*.286,0,w*.286]){
      b.box(x,H-.255,z,2.49,.09,.452,metal)
      lightBox.box(x,H-.334,z,2.39,.105,.389,0xfffddd)
    }
  }
  for(const s of [-1,1])b.box(1.61*s,1.59,depth-.18,.178,3.27,.434,metal)
  text(0,3.43,depth-.34,2.66,.525,'安 全 出 口    EXIT','#147652','#efffcf',PI)
  b.box(0,.017,depth-.97,3.19,.023,1.6,color)
  spot('exit',0,depth-1.15,'走出'+building,'right',1.9)
  const outer=new Batch()
  outer.box(0,-.21,depth+5,30,.332,10,0xdbcfa8)
  outer.box(0,3.8,depth+11,27,8.9,1.1,0xc3734c)
  for(let a=-5;a<6;a++)for(let j=0;j<2;j++)outer.box(a*2.44,j*3.4+2.1,depth+10.37,1.54,2.4,.25,0x426582)
  outer.mesh(scene,{mat:cityMat,cast:false})
  const front=-depth+.19
  const spawn={x:0,z:depth-4.12}
  if(ctx){
    const x=half-3.665,z=depth-1.343
    b.box(x,1.52,z,2.971,3.033,.717,metal)
    for(const s of [-1,1])b.box(x+s*.624,1.344,z-.41,1.206,2.585,.144,0x9babb8)
    text(x,2.842,z-.485,2.416,.362,'楼层导览　'+ctx.floor+' F','#254864','#f7c552',PI)
    block(x,z,2.99,.879,3.05)
    spot('floors',x,z-1.579,'电梯 · 选择楼层','right',1.888)
    text(-half*.566,2.235,depth-.263,4.868,.841,school,'#1a4749','#ffedb9',PI)
  }
  plant(-half+1.02,depth-1.29,1.06);plant(half-1.02,depth-1.29,1.1)
  // Travel prints link the indoor spaces to the stamps in the campus passport.
  function postcard(x,y,z,title,style,size,ry=PI){
    const angle=ry===0?1:-1
    b.box(x,y,z,size+.124,size*.58+.124,.105,wood)
    sign(scene,x,y,z+.062*angle,size,size*.58,ry,title,'','',null,(c,w,h)=>{
      const fill=(color,x,y,a,d)=>{c.fillStyle=color;c.fillRect(x,y,a,d)}
      const circle=(color,x,y,r)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
      const triangle=(color,x,y,r,h)=>{c.fillStyle=color;c.beginPath();c.moveTo(x-r,y);c.lineTo(x,y-h);c.lineTo(x+r,y);c.fill()}
      fill('#fbebcc',0,0,w,h);fill('#74bfc4',7,7,w-14,124);circle('#ffd076',249,42,23)
      if(style===0){
        fill('#448a8a',7,93,w-14,38)
        for(let i=0;i<23;i++)fill('#9ad0bd',r(9,w-46),r(94,127),r(11,38),2)
        for(const a of [51,85,223,284]){fill('#713d2b',a,55,4,39);circle('#e09132',a,55,24);circle('#f7bb4b',a-9,51,17)}
        fill('#be7c53',128,63,74,31);triangle('#24484a',164,64,50,23)
      }else if(style===1){
        fill('#aa5338',33,72,w-66,64)
        for(let i=0;i<10;i++)fill('#fce4bd',49+i*24,81,13,36)
        fill('#cc6d45',135,39,59,96);triangle('#284359',165,44,43,27);circle('#ffdd98',165,69,18)
        fill('#383545',163,56,3,15);fill('#383545',164,68,12,3)
        for(const x of [31,55,279,303])circle('#4b813a',x,117,20)
      }else{
        for(let j=0;j<7;j++)for(let i=0;i<17;i++) {
          const x=15+i*18.6,y=16+j*18.6
          circle((i+j)%2?'#c54f35':'#275d64',x,y,9)
          triangle('#ffcd59',x,y+4,7,10)
        }
      }
      fill('#faebcc',6,131,w-12,55)
      c.textAlign='center';c.fillStyle='#224556';c.font='bold 22px Microsoft YaHei';c.fillText(title,w/2,159,w-36)
      c.font='bold 11px Arial';c.fillText('Earth oline    /    C A M P U S   T O U R',w/2,178)
    })
  }
  if(classroom){
    postcard(-5.66,2.397,depth-.181,'一勺池 · 秋色',0,3.667)
    postcard(5.66,2.397,depth-.181,'何世礼教学馆 · 讲学记忆',1,3.667)
  }
  if(bedroom){
    postcard(-3.54,2.91,depth-.191,'洪家楼 · 红砖光影',1,2.733)
    postcard(3.54,2.91,depth-.191,'博物馆 · 织纹展',2,2.711)
    postcard(-1.3,1.979,front+.169,'银杏书签',0,1.66,0)
    text(1.321,1.997,front+.226,1.771,.772,'书院交流角','#ba5538')
  }
  if(food){
    postcard(6.47,2.656,depth-.188,'华西钟楼 · 午间',1,4.644)
    postcard(-6.47,2.656,depth-.188,'鱼山 · 海洋记忆',0,4.644)
    b.cyl(0,4.542,front+.367,.61,.61,.144,0xb38b5c,28,PI/2)
    b.cyl(0,4.542,front+.457,.546,.546,.053,cream,28,PI/2)
    b.box(.143,4.542,front+.511,.317,.044,.025,metal)
    b.box(0,4.697,front+.511,.04,.337,.029,metal)
  }
  if(kind==='library')postcard(5.466,2.548,depth-.177,'中院 · 砖窗',1,4.217)
  const passStand=(x,z,num)=>{
    b.box(x,.64,z,1.21,1.28,.67,0x22485a)
    b.box(x,1.32,z,1.39,.119,.816,oak)
    b.cyl(x,1.51,z,.146,.131,.33,0xb53625)
    b.ball(x,1.75,z,.142,.163,.14,0xe77438)
    text(x,1,z+.34,1.12,.448,'集章 '+num,'#b54d26')
    block(x,z,1.2,.7,1.45)
    spot('stamp',x,z+1.06,'收集校园印章','star',1.91)
  }

  function addSeat(x,z,key,label,icon='book',radius=2){
    const seat={x,z,yaw:0}
    seats.push(seat);return spot(key,x,z+.39,label,icon,radius,seat)
  }
  if(classroom){
    // Chalkboards, projector screen, lectern and rows of seats.
    b.box(0,2.21,front,17.6,3.25,.133,wood)
    b.box(0,2.25,front+.114,17.26,3.03,.112,0x17453b)
    b.box(0,.743,front+.26,17.41,.136,.31,light)
    b.box(0,.109,front+1.46,16,.232,2.64,oak)
    block(0,front+1.39,16,2.64,1.02)
    text(0,4.56,front+.092,13.84,.833,campus?school+'　·　'+subject.faculty:id==='science'?'求 真　·　探 索　·　创 新':'博 学　　笃 行　　日 新　　致 远','#99392b','#ffeda1')
    for(const u of [-1,1]){
      text(u*5.7,2.81,front+.183,4.68,.81,elective?(u<0?subject.major:'校园观察课'):u<0?'f(x) = x²     f ′(x) = 2x':'今日签到   08:30','','#edf6df',0,'bold 132px KaiTi')
      text(u*5.7,1.74,front+.185,4.25,.65,elective?(u<0?subject.title:campus.school.name):u<0?'∫ 2x dx = x² + C':'不要只带校园卡来上课','','#ffd982',0,'bold 129px KaiTi')
    }
    b.box(0,3.74,front+.332,6.51,.201,.222,metal)
    const screen=text(0,2.316,front+.344,6.25,2.76,'screen','',undefined,0)
    screen.material=new T.MeshBasicMaterial({map:paint(800,360,(c,cw,ch)=>{
      c.fillStyle='#f4f7f9';c.fillRect(0,0,cw,ch);c.fillStyle='#145276';c.fillRect(0,0,800,52)
      c.fillStyle='#fff';c.font='bold 26px Microsoft YaHei';c.fillText(school||'地球oline   /   Earth oline',24,36)
      c.fillStyle='#164067';c.font='900 63px Microsoft YaHei';c.fillText('高等数学',47,168)
      c.fillStyle='#36837f';c.font='bold 30px Microsoft YaHei';c.fillText('01   函数与导数',51,236)
      c.fillStyle='#598197';c.font='24px Microsoft YaHei';c.fillText('周一  ·  第 1 讲',51,308)
      c.lineWidth=3;c.strokeStyle='#809aa5';c.beginPath();c.moveTo(431,290);c.lineTo(758,290);c.moveTo(598,325);c.lineTo(598,80);c.stroke()
      c.strokeStyle='#e67533';c.lineWidth=7;c.beginPath();c.moveTo(464,85);c.quadraticCurveTo(598,494,732,85);c.stroke()
    })})
    projector=screen.material.map
    b.box(0,.773,front+2.25,2.53,1.2,.823,wood);b.box(0,1.412,front+2.25,2.92,.146,1.02,light)
    text(0,.957,front+2.673,2.45,.57,school||'地球oline','#793d25')
    b.rod([.73,1.47,front+2.22],[.688,1.89,front+2.04],.022,.025,black)
    b.ball(.688,1.89,front+2.04,.071,.065,.103,black)
    student(2.22,front+2.21,10,PI,false)
    for(let i=0;i<5;i++)for(const side of [-1,1]){
      const x=side*4.82,z=-4.97+i*2.08
      desk(x,z,6.26,.722)
      b.box(x,.563,z-.275,5.95,.344,.088,0xb16a42)
      bench(x,z+.754,5.89,0xb9693b)
      block(x,z+.78,5.95,.54,.91)
      for(let k=-1;k<=1;k++){
        const pos=x+k*1.79
        notebook(pos,z+.064)
        if((i+k+side)%3===0)book(pos+.61,z,2)
        if((i+k+side)%4===0)cup(pos-.55,z)
        if(k===-side&&(i===2||i===4))addSeat(pos,z+.76,'class','入座听课','cap',2.12)
        else if(r()>.34)student(pos,z+.76,Math.floor(r(1,24)))
      }
    }
    // Central aisle. Any empty desk at its edge can be used.
    for(const a of spots)if(a.key==='class')a.x=Math.sign(a.x)*1.44
    b.box(0,4.82,-.98,.56,.29,.467,0xe1e5dd)
    b.cyl(0,5.26,-.98,.052,.052,.87,metal)
    if(id==='hall'&&!ctx){
      passStand(-8.63,5.21,'02')
      b.cyl(-8.65,2.17,5.2,.1,.34,.46,0xcd913c)
      b.cyl(-8.65,2.59,5.2,.051,.054,.462,wood)
      text(-8.65,3.17,5.18,2.96,.52,'木铎 · 下课请摇铃','#183c51')
    }
    spot('schedule',0,front+3.87,'查看本周课表','book',2)
    plant(9.46,-7.43,1.44);plant(-9.46,-7.43,1.44)
  }
  if(food||cafe||kind==='shop'){
    const bar=front+2.31
    b.box(0,1.78,front,w-1.45,3.56,.19,planks?0x623729:0x397065)
    b.box(0,.526,bar,w-3.2,1.085,1.3,color)
    b.box(0,1.107,bar,w-2.97,.15,1.57,cream)
    block(0,bar,w-3,1.46,1.36)
    for(let i=0;i<3;i++){
      const x=(i-1)*(w-3.3)/3
      const letter=food?['01　双鸭山烧味','02　川味小炒','03　粥铺'][i]:cafe?['ESPRESSO','半 日 咖 啡','TAKE AWAY'][i]:['冷 饮','收 银 台','轻 食'][i]
      const clr=food?['#a33d28','#295b4e','#ac5427'][i]:cafe?'#4a3028':'#126b63'
      b.box(x,3.37,bar,(w-3.37)/3,1.09,1.39,wood)
      text(x,3.386,bar+.71,(w-3.37)/3,1.04,letter,clr)
      text(x,2.29,front+.137,(w-3.8)/3,.64,food?['招牌双拼　¥18','番茄鸡蛋　¥8','热粥免费'][i]:cafe?'LATTE   /   12':'欢迎光临','#203c36')
      const side=(w-3.3)/6
      for(const u of [-1,1])b.box(x+side*u,1.95,bar,.094,1.96,.12,metal)
      if(food||i===1)student(x,bar-1.11,i*3+3,PI,false)
      if(food)for(let k=-2;k<3;k++)plate(x+k*.83,bar+.09,k%2,1.2)
      else monitor(x+.76,bar,1.19)
      if(cafe)for(let k=-2;k<3;k++)cup(x-.7+k*.211,bar+.22,cream,1.18)
      if(food||i===1)spot(kind,x,bar+1.71,food?'窗口打饭':cafe?'找店长':'结账购物',places[kind].icon,food?3.6:2.79)
    }
    if(food||cafe) {
      for(const side of [-1,1])for(let j=0;j<(food?3:2);j++){
        const z=(food?-4.21:-2.71)+j*4.07,x=side*(food?4:3.73)
        desk(x,z,3.86,1.26)
        for(const u of [-1,1]){
          b.local(x,0,z,u>0?0:PI,()=>bench(0,1.086,3.51,u>0?sea:0xf4a42c))
          block(x,z+u*1.086,3.52,.48,.92)
        }
        if(food||j===0){
          student(x+.827*side,z-1.13,Math.floor(r(1,24)),PI)
          plate(x+.826*side,z-.242,1)
          if(food)addSeat(x-.98*side,z+1.128,'table','坐下吃饭','food',2.41).x=side*1.77
          else addSeat(x-.98*side,z+1.128,'coffee','坐下喝咖啡','coffee',2.32).x=side*1.55
        }
        cup(x+.48*side,z+.192,red)
        if(food){
          const farX=side*9.38
          desk(farX,z,3.4,1.26);bench(farX,z+1.1,3.1,sea)
          block(farX,z+1.1,3.1,.48,.92)
          student(farX,z+1.1,3+j+Number(side>0));plate(farX,z+.27)
        }
      }
      if(food){
        if(!ctx)passStand(9.08,7.33,'06')
        for(let j=0;j<2;j++){
          const x=8.31+j*1.56
          b.cyl(x,.59,6.76,.361,.49,1.194,sea,10)
          b.ball(x,1.33,6.76,.46,.38,.49,0xffcc35)
          b.ball(x,1.78,6.94,.351,.347,.353,0xffdb40)
          b.box(x,1.77,7.266,.275,.08,.202,0xff8334)
          for(let u of [-1,1])b.ball(x+.148*u,1.876,7.236,.046,.047,.043,black)
        }
      }
    } else {
      for(let s of [-1,1])for(let j=0;j<3;j++){
        const x=s*4.4,z=-3.06+j*3.46
        shelf(x,z,4.15,4,true)
        text(x,2.21,z+.193,4.16,.44,['柠檬汽水','三明治','今日特价'][j],'#187467')
        spot('shop',x,z+1.11,'挑选商品','bag',2.18)
      }
    }
    for(const x of [-half+1.06,half-1.06])plant(x,bar+1.05,1.27)
  }

  if(bedroom){
    b.box(0,2.07,front,w-.45,4.11,.176,0xead7ae)
    text(0,3.13,front+.119,5.4,.892,name+'　·　早八互助会','#327078')
    b.box(0,.016,-.46,4.29,.029,7.75,0x458d99)
    for(let j=0;j<7;j++)b.box(0,.036,2.716-j*1.09,4.03,.006,.044,0xdbe3cd)
    for(let side of [-1,1]){
      for(let j=0;j<2;j++){
        const x=side*4.79,z=-4.73+j*6.42
        const quilt=[0x277fb1,0xe2a251,0x39a18c,0x416db0][j*2+Number(side>0)]
        const low=side===1&&j===1,base=low?.54:1.97
        for(const sx of [-1,1])for(const sz of [-1,1]){
          b.box(x+sx*1.04,(base+.43)/2,z+sz*1.53,.097,base+.43,.105,metal)
        }
        b.box(x,base,z,2.17,.15,3.13,wood)
        b.box(x,base+.137,z,2.04,.19,3,cream)
        b.box(x,base+.262,z+.309,2.07,.117,2.14,quilt)
        b.box(x,base+.339,z-.696,2.07,.09,.36,0xe7ebde)
        b.ball(x,base+.318,z-1.054,.736,.154,.357,0xfff4e4)
        for(let k=0;k<3;k++)b.box(x,base+.338,z+.98+k*.116,2.08,.023,.06,cream)
        b.box(x,base+.549,z+1.502,2.11,.075,.067,metal)
        block(x,z,2.24,3.16,low?1.12:2.64)
        if(!low){
          b.box(x-side*1.04,base+.609,z-.44,.078,.075,2.21,metal)
          for(let i=0;i<6;i++)b.box(x-side*1.069,.264+i*.337,z+1.12,.072,.058,.757,metal)
          for(const t of [.744,1.485])b.box(x-side*1.069,1.06,z+t,.073,2.14,.073,metal)
          b.box(x,.769,z-.821,1.91,.095,.764,oak)
          monitor(x,z-1.01,.827)
          book(x-.65,z-.78,3,.843)
          bench(x,z-.021,.829,quilt)
        } else {
          text(x,1.66,z-1.451,1.61,.475,'我 的 床 位','#256783')
          const bedding=new Batch()
          const fold=[[-.49,.05],[-.408,.97],[-.29,1.04],[-.205,.91],[.36,.83],[.71,.77],[.938,.84],[1.096,.61],[1.215,.01]]
          const profile=[[-.98,0],[-.659,.33],[-.461,.81],[-.298,.972],[0,1],[.298,.972],[.461,.81],[.659,.33],[.98,0]]
          for(const [i,[along,height]] of fold.entries())for(const [j,[lateral,curve]] of profile.entries()){
            const tone=new T.Color(i===1||i===2?cream:quilt)
            bedding.pos.push(x+lateral,.887+.405*height*curve,z+along+.027*Math.sin(j*2.43))
            bedding.norm.push(0,1,0);bedding.col.push(tone.r,tone.g,tone.b)
            const a=i*profile.length+j
            if(i&&j)bedding.idx.push(a-10,a-1,a,a-10,a,a-9)
          }
          blanket=bedding.mesh(scene);blanket.geometry.computeVertexNormals();blanket.visible=false
          spot('bed',2.62,z,'在床上休息','moon',2.8,{x:4.79,z,bed:true})
        }
        shadow(x,z,3.7,5.3)
      }
      const x=side*4.19
      b.box(x,1.32,5.83,2.38,2.64,1.13,wood)
      for(const u of [-1,1]){
        b.box(x+u*.587,1.35,5.237,1.13,2.53,.081,oak)
        b.box(x+u*.149,1.44,5.17,.059,.45,.06,black)
      }
      block(x,5.83,2.38,1.27,2.69)
      text(x,2.12,5.158,1.66,.437,side<0?'衣 柜':'物 品 柜','#5c4733','#fff',PI)
      spot(side<0?'wardrobe':'bag',side*2.54,4.99,side<0?'打开衣柜':'整理背包',side<0?'shirt':'bag',1.88)
    }
    desk(0,front+1.17,4.12,.953);monitor(.42,front+1.14)
    book(-1.61,front+1.17,4);cup(1.48,front+1.19)
    bench(0,front+1.92,1.2,sea);block(0,front+1.92,1.23,.49)
    addSeat(0,front+1.92,'study','在书桌自习')
    if(id==='dorm'&&!ctx)passStand(-2.98,-1.83,'05')
    spot('bed',.98,1.79,'上床休息','moon',1.97,{x:4.79,z:1.69,bed:true})
  }
  if(kind==='library'){
    text(0,4.16,front+.069,13.6,1.31,campus?school+'　/　'+subject.major+'阅览区':id==='lit'?'求 是 书 院　 /　 文 学 阅 览 室':'昆 仑 书 房　 /　 静 心 阅 读','#244545')
    for(let j=-2;j<=2;j++)shelf(j*3.872,front+.415,3.736,6)
    for(const side of [-1,1])for(let j=0;j<3;j++){
      const x=side*4.46,z=-5.64+4.46*j
      shelf(side*9.11,z,2.66,6)
      desk(x,z,4.57,1.35);bench(x,z+1.04,3.94,0x259085)
      block(x,z+1.04,3.97,.55)
      for(let u=-1;u<=1;u++){
        const a=x+u*1.46
        if(u===side)monitor(a,z-.14)
        else notebook(a,z+.286)
        b.cyl(a,1.15,z-.352,.023,.026,.591,metal)
        b.cyl(a,1.451,z-.352,.107,.31,.218,0x2d8460)
        lightBox.cyl(a,1.349,z-.352,.282,.29,.03,0xffe394)
      }
      student(x+side*1.37,z+1.07,1+j*5+Number(side>0))
      book(x+.69,z+.159,3)
      addSeat(x-side*1.38,z+1.08,'study','入座自习','book',2.47).x=side*1.676
    }
    if(id==='library'&&!ctx)passStand(8.95,5.44,'07')
    const sx=-8.71,sz=6.84
    b.box(sx,1.44,sz-1,2.97,2.89,.14,0x376661)
    for(let s of [-1,1])b.box(sx+s*1.426,1.44,sz,.136,2.89,2.22,0x376661)
    b.box(sx,2.91,sz,3,.161,2.36,0x376661)
    desk(sx,sz-.481,2.55)
    text(sx,2.56,sz+1.13,2.86,.59,'静 音 舱','#30535d')
    spot('study',sx,sz+.76,'进入静音自习','book',1.83)
  }
  if(kind==='lab'){
    text(0,5.62,front+.047,14.8,1.14,'飞 行 工 坊　 /　 oline   AERO','#154977')
    text(0,3.96,front+.053,10.2,1,'从 延 安 出 发　 ·　 仰 望 星 河','#175580')
    b.cyl(0,.32,-3.74,5.32,5.54,.56,0x395271,48)
    lightBox.ring(0,.66,-3.74,5.08,.045,0x62deff,PI/2,0,0,56)
    block(0,-3.74,10.36,10.65,1.7)
    b.local(0,2.14,-3.84,PI*.17,()=>{
      b.ball(0,0,0,.868,.875,4.164,cream)
      b.ball(0,.06,2.819,.604,.696,1.176,0xc74936)
      b.ball(0,.611,1.384,.642,.673,1.086,0x29638b)
      b.box(0,.962,-3.517,.16,2.138,1.154,red,-.37)
      b.box(0,.056,-3.238,3.339,.115,1.117,cream)
      for(const s of [-1,1]){
        b.box(s*2.776,0,.023,5.644,.186,1.657,cream,0,s*.148,-s*.054)
        b.box(s*5.281,-.146,-.329,.68,.193,1.646,red,0,s*.148)
        b.rod([s*.334,-.436,1.192],[s*.927,-1.149,1.072],.07,.091,metal)
        b.cyl(s*.932,-1.158,1.078,.34,.34,.178,black,16,0,0,PI/2)
      }
      b.cyl(0,0,3.963,.159,.19,.35,metal,14,PI/2)
    })
    const prop=new Batch()
    for(let i=0;i<3;i++)prop.local(0,0,0,0,()=>{
      const a=i*TAU/3;prop.ball(-.668*Math.sin(a),.668*Math.cos(a),0,.111,.713,.076,black,0,0,a)
    })
    const hub=group(scene,Math.sin(.17*PI)*4.16,2.14,-3.84+Math.cos(.17*PI)*4.16)
    hub.rotation.y=.17*PI;rotors.push(prop.mesh(hub))
    for(let s of [-1,1])for(let j=0;j<3;j++){
      const x=s*8.4,z=-7+j*4.2
      b.box(x,1.53,z,2.3,3.03,1.24,metal)
      for(let k=0;k<8;k++){
        b.box(x,.361+k*.318,z+.65,2.06,.251,.1,black)
        for(let a=0;a<5;a++)lightBox.box(x-.847+a*.156,.361+k*.318,z+.71,.078,.078,.028,k%2?0x59dcaa:0xffad57)
      }
      block(x,z,2.39,1.45,3)
      text(x,3.277,z+.59,2.17,.391,'银 河　0'+(j+1),'#17334b')
    }
    passStand(0,2.16,'10')
    desk(6.3,5.6,3.94,1.1);monitor(6.28,5.41)
    spot('study',6.28,6.73,'完成飞行原理自习','book',2.6)
  }
  if(ctx&&(kind==='studio'||kind==='museum')){
    const bell=ctx.door.kind==='bell',studio=kind==='studio'
    text(0,4.56,front+.142,15,.991,school+'    /    '+(studio?subject.faculty:building),'#1f425a','#fff2bd')
    text(0,3.218,front+.154,12.79,.61,subject.major+'　·　'+subject.title+'　 /　 校 际 研 修','#e6d4b2','#233859')
    const model=bell?potatoTower(scene,0,0,0,1,false):campus.modelRoot.clone(true)
    if(!bell)scene.add(model)
    model.rotation.y=.22;model.position.set(0,0,0)
    if(!bell)model.traverse(o=>{o.userData.exhibit=true})
    const bbox=new T.Box3().setFromObject(model),sz=bbox.getSize(V()),middle=bbox.getCenter(V())
    const k=Math.min(8.156/sz.x,3.781/sz.y,5.758/sz.z)
    model.scale.setScalar(k)
    model.position.set(-middle.x*k,1.126-bbox.min.y*k,-2.853-middle.z*k)
    b.box(0,.51,-2.853,9,1.016,6.45,0x22435b)
    b.box(0,1.052,-2.853,9.141,.128,6.521,oak)
    text(0,.677,.394,7.234,.562,bell?'钟楼　/　十四层挑檐':campus.school.name+'　·　校园模型','#22435b')
    block(0,-2.853,9,6.49,3.86)
    spot(bell?'observatory':'course',0,1.76,bell?'登塔俯瞰校园':'地标研修 · '+subject.major,bell?'star':'book',2.083)
    for(const s of [-1,1]){
      desk(s*7.056,4.048,4.28,.965);bench(s*7.056,5.028,3.66,sea);block(s*7.056,5.028,3.662,.576,.95)
      monitor(s*7.056,3.838);book(s*7.056+1.231,4.126,3)
      addSeat(s*7.056,5.063,'course','专业选修 · '+subject.title,'cap',2.4)
      desk(s*7.287,-4.665,3.884,1.114)
      if([0,1,2,5,7,8,15,16,18,19,26,29,31,33,34,35,36,37,38,39,41,42,43,44,45,46,47,48,50,51].includes(campus.id)){
        for(let j=-1;j<=1;j++){
          const x=s*7.287+j*1.025
          b.cyl(x,1.72,-4.62,.115,.183,1.759,stone)
          b.ball(x,2.563,-4.62,.456,.456,.456,j===0?red:blue)
          b.ring(x,2.569,-4.62,.636,.038,metal,.31,s*.65)
        }
      }else for(let j=-1;j<=1;j++)book(s*7.26+j*1.22,-4.65,4+j)
      shelf(s*6.738,front+.457,4.671,6)
      plant(s*8.61,-1.24,1.376)
      student(s*5.86,5.045,s>0?3:12)
    }
    student(3.272,-7.879,7,PI,false)
  }
  const tray=new Batch()
  tray.box(0,0,0,.684,.035,.473,0xc8d4db)
  tray.cyl(-.121,.067,0,.152,.112,.104,cream)
  tray.ball(-.121,.133,0,.126,.071,.133,cream)
  for(let j=0;j<10;j++)tray.blob(r(.05,.21),.083,r(-.141,.146),.057,.065,.061,j%2?red:0x78ac44)
  const plateObject=tray.mesh(scene);plateObject.visible=false
  b.mesh(scene,{mat:cityMat});lightBox.mesh(scene,{mat:bright,cast:false})
  const markers=spots.map(p=>{
    const mat=new T.MeshBasicMaterial({color:p.key==='exit'?0x46debd:p.key==='stamp'?0xff7950:0x7ddcff,transparent:true,opacity:.76,depthWrite:false})
    const ring=new T.Mesh(new T.RingGeometry(.511,.554,32),mat)
    ring.rotation.x=-PI/2;ring.position.set(p.x,.061,p.z);scene.add(ring)
    return ring
  })
  function constrain(p){
    p.x=clamp(p.x,-half+.52,half-.52);p.z=clamp(p.z,-depth+.61,depth-.34)
    for(const a of obstacles){
      const dx=p.x-a.x,dz=p.z-a.z,overX=a.w*.5+.323-Math.abs(dx),overZ=a.d*.5+.323-Math.abs(dz)
      if(overX<=0||overZ<=0)continue
      if(overX<overZ)p.x+=Math.sign(dx||1)*overX
      else p.z+=Math.sign(dz||1)*overZ
    }
  }
  function cameraDistance(x,z,dx,dz,ideal){
    const along=(a,v,limit)=>Math.abs(v)<.0001?1000:(limit*Math.sign(v)-a)/v
    let max=Math.min(ideal,along(x,dx,half-.39),along(z,dz,depth-.29))
    for(const a of obstacles){
      if(a.h<1.88)continue
      const tx1=(a.l-.12-x)/(dx||1e-6),tx2=(a.r+.12-x)/(dx||1e-6)
      const tz1=(a.f-.12-z)/(dz||1e-6),tz2=(a.b+.12-z)/(dz||1e-6)
      const start=Math.max(Math.min(tx1,tx2),Math.min(tz1,tz2))
      if(start>0&&start<=Math.min(Math.max(tx1,tx2),Math.max(tz1,tz2)))max=Math.min(max,start)
    }
    return Math.max(.19,max)
  }
  function update(t,dt,minutes,target,s,pose){
    if(blanket)blanket.visible=pose==='sleep'
    if(projector&&s.day!==currentDay){
      currentDay=s.day
      const i=(s.day-1)%7,c=projector.image.getContext('2d')
      c.fillStyle='#f4f7f9';c.fillRect(0,53,419,307)
      c.fillStyle='#164067';c.font='900 63px Microsoft YaHei';c.fillText(elective?subject.major:courses[i][0],47,168,355)
      c.fillStyle='#36837f';c.font='bold 30px Microsoft YaHei'
      c.fillText(elective?subject.title:['函数与导数','校园英语','唐代散文','自由落体','数据与存储','钢琴入门','探索太阳系'][i],51,236)
      c.fillStyle='#598197';c.font='24px Microsoft YaHei';c.fillText(days[i]+'  ·  第 '+(i+1)+' 讲',51,308)
      projector.needsUpdate=true
    }
    const sleeping=pose==='sleep'&&minutes>=1140
    daylight.intensity=sleeping?.66:minutes>=1140?1.27:1.74
    daylight.color.set(sleeping?0x6a99e3:0xfff9ed)
    fill.intensity=sleeping?.29:.85
    sun.intensity=sleeping?.18:minutes>=1140?.55:1.96
    scene.background.set(minutes>=1140?0x283d63:0xa4d5fa)
    for(const obj of rotors)obj.rotation.z=t*2
    markers.forEach((m,i)=>{
      const a=spots[i];m.visible=!pose&&!(a.key==='table'&&!s.meal)
      m.material.color.set(a===target?0xffbd24:a.key==='stamp'?0xff6c41:a.key==='exit'?0x43e4ad:0x5fd2fb)
      m.scale.setScalar(a===target?1.34+.103*Math.sin(t*3):.91)
    })
  }
  return {scene,id,name,building,kind,w,d,spawn,spots,studentPlaces:students,markers,obstacles,constrain,cameraDistance,update,plateObject,H,ctx,elective,projector,
    leaving:p=>p.z>depth-.72&&Math.abs(p.x)<1.48}
}
