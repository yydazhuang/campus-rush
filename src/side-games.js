// Standalone campus puzzles. All randomness is local to a story's seed.
// Model moves are immutable so an undo also restores intermediate selections.
export const gameTitles=Object.freeze({
 route:'行程规划',wire:'线路接驳',light:'灯光联动',cargo:'物资搬运',
 lens:'镜面引光',loom:'像素织造',frame:'定格取景',balance:'公平分配'
})

const range=n=>Array.from({length:n},(_,k)=>k)
const mod=(x,n)=>(x%n+n)%n
const clamp=(x,l,h)=>Math.max(l,Math.min(h,x))
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const randomizer=seed=>{
 let base=(Math.imul(seed|0,2654435761)+937)>>>0
 const rnd=n=>{base=(Math.imul(base,1664525)+1013904223)>>>0;return Math.floor(base*n/4294967296)}
 const mix=a=>{
   const b=a.slice()
   for(let i=b.length-1;i>0;i--){const j=rnd(i+1);[b[j],b[i]]=[b[i],b[j]]}
   return b
 }
 return {rnd,mix}
}
const svg=(body,v='0 0 48 48')=>`<svg viewBox="${v}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${body}</svg>`
const btn=(value,html,label,cls='',attrs='')=>`<button type="button" class="sgm-btn ${cls}" aria-label="${esc(label)}" data-sgm-move="${value}" ${attrs}>${html}</button>`
const slot=(index,content,label,cls='',interactive=true)=>{
 const name='sgm-cell '+cls
 return interactive?btn(index,content,label,name):`<span class="${name}" role="img" aria-label="${esc(label)}">${content}</span>`
}
const grid=(width,cells,layer='',cls='')=>`<div class="sgm-grid ${cls}" style="--sgm-n:${width}">${cells.join('')}${layer}</div>`
const art=(body,cols=5,rows=cols)=>`<div class="sgm-overlay">${svg(body,`0 0 ${cols*48} ${rows*48}`)}</div>`
const dirs=[0,1,2,3],moves=['上','右','下','左']
const around=(p,d,n=5)=>{
 if(p<0||d<0||d>3)return -1
 const q=p+[-n,1,n,-1][d]
 return q<0||q>=n*n||Math.abs(p%n-q%n)>1?-1:q
}
const cross=p=>dirs.map(d=>around(p,d)).filter(i=>i>=0)
const where=(p,n=5)=>`第 ${Math.floor(p/n)+1} 行第 ${p%n+1} 格`
const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const line=(d,c,w=3)=>`<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" fill="none"/>`
const xy=(p,n=5)=>[48*(p%n)+24,48*Math.floor(p/n)+24]
const label=(x,y,t,color='#122537',size=16)=>`<text x="${x}" y="${y}" fill="${color}" font-size="${size}" text-anchor="middle" font-weight="900">${t}</text>`
const mint='#64e2bc',gold='#ffce5d',navy='#132f42',cream='#fff6dc'
const person=svg(`<path d="M9 41a15 15 0 0 1 30 0Z" fill="${mint}"/>${dot(24,19,11,'#ffdeae')}<path d="M12 19Q11 5 24 5Q37 5 36 19L26 13L23 17L19 14Z" fill="#10283d"/>${dot(21,21,1.25,navy)}${dot(28,21,1.25,navy)}${line('M12 30l4 9M36 30l-4 9',navy,2.6)}`)
const tree=svg(`<ellipse cx="25" cy="37" rx="15" ry="5" fill="#133342"/>${line('M24 36V22','#b79975',4)}${dot(16,23,9,'#288876')}${dot(31,23,9,'#226755')}${dot(24,16,11,'#4bae84')}${line('M17 16Q19 11 23 11','#87cda2',2)}`)
const goal=svg(`${line('M13 39V8',cream,3.5)}<path d="M15 9H39L33 17L39 26H15Z" fill="${gold}"/>${line('M8 40H19',mint,3)}`)
// Find a short legal next move, even after exploratory moves or a detour.
function solve(start,key,won,edges){
 const queue=[{state:start,path:[]}],seen=new Set([key(start)])
 for(let j=0;j<queue.length;j++){
   const {state,path}=queue[j]
   if(won(state))return path
   for(const [choice,next] of edges(state)){
     const k=key(next)
     if(!seen.has(k)){
       seen.add(k)
       queue.push({state:next,path:[...path,choice]})
     }
   }
 }
 return null
}
function route({rnd,mix,boost}){
 const start=5*rnd(5),end=5*rnd(5)+4,blocked=new Set()
 const stops=[5*rnd(2)+1+rnd(3),5*(3+rnd(2))+1+rnd(3)]
 const initial={p:start,mask:0,path:[start]}
 const won=s=>s.p===end&&s.mask===3
 const travel=(s,q)=>({p:q,mask:s.mask|[1,2][stops.indexOf(q)]})
 const path=s=>solve(s,x=>x.p*4+x.mask,won,x=>cross(x.p).filter(q=>!blocked.has(q)).map(q=>[q,travel(x,q)]))
 for(const p of mix(range(25))){
   if(p===start||p===end||stops.includes(p))continue
   blocked.add(p)
   if(!path(initial))blocked.delete(p)
   if(blocked.size===6)break
 }
 const limit=path(initial).length+2+(boost?2:0)
 const remaining=s=>limit-s.path.length+1
 return {
   rule:'点相邻道路，途经两枚金色印章再到旗帜。树丛不能穿过。',
   initial,won,
   meter:s=>`余 ${remaining(s)} 步`,
   paint(s){
     const trail=art(line('M'+s.path.map(q=>xy(q).join(' ')).join('L'),mint,3.5),5)
     return grid(5,range(25).map(q=>{
       const stop=stops.indexOf(q),stamped=stop>=0&&Boolean(s.mask&(1<<stop))
       const active=cross(s.p).includes(q)&&!blocked.has(q)
       const stamp=svg(dot(24,24,14,stamped?mint:gold)+label(24,30,stamped?'✓':'印'))
       const name=q===s.p?'所在位置':blocked.has(q)?'树丛':q===end?'终点':stop>=0?(stamped?'已盖章':'印章'):'道路'
       const graphic=q===s.p?person:blocked.has(q)?tree:q===end?goal:stop>=0?stamp:svg(dot(24,24,active?3.8:2,active?mint:'#516877'))
       return slot(q,graphic,where(q)+' '+name,active?'sgm-near':q===s.p?'sgm-current':blocked.has(q)?'sgm-shadow':'',active)
     }),trail,'sgm-route')
   },
   move(s,q){
     if(!remaining(s))return [s,'步数用尽。撤回几步，换条路走。']
     if(!cross(s.p).includes(q)||blocked.has(q))return [s,'只能走到相邻道路。']
     const next={...travel(s,q),path:s.path.concat(q)}
     const cost=path(next).length
     return [next,remaining(next)<cost?'这条路剩余步数不够，试试撤回。':q===end&&next.mask!==3?'还没集齐两枚印章。':s.mask!==next.mask?'已盖章，继续出发。':'']
   },
   hint(s){
     const way=path(s)
     return way.length>remaining(s)?['undo','撤回一步，再看提示。']:[way[0],'走向'+where(way[0])+'。']
   },
   direction:(s,d)=>around(s.p,d)
 }
}
const rotate=m=>(m<<1&15)|(m>>3)
const ports=['24 0','48 24','24 48','0 24']
function wire({rnd,mix,boost}){
 const n=4,start=rnd(16),target=Array(16).fill(0),group=[start]
 // Grow a connected tree, then rotate some of its joints.
 while(group.length<16){
   const candidates=[]
   for(const p of group)for(const d of dirs){
     const q=around(p,d,n)
     if(q>=0&&!group.includes(q))candidates.push([p,d,q])
   }
   const [p,d,q]=candidates[rnd(candidates.length)]
   target[p]|=1<<d;target[q]|=1<<mod(d+2,4);group.push(q)
 }
 const initial=target.slice()
 for(const q of mix(range(16).filter(q=>q!==start&&target[q]!==15)).slice(0,boost?5:7)){
   do initial[q]=rotate(initial[q]);while(initial[q]!==target[q]&&rotate(initial[q])!==target[q]&&rnd(3)===0)
 }
 function live(state){
   const power=new Set([start])
   for(const p of power)for(const d of dirs){
     const q=around(p,d,n)
     if(q>=0&&(state[p]&1<<d)&&(state[q]&1<<mod(d+2,4)))power.add(q)
   }
   return power
 }
 return {
   initial,rule:'点击管节顺时针转动，让金色起点连通所有圆点。',won:s=>live(s).size===16,
   meter:s=>`已连 ${live(s).size} / 16`,
   paint(s){
     const power=live(s)
     return grid(n,s.map((m,q)=>{
       const color=power.has(q)?mint:'#8ba0b5'
       let body=''
       for(const d of dirs)if(m&1<<d){
         body+=line('M24 24L'+ports[d],'#122a3f',10)+line('M24 24L'+ports[d],color,5.4)
       }
       body+=dot(24,24,q===start?12:7.1,q===start?gold:color)
       body+=q===start?'<path d="M26 14l-9 12h6l-1 8l9-13h-6Z" fill="#162d43"/>':dot(24,24,3,navy)
       return slot(q,svg(body),where(q,n)+(q===start?' 起点':power.has(q)?' 已接通':' 未接通'),power.has(q)?'sgm-current':'',q!==start&&m!==15)
     }),'','sgm-wire')
   },
   move(s,q){
     if(q<0||q>=16||q===start)return [s]
     const next=s.slice();next[q]=rotate(s[q]);return [next]
   },
   hint(s){
     const q=s.findIndex((v,i)=>v!==target[i]);let count=1
     for(let m=rotate(s[q]);m!==target[q]&&count<4;m=rotate(m))count++
     return [q,where(q,n)+'转 '+count+' 次。']
   }
 }
}
function light({rnd,mix,boost}){
 const masks=range(9).map(p=>dirs.reduce((m,d)=>{
   const q=around(p,d,3)
   return q<0?m:m|1<<q
 },1<<p))
 const lit=state=>masks.reduce((lights,toggle,q)=>state&(1<<q)?lights^toggle:lights,511)
 let initial=mix(range(9)).slice(0,(boost?3:4)+rnd(3)).reduce((mask,q)=>mask|1<<q,0)
 const count=s=>range(9).filter(i=>lit(s)&(1<<i)).length
 return {
   initial,rule:'点一扇窗，它和上下左右的窗都会反转。让九扇窗同时亮起。',won:s=>lit(s)===511,
   meter:s=>`已亮 ${count(s)} / 9`,
   paint(s){
     const lights=lit(s)
     return grid(3,range(9).map(i=>{
       const on=lights&1<<i,c=on?gold:'#1a3144'
       const window=`<rect x="10" y="6" width="28" height="33" fill="#132737" rx="3"/><rect x="12" y="8" width="24" height="29" rx="1" fill="${c}"/><path fill="${on?'#ffec9a':'#354b5c'}" d="M12 8h24v4L12 34Z"/>${line('M24 8V38M12 18H36',navy,2)}<rect x="7" y="37" width="34" height="3" fill="#8296a8" rx="1"/>`
       return slot(i,svg(window),where(i,3)+(on?' 亮':' 暗'),on?'sgm-lit':'')
     }),'','sgm-light')
   },
   move:(s,i)=>[s^(1<<i)],
   hint:s=>{const q=range(9).find(i=>s&1<<i);return [q,'按亮框中的窗格，'+where(q,3)+'。']}
 }
}

