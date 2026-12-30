import * as T from 'three'
import {PI,TAU} from './mesh.js'
import {stone,ivory,gray,ink,brick,red,gold,glass,aqua,green,slate,sides} from './architecture.js'

export function makeContemporary(a){
  const {id,b,r,box,cyl,rod,label,local,block,arch,pillar,colonnade,pane,grid,mass,wing,wall,entrance,steps,clock,hip,gable,dome,flag,star,drums,balcony}=a
  function facadeArc(x,z,radius,angle,count,height,base=0,c=glass,edge=ivory,floors=4){
    const w=radius*2*Math.tan(angle*.5/count)
    for(let j=0;j<count;j++){
      const t=angle*((j+.5)/count-.5)
      local(x,base,z,t,()=>{
        box(0,height/2,radius,w+.062,height,.436,c)
        box(-w/2,height/2,radius+.291,.174,height,.226,edge)
        for(let f=0;f<=floors;f++)box(0,height*f/floors,radius,w+.14,.25,1.032,edge)
      })
    }
  }
  function redBird(x,z,sz){
    const pts=[]
    for(let i=0;i<=24;i++){
      const t=i/24
      pts.push(new T.Vector2(Math.cos(PI*(.79+t*1.16))*(4.23+.612*t),4.61+Math.sin(PI*(.79+t*1.16))*4.392))
    }
    for(let i=0;i<=24;i++){
      const t=1-i/24
      pts.push(new T.Vector2(Math.cos(PI*(.79+t*1.16))*(4.23+.612*t-1.664*Math.sin(PI*t)),4.61+Math.sin(PI*(.79+t*1.16))*(4.392-2.638*Math.sin(PI*t))))
    }
    const shape=new T.Shape(pts)
    const blade=new T.ExtrudeGeometry(shape,{depth:.71,bevelEnabled:false})
    b.shape(blade,x,.4,z,sz,sz,sz,0xc51e23,0,-.279,0)
    const points=[[-2.76,.788],[-4.057,4.678],[-3.71,6.845],[-2.126,10.53],[-2.247,12.663],[-1.544,11.722],[-1.47,10.127],[-1.845,7.196],[-.318,8.38],[-1.156,5.87],[-.833,3.93],[1.332,1.469],[1.214,.425]]
    const fin=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)))
    b.shape(new T.ExtrudeGeometry(fin,{depth:.837,bevelEnabled:false}),x,.244,z+.421,sz,sz,sz,0xe33126,0,.38,.025)
    cyl(x,.193,z,6.211*sz,6.311*sz,.399,0x9e9c94,36)
    b.ring(x,.41,z,5.56*sz,.047,stone,PI/2,0,0,36)
    for(let i=0;i<12;i++){
      const a=i*PI/6;box(x+5*sz*Math.sin(a),.431,z+5*sz*Math.cos(a),.127,.079,.613,ivory,0,a)
    }
    block(x,z,7.63*sz,3.713*sz,10.31)
  }
  switch(id){
    case 6:{
      const russet=0x994434
      wing(6.325,-4.332,32.817,13,20.323,brick,6,17,russet,'ribbon')
      for(let x=-7;x<=23;x+=3.719)box(x,10.449,-3.471,.435,20.898,2.442,russet)
      for(let j=0;j<7;j++)box(6.834,1.255+j*3.278,-3.014,32.255,.322,1.933,russet)
      drums(-16.54,-8.211,7.532,17.488,22,aqua)
      for(let i=1;i<6;i++)cyl(-16.54,i*3.112,-8.211,7.772,7.772,1.045,brick,32)
      mass(-8.918,.562,6.131,15.335,24.86,russet)
      for(let j=0;j<3;j++)label(-8.889,18.64-3.07*j,.666,3.827,3.342,'明德楼'[j],'#f9edd8','','bold 165px KaiTi')
      b.ring(-8.89,21.921,.706,1.232,.078,stone)
      entrance(1.42,-3.01,8.453,.91)
      break
    }
    case 8:{
      drums(0,-12.66,15.588,13.344,26,aqua)
      cyl(0,13.171,-12.66,15.997,15.997,2.195,0xc5cfce,48)
      for(let i=0;i<4;i++)cyl(0,1.13+3.467*i,-12.66,15.963,15.963,.619,0xc4bfba,48)
      wall(0,1.239,3.267,11.628,11.38,7,5,0x7eb4be,0xb9d4d7,.111)
      for(const s of sides)box(s*6.043,6.896,2,1,12.292,3.21,stone)
      entrance(0,3.469,6.47,1.329,2.884)
      box(0,.884,7.436,24.9,1.761,.934,0xa99e8f)
      label(0,.979,7.938,7.586,1.19,'汉 卿 会 堂','#27252a','','bold 145px KaiTi')
      block(0,7.442,25,1,1.83)
      break
    }
    case 11:{
      // Reflecting terrace and overhanging banyans.
      box(0,.071,-7,31.14,.16,23.892,0x5a9da9)
      box(0,.189,-7,30.68,.081,23.486,0x86bcc0)
      block(0,-7,30.888,23.86,.82)
      for(let j=0;j<96;j++)box(r(-14,14),.236,r(-18,4),r(.32,1.829),.01,.029,0xceebe4)
      for(let s of sides){
        const x=17.271*s
        box(x,.169,-6,3.718,.342,27.369,stone)
        box(s*14.837,.252,-7,.158,.123,23.464,ink)
        for(let k=0;k<4;k++)rod([x,0,-4],[x+r(-3.5,3.5),r(7.5,11),-4+r(-3,3)],.189,.566,0x5d4933)
        for(let i=0;i<18;i++)b.blob(x+r(-5,5),r(8.4,12.2),-4.237+r(-4.713,4.513),r(2.68,4.293),2.436,3.844,i%2?0x437d3e:0x628a33,.276,r(),.33)
        for(let i=0;i<26;i++)cyl(x+r(-5,5),r(5.4,7.416),r(-7,-1),.022,.011,r(2.891,6.562),0x56622c,5)
        block(x,-4,1.49,1.4,8)
        for(let j=0;j<7;j++)box(s*(3.881+j*3.1),.29,5.836,3.056,.597,1.682,gray)
      }
      box(0,.186,6.878,4.6,.423,5.291,stone)
      box(0,3.948,11.81,20.262,.384,4.054,slate)
      for(const s of sides)box(s*9.281,2.013,11.868,.321,4.009,3.869,stone)
      label(0,3.823,13.871,4.134,.715,'合 一 亭','#f2cf82','#304741')
      break
    }
    case 12:{
      mass(0,-4,29.448,14,6.732,0x579788)
      wall(0,.34,-3.747,29.293,6.093,17,3,0x508687,ivory,.106)
      box(0,.221,-6.748,34.56,.46,22.331,stone)
      for(let j=-2;j<=2;j++)for(let side of sides){
        const x=j*6.359,z=side>0?2.364:-13.682
        const radius=3.224
        for(let i=0;i<12;i++){
          const t=(i+.5)/12*PI
          box(x+radius*Math.cos(t),8.263-1.263*Math.sin(t),-5.653,.875,.526,17.469,ivory,0,0,Math.atan2(1.263*Math.cos(t),radius*Math.sin(t)))
        }
        rod([x,7.821,z],[x-side*2.123,1.375,z],.275,.15,ivory)
      }
      for(let j=-2.5;j<=2.5;j++){
        box(6.359*j,5.998,2.367,.321,4.584,.483,ivory)
        box(6.359*j,2.829,2.367,.282,5.656,.367,ivory)
        for(const s of sides)rod([6.359*j,2.798,2.368],[6.359*j+s*2.733,6.969,2.368],.201,.119,ivory)
      }
      entrance(0,-3.331,5.017,.533)
      break
    }
    case 18:{
      cyl(0,6.626,-13.769,16.022,16.022,13.283,0xc8ac82,8,0,PI/8)
      block(0,-13.77,29.47,29.47,25)
      for(let k=0;k<8;k++)local(0,0,-13.769,k*PI/4,()=>{
        grid(0,1.182,14.874,12.149,11.25,4,2,0xb99d78,'tall')
      })
      cyl(0,13.448,-13.77,16.443,16.443,.616,stone,8,0,PI/8)
      cyl(0,16.318,-13.77,8.046,15.817,5.38,0x368469,8,0,PI/8)
      drums(0,-13.77,7.79,3.04,20,0x693d32,18.82)
      cyl(0,22.919,-13.77,3.01,8.467,2.875,green,8,0,PI/8)
      dome(0,23.719,-13.77,3.886,1.753,0x448573)
      colonnade(0,2.087,4.637,17.553,10.143,6,stone,.658)
      box(0,12.564,2.403,20.616,.834,6.152,stone)
      gable(0,13.051,5.474,20.288,7.552,3.872,slate,stone)
      entrance(0,1.34,6.027,2.17)
      box(0,1.06,2.47,21.2,2.12,6.435,gray)
      steps(0,5.619,20.531,2.137,11)
      break
    }
    case 19:{
      const w=23,d=-14
      for(let i=0;i<8;i++)local(0,0,d,i*PI/4,()=>{
        box(0,7.69,w*.771,18.9,15.338,7.76,0xe7d7c0)
        for(let j=-3;j<=3;j++){
          const px=j*2.124
          if(i%2)wall(px,1.76,w*.942,1.147,11.763,1,5,glass,stone,.096)
          else for(let k=1;k<6;k++)box(px,k*2.404,w*.941,1.997,.788,.176,glass)
        }
        box(0,15.428,w*.786,19.482,.602,7.522,stone)
      })
      cyl(0,15.368,d,21.66,21.99,.674,slate,8,0,PI/8)
      cyl(0,17.458,d,2.517,9.349,4.263,0xbec8c9,12)
      wall(0,.83,7.822,6.351,14.679,5,7,0x343739,gray,.082)
      entrance(0,7.756,5.84,.814)
      block(0,-14,40.192,43.491,18)
      break
    }
    case 24:{
      wing(-13,-8.04,18.662,12.664,15.595,0x8a523c,4,9,0x614135,'ribbon')
      wing(7.537,-8.45,27.581,12.222,15.168,0x674c46,4,13,0x664031,'ribbon')
      mass(-4,.297,19.32,12.614,12.823,0x764337,3.688,slate,false)
      wall(-4,4.278,.409,18.841,11.462,14,4,glass,0xad804d,.141)
      for(let i=0;i<5;i++)box(-4,i*2.888+4.055,.659,19.87,.366,.941,0x71442e)
      wall(-5,.137,.16,12.632,3.855,9,1,aqua,ivory,.119)
      for(const x of [-12,-1,4.816])pillar(x,0,.153,3.72,.24,stone)
      mass(16.167,1.648,8.266,12.636,5.421,aqua)
      wall(16.06,.47,1.836,8,4.385,6,2,aqua,ivory)
      box(16.26,5.49,-3.8,9.596,.379,13.953,stone)
      block(-4,-4.971,19.32,12.616,16)
      break
    }
    case 26:{
      const c=0xc1503d
      mass(0,0,41.446,21.872,18.686,c)
      wall(0,1,.123,40.886,17.218,16,5,0x61403b,0x733832)
      for(let i=0;i<=32;i++)box(-20.42+i*1.274,9.412,.626,.521,18.611,1.486,0xda6049)
      for(const s of sides)box(s*20.692,9.344,-9.365,1.448,18.744,22.264,c)
      box(0,19.084,-9.4,42.829,.924,22.116,c)
      entrance(0,1.431,8.384,1.293,4.019)
      box(0,5.737,1.276,13.29,.3,5.021,slate)
      label(0,20.929,1.12,16.824,2.14,a.short+'图书馆','#a93623')
      break
    }
    case 29:{
      for(const s of sides){
        wing(s*23.718,-4.886,16.479,14.995,15.482,brick,4,6,slate,'ribbon')
        wing(s*12.371,.051,8.142,18.787,20.283,0xa14a35,5,4,0xb67556,'tall')
        box(s*7.894,9.061,.678,1.928,18.129,2.051,0xa84f36)
      }
      wall(0,1,-4.117,15.627,15.073,9,5,aqua,slate)
      box(0,18.835,-6.31,19.97,3.308,15.924,brick)
      box(0,16.285,-4.372,14.391,1.082,9.335,0x573723)
      block(0,-9.27,15.911,10.346,18.44)
      entrance(0,-3.82,9.788,1.683)
      steps(0,.462,15.511,1.553,8)
      label(0,19.717,1.663,7.1,1.259,'令 希 图 书 馆','#ffe2a0')
      break
    }
    case 30:{
      wing(0,-2.221,43.294,18.221,18.611,0x8b8a84,4,13,gray,'ribbon')
      mass(0,.664,15.19,8.332,21.452,0xb8b9ac,0,stone,false)
      grid(0,10.846,.811,14.2,9.821,6,3,gray,'plain')
      wall(0,1.36,.897,10.843,6.232,7,2,glass,gray)
      for(const x of [-3.58,0,3.58])box(x,4.46,1.313,.587,6.459,1.046,stone)
      for(const s of sides){
        box(s*6.503,5.153,1.683,2.341,10.306,2.521,stone)
        box(s*14.831,2.573,-1.098,14.724,5.146,2.689,stone)
        wall(s*14.831,.68,.388,11.928,3.82,6,2,glass,gray)
      }
      box(0,9.318,1.68,15.213,2.746,2.519,stone)
      label(0,9.372,2.973,8.228,2.311,'昆 仑 堂','#363e4a','','bold 156px KaiTi')
      steps(0,1.831,12.658,1.625,9)
      steps(0,6.028,34.816,.774,5)
      break
    }
    case 32:{
      // Staggered perforations on the deep red screen and a glazed end wall.
      mass(0,-.17,39.233,13.38,13.745,0xb03525,3.861,0xb03326,false)
      wall(0,0,.092,39.094,17.477,25,7,glass,0x718581,.086)
      for(let i=0;i<30;i++){
        const x=-18.773+1.299*i
        for(let j=0;j<12;j++)if(r()>.2||j<2||i>27)box(x,5.43+j*1.036,.346+.19*Math.cos(.45*i),1.295,1.057,.546,i%2?0xc64329:0xb93c26)
        box(x-.666,11.017,.438,.083,12.382,.315,0xb4492e)
      }
      for(const s of sides)local(19.71*s,0,-7,PI*s/2,()=>wall(0,0,0,13.686,17.736,9,6,0x4d7b91,stone,.091))
      for(let i=0;i<5;i++)label(18.31,15.373-i*1.42,.818,1.328,1.421,'一丹图书馆'[i],'#fff3cd')
      box(0,4.39,-3.677,41.122,.395,15.942,stone)
      entrance(-6,.233,8.38,.529)
      break
    }
    case 33:{
      const cl=0x4f798c
      wing(13,-6.22,24.96,14.41,13.781,0xede6d9,3,7,stone,'plain')
      mass(-8,.318,18.982,18.964,19.354,cl,0,null,false)
      for(let i=0;i<4;i++)local(-8,0,-9.172,i*PI/2,()=>wall(0,.111,9.528,19,19.24,18,7,cl,0x8ca8ac,.081))
      for(let j=0;j<9;j++)box(-16.5+j*2.16,10.034,.523,.114,18.978,.114,0x718e9a)
      colonnade(-5,.023,2.363,28.234,4.343,11,ivory,.189)
      box(-5,4.564,-2,29.492,.363,10.356,ivory)
      wall(18,.179,-1.146,13.825,4.25,8,2,aqua,ivory)
      box(18,4.47,-4.849,16,.51,11.919,ivory)
      block(18,-4.175,13.899,6.117,4.55)
      entrance(-8,.413,6.46,.646)
      break
    }
    case 34:{
      const a=1.91
      for(let k=0;k<13;k++){
        const t=(k-6)*a/13
        local(0,0,19.044,PI+t,()=>{
          box(0,6.813,29.428,4.489,13.63,6.338,ivory)
          for(let i=0;i<4;i++)for(const u of sides)box(.84*u,2.017+i*3.142,26.22,1.247,1.695,.13,glass)
          box(0,13.986,29.37,4.882,.58,6.927,stone)
        })
        block(-Math.sin(t)*29.478,19.044-Math.cos(t)*29.478,4.791,5.858,14.1)
      }
      redBird(0,5.42,.966)
      break
    }
    case 35:{
      for(let s of sides){
        wing(s*14.078,-2.34,14.952,20.944,18.248,0x537584,5,9,stone,'ribbon')
        for(let i=1;i<=5;i++)box(s*14.147,3.344*i,-12.55,15.706,.345,22.061,stone)
      }
      box(0,20.217,-12.292,40.376,5.455,23.224,glass)
      facadeArc(0,-42,45.916,.96,30,4.917,17.76,glass,0xe2b45b,2)
      for(const s of sides)for(let j=0;j<3;j++)box(s*13.751,12+j*1.908,-1.45,15.269,.271,4.69,gold)
      // Keep the portal under the suspended reading rooms walkable.
      redBird(0,6.47,.61)
      break
    }
    case 36:{
      // An asymmetric stack of rounded floor plates, changing cantilever and glazing.
      for(let i=0;i<17;i++){
        const x=1.61-i*.365,z=-9+.117*i,w=27.919+Math.sin(i*.214)*4.54
        const h=.914+i*1.763,yaw=(i-8)*-.0128
        local(x,h,z,yaw,()=>{
          box(0,0,0,w,1.785,15.832,i%3===1?0x476275:0x354d5d)
          box(0,.777,0,w+.06,.364,16.674,0xf8f1df)
          for(let s of sides){
            cyl(s*w/2,0,0,7.917,7.917,1.749,0x344f65,22)
            cyl(s*w/2,.763,0,8.37,8.37,.386,ivory,24)
          }
          for(let j=0;j<12;j++)box(-w/2+w*j/12,0,8,.067,1.58,.131,gray)
        })
      }
      for(let i=0;i<6;i++)box(3.36+i*.571,16.053,1.407,.47,27.97,.344,stone,0,0,.597)
      block(0,-8.46,42.79,17.511,30)
      entrance(0,.616,7.507,.346)
      break
    }

    case 37:{
      mass(0,-6.224,26.666,14.627,23.234,glass,0,null,false)
      wall(0,1,-6.046,26.153,20.423,15,7,0x3c5667,0x7e776a,.156)
      const cl=0xae997b
      // Broad slots across the folded rainscreen reveal the dark inner box.
      for(let i=0;i<45;i++){
        const y=.381+i*.524
        let start=-13.75,end=13.75
        const gaps=[]
        if(y>6.45&&y<10.49)gaps.push([-14.1,1.42-(y-6.45)*.49])
        if(y>=10.49&&y<15.47)gaps.push([-3.812+(y-10.49)*.33,-.632])
        if(y>8.142&&y<12.27)gaps.push([6.487+(y-8.142)*.672,14.322])
        const strip=(l,h)=>{
          if(l>h)return
          const dz=.528*Math.sin(i*.187)
          box((l+h)/2,y,-2.67+dz,h-l,.474,6.331,cl)
          box((l+h)/2,y+.172,.522+dz,h-l,.135,.245,0xd2c3a9)
        }
        for(const [l,h] of gaps){strip(start,l);start=h}
        strip(start,end)
        for(const s of sides)box(s*13.721,y,-10.38,.277,.455,19.374,0x92846e)
      }
      block(0,-2.244,27.548,6.77,24)
      entrance(-3.18,.749,6.8,.637)
      break
    }
    case 38:{
      // Folded glass lantern. Creases, floor lines and corners share the same control points.
      const levels=[
        [[-6,.2,0],[5,.2,1],[7,.2,-11],[-5,.2,-12]],
        [[-6.3,7,1.2],[6.5,8,-.46],[7.6,7,-12],[-7,6,-11]],
        [[-8,17.2,-1.7],[2.45,22.7,1.87],[7.6,17.48,-11],[-5.2,19,-14]]
      ]
      const pt=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
      for(let j=0;j<2;j++)for(let i=0;i<4;i++){
        const A=levels[j][i],B=levels[j][(i+1)%4],C=levels[j+1][(i+1)%4],D=levels[j+1][i]
        for(let k=0;k<2;k++){
          const g=new T.BufferGeometry()
          const triangles=k?[A,C,D]:[A,B,C]
          g.setAttribute('position',new T.Float32BufferAttribute(triangles.flat(),3))
          g.computeVertexNormals()
          b.shape(g,0,0,0,1,1,1,[0xe4dbcb,0x9eaebb,0xfde4b5,0xc0cbd5][(i+j+k)%4])
        }
        for(let n=0;n<19;n++){
          const t=n/19
          rod(pt(A,D,t),pt(A,C,t),.028,.038,0x596d80,5)
          rod(pt(A,C,t),pt(B,C,t),.032,.037,0x596d80,5)
        }
        rod(A,C,.066,.066,ink);rod(A,D,.112,.112,stone);rod(C,D,.089,.089,stone)
      }
      box(0,17.247,-6.044,9.514,.217,9.481,aqua)
      block(0,-5.25,14.222,13.712,23)
      entrance(-2.39,1.486,3.96,.44)
      break
    }
    case 39:{
      const count=36,range=4.471
      for(let i=0;i<count;i++){
        const a=(i+.5-count/2)*range/count
        local(0,0,-4,PI+a,()=>{
          box(0,5.355,25.923,3.636,10.715,5.845,glass)
          for(let j=0;j<=4;j++)box(0,2.678*j,25.81,3.747,.281,6.659,ivory)
          for(let s of sides)box(s*1.352,5.37,22.95,.113,10.74,.199,stone)
        })
        block(-25.927*Math.sin(a),-4-25.927*Math.cos(a),3.671,4.482,11)
      }
      drums(0,-5.13,8.846,5.373,27,aqua)
      cyl(0,5.618,-5.13,9.741,9.741,.64,ivory,40)
      cyl(0,6.339,-5.13,6.015,6.015,.764,stone,40)
      break
    }
    case 40:{
      for(let s of sides){
        wing(s*7.964,-4,9.93,12,40.985,stone,14,6,ivory,'ribbon')
        for(let j=0;j<4;j++)box(s*(4.025+j*2.604),20.35,-3.725,.412,40.71,.758,ivory)
        mass(s*7.967,-4.83,8.266,10.89,2.787,0xc5c2b1,40.95,ivory,false)
        for(let j=0;j<4;j++)box(s*(4.705+j*2.148),42.464,-4.637,.32,3.211,.373,stone)
        wing(20.284*s,-1.568,14.427,17.381,10.824,0xc9bdab,3,5,stone)
      }
      box(0,21.1,-9.481,7.793,4.885,9.843,glass)
      b.ball(0,26.02,-8.541,3.677,3.656,3.654,0x77adbe)
      wing(0,.95,29,6.272,7.224,stone,2,11,ivory)
      entrance(0,1.133,9.428,.613)
      label(0,6.343,1.463,6.678,1.075,'光 华 楼','#a8482e','#fff1cc')
      break
    }
    case 41:{
      mass(0,-2.964,31.669,13.224,9.849,0xbc7f66)
      box(-3.216,9.668,-6.46,23.288,9.166,10.562,0xe4ded1)
      for(const x of [-14,-9.69,-5.26,-.801,3.522])box(x,10.464,-1.135,.059,7.335,.117,0x999795)
      wall(-5.73,6.52,-1.065,9.761,5.392,15,1,ink,0x3e4655)
      box(8.338,9.768,-6.565,8.082,12.527,12.516,0xefe4d3)
      wall(14.876,0,-2.15,6.697,11.62,8,3,slate,0x4a4e57,.177)
      for(let s of sides)box(6.611+s*5.721,3.663,.149,.884,7.342,1.771,0xe6d7bc)
      box(6.673,6.92,.127,13.152,2.576,1.865,stone)
      label(6.53,7.021,1.109,11.42,1.523,'西 迁 博 物 馆','#9d5b35')
      entrance(6.286,-.188,7.982,1.21)
      block(0,-1,28.24,2.71,7.4)
      break
    }
    case 43:{
      const c=0xd2a17a
      wing(0,-5.624,57.425,14.77,22.846,c,6,22,stone,'tall')
      for(let k=-11;k<=11;k++)box(k*2.568,10.951,-5.382,.174,21.809,.386,0xe4b98d)
      wing(0,-1.581,14.926,17.627,27.526,0xe4bc97,7,5,stone,'tall')
      for(let s of sides)for(let k of [3.756,6.946])box(s*k,13.549,-1.278,.438,27.098,.634,0xd5ae83)
      mass(0,-4.05,6.712,9.336,4.532,stone,27.575,stone,false)
      grid(0,28.08,-3.907,5.775,3.594,3,1,c)
      box(0,27.831,-10.524,17.647,.639,21.329,0xb08768)
      flag(0,32.083,-9,1.34)
      colonnade(0,.846,2.018,18.216,6.336,6,0xad765e,.519)
      box(0,7.382,.845,21.588,1.26,5.347,0xa5755a)
      label(0,8.488,3.524,13.978,2.211,a.school,'#ffe486','#94634b','bold 139px KaiTi')
      entrance(0,-1.338,8.753,.899,4.978)
      break
    }
    case 50:{
      const c=0xa55b3e
      wing(0,-3.523,13.481,11.634,29.867,c,10,5,0xb7805e,'plain')
      for(const s of sides){
        wing(6.71*s,-2.617,2.937,13.981,29.417,c,10,1,gray,'plain')
        wing(11.289*s,-4,8.66,11.277,6.19,c,2,3,stone)
        box(4.831*s,14.917,-3.081,.593,29.846,.927,brick)
      }
      box(0,29.731,-8.565,8.673,3.719,8.942,c)
      b.ring(0,32.771,-5.062,1.311,.192,ivory)
      box(0,31.967,-4.797,4.143,.351,.386,ivory)
      label(0,27.131,-3.024,10.519,1.72,a.school,'#652e23','#e8cca5')
      entrance(0,-2.694,6.63,.77)
      break
    }
    default:return false
  }
  return true
}
