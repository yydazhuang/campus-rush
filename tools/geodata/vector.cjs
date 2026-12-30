const fs=require('fs'),{VectorTile}=require('@mapbox/vector-tile'),Pbf=require('pbf').default,pc=require('polygon-clipping')
const {cities,xy,tiles}=require('./tile.cjs')
const area=p=>Math.abs(p.reduce((a,[x,z],i)=>a+(x*p[(i+1)%p.length][1]-z*p[(i+1)%p.length][0]),0))/2
function box(p){const x=p.map(a=>a[0]),z=p.map(a=>a[1]);return [Math.min(...x),Math.min(...z),Math.max(...x),Math.max(...z)]}
function mid(p){const [l,t,r,b]=box(p);return [(l+r)/2,(t+b)/2]}
const dist=(a,b=[0,0])=>Math.hypot(a[0]-b[0],a[1]-b[1])
function inside(p,poly){
  let yes=false,[x,z]=p
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const [u,v]=poly[i],[a,b]=poly[j]
    if((v>z)!==(b>z)&&x<(a-u)*(z-v)/(b-v)+u)yes=!yes
  }
  return yes
}
function load(i){
  const [,name,p]=cities[i];if(!p)return
  const [cx,cy]=xy(p),meter=Math.cos(p[1]*Math.PI/180)*40075016.685/16384
  const vals={},uni=[],colleges=[],proc=new Set()
  for(const [x,z] of tiles(p,.895)){
    const f='qa/tiles/'+x+'-'+z+'.pbf'
    if(!fs.existsSync(f))continue
    const t=new VectorTile(new Pbf(fs.readFileSync(f)))
    for(const key of ['landuse','poi','building','water','transportation','transportation_name','landcover','park','place']){
      const L=t.layers[key]
      if(!L)continue
      const arr=vals[key]??=[]
      for(let j=0;j<L.length;j++){
        const ft=L.feature(j),props=ft.properties
        if(key==='building'&&props.hide_3d)continue
        const title=props['name:zh-Hans']||props['name:zh']||props.name||''
        const group=props.class
        const rings=ft.loadGeometry().map(a=>a.map(v=>[Math.round((x+v.x/ft.extent-cx)*meter),Math.round((z+v.y/ft.extent-cy)*meter)]))
        for(const poly of rings){
          if(!poly.length)continue
          const c=mid(poly),id=[key,...c,title,group,poly.length].join('/')
          if(proc.has(id))continue
          proc.add(id)
          const d={title,group,sub:props.subclass,h:props.render_height,poly,c,area:area(poly),type:ft.type}
          arr.push(d)
          if((group==='university'||group==='college')&&key==='landuse'&&d.area>3000)uni.push([poly])
          if(key==='poi'&&props.subclass==='university')colleges.push(d)
        }
      }
    }
  }
  let polys=[]
  try{polys=uni.length?pc.union(...uni).map(s=>s[0]):[]}catch{polys=uni.map(s=>s[0])}
  polys=polys.map(poly=>({poly,area:area(poly),c:mid(poly),names:colleges.filter(k=>inside(k.c,poly)).map(k=>k.title)})).sort((a,b)=>dist(a.c)-dist(b.c))
  return {name,p,vals,polys,colleges,meter}
}
if(require.main===module){
  for(const [i,n,p] of cities){
    if(!p||process.argv.length>2&&!process.argv.slice(2).includes(''+i))continue
    const {vals,polys,colleges}=load(i)
    const valid=polys.map((v,k)=>[k,v]).filter(([k,v])=>v.area>45000).slice(0,3)
    const summary=valid.map(([k,v])=>{
      const num=(vals.building||[]).filter(b=>inside(b.c,v.poly)&&b.area>115).length
      return k+':'+v.c.map(Math.round).join(',')+'/'+Math.round(v.area/10000)+'ha/'+num+'b/'+v.names.slice(0,2).join(',')
    })
    console.log(i,n,summary.join(' | ')||'---',colleges.filter(c=>c.title&&dist(c.c)<1800).slice(0,2).map(c=>c.title).join(','))
  }
}
module.exports={load,area,inside,box,mid,dist,pc}
