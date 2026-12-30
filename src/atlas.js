import {campuses} from './nicknames.js'
export const span=112,extent=4*span+12
// Numbers are stable references to the 53 schools in the original passport.
// -2 marks the original campus. Other negative numbers are public parks.
export const plan=[
  [ 3,10, 4, 9, 0,43,52, 8],
  [48,46, 6,44,23,29,21,27],
  [30,49,45,-1,40, 2,13,31],
  [41,26,19,-2,-2,22, 7,17],
  [20,28,-3,-2,-2,18,12,33],
  [47,51,15,16,42,50,-4,37],
  [14,25, 1,24,32,39,38,-5],
  [-6, 5,34,11,36,35,-7,-8]
]
export const regions=[
  ['京津学府','#f6ac6a',[3,10,4,9,0,48,46,6,44,23]],
  ['北境松林','#84d3f9',[43,52,8,29,21,27]],
  ['江南书院','#fc94ad',[40,2,13,31,22,7,17,18]],
  ['西部山城','#ddb081',[30,49,45,41,26,19,20,28]],
  ['长江学苑','#b0d874',[47,51,15,16,42,50,12]],
  ['岭南海湾','#53dabc',[14,25,1,24,32,5,34,11,36,35]],
  ['创新港','#bbadff',[33,37,39,38]]
]
export const parks=['中央花园','地球oline主楼','镜水湿地','风筝草坪','晨跑公园','棕榈沙岸','海湾公园','落日码头']
const buildings=[
  '二校门','五山石牌坊','四平路图书馆','北洋学堂纪念亭','京师学堂','本部大楼','明德楼','之江钟楼','汉卿会堂',
  '博雅塔','八里台主楼','合一亭','湖心亭','丽娃河畔书吧','建南大会堂','老图书馆','岳麓书院','北大楼','四牌楼大礼堂',
  '清水河图书馆','会泽院','洪家楼老楼','天赐庄钟楼','大礼堂','书山图书馆','怀士堂','虎溪图书馆','鱼山水产馆','华西钟楼',
  '令希图书馆','昆仑堂','徐汇老图书馆','一丹图书馆','图书馆','红鸟日晷广场','红鸟广场','赛马会创新楼','中心楼','可持续能源技术研究中心','云谷学术环','光华楼',
  '西迁博物馆','潇湘校区图书馆','一校区主楼','航空航天博物馆','长安水上图书馆','良乡图书馆','校门','西校区主楼','三号教学楼','图书馆塔楼','光谷体育馆','地质宫'
]
export const sites=Array(campuses.length), lots=[]
for(let row=0;row<8;row++)for(let col=0;col<8;col++){
  const id=plan[row][col]
  if(id===-2)continue
  const cx=(col-3.5)*span,cz=(row-3.5)*span
  const yaw=(Math.abs(cx)>Math.abs(cz)||Math.abs(cx)===Math.abs(cz)&&(id%2===1))?
    (cx<0?Math.PI/2:-Math.PI/2):(cz<0?0:Math.PI)
  const sn=Math.round(Math.sin(yaw)),cs=Math.round(Math.cos(yaw))
  const toWorld=(a,b)=>({x:cx+cs*a+sn*b,z:cz+cs*b-sn*a})
  const district=regions.findIndex(r=>r[2].includes(id))
  const lot={id,row,col,cx,cz,yaw,sn,cs,toWorld,district}
  if(id>=0){
    const station=toWorld(0,34)
    Object.assign(lot,{...toWorld(0,19),station,...campuses[id],name:buildings[id],
      region:regions[district][0],color:regions[district][1],icon:'flag',no:String(id+1).padStart(2,'0')})
    sites[id]=lot
  }else lot.name=parks[-id-1]
  lots.push(lot)
}
export const atLot=(x,z)=>{
  const col=Math.max(0,Math.min(7,Math.floor(x/span)+4)),row=Math.max(0,Math.min(7,Math.floor(z/span)+4))
  const id=plan[row][col]
  return id>=0?sites[id]:null
}
export const oldCampus=p=>Math.abs(p.x)<span&&Math.abs(p.z)<span
export function cityArea(x,z){
  if(Math.abs(x)<span&&Math.abs(z)<span)return ''
  const a=atLot(x,z)
  if(a)return a.school
  const c=plan[Math.max(0,Math.min(7,Math.floor(z/span)+4))][Math.max(0,Math.min(7,Math.floor(x/span)+4))]
  return parks[-c-1]||'楼群环路'
}


export const stops=lots.filter(l=>l.id<0).map((a,i)=>({
  ...a,id:i+sites.length,park:true,region:'公共绿地',school:a.name,name:'公园休息点',
  color:'#62dbae',icon:'leaf',no:'P'+(i+1),short:a.name,height:7,...a.toWorld(0,24),station:a.toWorld(0,a.id===-5?30.5:34)
}))
export const destinations=[...sites,...stops]
