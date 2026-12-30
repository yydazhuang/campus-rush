import {Batch,group,PI,TAU,cityMat,rng,sign} from './mesh.js'
import {lots,span,extent,regions} from './atlas.js'
import {builder,stone,ivory,gray,ink,red,gold,glass,green,slate,sides,nightMix} from './architecture.js'
import {makeFaculty} from './faculties.js'
import {makeHeritage} from './heritage.js'
import {makeContemporary} from './contemporary.js'
import {potatoTower} from './clocktower.js'
const forest=[
 [0x477644,0x679333,0x97b641,0xb7d459],
 [0xad6032,0xcd7725,0xeca42b,0xffca39],
 [0xb96378,0xdd8b9d,0xf9b0bd,0xffd5dc],
 [0x275246,0x30654a,0x407f55,0x538957],
 [0x46723c,0x6a993d,0x8db53b,0x96cd5d]
]
const codeFont='bold 130px "Microsoft YaHei"'
function plant(b,x,z,scale,r,tone){
  const cl=forest[tone===5?4:tone]
  b.cyl(x,1.747*scale,z,.123*scale,.238*scale,3.56*scale,0x644332,7)
  if(tone===3){
    for(let j=0;j<4;j++)b.cyl(x,(2.37+j*1.29)*scale,z,.088,(1.836-j*.269)*scale,3.727*scale,cl[j],8)
  }else if(tone===5){
    b.cyl(x,2.868*scale,z,.131*scale,.144*scale,5.72*scale,0x7a5231,8)
    for(let i=0;i<10;i++){
      const a=i*TAU/10,l=r(1.143,1.779)*scale
      b.blob(x+l*Math.sin(a),5.674*scale+r(-.4,.38),z+l*Math.cos(a),.726*scale,.247*scale,1.97*scale,cl[i%4],r(.079,.534),a,.07)
    }
  }else{
    b.blob(x,4.692*scale,z,2.315*scale,2.387*scale,2.256*scale,cl[1],.064,r(),.321)
    for(let j=0;j<8;j++){
      const a=j*TAU/8,rad=r(1.214,1.817)*scale,dx=Math.cos(a)*rad,dz=Math.sin(a)*rad
      const h=r(3.51,5.75),size=r(1.338,1.998)*scale
      b.blob(x+dx,h*scale,z+dz,size,size*r(.79,1.17),size,cl[h<4.2?0:1+j%3],r(),a,r(),.36)
      if(j%2===1)b.rod([x,2.1*scale,z],[x+dx,h*scale,z+dz],.057,.159,0x684334,6)
    }
    b.blob(x,6.09*scale,z,1.935*scale,1.686*scale,2.037*scale,cl[3],.52,r(),.234)
  }
}
function lamp(b,x,z){
  b.cyl(x,2.64,z,.059,.116,5.3,ink,8)
  b.cyl(x,.33,z,.16,.233,.684,ink,8)
  b.cyl(x,5.37,z,.388,.183,.619,0xffdda1,8)
  b.cyl(x,5.808,z,.025,.499,.291,ink,8)
}
function bench(b,x,z,side){
  for(let j=0;j<4;j++)b.box(x-.186+j*.124,.5,z,.096,.051,2.58,0x995331)
  for(const a of sides)b.box(x,.26,z+.832*a,.339,.535,.156,slate)
  b.box(x+side*.24,.823,z,.068,.332,2.58,0xab6834)
}
function pool(b,x,z,w,d,shade=0x479caa){
  b.box(x,.022,z,w,.067,d,shade)
  for(const s of sides){
    b.box(x+s*w/2,.177,z,.354,.396,d+.33,stone)
    b.box(x,.177,z+s*d/2,w,.396,.354,stone)
  }
  const r=rng(Math.floor(x*z*15+384))
  for(let i=0;i<w*d/7;i++)b.box(x+r(-.47,.47)*w,.062,z+r(-.47,.47)*d,r(.32,1.348),.007,.054,0x80c3c6)
}
function park(lot,b,obstacle,tree,patch,root){
  const pid=-lot.id
  const box=(...a)=>b.box(...a)
  if(pid===4||pid===5){
    const sport=pid===5
    box(0,.017,0,79,.062,61,sport?0xbc694b:0x80b252)
    box(0,.058,0,68,.03,50,sport?0x439375:0x9bc44a)
    patch(0,0,79,61,sport?'#b57458':'#679660','court')
    b.ring(0,.109,0,7,.116,ivory,PI/2,0,0,48)
    box(0,.107,0,.153,.021,46.66,ivory)
    for(const s of sides){
      box(0,.107,23.33*s,64,.027,.152,ivory);box(32*s,.107,0,.167,.024,46.782,ivory)
      if(sport){
        for(const k of sides){
          box(32*s,1.69,k*5.34,.171,3.4,.168,ivory)
          box(30*s,.105,k*9.7,4,.024,.158,ivory)
        }
        box(32*s,3.38,0,.176,.153,10.78,ivory)
        box(28*s,.105,0,.142,.024,19.4,ivory)
        for(let j=0;j<7;j++)box(0,.266+j*.325,s*(32.7+j*.77),45,.56,.766,j%2?0xe6bd7f:0x355773)
        obstacle(0,s*35,45,5.1,2)
      }else for(let j=0;j<4;j++){
        const x=s*(10+7*j),y=9+j*1.69,z=-17+s*2.963*j
        b.rod([x-4,0,z+1],[x,y,z],.023,.034,ivory)
        box(x,y,z,2.14,2.14,.16,[red,0x2972a3,gold,0x29553d][j],-.26,.13,.785)
      }
    }
  }else{
    for(let s of sides){
      const w=pid===1?23.616:31.286
      const x=s*22
      pool(b,x,0,w,58,pid>5?0x3c91b8:0x4a9b9b)
      obstacle(x,0,w+.33,58,1.4,'water')
      if(pid>5)for(let k=0;k<3;k++){
        const dx=x+s*(k-1)*7.526,z=k*14-15
        b.blob(dx,.546,z,2.415,.621,1,ivory)
        b.cyl(dx,2.618,z,.037,.071,4.282,ink)
        b.cyl(dx+.612,3.282,z,.013,1.378,3.183,k%2?0xfcc965:0xffedcc,3,0,.461)
      }
      if(pid===1)for(let j=-1;j<=1;j++){
        b.cyl(x,.461,17*j,2.213,2.404,.72,stone,20)
        b.cyl(x,2.53,17*j,.132,.329,4.55,0xb1eafa)
        b.ball(x,4.67,17*j,.72,.41,.72,0xb6ebff)
      }
    }
    box(0,-.003,0,9,.069,88,pid>5?0xca9366:0xeadac3);patch(0,0,9,88,'#ad967c','walk')
    for(let s of sides)for(let j=-3;j<=3;j++){
      if(j%2)lamp(b,4.145*s,j*10)
      else bench(b,s*3.32,j*10,s)
    }
  }
  sign(root,-8,1.16,33.75,7,.989,0,lot.name,'#ffefd3','#26534a')
  box(-8,.831,33.391,7.31,1.747,.58,green);obstacle(-8,33.39,7.31,.6,1.71)
  b.ring(0,.171,24,1.589,.053,0x67efcd,PI/2,0,0,32)
  for(const side of sides)for(let i=-3;i<=3;i++)tree(i*10,side*40,1.22,pid>5?5:0)
}
function lotScene(ctx,lot){
  const {scene,block,rect}=ctx,{cx,cz,yaw,id,cs,sn,toWorld}=lot
  const root=group(scene,cx,0,cz);root.rotation.y=yaw
  const b=new Batch(),r=rng(541+lot.row*31+lot.col)
  const patch=(x,z,w,d,c,kind)=>{
    const p=toWorld(x,z);rect(p.x,p.z,sn?d:w,sn?w:d,c,kind)
  }
  const obstacle=(x,z,w,d,h=2,type='prop')=>{
    const p=toWorld(x,z);block(p.x,p.z,sn?d:w,sn?w:d,h,type)
    if(type==='water')patch(x,z,w,d,'#3a7893','lake')
    if(type==='building'){
      patch(x,z,w,d,'#233d50','house')
      patch(x-.61,z-.36,w-.79,d-.79,'#72889a','house')
    }
  }
  const tree=(x,z,size,tone)=>{
    plant(b,x,z,size,r,tone);obstacle(x,z,.32,.32,2.01)
    patch(x,z,2.35,2.35,'#3d7562','tree')
  }
  for(let i=0;i<4;i++){
    const a=i*PI/2
    b.local(0,0,0,a,()=>{
      b.box(0,-.033,44.71,92.5,.047,4.746,0xe7dccc)
      for(const x of [-33,-10,10,33])b.box(x,.028,47,18.88,.092,.17,stone)
      for(const x of [-35,-14.5,14.5,35])lamp(b,x,45.565)
    })
  }
  if(id<0){
    park(lot,b,obstacle,tree,patch,root)
    b.mesh(root,{mat:cityMat});return {root,lot}
  }
  const a=builder(lot,root,obstacle)
  const generated=makeFaculty(a)||makeHeritage(a)||makeContemporary(a)
  if(!generated)throw Error('Missing 3D campus '+id)
  const object=a.finish()
  if(id===24){
    potatoTower(root,-19.5,-.16,0,.86,false)
    obstacle(-19.5,-.16,8.4,8.4,32,'building')
    sign(root,-19.5,1.45,4.98,5.237,.91,0,'钟 楼   ·   薯 塔','#ffde97','#6a3f26')
  }
  const height=object.geometry.boundingBox.max.y
  lot.height=id===24?32:height
  lot.roof=object.geometry.boundingBox.min.z
  lot.width=object.geometry.boundingBox.max.x-object.geometry.boundingBox.min.x
  const trees=[2,14,15,16,17,20,22,3,9,28,19,31,37].includes(id)?([2,14,15,16,17,3,9,37].includes(id)?2:1):
    lot.district===5?5:lot.district===1?3:lot.district===3?1:0
  const wet=[9,11,12,13,24,26,28,32,33,35,37,42,45,50].includes(id)
  const courtWide=[0,1,3,9,11,16,34,35,39,47].includes(id)
  const paving=lot.district===5?0xe9d8b7:id%3===1?0xCDC9bd:0xe1d1bc
  const plazas=12+(id%4)*1.1
  function pave(x,z,w,d,clr=paving,y=-.025){
    b.box(x,y,z,w,.035,d,clr);patch(x,z,w,d,'#7d9087','walk')
  }
  pave(0,21,plazas,45)
  pave(0,6.7,68,14.5,paving,-.02)
  pave(0,31,72,3.77,paving,-.019)
  pave(0,-36.6,76,3.437,paving,-.018)
  if(courtWide)pave(0,-13,16,35,paving,-.014)
  for(let z=1;z<=43;z+=1.38)b.box(0,.002,z,plazas,.009,.022,0xb1a795)
  for(let s of sides){
    b.box(s*(plazas/2-.346),.003,22,.191,.012,43.2,0xb6a084)
    pave(s*37,-4,3.194,86,paving,-.021)
    for(let j=0;j<7;j++){
      tree(s*(40.298+r(-.69,.69)),j*11-33,r(.831,1.416),j%3===0&&trees!==5?0:trees)
      if(j%2===0)bench(b,s*35.166,j*11-32,s)
    }
    for(let j=0;j<4;j++){
      const x=s*(12.132+j*7.829)
      tree(x,39.711+r(-.981,.982),r(.813,1.24),trees)
    }
    if(wet){
      const x=s*21.73
      const reach=[12,13,24,33,37,42,45].includes(id)?2.73:10.427
      pool(b,x,(reach+27.93)/2,22.42,27.93-reach,id===9?0x548fa2:0x4fabb9)
      obstacle(x,(reach+27.93)/2,22.5,28.08-reach,1.7,'water')
      for(let k=0;k<17;k++){
        const dx=x+r(-9.89,9.89),dz=r(reach+1.5,27.1)
        b.cyl(dx,.113,dz,.426,.426,.051,0x548348,8)
        if(k%3)b.blob(dx,.185,dz,.196,.143,.15,0xffb2bf)
      }
      if(id===9){
        pool(b,s*19.727,-6.582,23.1,30.944,0x488f96)
        obstacle(s*19.727,-6.582,23.1,30.944,1.7,'water')
        for(let k=0;k<18;k++){
          const q=r(0,1)
          b.blob(s*(8.987+q*21),.218,-20.881+r(-.7,.667),1.436,.881,1.151,gray,.1,.18,.33)
        }
      }
    }else if([10,18,25,40,48].includes(id)){
      const x=s*21
      b.box(x,-.012,21.1,22,.038,15.642,0x76a549)
      for(let k=0;k<7;k++)b.box(x-9.25+k*3.047,.011,21.1,1.496,.012,15.593,0x7cac4d)
      for(const k of [-1,1])b.box(x+k*10.754,.257,21,.676,.575,15.8,0x497943)
      for(let j=0;j<3;j++)tree(s*30.61,14.53+j*7.241,r(1.266,1.845),0)
    }else{
      for(let j=0;j<3;j++)tree(s*30.61,14.53+j*7.241,r(.866,1.386),trees)
      for(let k=0;k<2;k++){
        const x=s*(16.329+k*6.171),z=20.887
        b.box(x,.228,z,4.37,.422,12.614,stone)
        b.box(x,.474,z,4.18,.217,12.452,0x5f8c40)
        for(let j=0;j<15;j++)b.blob(x+r(-1.55,1.55),.735,z+r(-5.29,5.29),.639,.484,.817,j%5?0x68983f:trees===2?0xec7399:0xeab73d,.41,r(),.1)
        obstacle(x,z,4.354,12.56,.886)
        patch(x,z,4.34,12.53,'#578045','tree')
      }
    }
    for(const z of [9.08,27.58]){
      lamp(b,s*(plazas/2+1.227),z)
      bench(b,s*(plazas/2+2.49),z,s)
    }
    for(let j=0;j<3;j++)tree(s*(14.08+j*8.134),-39.995,r(1.025,1.362),trees)
  }
  // Flank gardens and smaller courtyard buildings adapt to the frontage of each school.
  const edge=lot.width/2
  const highRise=[6,24,26,32,33,34,35,36,37,38,39,40,45].includes(id)
  for(let s of sides){
    const x=s*28.884
    if(edge<22.32||lot.roof> -18.52&&![19,34,39].includes(id)){
      const z=lot.roof> -18.52?-22.168:-11.56
      const floors=highRise?4:2+(id%2),h=3.18*floors
      const col=highRise?ivory:[0xb06742,0xd7ad86,0xab5845][id%3]
      b.box(x,h*.5,z-6.15,11.67,h,11.96,col)
      for(let j=0;j<floors;j++){
        const y=1.563+j*3.164
        for(let k=-2;k<=2;k++){
          b.box(x+k*2.113,y,z-.097,1.46,1.796,.264,glass)
          b.box(x-s*5.879,y,z-6.211+k*2.15,.161,1.737,1.315,glass)
        }
        b.box(x,y+1.317,z-6.156,12.141,.227,12.398,stone)
      }
      b.box(x,h+.077,z-6.064,12.57,.341,12.968,highRise?stone:slate)
      if(!highRise)for(const side of sides)b.box(x,h+.884,z-6.13+side*3.257,12.741,.301,6.728,id%2?slate:0x8a4732,.221*side)
      obstacle(x,z-6.145,11.738,12.244,h+.417,'building')
      pave(x,z+2.353,6.61,5.121,paving,-.023)
    }
    if(edge<19.3&&id!==9){
      for(let j=0;j<3;j++)tree(s*(edge+3.74),-3-j*7.143,r(1.108,1.663),j%2?trees:0)
    }
    for(let j=0;j<3;j++){
      const xx=33.85-j*3.647
      if(xx<edge+1.08||id===9)continue
      tree(s*xx,r(.288,2.711),r(1.186,1.549),j%2?trees:0)
    }
    for(let j=0;j<6;j++){
      const xx=7.86+j*5.62
      if([19,39,51].includes(id))break
      tree(xx*s,r(-33.82,-31.314),r(1.25,2.221),j%3===0?trees:id%2?3:0)
    }
    if(!wet||[9,11,28].includes(id)){
      const x0=[0,1,3,7,9,11,16,28].includes(id)?10.765:14.851
      const t=id%4===1?2:trees
      for(let k=0;k<2;k++)tree(s*(x0+6.277*k),8.42+r(-.93,.382),r(.973,1.612),t)
    }
    const x0=wet?34.63:10.78
    for(let k=0;k<3;k++){
      const z=13.267+6.324*k
      b.box(x0*s,.178,z,1.976,.359,3.929,stone)
      b.box(x0*s,.424,z,1.818,.218,3.813,0x518441)
      for(let j=0;j<8;j++){
        b.blob(x0*s+r(-.6,.6),r(.521,.808),z+r(-1.48,1.48),.31,.373,.361,[0xf8bb41,0xfc794c,0xf4ebcc,0xf5a8be][id%4],.294,.56,.167)
      }
      obstacle(x0*s,z,1.986,3.945,.662)
    }
    if([0,1,3,11,15,16,18,27,28,31,43,52].includes(id)){
      const x=s*(plazas*.5-.476)
      for(let j=0;j<6;j++){
        const z=2.254+2.015*j
        b.cyl(x,.232,z,.464,.311,.443,0xb86334,8)
        b.blob(x,.624,z,.53,.421,.514,j%2?0xe96838:0xeebd37)
      }
    }
  }
  if(id===48){
    b.cyl(0,.341,10.74,4.089,4.136,.618,stone,24)
    b.cyl(0,.724,10.74,3.98,4.03,.25,0xc6452c,32)
    b.cyl(0,.897,10.74,2.872,2.89,.153,0xffc12a,28)
    plant(b,0,10.74,.723,r,5)
    obstacle(0,10.74,7.99,7.99,1.244)
  }
  // Campus name stone, route badge and arrival marker.
  const color=regions[lot.district][1]
  b.box(-8.688,1.053,18.14,6.945,2.115,.798,ink)
  b.box(-8.688,.215,18.151,7.529,.469,1.137,gray)
  b.box(-8.688,2.167,18.151,7.086,.112,.921,color)
  sign(root,-8.688,1.37,18.549,6.538,1.124,0,lot.school,'#fff4cb','',codeFont)
  obstacle(-8.688,18.149,7.24,1,2.15)
  b.box(6.85,1.899,26.32,1.62,3.81,.411,ink)
  for(const s of sides){
    sign(root,6.85,3.112,26.32+s*.218,1.468,1.044,s<0?PI:0,lot.no,'#153040',color,'900 138px Arial')
    sign(root,6.85,1.478,26.32+s*.218,1.483,1.783,s<0?PI:0,'导览'+id,'#fff','#203544','',(g,w,h)=>{
      g.fillStyle='#fff';g.textAlign='center'
      g.font='bold 34px Microsoft YaHei';g.fillText('校际线',w/2,64)
      g.fillStyle=color;g.font='bold 29px Arial';g.fillText('BUS',w/2,125)
    })
  }
  obstacle(6.85,26.32,1.62,.436,3.86)
  b.ring(0,.041,19,1.78,.054,0xffbe46,PI/2,0,0,42)
  for(let j=0;j<4;j++)b.box(.01,.017,11.6+j*1.45,.145,.018,.748,0xe6b94f)
  b.mesh(root,{mat:cityMat})
  return {root,lot,object}
}
export function city(ctx){
  const {scene,surface,rect,block}=ctx
  const segments=[],marks=new Batch(),mid=span*4
  function boulevard(x,z,len,vert,connector=false){
    const width=connector?8:13
    const w=vert?width:len,d=vert?len:width
    surface(x,z,w,d,connector?-.002:vert?-.006:-.001,0x636d7b,'road')
    rect(x,z,w+(vert?5:0),d+(vert?0:5),'#88999b','road')
    const count=Math.floor(len/5.6)
    marks.local(x,0,z,vert?0:PI/2,()=>{
      const start=-len/2
      for(let i=0;i<count;i++){
        const q=start+(i+.5)*len/count
        const axis=(vert?z:x)+q
        if(!connector&&Math.abs(axis/112-Math.round(axis/112))<.087)continue
        marks.box(0,.007,q,.143,.013,2.765,0xffc560)
        for(const side of sides)marks.box(side*(width/2-.62),.009,q,.136,.013,len/count-.02,ivory)
      }
      if(!connector)for(let i=-4;i<=4;i++){
        const v=i*span-(vert?z:x)
        if(Math.abs(v)>len/2)continue
        for(const s of sides)if(Math.abs(v+11*s)<len/2)for(let k=-7;k<=7;k++)
          marks.box(k*.793,.018,v+9.434*s,.394,.013,2.48,0xfff4d8)
      }
    })
  }
  for(let i=-4;i<=4;i++){
    if(i){
      boulevard(i*span,0,mid*2+13,true);boulevard(0,i*span,mid*2+13,false)
    }else for(const s of sides){
      boulevard(0,280*s,336,true);boulevard(280*s,0,336,false)
    }
  }
  for(const x of [-40,40]){
    boulevard(x,-96,32,true,true);boulevard(x,100,24,true,true)
  }
  boulevard(0,101.5,21,true,true)
  for(const z of [8,61])for(const side of sides)boulevard(102.5*side,z,19,false,true)
  for(const side of sides){
    marks.box(0,.623,side*(extent+.25),extent*2,.996,.376,gray)
    marks.box(side*(extent+.25),.623,0,.376,.996,extent*2,gray)
    const greenbelt=new Batch(),random=rng(4321+side)
    for(let k=-46;k<=46;k++){
      const x=k*10.2
      plant(greenbelt,side*(extent+random(5,18)),x,random(1.25,2.463),random,k%4===0?3:0)
      plant(greenbelt,x,side*(extent+random(6,17)),random(1.25,2.245),random,side===1?5:k%3===0?3:0)
    }
    greenbelt.mesh(scene,{mat:cityMat,cast:false})
  }
  marks.mesh(scene,{mat:cityMat,cast:false})
  for(const lot of lots)segments.push(lotScene(ctx,lot))
  return {segments,update(p,night){
    nightMix.value=night
    for(const {root,lot} of segments)root.visible=(lot.cx-p.x)**2+(lot.cz-p.z)**2<282**2
  }}
}
