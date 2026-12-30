const fs=require('fs'),{cities}=require('./tile.cjs'),{load,area,box,mid,inside,dist,pc}=require('./vector.cjs')
const {gzipSync}=require('node:zlib')
const clip=(v,lo,hi)=>Math.max(lo,Math.min(hi,v))
const rectangle=(x,y,w,d)=>[[x-w/2,y-d/2],[x+w/2,y-d/2],[x+w/2,y+d/2],[x-w/2,y+d/2]]
const signed=p=>p.reduce((a,[x,z],i)=>a+x*p[(i+1)%p.length][1]-z*p[(i+1)%p.length][0],0)/2
function tidy(a){
 let p=a.filter((v,i)=>!i||dist(v,a[i-1])>1.2)
 if(p.length>2&&dist(p[0],p.at(-1))<1.7)p.pop()
 return p.filter(([x,z],i)=>{
   const [l,t]=p.at(i-1),[r,b]=p[(i+1)%p.length]
   return Math.abs((x-l)*(b-t)-(z-t)*(r-l))>.77*Math.hypot(r-l,b-t)
 })
}
function zone(i,data){
 const z=({9:[2,0],22:[0,2,3],24:[0,1,2],28:[1],37:[0,1],42:[2],43:[1],46:[0,1,2,3]})[i]||[0]
 const polys=i===52?[rectangle(-226,-303,519,570)]:z.map(k=>data.polys[k].poly)
 const border={
   1:[[-1100,-1300],[135,-1300],[157,90],[347,800],[-1100,800]],
   3:[[-720,-650],[727,-650],[727,331],[392,318],[124,216],[-340,111],[-582,308],[-578,-205],[-720,-218]],
   10:[[-760,-691],[-76,-684],[132,-625],[371,-791],[821,-682],[1121,-546],[1410,-489],[1410,300],[-760,300]],
   16:[[-680,-1210],[-43,-1032],[280,-625],[742,-311],[777,901],[-680,924]],
   51:[[-1240,-1522],[2211,-1522],[2211,1201],[-1240,1201]]
 }[i]
 return (border?pc.intersection(polys.map(p=>[p]),[border]).map(p=>p[0]):polys).filter(p=>area(p)>9000)
}
const anchor=[
 [-657,76],[-158,-159],[232,-157],[213,12],[374,328],[138,-22],[-326,-243],[-150,-18],[49,162],[-354,25],
 [389,-352],[-40,-336],[-396,-369],[-67,-101],[-459,-45],[-176,-60],[-478,-546],[203,-123],[-220,158],[-356,147],
 [15,-95],[58,-243],[-833,-122],[28,-236],[644,-29],[58,-451],[-958,28],[-131,-148],[616,300],[-1298,-581],
 [-30,419],[-108,-94],[28,-38],[322,-490],[-119,-124],[-117,-193],[25,-78],[-293,-217],[-243,-104],[-183,-122],
 [48,-166],[15,285],[1693,956],[-268,1390],[129,129],[-243,2],[350,44],[0,193],[6,612],[12,-198],[-12,-116],[164,398],[-220,-231]
]
const keywords=[['food',/食堂|餐厅|食街|飯堂|Canteen|Dining Hall|餐廳/i],['dorm',/学生公寓|学生宿舍|宿舍|学舍|學生宿舍|书院[ABCDEF]|舍$|舍楼|[0-9]+斋|Residence Hall|Hostel|Dormitory/i],['library',/圖書館|图书馆|Library/i],['hall',/教学楼|教室|课室|教学大楼|教學|講堂|Teaching Building|教楼|第.教学/i],['dept',/学院|学系|书院|學院|Faculty|School of/i],['lab',/研究院|科学馆|科学楼|物理楼|计算机楼|工科楼|实验楼|艺术楼/],['shop',/超市|便利店|書店/],['cafe',/咖啡|Coffee/]]
function rand(n){let s=10000+n;return (a=0,b=1)=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return a+s/4294967296*(b-a)}}
function supplemental(i,center){
 const generated=[],r=rand(i)
 if(i===47){
   for(let x of [-192,-130,-68,68,130,192])for(let z of [-183,-116,-49,35,100]){
     if(z>=-49&&x>=130)continue
     generated.push({c:[x,z],poly:rectangle(x,z,46,23),h:15,added:true})
   }
 }else if(i===7){
   for(const [x,z] of [[-240,-131],[-176,-165],[-94,-159],[31,-196],[84,-138],[-212,-15],[-177,-66],[-126,-86],[-39,-39],[29,-72],[58,0],[105,54],[-61,48],[-140,66],[-213,76],[-270,95],[46,128],[-10,88],[91,125],[147,91]]){
     const t=r(-.42,.42)
     generated.push({c:[x,z],poly:rectangle(0,0,r(25,42),r(13,24)).map(([a,b])=>[Math.round(x+a*Math.cos(t)+b*Math.sin(t)),Math.round(z+b*Math.cos(t)-a*Math.sin(t))]),h:10,added:true})
   }
 }
 return generated
}
function campus(i){
 const r=rand(i),data=load(i)
 const polys=data?zone(i,data):[rectangle(0,0,530,500)],v=data?.vals||{}
 const [l,t,R,B]=box(polys.flat()),center=[Math.round((l+R)/2),Math.round((t+B)/2)],wide=R-l,d=B-t
 const scale=clip(946/Math.max(wide,d),.48,.92)
 const game=([x,z])=>[Math.round((x-center[0])*scale),Math.round((z-center[1])*scale)]
 const has=p=>polys.some(a=>inside(p,a))
 const campusBox=p=>p[0]>=l&&p[0]<=R&&p[1]>=t&&p[1]<=B
 const buildings=(v.building||[]).filter(o=>o.area>78&&has(o.c)&&o.type===3&&o.poly.length>3)
 let merged=[]
 const pieces=buildings.map(b=>tidy(b.poly)).filter(p=>p.length>2&&area(p)>72)
 const keep=pieces.filter((q,i)=>!pieces.some((a,j)=>i!==j&&area(a)>=area(q)&&inside(q[0],a)&&inside(mid(q),a)&&area(a)>area(q)*1.07))
 try{if(keep.length)merged=pc.union(...keep.map(q=>[q])).map(group=>group[0])}catch{merged=keep}
 let lots=merged.map(p=>{const c=mid(p);const h=buildings.find(o=>inside(c,o.poly))?.h;return {poly:p,c,h}}).filter(q=>area(q.poly)>85)
 lots.push(...supplemental(i,center))
 const same=(p,q)=>dist(p,q)<8
 const points=(v.poi||[]).filter(o=>o.title&&has(o.c)&&!o.title.match(/停车|停车点|停车场|警|实验室|仓库|门卫|保卫|派出|外卖|快递|实验动物|幼儿园|小学|P[0-9]+|商店|公交|站$|单车|楼梯|入口|出口|家属|酒店|大厦|住宅|保安|停车库|快餐|银行|医院|门诊|道路|中心站|咖啡馆旁|安防/))
 const named=[]
 for(let [kind,re] of keywords)for(let p of points)if(re.test(p.title)&&!named.some(q=>same(p.c,q.p))&&p.title.length<=25)named.push({kind,p:p.c,title:p.title.replace(/[\n\r<>]/g,'').trim()})
 for(let item of named){
   const best=lots.filter(lot=>!lot.kind).sort((a,b)=>dist(a.c,item.p)-dist(b.c,item.p))[0]
   if(best&&(dist(best.c,item.p)<43||inside(item.p,best.poly))){best.kind=item.kind;best.name=item.title}
 }
 // Collect roads in separate runs; trim lines to the neighbourhood around university parcels.
 let roads=[],seen=new Set()
 for(const way of (v.transportation||[])){
   if(way.type!==2||!['path','minor','service','tertiary','secondary','primary','track','bridge','pedestrian'].includes(way.group))continue
   const cls=['path','track'].includes(way.group)?0:['service','pedestrian'].includes(way.group)?1:2
   let last=null,line=[]
   const flush=()=>{if(line.length>=4&&!seen.has(line.join(','))){roads.push([cls,...line]);seen.add(line.join(','))}line=[]}
   for(let k=0;k<way.poly.length;k++){
     const a=way.poly[k],b=way.poly[k+1]||a
     const n=Math.max(1,Math.ceil(dist(a,b)/86))
     for(let j=0;j<n;j++){
       const q=[a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n]
       if(!campusBox(q)||(!has(q)&&!has([q[0]-8,q[1]])&&!has([q[0]+8,q[1]])&&i!==24&&i!==22&&i!==46&&i!==37)){flush();last=null;continue}
       const pt=game(q);if(!last||dist(pt,last)>=1.48){line.push(...pt);last=pt}
     }
   }
   flush()
 }
 if(i===47){
   for(let x of [-237,-100,0,100,237])roads.push([x===0?2:1,...game([x,-231]),...game([x,232])])
   for(let z of [-219,-152,-78,0,68,141,207])roads.push([1,...game([-238,z]),...game([238,z])])
 }
 const geometry=q=>tidy(q.map(game)).flat()
 let fields=(v.landuse||[]).filter(o=>['pitch','track','playground'].includes(o.group)&&o.area>132&&has(o.c))
 .map(o=>[o.group==='track'?2:o.area>2300?1:0,...geometry(o.poly)]).filter(p=>p.length>=7)
 const water=(v.water||[]).filter(o=>o.area>228&&o.type===3&&o.poly.some(p=>has(p))&&o.area<wide*d*.68).map(o=>geometry(o.poly)).filter(q=>q.length>=6)
 let gardens=(v.landcover||[]).filter(o=>o.area>510&&has(o.c)&&o.type===3&&['grass','wood'].includes(o.group)&&o.area<wide*d*.39)
 .map(o=>[o.group==='wood'?1:0,...geometry(o.poly)]).filter(q=>q.length>=7)
 const main=game(anchor[i])
 let sx=Math.ceil(wide*scale/2)+54,sz=Math.ceil(d*scale/2)+56
 const list=lots.map(lot=>[lot.kind||'',lot.name||'',Math.round((lot.h>6?clip(lot.h,8,64)*.69:r(7.6,18.2))*Math.max(.8,scale)),...geometry(lot.poly)])
 .filter(a=>a.length>=9)
 const roadnames=Array.from(new Set((v.transportation_name||[]).filter(o=>o.title&&has(o.c)&&o.title.length<13&&!o.title.match(/内部|停车|实验|地下|大楼|小区/)).map(o=>o.title))).slice(0,12)
 return {id:i,main,sx,sz,regions:polys.map(geometry),buildings:list,roads,water,gardens,fields,roadnames,scale:Math.round(scale*100)/100}
}
if(require.main===module){
 const all=cities.map(([id,n])=>{
  const a=campus(id)
  console.log(id,n,'m',a.main.join(','),'W',a.sx*2,a.sz*2,'b',a.buildings.length,'r',a.roads.length,'f',a.fields.length)
  return a
 })
 fs.mkdirSync('data',{recursive:true})
 fs.writeFileSync('data/grounds.json',JSON.stringify(all))
 console.log(fs.statSync('data/grounds.json').size)
}
module.exports={campus}
