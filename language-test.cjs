// Run the built file in a fresh Chrome profile. No server or external services.
const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url'),{resolve}=require('node:path')
const fs=require('node:fs'),assert=require('node:assert/strict')
const {execFileSync}=require('node:child_process')
execFileSync(process.execPath,['build.cjs'],{env:{...process.env,PROFILE:'1'}})
const url=pathToFileURL(resolve('qa/measure.html')).href
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
 const errors=[],fragments=new Set(),report={}
 const p=await b.newPage({viewport:{width:1440,height:900}})
 p.setDefaultTimeout(22000)
 p.on('pageerror',e=>{if(!errors.length)console.log(e.stack);errors.push(e.message)})
 const wait=ms=>p.waitForTimeout(ms||320)
 const click=k=>p.locator('[data-do="'+k+'"]:visible').last().click()
 const key=async k=>{await p.keyboard.press(k);await wait(160)}
 const save=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('ncu-campus-rush-v1')))
 const ready=async()=>p.waitForFunction(()=>!!window.qaLife&&!document.getElementById('splash'))
 const go=async hash=>{await p.goto(url+hash,{timeout:65000});await ready();await wait(520)}
 const text=()=>p.locator('body').innerText()
 const view=async(label,image=false)=>{
   await wait()
   const contents=await text()
   if(/[\u3400-\u9fff]/.test(contents))throw Error('Untranslated '+label+' '+contents.match(/.{0,12}[\u3400-\u9fff]+.{0,12}/g).slice(0,5))
   if(/undefined|NaN/.test(contents))throw Error('Malformed '+label)
   report[label]=contents.slice(0,1450)
   for(const v of await p.evaluate(()=>[...window.qaLexicon]))fragments.add(v)
   if(image)await p.screenshot({path:'qa/en-'+label+'.png'})
 }
 const act=async k=>{await p.evaluate(cmd=>qaAct(cmd),k);await wait(150)}
 try{
   await go('')
   assert.equal(await p.locator('html').getAttribute('lang'),'en')
   await view('home',true)
   assert.match(await text(),/Zhiyuan Hall/)
   await key('Escape');await view('settings',true)
   const old=await save()
   await click('language');await click('lang-zh')
   await p.waitForFunction(()=>document.documentElement.lang==='zh-CN'&&!document.getElementById('splash'))
   assert.match(await text(),/开学第一课/)
   await p.reload({timeout:54000});await ready()
   assert.equal(await p.locator('html').getAttribute('lang'),'zh-CN')
   await click('language');await click('lang-en')
   await p.waitForFunction(()=>document.documentElement.lang==='en'&&!document.getElementById('splash'))
   const back=await save()
   assert.equal(old.day,back.day);assert.equal(old.cash,back.cash);assert.deepEqual(old.contacts,back.contacts)
   console.log('English, Chinese, saved language and progress passed')
   for (const [cmd,label] of [['help','keys'],['tasks','missions'],['bag','bag'],['phone','phone'],['timetable','classes'],['passport','passport'],['atlas','atlas'],['socFeed','feed'],['socNet','circle'],['socRoster','group'],['socList','students']]){
     await act('close');await act(cmd);await view(label,['atlas','circle','feed','phone'].includes(label))
   }
   await p.locator('#socSearch').fill('Ma Qingyuan');await wait()
   assert.equal(await p.locator('[data-do="socPerson:9483"]').count(),1)
   await click('socPerson:9483');await view('profile',true)
   await click('socDay:9483:1');await view('schedule',true)
   await act('socInvite:9483');await view('invite',true)
   await act('socChat:9483');await view('chat')
   await act('socAll');await view('exchanges')
   await act('socCross:0');await view('exchange')
   await act('close');await act('university:24');await view('district',true)
   await act('side');await view('story',true)
   await act('close');await act('errand');await view('errand',true)
   await act('close');await act('socFind:18072');await view('room',true)
   await key('l');await view('floor',true)
   await key('Escape');await key('g')
   await p.setViewportSize({width:390,height:844});await act('university:24');await view('mobile',true)
   await act('socFeed');await view('mobile-feed',true)
   await act('socPerson:9483');await view('mobile-profile',true)
   await act('socDay:9483:1');await view('mobile-schedule',true)
   assert.deepEqual(errors,[])
   console.log('PASS',Object.keys(report).length,'views, English search, bilingual switch, same save')
 }catch(e){console.log((await text()).slice(0,480));console.error(e);await p.screenshot({path:'qa/en-error.png'});process.exitCode=1}
 finally{
   fs.writeFileSync('qa/language-audit.json',JSON.stringify({fragments:[...fragments],report},null,1))
   await b.close()
 }
})()
