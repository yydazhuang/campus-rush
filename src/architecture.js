import * as T from 'three'
import {Batch,PI,TAU,sign,rng} from './mesh.js'

export const stone=0xe1d5bd,ivory=0xfff5df,gray=0x918d83,ink=0x273846,brick=0xab5039,red=0x9f3026,
  gold=0xe9b547,glass=0x345770,aqua=0x548496,green=0x23595b,slate=0x35404c,sides=[-1,1]
export function builder(lot,root,obstacle){
  const b=new Batch(),r=rng(873+lot.id), {id}=lot
  const box=(...v)=>b.box(...v),cyl=(...v)=>b.cyl(...v),rod=(...v)=>b.rod(...v)
  const local=(x,y,z,a,fn)=>b.local(x,y,z,a,fn)
  const block=(x,z,w,d,h=10)=>obstacle(x,z,w,d,h,'building')
  function label(x,y,z,w,h,txt,fg='#ffebb1',bg='#70322b',font='bold 144px "Microsoft YaHei"'){
    const words=sign(root,x,y,z,w,h,0,txt,fg,bg,font)
    return words
  }
  function steps(x,z,w,h=1.12,num=7){
    const run=.36
    for(let i=0;i<num;i++){
      const ht=h*(1-i/num)
      box(x,ht*.5,z+(i+.5)*run,w+.07*i,ht,run+.012,i%2?0xd3c9b5:0xe4dccb)
    }
    for(const s of sides)box(x+s*w/2,h*.5+.144,z+num*run*.5,.31,.374,Math.hypot(h,num*run),stone,Math.atan(h/(num*run)))
    obstacle(x,z+num*run*.5,w,num*run,.99,'steps')
  }
  function arch(x,y,z,rx,ry=rx,band=.32,color=stone,thick=.36,n=22){
    let px=rx,py=0
    for(let i=1;i<=n;i++){
      const a=i*PI/n,nx=rx*Math.cos(a),ny=ry*Math.sin(a)
      box(x+(px+nx)/2,y+(py+ny)/2,z,Math.hypot(nx-px,ny-py)+.059,band,thick,color,0,0,Math.atan2(ny-py,nx-px))
      px=nx;py=ny
    }
  }
  function pillar(x,y,z,h,rad=.39,c=ivory){
    cyl(x,y+h*.5,z,rad*.857,rad,h,c,12)
    for(const side of [0,h]){
      box(x,y+side,z,rad*2.86,.25,rad*2.86,c)
      cyl(x,y+side+(side?-.196:.196),z,rad*1.3,rad*1.19,.214,c,12)
    }
  }
  function colonnade(x,y,z,w,h,n=6,c=ivory,rad=.396){
    for(let j=0;j<n;j++)pillar(x-w/2+j*w/(n-1),y,z,h,rad,c)
    box(x,y+h+.257,z,w+1.81,.49,1.43,c)
  }
  function pane(x,y,z,w,h,edge=stone,c=glass,split=1){
    box(x,y,z,w+.216,h+.19,.164,edge)
    box(x,y,z+.102,w,h,.086,c)
    if(split){
      box(x,y+h*.213,z+.163,w,.069,.06,edge)
      for(let i=1;i<=split;i++)box(x-w*.5+i*w/(split+1),y,z+.165,.071,h,.063,edge)
    }
    box(x,y-h/2-.113,z+.113,w+.38,.145,.364,edge)
  }
  function grid(x,y,z,w,h,n,rows,edge=stone,style='windows'){
    const dx=w/n,dy=h/rows
    for(let j=0;j<rows;j++){
      if(style==='ribbon'){
        box(x,y+dy*(j+.51),z,w,dy*.658,.23,j%3===2?glass:aqua)
        box(x,y+dy*(j+.122),z,w+.269,.16,.55,edge)
        for(let i=0;i<n;i++)box(x-w/2+dx*(i+.5),y+dy*(j+.5),z+.167,.118,dy*.7,.141,edge)
      }else for(let i=0;i<n;i++){
        const px=x-w/2+dx*(i+.5),py=y+dy*(j+.5)
        pane(px,py,z,Math.min(dx*.626,3.821),dy*(style==='tall'?.725:.57),edge,r()>.26?glass:0x4e6775,style==='tall'?2:style==='plain'?0:1)
      }
    }
  }
  // Local Z is positive toward the forecourt. A mass is dimensioned from its front face.
  function mass(x,z,w,d,h,c,y=0,trim=stone,details=true){
    const cz=z-d*.5
    box(x,y+h/2,cz,w,h,d,c)
    if(trim){
      box(x,y+.438,cz,w+.21,.875,d+.21,gray)
      box(x,y+h,cz,w+.528,.329,d+.537,trim)
      box(x,y+h-.542,cz,w+.222,.123,d+.222,trim)
    }
    block(x,cz,w,d,h+y)
    if(details){
      const floors=Math.max(1,Math.round(h/3.94))
      for(const s of sides)local(x+s*w/2,y,cz,s*PI/2,()=>grid(0,.65,0,d-.629,h-1.377,Math.max(2,Math.floor(d/2.237)),floors,trim||stone,'ribbon'))
      local(x,y,z-d,PI,()=>grid(0,.66,0,w-1.15,h-1.352,Math.max(2,Math.floor(w/2.725)),floors,trim||stone,'ribbon'))
    }
  }
  function wing(x,z,w,d,h,c,rows,n,edge=stone,style='windows',y=0){
    mass(x,z,w,d,h,c,y,edge)
    grid(x,y+.74,z,w-.886,h-1.58,n,rows,edge,style)
    if(style!=='ribbon')for(let j=1;j<rows;j++)box(x,y+.72+j*(h-1.58)/rows,z+.05,w+.184,.159,.323,edge)
  }
  function wall(x,y,z,w,h,n,rows,clr=aqua,rim=ivory,th=.166){
    box(x,y+h*.5,z,w,h,.142,clr)
    for(let j=0;j<=rows;j++)box(x,y+j*h/rows,z+.101,w+.08,th,.175,rim)
    for(let j=0;j<=n;j++)box(x-w/2+j*w/n,y+h*.5,z+.12,th,h,.26,rim)
  }
  function entrance(x,z,w=5.4,y=1.03,h=3.63,color=ink){
    box(x,y+h*.5,z+.061,w+.524,h+.252,.23,color)
    wall(x,y,z+.227,w,h,Math.max(3,Math.round(w/1.32)),1,0x25475c,0x8b958e,.071)
    box(x,y+h*.774,z+.371,w,.109,.099,color)
    for(const s of sides)box(x+s*.125,y+h*.341,z+.486,.045,.85,.076,gold)
    if(y>.28)steps(x,z+.24,w+1.15,y,Math.ceil(y/.182))
  }
  function clock(x,y,z,rad){
    cyl(x,y,z,rad+.16,rad+.16,.245,ink,32,PI/2)
    cyl(x,y,z+.143,rad,rad,.132,0xfff9dd,32,PI/2)
    for(let j=0;j<12;j++){
      const a=TAU*j/12
      box(x+Math.sin(a)*rad*.813,y+Math.cos(a)*rad*.813,z+.236,rad*.052,rad*.177,.084,ink,0,0,-a)
    }
    box(x-.237*rad,y+.182*rad,z+.29,rad*.061,.71*rad,.114,ink,0,0,.873)
    box(x+.22*rad,y+.282*rad,z+.292,rad*.069,.83*rad,.096,ink,0,0,-.686)
  }
  function hip(x,y,z,w,d,h,c=slate,ridge=.67,upturned=false){
    // Hip roof with a short ridge, sloping tiles and climbing corner ridges.
    const hw=w/2,hd=d/2,l=hw*ridge
    const p=[-hw,0,hd, hw,0,hd, hw,0,-hd,-hw,0,-hd, -l,h,0,l,h,0]
    const shape=new T.BufferGeometry()
    shape.setAttribute('position',new T.Float32BufferAttribute(p,3))
    shape.setIndex([0,1,5,0,5,4,1,2,5,2,3,4,2,4,5,3,0,4])
    const geo=shape.toNonIndexed();geo.computeVertexNormals()
    b.shape(geo,x,y,z,1,1,1,c,0,0,0,.035)
    box(x,y-.111,z,w,.239,d,c)
    box(x,y+h,z,l*2+.464,.251,.248,c)
    for(const s of sides){
      for(const a of sides){
        rod([x+s*l,y+h,z],[x+s*hw,y,z+a*hd],.136,.177,c)
        if(upturned){
          rod([x+s*(hw-1.5),y+.023,z+a*hd],[x+s*(hw+.467),y+.471,z+a*hd],.112,.216,c)
          rod([x+s*(hw+.467),y+.471,z+a*hd],[x+s*(hw+.921),y+.933,z+a*hd],.069,.118,c)
          rod([x+s*l,y+h,z],[x+s*(l+1.28),y+h+.363,z],.074,.161,c)
        }
      }
      if(upturned)for(let i=0;i<Math.min(48,w/.563);i++){
        const a=(i+.5)/Math.ceil(Math.min(48,w/.563))- .5
        box(x+w*a,y-.235,z+s*(hd-.147),.168,.111,.395,0x955936)
      }
    }
  }
  function gable(x,y,z,w,d,h,c=slate,edge=stone){
    const len=Math.hypot(w*.5,h)
    for(const s of sides) {
      box(x+s*w*.25,y+h*.5,z-d*.5,len+.37,.281,d+.5,c,0,0,-s*Math.atan2(2*h,w))
      box(x+s*w*.25,y+h*.5,z+.277,len+.37,.207,.218,edge,0,0,-s*Math.atan2(2*h,w))
    }
    for(let i=0;i<12;i++)box(x,y+(i+.5)*h/12,z-d/2,w*(1-(i+.45)/12),h/12+.01,d,edge)
  }
  function flag(x,y,z,scale=1){
    cyl(x,y+1.99*scale,z,.04,.081,4*scale,stone,7)
    box(x+.891*scale,y+3.37*scale,z,1.78*scale,1.126*scale,.055,red)
  }
  function dome(x,y,z,rad,height,clr){
    for(let i=0;i<12;i++){
      const rr=j=>rad*Math.sqrt(Math.max(.001,1-(j/12)**2))
      cyl(x,y+(i+.5)*height/12,z,rr(i+1),rr(i),height/12,clr,32)
    }
    cyl(x,y+height+.372,z,.291,.46,.816,gold)
  }
  function star(x,y,z,size){
    for(let i=0;i<5;i++){
      const a=i*TAU/5
      b.cyl(x+.414*size*Math.sin(a),y+.414*size*Math.cos(a),z,.014,size*.388,size*1.119,red,4,0,0,-a)
    }
  }
  function drums(x,z,w,h,cols=24,clr=glass,y=0){
    cyl(x,y+h/2,z,w,w,h,clr,40)
    for(let i=0;i<cols;i++){
      const a=TAU*i/cols
      box(x+Math.sin(a)*w,y+h*.5,z+Math.cos(a)*w,.123,h,.19,ivory,0,a)
    }
    block(x,z,1.798*w,1.798*w,h+y)
  }
  function balcony(x,z,y,w,d=1.13,clr=stone){
    box(x,y,z+d/2,w,.219,d,clr)
    box(x,y+.827,z+d-.094,w,.119,.141,clr)
    for(let i=0;i<=w/.623;i++)box(x-w/2+.066+.623*i,y+.42,z+d-.096,.062,.825,.08,clr)
  }
  function finish(){
    const mesh=b.mesh(root,{mat:landmarkSurface})
    mesh.geometry.computeBoundingBox()
    return mesh
  }
  return {id,school:lot.school,short:lot.short,b,r,box,cyl,rod,label,local,block,arch,pillar,colonnade,pane,grid,mass,wing,wall,entrance,steps,clock,hip,gable,dome,flag,star,drums,balcony,finish}
}

