import * as T from 'three'
import {Batch,PI,TAU,group,blobShadow,rng,clamp,lerp,turn} from './mesh.js'
const cloth=0xfff7e8, ink=0x1d2638,black=0x171a26
export const jackets=[0x1559c1,0xe95a28,0x209773,0x2e2d39,0xc13945,0xeab035]
export const jacketNames=['学院蓝','落日橘','松石绿','曜石黑','莓果红','向日葵']
const skintones=[0xf0af80,0xf7bf94,0xe7a473,0xc68c62,0xf3bc94,0xfac296]
const hairs=[0x281f24,0x3c2a26,0x201d26,0x482e25,0x1b1a20,0x58332a]
// Each ring describes height, radii and horizontal offsets of a tailored cross-section.
function form(batch,c,rings,n=12,power=.75){
  const start=batch.pos.length/3, col=new T.Color(c)
  const curve=x=>Math.sign(x)*Math.pow(Math.abs(x),power)
  for(let j=0;j<rings.length;j++){
    const [y,w,d,z=0,x=0,lit=1]=rings[j]
    for(let i=0;i<n;i++){
      const a=i*TAU/n
      const px=curve(Math.cos(a)),pz=curve(Math.sin(a))
      batch.pos.push(x+px*w,y,z+pz*d)
      const l=Math.hypot(px,pz)
      const k=j===0?-.54:j===rings.length-1?.46:0
      batch.norm.push(px/l,k,pz/l)
      batch.col.push(col.r*lit,col.g*lit,col.b*lit)
      if(j){
        const v=start+j*n+i,w=start+j*n+(i+1)%n
        batch.idx.push(v-n,v,w,w,w-n,v-n)
      }
    }
  }
  const e=start+n*(rings.length-1)
  for(let i=1;i<n-1;i++)batch.idx.push(start,start+i,start+i+1,e,e+i+1,e+i)
}
function pocket(b,x,y,z,w,h,d,col) {
  const r=Math.min(h*.24,.034)
  form(b,col,[
    [y-h*.5,w*.39,d*.41,z,x,.76],[y-h*.5+r,w*.5,d*.5,z,x,.92],
    [y+h*.5-r,w*.5,d*.5,z,x,1],[y+h*.5,w*.39,d*.38,z,x,1.11]],10,.47)
}
export function person(parent,variant=0,style=0){
  const hero=variant===0, rand=rng(variant*275+42), female=!hero&&variant%2===1
  const skin=hero?0xffbe8a:skintones[variant%6], hair=hero?0x231f29:hairs[variant%6]
  const jacket=hero?jackets[style]:[0x336398,0xd46448,0xe3a137,0xe5d8b4,0x369684,0xd27486,0x334253,0x84bec9,0x7b75ad][variant%9]
  const pants=hero?0x2a3445:[0x303a55,0x474154,0x3c6892,0x315479,0x7d6654][variant%5]
  const shoes=hero?0xfdf8ea:variant%3?cloth:0x30323c, trim=hero?0xff622e:jacket
  const skirt=female&&(variant%3!==2),varsi=hero||variant%4===2
  const root=group(parent), body=group(root),upper=group(body,0,.95,0),head=group(upper,0,.666,-.024)
  const size=hero?1:female?rand(.86,.945):rand(.92,1.015)
  body.scale.setScalar(size)
  const b=new Batch()
  form(b,jacket,[[-.109,.187,.134,0,0,.73],[-.056,.225,.153],[.085,.232,.169],[.215,.215,.158],[.448,.248,.153],[.504,.233,.15],[.544,.16,.119]],12)
  form(b,hero?0x113b86:jacket,[[-.112,.201,.14],[-.058,.215,.155]])
  if(varsi) {
    for(let i=0;i<2;i++)form(b,cloth,[[-.107+i*.03,.21,.149],[-.098+i*.03,.212,.154]])
    b.box(0,.215,-.16,.019,.564,.02,cloth)
    for(let i=0;i<4;i++)b.ball(.008,.021+i*.111,-.171,.015,.015,.009,0xe3e3cf)
    b.box(-.13,.344,-.166,.073,.084,.011,cloth)
    b.box(-.13,.343,-.176,.053,.063,.011,jacket)
    b.box(-.13,.343,-.184,.022,.053,.011,cloth,0,0,.4)
    for(let s of [-1,1])b.box(.16*s,.09,-.137,.02,.146,.017,cloth,0,0,-.56*s)
  }
  b.cyl(0,.566,-.025,.089,.091,.184,skin)
  if(hero||variant%3===2){
    b.ball(0,.503,.074,.275,.122,.213,0xe1ded3)
    b.ball(0,.527,.082,.254,.124,.182,cloth)
    b.ball(0,.454,.197,.188,.11,.12,0xf9f6ed)
    b.ring(0,.537,.035,.167,.049,0xfef9ed,PI*.57)
    for(const s of [-1,1])b.rod([s*.065,.545,-.142],[s*.074,.341,-.184],.008,.011,cloth)
  }
  if(skirt)form(b,pants,[[-.40,.287,.224],[-.33,.271,.21],[-.035,.208,.155]],14)
  b.mesh(upper)
  let backpack
  if(hero||variant%4!==3){
    const b=new Batch()
    const pack=hero?0x20293d:[0x61422c,0xb47144,0xf0dabe,0x24344c][variant%4]
    for(const s of [-1,1]){
      b.rod([s*.213,.455,-.105],[s*.21,.478,.185],.04,.036,pack)
      b.rod([s*.197,.478,-.105],[s*.19,.154,-.138],.026,.039,pack)
      b.rod([s*.19,.154,-.138],[s*.21,.025,.23],.018,.021,pack)
    }
    pocket(b,0,.163,.251,.355,.465,.236,pack)
    pocket(b,0,.16,.284,.333,.441,.211,hero?0x33425c:pack)
    pocket(b,0,.005,.261,.39,.109,.265,hero?0x151c29:ink)
    pocket(b,0,.109,.386,.311,.185,.097,pack)
    if(hero){
      b.box(0,.162,.437,.282,.011,.008,0x0d1320)
      b.box(-.104,.138,.447,.014,.05,.013,0xf0af58,0,0,-.21)
      b.box(0,.278,.397,.087,.083,.014,0xd78649,0,0,PI/4)
      for(const s of [-1,1])b.box(s*.013,.278,.408,.009,.039,.009,0x653b2d)
      b.box(.094,.083,.439,.073,.031,.009,0xe3dbbc)
      b.box(.094,.083,.444,.059,.011,.006,0xbd4737)
      for(const s of [-1,1]){
        pocket(b,s*.181,.099,.264,.049,.131,.162,0x15223b)
        b.box(.151*s,.219,.367,.017,.098,.022,0x101827)
        b.box(.158*s,.206,.377,.027,.021,.012,0xa4a7a5)
      }
      b.cyl(-.206,.196,.255,.035,.035,.099,0xc0d6d8)
      b.cyl(-.206,.253,.255,.032,.032,.031,0x2f536a)
      b.rod([.203,.219,.318],[.236,.063,.385],.022,.012,0xff542b)
      b.box(.226,.054,.384,.044,.069,.014,0xff6230,.22,.15,.24)
    }
    backpack=b.mesh(upper)
  }
  const face=new Batch()
  form(face,skin,[[-.135,.073,.091,-.035],[-.082,.123,.131,-.026],[.05,.156,.154,-.016],[.133,.141,.138],[.18,.095,.09]],12,.83)
  face.blob(0,-.017,-.168,.017,.024,.019,skin)
  for(const s of [-1,1]){
    face.ball(.149*s,-.005,.012,.039,.05,.03,skin)
    face.ball(.068*s,.009,-.156,.018,.024,.011,0x221b22)
    face.box(.068*s,.046,-.158,.054,.009,.01,hair,0,0,s*.072)
    if(!hero&&variant%5===2)face.ring(.067*s,.011,-.169,.052,.008,0x362639,0,0,0,10)
  }
  face.box(0,-.071,-.159,.048,.006,.006,0xa55850)
  face.ball(0,.105,.018,.185,.179,.195,hair)
  face.blob(0,.043,.08,.164,.143,.137,hair)
  if(female){
    face.ball(0,-.037,.132,.183,.246,.124,hair)
    if(variant%4===1){
      face.ball(0,.18,.195,.106,.111,.115,hair)
      face.ball(0,-.006,.251,.087,.236,.103,hair,-.14)
    }
  }
  const c2=hero?0x322831:hair
  for(let k=0;k<(hero?17:9);k++){
    const a=TAU*k/(hero?17:9),s=Math.sin(a),cs=Math.cos(a)
    const ht=rand(.064,.126)+(cs>0?-.023:cs<-.61?.082:.01)
    face.blob(.137*s,ht,.155*cs,.065,rand(.097,.151),.067,k%4?hair:c2,cs*.24,a+.2,s*.3)
  }
  for(let k=0;k<(hero?11:4);k++){
    const a=rand(0,TAU)
    face.blob(Math.sin(a)*.102,.215+rand(-.03,.024),.121*Math.cos(a),.08,.077,.116,k%3?hair:c2,rand(-.45,.45),a,.3)
  }
  face.mesh(head)
  const legs=[],arms=[]
  for(const s of [-1,1]){
    const thigh=group(body,.111*s,.873,0),knee=group(thigh,0,-.383,0)
    const leg=new Batch(),shin=new Batch()
    form(leg,pants,[[-.432,.083,.085,0,s*.015],[-.347,.098,.11,-.014,s*.01],[-.109,.114,.135],[.04,.11,.117]],10)
    if(hero){
      pocket(leg,.088*s,-.211,.02,.091,.183,.167,0x374356)
      leg.box(.133*s,-.153,.019,.015,.047,.171,0x242d40)
    }
    form(shin,skirt?skin:pants,[[-.367,.067,.078],[-.311,.086,.086],[-.25,.079,.092],[ -.097,.101,.106],[.036,.088,.092]],10)
    if(hero||skirt)shin.cyl(0,-.338,0,.085,.081,.064,hero?ink:cloth)
    form(shin,shoes,[[-.472,.092,.147,-.054],[-.425,.097,.16,-.056],[-.374,.086,.143,-.043],[-.329,.074,.09,.002]],12,.66)
    form(shin,cloth,[[-.486,.097,.153,-.057],[-.446,.101,.163,-.057]],12,.66)
    shin.box(0,-.379,.092,.127,.047,.018,trim)
    shin.box(s*.093,-.401,-.035,.014,.034,.138,trim,0,0,0)
    leg.mesh(thigh);shin.mesh(knee)
    legs.push({thigh,knee,s})
    const shoulder=group(upper,s*.247,.444,-.004),elbow=group(shoulder,.046*s,-.285,-.009)
    const sleeve=hero?jacket:varsi?cloth:jacket
    const a=new Batch(),f=new Batch()
    form(a,sleeve,[[-.33,.079,.088,0,.053*s],[-.20,.094,.106,0,.041*s],[-.021,.106,.119],[.044,.089,.103,-.004,-.009*s],[.083,.057,.076,0,-.028*s]],10)
    form(f,sleeve,[[-.255,.06,.06,-.045],[-.224,.075,.081,-.034],[-.165,.085,.092,-.02],[-.051,.089,.095],[.044,.074,.076]],10)
    if(varsi) {
      f.cyl(0,-.236,-.042,.073,.06,.07,jacket)
      f.cyl(0,-.242,-.042,.068,.066,.013,cloth)
      form(a,cloth,[[-.171,.1,.112,0,s*.035],[-.137,.102,.114,0,s*.027]],10)
      form(a,cloth,[[-.209,.096,.108,0,s*.042],[-.194,.097,.109,0,s*.04]],10)
    }
    f.ball(.004*s,-.333,-.058,.055,.101,.068,skin,.13)
    f.ball(-s*.036,-.311,-.104,.026,.052,.029,skin,.28)
    a.mesh(shoulder);f.mesh(elbow)
    arms.push({shoulder,elbow,s})
  }
  const shadow=blobShadow(root,1.18,.74,.57)
  let phase=rand(0,TAU),walk=0
  function pose(t,speed,dt,ride=false,jump=0,action=0,indoor=''){
    walk=lerp(walk,clamp(Math.abs(speed)*.58,0,1),Math.min(1,dt*13))
    const run=clamp((speed-2.8)/3,0,1),a=walk*(.48+.38*run)
    if(!ride)phase+=dt*(4.8+speed*1.29)
    const swing=Math.sin(phase)*a,idle=Math.sin(t*2.5+variant)
    body.position.y=ride?.115:Math.sin(phase*2-PI/2)*.039*walk+.012*walk
    body.rotation.y=ride?0:-swing*.088
    upper.rotation.x=ride?-.18:-.034-.16*walk*run-jump*.07
    upper.rotation.y=ride?0:swing*.268
    upper.position.y=.95+idle*.004
    head.rotation.x=ride?.14:.05+idle*.027+run*.09
    head.rotation.y=ride?0:-swing*.15+.092*Math.sin(t*1.03+variant)*(1-walk)
    for(let i=0;i<2;i++){
      const {thigh,knee,s}=legs[i],{shoulder,elbow}=arms[i]
      knee.visible=indoor!=='sleep'
      const wave=s*Math.sin(phase)
      thigh.rotation.x=ride?1.16:s*swing+.128*walk+jump*(s>0?.96:.24)
      knee.rotation.x=ride?-1.43:-.06-walk*Math.max(0,-s*Math.cos(phase))*(.64+.71*run)-jump*.83
      shoulder.rotation.x=ride?.83:action?2.32:-s*swing*.91-.098-run*.38+jump*.16
      shoulder.rotation.z=ride?s*.03:s*(action?-.254:.029+idle*.016+run*.054+jump*.6)
      elbow.rotation.x=ride?.42:action?.42:.207+.21*walk+.79*run+.082*wave*walk
    }
    body.rotation.x=0
    if(backpack)backpack.visible=!['sleep','sit','eat'].includes(indoor)
    if(indoor==='sleep'){
      body.rotation.x=-PI/2
      body.rotation.y=PI
      body.position.set(0,1.054,.886)
      upper.rotation.x=-.04
      head.rotation.x=.05
    }else{
      body.position.z=0
      if(indoor==='sit'||indoor==='eat'){
        body.position.y=.61/size-.881
        upper.rotation.x=-.158
        head.rotation.x=.052+idle*.041
        for(const limb of legs){
          limb.thigh.rotation.x=1.535
          limb.knee.rotation.x=-1.6
        }
        for(const arm of arms){
          arm.shoulder.rotation.x=.69
          arm.shoulder.rotation.z=-arm.s*.13
          arm.elbow.rotation.x=1.018+(indoor==='eat'&&arm.s===1?.96:.09)*(.5+.5*Math.sin(5*t))
        }
      }
      if(indoor==='tray')for(const arm of arms){
        arm.shoulder.rotation.x=.493;arm.elbow.rotation.x=1.12
      }
    }
    shadow.visible=!ride&&!indoor
  }
  return {root,body,pose,shadow,upper}
}

