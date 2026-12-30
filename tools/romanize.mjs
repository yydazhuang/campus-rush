// Generate compact readings for names from the offline game data. Only this
// build step needs pinyin-pro. The game never sends names to an external API.
import {readFileSync,writeFileSync,readdirSync} from 'node:fs'
import {pinyin} from 'pinyin-pro'
import {people} from '../src/social-model.js'
import {createPlan} from '../src/school-plan.js'
const proper = {}
const initial=s=>s.charAt(0).toUpperCase()+s.slice(1)
const read=s=>pinyin(s,{toneType:'none',type:'array',v:true}).map(w=>w.toLowerCase())
for (const p of people){
 const parts=read(p.name)
 const nickname=p.id!==53&&p.slot<4
 proper[p.name]=nickname?initial(parts.join('')):initial(parts[0])+' '+initial(parts.slice(1).join(''))
}
const codes=new Set()
for (const f of readdirSync('src').filter(f=>f.endsWith('.js')&&!f.includes('localize'))){
 const data=readFileSync('src/'+f,'utf8')
 for(const ch of data.match(/[\u3400-\u9fff]/gu)||[])codes.add(ch)
}
for(let id=0;id<53;id++){
 for(const a of createPlan(id).spots)for(const ch of a.name.match(/[\u3400-\u9fff]/gu)||[])codes.add(ch)
}
const letters=Object.fromEntries([...codes].sort().map(c=>[c,read(c)[0]]))
writeFileSync('src/en/names.json',JSON.stringify({proper,letters})+'\n')
console.log(Object.keys(proper).length,'names and',codes.size,'character readings')
