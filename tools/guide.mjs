// Build the offline companion with the same building IDs, room numbers,
// campus aliases and saved student IDs as index.html.
import {readFileSync,writeFileSync} from 'node:fs'
import {resolve,dirname} from 'node:path'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
import {buildSync} from 'esbuild'
import {sites} from '../src/atlas.js'
import {academics} from '../src/academics.js'
import {chapters} from '../src/branch-model.js'
import {crossStories} from '../src/social-stories.js'
import {onCampus} from '../src/social-model.js'
import {studentHome} from '../src/enrollment.js'
import {branchLook} from '../src/branch-art.js'
import {createPlan} from '../src/school-plan.js'
import {buildingSpec,drawLevel} from '../src/blueprint.js'
import {campus} from '../src/en/campus.js'
import {stories} from '../src/en/stories.js'
import {places} from '../src/guide.places.js'
import {english} from '../src/localize.js'

const root=resolve(dirname(fileURLToPath(import.meta.url)),'..')
const read=path=>readFileSync(resolve(root,path),'utf8')
const stats=JSON.parse(read('data/inside-stats.json'))
const photos=JSON.parse(read('src/campus-photos.json'))
const refs=JSON.parse(read('data/inside-references.json'))
const page=read('src/guide.html')
const labels={class:'Classroom',seminar:'Seminar Room',studio:'Workshop',computer:'Computer Lab',theatre:'Lecture Theater',
 sleep:'Dorm Room',common:'Common Room',wash:'Laundry Room',dining:'Dining Room',stall:'Food Counter',coffee:'Coffee Bar',
 store:'Campus Store',reading:'Reading Room',shelf:'Open Stacks',team:'Group Study',show:'Exhibit Hall',tower:'Observation Deck',
 archive:'Archives',lounge:'Lounge'}
const placeTypes={hall:'Classrooms',dept:'Faculty',lab:'Lab',library:'Library',food:'Dining Hall',dorm:'Residence',
 shop:'Store',cafe:'Café',landmark:'Landmark',bell:'Clock Tower',museum:'Museum'}
const valid=s=>s&&!/[\u3400-\u9FFF\u3000-\u303F\uFF00-\uFFEF]/u.test(s)
const cache=new Map()
function tr(key,fallback){
 if(!cache.has(key))cache.set(key,places[key]||campus[key]||stories[key]||english(key))
 const label=cache.get(key)
 if(valid(label))return label
 if(fallback)return fallback
 throw Error('Untranslated guide label '+key+' → '+label)
}
const titles={}
const campuses=sites.map((s,i)=>{
 const p=createPlan(i),a=academics[i],st=stats[i],cast=onCampus[i]
 const doors=[...new Set([...p.mainList,...p.spots])].filter(d=>d.room)
 let floors=0,rooms=0
 const used=new Set()
 const buildings=doors.map(d=>{
   const spec=buildingSpec(p,d),category=d.kind==='landmark'?'landmark':spec.mode
   floors+=spec.levelCount
   const generated=placeTypes[category]+' '+(d.i+1)
   let name=d.kind==='bell'?'Spiral Spud Tower':d.kind==='landmark'?tr(s.name):
     d===p.selected.dept?tr(a.faculty):tr(d.name,generated)
   if(used.has(name))name+=' · '+String(d.i+1).padStart(2,'0')
   used.add(name)
   const counts=[]
   for(let f=1;f<=spec.levelCount;f++){
     const zones=drawLevel(spec,f).zones
     counts.push(zones.length)
     rooms+=zones.length
     for(const z of zones)if(!titles[z.title]){
       titles[z.title]=z.beds?z.beds+'-bed dorm':tr(z.title,labels[z.type])
     }
   }
   return {i:d.i,name,type:category,kind:spec.mode,counts}
 })
 assert.equal(buildings.length,st.doors)
 assert.equal(floors,st.levels)
 assert.equal(rooms,st.rooms)
 const students=cast.map(w=>{
   const home=studentHome(i,w.slot)
   assert(home&&buildings.find(b=>b.i===home.doorIndex)?.counts[home.floor-1]>home.zone)
   return [w.uid,tr(w.name),tr(w.club),home.doorIndex,home.floor,home.zone,home.code,home.bedNumber,branchLook(i,w.slot,w.role).item]
 })
 const links=[photos[i].page,refs[i].space,refs[i].residence]
 for(const url of links)assert.equal(new URL(url).protocol,'https:')
 const c=crossStories[i]
 return {no:s.no,name:tr(s.school),region:tr(s.region),major:tr(a.major),faculty:tr(a.faculty),
   course:tr(a.title),landmark:tr(s.name),quip:tr(s.quip),dish:tr(s.errand.dish),
   errand:tr(s.errand.title),story:tr(chapters[i].theme),cross:tr(c.title),partner:tr(sites[c.to].school),
   featured:p.emblem.i,buildings,rooms,floors,students,links}
})
assert.equal(campuses.length,53)
assert.equal(new Set(campuses.map(c=>c.name)).size,53)
const rollup=key=>campuses.reduce((a,c)=>a+(Array.isArray(c[key])?c[key].length:c[key]),0)
const data={campuses,titles,placeTypes,totals:{buildings:rollup('buildings'),floors:rollup('floors'),rooms:rollup('rooms'),students:rollup('students')}}
const js=buildSync({absWorkingDir:root,entryPoints:['src/guide.js'],bundle:true,write:false,platform:'browser',format:'iife',
  minify:true,target:'es2020',charset:'ascii',legalComments:'none'}).outputFiles[0].text
const html=page.replace('/* GUIDE_STYLE */',()=>read('src/guide.css'))
 .replace('/* GUIDE_DATA */',()=>JSON.stringify(data).replace(/[\u0080-\uffff<]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0')))
 .replace('/* GUIDE_JS */',()=>js.replaceAll('</script','<\\/script'))
writeFileSync(resolve(root,'guide.html'),html+'\n<!--\n'+read('node_modules/three/LICENSE')+'\n-->\n')
console.log('Built guide.html',data.totals,'room labels',Object.keys(titles).length)