export function scooter(parent,c=0x22bba7){
  const g=group(parent),b=new Batch()
  for(const z of [-.625,.602]){
    b.ring(0,.294,z,.219,.068,0x1c2530,0,PI/2,0,24)
    b.cyl(0,.294,z,.186,.186,.107,0x91a4ab,16,0,0,PI/2)
    b.cyl(0,.294,z,.122,.122,.142,0x293647,14,0,0,PI/2)
    b.cyl(0,.294,z,.053,.053,.186,0xb2c5c1,12,0,0,PI/2)
    for(const s of [-1,1])b.rod([s*.098,.294,z],[s*.098,.563,z+.079],.029,.03,ink)
  }
  b.box(0,.267,-.016,.39,.089,.94,black)
  b.box(0,.315,-.016,.424,.056,.924,c)
  b.box(0,.353,-.016,.378,.011,.86,0x3b4650)
  b.ball(0,.555,.397,.241,.229,.434,c)
  b.box(0,.635,.269,.44,.23,.513,c)
  b.ball(0,.77,.337,.199,.086,.413,ink)
  b.ball(0,.81,.337,.193,.075,.409,0x423c3c)
  b.ball(0,.67,.788,.157,.076,.051,0xff4326)
  b.box(0,.543,.832,.214,.121,.021,0xffdb73)
  b.ball(0,.574,-.473,.222,.391,.113,c,-.23)
  b.ball(0,.54,-.649,.123,.071,.245,c)
  b.rod([0,.57,-.5],[0,1.14,-.418],.049,.059,0x39454d)
  b.box(0,1.123,-.442,.64,.055,.054,ink)
  for(const s of [-1,1]){
    b.rod([s*.31,1.12,-.45],[s*.303,1.1,-.293],.035,.034,black)
    b.rod([s*.233,1.14,-.438],[s*.376,1.311,-.492],.012,.012,black)
    b.ball(s*.376,1.323,-.496,.072,.051,.033,0x394654)
  }
  b.ball(0,1.108,-.446,.177,.126,.135,c)
  b.cyl(0,1.106,-.564,.097,.097,.027,0xfff2bc,18,PI/2)
  b.cyl(0,1.106,-.375,.066,.066,.027,0x142436,18,PI/2)
  b.mesh(g)
  blobShadow(g,1.23,2.36,.57)
  return g
}

