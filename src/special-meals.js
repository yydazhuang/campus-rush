import {Batch,PI} from './mesh.js'
import {errands} from './errands.js'

// Reuse the tabletop serving coordinates of the normal meal animation.
export function campusTray(root,id){
 const b=new Batch(),dish=errands[id].dish
 const bowl=0xfff7ed,oak=0xba6a31,green=0x5a922d,orange=0xf19739
 b.box(0,0,0,.65,.039,.434,0x316465)
 for(let k of [-1,1])b.box(k*.317,.028,0,.018,.039,.429,0x73af99)
 b.cyl(-.082,.049,0,.177,.142,.054,bowl,20)
 b.cyl(.196,.103,-.053,.073,.055,.169,0xf9e1aa,12)
 b.cyl(.196,.188,-.053,.064,.064,.009,0x854026,12)
 for(let k of [-1,1])b.box(.066,.052,.173+k*.012,.367,.014,.012,oak)
 if(id===24){
   // Fourteen curling chips on a skewer echo the campus clock tower.
   b.cyl(-.083,.289,0,.009,.009,.458,0xcf9e52,8)
   for(let i=0;i<14;i++){
     const t=i*.53,r=.108-.003*i
     b.cyl(-.083+.014*Math.sin(t),.114+.024*i,.014*Math.cos(t),r,r,.018,i%3===0?0xf8a136:0xffcf44,14,.126,t,.063)
     b.ball(-.083+(r-.011)*Math.cos(t),.118+.024*i,(r-.011)*Math.sin(t),.012,.013,.015,0xc2481d)
   }
 }else if(id===25){
   for(const s of [-1,1]){
     const x=-.083+s*.077
     b.ball(x,.142,.013,.074,.064,.095,0xffd349)
     b.ball(x,.204,-.038,.054,.051,.053,0xffdf5e)
     b.ball(x,.198,-.093,.037,.012,.026,0xf07919)
     for(const u of [-1,1])b.ball(x+.024*u,.217,-.082,.006,.007,.007,0x321f17)
   }
 }else if(/面|汤|抄手|馄饨|冰粉|米粉|凉皮/.test(dish)){
   b.cyl(-.082,.102,0,.165,.103,.143,bowl,20)
   b.cyl(-.082,.168,0,.155,.15,.012,id===38?orange:0xd58939,20)
   for(let i=0;i<6;i++){
     b.ring(-.082+.038*Math.cos(i),.179,.035*Math.sin(i),.06,.007,0xffe6af,PI/2+.076*Math.sin(i),0,i)
     b.blob(-.085+.099*Math.cos(i),.189,.098*Math.sin(i),.024,.014,.029,i%2?green:0x9f4e24)
   }
 }else if(/包|饼|酥|糕|糖|曲奇|锅贴|饺|生煎|西多士/.test(dish)){
   const flat=/饼|酥|西多士|曲奇/.test(dish)
   for(let i=0;i<3;i++){
     const t=2*PI*i/3
     b.ball(-.083+.081*Math.cos(t),.119,.08*Math.sin(t),.076,flat?.031:.059,.074,flat?0xd68f36:0xfbe9bc)
     for(let k=-1;k<=1;k++)b.blob(-.083+.081*Math.cos(t)+k*.023,flat?.151:.174,.08*Math.sin(t),.006,.004,.011,oak)
   }
 }else{
   b.ball(-.084,.113,0,.144,.054,.134,0xfff6e6)
   for(let i=0;i<11;i++){
     const angle=i*2.4,r=.034*Math.sqrt(i+1)
     b.blob(-.082+r*Math.cos(angle),.172,.9*r*Math.sin(angle),.038,.027,.039,i%3===0?green:id===49&&i%2?0x92508e:i%2?orange:0xa04e23)
   }
 }
 return b.mesh(root)
}
