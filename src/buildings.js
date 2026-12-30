import * as T from 'three'
import {Batch, sign, group, PI, TAU, cityMat, paint} from './mesh.js'
const ivory=0xffe8c0,stone=0xe0cfaf,roof=0x354963,red=0xbd5c40,glass=0x37617a,dark=0x243849
export function buildings({scene,block,rect,clocks,r,lamps}) {
  const windowMat=new T.MeshStandardMaterial({vertexColors:true,emissive:0xffb966,emissiveIntensity:0})
  windowMat.userData.atNight=.74
  lamps.push(windowMat)
  function building(x,z,ry,w,d,h,c,fn,opts={}){
    const g=group(scene,x,0,z);g.rotation.y=ry
    const b=new Batch(),win=new Batch()
    function wall(a,cz,width,height,depth,col,slab=true){
      b.box(a,height*.5,cz-depth/2,width,height,depth,col)
      b.box(a,.43,cz-depth/2,width+.25,.82,depth+.25,stone)
      b.box(a,height,cz-depth/2,width+.63,.46,depth+.67,ivory)
      b.box(a,height+.31,cz-depth/2,width+.83,.2,depth+.81,roof)
      if(slab)b.box(a,height+.56,cz-depth/2,width,.3,depth,0xbab7a7)
    }
    function pane(x,y,z,w,h,n=2) {
      b.box(x,y,z,w+.24,h+.28,.16,ivory)
      const paneGlass=(Math.abs(Math.round(3*x+2*y))%5===1)?b:win
      if(paneGlass===win)win.frame=b.frame
      paneGlass.box(x,y,z+.096,w,h,.079,glass)
      b.box(x,y+h*.22,z+.152,w,.069,.057,0x97a9ab)
      b.box(x,y-h*.5-.11,z+.1,w+.33,.14,.32,stone)
      for(let j=1;j<n;j++) b.box(x-w*.5+j*w/n,y,z+.15,.063,h,.07,0xb3bec0)
    }
    function row(s,y,z,w,count,wh=2.05){
      for(let i=0;i<count;i++)pane(s-w/2+w/count*(i+.5),y,z,w/count*.63,wh)
    }
    function doors(x,z,w=4.8) {
      win.frame=b.frame
      b.box(x,1.54,z+.01,w,3.1,.13,dark)
      for(let i=-1.5;i<=1.5;i++) {
        win.box(x+i*w/4,1.48,z+.11,w/4-.115,2.75,.081,0x33586a)
        b.box(x+i*w/4,2.35,z+.187,w/4,.08,.06,0xc6d6d8)
        b.box(x+i*w/4,1.23,z+.2,.045,.56,.06,0xffd989)
      }
    }
    if(!opts.custom)wall(0,0,w,h,d,c)
    if(!opts.noSides){
      for(let side of [-1,1]) b.local(side*w/2,0,-d/2,side*PI/2,()=>{
        for(let y=2.05;y<h-1;y+=3.65) row(0,y,0,d,Math.max(2,Math.floor(d/3.25)))
      })
      b.local(0,0,-d,PI,()=>{
        for(let y=2.1;y<h-1;y+=3.65)row(0,y,0,w,Math.floor(w/3.6))
      })
    }
    fn({b,g,pane,doors,row,wall,win})
    b.mesh(g,{mat:cityMat})
    if(win.pos.length)win.mesh(g,{mat:windowMat,cast:false})
    const cx=x-d/2*Math.sin(ry),cz=z-d/2*Math.cos(ry),flip=Math.abs(Math.sin(ry))>.5
    block(cx,cz,flip?d:w,flip?w:d,h,'building')
    rect(cx,cz,flip?d:w,flip?w:d,'#344452','house')
    rect(cx-.6,cz-.6,(flip?d:w)-1,(flip?w:d)-1,opts.map||'#526678','house')
  }
  function roofTop(b,x,y,z,w,d,h,clr=roof) {
    b.cyl(x,y+h/2,z,0,Math.SQRT1_2*w,h,clr,4,0,PI/4)
    b.box(x,y,z,w+.18,.2,d+.18,clr)
  }
  building(0,-12,0,46,17.6,11.4,red,({b,g,win,doors,pane,row,wall})=>{
    for(const s of [-1,1]){
      for(let f=0;f<3;f++)row(11.15*s,2.14+3.6*f,0,12.15,4,2.26)
      for(let j=0;j<=4;j++)b.box(s*(5+j*3.05),5.65,.19,.38,11.3,.49,0xeebc94)
      wall(20*s,1.28,6.45,12.1,18.88,0xb7553e)
      for(let j=-1;j<=1;j++)for(let f=0;f<3;f++)pane(20*s+j*1.8,2.25+3.68*f,1.29,1.1,2.35,1)
      for(let k=0;k<2;k++)b.box(s*(16.88+6.27*k),6.25,1.42,.44,11.5,.55,ivory)
      b.box(20*s,11.28,1.36,6.5,.26,.36,ivory)
      b.box(11*s,3.96,.16,12.4,.26,.36,ivory)
      b.box(11*s,10.8,.16,12.4,.23,.36,ivory)
      block(s*20,-11.4,6.45,1.35,12)
    }
    // Stone portico and central tower
    wall(0,.61,10.65,12.3,10,0xc76345)
    doors(0,.65,7.4)
    row(0,5.85,.65,9.65,4,3.3)
    for(let j=-2;j<=2;j++){
      const x=j*2.35
      b.box(x,4.64,2.47,.62,8.48,.82,ivory)
      b.box(x,1.03,2.47,.88,1.6,1.05,stone)
      b.box(x,8.23,2.47,.84,.45,1.04,0xfff0d5)
    }
    b.box(0,8.67,1.85,11.54,.68,3.21,ivory)
    b.box(0,9.89,1.75,10.89,1.98,2.78,0x873832)
    b.box(0,10.99,1.75,11.64,.33,3.35,ivory)
    sign(g,0,9.91,3.16,10.5,1.85,0,'地球oline主楼','#fff0a2','','bold 157px "Microsoft YaHei",sans-serif')
    for(let i=0;i<5;i++)b.box(0,.075+i*.147,4.72-i*.41,11.6-i*.44,.144,.59,stone)
    b.box(0,.35,1.47,10,.7,3.02,ivory)
    block(0,-9.55,11.6,4.98,1)
    wall(0,.18,6.7,19.6,7.5,0xbf6041,false)
    for(let s of [-1,1]) {
      b.box(3.16*s,16.18,.26,.42,6.75,.52,ivory)
      b.box(3.16*s,16.18,-7.15,.42,6.75,.52,ivory)
    }
    b.box(0,13.28,-3.6,7.39,.38,8.25,ivory)
    b.box(0,18.91,-3.6,7.19,.25,8.01,ivory)
    for(let j=0;j<4;j++){
      const ry=j*PI/2
      const k=group(g,0,16.18,-3.59);k.rotation.y=ry
      const dep=j%2?3.38:3.83
      const frame=new Batch()
      frame.cyl(0,0,dep,2.31,2.31,.34,0x653932,48,PI/2)
      frame.cyl(0,0,dep+.19,2.15,2.15,.14,ivory,48,PI/2)
      frame.cyl(0,0,dep+.27,1.94,1.94,.045,0xfff7de,48,PI/2)
      for(let n=0;n<12;n++){
        const a=n*PI/6
        frame.box(1.68*Math.sin(a),1.68*Math.cos(a),dep+.31,.105,n%3?.26:.42,.06,dark,0,0,-a)
      }
      frame.cyl(0,0,dep+.39,.17,.17,.13,dark,12,PI/2)
      frame.mesh(k)
      for(let m=0;m<2;m++){
        const hand=new Batch().box(0,m?.6:.39,dep+.35,.135,m?1.64:1.24,.078,dark).mesh(k)
        clocks.push(hand)
      }
    }
    roofTop(b,0,20.04,-3.6,8.12,8.42,4.2,0x2f5862)
    b.cyl(0,24.86,-3.6,.038,.13,3.17,0xe3bd65)
    b.ball(0,24.12,-3.6,.33,.38,.33,0xe9b34e)
    b.box(1.02,25.79,-3.61,2.06,1.23,.073,0xe44b3b)
  },{map:'#a87b55'})
  function academic(x,z,ry,width,d,levels,title,colors,english){
    const h=levels*3.65+.3
    building(x,z,ry,width,d,h,colors[0],({b,g,row,doors,pane,win})=>{
      for(let f=0;f<levels;f++){
        const y=f*3.65+2.1
        for(let s of [-1,1]){
          const w=width/2-4
          row(s*(4+w/2),y,0,w,Math.max(2,Math.floor(w/3.1)),2.25)
          b.box(s*(4+w/2),y+1.34,.12,w,.22,.48,colors[1])
          if(f>0&&title==='青禾宿舍'){
            b.box(s*(4+w/2),y-1.21,.65,w,.25,1.4,ivory)
            b.box(s*(4+w/2),y-.38,1.21,w,.1,.12,dark)
            for(let k=0;k<w;k+=.55)b.box(s*(4+k),y-.8,1.21,.054,.96,.055,dark)
          }
        }
        if(f>0)pane(0,y,.12,6.81,2.9,6)
        b.box(0,y+1.4,.04,width+.46,.14,.28,colors[1])
      }
      b.box(0,h*.5,.09,7.58,h,.15,0x2c4759)
      doors(0,.2,6.23)
      for(let s of [-1,1]){
        b.box(s*3.91,h*.5,.21,.55,h+.6,1.18,colors[1])
        b.box(s*(width/2-.29),h/2,.22,.53,h,.54,colors[1])
        b.box(s*3.53,1.67,2.27,.32,3.3,.38,colors[1])
      }
      b.box(0,3.53,1.49,9.17,.55,2.93,colors[1])
      b.box(0,4.13,2.86,8.75,1.28,.34,colors[2])
      sign(g,0,4.13,3.045,6.5,1.11,0,title.split('').join(' '),'#fff5d8')
      sign(g,0,h-.86,.315,6.81,1.05,0,english,'#fff',colors[3],'bold 112px Arial')
      b.box(0,h+.9,-d*.42,width*.39,1.9,d*.51,colors[1])
      for(let s of [-1,1])block(x+Math.sin(ry)*2.28+Math.cos(ry)*3.52*s,z+Math.cos(ry)*2.28-Math.sin(ry)*3.52*s,.4,.4,3.2)
    })
  }
  academic(19,39,-PI/2,30,11,5,'青禾宿舍',[0xc87752,0xffdda9,0x305467,'#28495d'],'QINGHE   ·   01')
  academic(60,-8,0,29,14,3,'一食堂',[0xe8c994,0xfff1d2,0xb95131,'#c06237'],'DINING HALL')
  academic(-56,-15,0,32,19,4,'图书馆',[0xb55d40,0xf0debb,0x284657,'#254659'],'LIBRARY')
  academic(-25,-30,PI,24,11,3,'理学楼',[0xf1cc96,0xecdfcf,0x40536c,'#52606c'],'SCIENCE')
  academic(23,-30,PI,22,11,4,'文学院',[0xcd7554,0xf9e7c9,0x7e4035,'#762e29'],'HUMANITIES')
  academic(-60,-52,0,37,13,5,'新工科楼',[0xa9b9b5,0xf2eadd,0x2b596a,'#356c8b'],'TECHNOLOGY')
  academic(-20,72,0,24,9,3,'留学生公寓',[0xb46c53,0xf5d9ae,0x785c4a,'#8f6254'],'RESIDENCE')
  academic(63,74,0,30,12,4,'青禾二舍',[0xc77550,0xffdec1,0x315368,'#365265'],'QINGHE   ·   02')
  function shop(x,z,ry,w,coffee) {
    const red=coffee?0xc84130:0x008b8b
    building(x,z,ry,w,12,8.3,coffee?0xc0714e:0xf2ddbb,({b,g,row,doors,pane})=>{
      row(0,6.73,.01,w,6,2.13)
      b.box(0,2.25,0,w,4.55,.23,0x523933)
      for(const s of [-1,1])pane(s*(w*.25+1),1.87,.14,w*.5-2.8,2.94,5)
      doors(0,.21,3.87)
      b.box(0,4.74,.28,w,1.17,.62,coffee?0x57352b:0x086c6e)
      sign(g,0,4.79,.61,w*.71,1.07,0,coffee?'半 日 咖 啡    ·    COFFEE':'地球oline超市    ·    MART','#ffefcb')
      for(let j=0;j<32;j++){
        const xx=(j-15.5)*w/32,c=j%2?0xfff0c9:red
        b.box(xx,3.78,1.11,w/32,.11,2.2,c,.39)
        b.box(xx,3.21,2.103,w/32,.38,.1,c)
      }
      b.box(w*.412,5.36,1.58,.16,.14,3.13,dark)
      b.cyl(w*.412,4.73,2.68,1.12,1.12,.22,0xe5b45a,30,0,0,PI/2)
      for(let side of [-1,1]){
        const badge=group(g,w*.412,4.73,2.68)
        badge.rotation.y=side*PI/2
        sign(badge,0,0,.12,2.11,2.11,0,coffee?'mug':'M','#fff','',null,(c,w,h)=>{
          c.fillStyle=coffee?'#974131':'#147277';c.beginPath();c.arc(w/2,h/2,w/2,0,TAU);c.fill()
          c.fillStyle=c.strokeStyle='#fff5d2';c.lineWidth=9
          if(!coffee){c.font='bold 120px Arial';c.fillText('M',43,139);return}
          c.beginPath();c.arc(132,99,20,0,TAU);c.stroke()
          c.beginPath();c.arc(91,87,44,0,PI);c.fill();c.fillRect(47,78,88,11);c.fillRect(42,134,106,8)
          for(const j of [70,92,114]){c.beginPath();c.moveTo(j,67);c.bezierCurveTo(j+13,58,j-9,51,j+2,42);c.stroke()}
        })
      }
    })
  }
  shop(-16.4,27,PI/2,24,true)
  shop(63,50,0,22,false)
}