// Tile joints in local metres follow the model around corners and between floors.
export const nightMix={value:0}
export const landmarkSurface=new T.MeshLambertMaterial({vertexColors:true})
landmarkSurface.onBeforeCompile=shader=>{
  shader.uniforms.uDusk=nightMix
  shader.vertexShader='varying vec3 localCoord; varying vec3 localNormal;\n'+shader.vertexShader.replace(
    '#include <begin_vertex>','#include <begin_vertex>\nlocalCoord=position;localNormal=normal;')
  shader.fragmentShader=`varying vec3 localCoord; varying vec3 localNormal;
    uniform float uDusk;
    float stoneSeed(vec2 v){vec3 p=fract(v.xyx*vec3(.1031,.103,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
    `+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec3 tone=diffuseColor.rgb;
    float axis=abs(localNormal.z)>abs(localNormal.x)?localCoord.x:localCoord.z;
    vec2 sheet=vec2(axis,localCoord.y);
    if(abs(localNormal.y)<.17){
      if(tone.b>tone.r*1.55&&tone.b>tone.g*1.14&&tone.b>.055){
        float shimmer=sin(sheet.x*.4+sheet.y*.25)*.066+.09;
        diffuseColor.rgb+=vec3(.02,.068,.114)*(.47+shimmer*3.+sin(sheet.y*.94)*.23);
        float lit=step(.5,stoneSeed(floor(sheet/vec2(3.8,3.5))));
        totalEmissiveRadiance+=vec3(.96,.52,.15)*uDusk*lit;
      }else{
        bool clay=tone.r>tone.g*1.69&&tone.g>.025;
        vec2 uv=sheet/(clay?vec2(.59,.248):vec2(1.82,.9));
        if(clay)uv.x+=.5*mod(floor(uv.y),2.);
        vec2 edge=abs(fract(uv)-.5);
        float grid=max(edge.x,edge.y);
        float fade=1.-smoothstep(.08,.42,max(fwidth(uv.x),fwidth(uv.y)));
        diffuseColor.rgb*=1.+(stoneSeed(floor(uv))-.5)*.063 - smoothstep(.45,.49,grid)*.156*fade;
      }
      diffuseColor.rgb*=.75+.25*smoothstep(0.,2.54,sheet.y);
    }`)
}
