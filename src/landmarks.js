import * as T from 'three'
import {Batch,group,PI,TAU,cityMat,rng,sign,paint} from './mesh.js'
import {tours,tourNumber} from './tours.js'

const cream=0xffebcc,porcelain=0xfff7e8,brass=0xdbab52,crimson=0xa33728,red=0xe33929
const iron=0x27313a,stone=0xb5ab95,brick=0xbb6140,roof=0x206560,glass=0x386c8d
export function landmarks({scene,block,rect,path,surface,lamps}){
  const b=new Batch(),r=rng(4101)
  const sides=[-1,1],birds=[]
  function arch(x,y,z,rad,width,depth,color,segments=30){
    const a=PI/segments
    for(let j=0;j<segments;j++){
      const t=(j+.5)*a
      b.box(x+rad*Math.cos(t),y+rad*Math.sin(t),z,width,2*(rad+width*.5)*Math.tan(a*.5),depth,color,0,0,t)
    }
  }
  function footprint(x,z,w,d,h=12,col='#6f888d'){
    block(x,z,w,d,h,'building');rect(x,z,w,d,col,'house')
    if(w>3&&d>3)rect(x-.47,z-.47,w-.94,d-.94,'#536074','house')
  }
  function tileRoof(x,y,z,w,d,clr){
    for(const side of sides){
      b.box(x,y+.67,z+side*d*.224,w, .19,d*.542,clr,side*.354)
      b.box(x+side*(w*.5-.07),y+.664,z,.14,.14,d*.86,brass)
      b.box(x,y+.162,z+side*d*.476,w+.35,.16,.22,clr)
      for(let j=0;j<4;j++)b.box(x+side*(w*.486+j*.01),y+.21+j*.125,z,.34,.169,d*.93-j*.15,clr)
    }
    b.box(x,y+1.192,z,w+.45,.221,.38,clr)
  }
  // White masonry tripartite gate. The large opening stays clear of the race course.
  for(const s of sides){
    for(const k of [3.86,8.77]){
      const x=s*k
      b.box(x,2.11,85,1.348,4.22,1.65,porcelain)
      b.box(x,.481,85,1.641,.962,2.12,stone)
      for(const face of sides){
        b.cyl(x,2.31,85+face*.84,.363,.427,2.852,0xfff4e4,14)
        b.box(x,3.767,85+face*.83,.951,.21,.946,cream)
      }
      b.box(x,4.018,85,1.613,.276,2.231,cream)
      block(x,85,1.48,1.82,5.56)
    }
    for(let i=0;i<48;i++){
      const x=(i+.5)*9.47/48
      const center=x<4.59,rad=center?3.2:1.797,mid=center?0:6.329
      const low=(center?4:3.89)+Math.sqrt(Math.max(0,rad*rad-(x-mid)**2))
      const top=center?8.25:6.68
      b.box(s*x,(top+low)*.5,85,.201,top-low,1.69,porcelain)
    }
    arch(6.323*s,3.89,85,2,.29,1.87,cream,20)
    b.box(6.88*s,6.62,85,5.59,.33,2.23,cream)
    b.box(6.88*s,6.882,85,5.76,.193,2.41,porcelain)
    b.box(4.223*s,8.925,85,1.05,.97,1.54,cream)
    b.box(4.223*s,9.488,85,1.31,.187,1.78,porcelain)
    b.ball(4.223*s,9.892,85,.389,.441,.395,stone)
    b.box(13.583*s,1.23,85,8.02,2.47,.99,brick)
    b.box(13.583*s,2.51,85,8.33,.26,1.24,cream)
    b.box(17.96*s,2.49,85,.93,4.988,1.15,stone)
    b.cyl(17.96*s,5.26,85,0,.963,.91,roof,4,0,PI/4)
    block(13.93*s,85,8.71,1.01,2.5)
  }
  arch(0,4,85,3.38,.328,1.91,cream)
  b.box(0,8.31,85,9.4,.262,2.14,cream)
  b.box(0,8.83,85,7.97,1.18,1.51,porcelain)
  for(let i=-18;i<=18;i++)b.box(.197*i,9.4+.029*(18-Math.abs(i)),85,.202,.116+.061*(18-Math.abs(i)),1.465,porcelain)
  for(const s of sides){
    b.box(1.938*s,9.927,85,4.17,.19,2.16,cream,0,0,-s*.288)
    sign(scene,0,8.879,85+s*.775,6.62,1.006,s===1?0:PI,'地球oline主楼','#263f51','','bold 166px "Microsoft YaHei",sans-serif')
    sign(scene,0,7.888,85+s*.857,7.546,.539,s===1?0:PI,'Earth oline','#4f514b','','bold 121px Georgia')
  }
  // Lakeside thirteen-tier tower, lotus shallows, water pavilion and tiled reading hall.
  const tx=73,tz=-53
  b.cyl(tx,.46,tz,5.798,6.38,.89,stone,12)
  b.cyl(tx,.976,tz,4.406,5.116,.419,cream,8,0,PI/8)
  b.cyl(tx,2.288,tz,3.175,3.31,2.62,0xb17851,8,0,PI/8)
  for(let i=0;i<13;i++){
    const y0=3.51+i*1.338,rad=3.324-i*.156
    b.cyl(tx,y0+.497,tz,rad-.1,rad,1.191,0xd2a275,8,0,PI/8)
    b.cyl(tx,y0+.289,tz,rad-.116,rad+.669,.608,0x4f5753,8,0,PI/8)
    b.cyl(tx,y0-.028,tz,rad+.695,rad+.74,.119,0x343e43,8,0,PI/8)
    b.cyl(tx,y0+1.084,tz,rad+.208,rad+.1,.242,0xc6a076,8,0,PI/8)
    for(let j=0;j<8;j++){
      const a=j*TAU/8
      b.box(tx+Math.sin(a)*rad*.91,y0+.843,tz+Math.cos(a)*rad*.91,.392,.554,.096,iron,0,a)
    }
  }
  b.cyl(tx,21.8,tz,.15,1.91,2.42,0x374751,8)
  b.cyl(tx,23.56,tz,.068,.184,2.43,brass)
  for(let i=0;i<5;i++)b.cyl(tx,23.09+i*.27,tz,.362-.037*i,.399-i*.038,.14,brass)
  rect(tx,tz,8,8,'#93784d','house')
  for(let k=0;k<162;k++){
    const x=r(50,80),z=r(-62,-32)
    if(x>56&&z<-36)continue
    const size=r(.19,.52)
    b.cyl(x,.058,z,size,size,.051,k%2?0x409567:0x579f50,9)
    if(k%4===0)for(let j=0;j<6;j++){
      const a=j*TAU/6
      b.blob(x+.089*Math.sin(a),.219,z+.089*Math.cos(a),.068,.187,.107,j%2?0xff94b5:0xffc1d1,.78,a)
    }
  }
  for(let j=0;j<4;j++){
    const body=new Batch(),white=j>1?0xfff4e1:0x272735
    body.ball(0,.176,0,.289,.244,.551,white)
    body.rod([0,.21,-.241],[0,.76,-.37],.087,.124,white)
    body.ball(0,.75,-.401,.136,.142,.17,white)
    body.box(0,.724,-.577,.137,.065,.221,0xe1572d)
    for(const s of sides)body.ball(.12*s,.784,-.442,.027,.023,.028,0x1b1f22)
    birds.push(body.mesh(scene))
  }
  b.box(59,.186,-67.88,16,.371,4.3,stone)
  b.box(59,3.41,-70.8,15.1,6.41,5.49,0xd07a58)
  for(let j=-4;j<=4;j++){
    b.box(59+j*1.617,3.496,-68.026,.98,4.55,.192,glass)
    b.box(59+j*1.617,3.996,-67.89,1.16,.15,.328,cream)
    b.box(59+j*1.617,3.201,-66.998,.302,6.11,.392,cream)
  }
  b.box(59,6.42,-70,16,.47,7.21,cream)
  tileRoof(59,6.63,-70,17.2,8.294,0xc45129)
  tileRoof(59,7.94,-69.8,7.69,6.612,0xb74625)
  footprint(59,-70,16,7.44)
  // A reading court on the west side of the clock tower.
  const sx=-56
  b.cyl(sx,16.43,-24,5.379,5.65,2.19,cream,32)
  for(let j=0;j<24;j++){
    const a=j*TAU/24
    b.box(sx+Math.sin(a)*5.498,16.6,-24+Math.cos(a)*5.498,.84,1.748,.25,glass,0,a)
  }
  b.ball(sx,17.88,-24,6.374,4.969,6.374,roof)
  b.cyl(sx,22.86,-24,.43,.66,.854,brass)
  b.cyl(sx,23.776,-24,.043,.074,1.632,brass)
  for(const s of sides){
    tileRoof(sx+s*10.58,15.44,-24.64,11.78,16.773,roof)
    for(let i=0;i<35;i++){
      const x=sx+s*r(13.616,15.89)
      b.blob(x,r(2.29,14.467),-14.54,.51,.92,.436,i%2?0x5e9c3e:0x84ab36,.33,r(),.25)
    }
    b.box(-30+s*3.37,2.179,-8,.49,4.37,.599,crimson)
    b.box(-30+s*3.37,.43,-8,.762,.879,.88,stone)
    block(-30+s*3.37,-8,.67,.81,4.5)
  }
  b.box(-30,4.079,-8,8.58,.556,1.166,crimson)
  b.box(-30,4.461,-8,8.83,.33,1.42,cream)
  tileRoof(-30,4.622,-8,9.42,3.88,0x364945)
  sign(scene,-30,4.087,-7.4,3.34,.833,0,'樱 顶 书 院','#ffd789','#6c3020','bold 155px KaiTi')

  // A campus art walk links the two ends of the academic avenue.
  function sundial(x,z,scale){
    const dial=new Batch()
    dial.cyl(0,.125,0,3.11,3.18,.26,0xdad5c4,48)
    dial.cyl(0,.29,0,2.57,2.7,.135,0x59646b,48)
    for(let i=0;i<24;i++){
      const a=i*TAU/24
      dial.box(2.31*Math.sin(a),.372,2.31*Math.cos(a),.067,.068,.32,0xf8d373,0,a)
    }
    dial.ring(0,2.278,0,2.059,.197,red,-.314,0,.197,44)
    dial.rod([-1.46,.41,.29],[.088,4.458,-.67],.061,.294,red)
    dial.rod([-.414,3.3,-.496],[.588,4.24,-.629],.068,.184,0xf2543c)
    dial.rod([-.418,3.287,-.472],[-.89,4.39,-.577],.061,.182,0xf2543c)
    const root=dial.mesh(scene);root.position.set(x,0,z);root.scale.setScalar(scale)
    footprint(x,z,4.12*scale,2.13*scale,3*scale,'#ce4836')
  }
  sundial(16.76,19.513,1.08)
  sundial(0,-59,.814)
  path(0,-59,31,21)
  b.box(0,5.247,-45.663,7.283,1.391,1.209,0x235968)
  for(const x of [-3.453,3.453])b.box(x,2.47,-45.668,.199,4.94,.22,stone)
  b.box(0,5.92,-70.823,8.149,1.311,.599,iron)
  sign(scene,0,4.996,-45.04,6.927,.871,0,'学 术 环    /    THE RING','#e4ffff','#205766')
  sign(scene,0,5.893,-70.51,6.848,1.111,0,'光 华 双 塔','#fff2bb','#333951')
  sign(scene,0,5.42,-46.29,6.88,.726,PI,'学 术 环    /    THE RING','#e4ffff','#205766')
  for(const x of [-6.52,6.52]) {
    b.box(x,1.611,-70.443,3.679,3.227,.549,0x184353)
    for(const dx of [-.985,.985])b.box(x+dx,1.573,-70.135,1.633,2.938,.072,glass)
  }
  sign(scene,25,5.518,-63.067,6.082,.788,0,'石 语 中 心','#ffe9b2','#205460')
  sign(scene,-25,4.433,-55.494,6.144,.744,0,'创 新 工 坊','#d5ffff','#194d60')
  for(let i=0;i<44;i++){
    const a=i*TAU/44
    b.local(Math.sin(a)*12.29,0,-59+Math.cos(a)*12.29,a,()=>{
      b.box(0,5.42,0,1.87,.51,3.31,porcelain)
      b.box(0,5.829,0,1.87,.26,3.317,0x56b9b4)
      if(i%2===0){
        b.cyl(.18,2.63,0,.213,.25,5.3,cream)
        block(Math.sin(a)*12.29,-59+Math.cos(a)*12.29,.439,.439,5.3)
      }
    })
  }
  // Daylight between paired towers, carved openings and offset white ribbon floors.
  for(const side of sides){
    const x=side*6.33
    b.box(x,13.945,-74,7.817,27.89,6.778,0x936959)
    for(let i=0;i<12;i++){
      b.box(x,1.674+i*2.212,-74,7.938,1.526,6.918,glass)
      b.box(x,.762+i*2.212,-74,8.141,.219,7.169,cream)
    }
    for(let i=-2;i<=2;i++)b.box(x+1.831*i,13.68,-70.476,.257,27.32,.337,0xf3d3ae)
    b.box(x,28,-74,8.597,.641,7.63,cream)
    footprint(x,-74,8,6.8,28)
  }
  b.box(0,17.741,-74,5.636,2.91,4.793,glass)
  b.ball(0,20.593,-74,2.945,2.967,2.966,0x58acc4)
  for(let j=0;j<7;j++){
    const x=-25+.401*j
    b.cyl(x,1.318+j*2.128,-64,7.549,7.67,1.85,glass,24)
    b.cyl(x,2.361+j*2.128,-64,8.246,8.296,.38,porcelain,24)
    b.box(-29,1.287+j*2.128,-64,7.24,1.84,11,glass)
    b.box(-29,2.366+j*2.128,-64,7.327,.383,11.444,porcelain)
  }
  footprint(-25,-64,14.99,15.32,16)
  for(let j=0;j<6;j++)for(let k=0;k<5;k++){
    if(j===1&&k===1||j===2&&k===1||j===3&&k===3||j===4&&k===3||j===4&&k===2)continue
    const x=19+k*3.16
    b.box(x,1.42+j*2.838,-68,3.156,2.831,9,0xe1dcce)
    b.box(x,1.42+j*2.838,-68,3.158,1.828,9.113,0x406779)
    b.box(x-1.45,1.42+j*2.838,-63.4,.3,2.838,.26,cream)
  }
  footprint(25.26,-68,15.8,9,17)
  for(let i=0;i<9;i++){
    const a=i*.201
    b.cyl(28,.788+i*1.09,-53.337,3.758,3.65,1.123,i%2?0xcc6543:0xfdc081,5,0,a)
    b.cyl(28,1.331+i*1.09,-53.337,3.88,3.88,.109,cream,5,0,a)
  }
  footprint(28,-53.337,6.4,6.39,10)
  // West station and suitcase platform
  path(-60,74,31,13)
  for(const side of sides){
    b.box(-60,.125,76+side*1.058,29,.217,.139,iron)
    for(let j=0;j<4;j++){
      const x=-65+j*2.14
      b.cyl(x,1.13,76+side*1.071,1.049,1.049,.271,iron,24,PI/2)
      b.ring(x,1.13,76+side*1.222,.807,.074,crimson,0,0,0,22)
      b.cyl(x,1.13,76+side*1.236,.249,.249,.183,brass,10,PI/2)
    }
    b.box(-61.78,.979,76+side*1.381,6.817,.207,.106,stone,.071)
    b.box(-65.54,3.89,76+side*1.338,2.67,3.759,.12,0x34504e)
    b.box(-65.54,4.63,76+side*1.411,1.36,1.167,.073,0x8cafad)
  }
  for(let j=0;j<29;j++)b.box(-74+j,.076,76,.331,.142,3.33,0x65382b)
  b.box(-61.723,2.112,76,11.139,.471,2.493,0xb33d23)
  b.box(-65.466,5.842,76,3.665,.292,3.149,iron)
  b.box(-65.466,3.281,76,2.889,2.16,2.553,0x28535b)
  b.cyl(-60.252,3.492,76,1.284,1.284,7.99,0x243b3c,20,0,0,PI/2)
  for(let j=0;j<5;j++)b.ring(-63.147+j*1.549,3.492,76,1.277,.078,0x101e2b,0,PI/2)
  b.cyl(-58.28,5.346,76,.441,.329,1.543,iron)
  b.cyl(-58.28,6.089,76,.639,.528,.322,brass)
  b.ball(-60.916,4.797,76,.533,.54,.54,brass)
  b.cyl(-56.119,3.492,76,.62,.65,.23,crimson,20,0,0,PI/2)
  footprint(-61.816,76,11.177,3.18,5)
  for(let k=0;k<3;k++){
    b.box(-68.448+k*.988,.524,72.365,.916,1.011,.596,[0xbe6436,0xc5984c,0x79563a][k])
    b.ring(-68.448+k*.988,1.046,72.376,.159,.033,iron)
    b.cyl(-51.423+k*.931,1.761,76,0,.812,3.417+k*.527,0x80d5ee,5,0,k)
  }
  b.box(-61,3.7,72.723,5.996,1.04,.248,iron)
  for(const s of sides)b.box(-61+s*2.783,1.926,72.724,.146,3.847,.137,iron)
  sign(scene,-61,3.69,72.583,5.566,.863,PI,'西 迁 站    1956','#fff7cc','#235552')
  // Experimental crop plots, mineral garden, insect pavilion and bronze ox
  for(let i=0;i<7;i++)for(let k=0;k<14;k++){
    const x=-79+i*.615,z=-37.484+k*.6
    b.cyl(x,.484,z,.032,.043,.969,0x9fa430,5)
    b.blob(x,.995,z,.178,.276,.128,i%2?0xffcb34:0xedaa24,.29)
    b.blob(x,.679,z,.059,.303,.116,0x84992c,0,0,.513)
  }
  for(let j=0;j<5;j++)b.cyl(-68.4+r(-.634,.744),.77,-37+r(-.744,.889),.107,.52,r(1.667,3.698),[0x7a78bb,0xb3a3ff,0x7ec1ee][j%3],6,.26,.77,.515)
  b.box(-59,2.15,-36.88,9.758,4.3,4.14,0x996849)
  tileRoof(-59,4.32,-36.88,10.845,5.67,roof)
  for(let j=-2;j<=2;j++)b.box(-59+1.716*j,1.66,-34.77,1.34,2.798,.139,glass)
  sign(scene,-59,3.77,-34.719,6.896,.921,0,'农 林 昆 虫 馆','#fff5c5','#295442')
  footprint(-59,-36.88,9.8,4.15,5.05)
  const bronze=0x526253
  b.box(-72,.354,-33,4.71,.696,2.414,stone)
  b.ball(-72.19,1.977,-33,1.613,.804,.795,bronze)
  b.ball(-70.641,1.68,-32.837,.588,.629,.583,bronze)
  b.ball(-70.197,1.454,-32.839,.334,.41,.508,0x746847)
  for(const s of sides){
    b.rod([-70.592,1.951,-32.82+s*.408],[-70.742,2.454,-32.826+s*.938],.018,.159,brass)
    for(const t of sides)b.rod([-72.2+t*.976,1.783,-33+s*.519],[-72.22+t*1.184,.728,-33+s*.482],.105,.242,bronze)
  }
  footprint(-72,-33,4.78,2.39,2.6)
  for(const a of tours){
    if(a.room)continue
    const {x,z}=a
    b.box(x,.704,z,1.19,1.42,.684,0x174d58)
    b.box(x,1.451,z,1.361,.117,.871,brass)
    b.cyl(x,1.646,z,.143,.229,.296,crimson)
    b.ball(x,1.88,z,.185,.184,.185,red)
    for(let s of sides)sign(scene,x,1.067,z+s*.35,1.12,.462,s>0?0:PI,'集章 '+tourNumber(a.id),'#fff','#b4402b')
    b.ring(x,.063,z,1.196,.064,0xff883b,PI/2,0,0,42)
    block(x,z,1.24,.688,1.65)
  }
  b.mesh(scene,{mat:cityMat})
  return (t,minutes,night)=>{
    birds.forEach((bird,i)=>{
      const a=t*.071+i*1.52
      bird.position.set(58+6*Math.sin(a),.103+.036*Math.sin(t*3+i),-41+3.2*Math.cos(a))
      bird.rotation.y=a-PI/2
    })
  }
}
