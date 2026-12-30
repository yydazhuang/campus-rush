const fs=require('fs'),cities=require('./cities.json')
const xy=(p)=>[(p[0]+180)/360*16384,(1-Math.asinh(Math.tan(p[1]*Math.PI/180))/Math.PI)/2*16384]
const tiles=(c,r=.34)=>{
 const [x,y]=xy(c),a=[]
 for(let i=Math.floor(x-r);i<=Math.floor(x+r);i++)for(let j=Math.floor(y-r);j<=Math.floor(y+r);j++)a.push([i,j])
 return a
}
if(require.main===module){
 let list=new Set()
 for(const [i,n,p] of cities)if(p) for (const [a,b] of tiles(p,+process.argv[2]||.345)){
   const name=a+'-'+b
   if(!fs.existsSync('qa/tiles/'+name+'.pbf'))list.add(name)
 }
 fs.writeFileSync('qa/pending.txt',Array.from(list).join('\n'));console.log(list.size)
}
module.exports={xy,tiles,cities}