function transformSquare(p,r,flip){
 let x=p%5,y=p/5|0
 if(flip)x=4-x
 for(let j=0;j<r;j++)[x,y]=[4-y,x]
 return x+y*5
}
const crateStages=[
 ['..#..','.@...','..c..','#..#.', '...x.'],
 ['..x.#','.#...','..c..','...#.','....@'],
 ['....@','.c...','..#.x','.....','...#.'],
 ['..x..','.#...','.c.c.','..#..','x...@'],
 ['.....','.cc..','@.#.x','...x.','..#..'],
 ['.x..x','..#..','.c.c.','..@..','.#.#.'],
 ['.....','..cx.','#.##.', '.@c..','...x.'],
 ['x....','..c..','..#..','.c.x.','...@.']
]
const packageArt=svg(`<rect x="7" y="8" width="34" height="34" rx="5" fill="#a7653e"/><rect x="7" y="5" width="34" height="33" rx="5" fill="#e5a656"/><path d="M19 5h10v17l-5-3l-5 3z" fill="#ffdf95"/>${line('M13 31h10m-10-4h6','#855025',2)}`)
const dock=svg(`<rect x="6" y="6" width="36" height="36" stroke="${gold}" stroke-width="3" fill="#4e4935" stroke-dasharray="5 4" rx="7"/>${line('M16 24H32M24 16V32',gold,3)}`)
const wall=svg(`<rect x="1" y="4" width="46" height="40" rx="4" fill="#537180"/>${line('M3 6H45M3 22H45M18 7V21M32 23V44','#355362',3)}`)
function cargo({rnd,boost}){
 const layout=crateStages[rnd(boost?5:crateStages.length)]
 const r=rnd(4),flip=rnd(2),coord=p=>transformSquare(p,r,flip)
 const map=layout.join(''),pieces=symbol=>range(25).filter(p=>map[p]===symbol).map(coord)
 const walls=pieces('#'),docks=pieces('x')
 const initial={p:pieces('@')[0],crates:pieces('c')}
 const won=s=>s.crates.every(q=>docks.includes(q))
 function shift(s,q){
   if(!cross(s.p).includes(q)||walls.includes(q))return null
   if(!s.crates.includes(q))return {p:q,crates:s.crates}
   const next=around(q,dirs.find(d=>around(s.p,d)===q))
   if(next<0||walls.includes(next)||s.crates.includes(next))return null
   return {p:q,crates:s.crates.map(t=>t===q?next:t)}
 }
 const solution=s=>solve(s,x=>x.p+':'+x.crates.slice().sort().join(','),won,
   x=>cross(x.p).map(q=>[q,shift(x,q)]).filter(([,next])=>next))
 return {
   initial,won,rule:'点身边一格移动，把箱子推到金色十字上。箱子只能推，不能拉。',
   meter:s=>`归位 ${s.crates.filter(q=>docks.includes(q)).length} / ${docks.length}`,
   paint(s){
     return grid(5,range(25).map(q=>{
       const box=s.crates.includes(q),target=docks.includes(q),active=cross(s.p).includes(q)
       const piece=walls.includes(q)?wall:s.p===q?person:box?packageArt:target?dock:svg(dot(24,24,active?4:1.8,active?mint:'#516877'))
       const name=box?'物资箱':q===s.p?'你的位置':walls.includes(q)?'墙壁':'空地'
       return slot(q,piece,where(q)+' '+name+(target?' 接收点':''),target&&box?'sgm-done':q===s.p?'sgm-current':active?'sgm-near':target?'sgm-dock':'',!walls.includes(q)&&active)
     }),'','sgm-cargo')
   },
   move(s,q){
     const next=shift(s,q)
     if(!next)return [s,'前面被挡住了，换个方向。']
     if(next.crates!==s.crates&&!solution(next))return [next,'箱子卡住了。点撤回，再从另一边推。']
     return [next]
   },
   hint(s){
     const way=solution(s)
     if(!way)return ['undo','箱子被卡住了，先撤回一步。']
     const next=way[0],d=dirs.find(d=>around(s.p,d)===next)
     return [next,'向'+moves[d]+(s.crates.includes(next)?'推箱子。':'走一步。')]
   },
   direction:(s,d)=>around(s.p,d)
 }
}
function lens({rnd,mix,boost}){
 const r=rnd(4),flip=rnd(2),coord=p=>transformSquare(p,r,flip)
 const a=rnd(2)+1,b=rnd(3)+1,c=a===2?3:rnd(2)+2
 const targetPath=[0,a,b*5+a,b*5+c,20+c,24].map(coord)
 const start=targetPath[0],end=targetPath.at(-1)
 const fixed=targetPath.slice(1,-1)
 const passed=new Set(targetPath)
 for(let k=0;k<5;k++){
   const p=targetPath[k],to=targetPath[k+1],delta=to-p
   for(let x=p;x!==to;x+=Math.sign(delta)*(Math.abs(delta)>4?5:1))passed.add(x)
 }
 const mirrors=fixed.concat(mix(range(25).filter(i=>!passed.has(i))).slice(0,boost?2:4))
 const ray0=dirs.find(d=>around(start,d)===fixed[0]||around(around(start,d),d)===fixed[0])
 function beam(mask){
   let p=start,dir=ray0
   const route=[start],seen=new Set()
   while(p!==end&&p>=0&&!seen.has(p*4+dir)){
     seen.add(p*4+dir)
     const next=around(p,dir)
     if(next<0)break
     p=next
     route.push(p)
     const i=mirrors.indexOf(p)
     if(i>=0)dir=(mask&1<<i)?3-dir:dir^1
   }
   return route
 }
 const won=s=>beam(s).at(-1)===end
 const move=(s,i)=>s^(1<<i)
 const solution=s=>solve(s,x=>x,won,x=>mirrors.map((q,i)=>[q,move(x,i)]))
 // First reflect the source away from the route. All generated layouts retain
 // a complete path because spare mirrors never cover the intended beam.
 let initial=rnd(1<<mirrors.length)
 if((solution(initial)?.length||0)<2){
   const answer=solution(initial)
   for(const q of answer)initial=move(initial,mirrors.indexOf(q))
   initial^=1|2|4
   if(won(initial))initial=move(initial,0)
 }
 return {
   initial,won,rule:'点镜片切换斜面。让从绿灯射出的光线进入金色接收器。',
   meter:s=>`光路 ${beam(s).length} 格`,
   paint(s){
     const route=beam(s),path='M'+route.map(q=>xy(q).join(' ')).join('L')
     return grid(5,range(25).map(p=>{
       const i=mirrors.indexOf(p),lit=route.includes(p)
       const slash=(s&1<<i)?'M10 10L38 38':'M10 38L38 10'
       const symbol=p===start?dot(24,24,14,'#29997c')+dot(24,24,7,mint):p===end?dot(24,24,15,gold)+dot(24,24,10,navy)+dot(24,24,5,gold):
         i<0?dot(24,24,2,'#49697b'):line(slash,navy,12)+line(slash,lit?cream:'#a9cce4',7)
       return slot(p,svg(symbol),where(p)+' '+(i>=0?'旋转镜片':p===start?'光源':p===end?'接收器':'空格'),i>=0?'sgm-mirror':'sgm-shadow',i>=0)
     }),art(line(path,'#81f9cf39',10)+line(path,mint,3.5)),'sgm-lens')
   },
   move(s,q){
     const idx=mirrors.indexOf(q)
     if(idx<0)return [s]
     return [move(s,idx)]
   },
   hint(s){
     const q=solution(s)[0];return [q,'翻转'+where(q)+'的镜片。']
   }
 }
}
const designs=[
 ['红砖门','00100','01110','11111','12121','12121'],
 ['书签','12221','01210','00100','01210','12021'],
 ['单车','00110','01100','12121','20202','02020'],
 ['海棠','01210','12221','01210','00102','02120'],
 ['社团徽','00100','11211','01210','12021','20002'],
 ['橘猫','10001','11111','12121','11211','01110'],
 ['塔尖','00200','01110','00200','01110','22222'],
 ['山海','00100','01101','12111','00000','21212'],
 ['初晴','10201','02220','22222','02220','10201'],
 ['杏叶','12021','12221','01210','00100','00100']
]
const threadNames=['擦除','海盐绿','琥珀黄']
const yarn=['#294256',mint,gold]
// Story art is keyed by the requested prop. Unrecognised designs can use the
// seeded house patterns above without requiring a school directory import.
const templates=[
 [/取车/,2],[/木棉|海棠|枣花/,3],[/潮间|折图/,7],[/叶脉/,9],[/钟楼/,6],
 [/机车/,['火车','20000','10111','11101','11111','02020']],
 [/秋树/,['秋树','00200','02220','22222','00100','00100']],
 [/地质宫/,['石柱','00100','11111','20202','20202','11111']],
 [/点歌/,['音符','01112','01002','01002','11022','11022']],
 [/手套/,['手套','01110','01112','01112','01110','02220']],
 [/回纹|班级|织画/,['回纹','11111','10001','10201','10001','11111']],
 [/大虾/,['小虾','01010','21210','01111','02001','01110']],
 [/贝壳/,['海贝','01110','12121','12121','01210','00100']],
 [/杏字/,['杏字','00100','11111','10101','02220','02020']],
 [/小旗|桌旗/,['小旗','12220','12222','12220','10000','10000']],
 [/邮线/,['邮路','11000','01220','00020','02220','11000']],
 [/翅羽|机翼/,['机翼','00200','01210','11211','00200','01210']],
 [/倒驼/,['驼峰','00001','10101','11111','01010','02020']],
 [/封条/,['封条','12221','11011','10101','11011','12221']],
 [/荔枝|果肉/,['果实','00110','02220','21212','22122','02220']],
 [/曲尺/,['曲尺','11000','12000','11000','12121','11111']],
 [/笑脸/,['笑脸','01110','12021','10001','12221','01110']],
 [/鸟声/,['飞鸟','00001','01111','11210','01000','00000']],
 [/瓜籽/,['瓜籽','00100','01110','01210','01210','00100']],
 [/书法/,['长卷','01110','21012','21012','21012','01110']]
]
function loom({rnd,mix,boost,item=''}){
 const idx=templates.find(([re])=>re.test(item))?.[1]
 const [name,...pixels]=Array.isArray(idx)?idx:designs[idx??rnd(designs.length)]
 const target=pixels.join('').split('').map(Number),initial={cells:target.slice(),pen:1}
 for(const q of mix(range(25).filter(i=>target[i])).slice(0,boost?5:8))initial.cells[q]=0
 const miss=s=>range(25).filter(q=>s.cells[q]!==target[q])
 const stitch=c=>!c?'':svg(line('M11 11L37 37M11 37L37 11',yarn[c],6.5))
 return {
   initial,won:s=>!miss(s).length,
   rule:'照着小样补齐绣线。选好颜色，点按或拖过布格。擦除可退针。',
   meter:s=>`还差 ${miss(s).length} 针`,
   paint(s){
     const sample=svg(target.map((v,q)=>`<rect x="${q%5*10+1}" y="${Math.floor(q/5)*10+1}" width="8.6" height="8.6" rx="1.5" fill="${yarn[v]}"/>`).join(''),'0 0 51 51')
     const palette=[1,2,0].map(i=>btn('pen'+i,`<i style="background:${yarn[i]}"></i>${threadNames[i]}`,threadNames[i],i===s.pen?'sgm-selected':'',`aria-pressed="${i===s.pen}"`)).join('')
     const cells=target.map((v,i)=>slot(i,stitch(s.cells[i]),where(i)+' 目标'+(threadNames[v]||'空白')+' 当前'+threadNames[s.cells[i]]))
     return `<div class="sgm-loom-bar"><div>${sample}</div><div class="sgm-palette"><b>${name}纹样</b><div>${palette}</div></div></div>`+grid(5,cells,'','sgm-loom')
   },
   move(s,q){
     if(typeof q==='string')return [{...s,pen:+q.at(-1)}]
     if(q<0||q>=25||s.cells[q]===s.pen)return [s]
     const cells=s.cells.slice();cells[q]=s.pen
     return [{...s,cells}]
   },
   hint(s){
     const q=miss(s)[0],t=target[q]
     return [s.pen!==t?'pen'+t:q,'选「'+threadNames[t]+'」，点'+where(q)+'。']
   }
 }
}

