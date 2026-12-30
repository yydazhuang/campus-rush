const {buildSync}=require('esbuild')
const {chromium}=require('playwright-core')
const fs=require('node:fs')
const assert=require('node:assert/strict')
const js=buildSync({stdin:{resolveDir:__dirname,contents:`
import {createPlan} from './src/school-plan.js'
import {buildingSpec,drawLevel} from './src/blueprint.js'
import {collisionPlan} from './src/indoor-motion.js'
import {arrange} from './src/fitout.js'
import {makeErrandBoard,errandDoor,activities,schoolmate} from './src/errand-board.js'
import {sites} from './src/atlas.js'
import {fresh} from './src/save.js'
window.runTests=()=>{
 let s=fresh(),p,room=null,interaction,walked=0,menu='',messages=0,solved=0,awards=0
 s.muted=true
 const api={campus:()=>p,player:{x:0,z:0},room:()=>room,persist(){},goToSpot(a){if(a!==errandDoor(s,p))throw Error('wrong entrance');api.player={...a}},leave(){room=null},
   enterCampusDoor(d){
     const spec=buildingSpec(p,d),layout=drawLevel(spec,1)
     const phys=collisionPlan(layout),spots=arrange(layout,phys)
     room={connected:true,ctx:{door:d},spots,leadTo(q){
       const path=phys.route({x:0,z:6.631},q)
       if(!path.length||layout.locate(path.at(-1))!==q.zone)throw Error('No route '+p.id+' '+q.label)
       interaction=q.key;walked++
     }}
   }
 }
 const ui={toast(){}}
 const tools={open(m,t,l,i,html){menu=m;document.body.innerHTML=html},close(){menu=''},menu:()=>menu,inLap:()=>false,
  fail(msg){throw Error(msg)},button:()=>'',major:()=>'',note:()=>'',stats(c){awards+=c.cash}}
 const board=makeErrandBoard(s,ui,api,tools)
 function press(cmd){if(!board.action(cmd))throw Error('Unrecognized '+cmd)}
 function field(label){const b=document.querySelector('[data-field="'+label+'"]');if(!b)throw Error('missing '+p.id+' '+label);b.click()}
 function phase(n){if(s.errands[p.id]!==n)throw Error([p.id,n,s.errands[p.id],document.body.innerText.slice(0,75)].join('/'))}
 const types={},life={}
 for(const site of sites){
   p=createPlan(site.id);room=null
   const e=site.errand,act=activities[e.life]
   if(!p.selected.dept.name.includes(site.short)||!p.selected.dept.name.includes(p.academic.faculty))throw Error('unlinked faculty '+p.id)
   if(!e.clue||!e.brief||!site.lore||!e.end||!act)throw Error('incomplete quest')
   for(const n of [0,1,2,3,4])for(let k=0;k<5;k++){if(!schoolmate(p,k,n))throw Error('Missing dialogue');messages++}
   board.describe()
   press('acceptErrand');phase(1)
   if(errandDoor(s,p)!==p.entry)throw Error('incorrect landmark')
   press('requestTravel');press('fieldwork')
   if(menu!=='fieldwork')throw Error('cannot start challenge')
   if(e.game==='order'||e.game==='pick'){
     const count=e.game==='order'?e.items.length:2
     if(new Set(e.items).size!==e.items.length)throw Error('duplicate choice')
     for(let j=0;j<count;j++)field(j)
     field('send')
   }else if(e.game==='dial'){
     const q=document.getElementById('fieldRange');q.value=e.items[0];q.dispatchEvent(new Event('input'));field('send')
   }else if(e.game==='beat'){
     field('slow')
     const anim=document.querySelector('.beatGauge i').getAnimations()[0]
     anim.pause();anim.currentTime=640;field('tap');field('tap')
   }else if(e.game==='match'){
     const cache={}
     for(let k=0;k<6;k+=2){
       field(k)
       const label=i=>document.querySelector('[data-field="'+i+'"]').textContent
       const a=label(k)
       field(k+1)
       if(s.errands[p.id]===2)break
       const b=label(k+1)
       if(a!==b){(cache[a]??=[]).push(k);(cache[b]??=[]).push(k+1)}
     }
     for(const pair of Object.values(cache)){if(pair.length!==2)throw Error('bad pair');field(pair[0]);field(pair[1])}
   }else throw Error(e.game)
   phase(2);solved++;types[e.game]=(types[e.game]||0)+1
   if(board.submit()||board.daily('invalid'))throw Error('out of order completion')
   press('requestTravel')
   if(act[1]&&interaction!==act[1])throw Error(p.label+' missing interaction '+act[1])
   if(e.life==='meal'&&!room.spots.some(a=>a.key==='table'))throw Error('no dining seat')
   if(!board.daily(e.life))throw Error('life failed '+e.life)
   phase(3);life[e.life]=(life[e.life]||0)+1
   if(board.submit())throw Error('submitted outside faculty')
   press('requestTravel')
   if(interaction!=='course'||!board.submit()||board.submit())throw Error('invalid hand-in')
   phase(4);board.describe()
   if(!document.body.innerText.includes(e.reward))throw Error('missing reward')
 }
 press('trophies')
 return {types,life,messages,walked,solved,awards,gifts:document.querySelectorAll('.requestRow').length,contacts:s.contacts.length}
}`},bundle:true,write:false,format:'iife',platform:'browser'}).outputFiles[0].text
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--disable-gpu']})
 try{
   const p=await b.newPage()
   await p.setContent('<style>'+fs.readFileSync('src/game.css','utf8')+'</style>')
   await p.addScriptTag({content:js})
   const result=await p.evaluate(()=>window.runTests())
   console.log(result)
   assert.equal(result.solved,53);assert.equal(result.contacts,53);assert.equal(result.awards,28*53);assert.equal(result.gifts,53)
   assert.equal(Object.keys(result.types).length,5);assert.equal(Object.keys(result.life).length,7)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
