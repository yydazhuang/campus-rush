// One reverse shortest-path search per destination. Keep one heap entry per vertex
// so that a shorter path updates its key without disturbing other nodes.
import {bounds} from './data.js'
const scale=2,center=bounds.x/scale+2,w=center*2+1,length=w*w
const index=(x,z)=>Math.round(x/scale)+center+(Math.round(z/scale)+center)*w
const point=k=>({x:(k%w-center)*scale,z:(Math.floor(k/w)-center)*scale})
export function routes(barriers,patches){
  const cost=new Float32Array(length),best=new Float32Array(length)
  const next=new Int32Array(length),heap=new Int32Array(length),pos=new Int32Array(length)
  cost.fill(1.78)
  function fill({x,z,w:width,d},value,pad=0) {
    const left=Math.max(0,Math.ceil((x-width/2-pad)/scale)+center),right=Math.min(w-1,Math.floor((x+width/2+pad)/scale)+center)
    const start=Math.max(0,Math.ceil((z-d/2-pad)/scale)+center),end=Math.min(w-1,Math.floor((z+d/2+pad)/scale)+center)
    if(left<=right)for(let j=start;j<=end;j++)cost.fill(value,j*w+left,j*w+right+1)
  }
  for(const a of patches)if(['road','walk','court'].includes(a.kind))fill(a,a.kind==='road'?1:1.175)
  for(const b of barriers)fill(b,0,.88)
  for(let j=0;j<w;j++)for(let i=0;i<w;i++)
    if(j<=2||i<=2||j>=w-3||i>=w-3)cost[j*w+i]=0
  function closest(p){
    const k=index(p.x,p.z)
    if(cost[k])return k
    for(let d=1;d<=20;d++){
      let winner=-1,score=1e4
      for(let z=-d;z<=d;z++)for(let x=-d;x<=d;x++){
        const j=k+z*w+x
        if(!cost[j])continue
        const q=point(j),v=(q.x-p.x)**2+(q.z-p.z)**2
        if(v<score){score=v;winner=j}
      }
      if(winner>=0)return winner
    }
    return -1
  }
  const deltas=[1,-1,w,-w,1+w,1-w,-1+w,-1-w]
  let last=-1,count=0
  function offer(k){
    let j=pos[k]<0?count++:pos[k]
    while(j>0){
      const parent=(j-1)>>1,t=heap[parent]
      if(best[t]<=best[k])break
      heap[j]=t;pos[t]=j;j=parent
    }
    heap[j]=k;pos[k]=j
  }
  function pop(){
    const k=heap[0],v=heap[--count]
    pos[k]=-2
    if(count){
      let j=0
      while(j*2+1<count){
        let t=j*2+1
        if(t+1<count&&best[heap[t+1]]<best[heap[t]])t++
        if(best[heap[t]]>=best[v])break
        pos[heap[t]]=j;heap[j]=heap[t];j=t
      }
      heap[j]=v;pos[v]=j
    }
    return k
  }
  function compute(target){
    best.fill(Infinity);pos.fill(-1);next.fill(-1)
    const end=closest(target);last=end
    if(end<0)return
    count=0;offer(end);best[end]=0
    while(count){
      const k=pop()
      for(let i=0;i<8;i++){
        const j=k+deltas[i]
        if(!cost[j]||pos[j]===-2)continue
        if(i>=4&&(!cost[k+(i<6?1:-1)]||!cost[k+(i%2?-w:w)]))continue
        const value=best[k]+(i>=4?1.41421356:1)*cost[j]
        if(value>=best[j])continue
        best[j]=value;next[j]=k;offer(j)
      }
    }
  }
  function path(start,target) {
    if(!target)return []
    if(closest(target)!==last)compute(target)
    let k=closest(start),step=0
    if(k<0||!Number.isFinite(best[k]))return []
    const dots=[start]
    while(next[k]>=0){
      if(next[k]-k!==step)dots.push(point(k))
      step=next[k]-k;k=next[k]
    }
    dots.push(point(k),target)
    return dots
  }
  path.connected=(start,targets)=>{
    compute(start)
    return targets.map(p=>Number.isFinite(best[closest(p)]))
  }
  return path
}