const subjects=[
 {name:'钟楼',x:76,y:86,zoom:0},
 {name:'自行车',x:155,y:145,zoom:1},
 {name:'橘猫',x:246,y:145,zoom:2},
 {name:'风筝',x:226,y:42,zoom:2}
]
function photoSubject(item){
 const costume=['#18656b','#cb563a','#245280']
 const coral='#dc6942'
 const box=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.5" fill="${c}"/>`
 const student=(x,y,i)=>`<g transform="translate(${x} ${y})">${line('M-3 22v12m6-12v12',navy,4)}${box(-7,6,14,19,costume[i])}${line('M-6 9l-5-5M6 9l5-6',costume[i],3)}${dot(0,0,7,navy)}${dot(0,1.5,6,'#ffdab0')}${dot(2,1,.83,navy)}${dot(-2,1,.83,navy)}${line('M-4-2l4-3l4 2',navy,2.7)}</g>`
 const row=`${student(-18,-12,2)}${student(0,-14,0)}${student(18,-12,1)}`
 const cap=(x,y)=>`<path transform="translate(${x} ${y}) rotate(12)" d="M-8 0L0-4L8 0L0 4Z" fill="${navy}"/>`
 const table=box(-22,6,4,18,navy)+box(18,6,4,18,navy)+box(-28,4,56,6,'#935632')
 const chair=x=>box(x-6,-15,12,18,'#923e25')+box(x-8,2,16,4,coral)+line(`M${x-6} 4v16m12-16v16`,navy,3)
 const hero=(name,body,at=1,night=false)=>({name,body,at,night})
 if(/抛帽|毕业头图/.test(item))return hero('飞起的学士帽',cap(-14,-22)+cap(7,-25)+cap(19,-19)+row)
 if(/悬浮/.test(item))return hero('跳起的同学',dot(0,22,3,'#6c745c')+student(-15,-20,1)+student(5,-18,2)+student(21,-21,0))
 if(/合影|合照|重逢/.test(item))return hero('同学合影',row)
 if(/绿袍|单人|表情|队员|试吃/.test(item))return hero('人物近景',`<g transform="translate(0 -13) scale(1.55)">${student(0,0,/绿袍/.test(item)?0:1)}</g>`+(/试吃/.test(item)?table+dot(-7,1,6,gold):''))
 if(/座高|空位/.test(item))return hero('空座椅',chair(-18)+chair(1)+chair(19)+(/空位/.test(item)?table:line('M-29-16v37m0-37h4m-4 37h4',cream,2)))
 if(/花枝|夏日花/.test(item)){
   const bloom=(x,y)=>`<g transform="translate(${x} ${y})">${range(6).map(j=>dot(8*Math.cos(j*Math.PI/3),8*Math.sin(j*Math.PI/3),5,'#ffb5c4')).join('')}${dot(0,0,5,gold)}</g>`
   return hero('花枝',line('M-8 28l4-23L-16-9M-4 5L12-8','#23664a',4)+bloom(-15,-9)+bloom(12,-10))
 }
 if(/杏|叶影|树影|样方/.test(item))return hero('树叶与投影',`<ellipse cx="2" cy="24" rx="26" ry="4" fill="#27483977"/>${line('M-4 24L0 4','#815639',4)}<path fill="${gold}" d="M0 8L-27-9Q-17-26-4-20L0-13L5-21Q16-22 27-9Z"/>${line('M-19-10L0 6L18-11M0 6l-6-18M0 6l7-17','#ee983b',1.5)}`)
 if(/画|落款|笔锋|幕后/.test(item))return hero('桌上手稿',table+box(-19,-20,38,24,cream)+line('M-15-15H6M-15-10H0M-15-5H-2',navy,1.6)+line('M1 1L19-21','#603723',3))
 if(/香囊|跑鞋|点心/.test(item))return hero('展台陈列',table+[-16,0,16].map((x,i)=>dot(x,-4,8,[coral,gold,'#2e7473'][i])+line(`M${x-3} -13h6`,navy,3)).join(''))
 if(/错位/.test(item))return hero('双峰驼',line('M-14 0v19M9 0v19M15-2l6-15h6','#9d622d',5)+dot(-12,-3,11,'#ba6e2e')+dot(6,-3,11,'#ba6e2e')+dot(24,-18,5,'#aa692d')+dot(24,-19,1,navy))
 if(/彩棚|终点/.test(item))return hero('场地入口',line('M-23 23v-39h46v39',navy,4)+range(7).map(i=>box(-28+8*i,-20,8,15,i%2?cream:coral)).join('')+(/终点/.test(item)?student(0,-11,1):table))
 if(/扇|舞台/.test(item))return hero('舞台',box(-27,16,54,7,navy)+student(0,-15,1)+`<path d="M0 10l-22-12Q0-24 22-2Z" fill="${coral}"/>`+line('M-14-6L0 10V-9M0 10L14-6',gold,2),1,/舞台/.test(item))
 if(/雪/.test(item))return hero('飘雪',row+range(16).map(i=>dot(i*7%55-27,i*17%50-25,2,cream)).join(''))
 if(/鹅|鸭/.test(item))return hero(/鹅/.test(item)?'白鹅':'小鸭',`<ellipse cx="0" cy="7" rx="16" ry="9" fill="${cream}"/>${line('M6 8V-9',cream,8)}${dot(6,-9,8,cream)}${dot(7,-10,1.5,navy)}${box(12,-10,8,4,coral)}`,2)
 if(/薯塔/.test(item))return hero('薯塔光轨',box(-13,-35,26,78,'#cda25a')+range(14).map(j=>box(-11-j*.63,-37+5.85*j,22+j*1.26,3,cream)).join('')+`<ellipse cx="0" cy="14" rx="39" ry="9" fill="none" stroke="${gold}" stroke-width="2.8" transform="rotate(-14)"/>`,0,true)
 if(/星轨/.test(item))return hero('星轨',range(4).map(i=>line(`M-17 ${7+i*3}Q-15 ${-11+i*3} 14 ${-16+i*3}`,cream,1.4)).join(''),3,true)
 if(/明信片|夕照|轮廓/.test(item))return hero('楼宇轮廓',null,0)
 if(/轮/.test(item))return hero('自行车轮',null,1)
 return null
}
function campusSky(topic){
 const hill=`<path fill="#90bea5" d="M0 103Q75 27 148 107Q242 42 320 85V147H0Z"/><path fill="#518b77" d="M0 112Q80 60 178 90T320 102V155H0Z"/>`
 const school=`<path d="M7 89h200v40H7z" fill="#eec992"/><path d="M3 92l12-13h180l17 13Z" fill="#9c4d3e"/>${range(15).map(k=>`<path d="M${12+k*13} 97h8v10h-8Zm0 14h8v13h-8Z" fill="#345469"/>`).join('')}`
 const tower=`<path d="M57 62h38v67H57z" fill="#c46243"/><path fill="#f4e1b9" d="M54 60h44v5H54Zm0 25h44v4H54Z"/><path d="M50 60l26-19 26 19Z" fill="#27495b"/>${dot(76,74,8.4,cream)}${line('M76 68v6l4 2',navy,1.5)}
 <path d="M66 129v-19a10 10 0 0 1 20 0v19Z" fill="#363d4b"/>`
 const leaves=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})"><rect x="-3" y="-49" width="6" height="51" fill="#815445"/>${dot(-10,-34,15,'#287263')}${dot(11,-32,15,'#3d8e6c')}${dot(0,-47,18,'#5baf74')}${dot(-5,-54,8,'#89c972')}</g>`
 const cycle=`<g stroke-width="3" stroke="#204251" fill="none"><circle cx="135" cy="153" r="11.3"/><circle cx="174" cy="153" r="11.3"/></g>${line('M135 153L145 138H164L154 153H135M145 138L154 153M174 153L161 129L169 127M145 138L141 132',gold,3.5)}${line('M135 131H146M169 127L173 127',navy)}`
 const cat=`<ellipse cx="246" cy="163" rx="19" ry="3" fill="#477c6a"/>${line('M251 159Q264 162 263 148','#d26a31',5)}<path d="M236 162Q237 135 246 136Q255 135 256 162Z" fill="#e67e33"/><path d="M235 141L236 129L242 134H250L256 129L257 142Q246 155 235 141Z" fill="#f79943"/>${dot(242,140,1.4,navy)}${dot(250,140,1.4,navy)}${dot(246,143,1.2,'#803c2b')}`
 const kite=`${line('M228 49q12 15 29 12t21 17',cream,1.4)}<path d="M226 24L242 39L226 60L211 39Z" fill="#ec6948"/><path d="M226 24V39H211ZM226 60V39H242Z" fill="#ffdc69"/>`
 const subject=subjects[topic?.at]
 const render=(i,old)=>topic?.at===i&&topic.body?`<g transform="translate(${subject.x} ${subject.y})">${topic.body}</g>`:old
 const sky=topic?.night?'#224462':topic?.at===0?'#f9ae75':'#71c6d6'
 const campus=school+(topic?.at===0&&topic.body?'':tower)
 return `<rect width="320" height="192" fill="${sky}"/>${dot(280,38,20,'#ffedb0')}${line('M8 30h35M124 48h43M139 43h17',cream,5)}${hill}${campus}<rect y="129" width="320" height="63" fill="#79bf91"/><path fill="#e9c694" d="M56 128H96L225 192H33Z"/>${leaves(27,138,.97)}${leaves(197,133,.94)}${leaves(293,142,1.23)}${render(0,'')}${render(1,cycle)}${render(2,cat)}${render(3,kite)}`
}
const photoSizes=[98,68,46],zoomLabels=['1×','1.5×','2×']
function frame({mix,boost,item=''}){
 const topic=photoSubject(item),count=boost?2:3
 const order=topic?mix(subjects.filter((_,i)=>i!==topic.at)).slice(0,count-1).concat({...subjects[topic.at],name:topic.name}):mix(subjects)
 const initial={x:156,y:94,zoom:1,index:0}
 const close=(s,subject)=>Math.hypot(s.x-subject.x,s.y-subject.y)<=photoSizes[subject.zoom]*(boost?.28:.21)
 const scene=campusSky(topic)
 return {
   initial,won:s=>s.index===count,
   rule:'拖动或点按取景，调整焦段。把指定景物居中拍满画框。',
   meter:s=>`已拍 ${s.index} / ${count}`,
   paint(s){
     const focus=order[s.index],h=photoSizes[s.zoom],ready=close(s,focus)&&s.zoom===focus.zoom,c=ready?mint:cream
     const mask=`<path fill="#0c243f66" fill-rule="evenodd" d="M0 0H320V192H0Z M${s.x-h/2} ${s.y-h/2}h${h}v${h}h-${h}Z"/>`
     const reticle=`<g transform="translate(${s.x} ${s.y})">${line('M-5 0H5M0 -5V5',c,1.6)}${dirs.map(i=>`<g transform="rotate(${i*90})">${line('M'+(-h/2)+' '+(12-h/2)+'v-12h12',c,3.5)}</g>`).join('')}</g>`
     return `<div class="sgm-camera-heading"><b>${topic?s.index===count-1?'交稿 · ':'试拍 · ':''}${focus.name}</b><span>${ready?'就位，按快门':close(s,focus)?s.zoom<focus.zoom?'放大一点':'缩小一点':'对准景物中心'}</span></div>
       <button type="button" aria-label="取景画面，拖动或点按调整位置" class="sgm-photo" data-sgm-photo>${svg(scene+mask+reticle,'0 0 320 192')}</button>
       <div class="sgm-lenses">${zoomLabels.map((z,i)=>btn('zoom'+i,z,'切换至 '+z,s.zoom===i?'sgm-selected':'',`aria-pressed="${s.zoom===i}"`)).join('')}${btn('snap',svg('<circle cx="24" cy="24" r="17" stroke="#143449" fill="none" stroke-width="4"/>'+dot(24,24,11,navy))+'快门','快门','sgm-snap')}</div>`
   },
   move(s,a){
     if(typeof a==='object')return [{...s,x:Math.round(clamp(a.x,0,320)),y:Math.round(clamp(a.y,0,192))}]
     if(a!=='snap')return [{...s,zoom:+a.at(-1)}]
     const focus=order[s.index]
     if(!close(s,focus))return [s,'十字线还没有对准'+focus.name+'。']
     if(s.zoom!==focus.zoom)return [s,'位置正确。试试'+zoomLabels[focus.zoom]+' 焦段。']
     return [{...s,index:s.index+1},'收录成功，看下一个目标！']
   },
   hint(s){
     const focus=order[s.index]
     if(!close(s,focus))return [{x:focus.x,y:focus.y},'点取景图上的光圈，对准'+focus.name+'。']
     if(s.zoom!==focus.zoom)return ['zoom'+focus.zoom,'使用 '+zoomLabels[focus.zoom]+' 焦段。']
     return ['snap','就位了，按快门！']
   },
   direction:(s,d)=>({x:s.x+[0,6,0,-6][d],y:s.y+[-6,0,6,0][d]})
 }
}
function balance({mix,rnd,boost}){
 const target=(boost?3:4)+rnd(4),small=target,middle=target+1,big=3*target-(boost?0:1+rnd(target-2))
 const perm=mix([0,1,2])
 const caps=perm.map(i=>[small,middle,big][i])
 const initial={boxes:perm.map(i=>[0,3*target-big,big][i]),sel:-1}
 const won=s=>s.boxes.every(value=>value===target)
 function transfer(s,from,to){
   const amount=Math.min(s.boxes[from],caps[to]-s.boxes[to])
   if(!amount||from===to)return null
   const boxes=s.boxes.slice();boxes[from]-=amount;boxes[to]+=amount
   return {boxes,sel:-1}
 }
 const solution=s=>solve(s,x=>x.boxes.join(','),won,x=>range(3).flatMap(a=>range(3).map(b=>[[a,b],transfer(x,a,b)]).filter(([,to])=>to)))
 const names=['甲','乙','丙']
 return {
   initial,won,rule:`先点发出组，再点接收组。每次转移到发空或收满，让三组都分到 ${target} 份。`,
   meter:()=>`每组 ${target} 份`,
   paint(s){
     return `<div class="sgm-balances">${s.boxes.map((amt,i)=>{
       const h=138/big
       const stack=range(caps[i]).map(j=>`<rect x="9" y="${150-(j+1)*h}" width="56" height="${h-1.4}" rx="1.4" fill="${j<amt?(amt===target?mint:gold):'#3a566a'}"/>`).join('')
       const goalLine=`<path d="M3 ${150-target*h}h68" stroke="#fff9d4" stroke-width="1.75" stroke-dasharray="3 2"/>`
       return btn(i,`<b>${names[i]}组</b>${svg(stack+goalLine,'0 0 74 157')}<span>${amt} <small>/ ${caps[i]}</small></span>`,names[i]+'组，现有'+amt+'，容量'+caps[i],s.sel===i?'sgm-selected':'',`aria-pressed="${s.sel===i}"`)
     }).join('')}</div><p class="sgm-balance-label">${s.sel<0?'现有份数 / 容量　·　虚线为目标':'从'+names[s.sel]+'组发出，点同一组可取消'}</p>`
   },
   move(s,q){
     if(s.sel===q)return [{...s,sel:-1}]
     if(s.sel<0)return s.boxes[q]?[{...s,sel:q}]:[s,'这组已经空了。']
     const next=transfer(s,s.sel,q)
     return next?[next]:[s,'这组已满，换一组。']
   },
   hint(s){
     const path=solution(s)
     if(!path)return ['undo','撤回上一次转移。']
     const [from,to]=path[0]
     if(s.sel>=0&&s.sel!==from)return [s.sel,'再点一次，取消选中。']
     return [s.sel<0?from:to,`从${names[from]}组转移到${names[to]}组。`]
   }
 }
}

