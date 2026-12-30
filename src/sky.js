import * as T from 'three'
import {Batch,V,clamp,rng,PI,TAU,cityMat} from './mesh.js'

export function makeSky(scene,quality=2048) {
  const sky=new T.Mesh(new T.SphereGeometry(380,32,18),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,fog:false,
    uniforms:{time:{value:0},night:{value:0},dusk:{value:0}},
    vertexShader:`varying vec3 v;
    void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 v;
    uniform float time,night,dusk;
    float hash(vec2 p){
      vec3 s=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
      s+=dot(s,s.yzx+33.33);return fract((s.x+s.y)*s.z);
    }
    float noise(vec2 p) {
      vec2 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      return mix(mix(hash(a),hash(a+vec2(1,0)),f.x),mix(hash(a+vec2(0,1)),hash(a+1.),f.x),f.y);
    }
    float fbm(vec2 p) {
      float x=0.,s=.53;
      for(int i=0;i<6;i++){x+=s*noise(p);p=mat2(1.61,-1.24,1.24,1.61)*p+3.4;s*=.49;}
      return x;
    }
    void main() {
      vec3 n=normalize(v);
      float h=max(0.,n.y);
      vec3 c=mix(vec3(.87,.946,.987),vec3(.16,.577,.952),smoothstep(-.04,.56,pow(h,.7)));
      c=mix(c,vec3(.106,.365,.84),smoothstep(.43,1.,h)*.94);
      c=mix(c,mix(vec3(1.,.54,.30),vec3(.41,.36,.71),smoothstep(.0,.6,h)),dusk);
      c=mix(c,mix(vec3(.104,.178,.30),vec3(.026,.043,.125),smoothstep(.0,.62,h)),night);
      float star=hash(floor(n.xz/(h+.25)*530.));
      c+=vec3(smoothstep(.998,1.,star)*night*smoothstep(.08,.4,h));
      float sun=max(dot(n,normalize(vec3(-.69,.74,.44))),0.);
      c+=vec3(1.,.91,.7)*(pow(sun,12.)*.37+pow(sun,160.)*.47+smoothstep(.997,.9976,sun))*(1.-night);
      if(n.y>.006) {
        vec2 p=n.xz/(h+.052)*1.72+vec2(.008*time,0.);
        float a=fbm(p);float b=fbm(p+.09);
        float mask=smoothstep(.48,.59,a)*smoothstep(.032,.18,h);
        vec3 cloud=mix(vec3(1.,1.,1.),vec3(.72,.818,.932),smoothstep(.49,.72,b));
        cloud=mix(cloud,vec3(1.,.746,.566),dusk*.74);
        c=mix(c,cloud*(1.-.79*night),mask*.97);
      }
      gl_FragColor=vec4(c,1.);
    }`
  }))
  sky.renderOrder=-100
  sky.userData.distant=true
  scene.add(sky)
  const sun=new T.DirectionalLight(0xfff0d4,2.45)
  sun.castShadow=true
  sun.shadow.mapSize.set(quality,quality)
  Object.assign(sun.shadow.camera,{near:1,far:190,left:-52,right:52,top:52,bottom:-52})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.bias=-.00023
  sun.shadow.normalBias=.024
  sun.shadow.radius=2
  const hemi=new T.HemisphereLight(0xeaf6ff,0xffe5d5,1.64)
  const fill=new T.DirectionalLight(0xd5eaff,.52)
  fill.position.set(4,5,-4)
  scene.add(sun,sun.target,hemi,fill)
  scene.fog=new T.FogExp2(0xc9e7fe,.0073)
  const r=rng(844), far=new Batch()
  for(let i=0;i<75;i++) {
    const ang=i*TAU/75, radius=r(207,226)
    far.blob(Math.sin(ang)*radius,-12,Math.cos(ang)*radius,r(42,75),r(24,42),r(22,38),0x7c9da3,0,ang)
  }
  for(let i=0;i<124;i++){
    const a=i*TAU/124, radius=r(168,199), h=r(11,37)
    const x=Math.cos(a)*radius,z=Math.sin(a)*radius,w=r(7,15)
    far.box(x,h/2-6,z,w,h+12,11,r()>.5?0xaab8c0:0xe3e1cc)
    far.box(x,h,z,w*.72,2,7,0x93acbd)
    for(let j=3;j<h;j+=3.3) far.box(x,j,z,w+.2,1.39,11.2,0x557c9b)
  }
  const horizon=far.mesh(scene,{mat:cityMat,cast:false,receive:false})
  horizon.userData.distant=true
  const dayFog=new T.Color(0xcdeaff),duskFog=new T.Color(0xffb382),nightFog=new T.Color(0x263654)
  const gold=new T.Color(0xffab60),silver=new T.Color(0x8ebdff)
  return (cam,at,time,t)=>{
    const h=time/60
    const night=clamp((h-18.6)/1.2,0,1),dusk=clamp(1-Math.abs(h-18.3)/1.65,0,1)
    sky.position.copy(cam.position)
    horizon.position.set(cam.position.x,-2,cam.position.z)
    horizon.scale.set(1.27,.966,1.27)
    const u=sky.material.uniforms
    u.night.value=night;u.dusk.value=dusk;u.time.value=t
    const x=Math.round(at.x/4)*4,z=Math.round(at.z/4)*4
    sun.target.position.set(x,0,z)
    sun.position.set(x-49,64-dusk*33,z+35)
    sun.color.set(0xffefd2).lerp(gold,dusk).lerp(silver,night)
    sun.intensity=2.39-night*1.74
    hemi.intensity=1.56-night*.96-dusk*.25
    hemi.color.set(0xe1f1ff).lerp(silver,night)
    hemi.groundColor.set(0xf3dcc9).lerp(nightFog,night)
    fill.intensity=.48-.23*night
    scene.fog.color.copy(dayFog).lerp(duskFog,dusk).lerp(nightFog,night)
    scene.fog.density=.0066+.002*night
    return night
  }
}