const models={route,wire,light,cargo,lens,loom,frame,balance}
const instances=new WeakMap()
export function mountSideGame(root,{kind,seed=0,item='',goodwill=0},onSuccess){
 if(!Object.hasOwn(models,kind))throw Error('未知支线玩法 '+kind)
 instances.get(root)?.()
 const boost=goodwill>=2
 const game=models[kind]({...randomizer(seed),boost,item:String(item)})
 const shell=document.createElement('div')
 shell.className='sgm-shell'
 shell.dataset.kind=kind
 shell.setAttribute('role','group')
 shell.setAttribute('aria-label',gameTitles[kind])
 shell.tabIndex=0
 shell.innerHTML=`<header class="sgm-head"><strong>${gameTitles[kind]}</strong><span>${esc(item)}</span><b></b></header><p class="sgm-rule">${game.rule}</p>
   <div class="sgm-stage"></div>
   <div class="sgm-feedback" role="status"></div>
   <div class="sgm-tools">${btn('undo','↶ 撤回','撤回上步')}${btn('renew','复原','复原本局')}${btn('help',boost?'同伴提示':'提示','下一步提示','sgm-help')}</div>`
 root.replaceChildren(shell)
 const stage=shell.querySelector('.sgm-stage'),note=shell.querySelector('.sgm-feedback'),meter=shell.querySelector('.sgm-head b')
 const undo=shell.querySelector('[data-sgm-move="undo"]')
 let active=true,state=game.initial,done=false,drag=null
 const history=[]
 const alive=()=>active&&!done&&shell.parentNode===root
 function hint(){
   const [key,t]=game.hint(state)
   note.textContent=(boost?'同伴提醒　':'')+t
   if(typeof key==='object'){
     const cam=stage.querySelector('[data-sgm-photo]')
     if(!cam.querySelector('i'))cam.insertAdjacentHTML('beforeend',`<i style="left:${key.x/3.2}%;top:${key.y/1.92}%"></i>`)
   }else{
     const node=shell.querySelector(`[data-sgm-move="${key}"]`)
     node?.classList.add('sgm-recommend')
   }
 }
 function paint(message='',first=false){
   const previous=stage.contains(document.activeElement)?document.activeElement.dataset.sgmMove:null
   stage.innerHTML=game.paint(state)
   undo.disabled=!history.length
   undo.classList.remove('sgm-recommend')
   meter.textContent=game.meter(state)
   note.textContent=message
   if(previous!=null)stage.querySelector(`[data-sgm-move="${previous}"]`)?.focus({preventScroll:true})
   if((boost&&first)||goodwill>=4)hint()
 }
 function play(key,record=true){
   if(!alive())return
   if(key==='help'){hint();return}
   if(key==='renew'){history.length=0;state=game.initial;paint('',true);return}
   if(key==='undo'){state=history.pop()||state;paint('已撤回。');return}
   const [next,message]=game.move(state,key)
   if(next!==state&&record){
     history.push(state)
     if(history.length>140)history.shift()
   }
   state=next
   if(game.won(state)){
     done=true;drag=null
     stage.innerHTML='<div class="sgm-complete">✓　挑战完成</div>'
     meter.textContent='完成'
     note.textContent=''
     shell.querySelector('.sgm-tools').hidden=true
     onSuccess()
   }else paint(message)
 }
 shell.onclick=ev=>{
   const node=ev.target.closest('[data-sgm-move]')
   if(!node||!alive())return
   ev.stopPropagation()
   const value=node.dataset.sgmMove
   play(/^\d+$/.test(value)?+value:value)
 }
 function point(ev){
   const box=stage.querySelector('[data-sgm-photo]').getBoundingClientRect()
   return {x:(ev.clientX-box.left)*320/box.width,y:(ev.clientY-box.top)*192/box.height}
 }
 if(kind==='loom'||kind==='frame'){
   stage.onpointerdown=ev=>{
     if(!alive()||ev.button!==0||drag)return
     const tile=ev.target.closest(kind==='loom'?'.sgm-cell':'[data-sgm-photo]')
     if(!tile)return
     ev.preventDefault()
     stage.setPointerCapture(ev.pointerId)
     drag={id:ev.pointerId,last:tile.dataset.sgmMove}
     const old=state
     play(kind==='loom'?+drag.last:point(ev))
     if(drag)drag.record=state===old
   }
   stage.onpointermove=ev=>{
     if(!alive()||drag?.id!==ev.pointerId)return
     const old=state
     if(kind==='frame')play(point(ev),drag.record)
     else{
       const tile=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('.sgm-cell')
       if(tile&&stage.contains(tile)&&drag.last!==tile.dataset.sgmMove){
         drag.last=tile.dataset.sgmMove;play(+drag.last,drag.record)
       }
     }
     if(drag&&state!==old)drag.record=false
   }
   stage.onpointercancel=stage.onlostpointercapture=stage.onpointerup=ev=>{if(drag?.id===ev.pointerId)drag=null}
 }
 shell.onkeydown=ev=>{
   if(!alive())return
   const d=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(ev.key)
   if(d>=0&&game.direction){
     ev.stopPropagation();ev.preventDefault()
     play(game.direction(state,d))
     if(!shell.contains(document.activeElement))shell.focus({preventScroll:true})
   }
   if(ev.key===' ')ev.stopPropagation()
 }
 function dispose(){
   if(!active)return
   active=false;drag=null
   shell.onclick=shell.onkeydown=stage.onpointerdown=stage.onpointermove=stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=null
   shell.remove()
   instances.delete(root)
 }
 instances.set(root,dispose)
 paint('',true)
 return dispose
}
